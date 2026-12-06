export type ModeId = 'easy' | 'normal' | 'hard' | 'expert';

export interface Mode {
  id: ModeId;
  name: string;
  max: number;
  tries: number;
  multiplier: number;
  blurb: string;
}

export const MODES: Record<ModeId, Mode> = {
  easy: { id: 'easy', name: 'Easy', max: 50, tries: 10, multiplier: 1, blurb: 'A gentle warm-up.' },
  normal: { id: 'normal', name: 'Normal', max: 100, tries: 8, multiplier: 1.5, blurb: 'The classic: one to a hundred.' },
  hard: { id: 'hard', name: 'Hard', max: 250, tries: 8, multiplier: 2, blurb: 'One wasted guess and it slips away.' },
  expert: { id: 'expert', name: 'Expert', max: 1000, tries: 10, multiplier: 3, blurb: 'Only a perfect split survives.' },
};

export const MODE_LIST: Mode[] = [MODES.easy, MODES.normal, MODES.hard, MODES.expert];

export function isModeId(value: string | undefined): value is ModeId {
  return value !== undefined && value in MODES;
}

/** Fewest guesses that always finds a number in 1..max (binary search). */
export function optimalGuesses(max: number): number {
  return Math.ceil(Math.log2(max + 1));
}

export type Direction = 'higher' | 'lower' | 'correct';

export interface Guess {
  value: number;
  direction: Direction;
}

export interface Range {
  low: number;
  high: number;
}

/** The numbers still possible after the guesses so far. */
export function remainingRange(max: number, guesses: Guess[]): Range {
  let low = 1;
  let high = max;
  for (const g of guesses) {
    if (g.direction === 'higher') low = Math.max(low, g.value + 1);
    else if (g.direction === 'lower') high = Math.min(high, g.value - 1);
    else return { low: g.value, high: g.value };
  }
  return { low, high };
}

export function compare(guess: number, secret: number): Direction {
  if (guess === secret) return 'correct';
  return guess < secret ? 'higher' : 'lower';
}

export type GuessCheck =
  | { ok: true; value: number }
  | { ok: false; reason: string };

/** Validates raw input without using up a try. */
export function checkGuess(raw: string, max: number, guesses: Guess[]): GuessCheck {
  const trimmed = raw.trim();
  if (trimmed === '') return { ok: false, reason: 'Type a number first.' };
  if (!/^\d+$/.test(trimmed)) return { ok: false, reason: 'Whole numbers only.' };
  const value = Number(trimmed);
  if (value < 1 || value > max) return { ok: false, reason: `Pick a number from 1 to ${max}.` };
  if (guesses.some((g) => g.value === value)) return { ok: false, reason: `You already tried ${value}.` };
  const { low, high } = remainingRange(max, guesses);
  if (value < low) return { ok: false, reason: `${value} is already ruled out. It's ${low} or more.` };
  if (value > high) return { ok: false, reason: `${value} is already ruled out. It's ${high} or less.` };
  return { ok: true, value };
}

export interface ScoreBreakdown {
  base: number;
  missPenalty: number;
  timePenalty: number;
  efficiencyBonus: number;
  total: number;
}

const BASE_SCORE = 1000;
const MISS_PENALTY = 60;
const TIME_PENALTY_PER_SECOND = 2;
const TIME_GRACE_SECONDS = 10;
const EFFICIENCY_BONUS = 250;

export function scoreGame(mode: Mode, guessCount: number, seconds: number, won: boolean): ScoreBreakdown {
  if (!won) return { base: 0, missPenalty: 0, timePenalty: 0, efficiencyBonus: 0, total: 0 };
  const base = Math.round(BASE_SCORE * mode.multiplier);
  const missPenalty = Math.round((guessCount - 1) * MISS_PENALTY * mode.multiplier);
  const timePenalty = Math.max(0, Math.floor(seconds) - TIME_GRACE_SECONDS) * TIME_PENALTY_PER_SECOND;
  const efficiencyBonus = guessCount <= optimalGuesses(mode.max) ? Math.round(EFFICIENCY_BONUS * mode.multiplier) : 0;
  const total = Math.max(0, base - missPenalty - timePenalty + efficiencyBonus);
  return { base, missPenalty, timePenalty, efficiencyBonus, total };
}

export function randomSecret(max: number, rng: () => number = Math.random): number {
  return Math.floor(rng() * max) + 1;
}

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DAILY_MODE: Mode = { ...MODES.normal, name: 'Daily' };

/** Same number for everyone on the same calendar day. */
export function dailySecret(key: string = dateKey()): number {
  return randomSecret(DAILY_MODE.max, mulberry32(hashString(`hunch:${key}`)));
}

export function dailyNumberLabel(key: string = dateKey()): number {
  const start = Date.UTC(2026, 11, 1);
  const [y, m, d] = key.split('-').map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - start) / 86400000) + 1;
}

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function shareText(key: string, guesses: Guess[], tries: number, won: boolean, url: string): string {
  const icons = guesses.map((g) => (g.direction === 'correct' ? '🎯' : g.direction === 'higher' ? '⬆️' : '⬇️')).join('');
  const result = won ? `${guesses.length}/${tries}` : `X/${tries}`;
  return `Hunch #${dailyNumberLabel(key)} ${result}\n${icons}\n${url}`;
}
