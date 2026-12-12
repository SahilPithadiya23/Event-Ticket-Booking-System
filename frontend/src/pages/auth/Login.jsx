
import { useState } from 'react';

import AuthLayout from '../../components/auth/AuthLayout';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthMessage from '../../components/auth/AuthMessage';

import { loginUser } from '../../services/authService';
import { validateLoginForm } from '../../utils/validators';

const initialValues = {
  email_id: '',
  password: '',
};

function Login() {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }));

    setApiError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateLoginForm(formData);

    setErrors(validationErrors);
    setApiError('');
    setSuccess('');

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      const response = await loginUser({
        email_id: formData.email_id.trim(),
        password: formData.password,
      });

      if (!response?.success) {
        throw new Error(response?.message || 'Login failed. Please try again.');
      }

      setSuccess(response.message || 'Login successful!');
      setFormData(initialValues);
    } catch (error) {
      setApiError(error.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back."
      description="Login to discover amazing events around your city."
      footerText="Don't have an account?"
      footerLinkText="Create account"
      footerLink="/register"
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <AuthInput
          name="email_id"
          label="Email address"
          type="email"
          placeholder="Enter your email"
          value={formData.email_id}
          onChange={handleChange}
          error={errors.email_id}
          autoComplete="email"
        />

        <AuthInput
          name="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />

        <AuthMessage type="error" message={apiError} />
        <AuthMessage type="success" message={success} />

        <AuthButton loading={loading}>Login</AuthButton>
      </form>
    </AuthLayout>
  );
}

export default Login;
