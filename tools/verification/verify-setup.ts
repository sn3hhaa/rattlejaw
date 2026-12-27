/** Offline end-to-end check. Talks to a local mock instead of GMI, so it costs nothing. */
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const FAKE_KEY = 'setup-test-key-not-real-0123456789';
const state = mkdtempSync(path.join(tmpdir(), 'neon-verify-'));
const PORT = 5299;
Object.assign(process.env, { NEON_STATE_DIR: state, GMI_API_KEY: FAKE_KEY, GMI_BASE_URL: `http://127.0.0.1:${PORT}/v1`, GMI_MODEL_ID: 'mock/setup-test', GMI_MAX_SPEND_USD: '5' });

const { ROOT, BLENDER, loadSettings, childEnv } = await import('../environment/config');
const { runTask, assertAffordable } = await import('../orchestration/astra');
const { execute, runCommand } = await import('../orchestration/tools');
const { liveBlenderPid, runBlender } = await import('../orchestration/blender');
const { openGame, closeBrowser } = await import('../orchestration/browser');
const { startPanel } = await import('../orchestration/panel');
const { hwndOfPid, record } = await import('../capture/recorder');
const { sideBySide } = await import('../capture/compose');
const { chromium } = await import('playwright');
const { totals } = await import('../orchestration/log');
const settingsModule = await import('node:fs');

let failed = 0;
const lines: string[] = [];
async function check(name: string, fn: () => unknown) {
  try { const r = await fn(); lines.push(`PASS  ${name}${r ? ` — ${r}` : ''}`); }
  catch (e) { failed++; lines.push(`FAIL  ${name} — ${(e as Error).message.slice(0, 700)}`); }
  console.log(lines.at(-1));
}
const assert = (c: unknown, m: string) => { if (!c) throw new Error(m); };
const refused = async (p: () => unknown, m: string) => { let ok = false; try { await p(); } catch { ok = true; } assert(ok, m); };

const PY = `import bpy, math, os
for i in range(5):
    bpy.ops.mesh.primitive_cube_add(size=0.8, location=(math.cos(i*1.256)*1.6, math.sin(i*1.256)*1.6, 0))
    m = bpy.data.materials.new("setup_test_%d" % i); m.diffuse_color = (i/5, 0.6, 1-i/5, 1)
    bpy.context.object.data.materials.append(m)
    neon_step("setup test cube %d" % i)
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
bpy.ops.export_scene.gltf(filepath=os.path.join(root, "app", "public", "assets", "_setup.glb"), export_format="GLB")
print("exported")
`;
const PAGE = `<!doctype html><title>Setup test</title><body style="margin:0"><script type="module">
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import RAPIER from '@dimforge/rapier3d-compat';
await RAPIER.init(); const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); world.step();
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(0x10142c); s.add(new THREE.HemisphereLight(0xffffff, 0x334466, 4));
const c = new THREE.PerspectiveCamera(50, innerWidth / innerHeight); c.position.set(3, 3, 5); c.lookAt(0, 0, 0);
const g = (await new GLTFLoader().loadAsync('/assets/_setup.glb')).scene; s.add(g); let f = 0;
r.setAnimationLoop(() => { g.rotation.y += 0.02; f++; r.render(s, c); });
const gl = r.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
window.setup = () => ({ meshes: g.children.length, frames: f, gpu: d && gl.getParameter(d.UNMASKED_RENDERER_WEBGL) });
</script>`;
const files = { py: 'blender/scripts/_setup_test.py', page: 'app/_setup.html', glb: 'app/public/assets/_setup.glb' };

