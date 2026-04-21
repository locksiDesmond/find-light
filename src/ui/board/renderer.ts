import type { GameState } from '../../engine';
import { cellPx, palette, wallPx } from '../../styles/theme';

export function canvasSize(gridSize: number): { w: number; h: number } {
  return { w: gridSize * cellPx, h: gridSize * cellPx };
}

export function draw(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { gridSize, visited, bumpedWalls, player, target, status } = state;
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, gridSize * cellPx, gridSize * cellPx);

  ctx.fillStyle = palette.trail;
  for (const k of visited) {
    const [x, y] = k.split(',').map(Number);
    ctx.fillRect(x * cellPx, y * cellPx, cellPx, cellPx);
  }

  ctx.fillStyle = palette.current;
  ctx.fillRect(player.x * cellPx + 4, player.y * cellPx + 4, cellPx - 8, cellPx - 8);

  if (status !== 'playing') {
    ctx.fillStyle = palette.target;
    ctx.fillRect(target.x * cellPx + 4, target.y * cellPx + 4, cellPx - 8, cellPx - 8);
  }

  ctx.fillStyle = palette.wallBumped;
  for (const k of bumpedWalls) {
    const [xs, ys, dir] = k.split(',');
    const x = Number(xs);
    const y = Number(ys);
    const wx = x * cellPx;
    const wy = y * cellPx;
    if (dir === 'north') ctx.fillRect(wx, wy, cellPx, wallPx);
    if (dir === 'south') ctx.fillRect(wx, wy + cellPx - wallPx, cellPx, wallPx);
    if (dir === 'east') ctx.fillRect(wx + cellPx - wallPx, wy, wallPx, cellPx);
    if (dir === 'west') ctx.fillRect(wx, wy, wallPx, cellPx);
  }

  if (status !== 'playing') {
    ctx.fillStyle = palette.wallRevealed;
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const w = state.grid[y][x].walls;
        const wx = x * cellPx;
        const wy = y * cellPx;
        if (w.north) ctx.fillRect(wx, wy, cellPx, wallPx);
        if (w.south) ctx.fillRect(wx, wy + cellPx - wallPx, cellPx, wallPx);
        if (w.east) ctx.fillRect(wx + cellPx - wallPx, wy, wallPx, cellPx);
        if (w.west) ctx.fillRect(wx, wy, wallPx, cellPx);
      }
    }
  }
}
