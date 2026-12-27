import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const KEY_FILE = path.join(homedir(), '.neon-dino', 'gmi-key.dpapi');
export const BLENDER = process.env.BLENDER_PATH ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe';
const SETTINGS_FILE = path.join(ROOT, 'astra/settings.json');

/** Non-secret settings. modelId stays null until it has been seen in the authenticated catalogue. */
export interface Settings {
  baseURL: string;
  modelId: string | null;
  reasoningEffort: 'low' | 'medium' | 'high' | 'xhigh' | 'max';
  maxOutputTokens: number;
  /** Hard stop for the whole project. Null means no paid call is allowed. */
  maxSpendUsd: number | null;
  /** USD per million tokens, copied from the GMI console. Null means no paid call is allowed. */
  price: null | {
    input: number; cachedInput: number; output: number;
    longContextOver: number; longInput: number; longCachedInput: number; longOutput: number;
    source: string;
  };
}

export function loadSettings(): Settings {
  const s = JSON.parse(readFileSync(SETTINGS_FILE, 'utf8')) as Settings;
  if (process.env.GMI_BASE_URL) s.baseURL = process.env.GMI_BASE_URL;
  if (process.env.GMI_MODEL_ID) s.modelId = process.env.GMI_MODEL_ID;
  if (process.env.GMI_MAX_SPEND_USD) s.maxSpendUsd = Number(process.env.GMI_MAX_SPEND_USD);
  return s;
}
export const saveSettings = (s: Settings) => writeFileSync(SETTINGS_FILE, JSON.stringify(s, null, 2) + '\n');

export const hasKey = () => Boolean(process.env.GMI_API_KEY) || existsSync(KEY_FILE);

let cached: string | undefined;
export function getKey(): string {
  if (cached) return cached;
  if (process.env.GMI_API_KEY) cached = process.env.GMI_API_KEY.trim();
  else if (existsSync(KEY_FILE)) {
    const ps = `$s = Get-Content -Raw -LiteralPath '${KEY_FILE.replaceAll("'", "''")}' | ForEach-Object Trim | ConvertTo-SecureString; ` +
      `[Console]::Out.Write([Net.NetworkCredential]::new('', $s).Password)`;
    cached = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8' }).trim();
  }
  if (!cached) throw new Error('No GMI key configured. Run tools/environment/set-key.ps1.');
  return cached;
}

/** Remove the key (if loaded) and anything shaped like a credential before text is stored or shown. */
export function redact(text: string): string {
  const out = cached ? text.replaceAll(cached, '[REDACTED]') : text;
  const places = [ROOT, homedir()].flatMap(p => [p, p.replaceAll('\\', '\\\\'), p.replaceAll('\\', '\\\\\\\\'), p.replaceAll('\\', '/'), encodeURI(p.replaceAll('\\', '/'))]);
  return places.reduce((t, p, i) => t.replaceAll(p, i < 5 ? '<project>' : '<home>'), out)
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]{12,}=*/gi, 'Bearer [REDACTED]')
    .replace(/\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]+/g, '[REDACTED]')
    .replace(/\bsk-[A-Za-z0-9_-]{16,}/g, '[REDACTED]');
}

/** Environment for anything Astra causes to run: secrets removed. */
export function childEnv(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env)
    .filter(([k]) => !/^GMI_|KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL/i.test(k)));
}
