import type { Cell, Coord } from './types';
import { key } from './maze';

export function euclidean(a: Coord, b: Coord): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function pathDistance(grid: Cell[][], from: Coord, to: Coord): number {
  if (from.x === to.x && from.y === to.y) return 0;
  const dist = new Map<string, number>([[key(from), 0]]);
  const queue: Coord[] = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    const d = dist.get(key(cur))!;
    if (cur.x === to.x && cur.y === to.y) return d;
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
      if (dist.has(key(n))) continue;
      dist.set(key(n), d + 1);
      queue.push(n);
    }
  }
  return Infinity;
}
