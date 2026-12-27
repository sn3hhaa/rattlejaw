/** Opens the activity panel and a live Blender, and films them plus the game window until stopped. */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { BLENDER, ROOT, childEnv } from '../environment/config';
import { startPanel } from '../orchestration/panel';
import { hwndOfPid, type Target } from './recorder';
import { blenderIdle, recordWatched, STOP } from './watch';

if (process.argv[2] === 'stop') { writeFileSync(STOP, ''); process.exit(); }
rmSync(STOP, { force: true });
const dir = path.join(ROOT, 'recording/raw', new Date().toISOString().replace(/[:.]/g, '-'));

const panel = await startPanel();
const window = await chromium.launchPersistentContext(mkdtempSync(path.join(tmpdir(), 'neon-panel-')), { channel: 'chrome', chromiumSandbox: true, headless: false, viewport: null,
  args: ['--app=http://127.0.0.1:5290', '--window-size=780,1010', '--window-position=0,0', '--disable-backgrounding-occluded-windows'] });
const blender = spawn(BLENDER, ['--factory-startup', '--window-geometry', '560', '40', '1300', '980', '--python', path.join(ROOT, 'tools/capture/blender_live.py')], { env: childEnv(), stdio: 'ignore' });

/** The game window belongs to our own Chrome profile, so a personal browser window can never match. */
function gamePid(): number | undefined {
  const out = execFileSync('powershell.exe', ['-NoProfile', '-Command', `(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -match 'neon-game-' -and $_.CommandLine -match '--app=' -and $_.CommandLine -notmatch '--type=' }).ProcessId`], { encoding: 'utf8' }).trim();
  return Number(out.split(/\s+/)[0]) || undefined;
}
const targets: Record<string, () => Target | undefined> = {
  panel: () => ({ title: '^Astra activity panel' }),
  blender: () => ({ hwnd: hwndOfPid(blender.pid!) }),
  game: () => { const p = gamePid(); return p ? { hwnd: hwndOfPid(p) } : undefined; },
};
console.log(`Recording to ${dir}. Stop with: npm run studio -- stop`);
const stopped = () => existsSync(STOP);
await Promise.all(Object.entries(targets).map(([name, find]) =>
  recordWatched(name, dir, find, name === 'blender' ? blenderIdle : () => name === 'panel', stopped)));
await window.close(); blender.kill(); panel.closeAllConnections(); panel.close(); rmSync(STOP, { force: true });
console.log('Recording saved.'); process.exit();
