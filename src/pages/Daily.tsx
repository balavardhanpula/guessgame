import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameBoard, type FinishedGame } from '../components/GameBoard';
import { ResultPanel } from '../components/ResultPanel';
import { DAILY_MODE, dailyNumberLabel, dailySecret, dateKey, scoreGame, shareText } from '../lib/game';
import { dailyStreaks, loadStats, recordGame } from '../lib/storage';

function untilMidnight(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.round((next.getTime() - now.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  return h > 0 ? `${h} h ${mins % 60} min` : `${mins} min`;
}

export function Daily() {
  const today = dateKey();
  const secret = dailySecret(today);
  const [result, setResult] = useState<FinishedGame | null>(() => {
    const saved = loadStats().daily[today];
    if (!saved) return null;
    return {
      won: saved.won,
      guesses: saved.guesses,
      seconds: saved.seconds,
      score: scoreGame(DAILY_MODE, saved.guesses.length, saved.seconds, saved.won),
      secret,
    };
  });
  const [countdown, setCountdown] = useState(untilMidnight);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(untilMidnight()), 30000);
    return () => window.clearInterval(id);
  }, []);

  function finish(game: FinishedGame) {
    recordGame(
      {
        mode: 'daily',
        won: game.won,
        guesses: game.guesses.length,
        seconds: Math.round(game.seconds),
        score: game.score.total,
        playedAt: new Date().toISOString(),
        dateKey: today,
      },
      { dateKey: today, won: game.won, guesses: game.guesses, seconds: Math.round(game.seconds), score: game.score.total },
    );
    setResult(game);
  }

  const streak = dailyStreaks(loadStats(), today);
  const url = typeof window !== 'undefined' ? `${window.location.origin}/daily` : '';

  return (
    <div className="page-play">
      <div className="daily-head">
        <h1>Daily #{dailyNumberLabel(today)}</h1>
        <p>One number for everyone today, 1 to 100, {DAILY_MODE.tries} tries. You get one go.</p>
      </div>
      {result ? (
        <ResultPanel
          mode={DAILY_MODE}
          game={result}
          shareText={shareText(today, result.guesses, DAILY_MODE.tries, result.won, url)}
          note={
            <p className="result-note">
              Streak {streak.current} · best {streak.best}. Next number in {countdown}.
            </p>
          }
          actions={<Link to="/play" className="btn btn-line">Free play while you wait</Link>}
        />
      ) : (
        <GameBoard mode={DAILY_MODE} secret={secret} onFinish={finish} showTitle={false} />
      )}
    </div>
  );
}
