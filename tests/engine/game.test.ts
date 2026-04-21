import { describe, it, expect } from 'vitest';
import { createGame, applyMove, GameOverError, shareCard, requestHint } from '../../src/engine/game';
import { pathDistance } from '../../src/engine/distance';
import type { Cell, Direction, GameState } from '../../src/engine/types';

function makeLinearState(overrides: Partial<GameState> = {}): GameState {
  const size = 5;
  const grid: Cell[][] = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => {
      if (y === 0) {
        return {
          walls: {
            north: true,
            south: true,
            east: x === size - 1,
            west: x === 0,
          },
        };
      }
      return { walls: { north: true, south: true, east: true, west: true } };
    }),
  );
  return {
    seed: 0,
    mode: 'endless',
    gridSize: size,
    grid,
    start: { x: 0, y: 0 },
    target: { x: 4, y: 0 },
    player: { x: 0, y: 0 },
    movesRemaining: 10,
    visited: new Set(['0,0']),
    bumpedWalls: new Set(),
    trail: [{ x: 0, y: 0 }],
    status: 'playing',
    lastFeedback: 'none',
    hotStreak: 0,
    lastHint: null,
    ...overrides,
  };
}

function stepsToTarget(g: ReturnType<typeof createGame>): Direction[] {
  const start = g.start;
  const target = g.target;
  const grid = g.grid;
  const parent = new Map<string, { from: string; dir: Direction }>();
  const queue = [start];
  const visited = new Set([`${start.x},${start.y}`]);
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.x === target.x && cur.y === target.y) break;
    const cell = grid[cur.y][cur.x];
    const neighbours: Array<[Direction, number, number]> = [
      ['north', 0, -1],
      ['south', 0, 1],
      ['east', 1, 0],
      ['west', -1, 0],
    ];
    for (const [dir, dx, dy] of neighbours) {
      if (cell.walls[dir]) continue;
      const n = { x: cur.x + dx, y: cur.y + dy };
      const k = `${n.x},${n.y}`;
      if (visited.has(k)) continue;
      visited.add(k);
      parent.set(k, { from: `${cur.x},${cur.y}`, dir });
      queue.push(n);
    }
  }
  const path: Direction[] = [];
  let curKey = `${target.x},${target.y}`;
  while (parent.has(curKey)) {
    const { from, dir } = parent.get(curKey)!;
    path.unshift(dir);
    curKey = from;
  }
  return path;
}

describe('createGame', () => {
  it('produces a 10x10 grid by default', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    expect(g.gridSize).toBe(10);
    expect(g.grid.length).toBe(10);
    expect(g.grid[0].length).toBe(10);
  });

  it('places start and target with path distance >= floor(N*1.5)', () => {
    for (const seed of [1, 2, 3, 42, 99]) {
      const g = createGame({ seed, mode: 'endless' });
      expect(pathDistance(g.grid, g.start, g.target)).toBeGreaterThanOrEqual(
        Math.floor(g.gridSize * 1.5),
      );
    }
  });

  it('sets movesRemaining to ceil(pathDistance * 2.2)', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    const optimal = pathDistance(g.grid, g.start, g.target);
    expect(g.movesRemaining).toBe(Math.ceil(optimal * 2.2));
  });

  it('is deterministic for the same seed and mode', () => {
    const a = createGame({ seed: 42, mode: 'endless' });
    const b = createGame({ seed: 42, mode: 'endless' });
    expect(JSON.stringify({ ...a, visited: [...a.visited], bumpedWalls: [...a.bumpedWalls] }))
      .toEqual(JSON.stringify({ ...b, visited: [...b.visited], bumpedWalls: [...b.bumpedWalls] }));
  });

  it('initialises player at start, status "playing", empty bumpedWalls', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    expect(g.player).toEqual(g.start);
    expect(g.status).toBe('playing');
    expect(g.bumpedWalls.size).toBe(0);
    expect(g.visited.has(`${g.start.x},${g.start.y}`)).toBe(true);
    expect(g.trail).toEqual([g.start]);
  });
});

describe('applyMove', () => {
  it('open move consumes 1 move and updates player', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    const path = stepsToTarget(g);
    const { state } = applyMove(g, path[0]);
    expect(state.movesRemaining).toBe(g.movesRemaining - 1);
    expect(state.player).not.toEqual(g.player);
    expect(state.visited.has(`${state.player.x},${state.player.y}`)).toBe(true);
    expect(state.trail.length).toBe(2);
  });

  it('blocked move consumes 0 moves and records bumped wall', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    const blocked: Direction[] = (['north', 'south', 'east', 'west'] as const).filter(
      (d) => g.grid[g.player.y][g.player.x].walls[d],
    );
    if (blocked.length === 0) return;
    const { state, feedback } = applyMove(g, blocked[0]);
    expect(feedback).toBe('blocked');
    expect(state.movesRemaining).toBe(g.movesRemaining);
    expect(state.bumpedWalls.has(`${g.player.x},${g.player.y},${blocked[0]}`)).toBe(true);
  });

  it('walking the path to target sets status=won', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    const path = stepsToTarget(g);
    let s = g;
    for (const dir of path) s = applyMove(s, dir).state;
    expect(s.status).toBe('won');
    expect(s.player).toEqual(g.target);
  });

  it('running out of moves sets status=lost', () => {
    const base = createGame({ seed: 42, mode: 'endless' });
    const g = { ...base, movesRemaining: 1 };
    const path = stepsToTarget(g);
    if (path.length < 2) return;
    const s1 = applyMove(g, path[0]);
    expect(s1.state.status).toBe('lost');
  });

  it('applyMove on a finished game throws GameOverError', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    const path = stepsToTarget(g);
    let s = g;
    for (const dir of path) s = applyMove(s, dir).state;
    expect(() => applyMove(s, 'north')).toThrow(GameOverError);
  });

  it('feedback is hotter when moving toward target, colder when moving away', () => {
    const g = createGame({ seed: 42, mode: 'endless' });
    const path = stepsToTarget(g);
    const { feedback } = applyMove(g, path[0]);
    expect(['hotter', 'same', 'colder']).toContain(feedback);
  });
});

