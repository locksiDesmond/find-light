import { create } from 'zustand';
import { applyMove, createGame, requestHint } from '../engine';
import type { Direction, GameState } from '../engine';
import { bestScoreKey, dailyKey, safeGet, safeSet, seedFromDate, todayUTC } from './persistence';

interface UiState {
  screen: 'menu' | 'playing' | 'result';
}

interface Store {
  game: GameState | null;
  ui: UiState;
  bestEndless: number | null;
  dailyAlreadyPlayed: boolean;
  startEndless: () => void;
  startDaily: () => void;
  move: (dir: Direction) => void;
  hint: () => void;
  closeResult: () => void;
  reset: () => void;
}

export const useStore = create<Store>((set, get) => {
  const finalise = (state: GameState): void => {
    set({ game: state });
    if (state.status === 'playing') return;
    if (state.mode === 'endless' && state.status === 'won') {
      const used = state.trail.length - 1;
      const prev = get().bestEndless;
      if (prev === null || used < prev) {
        safeSet(bestScoreKey(state.gridSize), used);
        set({ bestEndless: used });
      }
    }
    if (state.mode === 'daily') {
      safeSet(dailyKey(todayUTC()), { status: state.status, movesUsed: state.trail.length - 1 });
      set({ dailyAlreadyPlayed: true });
    }
    set({ ui: { screen: 'result' } });
  };

  return {
    game: null,
    ui: { screen: 'menu' },
    bestEndless: safeGet<number>(bestScoreKey(10)),
    dailyAlreadyPlayed: !!safeGet(dailyKey(todayUTC())),

    startEndless: () => {
      const seed = Math.floor(Math.random() * 2 ** 31);
      set({ game: createGame({ seed, mode: 'endless' }), ui: { screen: 'playing' } });
    },

    startDaily: () => {
      const date = todayUTC();
      const saved = safeGet<{ game: null; card: string }>(dailyKey(date));
      if (saved) {
        set({ ui: { screen: 'result' }, dailyAlreadyPlayed: true });
        return;
      }
      set({
        game: createGame({ seed: seedFromDate(date), mode: 'daily' }),
        ui: { screen: 'playing' },
      });
    },

    move: (dir) => {
      const g = get().game;
      if (!g || g.status !== 'playing') return;
      finalise(applyMove(g, dir).state);
    },

    hint: () => {
      const g = get().game;
      if (!g || g.status !== 'playing') return;
      finalise(requestHint(g).state);
    },

    closeResult: () => set({ ui: { screen: 'menu' }, game: null }),
    reset: () => set({ ui: { screen: 'menu' }, game: null }),
  };
});
