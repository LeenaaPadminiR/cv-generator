import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { ResumeData, Course } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { ExternalLink, BookOpen, Sparkles, GraduationCap, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CourseSuggestions: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'resumes', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data() as ResumeData;
          setSkills(data.skills);
          if (data.skills.length > 0) {
            await suggestCourses(data.skills);
          }
        } else {
          setError("Please build your resume first to get personalized course suggestions.");
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load your skills. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const suggestCourses = async (userSkills: string[]) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `The user already has these professional skills: ${userSkills.join(', ')}. 
      Suggest 6 high-quality FREE online courses that teach NEW, complementary skills that are NOT already in the list above. 
      The goal is to expand their skill set with relevant additions from reputable providers like Google, Microsoft, Coursera (free ones), edX (audit ones), or LinkedIn Learning.
      
      For each course, provide:
      1. Title
      2. Provider (e.g., Google, Microsoft)
      3. A realistic URL to the course (or the provider's main course page if specific URL is unknown)
      4. A brief description
      5. The NEW skills this course will add to their profile.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                url: { type: Type.STRING },
                description: { type: Type.STRING },
                skills: { 
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["title", "provider", "url", "description", "skills"]
            }
          }
        }
      });

      const suggestedCourses = JSON.parse(response.text || "[]");
      setCourses(suggestedCourses);
    } catch (err) {
      console.error("Gemini Error:", err);
      setError("AI failed to suggest courses. Showing default recommendations.");
      // Fallback or default courses could be added here
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1115] flex flex-col items-center justify-center p-6">
        <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-6"></div>
        <p className="text-gray-500 font-mono animate-pulse tracking-widest uppercase text-xs">Analyzing your profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1115] p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-emerald-500 hover:text-emerald-400 font-bold mb-6 transition-colors group">
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Builder
            </Link>
            <h1 className="text-5xl font-bold tracking-tight text-white flex items-center gap-4">
              <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500">
                <GraduationCap size={32} />
              </div>
              Elevate Your Career
            </h1>
            <p className="text-gray-500 mt-4 text-lg">Personalized free courses to expand your expertise beyond your current resume.</p>
          </div>
          
          {skills.length > 0 && (
            <div className="bg-[#1a1d23] p-6 rounded-3xl shadow-2xl border border-white/5 flex flex-wrap gap-2 max-w-md">
              <span className="text-[10px] uppercase tracking-widest font-bold text-gray-600 w-full mb-2">Current Skill Set</span>
              {skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-[#0f1115] text-gray-400 text-xs rounded-xl border border-white/5">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {error ? (
          <div className="bg-[#1a1d23] p-16 rounded-[3rem] shadow-2xl border border-white/5 text-center">
            <div className="w-24 h-24 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Sparkles size={48} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Ready to grow?</h3>
            <p className="text-gray-500 mb-10 max-w-md mx-auto text-lg">{error}</p>
            <Link 
              to="/dashboard" 
              className="inline-flex items-center gap-3 bg-emerald-600 text-white px-10 py-5 rounded-2xl hover:bg-emerald-500 transition-all font-bold shadow-xl shadow-emerald-500/20"
            >
              Go to Resume Builder
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course, index) => (
              <div 
                key={index} 
                className="bg-[#1a1d23] rounded-[2.5rem] p-10 shadow-2xl border border-white/5 flex flex-col h-full hover:border-emerald-500/30 transition-all duration-500 group"
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="px-4 py-1.5 bg-[#0f1115] text-emerald-500 text-[10px] uppercase tracking-widest font-bold rounded-full border border-emerald-500/20">
                    {course.provider}
                  </div>
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-600 group-hover:text-emerald-500 transition-colors">
                    <BookOpen size={20} />
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-4 leading-tight group-hover:text-emerald-500 transition-colors">
                  {course.title}
                </h3>
                
                <p className="text-gray-500 text-base leading-relaxed mb-10 flex-1">
                  {course.description}
                </p>
                
                <div className="space-y-8">
                  <div className="flex flex-wrap gap-2">
                    {course.skills.map((skill, i) => (
                      <span key={i} className="text-[10px] font-mono font-bold text-emerald-500 bg-emerald-500/5 px-3 py-1 rounded-lg border border-emerald-500/10">
                        +{skill}
                      </span>
                    ))}
                  </div>
                  
                  <a 
                    href={course.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full py-5 bg-white text-black rounded-2xl hover:bg-gray-100 transition-all font-bold group/btn shadow-xl"
                  >
                    Start Learning
                    <ExternalLink size={18} className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        <footer className="mt-32 pt-12 border-t border-white/5 text-center">
          <p className="text-[10px] text-gray-700 uppercase tracking-[0.4em] font-mono font-bold">
            Curated by AI • Free Educational Resources • {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </div>
  );
};
