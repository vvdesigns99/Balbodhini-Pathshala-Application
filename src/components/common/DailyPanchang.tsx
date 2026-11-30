import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Compass,
  CheckCircle2,
  AlertCircle,
  Music,
  BookOpen,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon } from './DevotionalMotif';
import { calculatePanchang, CHOGHADIYA_INFO, ChoghadiyaSlot, AshtayamSevaSlot } from '../../utils/panchangService';
import { devotionalAudioEngine } from '../../utils/audioEngine';
import { useApp } from '../../context/AppContext';

export const DailyPanchang: React.FC = () => {
  const { voicePersona, setActiveTab, setActiveLesson, lessons } = useApp();
  
  // Selected date state (defaults to today)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [expandedSection, setExpandedSection] = useState<'none' | 'choghadiya' | 'ashtayam'>('none');
  const [choghadiyaViewMode, setChoghadiyaViewMode] = useState<'day' | 'night'>('day');

  // Compute Panchang data reactively
  const panchang = useMemo(() => calculatePanchang(selectedDate), [selectedDate]);

  // Is selected date today?
  const isToday = useMemo(() => {
    const today = new Date();
    return (
      selectedDate.getDate() === today.getDate() &&
      selectedDate.getMonth() === today.getMonth() &&
      selectedDate.getFullYear() === today.getFullYear()
    );
  }, [selectedDate]);

  // Auto-set choghadiya view mode to day/night based on current hour if looking at today
  useEffect(() => {
    if (isToday) {
      const hours = new Date().getHours();
      setChoghadiyaViewMode(hours >= 6 && hours < 18 ? 'day' : 'night');
    }
  }, [isToday]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (isAudioPlaying) {
        devotionalAudioEngine.stopSpeaking();
      }
    };
  }, [isAudioPlaying]);

  // Handle date shifts
  const handleShiftDate = (days: number) => {
    if (isAudioPlaying) {
      devotionalAudioEngine.stopSpeaking();
      setIsAudioPlaying(false);
    }
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + days);
      return next;
    });
  };

  const handleSetToday = () => {
    if (isAudioPlaying) {
      devotionalAudioEngine.stopSpeaking();
      setIsAudioPlaying(false);
    }
    setSelectedDate(new Date());
  };

  // Audio narration of the day's panchang
  const handlePlayPanchangAudio = async () => {
    if (isAudioPlaying) {
      devotionalAudioEngine.stopSpeaking();
      setIsAudioPlaying(false);
      return;
    }

    setIsAudioPlaying(true);
    devotionalAudioEngine.playTempleBellChime();

    // Map voice persona to curated voice ID
    let targetVoiceId = 'vaani';
    if (voicePersona === 'keshav' || voicePersona === 'acharya' || voicePersona === 'male') {
      targetVoiceId = 'keshav';
    } else if (voicePersona === 'madhav') {
      targetVoiceId = 'madhav';
    } else if (voicePersona === 'meera' || voicePersona === 'didi') {
      targetVoiceId = 'meera';
    }

    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: panchang.sankalpaText,
          voiceId: targetVoiceId,
          readingMode: 'recitation',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.audioUrl) {
          devotionalAudioEngine.playAudioUrl(data.audioUrl, () => {
            setIsAudioPlaying(false);
          });
          return;
        }
      }
    } catch {
      // Server not reachable or fallback
    }

    setTimeout(() => {
      devotionalAudioEngine.speakDevanagari(
        panchang.sankalpaText,
        voicePersona || 'vaani',
        0.92,
        'paath_shloka',
        () => {
          setIsAudioPlaying(false);
        }
      );
    }, 280);
  };

  // Quick navigation to Yamunashtak for Nitya Paath
  const handleGoToNityaPaath = () => {
    const yamunashtak = lessons.find(
      (l) => l.title.includes('यमुनाष्टक') || l.id === 'lesson-1-1' || l.sectionId === '2'
    );
    if (yamunashtak) {
      setActiveLesson(yamunashtak);
      setActiveTab('learn');
    } else {
      setActiveTab('learn');
    }
  };

  const currentChoghadiyaInfo = CHOGHADIYA_INFO[panchang.currentChoghadiya.type];

  return (
    <div className="bg-white rounded-[32px] border-2 border-[#D4AF37]/35 shadow-lg overflow-hidden relative">
      {/* Decorative subtle background elements */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-[#D4AF37]/10 rounded-bl-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-[#1A535C]/5 rounded-tr-[90px] pointer-events-none" />
      
      {/* Subtle corner MorPankh watermark */}
      <div className="absolute -bottom-2 -right-2 opacity-[0.07] pointer-events-none">
        <MorPankhIcon size={130} className="text-[#0F3460]" />
      </div>

      <div className="p-5 sm:p-7 relative z-10 space-y-5">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-[#E4E3E0]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDFBF7] border border-[#D4AF37]/50 text-xs font-bold text-[#0F3460]">
              <TilakIcon size={14} className="text-[#F2994A]" />
              <span className="font-devanagari tracking-wide text-[#F2994A]">
                पुष्टिमार्गीय नित्य पंचांग
              </span>
              <span className="text-[10px] text-[#1A535C] font-mono px-1.5 py-0.5 rounded-full bg-[#1A535C]/10">
                IST / श्रीनाथद्वारा
              </span>
            </div>
            
            <h3 className="text-xl sm:text-2xl font-bold text-[#0F3460] font-devanagari flex items-center gap-2">
              <span>दैनिक पंचांग व शुभ चौघड़िया</span>
            </h3>
            
            <p className="text-xs sm:text-sm text-[#1A535C] font-medium font-devanagari">
              श्रीजी सेवा, नित्य नियम पाठ एवं शुभ मुहूर्त निर्धारण
            </p>
          </div>

          {/* Date controls and Audio pronouncement button */}
          <div className="flex items-center gap-2 self-start sm:self-center">
            {/* Audio Pronouncement Button */}
            <button
              onClick={handlePlayPanchangAudio}
              className={`px-3.5 py-2 rounded-full font-devanagari font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                isAudioPlaying
                  ? 'bg-[#F2994A] text-white animate-pulse'
                  : 'bg-[#FDFBF7] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#0F3460]'
              }`}
              title="आज के पंचांग का सस्वर श्रवण करें"
            >
              {isAudioPlaying ? (
                <>
                  <VolumeX size={15} />
                  <span>विराम दें</span>
                </>
              ) : (
                <>
                  <Volume2 size={15} className="text-[#F2994A]" />
                  <span>पंचांग वाणी</span>
                </>
              )}
            </button>

            {/* Date Navigator */}
            <div className="flex items-center bg-[#FDFBF7] border border-[#D4AF37]/40 rounded-full p-1 shadow-xs">
              <button
                onClick={() => handleShiftDate(-1)}
                className="w-7 h-7 rounded-full hover:bg-[#D4AF37]/20 flex items-center justify-center text-[#0F3460] transition cursor-pointer"
                title="पिछला दिन (Previous Day)"
              >
                <ChevronLeft size={16} />
              </button>
              
              <button
                onClick={handleSetToday}
                className={`px-3 py-1 rounded-full text-xs font-devanagari font-bold transition cursor-pointer ${
                  isToday
                    ? 'bg-[#0F3460] text-white'
                    : 'text-[#0F3460] hover:bg-[#D4AF37]/20'
                }`}
                title="आज का पंचांग"
              >
                {isToday ? 'आज' : 'आज पर आएँ'}
              </button>

              <button
                onClick={() => handleShiftDate(1)}
                className="w-7 h-7 rounded-full hover:bg-[#D4AF37]/20 flex items-center justify-center text-[#0F3460] transition cursor-pointer"
                title="अगला दिन (Next Day)"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Pushtimarg Utsav Banner (if active) */}
        {panchang.pushtimargUtsav && (
          <div className="bg-gradient-to-r from-[#D4AF37]/20 via-[#F2994A]/15 to-[#D4AF37]/20 border-2 border-[#D4AF37]/60 rounded-2xl p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F2994A] text-white flex items-center justify-center shrink-0 shadow-xs">
                <LotusIcon size={20} className="text-white" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#D35400] bg-white/80 px-2 py-0.5 rounded-full">
                  विशेष पुष्टिमार्गीय उत्सव / पर्व
                </span>
                <h4 className="text-base sm:text-lg font-bold text-[#0F3460] font-devanagari mt-0.5">
                  {panchang.pushtimargUtsav}
                </h4>
                <p className="text-xs text-[#1A535C] font-medium font-devanagari line-clamp-1">
                  {panchang.pushtimargSevaSpecial}
                </p>
              </div>
            </div>
            <button
              onClick={handleGoToNityaPaath}
              className="hidden sm:flex shrink-0 px-3 py-1.5 bg-[#0F3460] hover:bg-[#1A535C] text-white text-xs font-devanagari font-bold rounded-full transition shadow-xs items-center gap-1.5 cursor-pointer"
            >
              <BookOpen size={13} />
              <span>पाठ प्रारंभ</span>
            </button>
          </div>
        )}

        {/* 3 Core Primary Panchang Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          
          {/* Card 1: Tithi & Paksha (तिथि) */}
          <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/35 shadow-xs hover:border-[#D4AF37]/70 transition space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#F2994A] font-devanagari flex items-center gap-1">
                <CalendarIcon size={14} />
                <span>तिथि एवं पक्ष (Tithi)</span>
              </span>
              <span className="text-[11px] font-semibold text-[#1A535C] px-2 py-0.5 rounded-full bg-[#1A535C]/10 font-devanagari">
                {panchang.hindiDayName}
              </span>
            </div>

            <div>
              <div className="text-xl sm:text-2xl font-bold text-[#0F3460] font-devanagari leading-tight">
                {panchang.tithiName}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#1A535C] font-devanagari mt-0.5">
                {panchang.paksha} • {panchang.hindiMaas} मास
              </div>
            </div>

            <div className="pt-2 border-t border-[#D4AF37]/20 flex items-center justify-between text-[11px] text-[#2D3436]/80 font-devanagari">
              <span>वि. संवत्: <strong className="text-[#0F3460] font-mono">{panchang.vikramSamvat}</strong></span>
              <span>ऋतु: <strong className="text-[#0F3460]">{panchang.ritu}</strong></span>
            </div>
          </div>

          {/* Card 2: Nakshatra & Yoga (नक्षत्र) */}
          <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/35 shadow-xs hover:border-[#D4AF37]/70 transition space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#1A535C] font-devanagari flex items-center gap-1">
                <Compass size={14} />
                <span>नक्षत्र एवं योग (Nakshatra)</span>
              </span>
              <span className="text-[11px] font-semibold text-[#0F3460] px-2 py-0.5 rounded-full bg-[#D4AF37]/20 font-devanagari">
                स्वामी: {panchang.nakshatraLord}
              </span>
            </div>

            <div>
              <div className="text-xl sm:text-2xl font-bold text-[#0F3460] font-devanagari leading-tight">
                {panchang.nakshatra}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#1A535C] font-devanagari mt-0.5">
                योग: {panchang.yoga} • करण: {panchang.karana}
              </div>
            </div>

            <div className="pt-2 border-t border-[#D4AF37]/20 flex items-center justify-between text-[11px] text-[#2D3436]/80 font-devanagari">
              <span className="flex items-center gap-1">
                <Sun size={12} className="text-[#F2994A]" />
                <span>सूर्योदय: 06:00 AM</span>
              </span>
              <span className="flex items-center gap-1">
                <Moon size={12} className="text-[#0F3460]" />
                <span>सूर्यास्त: 06:30 PM</span>
              </span>
            </div>
          </div>

          {/* Card 3: Auspicious Choghadiya for Pushtimarg Rituals (शुभ चौघड़िया) */}
          <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-2xl border-2 border-[#1A535C]/35 shadow-xs hover:border-[#1A535C] transition space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#0F3460] font-devanagari flex items-center gap-1">
                <Clock size={14} className="text-[#1A535C]" />
                <span>वर्तमान चौघड़िया (Choghadiya)</span>
              </span>
              
              {/* Quality badge */}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${currentChoghadiyaInfo.badgeColor}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
                <span>{currentChoghadiyaInfo.hindiName} ({currentChoghadiyaInfo.quality})</span>
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl sm:text-2xl font-bold text-[#0F3460] font-devanagari">
                  {panchang.currentChoghadiya.hindiName} वेला
                </span>
                <span className="text-xs font-mono font-bold text-[#1A535C] bg-[#1A535C]/10 px-2 py-0.5 rounded-md">
                  {panchang.currentChoghadiya.startTime} - {panchang.currentChoghadiya.endTime}
                </span>
              </div>
              <p className="text-xs text-[#2D3436]/85 font-medium font-devanagari mt-1 line-clamp-2">
                {panchang.currentChoghadiya.pushtimargSevaGuide}
              </p>
            </div>

            {/* Upcoming Auspicious Slot reminder */}
            <div className="pt-2 border-t border-[#D4AF37]/20 flex items-center justify-between text-[11px] font-devanagari">
              <span className="text-[#1A535C] font-medium">आगामी शुभ समय:</span>
              <span className="font-bold text-[#D35400] font-mono">
                {panchang.nextAuspiciousChoghadiya?.hindiName} ({panchang.nextAuspiciousChoghadiya?.startTime})
              </span>
            </div>
          </div>

        </div>

        {/* Current Ashtayam Seva & Raag Guidance Bar */}
        <div className="bg-[#FDFBF7] p-4 rounded-2xl border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F3460] text-[#FDFBF7] flex items-center justify-center shrink-0">
              <Music size={17} className="text-[#F2994A]" />
            </div>
            <div>
              <div className="font-bold text-[#0F3460] font-devanagari flex items-center gap-1.5">
                <span>अष्टयाम सेवा राग:</span>
                <span className="text-[#F2994A]">{panchang.todaysRaag}</span>
              </div>
              <div className="text-[11px] text-[#1A535C] font-devanagari mt-0.5">
                {panchang.currentAshtayam ? (
                  <span>
                    वर्तमान दर्शन काल: <strong className="text-[#0F3460]">{panchang.currentAshtayam.hindiName}</strong> ({panchang.currentAshtayam.startTime} - {panchang.currentAshtayam.endTime})
                  </span>
                ) : (
                  <span>
                    अनुशंसा: {panchang.pushtimargSevaSpecial}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* Expand Choghadiya Table Button */}
            <button
              onClick={() =>
                setExpandedSection(expandedSection === 'choghadiya' ? 'none' : 'choghadiya')
              }
              className={`px-3 py-1.5 rounded-full font-devanagari font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border ${
                expandedSection === 'choghadiya'
                  ? 'bg-[#0F3460] text-white border-[#0F3460]'
                  : 'bg-white text-[#0F3460] border-[#D4AF37]/50 hover:bg-[#D4AF37]/15'
              }`}
            >
              <Clock size={13} />
              <span>सम्पूर्ण चौघड़िया</span>
              {expandedSection === 'choghadiya' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {/* Expand Ashtayam Timings Button */}
            <button
              onClick={() =>
                setExpandedSection(expandedSection === 'ashtayam' ? 'none' : 'ashtayam')
              }
              className={`px-3 py-1.5 rounded-full font-devanagari font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border ${
                expandedSection === 'ashtayam'
                  ? 'bg-[#1A535C] text-white border-[#1A535C]'
                  : 'bg-white text-[#1A535C] border-[#1A535C]/40 hover:bg-[#1A535C]/10'
              }`}
            >
              <LotusIcon size={13} className="text-current" />
              <span>अष्टयाम सेवा समय</span>
              {expandedSection === 'ashtayam' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        {/* Expandable Section 1: Full Choghadiya Timetable (दिन एवं रात्रि) */}
        {expandedSection === 'choghadiya' && (
          <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-2xl border-2 border-[#D4AF37]/45 space-y-3.5 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-[#E4E3E0]">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-[#F2994A]" />
                <h4 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari">
                  {panchang.hindiDayName} - चौघड़िया सारणी (Choghadiya Timetable)
                </h4>
              </div>

              {/* Day / Night Toggle */}
              <div className="inline-flex rounded-full bg-white p-1 border border-[#D4AF37]/40 text-xs font-devanagari font-bold">
                <button
                  onClick={() => setChoghadiyaViewMode('day')}
                  className={`px-3 py-1 rounded-full flex items-center gap-1.5 transition cursor-pointer ${
                    choghadiyaViewMode === 'day'
                      ? 'bg-[#F2994A] text-white shadow-xs'
                      : 'text-[#0F3460] hover:text-[#F2994A]'
                  }`}
                >
                  <Sun size={13} />
                  <span>दिन का चौघड़िया (06:00 AM - 06:30 PM)</span>
                </button>
                <button
                  onClick={() => setChoghadiyaViewMode('night')}
                  className={`px-3 py-1 rounded-full flex items-center gap-1.5 transition cursor-pointer ${
                    choghadiyaViewMode === 'night'
                      ? 'bg-[#0F3460] text-white shadow-xs'
                      : 'text-[#0F3460] hover:text-[#1A535C]'
                  }`}
                >
                  <Moon size={13} />
                  <span>रात्रि का चौघड़िया (06:30 PM - 06:00 AM)</span>
                </button>
              </div>
            </div>

            {/* Choghadiya Slots Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(choghadiyaViewMode === 'day' ? panchang.dayChoghadiyas : panchang.nightChoghadiyas).map(
                (slot, idx) => {
                  const info = CHOGHADIYA_INFO[slot.type];
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border transition flex flex-col justify-between space-y-1.5 ${
                        slot.isCurrent && isToday
                          ? 'border-2 border-[#1A535C] bg-white ring-2 ring-[#1A535C]/20 shadow-md'
                          : `${info.bgColor} border-[#D4AF37]/30 hover:border-[#D4AF37]/60`
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#0F3460] font-devanagari flex items-center gap-1">
                          <span>{slot.hindiName}</span>
                          {slot.isCurrent && isToday && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#1A535C] text-white font-mono">
                              वर्तमान
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${info.badgeColor}`}
                        >
                          {info.quality}
                        </span>
                      </div>

                      <div className="font-mono text-xs font-bold text-[#1A535C]">
                        {slot.startTime} - {slot.endTime}
                      </div>

                      <p className="text-[11px] text-[#2D3436]/75 font-devanagari line-clamp-2">
                        {slot.pushtimargSevaGuide}
                      </p>

                      <div className="text-[10px] text-[#2D3436]/60 pt-1 border-t border-black/5 flex justify-between font-devanagari">
                        <span>ग्रह: {slot.rulingPlanet.split(' ')[0]}</span>
                        <span className={slot.isAuspicious ? 'text-emerald-700 font-bold' : 'text-rose-700'}>
                          {slot.isAuspicious ? 'सेवा अनुशंसित' : 'नाम स्मरण'}
                        </span>
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* Quick Choghadiya legend guide */}
            <div className="pt-2 text-[11px] text-[#1A535C] font-devanagari flex flex-wrap items-center gap-4 bg-white/70 p-2.5 rounded-xl border border-[#D4AF37]/25">
              <span className="font-bold text-[#0F3460]">चौघड़िया प्रभाव:</span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>अमृत, शुभ, लाभ = <strong>शुभ / श्रेष्ठ (Seva & Paath)</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                <span>चल = <strong>सामान्य (Darshan & Travel)</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>रोग, काल, उद्वेग = <strong>त्याज्य (केवल नामस्मरण)</strong></span>
              </span>
            </div>
          </div>
        )}

        {/* Expandable Section 2: Pushtimarg Ashtayam Seva Schedule */}
        {expandedSection === 'ashtayam' && (
          <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-2xl border-2 border-[#1A535C]/35 space-y-3.5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-[#E4E3E0]">
              <div className="flex items-center gap-2">
                <LotusIcon size={18} className="text-[#1A535C]" />
                <h4 className="font-bold text-[#0F3460] text-sm sm:text-base font-devanagari">
                  पुष्टिमार्ग अष्टयाम सेवा व दर्शन क्रम (Shrinathji Ashtayam Seva)
                </h4>
              </div>
              <span className="text-xs text-[#1A535C] font-devanagari font-bold bg-[#1A535C]/10 px-2.5 py-1 rounded-full">
                ८ पहर सेवा भाव
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {panchang.ashtayamSeva.map((seva, idx) => (
                <div
                  key={seva.id}
                  className={`p-3.5 rounded-xl border transition space-y-2 ${
                    seva.isCurrent && isToday
                      ? 'border-2 border-[#F2994A] bg-white ring-2 ring-[#F2994A]/25 shadow-md'
                      : 'bg-white border-[#D4AF37]/30 hover:border-[#1A535C]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#0F3460] font-devanagari flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#1A535C]/10 text-[#1A535C] text-[10px] flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      <span>{seva.hindiName}</span>
                    </span>
                    {seva.isCurrent && isToday && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F2994A] text-white">
                        वर्तमान समय
                      </span>
                    )}
                  </div>

                  <div className="font-mono text-xs font-bold text-[#F2994A]">
                    {seva.startTime} - {seva.endTime}
                  </div>

                  <p className="text-[11px] text-[#2D3436]/80 font-devanagari leading-snug">
                    {seva.bhavDescription}
                  </p>

                  <div className="pt-2 border-t border-[#D4AF37]/20 text-[10px] space-y-1 font-devanagari">
                    <div className="text-[#1A535C] font-semibold flex items-center gap-1">
                      <Music size={11} />
                      <span>{seva.recommendedRaag}</span>
                    </div>
                    <div className="text-[#0F3460]/75 italic">
                      "{seva.kirtanBhav}"
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#1A535C]/5 p-3 rounded-xl text-xs text-[#1A535C] font-devanagari flex items-start gap-2">
              <Info size={15} className="shrink-0 text-[#1A535C] mt-0.5" />
              <span>
                <strong>पुष्टिमार्ग सेवा भाव:</strong> अष्टयाम सेवा में ठाकुरजी के विविध भावों की सेवा होती है। इन समयों पर नित्य स्तोत्र पाठ, यमुनाष्टक, मंगलाचरण एवं कीर्तन का श्रवण करना अनंत फलदायी माना गया है।
              </span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
