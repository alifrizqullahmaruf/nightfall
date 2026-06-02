# Nightfall

> A two-player tactical card duel for the browser — **The Hunter** vs **The Beast**. Hunt the beast, or seize the city before dawn.

Nightfall is a turn-based card game of hidden information and bluff. Each player arranges five cards across the city's five districts, triggers a hidden effect every turn, and manipulates the **Trump** colour to win districts when the round resolves. Easy to learn, hard to master — the city's fate is decided over five rounds.

The project pairs a **fully unit-tested, framework-agnostic rules engine** with a hand-crafted gothic interface.

---

## Features

- **Complete rules engine** — all 8 card effects, district resolution, and win conditions implemented as **pure functions** and covered by unit tests.
- **Local hot-seat** — two players on one screen, with true hidden information (your opponent's cards stay face-down).
- **Single-player vs a bot** — preview a full game solo.
- **Round-resolution screen** — a district-by-district breakdown after each round (which card won, HP lost, curses gained) so nothing happens "off-screen".
- **Crafted presentation** — gothic design system, card dealing/HP animations, synthesized sound effects, an action log, and an always-visible card-effect reference.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Testing | Vitest |
| Hosting | Vercel (frontend) |

## How the game works

- **The Hunter** wins by draining the Beast's 12 HP.
- **The Beast** wins by cursing 4 residents in a single district, **or** by surviving until the end of round 5.
- On your turn, draw a card, then either **discard** it (trigger its effect) or **swap** it into your rack (discard the old card and trigger *its* effect).
- The top colour on the Ranking Board is **Trump** — a Trump card wins its district whatever its value. Otherwise the higher value wins; ties break by the higher colour.

See the in-app **How to Play** modal for the full rules and the 8 card effects.

## Getting started

```bash
npm install

npm run dev      # start the dev server -> http://localhost:3000
npm test         # run the rules-engine unit tests
npm run build    # production build
npm run lint     # lint
```

Open [http://localhost:3000](http://localhost:3000) and try the local sandbox at `/play` (play hot-seat or against the bot).

## Project structure

```
lib/game/             Pure rules engine (no UI / framework dependencies)
  setup.ts            deck creation, shuffling, initial state
  resolveDistrict.ts  single-district comparison (trump, tie-breaks)
  resolveRound.ts     full-round resolution + win checks
  applyEffect.ts      the 8 card effects (pure reducer)
  playTurn.ts         turn orchestration (draw / discard / swap / round end)
  view.ts             server-side hidden-information filter
  *.test.ts           unit tests

app/                  Next.js App Router UI
  page.tsx            landing page
  play/               the game board (board, action panel, resolution screen)
  _components/        shared UI (cards, ranking board, modals, legend)
```

## Architecture

The entire rule set lives in `lib/game/` as **pure functions** with no dependency on the UI or framework, validated by unit tests. The interface simply calls the engine.

Because the engine is pure and self-contained, the same code is designed to run **server-side** for online play — enabling authoritative move validation and per-player hidden-information filtering (`view.ts`) without duplicating any game logic.

## Roadmap

- Online two-player rooms with real-time sync and a shareable room code / QR.
- Match history and additional polish (particles, richer animations).

## Credits

Game mechanics are adapted from the card-game tradition (inspired by *Dracula vs Van Helsing*); **all names, artwork, and text are original**. Card-effect icons use original glyphs.

## License

MIT — see `LICENSE` (to be added).
