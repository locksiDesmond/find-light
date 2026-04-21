import type {
  ApplyMoveResult,
  Coord,
  Direction,
  Feedback,
  GameMode,
  GameState,
  GameStatus,
  UseHintResult,
} from './types';
import { generateMaze } from './maze';
import { createRng, randInt } from './rng';
import { euclidean, pathDistance } from './distance';

export interface CreateGameOptions {
  seed: number;
  mode: GameMode;
  gridSize?: number;
}

const DEFAULT_GRID_SIZE = 10;
const MAX_PLACEMENT_TRIES = 50;
const MOVE_BUDGET_FACTOR = 2.2;
const STREAK_BONUS_THRESHOLD = 3;
const STREAK_BONUS_MOVES = 2;
export const HINT_COST = 3;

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
    hotStreak: 0,
    lastHint: null,
  };
}

export class GameOverError extends Error {
  constructor() {
    super('Cannot apply move to a finished game');
    this.name = 'GameOverError';
  }
}

const DELTAS: Record<Direction, { dx: number; dy: number }> = {
  north: { dx: 0, dy: -1 },
  south: { dx: 0, dy: 1 },
  east: { dx: 1, dy: 0 },
  west: { dx: -1, dy: 0 },
};

export function applyMove(state: GameState, dir: Direction): ApplyMoveResult {
  if (state.status !== 'playing') throw new GameOverError();

  const cell = state.grid[state.player.y][state.player.x];
  if (cell.walls[dir]) {
    const bumped = new Set(state.bumpedWalls);
    bumped.add(`${state.player.x},${state.player.y},${dir}`);
    return {
      state: { ...state, bumpedWalls: bumped, lastFeedback: 'blocked' },
      feedback: 'blocked',
    };
  }

  const { dx, dy } = DELTAS[dir];
  const next: Coord = { x: state.player.x + dx, y: state.player.y + dy };
  const prevDist = euclidean(state.player, state.target);
  const newDist = euclidean(next, state.target);

  let feedback: Feedback;
  let status: GameStatus = state.status;
  if (next.x === state.target.x && next.y === state.target.y) {
    feedback = 'hotter';
    status = 'won';
  } else if (newDist < prevDist) {
    feedback = 'hotter';
  } else if (newDist > prevDist) {
    feedback = 'colder';
  } else {
    feedback = 'same';
  }

  let movesRemaining = state.movesRemaining - 1;
  let hotStreak = state.hotStreak;
  if (feedback === 'hotter') {
    hotStreak += 1;
    if (hotStreak >= STREAK_BONUS_THRESHOLD) {
      movesRemaining += STREAK_BONUS_MOVES;
      hotStreak = 0;
    }
  } else {
    hotStreak = 0;
  }

  if (status === 'playing' && movesRemaining <= 0) status = 'lost';

  const visited = new Set(state.visited);
  visited.add(`${next.x},${next.y}`);

  return {
    state: {
      ...state,
      player: next,
      movesRemaining,
      visited,
      trail: [...state.trail, next],
      status,
      lastFeedback: feedback,
      hotStreak,
    },
    feedback,
  };
}

export function requestHint(state: GameState): UseHintResult {
  if (state.status !== 'playing') throw new GameOverError();

  const dx = state.target.x - state.player.x;
  const dy = state.target.y - state.player.y;
  let bearing: Direction;
  if (Math.abs(dx) > Math.abs(dy)) {
    bearing = dx > 0 ? 'east' : 'west';
  } else {
    bearing = dy > 0 ? 'south' : 'north';
  }

  const movesRemaining = state.movesRemaining - HINT_COST;
  const status: GameStatus = movesRemaining <= 0 ? 'lost' : state.status;

  return {
    state: { ...state, movesRemaining, lastHint: bearing, status },
    bearing,
  };
}

export function shareCard(state: GameState): string {
  const { gridSize, trail, target, status, movesRemaining, visited } = state;
  const movesBudget = state.trail.length - 1 + movesRemaining;
  const movesUsed = state.trail.length - 1;
  const outcome = status === 'won' ? '✅' : '❌';
  const headline = `Find-Light ${state.mode === 'daily' ? 'Daily' : 'Endless'} ${outcome} ${movesUsed}/${movesBudget}`;

  const rows: string[] = [];
  for (let y = 0; y < gridSize; y++) {
    let row = '';
    for (let x = 0; x < gridSize; x++) {
      if (target.x === x && target.y === y && status === 'won') row += '🔦';
      else if (trail.length && trail[trail.length - 1].x === x && trail[trail.length - 1].y === y)
        row += status === 'won' ? '🔦' : '🟨';
      else if (visited.has(`${x},${y}`)) row += '🟦';
      else row += '⬛';
    }
    rows.push(row);
  }

  return [headline, ...rows, 'github.com/locksiDesmond/find-light'].join('\n');
}
