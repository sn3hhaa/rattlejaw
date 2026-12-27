import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { ROOT, childEnv } from '../environment/config';

export const GAME_URL = 'http://127.0.0.1:5273';
let server: ChildProcess | undefined, browser: BrowserContext | undefined, page: Page | undefined;
let logs: string[] = [];

const up = () => fetch(GAME_URL, { signal: AbortSignal.timeout(1500) }).then(r => r.ok, () => false);
export async function ensureServer() {
  if (await up()) return;
  server = spawn(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js')], { cwd: ROOT, env: childEnv(), windowsHide: true, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { if (await up()) return; await new Promise(r => setTimeout(r, 250)); }
  throw new Error('The Vite dev server did not start.');
}

/** Real installed Chrome, with its own temporary profile. Only localhost is reachable from the game. */
export async function openGame(visible: boolean): Promise<Page> {
  await ensureServer();
  if (page && !page.isClosed()) return page;
  browser = await chromium.launchPersistentContext(mkdtempSync(path.join(tmpdir(), 'neon-game-')), {
    channel: 'chrome', chromiumSandbox: true, headless: !visible, env: childEnv() as Record<string, string>, viewport: visible ? null : { width: 1280, height: 720 },
    args: ['--force_high_performance_gpu', '--autoplay-policy=no-user-gesture-required', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
      ...(visible ? [`--app=${GAME_URL}`, '--window-size=1296,759', '--window-position=600,40'] : [])] });
  await browser.route('**/*', r => /^(http:\/\/127\.0\.0\.1:5273|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort());
  page = browser.pages()[0] ?? await browser.newPage();
  page.on('console', m => logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', e => logs.push(`pageerror: ${e.stack ?? e.message}`));
  page.on('requestfailed', r => logs.push(`requestfailed: ${r.url()}`));
  return page;
}

export type Step =
  | { do: 'wait'; ms: number } | { do: 'press'; key: string } | { do: 'down'; key: string } | { do: 'up'; key: string }
  | { do: 'click'; selector?: string; x?: number; y?: number } | { do: 'move'; x: number; y: number }
  | { do: 'eval'; js: string } | { do: 'screenshot'; name: string };

export async function playtest(steps: Step[], opts: { reload: boolean; visible: boolean }) {
  const p = await openGame(opts.visible);
  if (opts.reload || p.url() === 'about:blank') { logs = []; await p.goto(GAME_URL, { waitUntil: 'load', timeout: 60_000 }); }
  const results: string[] = [], shots: string[] = [];
  const dir = path.join(ROOT, 'recording/screenshots'); mkdirSync(dir, { recursive: true });
  for (const s of steps) {
    try {
      if (s.do === 'wait') await p.waitForTimeout(Math.min(s.ms, 60_000));
      else if (s.do === 'press') await p.keyboard.press(s.key);
      else if (s.do === 'down') await p.keyboard.down(s.key);
      else if (s.do === 'up') await p.keyboard.up(s.key);
      else if (s.do === 'move') await p.mouse.move(s.x, s.y);
      else if (s.do === 'click') s.selector ? await p.click(s.selector, { timeout: 5000 }) : await p.mouse.click(s.x ?? 0, s.y ?? 0);
      else if (s.do === 'eval') results.push(`eval ${s.js.slice(0, 80)} => ${JSON.stringify(await p.evaluate(s.js))?.slice(0, 4000)}`);
      else if (s.do === 'screenshot') {
        const f = path.join(dir, `${Date.now()}-${s.name.replace(/[^\w-]/g, '_')}.png`);
        await p.screenshot({ path: f }); shots.push(f);
      }
    } catch (e) { results.push(`${s.do} failed: ${(e as Error).message.slice(0, 600)}`); }
  }
  return { results, shots, console: logs.slice(-80) };
}

export async function closeBrowser() {
  await browser?.close().catch(() => {}); browser = page = undefined;
  server?.kill(); server = undefined;
}
