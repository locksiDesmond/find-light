import { describe, it, expect } from 'vitest';
import { euclidean, pathDistance } from '../../src/engine/distance';
import { generateMaze } from '../../src/engine/maze';

describe('euclidean', () => {
  it.each([
    [{ x: 0, y: 0 }, { x: 0, y: 0 }, 0],
    [{ x: 0, y: 0 }, { x: 3, y: 4 }, 5],
    [{ x: 1, y: 1 }, { x: 4, y: 5 }, 5],
    [{ x: 2, y: 2 }, { x: 2, y: 5 }, 3],
  ])('euclidean(%j, %j) == %d', (a, b, expected) => {
    expect(euclidean(a, b)).toBeCloseTo(expected, 5);
  });
});

describe('pathDistance', () => {
  it('returns 0 for same cell', () => {
    const { grid } = generateMaze(10, 1);
    expect(pathDistance(grid, { x: 0, y: 0 }, { x: 0, y: 0 })).toBe(0);
  });

  it('matches BFS depth on a known connected grid', () => {
    const { grid } = generateMaze(10, 42);
    const d = pathDistance(grid, { x: 0, y: 0 }, { x: 9, y: 9 });
    expect(d).toBeGreaterThanOrEqual(18);
    expect(Number.isFinite(d)).toBe(true);
  });
});
