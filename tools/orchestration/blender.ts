import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { BLENDER, ROOT, childEnv } from '../environment/config';

const QUEUE = path.join(ROOT, 'blender', process.env.NEON_BRIDGE ?? '.bridge');
const GUARD = path.join(ROOT, 'tools/orchestration/blender_guard.py');
export interface BlenderResult { ok: boolean; seconds: number; output: string; where: 'live' | 'headless' }

export function liveBlenderPid(): number | undefined {
  try {
    const [pid, at] = readFileSync(path.join(QUEUE, 'alive'), 'utf8').split(' ');
    process.kill(Number(pid), 0);
    return Date.now() / 1000 - Number(at) < 10 ? Number(pid) : undefined;
  } catch { return undefined; }
}

export async function runBlender(script: string, args: string[], preferLive: boolean, blend = '', timeoutS = 900): Promise<BlenderResult> {
  mkdirSync(QUEUE, { recursive: true });
  const id = randomUUID(), result = path.join(QUEUE, `${id}.result.json`), end = Date.now() + timeoutS * 1000;
  const take = () => { const r = JSON.parse(readFileSync(result, 'utf8')); rmSync(result); return r; };
  if (preferLive && liveBlenderPid()) {
    writeFileSync(path.join(QUEUE, `${id}.job.json`), JSON.stringify({ id, script, args, blend }));
    while (Date.now() < end) {
      if (existsSync(result)) return { ...take(), where: 'live' };
      await new Promise(r => setTimeout(r, 200));
    }
    return { ok: false, seconds: timeoutS, output: 'Timed out in live Blender; the operator must check the window.', where: 'live' };
  }
  let log = '';
  await new Promise<void>(done => {
    const p = spawn(BLENDER, ['-b', '--factory-startup', '--python', GUARD, '--', '--neon-job', script, result, blend || '-', ...args],
      { cwd: ROOT, env: childEnv(), windowsHide: true, timeout: timeoutS * 1000 });
    p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
    p.on('error', e => { log += e.message; done(); });
    p.on('close', () => done());
  });
  return existsSync(result) ? { ...take(), where: 'headless' }
    : { ok: false, seconds: 0, output: `Blender ended without a result.\n${log.slice(-6000)}`, where: 'headless' };
}
