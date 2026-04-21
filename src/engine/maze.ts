import type { Cell, Coord } from './types';
import { createRng, type Rng } from './rng';

export interface MazeResult {
  grid: Cell[][];
}

export function generateMaze(size: number, seed: number): MazeResult {
  const grid: Cell[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      walls: { north: true, south: true, east: true, west: true },
    })),
  );
  const rng = createRng(seed);
  carve(grid, { x: 0, y: 0 }, new Set<string>(), rng, size);
  return { grid };
}

function carve(grid: Cell[][], c: Coord, visited: Set<string>, rng: Rng, size: number): void {
  visited.add(key(c));
  const dirs: Array<[string, number, number]> = [
    ['north', 0, -1],
    ['south', 0, 1],
    ['east', 1, 0],
    ['west', -1, 0],
  ];
  shuffle(dirs, rng);
  for (const [dir, dx, dy] of dirs) {
    const nx = c.x + dx;
    const ny = c.y + dy;
    if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
    if (visited.has(key({ x: nx, y: ny }))) continue;
    openWall(grid, c, dir as keyof Cell['walls']);
    openWall(grid, { x: nx, y: ny }, opposite(dir));
    carve(grid, { x: nx, y: ny }, visited, rng, size);
  }
}

function openWall(grid: Cell[][], c: Coord, dir: keyof Cell['walls']): void {
  grid[c.y][c.x].walls[dir] = false;
}

function opposite(dir: string): keyof Cell['walls'] {
  return (
    { north: 'south', south: 'north', east: 'west', west: 'east' } as Record<string, keyof Cell['walls']>
  )[dir];
}

function shuffle<T>(arr: T[], rng: Rng): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

export function key(c: Coord): string {
  return `${c.x},${c.y}`;
}

export function bfsReachable(grid: Cell[][], start: Coord): Set<string> {
  const visited = new Set<string>([key(start)]);
  const queue: Coord[] = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    const cell = grid[cur.y][cur.x];
    const neighbours: Array<[keyof Cell['walls'], number, number]> = [
      ['north', 0, -1],
      ['south', 0, 1],
      ['east', 1, 0],
      ['west', -1, 0],
    ];
    for (const [dir, dx, dy] of neighbours) {
      if (cell.walls[dir]) continue;
      const n = { x: cur.x + dx, y: cur.y + dy };
      if (n.x < 0 || n.y < 0 || n.x >= grid[0].length || n.y >= grid.length) continue;
      if (visited.has(key(n))) continue;
      visited.add(key(n));
      queue.push(n);
    }
  }
  return visited;
}