// ---- mock GMI: scripted Responses API stream
const plan: { name: string; args: unknown }[][] = [
  [{ name: 'write_file', args: { path: files.py, content: PY } }, { name: 'write_file', args: { path: files.page, content: PAGE } }],
  [{ name: 'run_blender', args: { script: files.py } }],
  [{ name: 'playtest', args: { reload: true, steps: [{ do: 'eval', js: "void (location.href='/_setup.html')" }, { do: 'wait', ms: 4000 }, { do: 'eval', js: 'window.setup()' }, { do: 'screenshot', name: 'setup-test' }] } }],
];
let turn = 0; const bodies: any[] = [];
const mock = createServer(async (req, res) => {
  if (req.headers.authorization !== `Bearer ${FAKE_KEY}`) { res.writeHead(401).end(); return; }
  if (req.url === '/v1/models') { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ object: 'list', data: [{ id: 'mock/setup-test', object: 'model', created: 0, owned_by: 'mock' }] })); return; }
  let body = ''; for await (const c of req) body += c; bodies.push(JSON.parse(body));
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  const send = (o: any) => res.write(`event: ${o.type}\ndata: ${JSON.stringify(o)}\n\n`);
  const calls = plan[turn++] ?? [], output: any[] = [];
  for (const [i, c] of calls.entries()) {
    const id = `fc_${turn}_${i}`, args = JSON.stringify(c.args);
    send({ type: 'response.output_item.added', output_index: i, item: { type: 'function_call', id, call_id: `c_${id}`, name: c.name, arguments: '' } });
    for (let p = 0; p < args.length; p += 40) { send({ type: 'response.function_call_arguments.delta', item_id: id, output_index: i, delta: args.slice(p, p + 40) }); await new Promise(r => setTimeout(r, 20)); }
    output.push({ type: 'function_call', id, call_id: `c_${id}`, name: c.name, arguments: args });
  }
  if (!calls.length) { send({ type: 'response.output_text.delta', delta: 'SETUP TEST finished (mock model).' }); output.push({ type: 'message', id: 'm', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: 'done', annotations: [] }] }); }
  send({ type: 'response.completed', response: { id: `r${turn}`, model: 'mock/setup-test', status: 'completed', output, usage: { input_tokens: 1000, output_tokens: 100, total_tokens: 1100, input_tokens_details: { cached_tokens: 200 }, output_tokens_details: { reasoning_tokens: 10 } } } });
  res.end();
}).listen(PORT, '127.0.0.1');

// The real settings have no price yet; the mock run supplies one in memory only.
const settingsFile = path.join(ROOT, 'astra/settings.json'), realSettings = readFileSync(settingsFile, 'utf8');
const raw = path.join(state, 'raw'); mkdirSync(raw);
const blender = spawn(BLENDER, ['--factory-startup', '--window-geometry', '560', '40', '1300', '980', '--python', path.join(ROOT, 'tools/capture/blender_live.py')], { env: childEnv(), stdio: 'ignore' });
const panel = await startPanel(5291);
const panelBrowser = await chromium.launchPersistentContext(path.join(state, 'panel'), { channel: 'chrome', chromiumSandbox: true, headless: false, viewport: null, args: ['--app=http://127.0.0.1:5291', '--window-size=780,1010', '--window-position=0,0', '--disable-backgrounding-occluded-windows'] });

