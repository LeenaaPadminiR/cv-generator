import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut, signInAnonymously, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserRole, UserProfile } from '../types';
import { useNavigate } from 'react-router-dom';
import { LogIn, LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';

export const Auth: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [showAdminVerify, setShowAdminVerify] = useState(false);
  const navigate = useNavigate();

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (mode === 'register') {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const user = result.user;
        
        const userDocRef = doc(db, 'users', user.uid);
        const isAdmin = email === 'pleenaa37@gmail.com';
        const profile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          role: isAdmin ? 'admin' : 'user',
          displayName: email.split('@')[0],
        };
        await setDoc(userDocRef, profile);
        navigate(isAdmin ? '/admin' : '/dashboard');
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const user = result.user;
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const profile = userDoc.data() as UserProfile;
          navigate(profile.role === 'admin' ? '/admin' : '/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Authentication Error: Email/Password sign-in is not enabled in Firebase. Please enable it in the Firebase Console (Authentication > Sign-in method > Email/Password).');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAdminVerify = async () => {
    if (adminEmail === 'pleenaa37@gmail.com') {
      setLoading(true);
      try {
        // Use anonymous sign-in to satisfy Firestore "isAuthenticated" rules
        // without requiring the user to leave the page for Google OAuth.
        const result = await signInAnonymously(auth);
        const user = result.user;

        // Create/Update the admin profile in Firestore so the security rules
        // recognize this anonymous UID as an admin.
        const userDocRef = doc(db, 'users', user.uid);
        await setDoc(userDocRef, {
          uid: user.uid,
          email: adminEmail,
          role: 'admin',
          displayName: 'System Admin',
        });
        
        // Store the admin status in local storage for session persistence
        localStorage.setItem('admin_session', 'true');
        localStorage.setItem('admin_email', adminEmail);
        
        navigate('/admin');
      } catch (err: any) {
        if (err.code === 'auth/admin-restricted-operation' || err.message.includes('admin-restricted-operation')) {
          setError('Admin Access Error: Anonymous Authentication is not enabled in Firebase. Please enable it in the Firebase Console (Authentication > Sign-in method > Anonymous).');
        } else if (err.code === 'auth/operation-not-allowed') {
          setError('Admin Access Error: Anonymous Authentication is not enabled in Firebase. Please enable it in the Firebase Console (Authentication > Sign-in method > Anonymous).');
        } else {
          setError('Failed to establish admin session: ' + err.message);
        }
      } finally {
        setLoading(false);
      }
    } else {
      setError('Invalid admin email. Access denied.');
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        const isAdmin = user.email === 'pleenaa37@gmail.com';
        const profile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          role: isAdmin ? 'admin' : 'user',
          displayName: user.displayName || '',
        };
        await setDoc(userDocRef, profile);
        navigate(isAdmin ? '/admin' : '/dashboard');
      } else {
        const profile = userDoc.data() as UserProfile;
        navigate(profile.role === 'admin' ? '/admin' : '/dashboard');
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Authentication Error: Google sign-in is not enabled in Firebase. Please enable it in the Firebase Console (Authentication > Sign-in method > Google).');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f1115] p-4 font-sans">
      <div className="max-w-md w-full bg-[#1a1d23] rounded-[2rem] shadow-2xl p-8 border border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-500 opacity-50" />
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-2xl mb-4 rotate-3 group-hover:rotate-0 transition-transform duration-500">
            <UserIcon size={32} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Welcome</h1>
          <p className="text-gray-400 mt-2 text-sm">
            {mode === 'login' ? 'Sign in to start building your professional CV.' : 'Join us today and create a stunning resume in minutes.'}
          </p>
        </div>

        <div className="flex bg-[#0f1115] p-1.5 rounded-2xl mb-8 border border-white/5">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
              mode === 'login' ? 'bg-[#1a1d23] text-white shadow-lg border border-white/5' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
              mode === 'register' ? 'bg-[#1a1d23] text-white shadow-lg border border-white/5' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-4 rounded-2xl text-xs mb-6 border border-red-500/20 animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-5 mb-8">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white font-bold py-4 px-4 rounded-2xl hover:bg-emerald-500 transition-all shadow-xl hover:shadow-emerald-500/20 disabled:opacity-50 active:scale-[0.98]"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-widest">
            <span className="bg-[#1a1d23] px-4 text-gray-600">Or continue with</span>
          </div>
        </div>

        <div className="space-y-6">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-[#0f1115] border border-white/5 text-gray-300 font-bold py-4 px-4 rounded-2xl hover:bg-black transition-all shadow-sm hover:shadow-lg disabled:opacity-50"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            {loading ? 'Processing...' : 'Google Account'}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-widest">
              <span className="bg-[#1a1d23] px-4 text-gray-600">Administrative Access</span>
            </div>
          </div>

          <div className="space-y-3">
            {!showAdminVerify ? (
              <button
                onClick={() => setShowAdminVerify(true)}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-4 px-4 rounded-2xl hover:bg-gray-100 transition-all shadow-xl disabled:opacity-50"
              >
                <ShieldCheck size={20} className="text-emerald-600" />
                Admin Login
              </button>
            ) : (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="Enter Admin Email"
                  className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white placeholder:text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAdminVerify(false)}
                    className="flex-1 bg-[#0f1115] border border-white/5 text-gray-500 font-bold py-3 px-4 rounded-2xl hover:text-gray-300 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAdminVerify}
                    disabled={loading || !adminEmail}
                    className="flex-[2] bg-emerald-600 text-white font-bold py-3 px-4 rounded-2xl hover:bg-emerald-500 transition-all shadow-lg disabled:opacity-50"
                  >
                    {loading ? 'Verifying...' : 'Verify & Login'}
                  </button>
                </div>
              </div>
            )}
            <p className="text-[10px] text-gray-600 text-center italic">
              Authorized personnel only. Access restricted to pleenaa37@gmail.com
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/5 text-center">
          <p className="text-xs text-gray-600 uppercase tracking-[0.3em] font-mono">
            Secure Access Portal
          </p>
        </div>
      </div>
    </div>
  );
};
