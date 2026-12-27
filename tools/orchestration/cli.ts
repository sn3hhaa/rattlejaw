import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, getKey, hasKey, loadSettings, redact } from '../environment/config';
import { catalogue, runTask } from './astra';
import { closeBrowser } from './browser';
import { totals } from './log';

const { positionals: [cmd, arg], values: v } = parseArgs({ allowPositionals: true, options: {
  id: { type: 'string' }, continue: { type: 'string' }, turns: { type: 'string', default: '40' }, headless: { type: 'boolean', default: false }, 'no-commit': { type: 'boolean', default: false } } });
try {
  if (cmd === 'status') console.log({ keyConfigured: hasKey(), ...loadSettings(), usage: totals() });
  else if (cmd === 'models') { // free: catalogue and key check only
    const ids = await catalogue(), astra = ids.filter(i => /astra|gpt-6/i.test(i));
    console.log(`Key accepted. ${ids.length} models visible.\nAstra / GPT-6 matches: ${astra.join(', ') || 'NONE'}`);
    const r = await fetch('https://console.gmicloud.ai/api/v1/me/api-keys/current', { headers: { Authorization: `Bearer ${getKey()}` } });
    console.log(`Key scope: ${r.ok ? ((await r.json()) as any).key?.scope : `unavailable (HTTP ${r.status})`}`);
  } else if (cmd === 'task' && arg) {
    const id = v.id ?? `${new Date().toISOString().replace(/[:.]/g, '-')}-${path.basename(arg, '.md')}`;
    console.log(await runTask({ id, prompt: readFileSync(path.resolve(ROOT, arg), 'utf8'), instructions: readFileSync(path.join(ROOT, 'astra/prompts/system.md'), 'utf8'),
      continueFrom: v.continue, visible: !v.headless, maxTurns: Number(v.turns), commit: !v['no-commit'] }));
  } else console.log('Usage: npm run astra -- status | models | task <prompt.md> [--id x] [--continue id] [--turns n] [--headless] [--no-commit]');
} catch (e) { console.error(redact((e as Error).message)); process.exitCode = 1; }
finally { await closeBrowser(); }
