import { useState } from 'react';
import { shareCard } from '../../engine';
import { useStore } from '../../state/store';

export function ShareCard() {
  const game = useStore((s) => s.game);
  const [copied, setCopied] = useState(false);
  if (!game) return null;
  const text = shareCard(game);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div style={{ padding: 16, fontFamily: 'monospace' }}>
      <pre style={{ whiteSpace: 'pre', background: '#1e2a4a', padding: 12 }}>{text}</pre>
      <button onClick={copy} style={{ marginTop: 8, padding: '8px 16px' }}>
        {copied ? 'COPIED' : 'COPY RESULT'}
      </button>
    </div>
  );
}
