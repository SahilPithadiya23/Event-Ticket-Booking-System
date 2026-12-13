
const AUTH_STORAGE_KEY = 'event_booking_auth';

export const saveAuthSession = (user, token) => {
  const session = { user, token };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event('auth-change'));
};

export const getAuthSession = () => {
  try {
    const session = localStorage.getItem(AUTH_STORAGE_KEY);
    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new Event('auth-change'));
};

export const getUserName = (user) => {
  if (!user) return '';

  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();

  return fullName || user.name || user.email_id || 'User';
};
