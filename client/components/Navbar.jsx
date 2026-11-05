import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/discover");
  };

  const linkStyle = ({ isActive }) =>
    isActive
      ? "text-emerald-400 font-semibold neon-glow-text transition"
      : "text-zinc-400 hover:text-emerald-300 transition";

  const getInitials = (name) => {
    if (!name) return "AI";
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <nav className="w-full bg-[#050505]/90 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/discover" className="text-2xl font-black text-white tracking-tight flex items-center gap-1 group">
          <span>FindMyAI</span>
          <span className="text-emerald-400 group-hover:scale-125 transition-transform duration-200 neon-glow-text">.</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 text-sm">
          <NavLink to="/discover" className={linkStyle}>
            Discover
          </NavLink>

          <NavLink to="/explore" className={linkStyle}>
            Explore
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/collections" className={linkStyle}>
              Collections
            </NavLink>
          )}
        </div>

        {/* Desktop Auth Controls */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-emerald-900/40 shadow-sm">
                <div className="w-7 h-7 rounded-full bg-emerald-400 text-black flex items-center justify-center text-xs font-black shadow-[0_0_10px_rgba(52,211,153,0.35)]">
                  {getInitials(user?.name)}
                </div>
                <span className="text-sm font-medium text-zinc-200">
                  {user?.name || "User"}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="text-xs text-zinc-400 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition flex items-center gap-1.5"
                title="Sign out"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm text-zinc-300 hover:text-emerald-400 px-4 py-2 rounded-lg transition"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="text-sm bg-emerald-400 hover:bg-emerald-300 text-black font-bold px-5 py-2 rounded-xl transition shadow-[0_0_15px_rgba(52,211,153,0.35)] hover:shadow-[0_0_22px_rgba(52,211,153,0.5)]"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-zinc-400 hover:text-emerald-400 p-2 rounded-lg"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-[#080808] px-6 py-5 space-y-4">
          <div className="flex flex-col space-y-3">
            <NavLink
              to="/discover"
              className={linkStyle}
              onClick={() => setMobileMenuOpen(false)}
            >
              Discover
            </NavLink>

            <NavLink
              to="/explore"
              className={linkStyle}
              onClick={() => setMobileMenuOpen(false)}
            >
              Explore
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to="/collections"
                className={linkStyle}
                onClick={() => setMobileMenuOpen(false)}
              >
                Collections
              </NavLink>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-800">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-400 text-black flex items-center justify-center text-xs font-black shadow-[0_0_10px_rgba(52,211,153,0.3)]">
                    {getInitials(user?.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{user?.name}</p>
                    <p className="text-xs text-zinc-400 font-mono">{user?.email}</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left text-sm text-red-400 hover:text-red-300 py-2 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center text-sm text-zinc-300 hover:text-white py-2 rounded-xl bg-zinc-900 border border-zinc-800"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center text-sm bg-emerald-400 hover:bg-emerald-300 text-black font-bold py-2.5 rounded-xl shadow-[0_0_15px_rgba(52,211,153,0.3)]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
