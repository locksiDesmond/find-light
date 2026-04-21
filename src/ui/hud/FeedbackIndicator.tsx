import { useStore } from '../../state/store';
import { palette } from '../../styles/theme';

const LABEL: Record<string, string> = {
  hotter: 'HOTTER',
  colder: 'COLDER',
  same: '—',
  blocked: 'BLOCKED',
  none: 'MOVE',
};

const COLOR: Record<string, string> = {
  hotter: palette.accentHot,
  colder: palette.accentCold,
  same: palette.accentNeutral,
  blocked: palette.wallBumped,
  none: palette.text,
};

export function FeedbackIndicator() {
  const fb = useStore((s) => s.game?.lastFeedback ?? 'none');
  return (
    <div style={{ fontSize: 24, color: COLOR[fb], fontFamily: 'monospace', textAlign: 'center' }}>
      {LABEL[fb]}
    </div>
  );
}
