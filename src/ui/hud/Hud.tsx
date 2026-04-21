import { useStore } from '../../state/store';
import type { Direction } from '../../engine';
import { FeedbackIndicator } from './FeedbackIndicator';

const BEARING_ARROW: Record<Direction, string> = {
  north: '↑',
  south: '↓',
  east: '→',
  west: '←',
};

export function Hud() {
  const game = useStore((s) => s.game);
  if (!game) return null;
  const used = game.trail.length - 1;
  const budget = used + game.movesRemaining;
  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <span style={{ fontFamily: 'monospace' }}>
        {game.mode.toUpperCase()} · {used}/{budget}
      </span>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontFamily: 'monospace' }}>
        {game.hotStreak > 0 && <span title="Hot streak">🔥 {game.hotStreak}</span>}
        {game.lastHint && (
          <span title="Compass ping">HINT {BEARING_ARROW[game.lastHint]}</span>
        )}
      </div>
      <FeedbackIndicator />
    </header>
  );
}
