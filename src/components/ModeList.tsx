import { Link } from 'react-router-dom';
import { MODE_LIST, optimalGuesses } from '../lib/game';
import { bestScore, loadStats } from '../lib/storage';

export function ModeList() {
  const stats = loadStats();
  return (
    <ul className="modes">
      {MODE_LIST.map((mode) => {
        const best = bestScore(stats, mode.id);
        const slack = mode.tries - optimalGuesses(mode.max);
        return (
          <li key={mode.id}>
            <Link to={`/play/${mode.id}`} className="mode">
              <span className="mode-name">{mode.name}</span>
              <span className="mode-range num">1–{mode.max.toLocaleString('en-IN')}</span>
              <span className="mode-meta">
                {mode.tries} tries
                <span className="mode-slack">{slack > 0 ? `${slack} to spare` : 'no room for error'}</span>
              </span>
              <span className="mode-blurb">{mode.blurb}</span>
              <span className="mode-best">{best !== null ? <>Best <b className="num">{best.toLocaleString('en-IN')}</b></> : 'Not played yet'}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
