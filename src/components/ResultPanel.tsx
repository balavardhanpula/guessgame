import { useState, type ReactNode } from 'react';
import { formatTime, type Mode } from '../lib/game';
import type { FinishedGame } from './GameBoard';
import { Tape } from './Tape';

interface ResultPanelProps {
  mode: Mode;
  game: FinishedGame;
  shareText?: string;
  actions: ReactNode;
  note?: ReactNode;
}

export function ResultPanel({ mode, game, shareText, actions, note }: ResultPanelProps) {
  const [shared, setShared] = useState<'idle' | 'copied' | 'failed'>('idle');
  const { won, guesses, seconds, score, secret } = game;

  async function share() {
    if (!shareText) return;
    try {
      if (navigator.share) {
        await navigator.share({ text: shareText });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setShared('copied');
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') setShared('failed');
    }
  }

  return (
    <section className={`result ${won ? 'is-won' : 'is-lost'}`} aria-live="polite">
      <div className="result-top">
        <p className="result-kicker">{won ? `Found in ${guesses.length} of ${mode.tries}` : 'Out of tries'}</p>
        <p className="result-number num" aria-label={`The number was ${secret}`}>{secret}</p>
        <h2 className="result-title">{won ? (guesses.length <= 3 ? 'Uncanny.' : guesses.length <= 5 ? 'Sharp hunch.' : 'Got there.') : 'It slipped away.'}</h2>
      </div>

      <Tape max={mode.max} guesses={guesses} reveal={won ? null : secret} size="compact" />

      <dl className="result-stats">
        <div>
          <dt>Score</dt>
          <dd className="num">{score.total.toLocaleString('en-IN')}</dd>
        </div>
        <div>
          <dt>Guesses</dt>
          <dd className="num">{guesses.length}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd className="num">{formatTime(seconds)}</dd>
        </div>
      </dl>

      {won && (
        <table className="breakdown">
          <caption className="sr-only">Score breakdown</caption>
          <tbody>
            <tr><th scope="row">{mode.name} base</th><td className="num">{score.base.toLocaleString('en-IN')}</td></tr>
            <tr><th scope="row">Missed guesses</th><td className="num">−{score.missPenalty.toLocaleString('en-IN')}</td></tr>
            <tr><th scope="row">Time after 10 s</th><td className="num">−{score.timePenalty.toLocaleString('en-IN')}</td></tr>
            {score.efficiencyBonus > 0 && (
              <tr><th scope="row">Perfect-split bonus</th><td className="num">+{score.efficiencyBonus.toLocaleString('en-IN')}</td></tr>
            )}
          </tbody>
        </table>
      )}

      {note}

      <div className="result-actions">
        {shareText && (
          <button type="button" className="btn btn-tape" onClick={share}>
            {shared === 'copied' ? 'Copied to clipboard' : shared === 'failed' ? 'Could not copy' : 'Share result'}
          </button>
        )}
        {actions}
      </div>
    </section>
  );
}
