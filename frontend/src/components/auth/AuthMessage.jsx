
function AuthMessage({ type, message }) {
  if (!message) return null;

  const styles = {
    error: 'bg-red-50 text-red-600',
    success: 'bg-green-50 text-green-700',
  };

  return (
    <p
      role={type === 'error' ? 'alert' : 'status'}
      className={`break-words rounded-lg p-2.5 text-sm ${styles[type]}`}
    >
      {message}
    </p>
  );
}

export default AuthMessage;
