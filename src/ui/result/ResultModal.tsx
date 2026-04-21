import { useStore } from '../../state/store';
import { ShareCard } from '../share/ShareCard';

export function ResultModal() {
  const game = useStore((s) => s.game);
  const close = useStore((s) => s.closeResult);
  if (!game) return null;
  const won = game.status === 'won';

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div
        style={{
          background: '#0b0f1a',
          border: '1px solid #3e4c78',
          padding: 16,
          minWidth: 320,
          fontFamily: 'monospace',
        }}
      >
        <h2 style={{ margin: 0 }}>{won ? 'FOUND THE LIGHT' : 'OUT OF MOVES'}</h2>
        <ShareCard />
        <button onClick={close} style={{ marginTop: 8, padding: '8px 16px' }}>
          MENU
        </button>
      </div>
    </div>
  );
}
