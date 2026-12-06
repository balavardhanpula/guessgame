import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { GameBoard, type FinishedGame } from '../components/GameBoard';
import { ModeList } from '../components/ModeList';
import { ResultPanel } from '../components/ResultPanel';
import { MODES, isModeId, randomSecret } from '../lib/game';
import { bestScore, loadStats, recordGame } from '../lib/storage';

export function PlayPicker() {
  return (
    <section className="section section-first">
      <div className="section-head">
        <h1>Choose a range</h1>
        <p>Same rules in every mode: higher or lower, and the tape keeps score of what's left.</p>
      </div>
      <ModeList />
    </section>
  );
}

export function Play() {
  const { mode: modeParam } = useParams();
  const [round, setRound] = useState(0);
  const [secret, setSecret] = useState(() => (isModeId(modeParam) ? randomSecret(MODES[modeParam].max) : 1));
  const [finished, setFinished] = useState<FinishedGame | null>(null);
  const [newBest, setNewBest] = useState(false);

  if (!isModeId(modeParam)) return <Navigate to="/play" replace />;
  const mode = MODES[modeParam];

  function finish(game: FinishedGame) {
    const previous = bestScore(loadStats(), mode.id);
    recordGame({
      mode: mode.id,
      won: game.won,
      guesses: game.guesses.length,
      seconds: Math.round(game.seconds),
      score: game.score.total,
      playedAt: new Date().toISOString(),
    });
    setNewBest(game.won && (previous === null || game.score.total > previous));
    setFinished(game);
  }

  function again() {
    setSecret(randomSecret(mode.max));
    setFinished(null);
    setNewBest(false);
    setRound((r) => r + 1);
  }

  return (
    <div className="page-play">
      {finished ? (
        <ResultPanel
          mode={mode}
          game={finished}
          note={newBest ? <p className="result-note">New personal best for {mode.name}.</p> : null}
          actions={
            <>
              <button type="button" className="btn btn-ink" onClick={again}>Play again</button>
              <Link to="/play" className="btn btn-line">Change range</Link>
            </>
          }
        />
      ) : (
        <GameBoard key={`${mode.id}-${round}`} mode={mode} secret={secret} onFinish={finish} />
      )}
    </div>
  );
}
