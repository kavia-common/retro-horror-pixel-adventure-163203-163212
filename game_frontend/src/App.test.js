import { render, screen } from '@testing-library/react';
import App from './App';

test('renders game title and UI', () => {
  render(<App />);
  expect(screen.getByText(/RETRO HORROR: THE MANSION/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /retro horror pixelated game canvas/i })).toBeInTheDocument();
});