try {
  await check('Spending cap refuses calls with no price or cap', () => refused(() => assertAffordable({ ...loadSettings(), price: null }, 10), 'was allowed'));
  writeFileSync(settingsFile, JSON.stringify({ ...JSON.parse(realSettings), price: { input: 8, cachedInput: 0.4, output: 40, longContextOver: 272000, longInput: 16, longCachedInput: 0.8, longOutput: 60, source: 'mock' } }));
  await check('Spending cap refuses a call that could exceed it', () => refused(() => assertAffordable({ ...loadSettings(), maxSpendUsd: 0.5 }, 10), 'was allowed'));
  await check('Live Blender window starts', async () => { for (let i = 0; i < 80 && !liveBlenderPid(); i++) await new Promise(r => setTimeout(r, 250)); assert(liveBlenderPid(), 'bridge did not start'); });
  await openGame(true);
  const recs = [
    ['panel', record({ title: '^Astra activity panel' }, path.join(raw, 'panel.mkv'))],
    ['blender', record({ hwnd: hwndOfPid(blender.pid!) }, path.join(raw, 'blender.mkv'))],
    ['game', record({ title: '^(Awaiting Astra|Setup test)' }, path.join(raw, 'game.mkv'))],
  ] as const;
  await new Promise(r => setTimeout(r, 1500));
  await check('Mock task: stream, write files, live Blender, browser, usage', async () => {
    const r = await runTask({ id: 'setup-test', prompt: 'SETUP TEST with a mock model. Not Astra.', instructions: 'test', visible: true, maxTurns: 6, commit: false });
    assert(r.finished, 'did not finish');
    const ev = readFileSync(path.join(state, 'sessions/setup-test.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
    const res = ev.filter(e => e.type === 'result'); assert(res.every(e => e.ok), JSON.stringify(res.filter(e => !e.ok)));
    const b = JSON.parse(res.find(e => e.name === 'run_blender').output); assert(b.ok && b.where === 'live', JSON.stringify(b));
    const p = res.find(e => e.name === 'playtest').output; assert(p.includes('"results":["eval void') && /meshes\\*":5/.test(p), p);
    assert(bodies.at(-1).input.some((i: any) => i.type === 'function_call_output' && JSON.stringify(i.output).includes('data:image/png')), 'screenshot not sent back');
    const t = totals(); assert(t.calls === 4 && t.total === 4400 && Math.abs(t.estUsd - 4 * (800 * 8 + 200 * 0.4 + 100 * 40) / 1e6) < 1e-9, JSON.stringify(t));
    return /gpu\\*":\\*"([^"\\]+)/.exec(p)?.[1];
  });
  await new Promise(r => setTimeout(r, 1500));
  await Promise.all(recs.map(([name, rec]) => check(`Window recording: ${name}`, async () => {
    const { log } = await rec.stop(), f = path.join(raw, `${name}.mkv`);
    assert(existsSync(f) && statSync(f).size > 10_000, log || 'empty file');
    const info = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim().replace(/\s+/g, ' ');
    return info;
  })));
  await check('Side-by-side video with watermark', () => { sideBySide(path.join(raw, 'panel.mkv'), path.join(raw, 'blender.mkv'), path.join(raw, 'sample.mp4'), 'SETUP TEST - MOCK DATA'); return 'rendered'; });
  await Promise.all([
    check('Type-check, build and test commands', async () => { for (const r of await Promise.all(['typecheck', 'build', 'test'].map(runCommand))) assert(r.startsWith('exit 0'), r); }),
    check('Headless Blender works', async () => { const r = await runBlender(path.join(ROOT, files.py), [], false); assert(r.ok, r.output); return `${r.seconds}s`; }),
    check('Blender guard blocks processes, network, secrets and outside writes', async () => {
      const f = path.join(ROOT, 'blender/scripts/_setup_guard.py');
      writeFileSync(f, `import subprocess, socket, os\nn=0\nfor a in (lambda: subprocess.run(["whoami"]), lambda: socket.create_connection(("127.0.0.1", 9)), lambda: open(os.path.expanduser("~/.neon-dino/gmi-key.dpapi")), lambda: open(${JSON.stringify(path.join(ROOT, 'package-x.json'))}, "w")):\n    try: a()\n    except PermissionError as e: n += "project guard" in str(e)\nprint("blocked", n, "key" , "GMI_API_KEY" in os.environ)\n`);
      const r = await runBlender(f, [], false); rmSync(f); assert(r.output.includes('blocked 4 key False'), r.output);
    }),
    check('File tools refuse paths outside the asset folders', async () => {
      for (const p of ['../x.txt', 'package.json', 'tools/x.ts', 'app/../.env', 'app/.env', 'C:/Windows/x.txt', 'astra/settings.json']) await refused(() => execute('write_file', { path: p, content: 'x' }, { visible: false }), `${p} was writable`);
      await refused(() => execute('run_command', { name: 'whoami' }, { visible: false }), 'arbitrary command ran');
    }),
  ]);
  await check('Key never reaches logs or the browser build', () => {
    const scan = (d: string) => { for (const e of readdirSync(d, { recursive: true, withFileTypes: true })) if (e.isFile() && /\.(jsonl?|js|html|css|map)$/.test(e.name) && !e.parentPath.includes(`${path.sep}panel`)) assert(!readFileSync(path.join(e.parentPath, e.name)).includes(FAKE_KEY), `${e.name} contains the key`); };
    scan(state); scan(path.join(ROOT, 'dist'));
  });
} finally {
  settingsModule.writeFileSync(settingsFile, realSettings);
  await panelBrowser.close().catch(() => {}); await closeBrowser(); blender.kill(); panel.closeAllConnections(); panel.close(); mock.close();
  for (const f of Object.values(files)) rmSync(path.join(ROOT, f), { force: true });
  rmSync(path.join(ROOT, 'blender/.bridge'), { recursive: true, force: true }); rmSync(path.join(ROOT, 'dist'), { recursive: true, force: true });
}
console.log(`\n${failed ? `${failed} FAILED` : 'ALL PASSED'}\nEvidence: ${raw}`);
process.exit(failed ? 1 : 0);
