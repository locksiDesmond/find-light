import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../src/ui/App';
import { useStore } from '../../src/state/store';

describe('<App />', () => {
  beforeEach(() => {
    useStore.setState({
      game: null,
      ui: { screen: 'menu' },
      dailyAlreadyPlayed: false,
      bestEndless: null,
    });
  });

  it('renders the menu', () => {
    render(<App />);
    expect(screen.getByText(/FIND-LIGHT/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ENDLESS/i })).toBeInTheDocument();
  });

  it('starts an endless game and decrements moves after a D-pad press', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ENDLESS/i }));
    const budgetText = screen.getByText(/ENDLESS · 0\/\d+/i).textContent!;
    const budget = Number(budgetText.split('/')[1]);
    ['Move north', 'Move south', 'Move east', 'Move west'].forEach((label) => {
      fireEvent.click(screen.getByRole('button', { name: label }));
    });
    const updated = screen.getByText(/ENDLESS ·/i).textContent!;
    const used = Number(updated.split('·')[1].trim().split('/')[0]);
    expect(used).toBeGreaterThan(0);
    expect(used).toBeLessThanOrEqual(4);
    expect(Number(updated.split('/')[1])).toBe(budget);
  });
});
