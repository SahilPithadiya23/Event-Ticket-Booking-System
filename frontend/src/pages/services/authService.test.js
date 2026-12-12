
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { registerUser, loginUser } from '../../services/authService';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should call registration API', async () => {
    const userData = {
      firstName: 'John',
      lastName: 'Doe',
      mobileNo: '9876543210',
      email_id: 'john@example.com',
      password: 'Password@123',
    };

    api.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Registration successful',
      },
    });

    await registerUser(userData);

    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      firstName: 'John',
      lastName: 'Doe',
      mobileNo: '9876543210',
      email_id: 'john@example.com',
      password: 'Password@123',
    });
  });

  it('should call login API', async () => {
    const userData = {
      email_id: 'john@example.com',
      password: 'Password@123',
    };

    api.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Login successful',
        data: {
          token: 'test-token',
        },
      },
    });

    await loginUser(userData);

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email_id: 'john@example.com',
      password: 'Password@123',
    });
  });
});
