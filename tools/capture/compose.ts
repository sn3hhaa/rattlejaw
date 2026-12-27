import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

/** Real recorded time from the recorder's note, else the file's own duration. */
const seconds = (f: string) => {
  const note = existsSync(`${f}.json`) ? JSON.parse(readFileSync(`${f}.json`, 'utf8')) : {};
  return note.stoppedAt ? (note.stoppedAt - note.startedAt) / 1000 : Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
};

const FONT = "fontfile='C\\:/Windows/Fonts/segoeuib.ttf'";
/** 16:9 layout: Astra panel on the left, Blender or game on the right, watermark top right. */
export function sideBySide(left: string, right: string, out: string, chapter: string, speed = 1) {
  const text = chapter.replace(/[\\':%]/g, ' ');
  // A window that stops changing stops sending frames, so hold its last frame to the longer length.
  const length = Math.max(seconds(left), seconds(right)) / speed;
  const fit = (w: number) => `setpts=PTS/${speed},scale=${w}:996:force_original_aspect_ratio=decrease,pad=${w}:996:(ow-iw)/2:(oh-ih)/2:0x0b0e1c,setsar=1,tpad=stop=-1:stop_mode=clone`;
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', left, '-i', right, '-filter_complex',
    `[0:v]${fit(768)}[l];[1:v]${fit(1152)}[r];[l][r]hstack,pad=1920:1080:0:84:0x0b0e1c,` +
    `drawtext=${FONT}:text='${text}':x=28:y=26:fontsize=32:fontcolor=0xffd84a,` +
    `drawtext=${FONT}:text='X @sn3hhaa':x=w-tw-28:y=30:fontsize=24:fontcolor=white@0.6[v]`,
    '-map', '[v]', '-t', length.toFixed(3), '-r', '30', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
}
