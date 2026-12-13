import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Navbar from '../../../components/common/Navbar';
import {
  getAuthSession,
  clearAuthSession,
} from '../../../utils/authStorage';

vi.mock('../../../utils/authStorage', () => ({
  getAuthSession: vi.fn(),
  clearAuthSession: vi.fn(),
  getUserName: vi.fn((user) => user?.firstName || 'User'),
}));

const mockNavigate = vi.fn();

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it('should show Login and Sign up when user is not logged in', () => {
    getAuthSession.mockReturnValue(null);

    renderNavbar();

    expect(screen.getByText('Log in')).toBeInTheDocument();
    expect(screen.getByText('Sign up')).toBeInTheDocument();
    expect(screen.queryByText('Manage Events')).not.toBeInTheDocument();
  });

  it('should show user name and Logout when user is logged in', () => {
    getAuthSession.mockReturnValue({
      token: 'user-token',
      user: {
        firstName: 'Rahul',
        role: 'user',
      },
    });

    renderNavbar();

    expect(screen.getByText('Rahul')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
    expect(screen.queryByText('Manage Events')).not.toBeInTheDocument();
  });

  it('should show Add Event when logged-in user is admin', () => {
    getAuthSession.mockReturnValue({
      token: 'admin-token',
      user: {
        firstName: 'Admin',
        role: 'admin',
      },
    });

    renderNavbar();

    expect(screen.getByText('Manage Events')).toBeInTheDocument();
  });

  it('should not show Add Event when logged-in user is not admin', () => {
    getAuthSession.mockReturnValue({
      token: 'user-token',
      user: {
        firstName: 'Rahul',
        role: 'user',
      },
    });

    renderNavbar();

    expect(screen.queryByText('Manage Events')).not.toBeInTheDocument();
  });

  it('should navigate to login after logout', async () => {
    getAuthSession.mockReturnValue({
      token: 'user-token',
      user: {
        firstName: 'Rahul',
        role: 'user',
      },
    });

    renderNavbar();

    fireEvent.click(screen.getByText('Logout'));

    expect(clearAuthSession).toHaveBeenCalled();

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/login', {
        replace: true,
      });
    });
  });

  it('should update navbar when auth-change event is dispatched', () => {
    getAuthSession.mockReturnValue(null);

    renderNavbar();

    expect(screen.queryByText('Manage Events')).not.toBeInTheDocument();

    getAuthSession.mockReturnValue({
      token: 'admin-token',
      user: {
        firstName: 'Admin',
        role: 'admin',
      },
    });

    act(() => {
      window.dispatchEvent(new Event('auth-change'));
    });

    expect(screen.getByText('Manage Events')).toBeInTheDocument();
  });
});