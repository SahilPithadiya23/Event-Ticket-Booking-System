
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import {
  Ticket,
  LogOut,
  UserRound,
  PlusCircle,
  Tag,
} from 'lucide-react';

import {
  getAuthSession,
  clearAuthSession,
  getUserName,
} from '../../utils/authStorage';

const navClass = ({ isActive }) =>
  `text-sm font-medium transition ${
    isActive
      ? 'text-[#191719]'
      : 'text-stone-500 hover:text-stone-900'
  }`;

export default function Navbar() {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => getAuthSession());

  useEffect(() => {
    const updateSession = () => {
      setSession(getAuthSession());
    };

    window.addEventListener('auth-change', updateSession);
    window.addEventListener('storage', updateSession);

    return () => {
      window.removeEventListener('auth-change', updateSession);
      window.removeEventListener('storage', updateSession);
    };
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    navigate('/login', { replace: true });
  };

  const isLoggedIn = Boolean(session?.token);
  const isAdmin = session?.user?.role?.toLowerCase() === 'admin';
  const userName = getUserName(session?.user);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f8f7f2]/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-black tracking-tight"
          aria-label="Outthere home"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f4e85b]">
            <Ticket size={18} strokeWidth={2.5} />
          </span>
          outthere<span className="text-[#c24b86]">.</span>
        </Link>

        {/* Navigation */}
        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="Main navigation"
        >
          <NavLink to="/" end className={navClass}>
            Explore Events
          </NavLink>

          {isLoggedIn && (
            <NavLink to="/my-bookings" className={navClass}>
              My Bookings
            </NavLink>
          )}

          {isLoggedIn && isAdmin && (
            <>
              <NavLink
                to="/admin/events"
                className={navClass}
              >
                <span className="inline-flex items-center gap-1">
                  <PlusCircle size={16} />
                  Manage Events
                </span>
              </NavLink>

              <NavLink
                to="/admin/categories"
                className={navClass}
              >
                <span className="inline-flex items-center gap-1">
                  <Tag size={16} />
                  Add Category
                </span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Authentication Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isLoggedIn ? (
            <>
              <div className="flex items-center gap-2 rounded-lg px-2 py-2">
                <UserRound size={17} className="text-[#a43d70]" />

                <span className="max-w-[110px] truncate text-sm font-semibold text-stone-800 sm:max-w-none">
                  {userName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-lg bg-[#191719] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#302b30] sm:px-4 sm:text-sm"
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-2 py-2 text-sm font-semibold text-stone-700 hover:text-black"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#191719] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#302b30] sm:text-sm"
              >
                Sign up <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
