import React, { useRef } from 'react';
import { ResumeData } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Download, Printer, Linkedin, Globe } from 'lucide-react';

interface Props {
  data: ResumeData;
}

const GRAY_900 = '#000000';
const GRAY_800 = '#1a1a1a';
const GRAY_700 = '#333333';
const GRAY_600 = '#4d4d4d';
const GRAY_500 = '#666666';
const GRAY_400 = '#808080';
const GRAY_100 = '#f3f4f6';
const GRAY_50 = '#f9fafb';
const WHITE = '#ffffff';
const BLACK = '#000000';

export const ResumePreview: React.FC<Props> = ({ data }) => {
  const resumeRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = React.useState(false);

  const templateId = data.templateId || 'modern';

  const downloadPDF = async () => {
    if (!resumeRef.current) {
      alert('Resume element not found. Please try again.');
      return;
    }
    setDownloading(true);
    
    try {
      // Scroll to top to avoid offset issues with html2canvas
      window.scrollTo(0, 0);
      
      // Wait for any animations or images to settle
      await new Promise(resolve => setTimeout(resolve, 1500));

      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        logging: true, // Enable logging to help diagnose if it fails again
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Find the resume element in the cloned document using the ID we'll add
          const clonedElement = clonedDoc.getElementById('resume-content-to-capture');
          
          if (clonedElement) {
            // CRITICAL: Remove all parent transforms that might be affecting the capture
            let parent = clonedElement.parentElement;
            while (parent && parent !== clonedDoc.body) {
              parent.style.transform = 'none';
              parent.style.scale = '1';
              parent.style.margin = '0';
              parent.style.padding = '0';
              parent = parent.parentElement;
            }

            clonedElement.style.transform = 'none';
            clonedElement.style.margin = '0 auto';
            clonedElement.style.boxShadow = 'none';
            clonedElement.style.display = 'block';
            clonedElement.style.visibility = 'visible';
          }

          // Fix oklch and oklab colors which break html2canvas in Tailwind 4
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            
            // Instead of getComputedStyle which can be slow/unreliable in clone
            // we'll look at the inline styles and also common tailwind classes
            const fixElColor = (element: HTMLElement) => {
              const style = element.style;
              
              const isModernColor = (val: string) => val && (val.includes('oklch') || val.includes('oklab'));
              
              if (isModernColor(style.color)) style.color = '#111827';
              if (isModernColor(style.backgroundColor)) style.backgroundColor = '#ffffff';
              if (isModernColor(style.borderColor)) style.borderColor = '#e5e7eb';
              
              // Also check computed style as a fallback
              try {
                const computed = window.getComputedStyle(element);
                if (isModernColor(computed.color)) element.style.color = '#111827';
                if (isModernColor(computed.backgroundColor)) element.style.backgroundColor = '#ffffff';
                if (isModernColor(computed.borderColor)) element.style.borderColor = '#e5e7eb';
              } catch (e) {
                // Ignore errors in computed style access
              }
            };
            
            fixElColor(el);
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;

      // Add subsequent pages if content overflows
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
      }

      const fileName = (data.personalInfo.fullName || 'Resume').replace(/\s+/g, '_');
      pdf.save(`${fileName}_Resume.pdf`);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      alert('PDF download failed. This usually happens when the browser blocks the capture process. \n\nPLEASE USE THE "PRINT RESUME" BUTTON - it is 100% reliable and produces the best quality PDF!');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const renderModern = () => (
    <div 
      ref={resumeRef} 
      id="resume-content-to-capture"
      className="font-sans leading-relaxed mx-auto print:shadow-none print:p-0"
      style={{ 
        width: '210mm', 
        minHeight: '297mm', 
        color: GRAY_800,
        backgroundColor: WHITE,
        padding: '20mm',
        boxSizing: 'border-box'
      }}
    >
      {/* Header */}
      <header className="pb-8 mb-10 flex justify-between items-start" style={{ borderBottom: `2px solid ${GRAY_900}` }}>
        <div className="flex-1">
          <h1 className="text-5xl font-sans font-bold tracking-tight mb-4" style={{ color: GRAY_900 }}>
            {data.personalInfo.fullName || 'Your Name'}
          </h1>
          <div className="flex flex-wrap gap-6 text-sm font-mono" style={{ color: GRAY_600 }}>
            <span className="flex items-center gap-1">
              {data.personalInfo.email}
            </span>
            <span>|</span>
            <span>{data.personalInfo.phone}</span>
            <span>|</span>
            <span>{data.personalInfo.address}</span>
            {data.personalInfo.linkedin && (
              <>
                <span>|</span>
                <span className="flex items-center gap-1">
                  <Linkedin size={12} /> {data.personalInfo.linkedin}
                </span>
              </>
            )}
          </div>
        </div>
        {data.personalInfo.photoUrl && (
          <div className="ml-8">
            <img 
              src={data.personalInfo.photoUrl} 
              alt="Profile" 
              className="w-32 h-32 rounded-lg object-cover border-2 border-gray-200"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </header>

      {/* Summary */}
      {data.personalInfo.summary && (
        <section className="mb-12">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] font-bold mb-4" style={{ color: GRAY_900 }}>Professional Summary</h2>
          <p className="text-lg leading-relaxed italic serif pl-4" style={{ color: GRAY_700, borderLeft: `2px solid ${GRAY_100}` }}>
            {data.personalInfo.summary}
          </p>
        </section>
      )}

      <div className="grid grid-cols-3 gap-16">
        {/* Main Content */}
        <div className="col-span-2 space-y-12">
          {/* Experience / Projects */}
          <section>
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] font-bold mb-8 pb-2" style={{ color: GRAY_900, borderBottom: `1px solid ${GRAY_100}` }}>
              {data.resumeType === 'internship' ? 'Projects' : 'Experience'}
            </h2>
            <div className="space-y-10">
              {data.experience.map((exp, i) => (
                <div key={i} className="relative">
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="text-xl font-bold" style={{ color: GRAY_900 }}>{exp.position}</h3>
                    <span className="text-sm font-mono font-medium" style={{ color: GRAY_500 }}>{exp.duration}</span>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <div className="font-semibold text-base" style={{ color: GRAY_800 }}>{exp.company}</div>
                    {exp.projectLink && (
                      <div className="flex items-center gap-1 text-xs text-gray-500 font-mono">
                        <Globe size={12} /> {exp.projectLink}
                      </div>
                    )}
                  </div>
                  <div className="pl-4" style={{ borderLeft: `1px solid ${GRAY_50}` }}>
                    <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: GRAY_600 }}>
                      {exp.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section>
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] font-bold mb-8 pb-2" style={{ color: GRAY_900, borderBottom: `1px solid ${GRAY_100}` }}>Education</h2>
            <div className="space-y-8">
              {data.education.map((edu, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="text-lg font-bold" style={{ color: GRAY_900 }}>{edu.degree}</h3>
                    <span className="text-sm font-mono font-medium" style={{ color: GRAY_500 }}>{edu.year}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="text-base font-medium" style={{ color: GRAY_600 }}>{edu.institution}</div>
                    {edu.cgpa && (
                      <div className="text-sm font-mono font-bold px-2 py-0.5 rounded" style={{ backgroundColor: GRAY_50, color: GRAY_900 }}>
                        CGPA: {edu.cgpa}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-12">
          {/* Skills */}
          <section>
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] font-bold mb-8 pb-2" style={{ color: GRAY_900, borderBottom: `1px solid ${GRAY_100}` }}>Skills</h2>
            <div className="flex flex-wrap gap-3">
              {data.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1.5 rounded-md text-sm font-medium tracking-wide" style={{ backgroundColor: GRAY_100, color: GRAY_700 }}>
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Contact Info */}
          <section>
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] font-bold mb-8 pb-2" style={{ color: GRAY_900, borderBottom: `1px solid ${GRAY_100}` }}>Contact</h2>
            <ul className="space-y-5 text-sm" style={{ color: GRAY_600 }}>
              <li className="flex flex-col gap-1">
                <span className="font-bold uppercase text-[10px] tracking-widest" style={{ color: GRAY_900 }}>Email</span>
                <span className="break-all">{data.personalInfo.email}</span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="font-bold uppercase text-[10px] tracking-widest" style={{ color: GRAY_900 }}>Phone</span>
                {data.personalInfo.phone}
              </li>
              <li className="flex flex-col gap-1">
                <span className="font-bold uppercase text-[10px] tracking-widest" style={{ color: GRAY_900 }}>Location</span>
                {data.personalInfo.address}
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );

  const renderMinimal = () => (
    <div 
      ref={resumeRef} 
      id="resume-content-to-capture"
      className="font-sans leading-relaxed mx-auto print:shadow-none print:p-0"
      style={{ 
        width: '210mm', 
        minHeight: '297mm', 
        color: GRAY_800,
        backgroundColor: WHITE,
        padding: '25mm',
        boxSizing: 'border-box'
      }}
    >
      <div className="text-center mb-12 flex flex-col items-center">
        {data.personalInfo.photoUrl && (
          <img 
            src={data.personalInfo.photoUrl} 
            alt="Profile" 
            className="w-24 h-24 rounded-full object-cover mb-6 border border-gray-100 shadow-sm"
            referrerPolicy="no-referrer"
          />
        )}
        <h1 className="text-4xl font-bold mb-2" style={{ color: GRAY_900 }}>{data.personalInfo.fullName}</h1>
        <div className="text-sm text-gray-500 flex justify-center gap-4 flex-wrap">
          <span>{data.personalInfo.email}</span>
          <span>•</span>
          <span>{data.personalInfo.phone}</span>
          <span>•</span>
          <span>{data.personalInfo.address}</span>
          {data.personalInfo.linkedin && (
            <>
              <span>•</span>
              <span className="flex items-center gap-1"><Linkedin size={12} /> {data.personalInfo.linkedin}</span>
            </>
          )}
        </div>
      </div>

      {data.personalInfo.summary && (
        <div className="mb-10">
          <p className="text-center max-w-2xl mx-auto text-gray-600 leading-relaxed">
            {data.personalInfo.summary}
          </p>
        </div>
      )}

      <div className="space-y-10">
        <section>
          <h2 className="text-lg font-bold border-b-2 border-gray-900 mb-4 pb-1 uppercase tracking-wider">
            {data.resumeType === 'internship' ? 'Projects' : 'Experience'}
          </h2>
          <div className="space-y-6">
            {data.experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between font-bold text-gray-900">
                  <span>{exp.position}</span>
                  <span>{exp.duration}</span>
                </div>
                <div className="flex justify-between items-center italic text-gray-700 mb-2">
                  <span>{exp.company}</span>
                  {exp.projectLink && <span className="text-xs font-mono normal-case">{exp.projectLink}</span>}
                </div>
                <p className="text-sm text-gray-600">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold border-b-2 border-gray-900 mb-4 pb-1 uppercase tracking-wider">Education</h2>
          <div className="space-y-4">
            {data.education.map((edu, i) => (
              <div key={i} className="flex justify-between">
                <div>
                  <div className="font-bold text-gray-900">{edu.degree}</div>
                  <div className="text-gray-700">{edu.institution}</div>
                  {edu.cgpa && <div className="text-xs font-mono text-gray-900 mt-1">CGPA: {edu.cgpa}</div>}
                </div>
                <div className="text-gray-600">{edu.year}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold border-b-2 border-gray-900 mb-4 pb-1 uppercase tracking-wider">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill, i) => (
              <span key={i} className="bg-gray-100 px-3 py-1 rounded text-sm text-gray-700">
                {skill}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  const renderProfessional = () => (
    <div 
      ref={resumeRef} 
      id="resume-content-to-capture"
      className="serif leading-relaxed mx-auto print:shadow-none print:p-0"
      style={{ 
        width: '210mm', 
        minHeight: '297mm', 
        color: '#2c3e50',
        backgroundColor: WHITE,
        padding: '20mm',
        boxSizing: 'border-box',
        fontFamily: 'Georgia, serif'
      }}
    >
      <div className="border-b-2 border-gray-300 pb-6 mb-8 flex justify-between items-center">
        <div className="flex-1 text-left">
          <h1 className="text-4xl font-bold uppercase tracking-widest mb-3">{data.personalInfo.fullName}</h1>
          <div className="text-sm space-x-4 flex justify-center flex-wrap">
            <span>{data.personalInfo.address}</span>
            <span>|</span>
            <span>{data.personalInfo.phone}</span>
            <span>|</span>
            <span>{data.personalInfo.email}</span>
            {data.personalInfo.linkedin && (
              <>
                <span>|</span>
                <span className="flex items-center gap-1"><Linkedin size={12} /> {data.personalInfo.linkedin}</span>
              </>
            )}
          </div>
        </div>
        {data.personalInfo.photoUrl && (
          <div className="ml-8">
            <img 
              src={data.personalInfo.photoUrl} 
              alt="Profile" 
              className="w-28 h-28 rounded-lg object-cover border-2 border-gray-200 shadow-sm"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-bold italic border-b border-gray-200 mb-4">Professional Profile</h2>
          <p className="text-gray-700 leading-relaxed">{data.personalInfo.summary}</p>
        </section>

        <section>
          <h2 className="text-xl font-bold italic border-b border-gray-200 mb-4">
            {data.resumeType === 'internship' ? 'Projects' : 'Experience'}
          </h2>
          <div className="space-y-6">
            {data.experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between font-bold">
                  <div className="flex items-center gap-2">
                    <span>{exp.company}</span>
                    {exp.projectLink && <span className="text-xs font-normal text-gray-500 italic">({exp.projectLink})</span>}
                  </div>
                  <span>{exp.duration}</span>
                </div>
                <div className="font-bold italic mb-2">{exp.position}</div>
                <p className="text-gray-700 text-sm whitespace-pre-line">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold italic border-b border-gray-200 mb-4">Education</h2>
          <div className="space-y-4">
            {data.education.map((edu, i) => (
              <div key={i} className="flex justify-between">
                <div>
                  <span className="font-bold">{edu.institution}</span>, {edu.degree}
                  {edu.cgpa && <span className="ml-2 italic text-gray-600">(CGPA: {edu.cgpa})</span>}
                </div>
                <span className="italic">{edu.year}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold italic border-b border-gray-200 mb-4">Skills</h2>
          <p className="text-gray-700">{data.skills.join(', ')}</p>
        </section>
      </div>
    </div>
  );

  const renderCreative = () => (
    <div 
      ref={resumeRef} 
      id="resume-content-to-capture"
      className="font-sans leading-relaxed mx-auto flex"
      style={{ 
        width: '210mm', 
        minHeight: '297mm', 
        backgroundColor: WHITE,
        boxSizing: 'border-box'
      }}
    >
      {/* Sidebar */}
      <div className="w-1/3 p-10 text-white" style={{ backgroundColor: '#1a1a1a' }}>
        {data.personalInfo.photoUrl && (
          <img 
            src={data.personalInfo.photoUrl} 
            alt="Profile" 
            className="w-full aspect-square rounded-lg object-cover mb-8 border-2 border-white/20"
            referrerPolicy="no-referrer"
          />
        )}
        <h1 className="text-3xl font-black uppercase leading-none mb-6">{data.personalInfo.fullName}</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-xs font-black uppercase tracking-widest mb-4 opacity-70">Contact</h2>
            <div className="space-y-3 text-sm">
              <p>{data.personalInfo.email}</p>
              <p>{data.personalInfo.phone}</p>
              <p>{data.personalInfo.address}</p>
            </div>
          </section>
          
          <section>
            <h2 className="text-xs font-black uppercase tracking-widest mb-4 opacity-70">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="px-2 py-1 bg-white/10 rounded text-xs">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-12 space-y-12">
        <section>
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-4 text-gray-900">About Me</h2>
          <p className="text-gray-600 italic">{data.personalInfo.summary}</p>
        </section>

        <section>
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-6 text-gray-900">Experience</h2>
          <div className="space-y-8">
            {data.experience.map((exp, i) => (
              <div key={i} className="relative pl-6 border-l-2 border-gray-200">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-gray-900 border-4 border-white" />
                <h3 className="font-bold text-gray-900">{exp.position}</h3>
                <div className="text-gray-600 text-sm font-bold mb-2">{exp.company} | {exp.duration}</div>
                <p className="text-sm text-gray-500">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-6 text-gray-900">Education</h2>
          <div className="space-y-6">
            {data.education.map((edu, i) => (
              <div key={i}>
                <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                <div className="text-gray-500 text-sm">{edu.institution} | {edu.year}</div>
                {edu.cgpa && <div className="text-xs font-bold text-gray-900 mt-1">CGPA: {edu.cgpa}</div>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  const renderExecutive = () => (
    <div 
      ref={resumeRef} 
      id="resume-content-to-capture"
      className="font-sans leading-relaxed mx-auto"
      style={{ 
        width: '210mm', 
        minHeight: '297mm', 
        backgroundColor: WHITE,
        boxSizing: 'border-box'
      }}
    >
      <header className="bg-black text-white p-12 flex justify-between items-center">
        <div>
          <h1 className="text-5xl font-light tracking-widest uppercase mb-4">{data.personalInfo.fullName}</h1>
          <div className="flex gap-6 text-gray-400 text-sm uppercase tracking-widest">
            <span>{data.personalInfo.phone}</span>
            <span>{data.personalInfo.email}</span>
            <span>{data.personalInfo.address}</span>
          </div>
        </div>
        {data.personalInfo.photoUrl && (
          <img 
            src={data.personalInfo.photoUrl} 
            alt="Profile" 
            className="w-32 h-32 rounded-lg object-cover border-2 border-gray-800"
            referrerPolicy="no-referrer"
          />
        )}
      </header>

      <div className="p-12 grid grid-cols-3 gap-12">
        <div className="col-span-2 space-y-12">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-black border-b-2 border-black pb-2 mb-6">Executive Summary</h2>
            <p className="text-gray-600 leading-relaxed text-lg">{data.personalInfo.summary}</p>
          </section>

          <section>
            <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-black border-b-2 border-black pb-2 mb-6">Professional Experience</h2>
            <div className="space-y-10">
              {data.experience.map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="text-xl font-bold text-gray-800">{exp.position}</h3>
                    <span className="text-sm font-bold text-gray-400">{exp.duration}</span>
                  </div>
                  <div className="text-gray-600 font-bold uppercase tracking-widest text-xs mb-4">{exp.company}</div>
                  <p className="text-gray-500 leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-black border-b-2 border-black pb-2 mb-6">Education</h2>
            <div className="space-y-6">
              {data.education.map((edu, i) => (
                <div key={i}>
                  <div className="font-bold text-gray-800">{edu.degree}</div>
                  <div className="text-gray-500 text-sm">{edu.institution}</div>
                  <div className="text-gray-400 text-xs mt-1">{edu.year} {edu.cgpa && `| CGPA: ${edu.cgpa}`}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-black border-b-2 border-black pb-2 mb-6">Core Competencies</h2>
            <div className="flex flex-col gap-3">
              {data.skills.map((skill, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 bg-black rounded-full" />
                  <span className="text-gray-600 font-medium">{skill}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row justify-end gap-4 no-print">
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 bg-[#1a1d23] border border-white/5 text-white px-8 py-4 rounded-2xl hover:bg-[#252a33] transition-all font-bold shadow-xl"
        >
          <Printer size={20} />
          Print Resume
        </button>
        <button
          onClick={downloadPDF}
          disabled={downloading}
          className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-8 py-4 rounded-2xl hover:bg-emerald-500 transition-all font-bold shadow-xl shadow-emerald-500/20 disabled:opacity-50"
        >
          <Download size={20} />
          {downloading ? 'Preparing PDF...' : 'Download PDF'}
        </button>
      </div>

      <div className="bg-[#1a1d23] shadow-2xl rounded-[2.5rem] overflow-x-auto border border-white/5 p-4 md:p-12 flex justify-center">
        <div className="shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm overflow-hidden scale-[0.35] sm:scale-[0.6] md:scale-[0.85] lg:scale-100 origin-top transition-transform duration-500 min-w-max">
          {templateId === 'modern' && renderModern()}
          {templateId === 'minimal' && renderMinimal()}
          {templateId === 'professional' && renderProfessional()}
          {templateId === 'creative' && renderCreative()}
          {templateId === 'executive' && renderExecutive()}
        </div>
      </div>
    </div>
  );
}
