import { useStore } from '../../state/store';

export function Menu() {
  const startEndless = useStore((s) => s.startEndless);
  const startDaily = useStore((s) => s.startDaily);
  const bestEndless = useStore((s) => s.bestEndless);
  const dailyPlayed = useStore((s) => s.dailyAlreadyPlayed);

  return (
    <div style={{ textAlign: 'center', padding: 24 }}>
      <h1 style={{ fontFamily: 'monospace', fontSize: 40 }}>FIND-LIGHT</h1>
      <p style={{ fontFamily: 'monospace', opacity: 0.7, maxWidth: 420, margin: '0 auto 24px' }}>
        A fog-of-war maze. Move blind. &quot;Hotter&quot; or &quot;colder&quot; after every step. Find
        the light before you run out of moves.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={startEndless} style={{ padding: '12px 24px', fontFamily: 'monospace' }}>
          ENDLESS{bestEndless !== null ? ` (best: ${bestEndless})` : ''}
        </button>
        <button
          onClick={startDaily}
          disabled={dailyPlayed}
          style={{ padding: '12px 24px', fontFamily: 'monospace' }}
        >
          {dailyPlayed ? 'DAILY — COME BACK TOMORROW' : 'DAILY'}
        </button>
      </div>
    </div>
  );
}
