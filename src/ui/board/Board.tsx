import { useEffect, useRef } from 'react';
import { useStore } from '../../state/store';
import { canvasSize, draw } from './renderer';

export function Board() {
  const game = useStore((s) => s.game);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!game) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    draw(ctx, game);
  }, [game]);

  if (!game) return null;
  const { w, h } = canvasSize(game.gridSize);

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      style={{
        imageRendering: 'pixelated',
        display: 'block',
        margin: '0 auto',
        maxWidth: '100%',
        height: 'auto',
      }}
      aria-label="Find-Light game board"
    />
  );
}
