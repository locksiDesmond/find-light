import { describe, it, expect } from 'vitest';
import { createGame } from '../../src/engine/game';
import { pathDistance } from '../../src/engine/distance';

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
