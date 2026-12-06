import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MODE_LIST, dateKey, formatTime } from '../lib/game';
import { bestScore, dailyStreaks, loadStats, resetStats, type Stats as StatsData } from '../lib/storage';

const MODE_NAMES: Record<string, string> = { daily: 'Daily', ...Object.fromEntries(MODE_LIST.map((m) => [m.id, m.name])) };

export function Stats() {
  const [stats, setStats] = useState<StatsData>(loadStats);
  const [confirming, setConfirming] = useState(false);
  const games = stats.history;
  const wins = games.filter((g) => g.won);
  const streak = dailyStreaks(stats, dateKey());

  if (games.length === 0) {
    return (
      <section className="section section-first empty">
        <h1>No games yet</h1>
        <p>Play a round and your scores, streaks and guess patterns will show up here.</p>
        <div className="hero-actions">
          <Link to="/daily" className="btn btn-ink">Play today's daily</Link>
          <Link to="/play" className="btn btn-line">Free play</Link>
        </div>
      </section>
    );
  }

  const distribution = new Map<number, number>();
  for (const g of wins) distribution.set(g.guesses, (distribution.get(g.guesses) ?? 0) + 1);
  const maxGuesses = Math.max(...wins.map((g) => g.guesses), 1);
  const rows = Array.from({ length: maxGuesses }, (_, i) => i + 1);
  const peak = Math.max(...distribution.values(), 1);

  return (
    <div className="section section-first stats">
      <div className="section-head">
        <h1>Your stats</h1>
        <p>Saved in this browser only.</p>
      </div>

      <dl className="tiles">
        <div><dt>Games</dt><dd className="num">{games.length}</dd></div>
        <div><dt>Win rate</dt><dd className="num">{Math.round((wins.length / games.length) * 100)}%</dd></div>
        <div><dt>Daily streak</dt><dd className="num">{streak.current}</dd></div>
        <div><dt>Longest streak</dt><dd className="num">{streak.best}</dd></div>
      </dl>

      <div className="stats-grid">
        <section>
          <h2>Guesses to win</h2>
          {wins.length === 0 ? (
            <p className="muted">No wins yet. They'll chart here.</p>
          ) : (
            <ul className="bars">
              {rows.map((n) => {
                const count = distribution.get(n) ?? 0;
                return (
                  <li key={n}>
                    <span className="bars-n num">{n}</span>
                    <span className="bars-track">
                      <span className="bars-fill" style={{ width: `${(count / peak) * 100}%` }} />
                    </span>
                    <span className="bars-c num">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <h2>Best scores</h2>
          <ul className="bests">
            {[...MODE_LIST.map((m) => m.id), 'daily' as const].map((id) => {
              const best = bestScore(stats, id);
              return (
                <li key={id}>
                  <span>{MODE_NAMES[id]}</span>
                  <span className="num">{best !== null ? best.toLocaleString('en-IN') : '—'}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section>
        <h2>Recent games</h2>
        <table className="recent">
          <thead>
            <tr><th scope="col">Mode</th><th scope="col">Result</th><th scope="col">Guesses</th><th scope="col">Time</th><th scope="col">Score</th></tr>
          </thead>
          <tbody>
            {games.slice(0, 10).map((g) => (
              <tr key={g.playedAt}>
                <td>{MODE_NAMES[g.mode]}</td>
                <td className={g.won ? 'is-win' : 'is-loss'}>{g.won ? 'Won' : 'Lost'}</td>
                <td className="num">{g.guesses}</td>
                <td className="num">{formatTime(g.seconds)}</td>
                <td className="num">{g.score.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="reset">
        {confirming ? (
          <>
            <span>Delete all {games.length} games and your streak? This can't be undone.</span>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                resetStats();
                setStats(loadStats());
                setConfirming(false);
              }}
            >
              Delete stats
            </button>
            <button type="button" className="btn btn-line" onClick={() => setConfirming(false)}>Keep them</button>
          </>
        ) : (
          <button type="button" className="btn btn-quiet" onClick={() => setConfirming(true)}>Reset stats</button>
        )}
      </div>
    </div>
  );
}
