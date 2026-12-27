import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import OpenAI from 'openai';
import { ROOT, getKey, loadSettings, type Settings } from '../environment/config';
import { SESSIONS, Session, cost, heldByOthers, hold, recordUsage, release, totals } from './log';
import { execute, toolDefs } from './tools';

export const client = (s: Settings) => new OpenAI({ apiKey: getKey(), baseURL: s.baseURL, maxRetries: 3, timeout: 30 * 60_000 });

/** Free metadata call. Never runs inference. */
export async function catalogue(s = loadSettings()) {
  const ids: string[] = [];
  for await (const m of client(s).models.list()) ids.push(m.id);
  return ids.sort();
}

/** Refuses a paid call unless model, price and cap are set and the worst case still fits the cap. */
export function assertAffordable(s: Settings, inputTokens: number) {
  if (!s.modelId) throw new Error('No verified model ID. Run: npm run astra -- models');
  if (!s.price || !s.maxSpendUsd) throw new Error('Price and spending cap must be set in astra/settings.json before any paid call.');
  const worst = cost(s.price, inputTokens, 0, s.maxOutputTokens);
  hold(worst); // hold first, then check, so two tasks cannot both slip under the cap
  const spent = totals().estUsd + heldByOthers();
  if (spent + worst > s.maxSpendUsd) release();
  if (spent + worst > s.maxSpendUsd) throw new Error(`Spending cap: $${spent.toFixed(2)} used, next call could cost $${worst.toFixed(2)}, cap is $${s.maxSpendUsd}.`);
}

type Input = OpenAI.Responses.ResponseInputItem[];
function measure(input: Input) {
  let images = 0, sealed = 0; // encrypted reasoning is far longer than the tokens it is billed as
  const chars = JSON.stringify(input, (k, v) => k === 'image_url' ? (images++, '') : k === 'encrypted_content' ? (sealed += String(v).length, '') : v).length;
  return Math.ceil(chars / 3 + sealed / 5) + images * 3000;
}

export interface TaskOptions { id: string; prompt: string; instructions: string; continueFrom?: string; visible: boolean; maxTurns: number; commit: boolean }

