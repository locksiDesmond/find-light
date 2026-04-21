import { useEffect } from 'react';
import { useStore } from '../../state/store';
import type { Direction } from '../../engine';

const MAP: Record<string, Direction> = {
  ArrowUp: 'north',
  ArrowDown: 'south',
  ArrowLeft: 'west',
  ArrowRight: 'east',
  w: 'north',
  s: 'south',
  a: 'west',
  d: 'east',
};

export function useKeyboardControls() {
  const move = useStore((s) => s.move);
  const screen = useStore((s) => s.ui.screen);
  useEffect(() => {
    if (screen !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const dir = MAP[e.key];
      if (!dir) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      move(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, screen]);
}
