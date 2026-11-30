import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Play,
  Pause,
  Headphones,
  Download,
  Check,
  Volume2,
  ListMusic,
  Filter,
  CheckCircle2,
  Sparkles,
  Music,
  HardDrive,
  Loader2,
  WifiOff,
} from 'lucide-react';
import { TilakIcon, MorPankhIcon, LotusIcon } from '../common/DevotionalMotif';
import { AudioTrack } from '../../types';

export const ListenTab: React.FC = () => {
  const {
    lessons,
    currentTrack,
    isPlaying,
    togglePlayPause,
    playTrack,
    playQueue,
    isDownloaded,
    isCaching,
    downloadTrack,
    deleteDownload,
    downloads,
    isTanpuraActive,
    toggleTanpura,
    setIsPlayerModalOpen,
  } = useApp();

  const [selectedFilter, setSelectedFilter] = useState<'all' | 'offline' | 'nityapaath' | 'stotra' | 'kirtan' | 'dhol'>('all');

  // Convert lessons to audio tracks
  const allAudioTracks: AudioTrack[] = lessons.map((l) => ({
    id: l.id,
    title: l.titleDevanagari,
    subtitle: l.subtitle,
    audioUrl: l.audioUrl,
    durationSeconds: l.audioDurationSeconds,
    category: l.category,
    coverImage: l.coverImage,
    raga: l.raga,
    verses: l.verses,
    text: l.devanagariText,
    type: l.category === 'कीर्तन संग्रह' ? 'kirtan' : 'lesson',
  }));

  // Filtered tracks
  const filteredTracks = allAudioTracks.filter((track) => {
    if (selectedFilter === 'offline') return isDownloaded(track.id);
    if (selectedFilter === 'nityapaath') return track.category === 'नित्यपाठ एवं स्तोत्र';
    if (selectedFilter === 'stotra') return track.category.includes('स्तोत्र') || track.title.includes('अष्टक') || track.title.includes('स्तोत्र');
    if (selectedFilter === 'kirtan') return track.category === 'कीर्तन संग्रह';
    if (selectedFilter === 'dhol') return track.category === 'धोळ एवं पद';
    return true;
  });

  // Calculate total offline storage size
  const totalOfflineSizeMB = downloads.reduce((acc, d) => acc + d.fileSizeBytes, 0) / (1024 * 1024);

  const handlePlayAll = () => {
    if (filteredTracks.length > 0) {
      playQueue(filteredTracks);
      setIsPlayerModalOpen(true);
    }
  };

  return (
    <div className="space-y-5 pb-28 animate-in fade-in duration-150">
      {/* Header Devotional Card */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-white text-[#0F3460] border border-[#D4AF37]/25 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 opacity-10 bg-[#1A535C] rounded-bl-full pointer-events-none" />

        <div className="space-y-1.5 relative z-10">
          <div className="flex items-center space-x-1.5 text-xs text-[#F2994A] font-bold">
            <TilakIcon size={14} className="text-[#F2994A]" />
            <span className="font-devanagari tracking-wider uppercase">पुष्टिमार्गीय संगीत एवं स्तोत्र श्रवण</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-devanagari text-[#0F3460]">
            दिव्य श्रवण कक्ष (Audio Sanctuary)
          </h2>
          <p className="text-xs sm:text-sm text-[#1A535C] font-medium">
            तानपूरा पृष्ठभूमि, शुद्ध संस्कृत/ब्रजभाषा उच्चारण एवं उच्च गुणवत्ता रिकॉर्डिंग
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0 relative z-10">
          {/* Tanpura toggle */}
          <button
            onClick={toggleTanpura}
            className={`px-4 py-2.5 rounded-full text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer border ${
              isTanpuraActive
                ? 'bg-[#F2994A] text-white border-[#F2994A] shadow-md'
                : 'bg-[#FDFBF7] hover:bg-[#FAF7F2] text-[#0F3460] border-[#D4AF37]/40'
            }`}
          >
            <Volume2 size={15} />
            <span>{isTanpuraActive ? 'तानपूरा चालू' : 'तानपूरा बजाएं'}</span>
          </button>

          {/* Play All Button */}
          <button
            onClick={handlePlayAll}
            className="px-5 py-2.5 rounded-full bg-[#0F3460] hover:bg-[#1A535C] text-[#FDFBF7] text-xs font-bold flex items-center space-x-1.5 shadow-md cursor-pointer transition"
          >
            <Play size={15} className="fill-current" />
            <span>सभी सुनें</span>
          </button>
        </div>
      </div>

      {/* Offline Storage Status Bar */}
      {downloads.length > 0 && (
        <div className="p-3.5 rounded-[20px] bg-[#1A535C]/10 border border-[#1A535C]/25 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-[#1A535C] font-bold">
            <HardDrive size={15} />
            <span>ऑफ़लाइन सुरक्षित: {downloads.length} पाठ ({totalOfflineSizeMB.toFixed(1)} MB)</span>
          </div>
          <button
            onClick={() => setSelectedFilter(selectedFilter === 'offline' ? 'all' : 'offline')}
            className="text-[11px] font-bold text-[#1A535C] hover:underline cursor-pointer"
          >
            {selectedFilter === 'offline' ? 'सभी पाठ दिखाएं' : 'केवल ऑफ़लाइन पाठ देखें'}
          </button>
        </div>
      )}

      {/* Filter Category Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        {[
          { id: 'all', label: 'सभी पाठ (' + allAudioTracks.length + ')' },
          { id: 'offline', label: `डाउनलोड (${downloads.length})` },
          { id: 'nityapaath', label: 'नित्यपाठ' },
          { id: 'stotra', label: 'स्तोत्र व अष्टक' },
          { id: 'kirtan', label: 'हवेली कीर्तन' },
          { id: 'dhol', label: 'धोळ व पद' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedFilter(tab.id as any)}
            className={`px-4 py-2 rounded-full font-bold transition whitespace-nowrap cursor-pointer ${
              selectedFilter === tab.id
                ? 'bg-[#0F3460] text-[#FDFBF7] shadow-sm'
                : 'bg-white border border-[#D4AF37]/30 text-[#0F3460] hover:bg-[#FDFBF7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Track List */}
      <div className="space-y-2.5">
        {filteredTracks.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-[24px] border border-[#D4AF37]/25 space-y-2">
            <p className="font-bold text-[#0F3460] font-devanagari text-sm">
              इस श्रेणी में कोई पाठ उपलब्ध नहीं है
            </p>
            <p className="text-xs text-[#2D3436]/60 font-medium">
              {selectedFilter === 'offline'
                ? 'आपने अभी कोई पाठ ऑफ़लाइन डाउनलोड नहीं किया है। किसी भी पाठ पर डाउनलोड आइकन दबाएं।'
                : 'कृपया कोई अन्य फ़िल्टर चुनें।'}
            </p>
          </div>
        ) : (
          filteredTracks.map((track, idx) => {
            const isThisPlaying = currentTrack?.id === track.id && isPlaying;
            const downloaded = isDownloaded(track.id);
            const caching = isCaching(track.id);

            return (
              <div
                key={track.id}
                onClick={() => playTrack(track)}
                className={`p-3.5 sm:p-4 rounded-[24px] border transition cursor-pointer flex items-center justify-between shadow-xs hover:shadow-md group ${
                  isThisPlaying
                    ? 'bg-[#FDFBF7] border-2 border-[#F2994A] ring-2 ring-[#F2994A]/25'
                    : 'bg-white border-[#D4AF37]/25 hover:border-[#1A535C]'
                }`}
              >
                {/* Left: Play/Index + Info */}
                <div className="flex items-center space-x-3.5 min-w-0 pr-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isThisPlaying) {
                        togglePlayPause();
                      } else {
                        playTrack(track);
                      }
                    }}
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs transition cursor-pointer ${
                      isThisPlaying
                        ? 'bg-[#F2994A] text-white shadow-md'
                        : 'bg-[#FDFBF7] text-[#0F3460] group-hover:bg-[#1A535C] group-hover:text-white border border-[#D4AF37]/35'
                    }`}
                  >
                    {isThisPlaying ? (
                      <Pause size={16} />
                    ) : (
                      <Play size={16} className="ml-0.5 fill-current" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                      <h3 className="text-xs sm:text-sm font-bold text-[#0F3460] font-devanagari truncate group-hover:text-[#1A535C] transition-colors">
                        {track.title}
                      </h3>
                      {track.raga && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#8A6707] font-bold">
                          {track.raga}
                        </span>
                      )}
                      {downloaded && (
                        <span
                          className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold shrink-0 shadow-2xs"
                          title="स्थानीय मेमोरी में सुरक्षित (बिना इंटरनेट सुन सकते हैं)"
                        >
                          <Check size={10} className="stroke-[2.5] text-emerald-600" />
                          <span className="text-[9px] font-semibold">ऑफ़लाइन सुरक्षित</span>
                        </span>
                      )}
                      {caching && (
                        <span
                          className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full text-[10px] bg-amber-50 text-amber-800 border border-amber-300 font-medium shrink-0 animate-pulse"
                        >
                          <Loader2 size={10} className="animate-spin text-amber-600" />
                          <span className="text-[9px]">सुरक्षित हो रहा है...</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#2D3436]/70 truncate mt-0.5 font-medium">
                      {track.subtitle || track.category}
                    </p>
                  </div>
                </div>

                {/* Right: Duration & Offline toggle */}
                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-xs text-[#2D3436]/60 font-mono font-medium">
                    {Math.floor(track.durationSeconds / 60)}:
                    {(track.durationSeconds % 60).toString().padStart(2, '0')}
                  </span>

                  <button
                    disabled={caching}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (caching) return;
                      if (downloaded) {
                        deleteDownload(track.id);
                      } else {
                        downloadTrack(track);
                      }
                    }}
                    className={`p-2 rounded-full border transition cursor-pointer ${
                      caching
                        ? 'bg-amber-50 border-amber-300 text-amber-600 cursor-wait'
                        : downloaded
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-[#FDFBF7] border-[#D4AF37]/30 text-[#0F3460]/60 hover:text-[#0F3460]'
                    }`}
                    title={
                      caching
                        ? 'मेमोरी में सुरक्षित किया जा रहा है...'
                        : downloaded
                        ? 'ऑफ़लाइन सुरक्षित है (हटाने हेतु क्लिक करें)'
                        : 'ऑफ़लाइन डाउनलोड करें'
                    }
                  >
                    {caching ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : downloaded ? (
                      <Check size={14} className="stroke-[2.5]" />
                    ) : (
                      <Download size={14} />
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
