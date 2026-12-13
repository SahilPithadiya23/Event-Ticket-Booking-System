
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../utils/authStorage', () => ({
  getAuthSession: vi.fn(),
  getUserName: vi.fn(() => 'Test User'),
}));

import Home from '../../pages/home/HomePage';
import { getAuthSession } from '../../utils/authStorage';

const renderHome = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );

describe('Home Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the homepage heading', () => {
    getAuthSession.mockReturnValue(null);

    renderHome();

    expect(
      screen.getByRole('heading', { name: /life happens live/i })
    ).toBeInTheDocument();
  });

  it('should display Explore Events button', () => {
    getAuthSession.mockReturnValue(null);

    renderHome();

    expect(
      screen.getByRole('link', { name: /explore events/i })
    ).toBeInTheDocument();
  });

  it('should display Login button when user is not logged in', () => {
    getAuthSession.mockReturnValue(null);

    renderHome();

    expect(
      screen.getByRole('link', { name: /log in/i })
    ).toBeInTheDocument();
  });

  it('should display Add Event button for admin', () => {
    getAuthSession.mockReturnValue({
      token: 'admin-token',
      user: {
        firstName: 'Admin',
        role: 'admin',
      },
    });

    renderHome();

    expect(
      screen.getByRole('link', { name: /manage events/i })
    ).toBeInTheDocument();
  });

  it('should not display Add Event button for normal user', () => {
    getAuthSession.mockReturnValue({
      token: 'user-token',
      user: {
        firstName: 'Rahul',
        role: 'user',
      },
    });

    renderHome();

    expect(
      screen.queryByRole('link', { name: /add event/i })
    ).not.toBeInTheDocument();
  });
});
