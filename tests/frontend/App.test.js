// tests/frontend/App.test.js
import { render, screen } from '@testing-library/react';
import App from '../../frontend/src/App';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/revision reminder/i);
  expect(linkElement).toBeInTheDocument();
});