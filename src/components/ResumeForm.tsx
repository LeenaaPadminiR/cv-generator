import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { ResumeData, PersonalInfo, Education, Experience } from '../types';
import { Save, Plus, Trash2, Download, FileText, User, Briefcase, GraduationCap, Code, Sparkles, Camera, Image as ImageIcon, Linkedin, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ResumePreview } from './ResumePreview';

export const ResumeForm: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resume, setResume] = useState<ResumeData>({
    uid: auth.currentUser?.uid || '',
    personalInfo: {
      fullName: '',
      email: auth.currentUser?.email || '',
      phone: '',
      address: '',
      summary: '',
    },
    education: [],
    experience: [],
    skills: [],
    updatedAt: '',
    templateId: 'modern',
    resumeType: 'job',
  });
  const [showPreview, setShowPreview] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResume = async () => {
      if (auth.currentUser) {
        const docRef = doc(db, 'resumes', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setResume(docSnap.data() as ResumeData);
        }
      }
      setLoading(false);
    };
    fetchResume();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setSaving(true);
    try {
      const docRef = doc(db, 'resumes', auth.currentUser.uid);
      await setDoc(docRef, {
        ...resume,
        updatedAt: new Date().toISOString(),
      });
      alert('Resume saved successfully!');
    } catch (err) {
      console.error('Error saving resume:', err);
      alert('Failed to save resume.');
    } finally {
      setSaving(false);
    }
  };

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setResume(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value }
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for base64
        alert('Photo is too large. Please choose an image under 1MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        updatePersonalInfo('photoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addEducation = () => {
    setResume(prev => ({
      ...prev,
      education: [...prev.education, { institution: '', degree: '', year: '', cgpa: '' }]
    }));
  };

  const removeEducation = (index: number) => {
    setResume(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const newEducation = [...resume.education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setResume(prev => ({ ...prev, education: newEducation }));
  };

  const addExperience = () => {
    setResume(prev => ({
      ...prev,
      experience: [...prev.experience, { company: '', position: '', duration: '', description: '' }]
    }));
  };

  const removeExperience = (index: number) => {
    setResume(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    const newExperience = [...resume.experience];
    newExperience[index] = { ...newExperience[index], [field]: value };
    setResume(prev => ({ ...prev, experience: newExperience }));
  };

  const addSkill = (skill: string) => {
    if (skill && !resume.skills.includes(skill)) {
      setResume(prev => ({ ...prev, skills: [...prev.skills, skill] }));
    }
  };

  const removeSkill = (skill: string) => {
    setResume(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-50">
        <div className="animate-pulse text-gray-400 font-mono">Loading your career data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1115] p-6 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Build Your Future</h1>
            <p className="text-gray-500">Create a professional CV that stands out from the crowd.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#1a1d23] text-white border border-white/5 px-6 py-3 rounded-2xl hover:bg-[#252a33] transition-all font-bold"
            >
              {showPreview ? <FileText size={18} /> : <ImageIcon size={18} />}
              {showPreview ? 'Edit Details' : 'Live Preview'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-2xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20 font-bold disabled:opacity-50"
            >
              <Save size={18} /> {saving ? 'Saving...' : 'Save Progress'}
            </button>
          </div>
        </div>

        {showPreview ? (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <ResumePreview data={resume} />
          </div>
        ) : (
          <div className="space-y-10">
            {/* Resume Type Selection */}
            <section className="bg-[#1a1d23] p-8 rounded-[2rem] shadow-2xl border border-white/5">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                  <Briefcase size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Application Type</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: 'job', name: 'Job Application', desc: 'Focus on Work Experience' },
                  { id: 'internship', name: 'Internship', desc: 'Focus on Projects' }
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setResume(prev => ({ ...prev, resumeType: type.id as 'job' | 'internship' }))}
                    className={`p-6 rounded-2xl border-2 transition-all text-left flex flex-col gap-2 relative overflow-hidden group ${
                      resume.resumeType === type.id 
                        ? 'border-emerald-500 bg-emerald-500/5 ring-4 ring-emerald-500/10' 
                        : 'border-white/5 hover:border-white/10 bg-[#0f1115]'
                    }`}
                  >
                    <div className={`font-bold ${resume.resumeType === type.id ? 'text-emerald-500' : 'text-white'}`}>{type.name}</div>
                    <div className="text-sm text-gray-500">{type.desc}</div>
                    {resume.resumeType === type.id && (
                      <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* Template Selection */}
            <section className="bg-[#1a1d23] p-8 rounded-[2rem] shadow-2xl border border-white/5">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                  <ImageIcon size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Choose Template</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {[
                  { id: 'modern', name: 'Modern', color: 'bg-emerald-500', preview: 'sidebar-left' },
                  { id: 'minimal', name: 'Minimalist', color: 'bg-gray-400', preview: 'centered' },
                  { id: 'professional', name: 'Professional', color: 'bg-blue-600', preview: 'classic' },
                  { id: 'creative', name: 'Creative', color: 'bg-purple-500', preview: 'sidebar-right' },
                  { id: 'executive', name: 'Executive', color: 'bg-slate-800', preview: 'dark-header' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setResume(prev => ({ ...prev, templateId: t.id }))}
                    className={`group flex flex-col gap-3 transition-all ${resume.templateId === t.id ? 'scale-105' : 'hover:scale-102'}`}
                  >
                    <div className={`aspect-[3/4] rounded-xl border-2 transition-all overflow-hidden relative bg-white ${
                      resume.templateId === t.id ? 'border-emerald-500 ring-4 ring-emerald-500/10' : 'border-white/5 group-hover:border-white/20'
                    }`}>
                      {/* Visual Preview Representation */}
                      <div className="absolute inset-0 p-2 flex flex-col gap-1">
                        {t.preview === 'sidebar-left' && (
                          <div className="flex h-full gap-1">
                            <div className="w-1/3 bg-slate-800 rounded-sm" />
                            <div className="flex-1 flex flex-col gap-1">
                              <div className="h-2 w-3/4 bg-gray-200 rounded-sm" />
                              <div className="h-1 w-full bg-gray-100 rounded-sm" />
                              <div className="h-1 w-full bg-gray-100 rounded-sm" />
                            </div>
                          </div>
                        )}
                        {t.preview === 'centered' && (
                          <div className="flex flex-col items-center gap-1 h-full">
                            <div className="w-4 h-4 rounded-full bg-gray-200" />
                            <div className="h-2 w-1/2 bg-gray-200 rounded-sm" />
                            <div className="h-1 w-full bg-gray-100 rounded-sm" />
                            <div className="h-1 w-full bg-gray-100 rounded-sm" />
                          </div>
                        )}
                        {t.preview === 'classic' && (
                          <div className="flex flex-col gap-1 h-full">
                            <div className="flex justify-between items-center">
                              <div className="h-3 w-1/2 bg-gray-200 rounded-sm" />
                              <div className="w-4 h-4 rounded-full bg-gray-200" />
                            </div>
                            <div className="h-1 w-full bg-gray-100 rounded-sm" />
                            <div className="h-1 w-full bg-gray-100 rounded-sm" />
                            <div className="h-1 w-full bg-gray-100 rounded-sm" />
                          </div>
                        )}
                        {t.preview === 'sidebar-right' && (
                          <div className="flex h-full gap-1">
                            <div className="flex-1 flex flex-col gap-1">
                              <div className="h-2 w-3/4 bg-gray-200 rounded-sm" />
                              <div className="h-1 w-full bg-gray-100 rounded-sm" />
                              <div className="h-1 w-full bg-gray-100 rounded-sm" />
                            </div>
                            <div className="w-1/3 bg-purple-100 rounded-sm" />
                          </div>
                        )}
                        {t.preview === 'dark-header' && (
                          <div className="flex flex-col gap-1 h-full">
                            <div className="h-6 w-full bg-slate-800 rounded-sm" />
                            <div className="flex gap-2">
                              <div className="flex-1 flex flex-col gap-1">
                                <div className="h-1 w-full bg-gray-100 rounded-sm" />
                                <div className="h-1 w-full bg-gray-100 rounded-sm" />
                              </div>
                              <div className="flex-1 flex flex-col gap-1">
                                <div className="h-1 w-full bg-gray-100 rounded-sm" />
                                <div className="h-1 w-full bg-gray-100 rounded-sm" />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      {resume.templateId === t.id && (
                        <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
                          <div className="bg-emerald-500 text-white p-1 rounded-full shadow-lg">
                            <Plus size={16} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="text-center">
                      <div className={`text-xs font-bold uppercase tracking-widest ${resume.templateId === t.id ? 'text-emerald-500' : 'text-gray-500'}`}>
                        {t.name}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Personal Information */}
            <section className="bg-[#1a1d23] p-8 rounded-[2rem] shadow-2xl border border-white/5">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Personal Information</h2>
              </div>
              
              {/* Photo Upload Section */}
              <div className="flex flex-col items-center mb-10 p-6 bg-[#0f1115] rounded-3xl border border-white/5">
                <div className="relative group">
                  <div className={`w-32 h-32 rounded-3xl overflow-hidden border-4 ${resume.personalInfo.photoUrl ? 'border-emerald-500/50' : 'border-white/5'} shadow-2xl transition-all group-hover:scale-105`}>
                    {resume.personalInfo.photoUrl ? (
                      <img 
                        src={resume.personalInfo.photoUrl} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#1a1d23] flex flex-col items-center justify-center text-gray-700">
                        <Camera size={32} className="mb-2" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">No Photo</span>
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-3 -right-3 bg-emerald-600 text-white p-3 rounded-2xl cursor-pointer hover:bg-emerald-500 transition-all shadow-xl hover:scale-110 active:scale-95">
                    <Camera size={20} />
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </label>
                  {resume.personalInfo.photoUrl && (
                    <button
                      onClick={() => updatePersonalInfo('photoUrl', '')}
                      className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-xl hover:bg-red-600 transition-all shadow-lg hover:scale-110"
                      title="Remove photo"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="mt-6 text-center">
                  <h3 className="text-sm font-bold text-white mb-1">Profile Picture</h3>
                  <p className="text-xs text-gray-500">Professional photos increase interview chances by 40%.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Full Name</label>
                  <input
                    type="text"
                    value={resume.personalInfo.fullName}
                    onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                    className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Email Address</label>
                  <input
                    type="email"
                    value={resume.personalInfo.email}
                    onChange={(e) => updatePersonalInfo('email', e.target.value)}
                    className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Phone Number</label>
                  <input
                    type="text"
                    value={resume.personalInfo.phone}
                    onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                    className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    placeholder="+1 234 567 890"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Address</label>
                  <input
                    type="text"
                    value={resume.personalInfo.address}
                    onChange={(e) => updatePersonalInfo('address', e.target.value)}
                    className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    placeholder="City, Country"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">LinkedIn Profile</label>
                  <div className="relative">
                    <Linkedin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                    <input
                      type="text"
                      value={resume.personalInfo.linkedin || ''}
                      onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                      className="w-full bg-[#0f1115] border border-white/5 rounded-2xl pl-14 pr-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                      placeholder="linkedin.com/in/username"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Professional Summary</label>
                  <textarea
                    value={resume.personalInfo.summary}
                    onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                    rows={4}
                    className="w-full bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all resize-none"
                    placeholder="Briefly describe your professional background and goals..."
                  />
                </div>
              </div>
            </section>

            {/* Experience / Projects */}
            <section className="bg-[#1a1d23] p-8 rounded-[2rem] shadow-2xl border border-white/5">
              <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                    <Briefcase size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-white">
                    {resume.resumeType === 'internship' ? 'Key Projects' : 'Work Experience'}
                  </h2>
                </div>
                <button
                  onClick={addExperience}
                  className="bg-emerald-600/10 text-emerald-500 hover:bg-emerald-600 hover:text-white px-4 py-2 rounded-xl transition-all text-sm font-bold flex items-center gap-2"
                >
                  <Plus size={16} /> Add {resume.resumeType === 'internship' ? 'Project' : 'Experience'}
                </button>
              </div>
              <div className="space-y-6">
                {resume.experience.map((exp, index) => (
                  <div key={index} className="relative p-8 bg-[#0f1115] rounded-3xl border border-white/5 group transition-all hover:border-emerald-500/30">
                    <button
                      onClick={() => removeExperience(index)}
                      className="absolute top-6 right-6 text-gray-700 hover:text-red-500 transition-all hover:scale-110"
                    >
                      <Trash2 size={20} />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">
                          {resume.resumeType === 'internship' ? 'Project Name' : 'Company / Organization'}
                        </label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => updateExperience(index, 'company', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                          placeholder={resume.resumeType === 'internship' ? 'E-commerce Platform' : 'Google'}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">
                          {resume.resumeType === 'internship' ? 'Tech Stack / Role' : 'Job Title'}
                        </label>
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => updateExperience(index, 'position', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                          placeholder={resume.resumeType === 'internship' ? 'React, Node.js, MongoDB' : 'Senior Software Engineer'}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Duration</label>
                        <input
                          type="text"
                          value={exp.duration}
                          onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                          placeholder={resume.resumeType === 'internship' ? 'Summer 2023' : 'Jan 2020 - Present'}
                        />
                      </div>
                      {resume.resumeType === 'internship' && (
                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Project Link (Optional)</label>
                          <div className="relative">
                            <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                            <input
                              type="text"
                              value={exp.projectLink || ''}
                              onChange={(e) => updateExperience(index, 'projectLink', e.target.value)}
                              className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl pl-14 pr-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                              placeholder="github.com/username/project"
                            />
                          </div>
                        </div>
                      )}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Key Achievements / Description</label>
                        <textarea
                          value={exp.description}
                          onChange={(e) => updateExperience(index, 'description', e.target.value)}
                          rows={4}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all resize-none"
                          placeholder="Describe your impact and responsibilities..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="bg-[#1a1d23] p-8 rounded-[2rem] shadow-2xl border border-white/5">
              <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                    <GraduationCap size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-white">Education</h2>
                </div>
                <button
                  onClick={addEducation}
                  className="bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-xl transition-all text-sm font-bold flex items-center gap-2"
                >
                  <Plus size={16} /> Add Education
                </button>
              </div>
              <div className="space-y-6">
                {resume.education.map((edu, index) => (
                  <div key={index} className="relative p-8 bg-[#0f1115] rounded-3xl border border-white/5 group transition-all hover:border-blue-500/30">
                    <button
                      onClick={() => removeEducation(index)}
                      className="absolute top-6 right-6 text-gray-700 hover:text-red-500 transition-all hover:scale-110"
                    >
                      <Trash2 size={20} />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Institution</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                          placeholder="University Name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Degree</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                          placeholder="Bachelor of Science"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">Year</label>
                        <input
                          type="text"
                          value={edu.year}
                          onChange={(e) => updateEducation(index, 'year', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                          placeholder="2019 - 2023"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-2 ml-1">CGPA / Percentage</label>
                        <input
                          type="text"
                          value={edu.cgpa || ''}
                          onChange={(e) => updateEducation(index, 'cgpa', e.target.value)}
                          className="w-full bg-[#1a1d23] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                          placeholder="e.g. 9.5/10 or 95%"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section className="bg-[#1a1d23] p-8 rounded-[2rem] shadow-2xl border border-white/5">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-500">
                  <Code size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Skills & Expertise</h2>
              </div>
              <div className="space-y-6">
                <div className="flex gap-3">
                  <input
                    type="text"
                    id="skill-input"
                    className="flex-1 bg-[#0f1115] border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    placeholder="Add a skill (e.g. React, Project Management)"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        addSkill(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      const input = document.getElementById('skill-input') as HTMLInputElement;
                      addSkill(input.value);
                      input.value = '';
                    }}
                    className="bg-emerald-600 text-white px-8 py-4 rounded-2xl hover:bg-emerald-500 transition-all font-bold shadow-lg shadow-emerald-500/20"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {resume.skills.map((skill, index) => (
                    <div
                      key={index}
                      className="bg-[#0f1115] text-white border border-white/5 px-4 py-2 rounded-xl flex items-center gap-2 group hover:border-emerald-500/30 transition-all"
                    >
                      <span className="text-sm font-medium">{skill}</span>
                      <button
                        onClick={() => removeSkill(skill)}
                        className="text-gray-600 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                {resume.skills.length > 0 && (
                  <div className="mt-10 pt-8 border-t border-white/5 flex justify-center">
                    <button
                      onClick={() => navigate('/courses')}
                      className="flex items-center gap-3 bg-white text-black px-10 py-5 rounded-[2rem] hover:bg-gray-100 transition-all font-bold shadow-2xl hover:scale-105 active:scale-95 group"
                    >
                      <Sparkles className="text-emerald-500 group-hover:rotate-12 transition-transform" size={24} />
                      Find Free Courses for these Skills
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
