import { useStore } from '../../state/store';
import { HINT_COST } from '../../engine';
import type { Direction } from '../../engine';

const BTN: React.CSSProperties = {
  fontSize: 24,
  width: 56,
  height: 56,
  fontFamily: 'monospace',
  background: '#1e2a4a',
  color: '#eaeaea',
  border: '1px solid #3e4c78',
};

const HINT_BTN: React.CSSProperties = {
  ...BTN,
  fontSize: 20,
  background: '#3e4c78',
};

export function DPad() {
  const move = useStore((s) => s.move);
  const hint = useStore((s) => s.hint);
  const movesRemaining = useStore((s) => s.game?.movesRemaining ?? 0);
  const press = (d: Direction) => () => move(d);
  const canHint = movesRemaining > HINT_COST;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '56px 56px 56px',
        gap: 4,
        justifyContent: 'center',
        marginTop: 16,
      }}
    >
      <div />
      <button aria-label="Move north" style={BTN} onClick={press('north')}>
        ↑
      </button>
      <div />
      <button aria-label="Move west" style={BTN} onClick={press('west')}>
        ←
      </button>
      <button
        aria-label={`Request hint, costs ${HINT_COST} moves`}
        style={HINT_BTN}
        onClick={hint}
        disabled={!canHint}
        title={`Compass ping — costs ${HINT_COST} moves`}
      >
        ?
      </button>
      <button aria-label="Move east" style={BTN} onClick={press('east')}>
        →
      </button>
      <div />
      <button aria-label="Move south" style={BTN} onClick={press('south')}>
        ↓
      </button>
      <div />
    </div>
  );
}
