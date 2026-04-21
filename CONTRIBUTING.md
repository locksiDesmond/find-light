# Contributing to Find-Light

Thanks for wanting to help. This project is intentionally small.

## Setup

Requirements: Node 20+, pnpm 9+.

```bash
pnpm install
pnpm dev
```

## Where things live

- `src/engine/` — pure TypeScript, zero runtime deps. Game rules, maze gen, scoring.
  - **Rule:** nothing in `engine/` may import from `ui/` or `state/`.
- `src/ui/` — React + Canvas. All visuals, inputs, layout.
- `src/state/` — Zustand store and localStorage helpers.
- `tests/engine/` — pure unit tests. These must run in a DOMless environment.
- `tests/ui/` — smoke and integration tests for the UI.

## Before opening a PR

```bash
pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build
```

## PR guidelines

- Small focused PRs. One change per PR.
- Engine changes require unit tests.
- UI changes require at least a smoke test if they add a new component that mounts.
- Engine coverage must stay ≥ 95% statements/lines/functions, ≥ 85% branches (enforced by CI).

## Good first issues

Look for the `good-first-issue` label. Each one is scoped to a single file or module with clear acceptance criteria.
