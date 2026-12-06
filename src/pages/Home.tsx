import { Link } from 'react-router-dom';
import { DemoTape } from '../components/DemoTape';
import { ModeList } from '../components/ModeList';
import { dateKey, dailyNumberLabel } from '../lib/game';
import { loadStats } from '../lib/storage';

export function Home() {
  const today = dateKey();
  const todays = loadStats().daily[today];

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1 className="display">
            Guess the number.
            <br />
            Cut the tape.
          </h1>
          <p className="lede">
            Every guess tells you higher or lower, and the tape shrinks to what's still possible. Split it well and
            you'll find any number from 1 to 100 in seven tries or fewer.
          </p>
          <div className="hero-actions">
            <Link to="/daily" className="btn btn-ink">
              {todays ? `See daily #${dailyNumberLabel(today)} result` : `Play daily #${dailyNumberLabel(today)}`}
            </Link>
            <Link to="/play/normal" className="btn btn-line">Quick game</Link>
          </div>
        </div>
        <DemoTape />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Pick your range</h2>
          <p>Wider ranges score more. Finish in the fewest possible guesses for a bonus.</p>
        </div>
        <ModeList />
      </section>
    </>
  );
}
