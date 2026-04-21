import { useStore } from '../../state/store';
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

export function DPad() {
  const move = useStore((s) => s.move);
  const press = (d: Direction) => () => move(d);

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
      <div />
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
