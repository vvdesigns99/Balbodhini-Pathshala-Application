import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ChevronLeft,
  Headphones,
  BookOpen,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Heart,
  Download,
  Check,
  CheckCircle2,
  Volume2,
  ArrowRight,
  ArrowLeft,
  Mic,
  Repeat,
  ShieldCheck,
  Award,
  Clock,
  Sparkle,
  Loader2,
  Music,
  Upload,
} from 'lucide-react';
import { Lesson, NarrationMode } from '../../types';
import { VOICE_OPTIONS } from '../../utils/audioEngine';
import { CustomAudioUploadModal } from '../common/CustomAudioUploadModal';

export const LessonDetailView: React.FC = () => {
  const {
    activeLesson,
    setActiveLesson,
    lessonMode,
    setLessonMode,
    playTrack,
    currentTrack,
    isPlaying,
    togglePlayPause,
    activeVerseIndex,
    progress,
    updateLessonProgress,
    isFavourite,
    toggleFavourite,
    isDownloaded,
    isCaching,
    downloadTrack,
    deleteDownload,
    isTanpuraActive,
    toggleTanpura,
    voicePersona,
    setVoicePersona,
    narrationMode,
    setNarrationMode,
    lessons,
    setIsPlayerModalOpen,
    isListenAndRepeatActive,
    isWaitingForStudentRepeat,
    repeatCountdownSeconds,
    startListenAndRepeat,
    stopListenAndRepeat,
    repeatCurrentVerse,
    nextRepeatVerse,
    isAdminAuthenticated,
  } = useApp();

  const [activeTabSubSection, setActiveTabSubSection] = useState<'shlokas' | 'full_text' | 'bhavarth'>('shlokas');
  const [isCustomAudioModalOpen, setIsCustomAudioModalOpen] = useState(false);
  const [customAudioVerseIndex, setCustomAudioVerseIndex] = useState<number>(-1);

  if (!activeLesson) return null;

  const isCurrentLessonPlaying = currentTrack?.id === activeLesson.id && isPlaying;
  const isFav = isFavourite(activeLesson.id);
  const downloaded = isDownloaded(activeLesson.id);
  const currentProgress = progress[activeLesson.id]?.status || 'not_started';

  // Find previous and next lesson
  const currentIndex = lessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const handleStartAudio = () => {
    playTrack({
      id: activeLesson.id,
      title: activeLesson.titleDevanagari,
      subtitle: activeLesson.subtitle,
      audioUrl: activeLesson.audioUrl,
      durationSeconds: activeLesson.audioDurationSeconds,
      category: activeLesson.category,
      coverImage: activeLesson.coverImage,
      raga: activeLesson.raga,
      verses: activeLesson.verses,
      text: activeLesson.devanagariText,
      type: 'lesson',
    });
    if (currentProgress === 'not_started') {
      updateLessonProgress(activeLesson.id, 'learning');
    }
  };

  const handleListenAndRepeatToggle = () => {
    if (isListenAndRepeatActive) {
      stopListenAndRepeat();
    } else {
      startListenAndRepeat(activeLesson);
    }
  };

  return (
    <div className="space-y-4 pb-28 animate-in fade-in duration-150">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between py-1">
        <button
          onClick={() => {
            if (isListenAndRepeatActive) stopListenAndRepeat();
            setActiveLesson(null);
          }}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#102A43] hover:text-[#0B6E64] transition cursor-pointer"
        >
          <ChevronLeft size={18} />
          <span>पाठ्यक्रम पर वापस जाएँ</span>
        </button>

        <div className="flex items-center space-x-2">
          {/* Favourite Button */}
          <button
            onClick={() => toggleFavourite(activeLesson.id)}
            className={`p-2 rounded-full border transition cursor-pointer ${
              isFav
                ? 'bg-[#D9777F]/15 border-[#D9777F] text-[#D9777F]'
                : 'bg-white border-[#C59B27]/30 text-[#102A43]/70 hover:text-[#102A43]'
            }`}
            title="पसंदीदा"
          >
            <Heart size={16} className={isFav ? 'fill-current' : ''} />
          </button>

          {/* Download Button */}
          <button
            disabled={isCaching(activeLesson.id)}
            onClick={() => {
              if (isCaching(activeLesson.id)) return;
              if (downloaded) {
                deleteDownload(activeLesson.id);
              } else {
                downloadTrack({
                  id: activeLesson.id,
                  title: activeLesson.titleDevanagari,
                  subtitle: activeLesson.subtitle,
                  audioUrl: activeLesson.audioUrl,
                  durationSeconds: activeLesson.audioDurationSeconds,
                  category: activeLesson.category,
                  coverImage: activeLesson.coverImage,
                  verses: activeLesson.verses,
                  text: activeLesson.devanagariText,
                  type: 'lesson',
                });
              }
            }}
            className={`p-2 rounded-full border transition cursor-pointer ${
              isCaching(activeLesson.id)
                ? 'bg-amber-50 border-amber-300 text-amber-600 cursor-wait'
                : downloaded
                ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                : 'bg-white border-[#C59B27]/30 text-[#102A43]/70 hover:text-[#102A43]'
            }`}
            title={
              isCaching(activeLesson.id)
                ? 'स्थानीय मेमोरी में सुरक्षित हो रहा है...'
                : downloaded
                ? 'ऑफ़लाइन सुरक्षित है (हटाने हेतु क्लिक करें)'
                : 'ऑफ़लाइन डाउनलोड करें (बिना इंटरनेट सुनने हेतु)'
            }
          >
            {isCaching(activeLesson.id) ? (
              <Loader2 size={16} className="animate-spin" />
            ) : downloaded ? (
              <Check size={16} className="stroke-[2.5]" />
            ) : (
              <Download size={16} />
            )}
          </button>
        </div>
      </div>

      {/* Hero Card for Current Lesson */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white text-[#0F3460] border border-[#D4AF37]/25 shadow-lg space-y-3.5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 opacity-10 bg-[#1A535C] rounded-bl-full pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#8A6707] border border-[#D4AF37]/30 font-mono font-bold">
              पाठ {activeLesson.lessonNumber} • {activeLesson.category}
            </span>
            {activeLesson.audioVerification?.isVerified && (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#0B6E64]/10 border border-[#0B6E64]/30 text-[#0B6E64] font-bold">
                <ShieldCheck size={13} />
                <span>प्रमाणित शुद्ध पाठ ✓</span>
              </span>
            )}
            {activeLesson.audioType === 'recorded_upload' && (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold">
                <Music size={12} />
                <span>कस्टम ऑडियो सक्रिय</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeLesson.raga && (
              <span className="text-xs text-[#1A535C] font-semibold">
                राग: <strong className="text-[#0F3460]">{activeLesson.raga}</strong>
              </span>
            )}
            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setCustomAudioVerseIndex(-1);
                  setIsCustomAudioModalOpen(true);
                }}
                className="text-xs px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 font-bold hover:bg-amber-100 transition flex items-center space-x-1.5 cursor-pointer shadow-2xs"
                title="इस अध्याय या किसी श्लोक हेतु कस्टम ऑडियो अपलोड करें"
              >
                <Upload size={13} className="text-amber-700" />
                <span>कस्टम ऑडियो</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="text-xl sm:text-2xl font-bold font-devanagari text-[#0F3460]">
            {activeLesson.titleDevanagari}
          </h2>
          {activeLesson.subtitle && (
            <p className="text-xs sm:text-sm text-[#2D3436]/75 mt-0.5 font-medium">
              {activeLesson.subtitle}
            </p>
          )}
          {activeLesson.authorOrComposer && (
            <p className="text-[11px] text-[#8A6707] mt-1 font-devanagari font-bold">
              रचनाकार / परम्परा: {activeLesson.authorOrComposer}
            </p>
          )}
        </div>

        {/* 4 Study Modes Switcher ("सुनें", "पढ़ें", "पढ़ते हुए सुनें", "सुनें और दोहराएँ") */}
        <div className="pt-2 relative z-10">
          <p className="text-[11px] text-[#2D3436]/70 mb-2 font-bold font-devanagari">
            अध्ययन एवं अभ्यास प्रकार चुनें:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => {
                if (isListenAndRepeatActive) stopListenAndRepeat();
                setLessonMode('listen');
                if (!isCurrentLessonPlaying) handleStartAudio();
              }}
              className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                lessonMode === 'listen' && !isListenAndRepeatActive
                  ? 'bg-[#1A535C] text-[#FDFBF7] shadow-xs'
                  : 'bg-[#FDFBF7] hover:bg-[#FAF7F2] border border-[#D4AF37]/30 text-[#0F3460]'
              }`}
            >
              <Headphones size={14} />
              <span>सुनें</span>
            </button>

            <button
              onClick={() => {
                if (isListenAndRepeatActive) stopListenAndRepeat();
                setLessonMode('read');
              }}
              className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                lessonMode === 'read' && !isListenAndRepeatActive
                  ? 'bg-[#1A535C] text-[#FDFBF7] shadow-xs'
                  : 'bg-[#FDFBF7] hover:bg-[#FAF7F2] border border-[#D4AF37]/30 text-[#0F3460]'
              }`}
            >
              <BookOpen size={14} />
              <span>पढ़ें</span>
            </button>

            <button
              onClick={() => {
                if (isListenAndRepeatActive) stopListenAndRepeat();
                setLessonMode('listen_and_read');
                if (!isCurrentLessonPlaying) handleStartAudio();
              }}
              className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                lessonMode === 'listen_and_read' && !isListenAndRepeatActive
                  ? 'bg-[#F2994A] text-white shadow-xs'
                  : 'bg-[#FDFBF7] hover:bg-[#FAF7F2] border border-[#D4AF37]/30 text-[#0F3460]'
              }`}
            >
              <Sparkles size={14} />
              <span>पढ़ते हुए सुनें</span>
            </button>

            <button
              onClick={handleListenAndRepeatToggle}
              className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                isListenAndRepeatActive
                  ? 'bg-[#0B6E64] text-white shadow-md ring-2 ring-[#0B6E64]/30'
                  : 'bg-[#0B6E64]/10 hover:bg-[#0B6E64]/20 border border-[#0B6E64]/40 text-[#0B6E64]'
              }`}
            >
              <Repeat size={14} />
              <span>सुनें और दोहराएँ</span>
            </button>
          </div>
        </div>
      </div>

      {/* LISTEN & REPEAT ACTIVE BANNER */}
      {isListenAndRepeatActive && (
        <div className="p-5 rounded-[28px] bg-linear-to-r from-[#0B6E64]/10 via-[#FAF7F2] to-[#C59B27]/10 border-2 border-[#0B6E64] shadow-md space-y-3.5 animate-in slide-in-from-top duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-full bg-[#0B6E64] text-white animate-pulse">
                <Repeat size={18} />
              </span>
              <div>
                <h4 className="text-sm font-bold text-[#0B6E64] font-devanagari">
                  सुनें और दोहराएँ अभ्यास (Listen & Repeat Mode)
                </h4>
                <p className="text-[11px] text-[#102A43]/70 font-medium">
                  आचार्य जी के बोलने के बाद बाल विद्यार्थी को पंक्ति दोहरानी है।
                </p>
              </div>
            </div>

            <button
              onClick={stopListenAndRepeat}
              className="text-xs px-3 py-1.5 rounded-full bg-[#D9777F]/15 border border-[#D9777F] text-[#D9777F] font-bold hover:bg-[#D9777F]/25 transition cursor-pointer"
            >
              अभ्यास समाप्त करें
            </button>
          </div>

          {/* Current State Bar */}
          <div className="p-4 rounded-2xl bg-white border border-[#0B6E64]/30 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            {isWaitingForStudentRepeat ? (
              <div className="flex items-center space-x-3 text-[#E67E22]">
                <span className="w-10 h-10 rounded-full bg-[#E67E22]/15 flex items-center justify-center font-bold text-lg text-[#E67E22] shrink-0 border border-[#E67E22]/40 animate-bounce">
                  {repeatCountdownSeconds}
                </span>
                <div>
                  <h5 className="text-sm font-bold font-devanagari text-[#E67E22]">
                    अब आपकी बारी है! शुद्ध उच्चारण से दोहराइए...
                  </h5>
                  <p className="text-[11px] text-[#2D3436]/70">
                    शेष समय: {repeatCountdownSeconds} सेकंड (समय समाप्त होने पर स्वतः अगली पंक्ति आएगी)
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3 text-[#0B6E64]">
                <span className="w-10 h-10 rounded-full bg-[#0B6E64]/15 flex items-center justify-center text-[#0B6E64] shrink-0 border border-[#0B6E64]/40">
                  <Volume2 size={20} className="animate-pulse" />
                </span>
                <div>
                  <h5 className="text-sm font-bold font-devanagari text-[#0B6E64]">
                    आचार्य जी पाठ वाचन कर रहे हैं... ध्यानपूर्वक सुनें
                  </h5>
                  <p className="text-[11px] text-[#2D3436]/70">
                    श्लोक क्रमांक {activeVerseIndex + 1} / {activeLesson.verses?.length || 1}
                  </p>
                </div>
              </div>
            )}

            {/* Quick action buttons for repeat */}
            <div className="flex items-center space-x-2">
              <button
                onClick={repeatCurrentVerse}
                className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#C59B27]/40 text-[#102A43] text-xs font-bold hover:bg-[#C59B27]/20 transition flex items-center space-x-1 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>पुनः सुनें (Repeat Line)</span>
              </button>

              <button
                onClick={nextRepeatVerse}
                className="px-3 py-1.5 rounded-full bg-[#0B6E64] text-white text-xs font-bold hover:bg-[#08524B] transition flex items-center space-x-1 cursor-pointer"
              >
                <span>अगली पंक्ति</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Audio Bar (when listening mode or listen_and_read mode is active) */}
      {(lessonMode === 'listen' || lessonMode === 'listen_and_read') && !isListenAndRepeatActive && (
        <div className="p-4 rounded-[24px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-3">
          <div className="flex items-center justify-between space-x-3">
            <div className="flex items-center space-x-3 min-w-0">
              <button
                onClick={isCurrentLessonPlaying ? togglePlayPause : handleStartAudio}
                className="w-11 h-11 rounded-full bg-[#F2994A] text-white flex items-center justify-center shadow hover:bg-[#E08537] transition shrink-0 cursor-pointer"
              >
                {isCurrentLessonPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5 fill-current" />}
              </button>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[#0F3460] font-devanagari truncate">
                  {isCurrentLessonPlaying ? 'दिव्य पाठ वाचन चालू है...' : 'पाठ श्रवण आरम्भ करें'}
                </h4>
                <p className="text-[11px] text-[#2D3436]/60 truncate font-medium">
                  शांत भारतीय स्वर • {Math.round(activeLesson.audioDurationSeconds / 60)} मिनट
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={toggleTanpura}
                className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center space-x-1 transition cursor-pointer ${
                  isTanpuraActive
                    ? 'bg-[#1A535C] text-white border-[#1A535C]'
                    : 'bg-[#FDFBF7] text-[#0F3460] border-[#D4AF37]/30'
                }`}
                title="तानपूरा"
              >
                <Volume2 size={13} />
                <span className="hidden sm:inline">तानपूरा</span>
              </button>

              <button
                onClick={() => setIsPlayerModalOpen(true)}
                className="px-3 py-1 rounded-full bg-[#0F3460] text-white text-xs font-bold hover:bg-[#08203E] transition cursor-pointer"
              >
                पूर्ण प्लेयर
              </button>
            </div>
          </div>

          {/* Voice & Narration Mode Selector in Lesson Bar */}
          <div className="pt-2 border-t border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[10px] text-[#8A6707] font-bold shrink-0 flex items-center gap-1">
                <Mic size={12} />
                <span>वाचक:</span>
              </span>

              {VOICE_OPTIONS.filter((v) => ['vaani', 'meera', 'madhav', 'keshav'].includes(v.id)).map((v) => {
                const isSelected =
                  voicePersona === v.id ||
                  (v.id === 'meera' && voicePersona === 'didi') ||
                  (v.id === 'vaani' && voicePersona === 'vani') ||
                  (v.id === 'keshav' && voicePersona === 'acharya');
                return (
                  <button
                    key={v.id}
                    onClick={() => {
                      setVoicePersona(v.id);
                      if (isCurrentLessonPlaying) {
                        handleStartAudio();
                      }
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#1A535C] text-white shadow'
                        : 'bg-[#FDFBF7] text-[#0F3460]/80 hover:bg-[#FAF7F2] border border-[#D4AF37]/30'
                    }`}
                  >
                    {v.hindiName.split(' ')[0]} ({v.gender === 'female' ? 'महिला' : 'पुरुष'})
                  </button>
                );
              })}
            </div>

            {/* Narration Mode Selector */}
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-[#8A6707] font-bold">शैली:</span>
              {(['paath_shloka', 'learning_teaching', 'storytelling'] as NarrationMode[]).map((mode) => {
                const isSel = narrationMode === mode;
                const label = mode === 'paath_shloka' ? 'पाठ' : mode === 'learning_teaching' ? 'शिक्षण' : 'कथा';
                return (
                  <button
                    key={mode}
                    onClick={() => setNarrationMode(mode)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${
                      isSel
                        ? 'bg-[#E67E22] text-white'
                        : 'bg-[#FAF7F2] text-[#102A43]/70 hover:bg-[#F2ECE1] border border-[#D4AF37]/20'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Reading & Learning Container */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white border border-[#D4AF37]/25 shadow-xs space-y-4">
        {/* Sub tabs: श्लोकवार, अखण्ड पाठ, भावार्थ */}
        <div className="flex items-center space-x-2 border-b border-[#D4AF37]/20 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTabSubSection('shlokas')}
            className={`pb-1 text-xs sm:text-sm font-bold transition cursor-pointer font-devanagari shrink-0 ${
              activeTabSubSection === 'shlokas'
                ? 'text-[#1A535C] border-b-2 border-[#1A535C]'
                : 'text-[#0F3460]/60 hover:text-[#0F3460]'
            }`}
          >
            श्लोकवार (अर्थ सहित)
          </button>
          <button
            onClick={() => setActiveTabSubSection('full_text')}
            className={`pb-1 text-xs sm:text-sm font-bold transition cursor-pointer font-devanagari shrink-0 ${
              activeTabSubSection === 'full_text'
                ? 'text-[#1A535C] border-b-2 border-[#1A535C]'
                : 'text-[#0F3460]/60 hover:text-[#0F3460]'
            }`}
          >
            अखण्ड पाठ (सम्पूर्ण)
          </button>
          {activeLesson.bhavarth && (
            <button
              onClick={() => setActiveTabSubSection('bhavarth')}
              className={`pb-1 text-xs sm:text-sm font-bold transition cursor-pointer font-devanagari shrink-0 ${
                activeTabSubSection === 'bhavarth'
                  ? 'text-[#1A535C] border-b-2 border-[#1A535C]'
                : 'text-[#0F3460]/60 hover:text-[#0F3460]'
              }`}
            >
              भावार्थ एवं शिक्षा
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTabSubSection === 'full_text' && (
          <div className="p-5 sm:p-7 rounded-[24px] bg-[#FDFBF7] border border-[#D4AF37]/30 shadow-inner">
            <div className="text-center mb-4 pb-3 border-b border-[#D4AF37]/20">
              <h3 className="text-lg font-bold text-[#1A535C] font-devanagari">
                {activeLesson.titleDevanagari}
              </h3>
              <p className="text-xs text-[#8A6707] font-medium">
                {activeLesson.subtitle}
              </p>
            </div>
            <div className="whitespace-pre-line text-base sm:text-lg font-devanagari text-[#0F3460] leading-loose font-medium text-center sm:text-left selection:bg-[#F2994A]/20">
              {activeLesson.devanagariText}
            </div>
          </div>
        )}

        {/* Tab Content */}
        {activeTabSubSection === 'shlokas' && (
          <div className="space-y-4">
            {activeLesson.verses && activeLesson.verses.length > 0 ? (
              <div className="space-y-3">
                {activeLesson.verses.map((verse, vIdx) => {
                  const isHighlighted =
                    ((lessonMode === 'listen_and_read' || lessonMode === 'listen') &&
                      isCurrentLessonPlaying &&
                      activeVerseIndex === vIdx) ||
                    (isListenAndRepeatActive && activeVerseIndex === vIdx);

                  return (
                    <div
                      key={verse.verseNumber}
                      className={`p-4 sm:p-5 rounded-[24px] border transition-all duration-300 ${
                        isHighlighted
                          ? 'bg-[#FDFBF7] border-2 border-[#F2994A] ring-2 ring-[#F2994A]/20 shadow-md transform scale-[1.01]'
                          : 'bg-[#FDFBF7] border border-[#D4AF37]/20 hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center space-x-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0F3460]/10 text-[#0F3460] font-mono">
                            श्लोक {verse.verseNumber}
                          </span>
                          {verse.audioUrl && (
                            <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                              <Music size={10} />
                              <span>कस्टम ऑडियो</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-1.5">
                          {isHighlighted && (
                            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F2994A] text-white font-bold flex items-center space-x-1">
                              <Sparkles size={11} />
                              <span>
                                {isListenAndRepeatActive
                                  ? isWaitingForStudentRepeat
                                    ? 'दोहराने की बारी'
                                    : 'वाचन चल रहा है'
                                  : 'गायन चल रहा है'}
                              </span>
                            </span>
                          )}
                          {isAdminAuthenticated && (
                            <button
                              type="button"
                              onClick={() => {
                                setCustomAudioVerseIndex(vIdx);
                                setIsCustomAudioModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg hover:bg-amber-50 text-gray-400 hover:text-amber-800 border border-transparent hover:border-amber-200 transition cursor-pointer"
                              title={`श्लोक ${verse.verseNumber} हेतु कस्टम ऑडियो अपलोड/बदलें`}
                            >
                              <Upload size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-base sm:text-lg font-bold text-[#0F3460] font-devanagari leading-relaxed">
                        {verse.sanskrit}
                      </p>
                      {verse.hindi && (
                        <p className="text-xs sm:text-sm text-[#2D3436]/75 mt-2 font-medium italic border-t border-[#D4AF37]/15 pt-2">
                          {verse.hindi}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-5 rounded-[24px] bg-[#FDFBF7] border border-[#D4AF37]/20 whitespace-pre-line text-sm sm:text-base font-devanagari text-[#0F3460] leading-loose font-medium">
                {activeLesson.devanagariText}
              </div>
            )}
          </div>
        )}

        {activeTabSubSection === 'bhavarth' && (
          <div className="p-5 rounded-[24px] bg-[#FDFBF7] border border-[#D4AF37]/20 text-sm sm:text-base font-devanagari text-[#0F3460] leading-loose space-y-3 font-medium">
            <h4 className="font-bold text-[#F2994A] text-base">पुष्टिमार्गीय भावार्थ एवं महात्म्य:</h4>
            <p>{activeLesson.bhavarth}</p>
          </div>
        )}

        {/* Mark Lesson Completed Button */}
        <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={() =>
              updateLessonProgress(
                activeLesson.id,
                currentProgress === 'completed' ? 'learning' : 'completed'
              )
            }
            className={`w-full sm:w-auto px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition cursor-pointer ${
              currentProgress === 'completed'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'bg-white border-2 border-[#1A535C] text-[#1A535C] hover:bg-[#1A535C]/5'
            }`}
          >
            <CheckCircle2 size={18} />
            <span>
              {currentProgress === 'completed' ? 'पाठ पूर्ण चिह्नित है (Completed)' : 'पाठ पूर्ण चिह्नित करें'}
            </span>
          </button>

          {/* Prev / Next Lesson Navigation */}
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-between">
            {prevLesson && (
              <button
                onClick={() => {
                  if (isListenAndRepeatActive) stopListenAndRepeat();
                  setActiveLesson(prevLesson);
                }}
                className="px-4 py-2 rounded-full bg-white border border-[#D4AF37]/30 text-xs font-bold text-[#0F3460] hover:bg-[#FAF7F2] transition flex items-center space-x-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft size={14} />
                <span>पिछला पाठ</span>
              </button>
            )}

            {nextLesson && (
              <button
                onClick={() => {
                  if (isListenAndRepeatActive) stopListenAndRepeat();
                  setActiveLesson(nextLesson);
                }}
                className="px-4 py-2 rounded-full bg-[#0F3460] text-white text-xs font-bold hover:bg-[#08203E] transition flex items-center space-x-1.5 cursor-pointer shadow-2xs"
              >
                <span>अगला पाठ</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Custom Audio Upload Modal */}
      <CustomAudioUploadModal
        isOpen={isCustomAudioModalOpen}
        onClose={() => setIsCustomAudioModalOpen(false)}
        lesson={activeLesson}
        initialVerseIndex={customAudioVerseIndex}
      />
    </div>
  );
};
