export default function Button({
  children, variant = 'primary', className = '', type = 'button', ...props
}) {
  const variants = {
    primary: 'bg-[#f4e85b] text-[#191719] hover:bg-[#e9dc42]',
    dark: 'bg-[#191719] text-white hover:bg-[#302b30]',
    outline: 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-100',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
