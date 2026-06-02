import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('See you soon!');
    navigate('/');
    setDropdownOpen(false);
  };

  const avatarUrl = user?.avatar
    ? `${process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000'}${user.avatar}`
    : null;

  return (
    <nav className="bg-ink-950 border-b border-ink-800 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="font-display text-xl text-parchment tracking-wide">Quillr</span>
            <span className="text-gold text-xl">·</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" className={({ isActive }) =>
              `text-sm font-sans transition-colors ${isActive ? 'text-gold' : 'text-ink-300 hover:text-parchment'}`
            }>
              Home
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={({ isActive }) =>
                  `text-sm font-sans transition-colors ${isActive ? 'text-gold' : 'text-ink-300 hover:text-parchment'}`
                }>
                  Dashboard
                </NavLink>
                <NavLink to="/my-posts" className={({ isActive }) =>
                  `text-sm font-sans transition-colors ${isActive ? 'text-gold' : 'text-ink-300 hover:text-parchment'}`
                }>
                  My Posts
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={({ isActive }) =>
                    `text-sm font-sans transition-colors ${isActive ? 'text-gold' : 'text-ink-300 hover:text-parchment'}`
                  }>
                    Admin
                  </NavLink>
                )}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 focus:outline-none"
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="avatar" className="w-8 h-8 rounded-full object-cover border-2 border-ink-600" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center text-ink-950 font-sans font-bold text-sm">
                      {user?.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-sans text-ink-200">{user?.username}</span>
                  <svg className="w-3 h-3 text-ink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-ink-100 rounded-lg shadow-lg py-1 z-50">
                    <Link to="/profile" onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm font-sans text-ink-700 hover:bg-ink-50">Profile</Link>
                    <Link to="/create-post" onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm font-sans text-ink-700 hover:bg-ink-50">Write Post</Link>
                    <hr className="my-1 border-ink-100" />
                    <button onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm font-sans text-rust hover:bg-ink-50">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm font-sans text-ink-300 hover:text-parchment transition-colors">
                  Login
                </Link>
                <Link to="/register" className="bg-gold text-ink-950 px-4 py-2 rounded text-sm font-sans font-medium hover:bg-yellow-500 transition-colors">
                  Start Writing
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden text-ink-300 hover:text-parchment" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-ink-800 py-3 space-y-1">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">Home</NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">Dashboard</NavLink>
                <NavLink to="/my-posts" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">My Posts</NavLink>
                <NavLink to="/create-post" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">Write Post</NavLink>
                <NavLink to="/profile" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">Profile</NavLink>
                {isAdmin && <NavLink to="/admin" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">Admin</NavLink>}
                <button onClick={handleLogout} className="block px-2 py-2 text-sm font-sans text-rust w-full text-left">Logout</button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-ink-300 hover:text-parchment">Login</NavLink>
                <NavLink to="/register" onClick={() => setMenuOpen(false)} className="block px-2 py-2 text-sm font-sans text-gold">Start Writing</NavLink>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
