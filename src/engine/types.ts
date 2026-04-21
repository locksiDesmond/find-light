export type Direction = 'north' | 'south' | 'east' | 'west';

export interface Coord {
  x: number;
  y: number;
}

export interface Cell {
  walls: { north: boolean; south: boolean; east: boolean; west: boolean };
}

export type Feedback = 'hotter' | 'colder' | 'same' | 'blocked' | 'none';

export type GameStatus = 'playing' | 'won' | 'lost';

export type GameMode = 'endless' | 'daily';

export interface GameState {
  seed: number;
  mode: GameMode;
  gridSize: number;
  grid: Cell[][];
  start: Coord;
  target: Coord;
  player: Coord;
  movesRemaining: number;
  visited: Set<string>;
  bumpedWalls: Set<string>;
  trail: Coord[];
  status: GameStatus;
  lastFeedback: Feedback;
  hotStreak: number;
  lastHint: Direction | null;
}

export interface ApplyMoveResult {
  state: GameState;
  feedback: Feedback;
}

export interface UseHintResult {
  state: GameState;
  bearing: Direction;
}
