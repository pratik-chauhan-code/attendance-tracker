// src/pages/__tests__/LoginPage.test.tsx
import { render, screen } from '@testing-library/react';
import LoginPage from '../LoginPage';
import '@testing-library/jest-dom';

describe('LoginPage', () => {
  it('renders the login heading', () => {
    render(<LoginPage />);
    const heading = screen.getByText(/login/i);
    expect(heading).toBeInTheDocument();
  });
});
