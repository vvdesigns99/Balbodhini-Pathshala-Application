import React, { useState, useEffect } from 'react';
import {
  Mic,
  Volume2,
  VolumeX,
  Play,
  Square,
  CheckCircle2,
  Star,
  Search,
  Filter,
  Sparkles,
  Sliders,
  ShieldCheck,
  Radio,
  User,
  Info,
  Database,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { TTSVoice, VoiceStyle, NarrationMode, Lesson, Story } from '../../types';
import { INITIAL_TTS_VOICES, DEFAULT_HINDI_BENCHMARK_PREVIEW_TEXT } from '../../data/ttsVoiceData';
import { ttsService } from '../../utils/ttsService';
import { devotionalAudioEngine, NARRATION_MODE_OPTIONS } from '../../utils/audioEngine';

interface TTSVoiceManagementProps {
  lessons?: Lesson[];
  stories?: Story[];
  onSelectVoiceForContent?: (voiceId: string, narrationMode: NarrationMode) => void;
}

export const TTSVoiceManagement: React.FC<TTSVoiceManagementProps> = ({
  lessons = [],
  stories = [],
  onSelectVoiceForContent,
}) => {
  const [voices, setVoices] = useState<TTSVoice[]>(INITIAL_TTS_VOICES);
  const [selectedGender, setSelectedGender] = useState<'all' | 'female' | 'male'>('all');
  const [selectedStyle, setSelectedStyle] = useState<'all' | VoiceStyle>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlayingVoiceId, setActivePlayingVoiceId] = useState<string | null>(null);
  const [testText, setTestText] = useState(DEFAULT_HINDI_BENCHMARK_PREVIEW_TEXT);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [selectedNarrationMode, setSelectedNarrationMode] = useState<NarrationMode>('learning_teaching');
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('voice-female-meera');
  const [telemetryLog, setTelemetryLog] = useState<string[]>([]);
  const [generationSuccessNotice, setGenerationSuccessNotice] = useState<string | null>(null);

  useEffect(() => {
    refreshVoices();
  }, [selectedGender, selectedStyle, searchQuery]);

  const refreshVoices = () => {
    const list = ttsService.getAvailableVoices({
      gender: selectedGender,
      style: selectedStyle,
      query: searchQuery,
    });
    setVoices(list);
  };

  const handlePlayVoice = (voice: TTSVoice, customPhrase?: string) => {
    if (activePlayingVoiceId === voice.id) {
      devotionalAudioEngine.stopSpeaking();
      setActivePlayingVoiceId(null);
      return;
    }

    devotionalAudioEngine.stopSpeaking();
    setActivePlayingVoiceId(voice.id);
    setSelectedVoiceId(voice.id);

    const phraseToSay = customPhrase || voice.sample_phrase_devanagari || testText;

    const logEntry = `[${new Date().toLocaleTimeString()}] ▶ Play Request: ${voice.display_name} (${voice.hindi_title || ''}) | ID: ${voice.provider_voice_id} | Mode: ${selectedNarrationMode} | Speed: ${playbackSpeed}x`;
    setTelemetryLog((prev) => [logEntry, ...prev.slice(0, 7)]);

    ttsService.previewVoice(
      voice.id,
      phraseToSay,
      playbackSpeed,
      selectedNarrationMode,
      () => {
        setActivePlayingVoiceId(null);
      }
    );
  };

  const handleStopAllAudio = () => {
    devotionalAudioEngine.stopSpeaking();
    setActivePlayingVoiceId(null);
  };

  const handleToggleFavourite = (e: React.MouseEvent, voiceId: string) => {
    e.stopPropagation();
    ttsService.toggleVoiceFavourite(voiceId);
    refreshVoices();
  };

  const handleGenerateAndVerifyAudio = async () => {
    const currentVoice = ttsService.getVoiceDetails(selectedVoiceId);
    setGenerationSuccessNotice('ऑडियो जनरेट हो रहा है...');

    const res = await ttsService.generateAudio({
      text: testText,
      voiceId: selectedVoiceId,
      speed: playbackSpeed,
      mode: selectedNarrationMode,
    });

    if (res.success) {
      setGenerationSuccessNotice(
        `✓ ऑडियो सफलतापूर्वक निर्मित! स्वर: ${res.voice.display_name} (${res.voice.provider_voice_id}) | अवधि: ${res.durationSeconds}s`
      );
      const logEntry = `[${new Date().toLocaleTimeString()}] ✓ GENERATE_AUDIO_OK: ${res.voice.display_name} -> ${res.audioUrl}`;
      setTelemetryLog((prev) => [logEntry, ...prev.slice(0, 7)]);

      if (onSelectVoiceForContent) {
        onSelectVoiceForContent(selectedVoiceId, selectedNarrationMode);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#102A43] via-[#0B6E64] to-[#102A43] text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold tracking-wide uppercase backdrop-blur-xs">
              <Mic size={12} className="text-[#F6AD55]" />
              <span>Multi-Voice Indian TTS Architecture</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-devanagari text-white">
              भारतीय स्वर चयन एवं ऑडियो पूर्वावलोकन स्टूडियो (Indian Voice Studio)
            </h2>
            <p className="text-xs text-white/80 font-devanagari leading-relaxed">
              प्रत्येक पाठ एवं कथा के लिए 4 विशिष्ट भारतीय-उच्चारित स्वर (2 महिला + 2 पुरुष), अलग-अलग Voice ID, शैली (भक्तिमय, शिक्षण) एवं रीयल-टाइम पूर्वावलोकन।
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {activePlayingVoiceId && (
              <button
                onClick={handleStopAllAudio}
                className="px-3.5 py-2 rounded-xl bg-red-500/90 text-white text-xs font-bold flex items-center space-x-1.5 hover:bg-red-600 transition shadow-sm cursor-pointer"
              >
                <Square size={13} />
                <span>ऑडियो रोकें (Stop)</span>
              </button>
            )}
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-center">
              <span className="text-[10px] text-white/70 block uppercase font-mono">Total Voices</span>
              <span className="text-base font-bold text-[#F6AD55]">{voices.length} Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Benchmark Audition Sandbox */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#C59B27]/30 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C59B27]/20 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-[#C59B27]/15 text-[#8A6707]">
              <Sliders size={16} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                तुलनात्मक वाचन परीक्षण (Comparison Benchmark & Live Audition)
              </h3>
              <p className="text-xs text-[#1E293B]/70 font-devanagari">
                समान वाक्य को विभिन्न भारतीय स्वरों में सुनकर तुलना करें (Verify Distinct Speakers)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-[#102A43] font-devanagari">वाचन गति:</span>
            <div className="flex items-center bg-[#FAF7F2] rounded-xl p-1 border border-[#C59B27]/30">
              {[0.8, 0.9, 1.0, 1.1, 1.2].map((s) => (
                <button
                  key={s}
                  onClick={() => setPlaybackSpeed(s)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    playbackSpeed === s
                      ? 'bg-[#0B6E64] text-white shadow-xs'
                      : 'text-[#102A43] hover:bg-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Text Input for Audition */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#102A43] font-devanagari flex items-center space-x-1">
              <span>परीक्षण पाठ (Hindi / Sanskrit / Braj Phrase)</span>
            </label>
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setTestText('जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की एक परम सुंदर बाल लीला सुनते हैं।')}
                className="text-[11px] px-2 py-0.5 rounded-lg bg-[#FAF7F2] text-[#0B6E64] border border-[#0B6E64]/20 hover:bg-[#0B6E64]/10 transition cursor-pointer font-devanagari"
              >
                बाल संस्कार
              </button>
              <button
                type="button"
                onClick={() => setTestText('नमामि यमुनामहं सकलसिद्धिहेतुं मुदा। मुरारिपदपङ्कजस्फुरदमन्दरेणुत्कषाम्॥')}
                className="text-[11px] px-2 py-0.5 rounded-lg bg-[#FAF7F2] text-[#8A6707] border border-[#8A6707]/20 hover:bg-[#8A6707]/10 transition cursor-pointer font-devanagari"
              >
                यमुनाष्टकम्
              </button>
              <button
                type="button"
                onClick={() => setTestText('एक समय की बात है, श्री वल्लभाचार्य जी महाप्रभु ब्रज यात्रा करते हुए अडैल पधारे थे...')}
                className="text-[11px] px-2 py-0.5 rounded-lg bg-[#FAF7F2] text-[#E67E22] border border-[#E67E22]/20 hover:bg-[#E67E22]/10 transition cursor-pointer font-devanagari"
              >
                वैष्णव वार्ता
              </button>
            </div>
          </div>
          <textarea
            rows={2}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari leading-relaxed focus:outline-[#0B6E64]"
            placeholder="परीक्षण हेतु हिंदी अथवा संस्कृत पाठ दर्ज करें..."
          />
        </div>

        {/* Quick Audition Bar for All 6 Voices */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[#1E293B]/70 uppercase tracking-wider font-devanagari">
            त्वरित स्वर तुलना (Quick 1-Click Comparison Across Voices):
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {INITIAL_TTS_VOICES.map((v) => {
              const isPlaying = activePlayingVoiceId === v.id;
              const isFemale = v.gender === 'female';
              return (
                <button
                  key={v.id}
                  onClick={() => handlePlayVoice(v, testText)}
                  className={`p-2.5 rounded-2xl border text-left transition flex flex-col justify-between space-y-1.5 cursor-pointer relative ${
                    isPlaying
                      ? 'bg-[#0B6E64] text-white border-[#0B6E64] shadow-md scale-[1.02]'
                      : 'bg-[#FAF7F2] border-[#C59B27]/30 text-[#102A43] hover:border-[#0B6E64]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-md font-bold uppercase ${
                        isPlaying
                          ? 'bg-white/20 text-white'
                          : isFemale
                          ? 'bg-pink-100 text-pink-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {isFemale ? 'Female' : 'Male'}
                    </span>
                    <div className="p-1 rounded-full bg-black/5">
                      {isPlaying ? <Square size={12} /> : <Play size={12} className="ml-0.5" />}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs font-devanagari leading-tight">
                      {v.display_name} ({v.hindi_title})
                    </h4>
                    <span
                      className={`text-[10px] truncate block ${
                        isPlaying ? 'text-white/80' : 'text-[#8A6707]'
                      }`}
                    >
                      {v.style_badge_devanagari}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF7F2] p-3 rounded-2xl border border-[#C59B27]/20">
        {/* Gender Filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-[#102A43] font-devanagari shrink-0 mr-1">लिंग:</span>
          <button
            onClick={() => setSelectedGender('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedGender === 'all'
                ? 'bg-[#102A43] text-white shadow-xs'
                : 'bg-white text-[#102A43] border border-[#C59B27]/30 hover:bg-[#FAF3E3]'
            }`}
          >
            सभी (All)
          </button>
          <button
            onClick={() => setSelectedGender('female')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1 ${
              selectedGender === 'female'
                ? 'bg-[#0B6E64] text-white shadow-xs'
                : 'bg-white text-[#0B6E64] border border-[#0B6E64]/30 hover:bg-[#0B6E64]/10'
            }`}
          >
            <span>महिला स्वर (3)</span>
          </button>
          <button
            onClick={() => setSelectedGender('male')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1 ${
              selectedGender === 'male'
                ? 'bg-[#102A43] text-white shadow-xs'
                : 'bg-white text-[#102A43] border border-[#102A43]/30 hover:bg-[#102A43]/10'
            }`}
          >
            <span>पुरुष स्वर (3)</span>
          </button>
        </div>

        {/* Style Filters */}
        <div className="flex items-center space-x-1.5">
          <span className="text-xs font-bold text-[#102A43] font-devanagari shrink-0">शैली:</span>
          <select
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value as 'all' | VoiceStyle)}
            className="p-1.5 rounded-xl border border-[#C59B27]/30 text-xs bg-white font-devanagari font-bold"
          >
            <option value="all">समस्त शैलियाँ (All Styles)</option>
            <option value="devotional">शांत एवं भक्तिमय (Devotional)</option>
            <option value="teacher">शिक्षण शैली (Teacher)</option>
            <option value="storytelling">कहानी शैली (Storytelling)</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-48">
          <Search size={13} className="absolute left-2.5 top-2.5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="स्वर खोजें..."
            className="w-full pl-7 pr-2.5 py-1.5 rounded-xl border border-[#C59B27]/30 text-xs bg-white focus:outline-[#0B6E64]"
          />
        </div>
      </div>

      {/* Grid of Verified Distinct Voice Profiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {voices.map((voice) => {
          const isPlaying = activePlayingVoiceId === voice.id;
          const isSelected = selectedVoiceId === voice.id;
          const isFemale = voice.gender === 'female';

          return (
            <div
              key={voice.id}
              onClick={() => setSelectedVoiceId(voice.id)}
              className={`p-4 rounded-3xl bg-white border-2 transition relative flex flex-col justify-between space-y-3 cursor-pointer shadow-xs ${
                isSelected
                  ? 'border-[#0B6E64] ring-2 ring-[#0B6E64]/20 shadow-md'
                  : 'border-[#C59B27]/25 hover:border-[#0B6E64]/50'
              }`}
            >
              {/* Top Header Row */}
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-base shadow-xs shrink-0 ${
                        isFemale
                          ? 'bg-gradient-to-tr from-pink-500 to-rose-400 text-white'
                          : 'bg-gradient-to-tr from-[#102A43] to-[#0B6E64] text-white'
                      }`}
                    >
                      {voice.hindi_title ? voice.hindi_title.slice(0, 1) : voice.display_name.slice(0, 1)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <h4 className="font-bold text-sm text-[#102A43] font-devanagari">
                          {voice.display_name} ({voice.hindi_title})
                        </h4>
                        {voice.is_default && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                            Default
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#8A6707] font-bold font-devanagari block">
                        {voice.style_badge_devanagari}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleToggleFavourite(e, voice.id)}
                    className="p-1 text-gray-400 hover:text-amber-500 transition cursor-pointer"
                  >
                    <Star
                      size={16}
                      className={voice.is_favourite ? 'text-amber-500 fill-amber-500' : ''}
                    />
                  </button>
                </div>

                {/* Badges & Meta */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isFemale
                        ? 'bg-pink-50 text-pink-700 border border-pink-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {isFemale ? 'Female' : 'Male'} ({voice.locale})
                  </span>

                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-mono font-bold">
                    {voice.provider_voice_id}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-[#1E293B]/80 font-devanagari mt-2 leading-relaxed line-clamp-2">
                  {voice.description}
                </p>
              </div>

              {/* Sample Phrase Box */}
              <div className="p-2.5 rounded-2xl bg-[#FAF7F2] border border-[#C59B27]/20 space-y-1">
                <span className="text-[10px] font-bold text-[#8A6707] uppercase tracking-wider font-devanagari block">
                  नमूना पाठ (Sample Audition):
                </span>
                <p className="text-xs text-[#102A43] font-devanagari italic leading-snug">
                  "{voice.sample_phrase_devanagari}"
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayVoice(voice);
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-xs ${
                    isPlaying
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-[#0B6E64] text-white hover:bg-[#0B6E64]/90'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square size={13} />
                      <span>रोकें (Stop)</span>
                    </>
                  ) : (
                    <>
                      <Play size={13} className="ml-0.5" />
                      <span>▶ सुनें (Listen Audition)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVoiceId(voice.id);
                    if (onSelectVoiceForContent) {
                      onSelectVoiceForContent(voice.id, selectedNarrationMode);
                    }
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1 ${
                    isSelected
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold'
                      : 'bg-[#FAF7F2] border border-[#C59B27]/30 text-[#102A43] hover:bg-[#FAF3E3]'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <CheckCircle2 size={13} className="text-emerald-700" />
                      <span>चयनित ✓</span>
                    </>
                  ) : (
                    <span>चयन करें</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Voice Details & Telemetry Output */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#FAF7F2] border border-[#C59B27]/30 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C59B27]/20 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-[#0B6E64]/15 text-[#0B6E64]">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                ऑडियो उत्पादन एवं सत्यापन कंसोल (Audio Generation & Telemetry)
              </h3>
              <p className="text-xs text-[#1E293B]/70 font-devanagari">
                चयनित स्वर: <strong>{ttsService.getVoiceDetails(selectedVoiceId).display_name}</strong> ({ttsService.getVoiceDetails(selectedVoiceId).provider_voice_id})
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerateAndVerifyAudio}
            className="px-4 py-2 rounded-xl bg-[#0B6E64] text-white text-xs font-bold font-devanagari flex items-center space-x-1.5 hover:bg-[#0B6E64]/90 shadow-sm cursor-pointer"
          >
            <Sparkles size={14} />
            <span>ध्वनि उत्पन्न एवं प्रमाणित करें (Generate Audio)</span>
          </button>
        </div>

        {generationSuccessNotice && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{generationSuccessNotice}</span>
          </div>
        )}

        {/* Telemetry Log Window */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[#1E293B]/70 uppercase tracking-wider font-mono">
            Provider Logs & Debugging Telemetry:
          </span>
          <div className="p-3 rounded-2xl bg-[#102A43] text-emerald-400 font-mono text-[11px] space-y-1 overflow-x-auto max-h-32">
            {telemetryLog.length === 0 ? (
              <p className="text-white/50">
                [Ready] Select any voice card or click '▶ Listen' to inspect provider voice execution telemetry...
              </p>
            ) : (
              telemetryLog.map((log, idx) => (
                <div key={idx} className="leading-snug">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
