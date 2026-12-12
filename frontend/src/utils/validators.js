
export const validateLoginForm = (formData) => {
  const errors = {};

  if (!formData.email_id.trim()) {
    errors.email_id = 'Email is required';
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_id.trim())
  ) {
    errors.email_id = 'Enter a valid email address';
  }

  if (!formData.password) {
    errors.password = 'Password is required';
  }

  return errors;
};

export const validateRegisterForm = (formData) => {
  const errors = {};

  if (!/^[\p{L} '-]{2,30}$/u.test(formData.firstName.trim())) {
    errors.firstName = 'Enter a valid first name (2–30 characters).';
  }

  if (!/^[\p{L} '-]{2,30}$/u.test(formData.lastName.trim())) {
    errors.lastName = 'Enter a valid last name (2–30 characters).';
  }

  if (!/^[6-9]\d{9}$/.test(formData.mobileNo.trim())) {
    errors.mobileNo = 'Enter a valid 10-digit mobile number.';
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_id.trim())
  ) {
    errors.email_id = 'Enter a valid email address.';
  }

  const password = formData.password;

  if (
    password.length < 8 ||
    password.length > 72 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password) ||
    /\s/.test(password)
  ) {
    errors.password =
      'Password must contain uppercase, lowercase, number and special character.';
  }

  return errors;
};
