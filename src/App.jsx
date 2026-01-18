import React, { useState, useMemo, useEffect, useCallback } from 'react';
import html2pdf from 'html2pdf.js';
import { createClient } from '@supabase/supabase-js'; // Supabase qo'shildi
import {
  FileText, Download, Home, Edit3, Briefcase,
  User, GraduationCap, Award, Code,
  Trash2, PlusCircle, Cloud, Check, AlertCircle
} from 'lucide-react';

// Supabase sozlamalari (O'zingizning ma'lumotlaringizni .env ga kiriting)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT_URL.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const [resumeData, setResumeData] = useState({
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      linkedin: '',
      portfolio: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    languages: [],
  });

  // Supabase'ga yuklash funksiyasi
  const uploadToSupabase = async () => {
    setIsUploading(true);
    setUploadStatus(null);

    try {
      const element = document.getElementById('resume-preview');
      if (!element) {
        throw new Error('Resume topilmadi');
      }
      
      // HTML sifatida blob yaratish (print xatosini bartaraf etish uchun)
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>${resumeData.personalInfo.fullName || 'Resume'}</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; }
              @page { margin: 0; }
            </style>
          </head>
          <body>
            ${element.innerHTML}
          </body>
        </html>
      `;
      
      const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
      
      // Fayl nomi
      const fileName = `${resumeData.personalInfo.fullName.replace(/\s+/g, '_') || 'resume'}_${Date.now()}.html`;

      // Supabase Storage'ga yuklash
      const { data, error } = await supabase.storage
        .from('resumes')
        .upload(`public/${fileName}`, htmlBlob, {
          contentType: 'text/html',
          upsert: true
        });

      if (error) throw error;

      // Yuklangan fayl linkini olish
      const { data: publicUrlData } = supabase.storage
        .from('resumes')
        .getPublicUrl(`public/${fileName}`);

      setUploadStatus({
        type: 'success',
        message: '✓ Resume bulutga muvaffaqiyatli saqlandi!',
        link: publicUrlData.publicUrl
      });
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus({
        type: 'error',
        message: error.message || 'Yuklashda xatolik yuz berdi'
      });
    } finally {
      setIsUploading(false);
    }
  };

  /* ================= TEMPLATES ================= */
  const templates = useMemo(() => [
    { 
      id: 1, 
      name: 'Professional', 
      icon: <Briefcase />, 
      color: 'from-blue-600 to-indigo-700',
      headerBg: 'border-l-blue-600',
      accentColor: 'text-blue-600',
      editorBg: 'bg-slate-800',
      buttonGradient: 'from-blue-600 to-indigo-600',
      previewBg: 'from-slate-900 to-slate-800'
    },
    { 
      id: 2, 
      name: 'Creative', 
      icon: <Edit3 />, 
      color: 'from-purple-600 to-pink-600',
      headerBg: 'border-l-purple-600',
      accentColor: 'text-purple-600',
      editorBg: 'bg-purple-900',
      buttonGradient: 'from-purple-600 to-pink-600',
      previewBg: 'from-purple-900 to-pink-900'
    },
    { 
      id: 3, 
      name: 'Developer', 
      icon: <Code />, 
      color: 'from-slate-800 to-slate-900',
      headerBg: 'border-l-slate-600',
      accentColor: 'text-slate-600',
      editorBg: 'bg-slate-900',
      buttonGradient: 'from-slate-700 to-slate-800',
      previewBg: 'from-slate-950 to-slate-900'
    },
    { 
      id: 4, 
      name: 'Academic', 
      icon: <GraduationCap />, 
      color: 'from-emerald-600 to-teal-700',
      headerBg: 'border-l-emerald-600',
      accentColor: 'text-emerald-600',
      editorBg: 'bg-emerald-900',
      buttonGradient: 'from-emerald-600 to-teal-600',
      previewBg: 'from-emerald-900 to-teal-900'
    },
    { 
      id: 5, 
      name: 'Minimal', 
      icon: <Award />, 
      color: 'from-orange-500 to-red-600',
      headerBg: 'border-l-orange-500',
      accentColor: 'text-orange-500',
      editorBg: 'bg-orange-900',
      buttonGradient: 'from-orange-500 to-red-600',
      previewBg: 'from-orange-900 to-red-900'
    },
  ], []);

  /* ================= HANDLERS ================= */
  const handleInputChange = (section, field, value, index = null) => {
    setResumeData(prev => {
      const updated = { ...prev };

      if (index !== null) {
        updated[section] = prev[section].map((item, i) =>
          i === index ? { ...item, [field]: value } : item
        );
      } else if (section === 'personalInfo') {
        updated.personalInfo = { ...prev.personalInfo, [field]: value };
      } else {
        updated[section] = value;
      }

      return updated;
    });
  };

  const addItem = (section, template) => {
    setResumeData(prev => ({
      ...prev,
      [section]: [...prev[section], template],
    }));
  };

  const removeItem = (section, index) => {
    setResumeData(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  /* ================= PDF ================= */
  const downloadPDF = () => {
    try {
      const element = document.getElementById('resume-preview');
      if (!element) {
        alert('Resume topilmadi');
        return;
      }
      
      // Print dialogi orqali PDF sifatida saqlash
      const printWindow = window.open('', '', 'width=1000,height=700');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>${resumeData.personalInfo.fullName || 'Resume'}</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; }
              @page { margin: 0; }
              @media print { body { margin: 0; } }
            </style>
          </head>
          <body>
            ${element.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      
      // Ozroq vaqt keyin print dialogi ochiladi
      setTimeout(() => {
        printWindow.print();
        setTimeout(() => printWindow.close(), 100);
      }, 250);
      
    } catch (error) {
      console.error('Download error:', error);
      alert('Xatolik: ' + error.message);
    }
  };

  /* ================= RESUME PREVIEW ================= */
  const ResumePreview = ({ template }) => {
    const t = template || templates[0];
    const getAccentColor = (accentStr) => {
      const colorMap = {
        'text-blue-600': 'text-blue-600',
        'text-purple-600': 'text-purple-600',
        'text-slate-600': 'text-slate-600',
        'text-emerald-600': 'text-emerald-600',
        'text-orange-500': 'text-orange-500',
      };
      return colorMap[accentStr] || 'text-blue-600';
    };

    const getBorderColor = (borderStr) => {
      const colorMap = {
        'border-l-blue-600': 'border-l-blue-600',
        'border-l-purple-600': 'border-l-purple-600',
        'border-l-slate-600': 'border-l-slate-600',
        'border-l-emerald-600': 'border-l-emerald-600',
        'border-l-orange-500': 'border-l-orange-500',
      };
      return colorMap[borderStr] || 'border-l-blue-600';
    };

    return (
    <div
      id="resume-preview"
      className="w-full bg-white p-12 text-slate-900 min-h-[297mm]"
    >
      <header className={`border-l-4 ${getBorderColor(t.headerBg)} pl-6 mb-8 pb-6`}>
        <h1 className="text-5xl font-black text-slate-900 mb-2 tracking-tight">
          {resumeData.personalInfo.fullName || 'ISMINGIZ FAMILIYANGIZ'}
        </h1>
        <div className="flex gap-4 text-slate-600 text-sm font-medium flex-wrap">
          {resumeData.personalInfo.email && <span className="flex items-center gap-1">📧 {resumeData.personalInfo.email}</span>}
          {resumeData.personalInfo.phone && <span className="flex items-center gap-1">📱 {resumeData.personalInfo.phone}</span>}
        </div>
      </header>

      {resumeData.summary && (
        <section className="mb-6">
          <h2 className={`text-lg font-bold ${getAccentColor(t.accentColor)} mb-3 uppercase tracking-widest border-b-2 border-slate-300 pb-1`}>Professional Xulosa</h2>
          <p className="text-slate-700 leading-relaxed">{resumeData.summary}</p>
        </section>
      )}

      {resumeData.experience.length > 0 && (
        <section className="mb-6">
          <h2 className={`text-lg font-bold ${getAccentColor(t.accentColor)} mb-3 uppercase tracking-widest border-b-2 border-slate-300 pb-1`}>Ish Tajribasi</h2>
          {resumeData.experience.map((exp, i) => (
            <div key={i} className="mb-4">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-slate-800 text-base">{exp.position || 'Lavozim'}</h3>
                {exp.year && <span className="text-slate-500 text-sm font-semibold">{exp.year}</span>}
              </div>
              {exp.company && <p className={`${getAccentColor(t.accentColor)} font-semibold text-sm mb-1`}>{exp.company}</p>}
              {exp.description && <p className="text-slate-700 text-sm leading-relaxed">{exp.description}</p>}
            </div>
          ))}
        </section>
      )}

      {resumeData.education.length > 0 && (
        <section className="mb-6">
          <h2 className={`text-lg font-bold ${getAccentColor(t.accentColor)} mb-3 uppercase tracking-widest border-b-2 border-slate-300 pb-1`}>Ta'lim</h2>
          {resumeData.education.map((edu, i) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-800">{edu.degree || 'Degree'}</h3>
                {edu.year && <span className="text-slate-500 text-sm">{edu.year}</span>}
              </div>
              {edu.institution && <p className={`${getAccentColor(t.accentColor)} font-semibold text-sm`}>{edu.institution}</p>}
            </div>
          ))}
        </section>
      )}

      {resumeData.skills.length > 0 && (
        <section>
          <h2 className={`text-lg font-bold ${getAccentColor(t.accentColor)} mb-3 uppercase tracking-widest border-b-2 border-slate-300 pb-1`}>Ko'nikmalar</h2>
          <div className="flex flex-wrap gap-2">
            {resumeData.skills.map((s, i) => (
              <span key={i} className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 px-3 py-1 rounded-full text-slate-700 font-medium text-sm">
                {s.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
    );
  };

  /* ================= PAGES ================= */
  const HomePage = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-20">
        <div className="text-center mb-20 max-w-3xl">
          <h1 className="text-6xl md:text-7xl font-black mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
            Cloud Resume Builder
          </h1>
          <p className="text-lg md:text-xl text-slate-300 mb-8">
            Zamonaviy va professional rezyume yarating bir necha daqiqa ichida. 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400"> Tasdiqlangan shablonlar </span>
            bilan boshlang.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 w-full max-w-7xl">
          {templates.map(t => (
            <div
              key={t.id}
              onClick={() => {
                setSelectedTemplate(t);
                setCurrentPage('edit');
              }}
              className="group relative cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${t.color} rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500`}></div>
              <div className="relative bg-slate-800 border border-slate-700 rounded-2xl p-8 h-full flex flex-col items-center justify-center hover:border-slate-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl">
                <div className={`w-20 h-20 mx-auto mb-6 bg-gradient-to-br ${t.color} text-white flex items-center justify-center rounded-2xl shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                  <div className="text-2xl">{t.icon}</div>
                </div>
                <h3 className="font-bold text-lg text-white text-center mb-2">{t.name}</h3>
                <p className="text-xs text-slate-400 text-center uppercase tracking-widest">Tanlash uchun bosing</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const PersonalInfoInput = React.memo(({ label, type, value, onChange }) => (
    <input 
      type={type}
      placeholder={label}
      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:border-current focus:ring-2 focus:ring-current/20 outline-none transition"
      value={value || ''}
      onChange={onChange}
    />
  ));

  const TextAreaInput = React.memo(({ placeholder, value, onChange }) => (
    <textarea
      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 t3ext-white placeholder-slate-400 focus:border-current focus:ring-2 focus:ring-current/20 outline-none transition resize-none h-24"
      placeholder={placeholder}
      value={value || ''}
      onChange={onChange}
    />
  ));

  const EditPageContent = React.memo(function EditPageContentComponent({ template, resumeData, onInputChange, onAddItem, onRemoveItem, onPreview, onHome }) {
    // Memoize callbacks for inline handlers
    const handlePersonalInfoChange = useCallback((field, value) => {
      onInputChange('personalInfo', field, value);
    }, [onInputChange]);

    const handleSummaryChange = useCallback((value) => {
      onInputChange('summary', null, value);
    }, [onInputChange]);

    const handleExperienceChange = useCallback((index, field, value) => {
      onInputChange('experience', field, value, index);
    }, [onInputChange]);

    const handleSkillChange = useCallback((index, value) => {
      onInputChange('skills', 'name', value, index);
    }, [onInputChange]);

    const handleAddExperience = useCallback(() => {
      onAddItem('experience', { company: '', position: '', year: '', description: '' });
    }, [onAddItem]);

    const handleAddSkill = useCallback(() => {
      onAddItem('skills', { name: '' });
    }, [onAddItem]);

    const handleRemoveExperience = useCallback((index) => {
      onRemoveItem('experience', index);
    }, [onRemoveItem]);

    const handleRemoveSkill = useCallback((index) => {
      onRemoveItem('skills', index);
    }, [onRemoveItem]);

    return (
    <div className="flex min-h-screen" style={{ backgroundColor: template.editorBg }}>
      <div className={`w-1/2 ${template.editorBg} overflow-y-auto border-r border-slate-700`}>
        <div className={`sticky top-0 ${template.editorBg}/95 backdrop-blur z-20 p-6 border-b border-slate-700 flex items-center justify-between`}>
          <button 
            onClick={onHome}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors font-medium"
          >
            <Home size={20} /> Orqaga
          </button>
          <button 
            onClick={onPreview}
            className={`bg-gradient-to-r ${template.buttonGradient} text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:shadow-lg transition-all`}
          >
            <FileText size={18} /> Ko'rish
          </button>
        </div>

        <div className="p-6 space-y-6">
          <section className="space-y-4">
            <h3 className={`font-bold flex items-center gap-2 text-white text-lg ${template.accentColor}`}><User size={20}/> Shaxsiy ma'lumotlar</h3>
            <div className="space-y-3">
              <PersonalInfoInput 
                label="To'liq ism va familiya" 
                type="text"
                value={resumeData.personalInfo.fullName}
                onChange={e => handlePersonalInfoChange('fullName', e.target.value)}
              />
              <PersonalInfoInput 
                label="Email" 
                type="email"
                value={resumeData.personalInfo.email}
                onChange={e => handlePersonalInfoChange('email', e.target.value)}
              />
              <PersonalInfoInput 
                label="Telefon raqam" 
                type="tel"
                value={resumeData.personalInfo.phone}
                onChange={e => handlePersonalInfoChange('phone', e.target.value)}
              />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className={`font-bold text-white text-lg ${template.accentColor}`}>Professional Xulosa</h3>
            <TextAreaInput
              placeholder="O'zingiz haqida qisqacha ma'lumot yozing..."
              value={resumeData.summary}
              onChange={e => handleSummaryChange(e.target.value)}
            />
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className={`font-bold flex items-center gap-2 text-white text-lg ${template.accentColor}`}><Briefcase size={20}/> Ish Tajribasi</h3>
              <button 
                onClick={handleAddExperience}
                className={`${template.accentColor} hover:opacity-80 transition`}
              >
                <PlusCircle size={20}/>
              </button>
            </div>

            {resumeData.experience.map((exp, i) => (
              <div key={`exp-${i}`} className="bg-slate-700/50 border border-slate-600 p-4 rounded-lg space-y-3 hover:border-slate-500 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1 space-y-3">
                    <input 
                      placeholder="Kompaniya nomi" 
                      className="w-full bg-slate-600 border border-slate-500 rounded px-3 py-2 text-white placeholder-slate-400 text-sm focus:border-current outline-none transition"
                      value={exp.company || ''}
                      onChange={e => handleExperienceChange(i, 'company', e.target.value)} 
                    />
                    <input 
                      placeholder="Lavozim" 
                      className="w-full bg-slate-600 border border-slate-500 rounded px-3 py-2 text-white placeholder-slate-400 text-sm focus:border-current outline-none transition"
                      value={exp.position || ''}
                      onChange={e => handleExperienceChange(i, 'position', e.target.value)} 
                    />
                    <input 
                      placeholder="Yillar (masalan: 2020-2023)" 
                      className="w-full bg-slate-600 border border-slate-500 rounded px-3 py-2 text-white placeholder-slate-400 text-sm focus:border-current outline-none transition"
                      value={exp.year || ''}
                      onChange={e => handleExperienceChange(i, 'year', e.target.value)} 
                    />
                    <textarea 
                      placeholder="Ish tavsifi (majburiy emas)" 
                      className="w-full bg-slate-600 border border-slate-500 rounded px-3 py-2 text-white placeholder-slate-400 text-sm focus:border-current outline-none transition resize-none h-16"
                      value={exp.description || ''}
                      onChange={e => handleExperienceChange(i, 'description', e.target.value)} 
                    />
                  </div>
                  <button 
                    onClick={() => handleRemoveExperience(i)} 
                    className="ml-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded transition"
                  >
                    <Trash2 size={18}/>
                  </button>
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className={`font-bold flex items-center gap-2 text-white text-lg ${template.accentColor}`}><Award size={20}/> Ko'nikmalar</h3>
              <button 
                onClick={handleAddSkill}
                className={`${template.accentColor} hover:opacity-80 transition`}
              >
                <PlusCircle size={20}/>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {resumeData.skills.map((skill, i) => (
                <div key={`skill-${i}`} className="flex items-center gap-2 bg-slate-700 border border-slate-600 rounded-full px-3 py-2 hover:border-slate-500 transition">
                  <input 
                    placeholder="Ko'nikma" 
                    className="bg-transparent text-sm text-white placeholder-slate-400 outline-none w-24"
                    value={skill.name || ''}
                    onChange={e => handleSkillChange(i, e.target.value)} 
                  />
                  <button 
                    onClick={() => handleRemoveSkill(i)} 
                    className="text-slate-400 hover:text-red-400 transition"
                  >
                    <Trash2 size={14}/>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className={`w-1/2 bg-gradient-to-br ${template.previewBg} p-8 overflow-y-auto flex items-center justify-center`}>
        <div className="w-full max-w-[210mm] bg-white rounded-lg shadow-2xl overflow-hidden">
          <ResumePreview template={template} />
        </div>
      </div>
    </div>
    );
  });

  // Memoized callbacks
  const memoizedHandleInputChange = useCallback(handleInputChange, []);
  const memoizedAddItem = useCallback(addItem, []);
  const memoizedRemoveItem = useCallback(removeItem, []);
  const memoizedSetPreview = useCallback(() => setCurrentPage('preview'), []);
  const memoizedSetHome = useCallback(() => setCurrentPage('home'), []);

  const EditPage = () => {
    const template = selectedTemplate || templates[0];
    return (
      <EditPageContent 
        template={template}
        resumeData={resumeData}
        onInputChange={memoizedHandleInputChange}
        onAddItem={memoizedAddItem}
        onRemoveItem={memoizedRemoveItem}
        onPreview={memoizedSetPreview}
        onHome={memoizedSetHome}
      />
    );
  };

  return (
    <div className="bg-slate-900">
      {currentPage === 'home' && <HomePage />}
      {currentPage === 'edit' && <EditPage />}
      {currentPage === 'preview' && (
        <div className={`min-h-screen bg-gradient-to-br ${selectedTemplate?.previewBg || 'from-slate-900 to-slate-800'} p-6 md:p-10`}>
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <button 
                onClick={() => setCurrentPage('edit')} 
                className="text-slate-300 hover:text-white flex items-center gap-2 transition-colors font-medium"
              >
                <Edit3 size={20}/> Tahrirlashga qaytish
              </button>
              <div className="flex gap-3">
                <button 
                  onClick={downloadPDF} 
                  className={`bg-gradient-to-r ${selectedTemplate?.buttonGradient || 'from-emerald-500 to-teal-500'} text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:shadow-lg transition-all font-bold`}
                >
                  <Download size={20} /> PDF YUKLASH
                </button>
                <button 
                  onClick={uploadToSupabase}
                  disabled={isUploading}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:shadow-lg transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Yuklanmoqda...
                    </>
                  ) : (
                    <>
                      <Cloud size={20} /> BULUTGA SAQLASH
                    </>
                  )}
                </button>
              </div>
            </div>

            {uploadStatus && (
              <div className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
                uploadStatus.type === 'success' 
                  ? 'bg-green-500/20 border border-green-500/50 text-green-200' 
                  : 'bg-red-500/20 border border-red-500/50 text-red-200'
              }`}>
                {uploadStatus.type === 'success' ? <Check size={24} /> : <AlertCircle size={24} />}
                <div className="flex-1">
                  <p className="font-medium">{uploadStatus.message}</p>
                  {uploadStatus.link && (
                    <a 
                      href={uploadStatus.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-300 hover:text-blue-100 underline mt-2 block"
                    >
                      Faylni ko'rish (Supabase) →
                    </a>
                  )}
                </div>
                <button 
                  onClick={() => setUploadStatus(null)}
                  className="text-current hover:opacity-70"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="bg-white shadow-2xl rounded-lg overflow-hidden">
              <ResumePreview template={selectedTemplate || templates[0]} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;