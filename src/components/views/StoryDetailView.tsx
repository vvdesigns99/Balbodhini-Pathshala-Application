import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ChevronLeft,
  Headphones,
  BookOpen,
  Sparkles,
  Heart,
  Bookmark,
  Share2,
  Type,
  Maximize2,
  Play,
  Pause,
  CheckCircle2,
  Volume2,
  Mic,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon, PichwaiBorderDivider } from '../common/DevotionalMotif';
import { VOICE_OPTIONS } from '../../utils/audioEngine';

export const StoryDetailView: React.FC = () => {
  const {
    activeStory,
    setActiveStory,
    isFavourite,
    toggleFavourite,
    playTrack,
    currentTrack,
    isPlaying,
    togglePlayPause,
    isBookmarked,
    toggleBookmark,
    voicePersona,
    setVoicePersona,
    playbackSpeed,
    setPlaybackSpeed,
    isTanpuraActive,
    toggleTanpura,
    activeSpokenChunk,
    setIsPlayerModalOpen,
  } = useApp();

  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('normal');

  if (!activeStory) return null;

  const isFav = isFavourite(activeStory.id);
  const bookmarked = isBookmarked(activeStory.id);
  const isThisAudioPlaying = currentTrack?.id === activeStory.id && isPlaying;
  const isThisTrackActive = currentTrack?.id === activeStory.id;

  const handlePlayStoryAudio = () => {
    playTrack({
      id: activeStory.id,
      title: activeStory.titleDevanagari,
      subtitle: activeStory.categoryTitle,
      audioUrl: activeStory.audioUrl,
      durationSeconds: activeStory.audioDurationSeconds,
      category: activeStory.categoryTitle,
      coverImage: activeStory.coverArtwork,
      text: activeStory.storyTextHindi,
      type: 'story',
    });
  };

  const getFontSizeClass = () => {
    if (fontSize === 'huge') return 'text-lg sm:text-xl leading-loose';
    if (fontSize === 'large') return 'text-base sm:text-lg leading-relaxed';
    return 'text-sm sm:text-base leading-relaxed';
  };

  // Helper to highlight sentences or paragraph parts
  const renderStoryParagraphs = () => {
    const paragraphs = activeStory.storyTextHindi.split('\n\n');
    return paragraphs.map((p, pIdx) => {
      // Split paragraph by danda (।) or full stop to detect spoken chunk match
      const sentences = p.split(/(?<=[|।?!])/g);

      return (
        <p key={pIdx} className="mb-4 leading-relaxed">
          {sentences.map((sentence, sIdx) => {
            const trimmedSentence = sentence.trim();
            const isSentenceSpoken =
              isThisAudioPlaying &&
              activeSpokenChunk &&
              trimmedSentence.length > 3 &&
              (activeSpokenChunk.includes(trimmedSentence.substring(0, 15)) ||
                trimmedSentence.includes(activeSpokenChunk.substring(0, 15)));

            return (
              <span
                key={sIdx}
                className={`transition-colors duration-300 rounded px-1 ${
                  isSentenceSpoken
                    ? 'bg-[#F2994A]/25 text-[#78350F] font-bold ring-1 ring-[#F2994A]/40'
                    : ''
                }`}
              >
                {sentence}
              </span>
            );
          })}
        </p>
      );
    });
  };

  return (
    <div className="space-y-5 pb-28 animate-in fade-in duration-150">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between py-1">
        <button
          onClick={() => setActiveStory(null)}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#102A43] hover:text-[#0B6E64] transition cursor-pointer"
        >
          <ChevronLeft size={18} />
          <span>कथा सूची पर वापस जाएँ</span>
        </button>

        <div className="flex items-center space-x-2">
          {/* Font Size Adjuster */}
          <button
            onClick={() => {
              if (fontSize === 'normal') setFontSize('large');
              else if (fontSize === 'large') setFontSize('huge');
              else setFontSize('normal');
            }}
            className="px-2.5 py-1 rounded-full bg-white border border-[#C59B27]/30 text-xs font-bold text-[#102A43] hover:bg-[#FAF7F2] transition cursor-pointer"
            title="अक्षर का आकार बदलें"
          >
            <span className="text-xs">अ</span>
            <span className="text-sm font-black">अ</span>
          </button>

          {/* Bookmark Button */}
          <button
            onClick={() => toggleBookmark(activeStory.id)}
            className={`p-2 rounded-full border transition cursor-pointer ${
              bookmarked
                ? 'bg-[#E67E22]/15 border-[#E67E22] text-[#E67E22]'
                : 'bg-white border-[#C59B27]/30 text-[#102A43]/70 hover:text-[#102A43]'
            }`}
            title="बुकमार्क"
          >
            <Bookmark size={16} className={bookmarked ? 'fill-current' : ''} />
          </button>

          {/* Favourite Button */}
          <button
            onClick={() => toggleFavourite(activeStory.id)}
            className={`p-2 rounded-full border transition cursor-pointer ${
              isFav
                ? 'bg-[#D9777F]/15 border-[#D9777F] text-[#D9777F]'
                : 'bg-white border-[#C59B27]/30 text-[#102A43]/70 hover:text-[#102A43]'
            }`}
            title="पसंदीदा"
          >
            <Heart size={16} className={isFav ? 'fill-current' : ''} />
          </button>
        </div>
      </div>

      {/* Story Cover Artwork & Title Banner */}
      <div className="rounded-3xl bg-[#102A43] border border-[#C59B27]/40 shadow-xl overflow-hidden text-[#FAF7F2]">
        <div className="relative h-48 sm:h-64 w-full bg-[#0B1E32]">
          <img
            src={activeStory.coverArtwork}
            alt={activeStory.titleDevanagari}
            className="w-full h-full object-cover opacity-90"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102A43] via-[#102A43]/40 to-transparent flex flex-col justify-end p-5">
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#C59B27]/90 text-[#102A43] font-bold uppercase tracking-wider">
                {activeStory.categoryTitle}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white">
                {activeStory.ageGroup}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-devanagari text-[#FAF7F2]">
              {activeStory.titleDevanagari}
            </h1>
            <p className="text-xs sm:text-sm text-[#FAF7F2]/80 mt-0.5">
              {activeStory.subtitle}
            </p>
          </div>
        </div>

        {/* Audio Narration Action Bar with Voice & Tanpura Controls */}
        <div className="p-3.5 bg-[#0B253D] border-t border-[#C59B27]/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={isThisAudioPlaying ? togglePlayPause : handlePlayStoryAudio}
                className="w-11 h-11 rounded-full bg-[#E67E22] hover:bg-[#D35400] text-white flex items-center justify-center shadow-lg transition cursor-pointer shrink-0"
              >
                {isThisAudioPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </button>
              <div>
                <p className="text-xs font-bold font-devanagari text-[#FAF7F2] flex items-center gap-1.5">
                  <span>{isThisAudioPlaying ? 'कथा वाचन चालू है...' : 'शुद्ध भारतीय स्वर में कथा सुनें'}</span>
                  {isThisAudioPlaying && (
                    <span className="inline-block w-2 h-2 rounded-full bg-[#F2994A] animate-ping" />
                  )}
                </p>
                <p className="text-[10px] text-[#FAF7F2]/70">
                  समय: {Math.round(activeStory.audioDurationSeconds / 60)} मिनट • शुद्ध देवनागरी उच्चारण
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Tanpura Toggle */}
              <button
                onClick={toggleTanpura}
                className={`p-2 rounded-full border text-xs transition cursor-pointer ${
                  isTanpuraActive
                    ? 'bg-[#F2994A] border-[#F2994A] text-white'
                    : 'bg-white/10 border-white/20 text-[#FAF7F2]/80 hover:text-white'
                }`}
                title={isTanpuraActive ? 'तानपूरा बंद करें' : 'तानपूरा चालू करें (Tanpura Drone)'}
              >
                <Volume2 size={16} />
              </button>

              {/* Full Player Modal Button */}
              {isThisTrackActive && (
                <button
                  onClick={() => setIsPlayerModalOpen(true)}
                  className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-[#D4AF37] border border-[#D4AF37]/40 cursor-pointer"
                >
                  विस्तृत प्लेयर
                </button>
              )}
            </div>
          </div>

          {/* Voice Persona Selector Buttons (Acharya, Didi, Balak) */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 overflow-x-auto">
            <span className="text-[10px] text-[#D4AF37] font-bold shrink-0 flex items-center gap-1">
              <Mic size={12} />
              <span>स्वर शैली:</span>
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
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
                      if (isThisAudioPlaying) {
                        handlePlayStoryAudio();
                      }
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#D4AF37] text-[#0F3460] shadow'
                        : 'bg-white/10 text-[#FAF7F2]/80 hover:bg-white/20'
                    }`}
                  >
                    {v.hindiName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Story Content - Devotional Parchment Mode */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFDF9] border border-[#C59B27]/30 shadow-md space-y-6">
        {/* Story Text with Active Highlighting */}
        <div className={`font-devanagari text-[#102A43] ${getFontSizeClass()}`}>
          {renderStoryParagraphs()}
        </div>

        {/* Moral / Sanskar Shiksha Highlight Box */}
        {activeStory.moralHindi && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#FAF3E3] to-[#FFF9EE] border-2 border-[#C59B27]/50 space-y-2 shadow-sm">
            <div className="flex items-center space-x-2 text-[#C59B27]">
              <Sparkles size={18} />
              <h4 className="font-bold text-sm sm:text-base font-devanagari text-[#102A43]">
                बाल संस्कार शिक्षा (Moral Takeaway):
              </h4>
            </div>
            <p className="text-xs sm:text-sm font-devanagari text-[#102A43] font-medium leading-relaxed">
              {activeStory.moralHindi}
            </p>
          </div>
        )}

        {/* Author / Tradition Source Reference */}
        <div className="pt-2 border-t border-[#C59B27]/20 flex items-center justify-between text-xs text-[#1E293B]/60">
          <span>स्रोत: {activeStory.authorSource}</span>
          <span className="text-[#0B6E64] font-semibold">पुष्टिमार्ग बाल संस्कार</span>
        </div>
      </div>
    </div>
  );
};

