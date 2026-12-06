import { useMemo } from 'react';
import { remainingRange, type Guess } from '../lib/game';

interface TapeProps {
  max: number;
  guesses: Guess[];
  /** Shown as a marker when the game is over and was lost. */
  reveal?: number | null;
  size?: 'large' | 'compact';
  label?: string;
}

const STEPS = [1, 2, 5, 10, 25, 50, 100, 250, 500];

function tickSteps(max: number) {
  const major = STEPS.find((s) => max / s <= 10) ?? 1000;
  const minorCandidates = STEPS.filter((s) => s < major && major % s === 0);
  const minor = minorCandidates.reverse().find((s) => max / s <= 60) ?? major;
  return { major, minor };
}

const pct = (n: number) => `${n}%`;

export function Tape({ max, guesses, reveal = null, size = 'large', label }: TapeProps) {
  const { major, minor } = useMemo(() => tickSteps(max), [max]);
  const majors = useMemo(() => {
    const list: number[] = [];
    for (let v = major; v < max; v += major) list.push(v);
    return list;
  }, [major, max]);

  const range = remainingRange(max, guesses);
  const left = ((range.low - 1) / max) * 100;
  const right = (range.high / max) * 100;
  const pos = (v: number) => ((v - 0.5) / max) * 100;
  const solved = guesses.some((g) => g.direction === 'correct');

  const minorPct = (minor / max) * 100;

  // Hide labels that would collide; the latest guess and the answer always keep theirs.
  const visibleLabels = useMemo(() => {
    const gap = size === 'compact' ? 10 : 8;
    const order = [...guesses].reverse().sort((a, b) => Number(b.direction === 'correct') - Number(a.direction === 'correct'));
    const shown: number[] = reveal !== null ? [pos(reveal)] : [];
    const keep = new Set<number>();
    for (const g of order) {
      const p = pos(g.value);
      if (shown.every((s) => Math.abs(s - p) >= gap)) {
        shown.push(p);
        keep.add(g.value);
      }
    }
    return keep;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guesses, reveal, size, max]);

  return (
    <figure
      className={`tape tape-${size}${solved ? ' is-solved' : ''}`}
      aria-label={label ?? `Number line from 1 to ${max}. Still possible: ${range.low} to ${range.high}.`}
      role="img"
    >
      <div className="tape-band" style={{ ['--minor' as string]: pct(minorPct) }}>
        {majors.map((v) => (
          <span key={v} className="tape-major" style={{ left: pct((v / max) * 100) }}>
            <span>{v}</span>
          </span>
        ))}
        <span className="tape-out" style={{ left: 0, width: pct(left) }} />
        <span className="tape-out" style={{ left: pct(right), width: pct(100 - right) }} />
        <span className="tape-window" style={{ left: pct(left), width: pct(right - left) }} />
        {guesses.map((g) => (
          <span key={g.value} className={`tape-guess is-${g.direction}`} style={{ left: pct(pos(g.value)) }}>
            {visibleLabels.has(g.value) && <span>{g.value}</span>}
          </span>
        ))}
        {reveal !== null && !solved && (
          <span className="tape-guess is-reveal" style={{ left: pct(pos(reveal)) }}>
            <span>{reveal}</span>
          </span>
        )}
      </div>
      <div className="tape-ends" aria-hidden="true">
        <span>1</span>
        <span>{max}</span>
      </div>
    </figure>
  );
}