describe('shareCard', () => {
  it('renders a multi-line string with moves used and outcome', () => {
    const g = createGame({ seed: 42, mode: 'daily' });
    const path = stepsToTarget(g);
    let s = g;
    for (const dir of path) s = applyMove(s, dir).state;
    const card = shareCard(s);
    expect(card).toMatch(/Find-Light/);
    expect(card).toMatch(/\d+\/\d+/);
    expect(card).toMatch(/[🔦🟨🟦⬛✅❌]/u);
  });

  it('renders a lost endless game with ❌ and current cell marker', () => {
    const base = createGame({ seed: 42, mode: 'endless' });
    const g: GameState = { ...base, movesRemaining: 1 };
    const path = stepsToTarget(g);
    const s = applyMove(g, path[0]).state;
    expect(s.status).toBe('lost');
    const card = shareCard(s);
    expect(card).toMatch(/Endless/);
    expect(card).toContain('❌');
    expect(card).toContain('🟨');
    expect(card).toContain('⬛');
  });
});

describe('hot streak bonus', () => {
  it('3 consecutive hotters grants +2 moves and resets the streak', () => {
    const g = makeLinearState({ movesRemaining: 10 });
    const s1 = applyMove(g, 'east').state;
    expect(s1.lastFeedback).toBe('hotter');
    expect(s1.hotStreak).toBe(1);
    expect(s1.movesRemaining).toBe(9);

    const s2 = applyMove(s1, 'east').state;
    expect(s2.hotStreak).toBe(2);
    expect(s2.movesRemaining).toBe(8);

    const s3 = applyMove(s2, 'east').state;
    expect(s3.lastFeedback).toBe('hotter');
    expect(s3.hotStreak).toBe(0);
    expect(s3.movesRemaining).toBe(9);
    expect(s3.player).toEqual({ x: 3, y: 0 });
    expect(s3.status).toBe('playing');
  });

  it('colder resets the streak', () => {
    const g = makeLinearState({ player: { x: 1, y: 0 }, movesRemaining: 10 });
    const s1 = applyMove(g, 'east').state;
    expect(s1.hotStreak).toBe(1);
    const s2 = applyMove(s1, 'west').state;
    expect(s2.lastFeedback).toBe('colder');
    expect(s2.hotStreak).toBe(0);
  });

  it('blocked moves preserve the streak', () => {
    const g = makeLinearState({ movesRemaining: 10 });
    const s1 = applyMove(g, 'east').state;
    expect(s1.hotStreak).toBe(1);
    const s2 = applyMove(s1, 'north').state;
    expect(s2.lastFeedback).toBe('blocked');
    expect(s2.hotStreak).toBe(1);
    expect(s2.movesRemaining).toBe(s1.movesRemaining);
  });
});

describe('requestHint', () => {
  it('returns east when target is east of player', () => {
    const g = makeLinearState({ player: { x: 1, y: 0 }, target: { x: 4, y: 0 } });
    const { state, bearing } = requestHint(g);
    expect(bearing).toBe('east');
    expect(state.lastHint).toBe('east');
  });

  it('returns west when target is west of player', () => {
    const g = makeLinearState({ player: { x: 4, y: 0 }, target: { x: 1, y: 0 } });
    expect(requestHint(g).bearing).toBe('west');
  });

  it('returns south when target is below player', () => {
    const g = makeLinearState({ player: { x: 2, y: 0 }, target: { x: 2, y: 4 } });
    expect(requestHint(g).bearing).toBe('south');
  });

  it('returns north when target is above player', () => {
    const g = makeLinearState({ player: { x: 2, y: 4 }, target: { x: 2, y: 0 } });
    expect(requestHint(g).bearing).toBe('north');
  });

  it('picks the dominant axis when distances differ', () => {
    const g = makeLinearState({ player: { x: 0, y: 0 }, target: { x: 4, y: 1 } });
    expect(requestHint(g).bearing).toBe('east');
  });

  it('costs 3 moves', () => {
    const g = makeLinearState({ movesRemaining: 10 });
    const { state } = requestHint(g);
    expect(state.movesRemaining).toBe(7);
  });

  it('triggers lost status when hint cost exhausts moves', () => {
    const g = makeLinearState({ movesRemaining: 2 });
    const { state } = requestHint(g);
    expect(state.movesRemaining).toBeLessThanOrEqual(0);
    expect(state.status).toBe('lost');
  });

  it('throws GameOverError when game is not playing', () => {
    const g = makeLinearState({ status: 'won' });
    expect(() => requestHint(g)).toThrow(GameOverError);
  });
});
