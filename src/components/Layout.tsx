import React from 'react';
import { useAuth } from './AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { LogOut, User, ShieldCheck, FileText, Sparkles, GraduationCap } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#0f1115] flex flex-col font-sans">
      <nav className="bg-[#1a1d23] border-b border-white/5 px-6 py-4 sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center relative">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white group-hover:bg-emerald-500 transition-all shadow-lg rotate-3 group-hover:rotate-0">
              <FileText size={18} />
            </div>
            <span className="text-xl font-bold tracking-tight text-white hidden md:block">CV Generator</span>
          </Link>

          <div className="flex items-center gap-6">
            <div className="flex gap-2">
              {isAdmin ? (
                <Link 
                  to="/admin" 
                  className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                    location.pathname === '/admin' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <ShieldCheck size={14} /> <span className="hidden sm:inline">Admin Console</span>
                </Link>
              ) : (
                <Link 
                  to="/dashboard" 
                  className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                    location.pathname === '/dashboard' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Sparkles size={14} /> <span className="hidden sm:inline">Build Resume</span>
                </Link>
              )}
              {!isAdmin && (
                <Link 
                  to="/courses" 
                  className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                    location.pathname === '/courses' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <GraduationCap size={14} /> <span className="hidden sm:inline">Skill Upgrades</span>
                </Link>
              )}
            </div>

            <div className="h-6 w-px bg-white/10" />

            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-bold text-white">{profile?.displayName || user.displayName}</span>
                <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-500">{profile?.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2.5 text-gray-400 hover:text-red-400 transition-all hover:bg-red-500/10 rounded-xl border border-transparent hover:border-red-500/20"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1">
        {children}
      </main>
      <footer className="bg-[#1a1d23] border-t border-white/5 py-10 px-6 text-center">
        <p className="text-xs text-gray-500 uppercase tracking-[0.4em] font-mono">
          © 2026 CV Generator • Fast Effective Professional
        </p>
      </footer>
    </div>
  );
};
