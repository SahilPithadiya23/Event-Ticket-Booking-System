
function AuthButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-300 px-5 py-3 text-sm font-bold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? 'Please wait...' : children}
      {!loading && <span aria-hidden="true">→</span>}
    </button>
  );
}

export default AuthButton;
