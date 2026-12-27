/** Films a second Astra task running in parallel. Usage: tsx second-panel.ts <session id>; ends with that task. */
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { ROOT } from '../environment/config';
import { SESSIONS } from '../orchestration/log';
import { record } from './recorder';

const id = process.argv[2]!, file = path.join(SESSIONS, `${id}.jsonl`);
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const w = await chromium.launchPersistentContext(mkdtempSync(path.join(tmpdir(), 'neon-panel2-')), { channel: 'chrome', chromiumSandbox: true, headless: false, viewport: null,
  args: [`--app=http://127.0.0.1:5290/?session=${id}`, '--window-size=780,1010', '--window-position=60,30', '--disable-backgrounding-occluded-windows'] });
const page = w.pages()[0] ?? await w.waitForEvent('page');
await page.waitForLoadState(); await page.evaluate(() => { document.title = 'Astra parallel panel'; }); await sleep(1500);
const rec = record({ title: '^Astra parallel panel' }, path.join(ROOT, 'recording/raw', `parallel-${id}`, `panel-${Date.now()}.mkv`));
let open = true; w.on('close', () => { open = false; });
while (open && !(existsSync(file) && readFileSync(file, 'utf8').includes('"type":"task_end"'))) await sleep(3000);
await sleep(3000); await rec.stop().catch(() => {}); await w.close().catch(() => {}); process.exit();
