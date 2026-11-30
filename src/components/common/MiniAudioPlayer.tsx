import React from 'react';
import { useApp } from '../../context/AppContext';
import { Play, Pause, Maximize2, SkipForward, Music, Check, WifiOff } from 'lucide-react';
import { TilakIcon, MorPankhIcon } from './DevotionalMotif';

export const MiniAudioPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    togglePlayPause,
    currentTime,
    duration,
    playNextTrack,
    setIsPlayerModalOpen,
    isDownloaded,
  } = useApp();

  if (!currentTrack) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed bottom-16 sm:bottom-0 left-0 right-0 z-20 px-3 py-1.5 pointer-events-none">
      <div className="max-w-xl mx-auto pointer-events-auto">
        <div
          id="mini-audio-player"
          onClick={() => setIsPlayerModalOpen(true)}
          className="bg-[#0F3460] text-[#FDFBF7] rounded-[24px] shadow-2xl border-2 border-[#D4AF37]/40 p-3 flex items-center justify-between cursor-pointer transition transform hover:scale-[1.01] overflow-hidden relative backdrop-blur-md"
        >
          {/* Top Progress bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#D4AF37] via-[#F2994A] to-[#1A535C] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Left: Thumbnail & Info */}
          <div className="flex items-center space-x-3.5 min-w-0 pr-2">
            <div className="relative w-11 h-11 rounded-2xl bg-[#1A535C] border border-[#D4AF37]/50 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
              {currentTrack.coverImage ? (
                <img
                  src={currentTrack.coverImage}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <MorPankhIcon size={22} className="text-[#FDFBF7]" />
              )}
              {isPlaying && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="flex items-end space-x-0.5 h-3">
                    <div className="w-0.5 bg-[#FDFBF7] animate-bounce h-2" />
                    <div className="w-0.5 bg-[#F2994A] animate-bounce h-3 delay-75" />
                    <div className="w-0.5 bg-[#FDFBF7] animate-bounce h-1.5 delay-150" />
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <h4 className="text-sm font-bold text-[#FDFBF7] truncate font-devanagari">
                  {currentTrack.title}
                </h4>
                {isDownloaded(currentTrack.id) && (
                  <span
                    className="inline-flex items-center space-x-1 text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-bold shrink-0"
                    title="यह पाठ ऑफ़लाइन सुरक्षित है"
                  >
                    <Check size={8} className="stroke-[2.5]" />
                    <span>ऑफ़लाइन</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#FDFBF7]/80 truncate flex items-center space-x-1 font-medium">
                {currentTrack.raga && (
                  <span className="text-[#D4AF37] font-bold">[{currentTrack.raga}]</span>
                )}
                <span>• {formatTime(currentTime)} / {formatTime(duration)}</span>
              </p>
            </div>
          </div>

          {/* Right: Controls */}
          <div
            className="flex items-center space-x-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              id="mini-player-play-btn"
              onClick={togglePlayPause}
              className="w-10 h-10 rounded-full bg-[#F2994A] text-[#0F3460] flex items-center justify-center shadow-md hover:bg-[#E08537] transition cursor-pointer"
              aria-label={isPlaying ? 'विराम (Pause)' : 'आरम्भ (Play)'}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5 fill-current" />}
            </button>

            <button
              id="mini-player-next-btn"
              onClick={playNextTrack}
              className="p-2 text-[#FDFBF7]/80 hover:text-white transition cursor-pointer"
              aria-label="अगला (Next)"
            >
              <SkipForward size={18} />
            </button>

            <button
              id="mini-player-expand-btn"
              onClick={() => setIsPlayerModalOpen(true)}
              className="p-2 text-[#FDFBF7]/80 hover:text-white transition cursor-pointer"
              aria-label="पूर्ण दृश्य (Expand)"
            >
              <Maximize2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
