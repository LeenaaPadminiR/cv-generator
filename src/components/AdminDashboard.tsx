import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, ResumeData } from '../types';
import { Trash2, Eye, User, FileText, Search, ShieldCheck, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ResumePreview } from './ResumePreview';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [resumes, setResumes] = useState<Record<string, ResumeData>>({});
  const [loading, setLoading] = useState(true);
  const [selectedResume, setSelectedResume] = useState<ResumeData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersList = usersSnap.docs.map(doc => doc.data() as UserProfile);
      setUsers(usersList);

      const resumesSnap = await getDocs(collection(db, 'resumes'));
      const resumesMap: Record<string, ResumeData> = {};
      resumesSnap.docs.forEach(doc => {
        resumesMap[doc.id] = doc.data() as ResumeData;
      });
      setResumes(resumesMap);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleDeleteUser = async (uid: string) => {
    if (uid === auth.currentUser?.uid) {
      alert('You cannot delete your own admin account.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this user and their resume?')) {
      try {
        await deleteDoc(doc(db, 'users', uid));
        await deleteDoc(doc(db, 'resumes', uid));
        setUsers(prev => prev.filter(u => u.uid !== uid));
        alert('User deleted successfully.');
      } catch (err) {
        console.error('Error deleting user:', err);
        alert('Failed to delete user.');
      }
    }
  };

  const filteredUsers = users.filter(user => 
    user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('admin_session');
      localStorage.removeItem('admin_email');
      navigate('/');
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0f1115]">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-mono tracking-widest uppercase text-xs">Loading admin console...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1115] p-6 md:p-12 font-sans text-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-16 gap-8">
          <div>
            <div className="flex items-center gap-2 text-emerald-500 mb-4">
              <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                <ShieldCheck size={18} />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-[0.4em] font-bold">Secure Admin Console</span>
            </div>
            <h1 className="text-5xl font-bold tracking-tight text-white">User Management</h1>
            <p className="text-gray-500 mt-4 text-lg">Monitor and manage all professional profiles in real-time.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-600" size={20} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-[#1a1d23] border border-white/5 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all shadow-2xl"
              />
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-[#1a1d23] border border-white/5 text-gray-400 rounded-2xl hover:bg-[#252a33] hover:text-white transition-all shadow-xl w-full sm:w-auto font-bold"
              title="Logout"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
          {/* User List */}
          <div className="xl:col-span-1 space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredUsers.map(user => (
              <div 
                key={user.uid} 
                className={`p-6 rounded-3xl border transition-all cursor-pointer group relative overflow-hidden ${
                  selectedResume?.uid === user.uid 
                    ? 'bg-emerald-500/5 border-emerald-500 ring-4 ring-emerald-500/10 shadow-2xl' 
                    : 'bg-[#1a1d23] border-white/5 hover:border-white/10 shadow-xl'
                }`}
                onClick={() => setSelectedResume(resumes[user.uid] || null)}
              >
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                      selectedResume?.uid === user.uid ? 'bg-emerald-500 text-white' : 'bg-[#0f1115] text-gray-600'
                    }`}>
                      <User size={24} />
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="font-bold text-white truncate">{user.displayName || 'Anonymous'}</h3>
                      <p className="text-[10px] text-gray-500 font-mono truncate">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteUser(user.uid);
                    }}
                    className="text-gray-700 hover:text-red-500 transition-all hover:scale-110 p-2"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <div className="mt-6 flex items-center gap-2 relative z-10">
                  <span className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-lg ${
                    user.role === 'admin' ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                  }`}>
                    {user.role}
                  </span>
                  {resumes[user.uid] ? (
                    <span className="text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1.5">
                      <FileText size={12} /> Resume Ready
                    </span>
                  ) : (
                    <span className="text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-lg bg-white/5 text-gray-600 border border-white/5">
                      No Resume
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Resume Preview */}
          <div className="xl:col-span-3">
            {selectedResume ? (
              <div className="bg-[#1a1d23] p-10 rounded-[3rem] shadow-2xl border border-white/5 animate-in fade-in zoom-in-95 duration-500">
                <div className="flex justify-between items-center mb-10 border-b border-white/5 pb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                      <Eye size={20} />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Live Document Preview</h2>
                  </div>
                  <button 
                    onClick={() => setSelectedResume(null)}
                    className="text-gray-500 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest"
                  >
                    Close Preview
                  </button>
                </div>
                <div className="overflow-hidden rounded-2xl">
                  <ResumePreview data={selectedResume} />
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-[#1a1d23] border-4 border-dashed border-white/5 rounded-[3rem] p-16 text-center shadow-2xl">
                <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center text-gray-700 mb-8">
                  <FileText size={48} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Select a user to begin review</h3>
                <p className="text-gray-500 max-w-md mx-auto text-lg leading-relaxed">Professional documents and profile details will appear here once a user is selected from the list.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