export async function runTask(o: TaskOptions) {
  const s = loadSettings(), session = new Session(o.id), api = client(s);
  const contextFile = (id: string) => path.join(SESSIONS, `${id}.context.json`);
  const input: Input = o.continueFrom && existsSync(contextFile(o.continueFrom)) ? JSON.parse(readFileSync(contextFile(o.continueFrom), 'utf8')) : [];
  input.push({ role: 'user', content: o.prompt });
  const available = await catalogue(s);
  if (!s.modelId || !available.includes(s.modelId)) throw new Error(`Model ${s.modelId} is not in this key's catalogue.`);
  session.emit('task', { prompt: o.prompt, model: s.modelId, endpoint: s.baseURL });

  let finished = false, lastBilled = 0, lastMeasured = 0, drops = 0;
  for (let turn = 1; turn <= o.maxTurns && !finished; turn++) {
    // Owner feedback can reach a running task: astra/notes/<id>.md is delivered before the next step.
    const note = path.join(ROOT, 'astra/notes', `${o.id}.md`);
    if (existsSync(note)) {
      const text = readFileSync(note, 'utf8'); renameSync(note, `${note}.${Date.now()}.sent`);
      input.push({ role: 'user', content: text }); session.emit('task', { prompt: text, model: s.modelId, endpoint: s.baseURL });
    }
    const size = measure(input);
    // After the first call, start from what the API really billed and add only what is new, with margin.
    const expected = lastBilled ? Math.ceil(lastBilled + Math.max(0, size - lastMeasured) * 1.3) : size;
    assertAffordable(s, expected);
    const started = Date.now();
    session.emit('request', { turn });
    const stream = await api.responses.create({
      model: s.modelId, instructions: o.instructions, input, tools: toolDefs, stream: true, store: false,
      include: ['reasoning.encrypted_content'], reasoning: { effort: s.reasoningEffort as any, summary: 'auto' }, max_output_tokens: s.maxOutputTokens,
    });
    let final: OpenAI.Responses.Response | undefined, streamed = 0;
    try { for await (const e of stream) {
      if ('delta' in e && typeof e.delta === 'string') streamed += e.delta.length;
      if (e.type === 'response.output_text.delta') session.emit('text', { d: e.delta });
      else if (e.type === 'response.reasoning_summary_text.delta') session.emit('reasoning_summary', { d: e.delta });
      else if (e.type === 'response.output_item.added' && e.item.type === 'function_call') session.emit('call_start', { name: e.item.name, item: e.item.id });
      else if (e.type === 'response.function_call_arguments.delta') session.emit('call_args', { item: e.item_id, d: e.delta });
      else if (e.type === 'response.completed' || e.type === 'response.incomplete' || e.type === 'response.failed') final = e.response;
      else if (e.type === 'error') session.emit('error', { message: e.message });
    } } catch (e) { if (final) throw e; session.emit('error', { message: `Connection lost: ${(e as Error).message}` }); }
    const u = final?.usage;
    if (!final || !u) {
      // The reply was cut off, so its real usage is unknown. Count a deliberately high cost against the cap, but no tokens, then retry.
      const seconds = (Date.now() - started) / 1000, high = cost(s.price!, expected, 0, Math.ceil(Math.max(streamed / 2, seconds * 60)));
      recordUsage({ t: Date.now(), session: o.id, responseId: 'unavailable', model: s.modelId, input: 0, cachedInput: 0, output: 0, reasoning: 0, total: 0, ms: Date.now() - started, estUsd: high, usageUnavailable: true });
      release(); session.emit('usage_unavailable', { turn, countedUsd: high });
      if (++drops >= 3) throw new Error('Three replies in a row were cut off. Stopped.');
      await new Promise(r => setTimeout(r, 5000 * drops));
      continue;
    }
    drops = 0;
    const cachedInput = u.input_tokens_details?.cached_tokens ?? 0;
    const row = { t: Date.now(), session: o.id, responseId: final.id, model: final.model, input: u.input_tokens, cachedInput, output: u.output_tokens,
      reasoning: u.output_tokens_details?.reasoning_tokens ?? 0, total: u.total_tokens, ms: Date.now() - started, estUsd: cost(s.price!, u.input_tokens, cachedInput, u.output_tokens) };
    recordUsage(row); release(); session.emit('usage', { ...row, totals: totals() });
    lastBilled = u.input_tokens; lastMeasured = size;
    if (final.status === 'failed') throw new Error(`Astra response failed: ${final.error?.message}`);

    input.push(...final.output as Input);
    const calls = final.output.filter(i => i.type === 'function_call');
    for (const c of calls) {
      let output: Awaited<ReturnType<typeof execute>>, ok = true;
      try { output = await execute(c.name, JSON.parse(c.arguments), { visible: o.visible }); }
      catch (err) { ok = false; output = `ERROR: ${(err as Error).message}`; }
      session.emit('result', { name: c.name, ok, output: typeof output === 'string' ? output.slice(0, 6000) : output.map(x => x.type === 'input_text' ? x.text.slice(0, 6000) : '[image]').join('\n') });
      input.push({ type: 'function_call_output', call_id: c.call_id, output });
    }
    if (final.status === 'incomplete') { session.emit('error', { message: `Output cut off: ${final.incomplete_details?.reason}` }); input.push({ role: 'user', content: 'Your last response was cut off. Continue in smaller steps.' }); }
    else finished = calls.length === 0 && !existsSync(path.join(ROOT, 'astra/notes', `${o.id}.md`));
    writeFileSync(contextFile(o.id), JSON.stringify(input));
  }
  session.emit('task_end', { finished });
  if (o.commit) {
    for (let i = 0; ; i++) try { execFileSync('git', ['add', '-A', 'app', 'blender', 'docs', 'astra/usage'], { cwd: ROOT }); break; }
    catch (e) { if (i > 9) throw e; await new Promise(r => setTimeout(r, 1000)); } // another task may be committing
    const changed = execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: ROOT, encoding: 'utf8' }).split('\n').some(l => /^[AMDR]/.test(l));
    if (changed) execFileSync('git', ['commit', '-q', '-m', `astra: ${o.id}\n\nWritten by ${s.modelId} through GMI Cloud; session astra/sessions/${o.id}.jsonl`], { cwd: ROOT });
  }
  return { finished };
}
