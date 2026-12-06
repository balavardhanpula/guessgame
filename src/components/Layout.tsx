import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

const NAV = [
  { to: '/play', label: 'Play' },
  { to: '/daily', label: 'Daily' },
  { to: '/stats', label: 'Stats' },
  { to: '/how-to-play', label: 'How to play' },
];

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <a href="#main" className="skip">Skip to content</a>
      <header className="site-head">
        <Link to="/" className="wordmark" aria-label="Hunch home">
          Hunch
        </Link>
        <nav aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-foot">
        <p>
          Hunch is a number-guessing game by{' '}
          <a href="https://balavardhan.dev" target="_blank" rel="noreferrer">Bala Vardhan Pula</a>.
        </p>
        <a href="https://github.com/balavardhanpula/guessgame" target="_blank" rel="noreferrer">Source on GitHub</a>
      </footer>
    </div>
  );
}
