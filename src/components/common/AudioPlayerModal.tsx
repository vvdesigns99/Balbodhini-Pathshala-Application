import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Play,
  Pause,
  ChevronDown,
  SkipBack,
  SkipForward,
  RotateCcw,
  RotateCw,
  Heart,
  Download,
  Check,
  Moon,
  Volume2,
  ListMusic,
  Share2,
  Sparkles,
  Info,
  Mic,
  VolumeX,
  Loader2,
  WifiOff,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon, PichwaiBorderDivider } from './DevotionalMotif';
import { VOICE_OPTIONS } from '../../utils/audioEngine';

export const AudioPlayerModal: React.FC = () => {
  const {
    isPlayerModalOpen,
    setIsPlayerModalOpen,
    currentTrack,
    isPlaying,
    togglePlayPause,
    currentTime,
    duration,
    seekTo,
    skipTenSeconds,
    playNextTrack,
    playPreviousTrack,
    playbackSpeed,
    setPlaybackSpeed,
    voicePersona,
    setVoicePersona,
    activeSpokenChunk,
    activeSpokenChunkIndex,
    totalSpokenChunks,
    testVoiceSample,
    isTanpuraActive,
    toggleTanpura,
    sleepTimerMinutes,
    setSleepTimer,
    isFavourite,
    toggleFavourite,
    isDownloaded,
    isCaching,
    downloadTrack,
    deleteDownload,
    activeVerseIndex,
    queue,
    playTrack,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'lyrics' | 'voice' | 'bhavarth' | 'queue'>('lyrics');
  const [voiceGenderFilter, setVoiceGenderFilter] = useState<'all' | 'female' | 'male'>('all');
  const [showSleepTimerModal, setShowSleepTimerModal] = useState(false);

  if (!isPlayerModalOpen || !currentTrack) return null;

  const isFav = isFavourite(currentTrack.id);
  const downloaded = isDownloaded(currentTrack.id);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F3460]/95 backdrop-blur-2xl flex flex-col text-[#FDFBF7] animate-in fade-in duration-200">
      {/* Top Header Bar */}
      <div className="p-4 flex items-center justify-between border-b border-[#D4AF37]/20">
        <button
          id="player-close-btn"
          onClick={() => setIsPlayerModalOpen(false)}
          className="p-2.5 rounded-full hover:bg-white/10 text-[#FDFBF7] transition cursor-pointer"
          aria-label="नीचे करें (Minimize)"
        >
          <ChevronDown size={24} />
        </button>

        <div className="text-center">
          <span className="text-[11px] uppercase tracking-widest text-[#D4AF37] font-bold flex items-center justify-center space-x-1">
            <TilakIcon size={12} className="text-[#F2994A]" />
            <span>पुष्टिमार्ग दिव्य श्रवण</span>
          </span>
          <p className="text-xs text-[#FDFBF7]/80 font-devanagari font-medium">{currentTrack.category}</p>
        </div>

        <div className="flex items-center space-x-1.5">
          {/* Tanpura Drone Toggle */}
          <button
            id="player-tanpura-toggle"
            onClick={toggleTanpura}
            className={`p-2.5 rounded-full transition cursor-pointer ${
              isTanpuraActive
                ? 'bg-[#F2994A] text-white shadow-lg'
                : 'hover:bg-white/10 text-[#FDFBF7]/80'
            }`}
            title={isTanpuraActive ? 'तानपूरा चालू है (Tanpura Active)' : 'तानपूरा आरंभ करें (Start Tanpura)'}
          >
            <Volume2 size={18} />
          </button>

          {/* Sleep Timer */}
          <button
            id="player-sleep-timer-btn"
            onClick={() => setShowSleepTimerModal(!showSleepTimerModal)}
            className={`p-2.5 rounded-full transition cursor-pointer ${
              sleepTimerMinutes ? 'bg-[#1A535C] text-white' : 'hover:bg-white/10 text-[#FDFBF7]/80'
            }`}
            title="विश्राम टाइमर (Sleep Timer)"
          >
            <Moon size={18} />
          </button>
        </div>
      </div>

      {/* Sleep Timer Dropdown Modal */}
      {showSleepTimerModal && (
        <div className="absolute top-16 right-4 z-50 bg-[#0F3460] border-2 border-[#D4AF37]/50 rounded-[20px] p-3.5 shadow-2xl space-y-2 text-sm">
          <p className="text-xs text-[#D4AF37] font-bold border-b border-white/10 pb-1">
            विश्राम टाइमर (Sleep Timer)
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[5, 10, 15, 30, 45, 60].map((mins) => (
              <button
                key={mins}
                onClick={() => {
                  setSleepTimer(mins);
                  setShowSleepTimerModal(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                  sleepTimerMinutes === mins
                    ? 'bg-[#F2994A] text-white'
                    : 'bg-white/10 hover:bg-white/20 text-[#FDFBF7]'
                }`}
              >
                {mins} मिनट
              </button>
            ))}
          </div>
          {sleepTimerMinutes && (
            <button
              onClick={() => {
                setSleepTimer(null);
                setShowSleepTimerModal(false);
              }}
              className="w-full text-center text-xs text-red-300 hover:text-red-200 pt-1 cursor-pointer font-medium"
            >
              टाइमर बंद करें
            </button>
          )}
        </div>
      )}

      {/* Main Content Area: Artwork / Synchronized Lyrics / Voice Persona / Queue */}
      <div className="flex-1 overflow-y-auto px-4 py-3 max-w-lg mx-auto w-full flex flex-col justify-between">
        {/* Switch Tabs (गीत / श्लोक, स्वर/वाणी, भावार्थ, कतार) */}
        <div className="flex items-center justify-center space-x-1 p-1 bg-white/10 rounded-full border border-white/15 mb-3">
          <button
            onClick={() => setActiveTab('lyrics')}
            className={`flex-1 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition cursor-pointer ${
              activeTab === 'lyrics'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'text-[#FDFBF7]/75 hover:text-white'
            }`}
          >
            पाठ / श्लोक
          </button>
          <button
            onClick={() => setActiveTab('voice')}
            className={`flex-1 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition cursor-pointer ${
              activeTab === 'voice'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'text-[#FDFBF7]/75 hover:text-white'
            }`}
          >
            स्वर / वाणी
          </button>
          <button
            onClick={() => setActiveTab('bhavarth')}
            className={`flex-1 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition cursor-pointer ${
              activeTab === 'bhavarth'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'text-[#FDFBF7]/75 hover:text-white'
            }`}
          >
            भावार्थ
          </button>
          <button
            onClick={() => setActiveTab('queue')}
            className={`flex-1 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition cursor-pointer ${
              activeTab === 'queue'
                ? 'bg-[#1A535C] text-white shadow-xs'
                : 'text-[#FDFBF7]/75 hover:text-white'
            }`}
          >
            कतार ({queue.length})
          </button>
        </div>

        {/* Tab 1: Synchronized Verses / Lyrics */}
        {activeTab === 'lyrics' && (
          <div className="flex-1 flex flex-col justify-center my-2 space-y-3">
            {/* Center Devotional Disc Artwork */}
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 mx-auto rounded-[28px] p-1 bg-gradient-to-tr from-[#D4AF37] via-[#F2994A] to-[#1A535C] shadow-2xl">
              <div className="w-full h-full rounded-[24px] bg-[#0F3460] overflow-hidden relative flex items-center justify-center">
                {currentTrack.coverImage ? (
                  <img
                    src={currentTrack.coverImage}
                    alt={currentTrack.title}
                    className="w-full h-full object-cover opacity-90"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <MorPankhIcon size={70} className="text-[#1A535C]" />
                )}
                {/* Overlay Tilak glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F3460] via-transparent to-transparent flex items-end justify-center p-2.5">
                  {currentTrack.raga && (
                    <span className="px-3 py-0.5 rounded-full bg-[#0F3460]/90 text-[#D4AF37] text-[11px] font-bold border border-[#D4AF37]/50 shadow">
                      राग {currentTrack.raga}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Synchronized Live Spoken Sentence / Verse Display with Glow */}
            <div className="bg-white/10 border border-[#D4AF37]/35 rounded-[22px] p-4 min-h-[130px] max-h-[170px] overflow-y-auto text-center flex flex-col justify-center relative shadow-inner">
              {activeSpokenChunk ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-[#F2994A] animate-ping" />
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] uppercase tracking-wider font-bold">
                      {totalSpokenChunks > 0
                        ? `कथा वाचन अंश ${activeSpokenChunkIndex + 1}/${totalSpokenChunks}`
                        : 'सजीव भारतीय स्वर वाचन'}
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-bold text-[#FDFBF7] font-devanagari leading-relaxed transition-all duration-300">
                    {activeSpokenChunk}
                  </p>
                </div>
              ) : currentTrack.verses && currentTrack.verses.length > 0 ? (
                <div className="space-y-1.5">
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] uppercase tracking-wider font-bold">
                    श्लोक {currentTrack.verses[activeVerseIndex]?.verseNumber || 1}
                  </span>
                  <p className="text-base sm:text-lg font-bold text-[#FDFBF7] font-devanagari leading-relaxed transition-all duration-300">
                    {currentTrack.verses[activeVerseIndex]?.sanskrit}
                  </p>
                  <p className="text-xs text-[#FDFBF7]/85 font-sans italic">
                    {currentTrack.verses[activeVerseIndex]?.hindi}
                  </p>
                </div>
              ) : currentTrack.text ? (
                <p className="text-sm font-devanagari text-[#FDFBF7]/95 leading-relaxed line-clamp-4 font-medium">
                  {currentTrack.text}
                </p>
              ) : (
                <div className="text-center text-[#FDFBF7]/70 text-xs">
                  <Sparkles size={20} className="mx-auto mb-1 text-[#D4AF37]" />
                  <span>श्रीठाकुरजी के सन्मुख दिव्य पाठ श्रवण</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Authentic Indian Voice Persona Selection */}
        {activeTab === 'voice' && (
          <div className="flex-1 bg-white/10 border border-[#D4AF37]/35 rounded-[24px] p-4 sm:p-5 overflow-y-auto my-2 space-y-3 font-devanagari text-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-2.5 gap-2">
              <div>
                <h3 className="text-[#D4AF37] font-bold text-sm sm:text-base flex items-center space-x-2">
                  <Mic size={16} />
                  <span>भारतीय स्वर चयन (2 पुरुष एवं 2 महिला स्वर)</span>
                </h3>
                <p className="text-[11px] text-[#FDFBF7]/70">
                  स्पष्ट उच्चारण युक्त प्रामाणिक भारतीय स्वर — आचार्य श्री, माधव शास्त्री, मीरा दीदी एवं वाणी जी
                </p>
              </div>

              {/* Gender Filter Tabs */}
              <div className="flex items-center space-x-1 shrink-0 bg-black/20 p-1 rounded-xl border border-white/10">
                {(() => {
                  const curatedVoices = VOICE_OPTIONS.filter((v) => ['vaani', 'meera', 'madhav', 'keshav'].includes(v.id));
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => setVoiceGenderFilter('all')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          voiceGenderFilter === 'all'
                            ? 'bg-[#D4AF37] text-[#0F3460] shadow-xs'
                            : 'text-[#FDFBF7]/80 hover:text-white'
                        }`}
                      >
                        सभी ({curatedVoices.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setVoiceGenderFilter('male')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          voiceGenderFilter === 'male'
                            ? 'bg-[#0B6E64] text-white shadow-xs'
                            : 'text-[#FDFBF7]/80 hover:text-white'
                        }`}
                      >
                        पुरुष ({curatedVoices.filter((v) => v.gender === 'male').length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setVoiceGenderFilter('female')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          voiceGenderFilter === 'female'
                            ? 'bg-pink-600 text-white shadow-xs'
                            : 'text-[#FDFBF7]/80 hover:text-white'
                        }`}
                      >
                        महिला ({curatedVoices.filter((v) => v.gender === 'female').length})
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="space-y-2 pt-1 max-h-[360px] overflow-y-auto pr-1">
              {VOICE_OPTIONS.filter((v) => ['vaani', 'meera', 'madhav', 'keshav'].includes(v.id))
                .filter((v) => voiceGenderFilter === 'all' || v.gender === voiceGenderFilter)
                .map((v) => {
                const isSelected =
                  voicePersona === v.id ||
                  (v.id === 'meera' && (voicePersona === 'didi' || !voicePersona)) ||
                  (v.id === 'vaani' && voicePersona === 'vani') ||
                  (v.id === 'keshav' && voicePersona === 'acharya');
                const isMale = v.gender === 'male';

                return (
                  <div
                    key={v.id}
                    onClick={() => setVoicePersona(v.id)}
                    className={`p-3 rounded-[18px] border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#1A535C]/90 to-[#0F3460]/95 border-[#D4AF37] shadow-md ring-2 ring-[#D4AF37]/40'
                        : 'bg-white/5 border-white/10 hover:bg-white/15'
                    }`}
                  >
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                            isMale ? 'bg-[#0B6E64]' : 'bg-pink-600'
                          }`}
                        >
                          {isMale ? 'पु' : 'म'}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#FDFBF7] truncate">
                          {v.hindiName}
                        </span>
                        {isSelected && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#0F3460] font-black shrink-0">
                            सक्रिय
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#D4AF37]/90 font-medium pl-7">{v.role}</p>
                      <p className="text-[10px] text-[#FDFBF7]/70 line-clamp-1 pl-7">{v.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setVoicePersona(v.id);
                        testVoiceSample(v.id);
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#D4AF37]/25 hover:bg-[#D4AF37]/40 text-[#D4AF37] hover:text-white text-[11px] font-bold shrink-0 border border-[#D4AF37]/40 flex items-center space-x-1 cursor-pointer transition active:scale-95"
                      title="स्वर का नमूना सुनें (Tap to test sample)"
                    >
                      <Volume2 size={13} />
                      <span>नमूना सुनें</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Bhavarth */}
        {activeTab === 'bhavarth' && (
          <div className="flex-1 bg-white/10 border border-[#D4AF37]/35 rounded-[24px] p-4 sm:p-5 overflow-y-auto my-2 space-y-3 font-devanagari text-sm">
            <h3 className="text-[#D4AF37] font-bold text-base border-b border-white/10 pb-1.5 flex items-center space-x-2">
              <Info size={16} />
              <span>पाठ का भावार्थ एवं महत्व</span>
            </h3>
            <p className="text-[#FDFBF7]/90 leading-relaxed font-medium">
              {currentTrack.text || 'इस पाठ का नित्य श्रवण एवं पठन भगवत्कृपा और वैष्णव धर्म के आचरण में स्थिरता प्रदान करता है।'}
            </p>
          </div>
        )}

        {/* Tab 4: Queue */}
        {activeTab === 'queue' && (
          <div className="flex-1 bg-white/10 border border-[#D4AF37]/35 rounded-[24px] p-4 overflow-y-auto my-2 space-y-2">
            <h3 className="text-xs text-[#D4AF37] font-bold uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <ListMusic size={14} />
              <span>अगले पाठ (Up Next)</span>
            </h3>
            {queue.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#FDFBF7]/60 font-medium">
                कतार में कोई अन्य पाठ नहीं है। अगला पाठ स्वतः आरम्भ होगा।
              </div>
            ) : (
              queue.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => playTrack(item)}
                  className="flex items-center justify-between p-2.5 rounded-[16px] bg-white/5 hover:bg-white/15 cursor-pointer transition border border-white/5"
                >
                  <div className="flex items-center space-x-2.5">
                    <span className="text-xs text-[#D4AF37] font-mono font-bold">{idx + 1}</span>
                    <span className="text-xs font-devanagari text-[#FDFBF7] font-bold">{item.title}</span>
                  </div>
                  <span className="text-[10px] text-[#FDFBF7]/70 font-mono">
                    {formatTime(item.durationSeconds)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Track Title & Meta */}
        <div className="flex items-center justify-between my-2 px-1">
          <div className="min-w-0 pr-2">
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-bold text-[#FDFBF7] font-devanagari truncate">
                {currentTrack.title}
              </h2>
              {downloaded && (
                <span
                  className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold shrink-0 shadow-xs"
                  title="स्थानीय मेमोरी में सुरक्षित (बिना इंटरनेट सुन सकते हैं)"
                >
                  <Check size={10} className="stroke-[2.5]" />
                  <span>ऑफ़लाइन सुरक्षित</span>
                </span>
              )}
              {isCaching(currentTrack.id) && (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/50 text-amber-300 text-[10px] font-medium shrink-0 animate-pulse">
                  <Loader2 size={10} className="animate-spin" />
                  <span>सुरक्षित हो रहा है...</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#FDFBF7]/80 truncate font-medium mt-0.5">
              {currentTrack.subtitle || currentTrack.category}
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {/* Favourite button */}
            <button
              id="player-fav-btn"
              onClick={() => toggleFavourite(currentTrack.id)}
              className={`p-2.5 rounded-full transition cursor-pointer ${
                isFav
                  ? 'bg-[#F78FB3]/25 text-[#F78FB3] border border-[#F78FB3]/50'
                  : 'hover:bg-white/10 text-[#FDFBF7]/75'
              }`}
              title={isFav ? 'पसंदीदा से हटाएं' : 'पसंदीदा में जोड़ें'}
            >
              <Heart size={20} className={isFav ? 'fill-current' : ''} />
            </button>

            {/* Offline Download Button */}
            <button
              id="player-download-btn"
              disabled={isCaching(currentTrack.id)}
              onClick={() => {
                if (isCaching(currentTrack.id)) return;
                if (downloaded) {
                  deleteDownload(currentTrack.id);
                } else {
                  downloadTrack(currentTrack);
                }
              }}
              className={`p-2.5 rounded-full transition cursor-pointer ${
                isCaching(currentTrack.id)
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40 cursor-wait'
                  : downloaded
                  ? 'bg-emerald-600 text-white border border-emerald-400 shadow-md'
                  : 'hover:bg-white/10 text-[#FDFBF7]/75 border border-white/10'
              }`}
              title={
                isCaching(currentTrack.id)
                  ? 'स्थानीय मेमोरी में सुरक्षित हो रहा है...'
                  : downloaded
                  ? 'ऑफ़लाइन सुरक्षित है (हटाने हेतु क्लिक करें)'
                  : 'ऑफ़लाइन डाउनलोड करें (बिना इंटरनेट सुनने हेतु)'
              }
            >
              {isCaching(currentTrack.id) ? (
                <Loader2 size={20} className="animate-spin" />
              ) : downloaded ? (
                <Check size={20} className="stroke-[2.5]" />
              ) : (
                <Download size={20} />
              )}
            </button>
          </div>
        </div>

        {/* Seek Progress Slider */}
        <div className="space-y-1.5 my-2">
          <div className="relative w-full h-3 flex items-center group cursor-pointer">
            <input
              id="player-seek-slider"
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={(e) => seekTo(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#F2994A] hover:h-2 transition-all"
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#FDFBF7]/75 font-mono font-medium">
            <span>{formatTime(currentTime)}</span>
            <span>-{formatTime(Math.max(0, duration - currentTime))}</span>
          </div>
        </div>

        {/* Primary Controls (Speed, 10s Back, Prev, Play/Pause, Next, 10s Forward) */}
        <div className="flex items-center justify-between px-2 py-2">
          {/* Speed Selector (0.75x, 1x, 1.25x) */}
          <button
            id="player-speed-btn"
            onClick={() => {
              const speeds = [0.75, 1.0, 1.25];
              const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
              setPlaybackSpeed(speeds[nextIdx]);
            }}
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-[#D4AF37] border border-[#D4AF37]/50 cursor-pointer"
            title="गति बदलें (Playback Speed)"
          >
            {playbackSpeed}x
          </button>

          {/* 10s Backward */}
          <button
            id="player-skip-back-10s"
            onClick={() => skipTenSeconds(false)}
            className="p-2.5 text-[#FDFBF7]/80 hover:text-white transition cursor-pointer active:scale-95"
            title="१० सेकंड पीछे (10s Back)"
          >
            <RotateCcw size={22} />
          </button>

          {/* Previous Track */}
          <button
            id="player-prev-track-btn"
            onClick={playPreviousTrack}
            className="p-2.5 text-[#FDFBF7] hover:text-[#D4AF37] transition cursor-pointer active:scale-95"
            title="पिछला पाठ (Previous)"
          >
            <SkipBack size={24} />
          </button>

          {/* Play / Pause Main Round Button */}
          <button
            id="player-main-play-btn"
            onClick={togglePlayPause}
            className="w-16 h-16 rounded-full bg-[#F2994A] hover:bg-[#E08537] text-[#0F3460] flex items-center justify-center shadow-2xl hover:scale-105 transition transform cursor-pointer border-2 border-[#FDFBF7]/40 active:scale-95"
            aria-label={isPlaying ? 'विराम (Pause)' : 'आरम्भ (Play)'}
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1 fill-current" />}
          </button>

          {/* Next Track */}
          <button
            id="player-next-track-btn"
            onClick={playNextTrack}
            className="p-2.5 text-[#FDFBF7] hover:text-[#D4AF37] transition cursor-pointer active:scale-95"
            title="अगला पाठ (Next)"
          >
            <SkipForward size={24} />
          </button>

          {/* 10s Forward */}
          <button
            id="player-skip-forward-10s"
            onClick={() => skipTenSeconds(true)}
            className="p-2.5 text-[#FDFBF7]/80 hover:text-white transition cursor-pointer active:scale-95"
            title="१० सेकंड आगे (10s Forward)"
          >
            <RotateCw size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};
