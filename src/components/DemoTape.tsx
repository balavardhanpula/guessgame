import { useEffect, useState } from 'react';
import { compare, type Guess } from '../lib/game';
import { Tape } from './Tape';

const SECRET = 37;
const SCRIPT = [50, 25, 37];

function buildGuesses(step: number): Guess[] {
  return SCRIPT.slice(0, step).map((value) => ({ value, direction: compare(value, SECRET) }));
}

/** The home-page moment: a scripted three-guess search, looping. */
export function DemoTape() {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [step, setStep] = useState(reduced ? SCRIPT.length : 0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setTimeout(() => setStep((s) => (s >= SCRIPT.length + 1 ? 0 : s + 1)), step === 0 ? 900 : step > SCRIPT.length ? 2400 : 1300);
    return () => window.clearTimeout(id);
  }, [step, reduced]);

  const shown = Math.min(step, SCRIPT.length);
  const guesses = buildGuesses(shown);
  const last = guesses[guesses.length - 1];

  return (
    <div className="demo" aria-hidden="true">
      <Tape max={100} guesses={guesses} />
      <p className="demo-caption">
        {!last && 'A number from 1 to 100.'}
        {last?.direction === 'lower' && `${last.value}? Lower. Half the tape is gone.`}
        {last?.direction === 'higher' && `${last.value}? Higher. A quarter is left.`}
        {last?.direction === 'correct' && `${last.value}. Found in three.`}
      </p>
    </div>
  );
}
