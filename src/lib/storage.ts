import type { Guess, ModeId } from './game';

export interface GameRecord {
  mode: ModeId | 'daily';
  won: boolean;
  guesses: number;
  seconds: number;
  score: number;
  playedAt: string;
  dateKey?: string;
}

export interface DailyResult {
  dateKey: string;
  won: boolean;
  guesses: Guess[];
  seconds: number;
  score: number;
}

export interface Stats {
  history: GameRecord[];
  daily: Record<string, DailyResult>;
}

const KEY = 'hunch:stats:v1';
const MAX_HISTORY = 200;

const empty = (): Stats => ({ history: [], daily: {} });

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Stats>;
    return { history: parsed.history ?? [], daily: parsed.daily ?? {} };
  } catch {
    return empty();
  }
}

function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    // Storage can be unavailable (private mode, quota); the game still works without it.
  }
}

export function recordGame(record: GameRecord, daily?: DailyResult): Stats {
  const stats = loadStats();
  stats.history = [record, ...stats.history].slice(0, MAX_HISTORY);
  if (daily) stats.daily[daily.dateKey] = daily;
  saveStats(stats);
  return stats;
}

export function resetStats(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export function bestScore(stats: Stats, mode: GameRecord['mode']): number | null {
  const scores = stats.history.filter((g) => g.mode === mode && g.won).map((g) => g.score);
  return scores.length ? Math.max(...scores) : null;
}

/** Consecutive daily wins ending today or yesterday, and the longest ever. */
export function dailyStreaks(stats: Stats, today: string): { current: number; best: number } {
  const wins = new Set(Object.values(stats.daily).filter((d) => d.won).map((d) => d.dateKey));
  const dayMs = 86400000;
  const toTime = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  const sorted = [...wins].map(toTime).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let prev = -Infinity;
  for (const t of sorted) {
    run = t - prev === dayMs ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  let current = 0;
  let cursor = toTime(today);
  if (!wins.has(today)) cursor -= dayMs;
  const has = (t: number) => sorted.includes(t);
  while (has(cursor)) {
    current += 1;
    cursor -= dayMs;
  }
  return { current, best };
}
