import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    // plain function: CRA sets resetMocks=true, which would wipe a jest.fn()
    get: () => Promise.resolve({ data: { articles: [] } }),
    isCancel: () => false,
  },
}));

test('renders navbar and the empty state when no headlines come back', async () => {
  render(<App />);
  expect(screen.getByText('Saved')).toBeInTheDocument();
  expect(await screen.findByText(/No headlines right now/i)).toBeInTheDocument();
});
