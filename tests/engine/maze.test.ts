import { describe, it, expect } from 'vitest';
import { generateMaze, bfsReachable } from '../../src/engine/maze';

describe('generateMaze', () => {
  it('produces a grid of the requested size', () => {
    const { grid } = generateMaze(10, 42);
    expect(grid.length).toBe(10);
    expect(grid[0].length).toBe(10);
  });

  it('is deterministic for the same seed', () => {
    const a = generateMaze(10, 42).grid;
    const b = generateMaze(10, 42).grid;
    expect(JSON.stringify(a)).toEqual(JSON.stringify(b));
  });

  it('differs across seeds', () => {
    const a = generateMaze(10, 1).grid;
    const b = generateMaze(10, 2).grid;
    expect(JSON.stringify(a)).not.toEqual(JSON.stringify(b));
  });

  it('is fully connected (every cell reachable from 0,0)', () => {
    for (const seed of [1, 2, 3, 42, 99, 500]) {
      const { grid } = generateMaze(10, seed);
      const visited = bfsReachable(grid, { x: 0, y: 0 });
      expect(visited.size).toBe(100);
    }
  });

  it('has symmetric walls (A->east wall implies B->west wall)', () => {
    const { grid } = generateMaze(10, 42);
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        expect(grid[y][x].walls.east).toBe(grid[y][x + 1].walls.west);
      }
    }
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 10; x++) {
        expect(grid[y][x].walls.south).toBe(grid[y + 1][x].walls.north);
      }
    }
  });
});
