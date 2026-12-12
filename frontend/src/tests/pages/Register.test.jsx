
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';

import { MemoryRouter } from 'react-router';

import Register from '../../pages/auth/Register';
import * as authService from '../../services/authService';

// Mock authentication service.
vi.mock('../../services/authService', () => ({
  registerUser: vi.fn(),
}));

describe('Register Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Render Register page inside MemoryRouter.
  const renderRegister = () => {
    return render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
  };

  // Fill all fields with valid registration details.
  const fillValidForm = () => {
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: 'John' },
    });

    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: 'Doe' },
    });

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'john@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '9876543210' },
    });

    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Password123!' },
    });
  };

  // Test 1: Registration form rendering.
  it('should render all registration fields', () => {
    renderRegister();

    expect(
      screen.getByLabelText(/first name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/last name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/email address/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/mobile number/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /create account/i,
      })
    ).toBeInTheDocument();
  });

  // Test 2: Empty form validation.
  it('should show validation errors for empty fields', async () => {
    renderRegister();

    fireEvent.click(
      screen.getByRole('button', {
        name: /create account/i,
      })
    );

    expect(
      await screen.findByText(/first name is required/i)
    ).toBeInTheDocument();

    expect(
      authService.registerUser
    ).not.toHaveBeenCalled();
  });

  // Test 3: Successful registration.
  it('should submit valid registration details using backend field names', async () => {
    authService.registerUser.mockResolvedValue({
      success: true,
      message: 'Registration successful',
      data: {
        user: {
          firstName: 'John',
          lastName: 'Doe',
          mobileNo: '9876543210',
          email_id: 'john@example.com',
        },
        token: 'test-jwt-token',
      },
    });

    renderRegister();

    fillValidForm();

    fireEvent.click(
      screen.getByRole('button', {
        name: /create account/i,
      })
    );

    await waitFor(() => {
      expect(
        authService.registerUser
      ).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        mobileNo: '9876543210',
        email_id: 'john@example.com',
        password: 'Password123!',
      });
    });

    expect(
      await screen.findByText(/registration successful/i)
    ).toBeInTheDocument();
  });

  // Test 4: API error handling.
  it('should display API error when registration fails', async () => {
    authService.registerUser.mockRejectedValue(
      new Error('Email already registered')
    );

    renderRegister();

    fillValidForm();

    fireEvent.click(
      screen.getByRole('button', {
        name: /create account/i,
      })
    );

    expect(
      await screen.findByText(/email already registered/i)
    ).toBeInTheDocument();
  });

  // Test 5: Invalid mobile number validation.
  it('should not submit when mobile number is invalid', async () => {
    renderRegister();

    fillValidForm();

    fireEvent.change(
      screen.getByLabelText(/mobile number/i),
      {
        target: { value: '1234567890' },
      }
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: /create account/i,
      })
    );

    expect(
      await screen.findByText(/valid indian mobile number/i)
    ).toBeInTheDocument();

    expect(
      authService.registerUser
    ).not.toHaveBeenCalled();
  });

  // Test 6: Loading state.
  it('should disable submit button while registration is processing', async () => {
    let resolveRegistration;

    authService.registerUser.mockReturnValue(
      new Promise((resolve) => {
        resolveRegistration = resolve;
      })
    );

    renderRegister();

    fillValidForm();

    fireEvent.click(
      screen.getByRole('button', {
        name: /create account/i,
      })
    );

    const loadingButton = await screen.findByRole('button', {
      name: /creating account/i,
    });

    expect(loadingButton).toBeDisabled();

    // Resolve the pending API request inside act().
    await act(async () => {
      resolveRegistration({
        success: true,
        message: 'Registration successful',
        data: {
          user: {},
          token: 'test-token',
        },
      });
    });

    expect(
      screen.getByRole('button', {
        name: /create account/i,
      })
    ).toBeInTheDocument();
  });
});
