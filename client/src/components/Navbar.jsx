import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Shield, Menu, X, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const navLinkClass = ({ isActive }) =>
  `pb-1 border-b-2 transition-colors ${
    isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280] hover:text-[#111827]'
  }`;

export default function Navbar() {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    setQ(searchParams.get('q') || '');
  }, [searchParams]);

  const submitSearch = (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      if (q.trim()) searchParams.set('q', q.trim());
      else searchParams.delete('q');
      setSearchParams(searchParams);
    } else {
      navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
    }
    setSearchOpen(false);
    setOpen(false);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0" onClick={() => setOpen(false)}>
            <Shield className="w-8 h-8 text-primary" strokeWidth={2} />
            <div>
              <span className="font-bold text-navy text-lg">CivicPulse</span>
              <p className="text-xs text-[#6B7280] hidden sm:block">Report. Track. Resolve.</p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 flex-1 justify-center">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/report" className={navLinkClass}>
              Report Issue
            </NavLink>
            <NavLink to="/activity" className={navLinkClass}>
              Activity
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin
                  </NavLink>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <button
                type="button"
                aria-label="Search"
                className="p-2 rounded-lg hover:bg-surface text-[#6B7280]"
                onClick={() => setSearchOpen((v) => !v)}
              >
                <Search className="w-5 h-5" />
              </button>
              {searchOpen && (
                <form
                  onSubmit={submitSearch}
                  className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-lg p-3 z-50"
                >
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search reports..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    type="submit"
                    className="mt-2 w-full bg-primary text-white text-sm py-2 rounded-lg font-medium"
                  >
                    Search
                  </button>
                </form>
              )}
            </div>

            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg border-2 border-primary text-primary font-medium hover:bg-primary/5"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary/90"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-sm text-[#6B7280] max-w-[120px] truncate">
                  {user?.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="px-3 py-2 text-sm font-medium text-[#6B7280] hover:text-navy"
                >
                  Log out
                </button>
              </div>
            )}

            <button
              type="button"
              className="lg:hidden p-2 rounded-lg hover:bg-surface"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-gray-100 py-4 flex flex-col gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
              }
              onClick={() => setOpen(false)}
            >
              Home
            </NavLink>
            <NavLink
              to="/report"
              className={({ isActive }) =>
                `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
              }
              onClick={() => setOpen(false)}
            >
              Report Issue
            </NavLink>
            <NavLink
              to="/activity"
              className={({ isActive }) =>
                `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
              }
              onClick={() => setOpen(false)}
            >
              Activity
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
              }
              onClick={() => setOpen(false)}
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
              }
              onClick={() => setOpen(false)}
            >
              Contact
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
                  }
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `block py-2 px-1 border-b-2 ${isActive ? 'border-primary text-primary font-medium' : 'border-transparent text-[#6B7280]'}`
                    }
                    onClick={() => setOpen(false)}
                  >
                    Admin
                  </NavLink>
                )}
              </>
            )}
            {!isAuthenticated && (
              <Link
                to="/login"
                className="block py-2 text-primary font-medium"
                onClick={() => setOpen(false)}
              >
                Log In
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
