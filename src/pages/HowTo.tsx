import { Link } from 'react-router-dom';
import { Tape } from '../components/Tape';
import { MODE_LIST, optimalGuesses } from '../lib/game';

export function HowTo() {
  return (
    <article className="section section-first prose">
      <h1>How to play</h1>
      <p className="lede">
        Hunch picks a secret whole number. You guess, and it answers <em>higher</em> or <em>lower</em>. Find it before
        your tries run out.
      </p>

      <h2>Reading the tape</h2>
      <p>
        The yellow tape is every number the secret could be. Each clue greys out the side it can't be on, so the bright
        window is always exactly what's left. Here, 50 was too high and 25 was too low:
      </p>
      <Tape
        max={100}
        size="compact"
        guesses={[
          { value: 50, direction: 'lower' },
          { value: 25, direction: 'higher' },
        ]}
        label="Example: after guessing 50 (too high) and 25 (too low), the possible numbers are 26 to 49."
      />
      <p>
        Guesses outside the window don't cost a try. Hunch tells you they're already ruled out.
      </p>

      <h2>The trick</h2>
      <p>
        Always guess the middle of the window. Each guess then rules out half of what's left, which is why 1 to 100
        never needs more than {optimalGuesses(100)} guesses, and 1 to 1,000 never more than {optimalGuesses(1000)}.
        The input's placeholder shows the midpoint if you want a nudge.
      </p>

      <h2>Scoring</h2>
      <ul className="rules">
        <li>Every mode starts from 1,000 points times its multiplier.</li>
        <li>Each guess before the right one costs 60 points times the multiplier.</li>
        <li>The clock starts at your first guess. After 10 seconds, each second costs 2 points.</li>
        <li>Win in the perfect-split number of guesses or fewer for a bonus of 250 times the multiplier.</li>
        <li>Run out of tries and the round scores 0.</li>
      </ul>

      <table className="modes-table">
        <thead>
          <tr><th scope="col">Mode</th><th scope="col">Range</th><th scope="col">Tries</th><th scope="col">Perfect split</th><th scope="col">Multiplier</th></tr>
        </thead>
        <tbody>
          {MODE_LIST.map((m) => (
            <tr key={m.id}>
              <th scope="row">{m.name}</th>
              <td className="num">1–{m.max.toLocaleString('en-IN')}</td>
              <td className="num">{m.tries}</td>
              <td className="num">{optimalGuesses(m.max)}</td>
              <td className="num">×{m.multiplier}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>The daily</h2>
      <p>
        Everyone gets the same number each day, 1 to 100 with 8 tries, and you get one attempt. Share your result as a
        row of arrows that doesn't give the number away, and win on consecutive days to build a streak.
      </p>

      <div className="hero-actions">
        <Link to="/daily" className="btn btn-ink">Play today's daily</Link>
        <Link to="/play" className="btn btn-line">Free play</Link>
      </div>
    </article>
  );
}

export function NotFound() {
  return (
    <section className="section section-first empty">
      <h1>Nothing at this number</h1>
      <p>That page doesn't exist. The game does, though.</p>
      <div className="hero-actions">
        <Link to="/" className="btn btn-ink">Go home</Link>
      </div>
    </section>
  );
}
