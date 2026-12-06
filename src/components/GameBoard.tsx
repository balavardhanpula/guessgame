import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  checkGuess,
  compare,
  formatTime,
  remainingRange,
  scoreGame,
  type Guess,
  type Mode,
  type ScoreBreakdown,
} from '../lib/game';
import { Tape } from './Tape';

export interface FinishedGame {
  won: boolean;
  guesses: Guess[];
  seconds: number;
  score: ScoreBreakdown;
  secret: number;
}

interface GameBoardProps {
  mode: Mode;
  secret: number;
  onFinish: (game: FinishedGame) => void;
  /** Hide the mode name when the page already shows its own title. */
  showTitle?: boolean;
}

export function GameBoard({ mode, secret, onFinish, showTitle = true }: GameBoardProps) {
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  const triesLeft = mode.tries - guesses.length;
  const range = remainingRange(mode.max, guesses);
  const seconds = startedAt ? (now - startedAt) / 1000 : 0;
  const last = guesses[guesses.length - 1];

  useEffect(() => {
    if (!startedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [startedAt]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const check = checkGuess(input, mode.max, guesses);
    if (!check.ok) {
      setError(check.reason);
      return;
    }
    const start = startedAt ?? Date.now();
    if (!startedAt) setStartedAt(start);
    const guess: Guess = { value: check.value, direction: compare(check.value, secret) };
    const next = [...guesses, guess];
    setGuesses(next);
    setInput('');
    setError('');

    const won = guess.direction === 'correct';
    if (won || next.length >= mode.tries) {
      const elapsed = (Date.now() - start) / 1000;
      onFinish({ won, guesses: next, seconds: elapsed, score: scoreGame(mode, next.length, elapsed, won), secret });
    } else {
      inputRef.current?.focus();
    }
  }

  const liveScore = scoreGame(mode, guesses.length + 1, seconds, true).total;

  return (
    <section className="board" aria-label={`${mode.name} game, numbers 1 to ${mode.max}`}>
      <header className={`board-head${showTitle ? '' : ' is-untitled'}`}>
        {showTitle && (
          <div>
            <p className="board-mode">{mode.name}</p>
            <p className="board-range">1 to {mode.max.toLocaleString('en-IN')}</p>
          </div>
        )}
        <dl className="board-meters">
          <div>
            <dt>Tries left</dt>
            <dd>
              <span className="pips" aria-hidden="true">
                {Array.from({ length: mode.tries }, (_, i) => (
                  <span key={i} className={i < guesses.length ? 'is-used' : ''} />
                ))}
              </span>
              <span className="sr-only">{triesLeft}</span>
              <span aria-hidden="true" className="pips-count">{triesLeft}</span>
            </dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd className="num">{formatTime(seconds)}</dd>
          </div>
          <div>
            <dt>If you hit now</dt>
            <dd className="num">{liveScore.toLocaleString('en-IN')}</dd>
          </div>
        </dl>
      </header>

      <Tape max={mode.max} guesses={guesses} />

      <div className="board-play">
        <p className="board-window">
          {guesses.length === 0 ? (
            <>
              Somewhere between <strong>1</strong> and <strong>{mode.max}</strong>
            </>
          ) : (
            <>
              Between <strong>{range.low}</strong> and <strong>{range.high}</strong>
              <span className="board-left"> · {range.high - range.low + 1} left</span>
            </>
          )}
        </p>

        <form className="guess-form" onSubmit={submit} noValidate>
          <label htmlFor="guess" className="sr-only">
            Your guess
          </label>
          <input
            id="guess"
            ref={inputRef}
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="go"
            placeholder={`${Math.floor((range.low + range.high) / 2)}?`}
            value={input}
            onChange={(e) => {
              setInput(e.target.value.replace(/[^\d]/g, '').slice(0, 4));
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby="guess-feedback"
          />
          <button type="submit" className="btn btn-ink">Guess</button>
        </form>

        <p id="guess-feedback" className={`feedback${error ? ' is-error' : last ? ` is-${last.direction}` : ''}`} aria-live="polite">
          {error
            ? error
            : last
              ? last.direction === 'higher'
                ? `${last.value} is too low. Go higher.`
                : `${last.value} is too high. Go lower.`
              : 'Start in the middle. Each clue rules out half.'}
        </p>
      </div>

      {guesses.length > 0 && (
        <ol className="history" aria-label="Your guesses">
          {guesses.map((g, i) => (
            <li key={g.value} className={`is-${g.direction}`}>
              <span className="history-n">{i + 1}</span>
              <span className="history-v num">{g.value}</span>
              <span className="history-d">{g.direction === 'higher' ? 'higher' : g.direction === 'lower' ? 'lower' : 'found'}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
