import React, { useState } from 'react';
import {
  Mic,
  Play,
  Square,
  Volume2,
  CheckCircle2,
  Sliders,
  ChevronDown,
  Info,
} from 'lucide-react';
import { TTSVoice, VoiceStyle, NarrationMode, VoiceSelection } from '../../types';
import { INITIAL_TTS_VOICES } from '../../data/ttsVoiceData';
import { ttsService } from '../../utils/ttsService';
import { devotionalAudioEngine, NARRATION_MODE_OPTIONS } from '../../utils/audioEngine';

interface TTSVoiceSelectorProps {
  selectedVoiceId?: string;
  onVoiceChange: (voiceId: string, voice: TTSVoice) => void;
  narrationMode: NarrationMode;
  onNarrationModeChange: (mode: NarrationMode) => void;
  previewText?: string;
  accentColor?: string;
}

export const TTSVoiceSelector: React.FC<TTSVoiceSelectorProps> = ({
  selectedVoiceId = 'voice-female-meera',
  onVoiceChange,
  narrationMode,
  onNarrationModeChange,
  previewText,
  accentColor = '#0B6E64',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [genderFilter, setGenderFilter] = useState<'all' | 'female' | 'male'>('all');
  const [speed, setSpeed] = useState<number>(1.0);
  const [showAllVoices, setShowAllVoices] = useState(false);

  const availableVoices = ttsService.getAvailableVoices({
    gender: genderFilter,
  });

  const currentVoice = ttsService.getVoiceDetails(selectedVoiceId);

  const handlePlayPreview = (voice: TTSVoice) => {
    if (isPlaying) {
      devotionalAudioEngine.stopSpeaking();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    const textToSpeak = previewText && previewText.trim()
      ? previewText.slice(0, 160)
      : voice.sample_phrase_devanagari;

    ttsService.previewVoice(
      voice.id,
      textToSpeak,
      speed,
      narrationMode,
      () => {
        setIsPlaying(false);
      }
    );
  };

  return (
    <div className="p-4 rounded-2xl bg-[#FAF7F2] border-2 border-[#C59B27]/40 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C59B27]/20 pb-2.5">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-[#0B6E64]/15 text-[#0B6E64]">
            <Mic size={16} />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[#102A43] font-devanagari">
              बहु-स्वर भारतीय AI चयन (Multi-Voice Indian TTS Performance)
            </h4>
            <p className="text-[11px] text-[#1E293B]/70 font-devanagari">
              4 विशिष्ट भारतीय स्वर (2 महिला + 2 पुरुष) • प्रामाणिक भारतीय उच्चारण
            </p>
          </div>
        </div>

        {/* Gender Filter Pills */}
        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={() => setGenderFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              genderFilter === 'all'
                ? 'bg-[#102A43] text-white shadow-xs'
                : 'bg-white text-[#102A43] border border-[#C59B27]/20'
            }`}
          >
            सभी स्वर ({INITIAL_TTS_VOICES.length})
          </button>
          <button
            type="button"
            onClick={() => setGenderFilter('female')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              genderFilter === 'female'
                ? 'bg-[#0B6E64] text-white shadow-xs'
                : 'bg-white text-[#0B6E64] border border-[#0B6E64]/20'
            }`}
          >
            महिला ({INITIAL_TTS_VOICES.filter((v) => v.gender === 'female').length})
          </button>
          <button
            type="button"
            onClick={() => setGenderFilter('male')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              genderFilter === 'male'
                ? 'bg-[#102A43] text-white shadow-xs'
                : 'bg-white text-[#102A43] border border-[#102A43]/20'
            }`}
          >
            पुरुष ({INITIAL_TTS_VOICES.filter((v) => v.gender === 'male').length})
          </button>
        </div>
      </div>

      {/* Voice Selection Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {availableVoices.map((voice) => {
          const isSelected = voice.id === currentVoice.id;
          const isFemale = voice.gender === 'female';

          return (
            <div
              key={voice.id}
              onClick={() => onVoiceChange(voice.id, voice)}
              className={`p-3 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between space-y-2 relative ${
                isSelected
                  ? 'bg-white border-[#0B6E64] ring-2 ring-[#0B6E64]/20 shadow-xs'
                  : 'bg-white/70 border-[#C59B27]/20 hover:border-[#0B6E64]/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs text-white ${
                        isFemale ? 'bg-pink-500' : 'bg-[#102A43]'
                      }`}
                    >
                      {voice.hindi_title ? voice.hindi_title.slice(0, 1) : voice.display_name.slice(0, 1)}
                    </span>
                    <div>
                      <h5 className="font-bold text-xs text-[#102A43] font-devanagari leading-tight">
                        {voice.display_name} ({voice.hindi_title})
                      </h5>
                      <span className="text-[10px] text-[#8A6707] font-bold block">
                        {voice.style_badge_devanagari}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <CheckCircle2 size={16} className="text-[#0B6E64] shrink-0" />
                  )}
                </div>

                <div className="flex items-center gap-1 mt-1.5">
                  <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-gray-100 text-gray-700 font-mono font-bold">
                    {voice.provider_voice_id}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-amber-50 text-amber-800 font-bold">
                    {isFemale ? 'Female' : 'Male'}
                  </span>
                </div>

                <p className="text-[11px] text-[#1E293B]/70 font-devanagari mt-1 line-clamp-2 leading-tight">
                  {voice.description}
                </p>
              </div>

              {/* Card Audition Button */}
              <div className="pt-1.5 border-t border-gray-100 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onVoiceChange(voice.id, voice);
                    handlePlayPreview(voice);
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold font-devanagari flex items-center justify-center space-x-1 transition cursor-pointer ${
                    isSelected && isPlaying
                      ? 'bg-red-500 text-white'
                      : 'bg-[#FAF7F2] border border-[#C59B27]/30 text-[#102A43] hover:bg-[#FAF3E3]'
                  }`}
                >
                  {isSelected && isPlaying ? (
                    <>
                      <Square size={11} />
                      <span>रोकें</span>
                    </>
                  ) : (
                    <>
                      <Play size={11} className="ml-0.5" />
                      <span>▶ पूर्वावलोकन सुनें</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Narration Mode & Speed Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#C59B27]/20">
        {/* Narration Mode */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-[#102A43] font-devanagari">
            वाचन शैली (NarrationMode) *
          </label>
          <select
            value={narrationMode}
            onChange={(e) => onNarrationModeChange(e.target.value as NarrationMode)}
            className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs bg-white font-devanagari font-bold text-[#102A43]"
          >
            {NARRATION_MODE_OPTIONS.map((mode) => (
              <option key={mode.id} value={mode.id}>
                {mode.nameDevanagari} ({mode.nameEnglish})
              </option>
            ))}
          </select>
          <p className="text-[10px] text-gray-500 font-devanagari">
            {narrationMode === 'paath_shloka'
              ? 'धीमा व विराम-युक्त पवित्र श्लोक पाठ'
              : narrationMode === 'learning_teaching'
              ? 'पद-विच्छेद एवं उच्चारण अभ्यास शिक्षण'
              : 'भावपूर्ण व आकर्षक कथा वाचन'}
          </p>
        </div>

        {/* Speed Adjustment */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#102A43] font-devanagari">
              वाचन गति (Speed: {speed}x)
            </label>
            <span className="text-[10px] text-gray-500">
              {speed < 1.0 ? 'धीमी (स्पष्ट)' : speed === 1.0 ? 'सामान्य' : 'द्रुत'}
            </span>
          </div>
          <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-[#C59B27]/30">
            {[0.8, 0.9, 1.0, 1.1, 1.2].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`flex-1 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                  speed === s
                    ? 'bg-[#0B6E64] text-white shadow-xs'
                    : 'text-[#102A43] hover:bg-gray-100'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verified Selection Summary Banner */}
      <div className="p-3 rounded-xl bg-white border border-[#0B6E64]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <CheckCircle2 size={16} className="text-[#0B6E64] shrink-0" />
          <span className="text-xs font-bold text-[#102A43] font-devanagari">
            सक्रिय स्वर: <strong>{currentVoice.display_name} ({currentVoice.hindi_title})</strong> • {currentVoice.gender === 'female' ? 'महिला' : 'पुरुष'} • {currentVoice.style_badge_devanagari}
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold self-start sm:self-auto">
          ID: {currentVoice.provider_voice_id}
        </span>
      </div>
    </div>
  );
};
