import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { DailyShlok } from '../../types';
import {
  DAILY_SHLOKAS,
  getDailyShlokOfTheDay,
  getRandomDailyShlok,
} from '../../data/dailyShlokData';
import {
  Play,
  Pause,
  Shuffle,
  Volume2,
  VolumeX,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Sparkles,
  Heart,
  Share2,
  RotateCcw,
  Sliders,
  Music,
  Upload,
  X,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon, PichwaiBorderDivider } from './DevotionalMotif';
import { devotionalAudioEngine } from '../../utils/audioEngine';
import { AudioFileUploadControl } from './AudioFileUploadControl';

interface DailyShlokWidgetProps {
  className?: string;
}

export const DailyShlokWidget: React.FC<DailyShlokWidgetProps> = ({ className = '' }) => {
  const {
    lessons,
    setActiveLesson,
    setActiveTab,
    setLessonMode,
    voicePersona,
    setVoicePersona,
    isTanpuraActive,
    toggleTanpura,
    favourites,
    toggleFavourite,
    isAdminAuthenticated,
  } = useApp();

  // Selected Daily Shlok
  const [currentShlok, setCurrentShlok] = useState<DailyShlok>(() => getDailyShlokOfTheDay());
  const [isShuffling, setIsShuffling] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [showWordMeanings, setShowWordMeanings] = useState(false);
  const [showBhavarth, setShowBhavarth] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [showVoicePicker, setShowVoicePicker] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.86);
  const [isCustomAudioModalOpen, setIsCustomAudioModalOpen] = useState(false);
  const [customAudioMap, setCustomAudioMap] = useState<Record<string, { audioUrl: string; durationSeconds?: number }>>(() => {
    try {
      const saved = localStorage.getItem('pushtimarg_daily_shlok_audio');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Keep track of audio status
  const playSessionRef = useRef<number>(0);

  // Stop audio on unmount or when changing shlok
  useEffect(() => {
    return () => {
      devotionalAudioEngine.stop();
    };
  }, []);

  const handleNextShlok = () => {
    stopChanting();
    const currentIndex = DAILY_SHLOKAS.findIndex((s) => s.id === currentShlok.id);
    const nextIndex = (currentIndex + 1) % DAILY_SHLOKAS.length;
    setCurrentShlok(DAILY_SHLOKAS[nextIndex]);
  };

  const handlePrevShlok = () => {
    stopChanting();
    const currentIndex = DAILY_SHLOKAS.findIndex((s) => s.id === currentShlok.id);
    const prevIndex = (currentIndex - 1 + DAILY_SHLOKAS.length) % DAILY_SHLOKAS.length;
    setCurrentShlok(DAILY_SHLOKAS[prevIndex]);
  };

  const handleRandomShlok = () => {
    setIsShuffling(true);
    stopChanting();
    setTimeout(() => {
      const random = getRandomDailyShlok(currentShlok.id);
      setCurrentShlok(random);
      setIsShuffling(false);
    }, 280);
  };

  const stopChanting = () => {
    playSessionRef.current += 1;
    devotionalAudioEngine.stop();
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopChanting();
    } else {
      startChanting();
    }
  };

  const startChanting = () => {
    const sessionId = ++playSessionRef.current;
    setIsPlaying(true);

    // Play sacred temple bell chime first
    devotionalAudioEngine.playTempleBellChime();

    const customAudio = customAudioMap[currentShlok.id]?.audioUrl;
    if (customAudio) {
      setTimeout(() => {
        if (playSessionRef.current !== sessionId) return;
        devotionalAudioEngine.playRecordedAudio(customAudio, {
          rate: playbackSpeed,
          onEnded: () => {
            if (playSessionRef.current === sessionId) {
              setIsPlaying(false);
            }
          },
          onError: () => {
            // Fallback to TTS if custom audio fails
            playTtsChant(sessionId);
          },
        });
      }, 300);
      return;
    }

    playTtsChant(sessionId);
  };

  const playTtsChant = (sessionId: number) => {
    // Prepare text for chanting: Shloka Sanskrit + Short Hindi Meaning
    const chantText = `${currentShlok.shlokSanskrit} ... भावार्थ: ${currentShlok.hindiMeaning}`;

    // Speak with devotional tone
    setTimeout(() => {
      if (playSessionRef.current !== sessionId) return;

      devotionalAudioEngine.speakDevanagari(
        chantText,
        voicePersona || 'acharya',
        playbackSpeed,
        'paath_shloka',
        () => {
          if (playSessionRef.current === sessionId) {
            setIsPlaying(false);
          }
        }
      );
    }, 350);
  };

  const getFormattedShlokShareText = () => {
    let text = `॥ ${currentShlok.titleDevanagari} ॥\n`;
    text += `ग्रन्थ: ${currentShlok.sourceScripture} | रचयिता: ${currentShlok.authorOrComposer}\n\n`;
    text += `📜 संस्कृत श्लोक:\n${currentShlok.shlokSanskrit}\n\n`;
    if (currentShlok.transliteration) {
      text += `🔤 उच्चारण:\n${currentShlok.transliteration}\n\n`;
    }
    text += `🌸 सरल हिंदी अर्थ:\n${currentShlok.hindiMeaning}\n\n`;
    text += `✨ पुष्टिमार्गीय भावार्थ:\n${currentShlok.bhavarth}\n\n`;
    text += `— नित्य सत्संग एवं पाठ हेतु श्रीनाथजी विद्यापीठ ऐप से साझा किया गया।`;
    return text;
  };

  const handleCopy = () => {
    const textToCopy = getFormattedShlokShareText();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShare = async () => {
    const shareTitle = `॥ ${currentShlok.titleDevanagari} ॥ - दैनिक श्लोक`;
    const shareText = getFormattedShlokShareText();
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setShared(true);
        setTimeout(() => setShared(false), 2500);
      } catch (err: any) {
        // User cancelled or share failed - if not user abort, fallback to copy
        if (err?.name !== 'AbortError') {
          handleCopy();
        }
      }
    } else {
      // Fallback for browsers without navigator.share
      handleCopy();
    }
  };

  const currentIndex = DAILY_SHLOKAS.findIndex((s) => s.id === currentShlok.id);
  const isFav = favourites.includes(currentShlok.id);

  // Check if this shlok has a full matched lesson in curriculum
  const matchedLesson = currentShlok.matchedLessonId
    ? lessons.find((l) => l.id === currentShlok.matchedLessonId)
    : null;

  return (
    <div
      id="daily-shlok-cultural-card"
      className={`rounded-[32px] bg-[#FCFBF8] border-2 border-[#D4AF37]/45 shadow-lg relative overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Decorative Traditional Pichwai / Haveli Background Ornaments */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[#D4AF37]/15 to-transparent rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-gradient-to-tr from-[#1A535C]/10 to-transparent rounded-tr-full pointer-events-none" />
      <div className="absolute top-4 right-4 opacity-15 pointer-events-none">
        <MorPankhIcon size={70} className="text-[#0F3460]" />
      </div>
      <div className="absolute bottom-3 right-4 opacity-15 pointer-events-none">
        <LotusIcon size={50} className="text-[#F78FB3]" />
      </div>

      {/* Main Container */}
      <div className="relative z-10 p-5 sm:p-7 space-y-4">
        {/* Header Ribbon & Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-[#D4AF37]/25">
          {/* Badge & Title */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#F2994A]/15 border border-[#F2994A]/30 flex items-center justify-center text-[#F2994A] shrink-0">
              <TilakIcon size={16} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold text-[#F2994A] uppercase tracking-wider font-devanagari">
                  दैनिक श्लोक • Daily Shlok
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#1A535C]/10 text-[#1A535C] text-[10px] font-bold font-devanagari">
                  नित्य स्वाध्याय
                </span>
              </div>
              <p className="text-[11px] text-[#1A535C]/80 font-medium font-devanagari">
                दिन की पावन शुरुआत के लिए अमृत वाणी
              </p>
            </div>
          </div>

          {/* Controls: Prev, Next, Random Shuffle */}
          <div className="flex items-center space-x-1.5 bg-white/90 backdrop-blur-xs p-1 rounded-full border border-[#D4AF37]/35 shadow-2xs">
            <button
              onClick={handlePrevShlok}
              title="पिछला श्लोक"
              className="w-7 h-7 rounded-full text-[#0F3460] hover:bg-[#F2994A]/15 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="text-[11px] font-mono font-bold text-[#0F3460] px-1.5">
              {currentIndex + 1}/{DAILY_SHLOKAS.length}
            </span>

            <button
              onClick={handleNextShlok}
              title="अगला श्लोक"
              className="w-7 h-7 rounded-full text-[#0F3460] hover:bg-[#F2994A]/15 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>

            <div className="w-[1px] h-4 bg-[#D4AF37]/35 mx-0.5" />

            <button
              onClick={handleRandomShlok}
              disabled={isShuffling}
              title="नया श्लोक चुनें (Random Shlok)"
              className="px-2.5 py-1 rounded-full bg-[#F2994A] hover:bg-[#D35400] text-white text-[11px] font-bold flex items-center space-x-1 transition shadow-2xs cursor-pointer disabled:opacity-75"
            >
              <Shuffle
                size={12}
                className={isShuffling ? 'animate-spin' : ''}
              />
              <span className="font-devanagari">नया श्लोक</span>
            </button>
          </div>
        </div>

        {/* Shlok Meta Header */}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#0F3460]/10 border border-[#0F3460]/20 text-[#0F3460] text-[11px] font-bold font-devanagari">
              {currentShlok.sourceScripture}
            </span>
            {currentShlok.deityOrSubject && (
              <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#8A6707] text-[10px] font-bold font-devanagari">
                {currentShlok.deityOrSubject}
              </span>
            )}
            {currentShlok.chhandOrRaga && (
              <span className="text-[10px] text-[#1A535C] font-medium font-devanagari italic">
                {currentShlok.chhandOrRaga}
              </span>
            )}
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-[#0F3460] font-devanagari tracking-tight">
            {currentShlok.titleDevanagari}
          </h3>
          <p className="text-xs text-[#1A535C] font-devanagari">
            रचयिता: <span className="font-semibold text-[#0F3460]">{currentShlok.authorOrComposer}</span>
          </p>
        </div>

        {/* Sanskrit Shloka Box (Cultural Pichwai Frame) */}
        <div className="relative p-5 sm:p-6 rounded-[24px] bg-gradient-to-b from-[#FFFDF9] to-[#FAF7F0] border-2 border-[#D4AF37]/50 shadow-xs space-y-3">
          {/* Traditional Quotation Marks & Sacred Danda */}
          <div className="absolute top-2 left-3 text-3xl font-serif text-[#D4AF37]/30 select-none">
            “
          </div>
          <div className="absolute bottom-1 right-3 text-3xl font-serif text-[#D4AF37]/30 select-none">
            ”
          </div>

          {/* Sanskrit Typography */}
          <div className="font-devanagari text-base sm:text-lg md:text-xl font-bold text-[#0F3460] leading-relaxed sm:leading-loose text-center px-4 tracking-wide whitespace-pre-line">
            {currentShlok.shlokSanskrit}
          </div>

          {/* Roman Phonetic Transliteration (Toggleable for kids/beginners) */}
          {showTransliteration && currentShlok.transliteration && (
            <div className="pt-2 border-t border-[#D4AF37]/25 text-center">
              <p className="font-mono text-xs sm:text-sm text-[#1A535C] italic leading-relaxed whitespace-pre-line bg-[#F4EFE6]/60 p-2.5 rounded-xl border border-[#D4AF37]/20">
                {currentShlok.transliteration}
              </p>
            </div>
          )}

          {/* Audio Chanting Indicator if active */}
          {isPlaying && (
            <div className="flex items-center justify-center space-x-2 pt-1 text-xs text-[#F2994A] font-bold font-devanagari animate-pulse">
              <div className="flex items-center space-x-0.5 h-3">
                <span className="w-1 bg-[#F2994A] rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
                <span className="w-1 bg-[#F2994A] rounded-full animate-bounce [animation-delay:-0.15s] h-4" />
                <span className="w-1 bg-[#F2994A] rounded-full animate-bounce h-2" />
                <span className="w-1 bg-[#F2994A] rounded-full animate-bounce [animation-delay:-0.2s] h-4" />
              </div>
              <span>श्रीमुख से श्लोक पाठ एवं अर्थ श्रवण प्रवाह...</span>
            </div>
          )}
        </div>

        {/* Word Meanings / Pada-Chhed (Optional breakdown) */}
        {showWordMeanings && currentShlok.wordMeanings && (
          <div className="p-3.5 rounded-2xl bg-white border border-[#D4AF37]/30 space-y-2">
            <span className="text-[11px] font-bold text-[#1A535C] font-devanagari uppercase tracking-wider block">
              पदच्छेद एवं शब्दार्थ (Word-by-Word Meaning)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {currentShlok.wordMeanings.map((wm, idx) => (
                <div key={idx} className="p-2 rounded-xl bg-[#FDFBF7] border border-[#D4AF37]/20">
                  <span className="font-devanagari font-bold text-[#0F3460] block">{wm.word}</span>
                  <span className="text-[11px] text-[#2D3436]/80 font-devanagari">{wm.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hindi Meaning (अर्थ) */}
        <div className="p-4 sm:p-5 rounded-[22px] bg-white border border-[#D4AF37]/35 space-y-1.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#D35400] font-devanagari flex items-center space-x-1">
              <Sparkles size={14} className="text-[#F2994A]" />
              <span>सरल हिंदी अर्थ (Meaning)</span>
            </span>
            <div className="flex items-center space-x-2 text-[11px]">
              {currentShlok.transliteration && (
                <button
                  onClick={() => setShowTransliteration((prev) => !prev)}
                  className="text-[#1A535C] hover:underline font-medium cursor-pointer"
                >
                  {showTransliteration ? 'रोमन छुपाएँ' : 'रोमन उच्चारण'}
                </button>
              )}
              {currentShlok.wordMeanings && (
                <button
                  onClick={() => setShowWordMeanings((prev) => !prev)}
                  className="text-[#1A535C] hover:underline font-medium cursor-pointer"
                >
                  {showWordMeanings ? 'शब्दार्थ छुपाएँ' : 'शब्दार्थ'}
                </button>
              )}
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[#0F3460] font-devanagari leading-relaxed font-medium">
            {currentShlok.hindiMeaning}
          </p>
        </div>

        {/* Spiritual Essence (भावार्थ / पावन संदेश) */}
        {showBhavarth && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#1A535C]/5 border border-[#1A535C]/20 space-y-1">
            <span className="text-[11px] font-bold text-[#1A535C] font-devanagari uppercase tracking-wider block">
              पुष्टिमार्गीय भावार्थ व साधना संदेश:
            </span>
            <p className="text-xs text-[#2D3436]/85 font-devanagari leading-relaxed">
              {currentShlok.bhavarth}
            </p>
          </div>
        )}

        {/* Cultural Action Bar */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          {/* Primary Audio Chanting Button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTogglePlay}
              className={`px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold flex items-center space-x-2 shadow-md transition-all cursor-pointer ${
                isPlaying
                  ? 'bg-[#D32F2F] hover:bg-[#B71C1C] text-white animate-pulse'
                  : 'bg-gradient-to-r from-[#F2994A] to-[#E08537] hover:from-[#E08537] hover:to-[#D35400] text-white'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause size={16} className="fill-current" />
                  <span className="font-devanagari">पाठ रोकें (Pause)</span>
                </>
              ) : (
                <>
                  <Play size={16} className="fill-current ml-0.5" />
                  <span className="font-devanagari">श्लोक गान / ऑडियो सुनें</span>
                </>
              )}
            </button>

            {/* Tanpura Drone Toggle */}
            <button
              onClick={toggleTanpura}
              title={isTanpuraActive ? 'तन्पूरा नाद बंद करें' : 'तन्पूरा नाद प्रारंभ करें'}
              className={`p-2.5 rounded-full border transition cursor-pointer flex items-center justify-center ${
                isTanpuraActive
                  ? 'bg-[#D4AF37] text-[#0F3460] border-[#D4AF37] shadow-xs'
                  : 'bg-white text-[#0F3460] border-[#D4AF37]/35 hover:bg-[#FDFBF7]'
              }`}
            >
              <Music size={16} />
            </button>

            {/* Chanting Speed Selector */}
            <div className="relative">
              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                className="text-[11px] font-bold bg-white text-[#0F3460] border border-[#D4AF37]/35 rounded-full px-2.5 py-1.5 cursor-pointer hover:border-[#F2994A] transition"
                title="पाठ गति (Speed)"
              >
                <option value={0.75}>०.७५x (मंद)</option>
                <option value={0.86}>०.८६x (मानक)</option>
                <option value={0.96}>०.९६x (सुगम)</option>
                <option value={1.06}>१.०६x (शीघ्र)</option>
              </select>
            </div>

            {/* Voice Persona Selector */}
            <div className="relative">
              <select
                value={voicePersona}
                onChange={(e) => {
                  const newPersona = e.target.value as any;
                  setVoicePersona(newPersona);
                  if (isPlaying) {
                    stopChanting();
                    setTimeout(() => startChanting(), 60);
                  }
                }}
                className="text-[11px] font-bold bg-white text-[#0F3460] border border-[#D4AF37]/35 rounded-full px-2.5 py-1.5 cursor-pointer hover:border-[#1A535C] transition font-devanagari"
                title="स्वर चयन (Voice Selection)"
              >
                <option value="didi">🌸 मीरा दीदी (महिला)</option>
                <option value="vani">📖 वाणी जी (महिला)</option>
                <option value="acharya">🕉️ आचार्य श्री (पुरुष)</option>
                <option value="madhav">🪶 माधव शास्त्री (पुरुष)</option>
              </select>
            </div>
          </div>

          {/* Secondary Action Controls */}
          <div className="flex items-center space-x-2">
            {/* Custom Audio Upload Button for this Shloka (Admin only) */}
            {isAdminAuthenticated && (
              <button
                id="daily-shlok-custom-audio-button"
                onClick={() => setIsCustomAudioModalOpen(true)}
                title={
                  customAudioMap[currentShlok.id]?.audioUrl
                    ? 'कस्टम ऑडियो बदला जा सकता है (वर्तमान में लोड है)'
                    : 'यदि AI स्वर सही न हो तो कस्टम ऑडियो फ़ाइल अपलोड करें'
                }
                className={`px-3 py-2 rounded-full border text-xs font-bold font-devanagari flex items-center space-x-1.5 transition cursor-pointer ${
                  customAudioMap[currentShlok.id]?.audioUrl
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-white border-[#D4AF37]/35 text-[#0F3460] hover:bg-[#FDFBF7] hover:border-[#D4AF37]'
                }`}
              >
                <Upload size={14} className={customAudioMap[currentShlok.id]?.audioUrl ? 'text-emerald-700' : 'text-[#8A6707]'} />
                <span className="hidden sm:inline">
                  {customAudioMap[currentShlok.id]?.audioUrl ? 'कस्टम ऑडियो सक्रिय' : 'कस्टम ऑडियो'}
                </span>
              </button>
            )}

            {/* Native Share Button */}
            <button
              id="daily-shlok-share-button"
              onClick={handleShare}
              title="मित्रों व परिजनों के साथ साझा करें (Share Shlok)"
              className={`p-2.5 rounded-full border transition cursor-pointer relative flex items-center justify-center ${
                shared
                  ? 'bg-[#1A535C] border-[#1A535C] text-white'
                  : 'bg-white border-[#D4AF37]/35 text-[#0F3460] hover:bg-[#FDFBF7] hover:border-[#D4AF37]'
              }`}
            >
              {shared ? <Check size={16} className="text-[#D4AF37]" /> : <Share2 size={16} />}
              {shared && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#0F3460] text-white text-[10px] py-0.5 px-2 rounded-md whitespace-nowrap shadow-md font-devanagari">
                  साझा किया गया!
                </span>
              )}
            </button>

            {/* Copy Shlok */}
            <button
              id="daily-shlok-copy-button"
              onClick={handleCopy}
              title="श्लोक व अर्थ कॉपी करें"
              className="p-2.5 rounded-full bg-white border border-[#D4AF37]/35 text-[#0F3460] hover:bg-[#FDFBF7] hover:border-[#D4AF37] transition cursor-pointer relative"
            >
              {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
              {copied && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#0F3460] text-white text-[10px] py-0.5 px-2 rounded-md whitespace-nowrap shadow-md font-devanagari">
                  कॉपी हुआ!
                </span>
              )}
            </button>

            {/* Bookmark / Favourite */}
            <button
              id="daily-shlok-favourite-button"
              onClick={() => toggleFavourite(currentShlok.id)}
              title={isFav ? 'पसंदीदा से हटाएं' : 'पसंदीदा में जोड़ें'}
              className={`p-2.5 rounded-full border transition cursor-pointer ${
                isFav
                  ? 'bg-[#F78FB3]/20 border-[#F78FB3] text-[#F78FB3]'
                  : 'bg-white border-[#D4AF37]/35 text-[#0F3460] hover:bg-[#FDFBF7]'
              }`}
            >
              <Heart size={16} className={isFav ? 'fill-current text-[#F78FB3]' : ''} />
            </button>

            {/* Link to full lesson if matched */}
            {matchedLesson && (
              <button
                onClick={() => {
                  stopChanting();
                  setActiveLesson(matchedLesson);
                  setLessonMode('listen_and_read');
                  setActiveTab('learn');
                }}
                className="px-3.5 py-2 rounded-full bg-[#1A535C]/10 hover:bg-[#1A535C]/20 border border-[#1A535C]/30 text-[#1A535C] text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer font-devanagari"
              >
                <BookOpen size={14} />
                <span>सम्पूर्ण स्तोत्र देखें →</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Custom Audio Upload Modal for Daily Shlok */}
      {isCustomAudioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-[#FCFAF7] border border-[#C59B27]/40 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#C59B27]/20">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                  <Music size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#102A43] font-devanagari">
                    श्लोक हेतु कस्टम ऑडियो अपलोड
                  </h3>
                  <p className="text-xs text-gray-500 font-devanagari">
                    {currentShlok.titleDevanagari} ({currentShlok.sourceScripture})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomAudioModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-600 font-devanagari leading-relaxed">
              यदि इस श्लोक का AI उच्चारण अथवा स्वर संतोषजनक न हो, तो आप अपने मोबाइल या कंप्यूटर से इसका प्रामाणिक वाचन/गायन (MP3, WAV, M4A) सीधे अपलोड कर सकते हैं।
            </p>

            <AudioFileUploadControl
              id="daily-shlok-custom-audio-uploader"
              label="श्लोक ऑडियो फ़ाइल"
              sublabel="MP3, WAV, M4A फ़ाइल चुनें या ड्रॉप करें"
              audioUrl={customAudioMap[currentShlok.id]?.audioUrl || ''}
              durationSeconds={customAudioMap[currentShlok.id]?.durationSeconds || 30}
              onAudioChange={(data) => {
                const next = {
                  ...customAudioMap,
                  [currentShlok.id]: {
                    audioUrl: data.audioUrl,
                    durationSeconds: data.durationSeconds,
                  },
                };
                setCustomAudioMap(next);
                try {
                  localStorage.setItem('pushtimarg_daily_shlok_audio', JSON.stringify(next));
                } catch {
                  // Ignore localStorage quota
                }
              }}
              onClearAudio={() => {
                const next = { ...customAudioMap };
                delete next[currentShlok.id];
                setCustomAudioMap(next);
                try {
                  localStorage.setItem('pushtimarg_daily_shlok_audio', JSON.stringify(next));
                } catch {
                  // Ignore localStorage quota
                }
              }}
              itemTitle={currentShlok.titleDevanagari}
            />

            <div className="flex items-center justify-end pt-3 border-t border-[#C59B27]/20">
              <button
                type="button"
                onClick={() => setIsCustomAudioModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0B6E64] text-white text-xs font-bold font-devanagari hover:bg-[#08524B] transition cursor-pointer"
              >
                पूर्ण / बंद करें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
