
import { useState } from 'react';
import { useNavigate } from 'react-router';

import AuthLayout from '../../components/auth/AuthLayout';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthMessage from '../../components/auth/AuthMessage';

import { registerUser } from '../../services/authService';
import { validateRegisterForm } from '../../utils/validators';
import { saveAuthSession } from '../../utils/authStorage';

const initialValues = {
  firstName: '',
  lastName: '',
  mobileNo: '',
  email_id: '',
  password: '',
};

function Register() {
  const navigate = useNavigate();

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

    const validationErrors = validateRegisterForm(formData);

    setErrors(validationErrors);
    setApiError('');
    setSuccess('');

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      const response = await registerUser(formData);

      if (!response?.success) {
        throw new Error(
          response?.message || 'Registration failed. Please try again.'
        );
      }

      const user = response.data?.user;
      const token = response.data?.token;

      if (!user || !token) {
        throw new Error(
          'Registration successful, but login session could not be created. Please check the backend response.'
        );
      }

      // Save the new user's authentication session.
      saveAuthSession(user, token);

      setSuccess('Registration successful! Redirecting...');

      // Automatically enter the website.
      navigate('/', { replace: true });
    } catch (error) {
      setApiError(
        error.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account."
      description="Join us and discover amazing events around your city."
      footerText="Already have an account?"
      footerLinkText="Log in"
      footerLink="/login"
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
          <AuthInput
            name="firstName"
            label="First name"
            placeholder="Enter first name"
            value={formData.firstName}
            onChange={handleChange}
            error={errors.firstName}
            autoComplete="given-name"
          />

          <AuthInput
            name="lastName"
            label="Last name"
            placeholder="Enter last name"
            value={formData.lastName}
            onChange={handleChange}
            error={errors.lastName}
            autoComplete="family-name"
          />
        </div>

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
          name="mobileNo"
          label="Mobile number"
          type="tel"
          placeholder="Enter 10-digit mobile number"
          value={formData.mobileNo}
          onChange={handleChange}
          error={errors.mobileNo}
          autoComplete="tel"
        />

        <AuthInput
          name="password"
          label="Password"
          type="password"
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
        />

        <div className="rounded-lg bg-gray-50 px-3 py-2">
          <p className="mb-1 text-xs font-semibold text-gray-700">
            Password requirements:
          </p>
          <ul className="list-inside list-disc space-y-1 text-[11px] leading-4 text-gray-500">
            <li>Minimum 8 characters</li>
            <li>At least one uppercase letter (A-Z)</li>
            <li>At least one lowercase letter (a-z)</li>
            <li>At least one number (0-9)</li>
            <li>At least one special character (@, #, !)</li>
          </ul>
        </div>

        <AuthMessage type="error" message={apiError} />
        <AuthMessage type="success" message={success} />

        <AuthButton loading={loading}>Create account</AuthButton>
      </form>
    </AuthLayout>
  );
}

export default Register;
