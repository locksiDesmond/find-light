import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../state/store';
import { canvasSize, draw } from './renderer';

export function Board() {
  const game = useStore((s) => s.game);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasOk, setCanvasOk] = useState(true);

  useEffect(() => {
    if (!game) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) {
      setCanvasOk(false);
      return;
    }
    draw(ctx, game);
  }, [game]);

  if (!game) return null;
  if (!canvasOk) {
    return <div style={{ padding: 16 }}>Your browser doesn&apos;t support Canvas.</div>;
  }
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
