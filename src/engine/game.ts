import type { GameMode, GameState, Coord } from './types';
import { generateMaze } from './maze';
import { createRng, randInt } from './rng';
import { pathDistance } from './distance';

export interface CreateGameOptions {
  seed: number;
  mode: GameMode;
  gridSize?: number;
}

const DEFAULT_GRID_SIZE = 10;
const MAX_PLACEMENT_TRIES = 50;
const MOVE_BUDGET_FACTOR = 2.2;

export function createGame(opts: CreateGameOptions): GameState {
  const gridSize = opts.gridSize ?? DEFAULT_GRID_SIZE;
  const { grid } = generateMaze(gridSize, opts.seed);
  const rng = createRng(opts.seed ^ 0x9e3779b9);
  const minDistance = Math.floor(gridSize * 1.5);

  let start: Coord = { x: 0, y: 0 };
  let target: Coord = { x: 0, y: 0 };
  let optimal = 0;
  for (let i = 0; i < MAX_PLACEMENT_TRIES; i++) {
    start = { x: randInt(rng, gridSize), y: randInt(rng, gridSize) };
    target = { x: randInt(rng, gridSize), y: randInt(rng, gridSize) };
    optimal = pathDistance(grid, start, target);
    if (optimal >= minDistance && Number.isFinite(optimal)) break;
  }
  if (optimal < minDistance) {
    throw new Error(`Could not place target at min path distance ${minDistance} for seed ${opts.seed}`);
  }

  const movesRemaining = Math.ceil(optimal * MOVE_BUDGET_FACTOR);

  return {
    seed: opts.seed,
    mode: opts.mode,
    gridSize,
    grid,
    start,
    target,
    player: start,
    movesRemaining,
    visited: new Set([`${start.x},${start.y}`]),
    bumpedWalls: new Set(),
    trail: [start],
    status: 'playing',
    lastFeedback: 'none',
  };
}
