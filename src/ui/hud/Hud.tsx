import { useStore } from '../../state/store';
import { FeedbackIndicator } from './FeedbackIndicator';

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
      }}
    >
      <span style={{ fontFamily: 'monospace' }}>
        {game.mode.toUpperCase()} · {used}/{budget}
      </span>
      <FeedbackIndicator />
    </header>
  );
}
