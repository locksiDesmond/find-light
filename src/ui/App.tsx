import { useStore } from '../state/store';
import { Board } from './board/Board';
import { Hud } from './hud/Hud';
import { DPad } from './hud/DPad';
import { Menu } from './menu/Menu';
import { ResultModal } from './result/ResultModal';
import { useKeyboardControls } from './hooks/useKeyboardControls';

export default function App() {
  const screen = useStore((s) => s.ui.screen);
  useKeyboardControls();

  return (
    <main style={{ minHeight: '100vh', background: '#0b0f1a', color: '#eaeaea' }}>
      {screen === 'menu' && <Menu />}
      {screen === 'playing' && (
        <>
          <Hud />
          <Board />
          <DPad />
        </>
      )}
      {screen === 'result' && (
        <>
          <Hud />
          <Board />
          <ResultModal />
        </>
      )}
    </main>
  );
}
