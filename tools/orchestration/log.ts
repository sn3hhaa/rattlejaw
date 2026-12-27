import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, redact, type Settings } from '../environment/config';

// NEON_STATE_DIR lets the setup check run against a mock without touching the real records.
export const STATE = process.env.NEON_STATE_DIR ?? path.join(ROOT, 'astra');
export const SESSIONS = path.join(STATE, 'sessions');
const USAGE = path.join(STATE, 'usage/usage.jsonl');

export interface AstraEvent { t: number; type: string; [k: string]: unknown }

/** One append-only JSONL file per task. The activity panel only ever renders this file. */
export class Session {
  readonly file: string;
  constructor(readonly id: string) {
    mkdirSync(SESSIONS, { recursive: true });
    this.file = path.join(SESSIONS, `${id}.jsonl`);
  }
  emit(type: string, data: Record<string, unknown> = {}) {
    appendFileSync(this.file, redact(JSON.stringify({ t: Date.now(), type, ...data })) + '\n');
  }
}

export function latestSession(): string | undefined {
  if (!existsSync(SESSIONS)) return;
  return readdirSync(SESSIONS).filter(f => f.endsWith('.jsonl')).sort().at(-1);
}

export interface UsageRow {
  t: number; session: string; responseId: string; model: string;
  input: number; cachedInput: number; output: number; reasoning: number; total: number; ms: number;
  estUsd: number;
  /** The reply was cut off: tokens are unknown and estUsd is a high guess. */
  usageUnavailable?: boolean;
}

export function cost(p: NonNullable<Settings['price']>, input: number, cachedInput: number, output: number): number {
  const long = input > p.longContextOver;
  return ((input - cachedInput) * (long ? p.longInput : p.input)
    + cachedInput * (long ? p.longCachedInput : p.cachedInput)
    + output * (long ? p.longOutput : p.output)) / 1e6;
}

export function recordUsage(row: UsageRow) {
  mkdirSync(path.dirname(USAGE), { recursive: true });
  appendFileSync(USAGE, JSON.stringify(row) + '\n');
}

export function totals() {
  const rows: UsageRow[] = existsSync(USAGE)
    ? readFileSync(USAGE, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  const sum = (k: 'input' | 'cachedInput' | 'output' | 'reasoning' | 'total' | 'ms' | 'estUsd') => rows.reduce((a, r) => a + r[k], 0);
  return {
    calls: rows.length, input: sum('input'), cachedInput: sum('cachedInput'), output: sum('output'),
    reasoning: sum('reasoning'), total: sum('total'), modelMs: sum('ms'), estUsd: sum('estUsd'),
    callsWithoutUsage: rows.filter(r => r.usageUnavailable).length,
  };
}

/** Parallel tasks each hold the worst case of their call in flight, so together they respect the cap. */
const HOLDS = path.join(STATE, 'usage/holds');
export function hold(usd: number) { mkdirSync(HOLDS, { recursive: true }); writeFileSync(path.join(HOLDS, String(process.pid)), String(usd)); }
export function release() { rmSync(path.join(HOLDS, String(process.pid)), { force: true }); }
export function heldByOthers(): number {
  if (!existsSync(HOLDS)) return 0;
  return readdirSync(HOLDS).filter(p => p !== String(process.pid)).reduce((sum, p) => {
    try { process.kill(Number(p), 0); return sum + Number(readFileSync(path.join(HOLDS, p), 'utf8')); } catch { rmSync(path.join(HOLDS, p), { force: true }); return sum; }
  }, 0);
}
