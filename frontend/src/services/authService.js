
import api from './api';

/**
 * Register a new user.
 * @param {Object} userData - User registration details.
 * @returns {Promise<Object>} Registration response.
 */
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/auth/register', {
      firstName: userData.firstName.trim(),
      lastName: userData.lastName.trim(),
      mobileNo: userData.mobileNo.trim(),
      email_id: userData.email_id.trim().toLowerCase(),
      password: userData.password,
    });

    return response.data;
  } catch (error) {
    throw handleAuthError(error, 'Registration failed. Please try again.');
  }
};

/**
 * Login an existing user.
 * @param {Object} userData - User login credentials.
 * @returns {Promise<Object>} Login response.
 */
export const loginUser = async (userData) => {
  try {
    const response = await api.post('/auth/login', {
      email_id: userData.email_id.trim().toLowerCase(),
      password: userData.password,
    });

    return response.data;
  } catch (error) {
    throw handleAuthError(error, 'Login failed. Please check your credentials.');
  }
};

/**
 * Handle authentication API errors.
 * @param {Object} error - API error response.
 * @param {string} fallbackMessage - Default error message.
 * @returns {Error} Formatted error.
 */
const handleAuthError = (error, fallbackMessage) => {
  const validationErrors = error.response?.data?.errors;

  if (validationErrors?.length) {
    const message = validationErrors
      .map((item) => item.message)
      .join(', ');

    return new Error(message);
  }

  const message =
    error.response?.data?.message ||
    error.message ||
    fallbackMessage;

  return new Error(message);
};
