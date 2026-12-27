import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type OpenAI from 'openai';
import { ROOT, childEnv, redact } from '../environment/config';
import { runBlender } from './blender';
import { playtest, type Step } from './browser';

type Output = string | OpenAI.Responses.ResponseInputTextContent[] | OpenAI.Responses.ResponseFunctionCallOutputItemList;
const READABLE = ['app', 'blender', 'docs', 'references', 'recording/screenshots', 'package.json', 'vite.config.ts', 'tsconfig.json'];
const WRITABLE = ['app', 'blender', 'docs'];

function resolve(rel: string, roots: string[]): string {
  const abs = path.resolve(ROOT, rel);
  let probe = abs; // resolve links on the deepest part that exists
  while (!existsSync(probe)) probe = path.dirname(probe);
  const real = path.join(realpathSync(probe), path.relative(probe, abs));
  const inside = roots.some(r => { const x = path.relative(path.resolve(realpathSync(ROOT), r), real); return x === '' || (!x.startsWith('..') && !path.isAbsolute(x)); });
  if (!inside || /(^|[\\/])(\.env|\.git|\.bridge|node_modules)/i.test(path.relative(ROOT, abs))) throw new Error(`Path not allowed: ${rel}. Allowed: ${roots.join(', ')}`);
  return abs;
}

/** The only commands that exist. Astra picks a name; it can never pass a shell string. */
const COMMANDS: Record<string, string[]> = {
  typecheck: ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--pretty', 'false'],
  build: ['node_modules/vite/bin/vite.js', 'build'],
  test: ['node_modules/vitest/vitest.mjs', 'run', '--root', 'app', '--passWithNoTests'],
};
export function runCommand(name: string): Promise<string> {
  const args = COMMANDS[name];
  if (!args) throw new Error(`Unknown command. Allowed: ${Object.keys(COMMANDS).join(', ')}`);
  return new Promise(done => {
    let out = '';
    const p = spawn(process.execPath, args, { cwd: ROOT, env: { ...childEnv(), NO_COLOR: '1' }, windowsHide: true, timeout: 300_000 });
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => done(`exit ${code}\n${redact(out).slice(-20_000)}`));
  });
}

function image(file: string): OpenAI.Responses.ResponseInputImageContent {
  const mime = /\.png$/i.test(file) ? 'image/png' : /\.jpe?g$/i.test(file) ? 'image/jpeg' : undefined;
  if (!mime) throw new Error('Only PNG and JPEG images can be viewed.');
  return { type: 'input_image', detail: 'high', image_url: `data:${mime};base64,${readFileSync(file).toString('base64')}` };
}

const str = (description: string) => ({ type: 'string', description });
const tool = (name: string, description: string, properties: Record<string, unknown>, required = Object.keys(properties)): OpenAI.Responses.FunctionTool =>
  ({ type: 'function', name, description, strict: false, parameters: { type: 'object', properties, required, additionalProperties: false } });

export const toolDefs: OpenAI.Responses.FunctionTool[] = [
  tool('list_files', 'List files under a project directory, recursively.', { path: str('e.g. app/src') }),
  tool('read_file', 'Read a text file.', { path: str('Project-relative path') }),
  tool('write_file', 'Create or replace a text file under app/, blender/ or docs/.', { path: str('Project-relative path'), content: str('Complete file content') }),
  tool('edit_file', 'Replace one exact, unique piece of text in a file.', { path: str('Project-relative path'), old_text: str('Must occur exactly once'), new_text: str('Replacement') }),
  tool('delete_file', 'Move a file to a recoverable trash folder.', { path: str('Project-relative path') }),
  tool('run_command', 'Run one approved command.', { name: { type: 'string', enum: Object.keys(COMMANDS) } }),
  tool('run_blender', 'Run a Python script from blender/ in Blender 5.2 (bpy). It starts from an empty scene, or from the .blend given in `blend`; the script must not load or reset files itself (saving is fine). Call neon_step("label") in the script after each visible part so the live window redraws. Writes are limited to blender/ and app/public/. Export GLB files into app/public/assets/.',
    { script: str('e.g. blender/scripts/dino.py'), blend: str('Optional .blend to open first, e.g. blender/projects/dino.blend'), args: { type: 'array', items: { type: 'string' } } }, ['script']),
  tool('view_image', 'Look at a reference, render or screenshot.', { path: str('Project-relative PNG or JPEG') }),
  tool('playtest', 'Drive the running game in real Chrome and get console output, eval results and screenshots.', {
    reload: { type: 'boolean' },
    steps: { type: 'array', items: { type: 'object', required: ['do'], properties: {
      do: { type: 'string', enum: ['wait', 'press', 'down', 'up', 'click', 'move', 'eval', 'screenshot'] },
      ms: { type: 'number' }, key: str('Playwright key name'), selector: str('CSS selector'), x: { type: 'number' }, y: { type: 'number' }, js: str('Expression'), name: str('Screenshot name') } } },
  }),
];

export async function execute(name: string, a: any, opts: { visible: boolean }): Promise<Output> {
  switch (name) {
    case 'list_files': {
      const dir = resolve(a.path, READABLE);
      return readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile() && !e.parentPath.includes('.bridge'))
        .map(e => { const f = path.join(e.parentPath, e.name); return `${path.relative(ROOT, f).replaceAll('\\', '/')} ${statSync(f).size}`; }).sort().slice(0, 2000).join('\n') || '(empty)';
    }
    case 'read_file': return readFileSync(resolve(a.path, READABLE), 'utf8').slice(0, 200_000);
    case 'write_file': {
      const f = resolve(a.path, WRITABLE); mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, a.content);
      return `Wrote ${a.path} (${a.content.split('\n').length} lines)`;
    }
    case 'edit_file': {
      const f = resolve(a.path, WRITABLE), t = readFileSync(f, 'utf8'), n = a.old_text ? t.split(a.old_text).length - 1 : 0;
      if (n !== 1) throw new Error(`old_text occurs ${n} times; it must occur exactly once.`);
      writeFileSync(f, t.replace(a.old_text, () => a.new_text)); return `Edited ${a.path}`;
    }
    case 'delete_file': {
      const f = resolve(a.path, WRITABLE); if (!statSync(f).isFile()) throw new Error('Only single files can be deleted.');
      const to = path.join(ROOT, '.trash', `${Date.now()}-${path.basename(f)}`); mkdirSync(path.dirname(to), { recursive: true }); renameSync(f, to);
      return `Moved ${a.path} to trash`;
    }
    case 'run_command': return runCommand(a.name);
    case 'run_blender': {
      const f = resolve(a.script, ['blender']); if (!f.endsWith('.py') || !existsSync(f)) throw new Error('Script not found, or not a .py file.');
      return JSON.stringify(await runBlender(f, (a.args ?? []).map(String), opts.visible, a.blend ? resolve(a.blend, ['blender']) : ''));
    }
    case 'view_image': return [image(resolve(a.path, READABLE))];
    case 'playtest': {
      const r = await playtest((a.steps ?? []) as Step[], { reload: a.reload ?? true, visible: opts.visible });
      const text = JSON.stringify({ results: r.results, console: r.console, screenshots: r.shots.map(s => path.relative(ROOT, s).replaceAll('\\', '/')) });
      return [{ type: 'input_text', text: redact(text) }, ...r.shots.slice(-4).map(image)];
    }
    default: throw new Error(`Unknown tool ${name}`);
  }
}
