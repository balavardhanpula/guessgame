# Hunch

A number-guessing game. Guess, get told higher or lower, and watch a tape-measure number line shrink to what's still possible.

**Live:** https://vardhan-guessgame.vercel.app

## Features

- **Four ranges:** Easy (1–50), Normal (1–100), Hard (1–250) and Expert (1–1,000), each with its own try limit and score multiplier.
- **Daily challenge:** one seeded number per calendar day, one attempt, a spoiler-free shareable result and a win streak.
- **Live tape:** every clue greys out the impossible side; guesses outside the window are rejected without costing a try.
- **Scoring:** base points, a penalty per missed guess and per second after a 10-second grace, and a bonus for a perfect binary-search split.
- **Stats:** games, win rate, streaks, best scores per mode, a guess-count distribution and recent games, saved in `localStorage`.
- Keyboard-first input, screen-reader announcements and reduced-motion support.

## Tech

React 18, TypeScript, Vite, React Router, Vitest. The Archivo variable font is self-hosted through Fontsource.

## Run it

```bash
npm install
npm run dev     # local dev server
npm test        # game-logic tests
npm run build   # type-check and production build
```

Game rules and scoring live in `src/lib/game.ts`, with tests in `src/lib/game.test.ts`.
