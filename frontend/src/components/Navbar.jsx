import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Sparkles, User, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/jobs" className="flex items-center gap-2 font-bold text-lg text-white">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <span>TalentAI</span>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-6">
          {isAuthenticated ? (
            <>
              <Link
                to="/jobs"
                className="text-sm font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition"
              >
                <Briefcase className="w-4 h-4 text-slate-400" />
                Jobs
              </Link>
              <Link
                to="/profile"
                className="text-sm font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition"
              >
                <User className="w-4 h-4 text-slate-400" />
                {user?.name || 'Profile'}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-rose-400 hover:text-rose-300 flex items-center gap-1.5 cursor-pointer transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-1.5 rounded-lg transition"
              >
                Sign In
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}