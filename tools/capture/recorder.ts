/** Records single windows (never the whole desktop) to crash-safe MKV files. */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function hwndOfPid(pid: number): string {
  const h = execFileSync('powershell.exe', ['-NoProfile', '-Command', `(Get-Process -Id ${Number(pid)}).MainWindowHandle`], { encoding: 'utf8' }).trim();
  if (!/^[1-9]\d*$/.test(h)) throw new Error(`Process ${pid} has no window.`);
  return h;
}
export type Target = { hwnd: string } | { title: string };

export function record(target: Target, file: string, opts: { fps?: number; width?: number; height?: number } = {}) {
  mkdirSync(path.dirname(file), { recursive: true });
  const startedAt = Date.now(), live = file.replace(/\.mkv$/, '.live.mkv');
  const t = 'hwnd' in target ? `hwnd=${target.hwnd}` : `window_title='${target.title}'`;
  const src = `gfxcapture=${t}:max_framerate=${opts.fps ?? 30}:capture_cursor=0:width=${opts.width ?? -2}:height=${opts.height ?? -2}:resize_mode=scale_aspect,hwdownload,format=bgra,format=yuv420p`;
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'warning', '-y', '-f', 'lavfi', '-i', src, '-fps_mode', 'cfr', '-r', String(opts.fps ?? 30),
    '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '21',
    // Write every frame straight away, so ending or crashing never loses footage.
    '-bf', '0', '-delay', '0', '-rc-lookahead', '0', '-flush_packets', '1', '-cluster_time_limit', '500', live], { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
  writeFileSync(`${file}.json`, JSON.stringify({ startedAt }));
  let log = ''; p.stderr.on('data', d => log = (log + d).slice(-4000));
  const closed = new Promise<{ code: number | null; log: string }>(r => p.on('close', code => r({ code, log })));
  return { pid: p.pid, closed, stop: () => {
    p.stdin.write('q');
    // A motionless window sends no frames, so ffmpeg may not notice 'q'. MKV stays valid if ended.
    const t = setTimeout(() => p.kill(), 4000);
    const stoppedAt = Date.now();
    return closed.then(r => {
      clearTimeout(t);
      const tmp = file.replace(/\.mkv$/, '.tmp.mkv');
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', live, '-c', 'copy', tmp]); // adds duration and index
      renameSync(tmp, file); rmSync(live);
      writeFileSync(`${file}.json`, JSON.stringify({ startedAt, stoppedAt }));
      return r;
    });
  } };
}
