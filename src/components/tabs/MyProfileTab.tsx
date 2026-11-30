import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  CheckCircle2,
  Clock,
  Heart,
  Bookmark,
  Sparkles,
  BookOpen,
  Headphones,
  Settings,
  Shield,
  GraduationCap,
  Users,
  HardDrive,
  Trash2,
  ChevronRight,
  LogOut,
  RefreshCw,
  Volume2,
  Play,
  Square,
  Mic,
  Check,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon, PichwaiBorderDivider } from '../common/DevotionalMotif';
import { CURATED_VOICE_PROFILES } from '../../data/ttsVoiceData';
import { ttsService } from '../../utils/ttsService';

export const MyProfileTab: React.FC = () => {
  const {
    activeStudent,
    progress,
    lessons,
    stories,
    favourites,
    bookmarks,
    setActiveLesson,
    setActiveStory,
    setActiveTab,
    downloads,
    deleteDownload,
    isAdminAuthenticated,
    setIsAdminLoginModalOpen,
    setIsAdminPortalOpen,
    logoutAdmin,
    setVoicePersona,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'progress' | 'saved' | 'settings'>('progress');
  const [preferredVoice, setPreferredVoice] = useState<string>(() => {
    return localStorage.getItem('balbodhini_student_preferred_voice') || 'meera';
  });
  const [isVoiceSaved, setIsVoiceSaved] = useState(false);
  const [previewingVoiceId, setPreviewingVoiceId] = useState<string | null>(null);

  const handlePlayVoicePreview = (voiceId: string) => {
    if (previewingVoiceId === voiceId) {
      ttsService.stop();
      setPreviewingVoiceId(null);
      return;
    }
    setPreviewingVoiceId(voiceId);
    const voiceObj = CURATED_VOICE_PROFILES.find((v) => v.id === voiceId);
    const samplePhrase = voiceObj?.samplePhraseDevanagari || 'श्री कृष्णः शरणं मम। बाल प्रबोधिनी पाठशाला में आपका स्वागत है।';
    ttsService.previewVoice(voiceId as any, samplePhrase, 1.0, voiceObj?.recommendedMode || 'learning', () => {
      setPreviewingVoiceId(null);
    });
  };

  const handleSaveDefaultVoice = () => {
    localStorage.setItem('balbodhini_student_preferred_voice', preferredVoice);
    setVoicePersona(preferredVoice);
    setIsVoiceSaved(true);
    setTimeout(() => setIsVoiceSaved(false), 3000);
  };

  // Fav lessons
  const favLessons = lessons.filter((l) => favourites.includes(l.id));
  // Bookmarked stories
  const bkmkStories = stories.filter((s) => bookmarks.includes(s.id));

  // Completed lessons
  const completedLessons = lessons.filter(
    (l) => progress[l.id]?.status === 'completed'
  );

  // Offline storage calculation
  const totalOfflineSizeMB = downloads.reduce((acc, d) => acc + d.fileSizeBytes, 0) / (1024 * 1024);

  return (
    <div className="space-y-5 pb-28 animate-in fade-in duration-150">
      {/* 1. Open Public Self-Study Summary Card (No Login Required) */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white text-[#0F3460] border border-[#D4AF37]/25 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 opacity-10 bg-[#1A535C] rounded-bl-full pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-[#0F3460] text-[#F2994A] flex items-center justify-center border-2 border-[#D4AF37] shadow-md shrink-0">
              <TilakIcon size={28} />
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h2 className="text-xl font-bold font-devanagari text-[#0F3460]">
                  मेरा स्वाध्याय (My Learning)
                </h2>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold">
                  निःशुल्क व सार्वजनिक
                </span>
              </div>
              <p className="text-xs text-[#1A535C] mt-0.5 font-medium font-devanagari">
                बिना किसी लॉगिन के सभी पाठ, श्लोक, कीर्तन और कथाएँ सुनें व सीखें
              </p>
              <div className="flex items-center space-x-2 text-[11px] text-[#2D3436]/70 mt-1 font-medium">
                <span className="flex items-center space-x-1">
                  <Sparkles size={12} className="text-[#F2994A]" />
                  <span>आपकी प्रगति इसी डिवाइस पर सुरक्षित रहती है</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Milestone Stats */}
        <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-[#D4AF37]/20 text-center relative z-10">
          <div className="bg-[#FDFBF7] rounded-[20px] p-3 border border-[#D4AF37]/20">
            <span className="text-[10px] text-[#1A535C] block font-devanagari font-bold">पूर्ण पाठ</span>
            <span className="text-base sm:text-lg font-bold text-[#F2994A] font-mono">
              {completedLessons.length}
            </span>
          </div>
          <div className="bg-[#FDFBF7] rounded-[20px] p-3 border border-[#D4AF37]/20">
            <span className="text-[10px] text-[#1A535C] block font-devanagari font-bold">श्रवण समय</span>
            <span className="text-base sm:text-lg font-bold text-[#0F3460] font-mono">
              {activeStudent.totalListeningMinutes} मि.
            </span>
          </div>
          <div className="bg-[#FDFBF7] rounded-[20px] p-3 border border-[#D4AF37]/20">
            <span className="text-[10px] text-[#1A535C] block font-devanagari font-bold">पसंदीदा</span>
            <span className="text-base sm:text-lg font-bold text-[#F78FB3] font-mono">
              {favourites.length + bookmarks.length}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sub Navigation Pills */}
      <div className="flex items-center space-x-1.5 p-1.5 bg-white rounded-full border border-[#D4AF37]/25 shadow-xs overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveSubTab('progress')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition cursor-pointer font-devanagari whitespace-nowrap ${
            activeSubTab === 'progress'
              ? 'bg-[#0F3460] text-[#FDFBF7] shadow-xs'
              : 'text-[#0F3460]/70 hover:text-[#0F3460]'
          }`}
        >
          प्रगति विवरण
        </button>
        <button
          onClick={() => setActiveSubTab('saved')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition cursor-pointer font-devanagari whitespace-nowrap ${
            activeSubTab === 'saved'
              ? 'bg-[#0F3460] text-[#FDFBF7] shadow-xs'
              : 'text-[#0F3460]/70 hover:text-[#0F3460]'
          }`}
        >
          पसंदीदा ({favourites.length + bookmarks.length})
        </button>
        <button
          onClick={() => setActiveSubTab('settings')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition cursor-pointer font-devanagari whitespace-nowrap ${
            activeSubTab === 'settings'
              ? 'bg-[#0F3460] text-[#FDFBF7] shadow-xs'
              : 'text-[#0F3460]/70 hover:text-[#0F3460]'
          }`}
        >
          सेटिंग्स
        </button>
      </div>

      {/* Sub Tab 1: Progress */}
      {activeSubTab === 'progress' && (
        <div className="space-y-4">
          <div className="p-5 rounded-[28px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-3.5">
            <h3 className="font-bold text-sm text-[#0F3460] font-devanagari flex items-center space-x-2">
              <CheckCircle2 size={16} className="text-[#1A535C]" />
              <span>कण्ठस्थ / पूर्ण किए गए पाठ ({completedLessons.length})</span>
            </h3>

            {completedLessons.length === 0 ? (
              <p className="text-xs text-[#2D3436]/60 py-4 text-center font-medium">
                अभी कोई पाठ पूर्ण नहीं हुआ है। "सीखें" टैब में पाठ पढ़कर "पाठ पूर्ण" चिह्नित करें।
              </p>
            ) : (
              <div className="space-y-2">
                {completedLessons.map((l) => (
                  <div
                    key={l.id}
                    onClick={() => {
                      setActiveLesson(l);
                      setActiveTab('learn');
                    }}
                    className="p-3.5 rounded-[20px] bg-[#1A535C]/5 border border-[#1A535C]/20 flex items-center justify-between hover:bg-[#1A535C]/10 cursor-pointer transition"
                  >
                    <div className="flex items-center space-x-3 min-w-0 pr-2">
                      <CheckCircle2 size={16} className="text-[#1A535C] shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-[#0F3460] font-devanagari truncate">
                          {l.titleDevanagari}
                        </h4>
                        <span className="text-[10px] text-[#2D3436]/60 font-medium">{l.category}</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-[#0F3460]/40" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub Tab 2: Saved / Favourites & Bookmarks */}
      {activeSubTab === 'saved' && (
        <div className="space-y-4">
          {/* Fav Lessons */}
          <div className="p-5 rounded-[28px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-3.5">
            <h3 className="font-bold text-sm text-[#F78FB3] font-devanagari flex items-center space-x-2">
              <Heart size={16} className="fill-current text-[#F78FB3]" />
              <span className="text-[#0F3460]">पसंदीदा पाठ व स्तोत्र ({favLessons.length})</span>
            </h3>

            {favLessons.length === 0 ? (
              <p className="text-xs text-[#2D3436]/60 py-3 text-center font-medium">
                कोई पसंदीदा पाठ नहीं है। पाठ सुनते समय दिल (❤️) आइकन दबाएं।
              </p>
            ) : (
              <div className="space-y-2">
                {favLessons.map((l) => (
                  <div
                    key={l.id}
                    onClick={() => {
                      setActiveLesson(l);
                      setActiveTab('learn');
                    }}
                    className="p-3.5 rounded-[20px] bg-[#FDFBF7] border border-[#D4AF37]/20 flex items-center justify-between hover:bg-[#FAF7F2] cursor-pointer transition"
                  >
                    <span className="text-xs sm:text-sm font-bold text-[#0F3460] font-devanagari truncate">
                      {l.titleDevanagari}
                    </span>
                    <ChevronRight size={16} className="text-[#0F3460]/40" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bookmarked Kathas */}
          <div className="p-5 rounded-[28px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-3.5">
            <h3 className="font-bold text-sm text-[#F2994A] font-devanagari flex items-center space-x-2">
              <Bookmark size={16} className="fill-current text-[#F2994A]" />
              <span className="text-[#0F3460]">सहेजी गई कथाएँ ({bkmkStories.length})</span>
            </h3>

            {bkmkStories.length === 0 ? (
              <p className="text-xs text-[#2D3436]/60 py-3 text-center font-medium">
                कोई कथा बुकमार्क नहीं है। कथा पढ़ते समय बुकमार्क आइकन दबाएं।
              </p>
            ) : (
              <div className="space-y-2">
                {bkmkStories.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setActiveStory(s);
                      setActiveTab('katha');
                    }}
                    className="p-3.5 rounded-[20px] bg-[#FDFBF7] border border-[#D4AF37]/20 flex items-center justify-between hover:bg-[#FAF7F2] cursor-pointer transition"
                  >
                    <span className="text-xs sm:text-sm font-bold text-[#0F3460] font-devanagari truncate">
                      {s.titleDevanagari}
                    </span>
                    <ChevronRight size={16} className="text-[#0F3460]/40" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub Tab 3: Settings & Single Admin Portal Access */}
      {activeSubTab === 'settings' && (
        <div className="space-y-4">
          {/* Section 16: Student Preferred Voice (मेरी पसंदीदा आवाज़) */}
          <div className="p-5 rounded-[28px] bg-white border border-[#D4AF37]/30 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#0B6E64]">
                <Mic size={18} />
                <h3 className="font-bold text-sm text-[#0F3460] font-devanagari">
                  मेरी पसंदीदा आवाज़ (My Preferred Voice)
                </h3>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#0B6E64]/10 text-[#0B6E64] font-bold">
                भारतीय AI स्वर
              </span>
            </div>

            <p className="text-xs text-[#2D3436]/75 font-devanagari">
              जब आप पाठ अथवा कथा सुनते हैं, तो आपकी चुनी हुई यह आवाज़ स्वतः प्राथमिकता पाएगी।
            </p>

            <div className="space-y-3">
              {/* Female Voices */}
              <div>
                <span className="text-[11px] font-bold text-[#8A6707] font-devanagari block mb-1.5 uppercase tracking-wide">
                  महिला स्वर (Female Voices)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CURATED_VOICE_PROFILES.filter((v) => v.gender === 'female').map((v) => {
                    const isSelected = preferredVoice === v.id;
                    const isPreviewing = previewingVoiceId === v.id;
                    return (
                      <div
                        key={v.id}
                        onClick={() => setPreferredVoice(v.id)}
                        className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#0B6E64]/10 border-[#0B6E64] ring-1 ring-[#0B6E64]'
                            : 'bg-[#FAF7F2] border-[#C59B27]/20 hover:border-[#0B6E64]/50'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-[#0B6E64] bg-[#0B6E64] text-white'
                                : 'border-gray-400 bg-white'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-xs text-[#102A43] font-devanagari block truncate">
                              {v.nameDevanagari} ({v.character})
                            </span>
                            <span className="text-[10px] text-gray-500 block truncate">
                              {v.bestSuitedFor}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayVoicePreview(v.id);
                          }}
                          className={`p-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                            isPreviewing
                              ? 'bg-red-500 text-white'
                              : 'bg-[#0B6E64] text-white hover:bg-[#0B6E64]/90'
                          }`}
                          title="आवाज़ सुनें"
                        >
                          {isPreviewing ? <Square size={12} /> : <Play size={12} className="ml-0.5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Male Voices */}
              <div>
                <span className="text-[11px] font-bold text-[#8A6707] font-devanagari block mb-1.5 uppercase tracking-wide">
                  पुरुष स्वर (Male Voices)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CURATED_VOICE_PROFILES.filter((v) => v.gender === 'male').map((v) => {
                    const isSelected = preferredVoice === v.id;
                    const isPreviewing = previewingVoiceId === v.id;
                    return (
                      <div
                        key={v.id}
                        onClick={() => setPreferredVoice(v.id)}
                        className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#0B6E64]/10 border-[#0B6E64] ring-1 ring-[#0B6E64]'
                            : 'bg-[#FAF7F2] border-[#C59B27]/20 hover:border-[#0B6E64]/50'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-[#0B6E64] bg-[#0B6E64] text-white'
                                : 'border-gray-400 bg-white'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-xs text-[#102A43] font-devanagari block truncate">
                              {v.nameDevanagari} ({v.character})
                            </span>
                            <span className="text-[10px] text-gray-500 block truncate">
                              {v.bestSuitedFor}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayVoicePreview(v.id);
                          }}
                          className={`p-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                            isPreviewing
                              ? 'bg-red-500 text-white'
                              : 'bg-[#0B6E64] text-white hover:bg-[#0B6E64]/90'
                          }`}
                          title="आवाज़ सुनें"
                        >
                          {isPreviewing ? <Square size={12} /> : <Play size={12} className="ml-0.5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Set Default Button */}
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-emerald-700 font-bold font-devanagari">
                {isVoiceSaved && '✓ यह आवाज़ आपकी डिफ़ॉल्ट आवाज़ बना दी गई है!'}
              </span>
              <button
                type="button"
                onClick={handleSaveDefaultVoice}
                className="px-4 py-2 rounded-xl bg-[#0B6E64] hover:bg-[#08524B] text-white text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer font-devanagari shadow-xs"
              >
                <Check size={14} />
                <span>इस आवाज़ को मेरी डिफ़ॉल्ट आवाज़ बनाएं</span>
              </button>
            </div>
          </div>

          {/* Offline Cache Storage */}
          <div className="p-5 rounded-[28px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-3.5">
            <h3 className="font-bold text-xs sm:text-sm text-[#0F3460] font-devanagari flex items-center space-x-2">
              <HardDrive size={16} className="text-[#1A535C]" />
              <span>ऑफ़लाइन स्टोरेज डेटा (Offline Cache)</span>
            </h3>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#2D3436]/70">कुल डाउनलोड किए गए पाठ:</span>
              <strong className="text-[#0F3460] font-mono">{downloads.length} पाठ ({totalOfflineSizeMB.toFixed(1)} MB)</strong>
            </div>

            {downloads.length > 0 && (
              <button
                onClick={() => {
                  downloads.forEach((d) => deleteDownload(d.id));
                }}
                className="w-full py-2.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>सभी ऑफ़लाइन डाउनलोड मिटाएं</span>
              </button>
            )}
          </div>

          {/* Single Admin Syllabus Management Access */}
          <div className="p-5 rounded-[28px] bg-white border border-[#D4AF37]/40 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#8A6707]">
                <Shield size={18} />
                <h3 className="font-bold text-xs sm:text-sm text-[#0F3460] font-devanagari">
                  एडमिन पाठ्यक्रम प्रबंधन (Admin Syllabus Portal)
                </h3>
              </div>
              {isAdminAuthenticated && (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  एडमिन सक्रिय
                </span>
              )}
            </div>

            <p className="text-xs text-[#2D3436]/75 font-devanagari leading-relaxed">
              सभी पाठ व कथाएँ सार्वजनिक रूप से सबके लिए उपलब्ध हैं। नया पाठ्यक्रम, श्लोक, कथा या कस्टम ऑडियो जोड़ने के लिए एडमिन लॉगिन करें।
            </p>

            {isAdminAuthenticated ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAdminPortalOpen(true)}
                  className="flex-1 py-2.5 px-4 rounded-2xl bg-[#0F3460] hover:bg-[#1A535C] text-white text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer shadow-xs"
                >
                  <Shield size={15} className="text-[#F2994A]" />
                  <span className="font-devanagari">एडमिन पोर्टल खोलें (Open Admin Portal)</span>
                </button>
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="py-2.5 px-4 rounded-2xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
                >
                  <LogOut size={14} />
                  <span className="font-devanagari">एडमिन लॉगआउट</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAdminLoginModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-2xl bg-[#FDFBF7] hover:bg-[#FAF7F2] border-2 border-[#D4AF37]/50 text-[#0F3460] text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer shadow-2xs"
              >
                <Shield size={15} className="text-[#8A6707]" />
                <span className="font-devanagari">एडमिन लॉगिन (Admin Login for Adding Data)</span>
              </button>
            )}
          </div>

          {/* Privacy & Safety Note */}
          <div className="p-5 rounded-[28px] bg-[#FDFBF7] border border-[#D4AF37]/25 text-center space-y-1.5">
            <p className="text-xs font-bold text-[#0F3460] font-devanagari">
              पूर्णतः सार्वजनिक, सुरक्षित एवं गोपनीय (Open Access & Privacy Standard)
            </p>
            <p className="text-[11px] text-[#2D3436]/70 leading-relaxed font-medium">
              यह ऐप्लिकेशन बिना किसी लॉगिन, विज्ञापन या ट्रैकिंग के सबके लिए खुला है। आपकी अध्ययन प्रगति केवल आपके अपने डिवाइस पर सुरक्षित रहती है।
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
