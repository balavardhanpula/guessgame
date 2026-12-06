import { describe, expect, it } from 'vitest';
import {
  MODES,
  checkGuess,
  compare,
  dailySecret,
  dailyNumberLabel,
  formatTime,
  optimalGuesses,
  remainingRange,
  scoreGame,
  shareText,
  type Guess,
} from './game';

describe('compare', () => {
  it('points toward the secret', () => {
    expect(compare(10, 42)).toBe('higher');
    expect(compare(80, 42)).toBe('lower');
    expect(compare(42, 42)).toBe('correct');
  });
});

describe('remainingRange', () => {
  it('narrows with each clue', () => {
    const guesses: Guess[] = [
      { value: 50, direction: 'lower' },
      { value: 25, direction: 'higher' },
    ];
    expect(remainingRange(100, guesses)).toEqual({ low: 26, high: 49 });
  });
  it('collapses to the answer once found', () => {
    expect(remainingRange(100, [{ value: 7, direction: 'correct' }])).toEqual({ low: 7, high: 7 });
  });
});

describe('checkGuess', () => {
  const guesses: Guess[] = [{ value: 50, direction: 'lower' }];
  it('accepts a number inside the live range', () => {
    expect(checkGuess('30', 100, guesses)).toEqual({ ok: true, value: 30 });
  });
  it('rejects empty, decimal and out-of-range input', () => {
    expect(checkGuess('', 100, []).ok).toBe(false);
    expect(checkGuess('4.5', 100, []).ok).toBe(false);
    expect(checkGuess('0', 100, []).ok).toBe(false);
    expect(checkGuess('101', 100, []).ok).toBe(false);
  });
  it('rejects repeats and ruled-out numbers without using a try', () => {
    expect(checkGuess('50', 100, guesses)).toEqual({ ok: false, reason: 'You already tried 50.' });
    expect(checkGuess('70', 100, guesses).ok).toBe(false);
  });
});

describe('optimalGuesses', () => {
  it('matches binary search', () => {
    expect(optimalGuesses(100)).toBe(7);
    expect(optimalGuesses(1000)).toBe(10);
  });
});

describe('scoreGame', () => {
  it('scores zero for a loss', () => {
    expect(scoreGame(MODES.normal, 8, 30, false).total).toBe(0);
  });
  it('rewards a fast, efficient win', () => {
    const s = scoreGame(MODES.normal, 5, 8, true);
    expect(s.base).toBe(1500);
    expect(s.missPenalty).toBe(360);
    expect(s.timePenalty).toBe(0);
    expect(s.efficiencyBonus).toBe(375);
    expect(s.total).toBe(1515);
  });
  it('never goes below zero', () => {
    expect(scoreGame(MODES.easy, 10, 10000, true).total).toBe(0);
  });
});

describe('daily', () => {
  it('is stable for a date and within range', () => {
    const a = dailySecret('2026-12-06');
    expect(a).toBe(dailySecret('2026-12-06'));
    expect(a).toBeGreaterThanOrEqual(1);
    expect(a).toBeLessThanOrEqual(100);
  });
  it('numbers days from launch', () => {
    expect(dailyNumberLabel('2026-12-01')).toBe(1);
    expect(dailyNumberLabel('2026-12-06')).toBe(6);
  });
  it('builds a spoiler-free share text', () => {
    const text = shareText('2026-12-06', [
      { value: 50, direction: 'lower' },
      { value: 25, direction: 'correct' },
    ], 8, true, 'https://example.com');
    expect(text).toBe('Hunch #6 2/8\n⬇️🎯\nhttps://example.com');
  });
});

describe('formatTime', () => {
  it('formats minutes and seconds', () => {
    expect(formatTime(5)).toBe('0:05');
    expect(formatTime(125)).toBe('2:05');
  });
});
