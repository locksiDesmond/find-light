# Find-Light

A fog-of-war maze game. Move blind. "Hotter" or "colder" after every step. Find the light before you run out of moves. Inspired by [this clip from The Office](https://youtu.be/V4GJby5y6sM).

Play: [find-light.vercel.app](https://find-light.vercel.app) *(link goes live once Task 5.3 ships)*

## How to play

1. Pick **Endless** (random maze) or **Daily** (same maze worldwide, one attempt).
2. You start somewhere on a 10×10 grid. The target is hidden.
3. Move with ↑↓←→, WASD, or the on-screen D-pad.
4. After each move you see:
   - **HOTTER** — you got closer in a straight line to the target.
   - **COLDER** — you got further.
   - **BLOCKED** — there's a wall in that direction. No move used.
5. Only cells you've been to and walls you've bumped into are visible. Everything else is dark.
6. Reach the target within the move budget to win.

### Scoring tricks

- **Streak bonus**: 3 `HOTTER`s in a row grants **+2 moves** and resets the streak. Any `COLDER` or `—` breaks it. `BLOCKED` doesn't.
- **Compass ping** (the `?` button in the middle of the D-pad): reveals the dominant cardinal direction toward the target. Costs **3 moves**.

## Develop

```bash
pnpm install
pnpm dev           # http://localhost:5173
pnpm test          # run tests
pnpm test:watch    # watch mode
pnpm lint          # lint
pnpm typecheck     # tsc --noEmit
pnpm build         # production build
```

## Contribute

Code is split into two layers with a hard boundary:

- `src/engine/` — pure TypeScript game logic. Zero runtime deps. Every function is testable without a DOM. Start here for game-rule work, maze algorithms, scoring.
- `src/ui/` — React + HTML Canvas. Start here for visual, keyboard, responsive, or accessibility work.

Open issues are tagged `good-first-issue` when they're contained to one layer and have clear acceptance criteria.

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

GPL-3.0. See `LICENSE`.
