
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import Login from '../../pages/auth/Login';
import * as authService from '../../services/authService';

vi.mock('../../services/authService', () => ({
  loginUser: vi.fn(),
}));

describe('Login Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderLogin = () =>
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

  const fillLoginForm = () => {
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'john@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Password123!' },
    });
  };

  it('should render login fields and button', () => {
    renderLogin();

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('should validate empty fields', async () => {
    renderLogin();

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();

    expect(authService.loginUser).not.toHaveBeenCalled();
  });

  it('should submit valid login details', async () => {
    authService.loginUser.mockResolvedValue({
      success: true,
      message: 'Login successful',
      data: {
        user: { email_id: 'john@example.com' },
        token: 'test-jwt-token',
      },
    });

    renderLogin();
    fillLoginForm();

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(authService.loginUser).toHaveBeenCalledWith({
        email_id: 'john@example.com',
        password: 'Password123!',
      });
    });

    expect(await screen.findByText(/login successful/i)).toBeInTheDocument();
  });

  it('should display API error', async () => {
    authService.loginUser.mockRejectedValue(
      new Error('Invalid email or password')
    );

    renderLogin();
    fillLoginForm();

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(
      await screen.findByText(/invalid email or password/i)
    ).toBeInTheDocument();
  });

  it('should disable button while login is processing', async () => {
    authService.loginUser.mockReturnValue(new Promise(() => {}));

    renderLogin();
    fillLoginForm();

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(
      await screen.findByRole('button', { name: /please wait/i })
    ).toBeDisabled();
  });
});
