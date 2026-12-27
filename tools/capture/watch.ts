/** Films one window and starts a new clip whenever capture stalls although the window is repainting. */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../environment/config';
import { hwndOfPid, record, type Target } from './recorder';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
export const STOP = path.join(ROOT, 'recording/STOP');

/** A minimised window sends no picture. */
function unminimise(t: Target, name: string) {
  if (!('hwnd' in t)) return;
  const out = execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'tools/capture/restore.ps1'), '-Hwnd', t.hwnd], { encoding: 'utf8', windowsHide: true });
  if (out.includes('restored')) console.log(`${new Date().toISOString()} ${name}: was minimised, restored`);
}

export async function recordWatched(name: string, dir: string, find: () => Target | undefined, repainting: () => boolean, done: () => boolean) {
  while (!done()) {
    let t: Target | undefined;
    try { t = find(); } catch { /* window not open yet */ }
    if (!t) { await sleep(2000); continue; }
    try { unminimise(t, name); } catch { /* try to film anyway */ }
    const file = path.join(dir, `${name}-${Date.now()}.mkv`), live = file.replace(/\.mkv$/, '.live.mkv');
    const r = record(t, file);
    let ended = false; void r.closed.then(() => { ended = true; });
    let size = -1, still = 0;
    while (!ended && !done() && still < 3) {
      await sleep(2000);
      const now = existsSync(live) ? statSync(live).size : 0;
      still = now === size && repainting() ? still + 1 : 0; size = now;
    }
    if (still >= 3) console.log(`${new Date().toISOString()} ${name}: capture stalled, starting a new clip`);
    await r.stop().catch(() => {});
  }
}

/** The live Blender repaints twice a second unless it is busy inside a script. */
const alive = () => readFileSync(path.join(ROOT, 'blender', process.env.NEON_BRIDGE ?? '.bridge', 'alive'), 'utf8').split(' ').map(Number);
export const blenderIdle = () => { try { return Date.now() / 1000 - alive()[1]! < 3; } catch { return false; } };

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  const pid = alive()[0]!;
  const gone = () => { try { process.kill(pid, 0); return existsSync(STOP); } catch { return true; } };
  await recordWatched('blender', process.argv[2]!, () => ({ hwnd: hwndOfPid(pid) }), blenderIdle, gone);
  process.exit();
}
