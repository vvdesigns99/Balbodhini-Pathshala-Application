import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Music,
  Play,
  Pause,
  Trash2,
  Link2,
  FileAudio,
  CheckCircle,
  Clock,
  Sparkles,
  Volume2,
  AlertCircle,
} from 'lucide-react';
import { MorPankhIcon } from './DevotionalMotif';

export interface AudioFileUploadControlProps {
  id?: string;
  label?: string;
  sublabel?: string;
  audioUrl?: string;
  durationSeconds?: number;
  onAudioChange: (data: {
    audioUrl: string;
    durationSeconds: number;
    fileName?: string;
    audioType: 'recorded_upload';
  }) => void;
  onClearAudio?: () => void;
  compact?: boolean;
  itemTitle?: string;
}

export const AudioFileUploadControl: React.FC<AudioFileUploadControlProps> = ({
  id = 'custom-audio-upload',
  label = 'कस्टम ऑडियो फ़ाइल अपलोड करें (Custom Audio Upload)',
  sublabel = 'यदि AI स्वर संतोषजनक न हो, तो इस पाठ/श्लोक हेतु अपनी प्रामाणिक स्वर फ़ाइल (MP3, WAV, M4A) अपलोड करें',
  audioUrl = '',
  durationSeconds = 0,
  onAudioChange,
  onClearAudio,
  compact = false,
  itemTitle,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState(audioUrl && !audioUrl.startsWith('data:') ? audioUrl : '');
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);
  const [previewDuration, setPreviewDuration] = useState(durationSeconds || 0);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeText, setFileSizeText] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync when audioUrl changes from outside
  useEffect(() => {
    if (audioUrl && !audioUrl.startsWith('data:')) {
      setUrlInput(audioUrl);
    }
    if (durationSeconds) {
      setPreviewDuration(durationSeconds);
    }
  }, [audioUrl, durationSeconds]);

  // Clean up preview audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const formatSeconds = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const processAudioFile = (file: File) => {
    setUploadError('');
    if (!file) return;

    // Check if file is audio
    const isAudioType = file.type.startsWith('audio/') || 
      /\.(mp3|wav|m4a|aac|ogg|opus|flac|weba|webm)$/i.test(file.name);

    if (!isAudioType) {
      setUploadError('कृपया मान्य ऑडियो फ़ाइल चुनें (MP3, WAV, M4A, OGG, AAC)');
      return;
    }

    // Check file size (e.g. 25MB max for local Base64/Blob)
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > 25) {
      setUploadError('फ़ाइल का आकार 25MB से कम होना चाहिए');
      return;
    }

    setFileName(file.name);
    setFileSizeText(sizeMb < 1 ? `${Math.round(file.size / 1024)} KB` : `${sizeMb.toFixed(1)} MB`);

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        // Measure duration using Audio element
        const tempAudio = new Audio(dataUrl);
        tempAudio.onloadedmetadata = () => {
          const dur = Math.round(tempAudio.duration) || 60;
          setPreviewDuration(dur);
          onAudioChange({
            audioUrl: dataUrl,
            durationSeconds: dur,
            fileName: file.name,
            audioType: 'recorded_upload',
          });
        };
        tempAudio.onerror = () => {
          // If metadata load fails, still deliver audioUrl with fallback duration
          setPreviewDuration(120);
          onAudioChange({
            audioUrl: dataUrl,
            durationSeconds: 120,
            fileName: file.name,
            audioType: 'recorded_upload',
          });
        };
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAudioFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processAudioFile(file);
    }
  };

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) return;
    setUploadError('');
    const tempAudio = new Audio(urlInput.trim());
    tempAudio.onloadedmetadata = () => {
      const dur = Math.round(tempAudio.duration) || 120;
      setPreviewDuration(dur);
      onAudioChange({
        audioUrl: urlInput.trim(),
        durationSeconds: dur,
        fileName: urlInput.split('/').pop() || 'Remote Audio',
        audioType: 'recorded_upload',
      });
    };
    tempAudio.onerror = () => {
      onAudioChange({
        audioUrl: urlInput.trim(),
        durationSeconds: 180,
        fileName: 'Remote Audio',
        audioType: 'recorded_upload',
      });
    };
  };

  const togglePlayPreview = () => {
    if (!audioUrl) return;

    if (isPlayingPreview && audioRef.current) {
      audioRef.current.pause();
      setIsPlayingPreview(false);
      return;
    }

    if (!audioRef.current || audioRef.current.src !== audioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(audioUrl);
      audio.ontimeupdate = () => {
        setPreviewTime(Math.round(audio.currentTime));
      };
      audio.onended = () => {
        setIsPlayingPreview(false);
        setPreviewTime(0);
      };
      audio.onerror = () => {
        setIsPlayingPreview(false);
        setUploadError('ऑडियो पूर्वावलोकन चलाने में समस्या आई। फ़ाइल प्रारूप जाँचें।');
      };
      audioRef.current = audio;
    }

    audioRef.current.play()
      .then(() => setIsPlayingPreview(true))
      .catch((err) => {
        console.warn('Preview play error:', err);
        setIsPlayingPreview(false);
      });
  };

  const handleClear = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlayingPreview(false);
    setPreviewTime(0);
    setFileName('');
    setFileSizeText('');
    setUrlInput('');
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onClearAudio) {
      onClearAudio();
    }
  };

  // Compact layout (for verses list / quick inline buttons)
  if (compact) {
    return (
      <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#C59B27]/30 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Music size={14} className="text-[#0B6E64]" />
            <span className="font-bold text-[#102A43] font-devanagari">
              {label || 'श्लोक ऑडियो फ़ाइल'}
            </span>
          </div>
          {audioUrl ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center space-x-1">
              <CheckCircle size={11} />
              <span>कस्टम ऑडियो सक्रिय</span>
            </span>
          ) : (
            <span className="text-[10px] text-gray-500">AI स्वर लागू</span>
          )}
        </div>

        {audioUrl ? (
          <div className="flex items-center justify-between bg-white p-2 rounded-xl border border-emerald-300">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={togglePlayPreview}
                className="w-7 h-7 rounded-full bg-[#0B6E64] text-white flex items-center justify-center hover:bg-[#0B6E64]/90 cursor-pointer shadow-xs"
              >
                {isPlayingPreview ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
              </button>
              <div className="text-[11px] leading-tight">
                <p className="font-bold text-[#102A43] truncate max-w-[140px]">
                  {fileName || 'कस्टम रिकॉर्डेड ऑडियो'}
                </p>
                <p className="text-gray-500 font-mono text-[10px]">
                  {formatSeconds(previewTime)} / {formatSeconds(previewDuration)}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-bold cursor-pointer"
              >
                बदलें
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="हटाएं"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-1.5 px-3 rounded-xl bg-[#0B6E64]/10 hover:bg-[#0B6E64]/20 border border-[#0B6E64]/30 text-[#0B6E64] font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer transition"
            >
              <Upload size={13} />
              <span>ऑडियो फ़ाइल अपलोड करें (MP3/WAV)</span>
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.flac"
          onChange={handleFileSelect}
          className="hidden"
        />
        {uploadError && <p className="text-[10px] text-rose-600 font-bold">{uploadError}</p>}
      </div>
    );
  }

  // Full rich card layout
  return (
    <div className="p-4 sm:p-5 rounded-[24px] bg-[#FAF7F2] border border-[#C59B27]/30 space-y-3.5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-[#C59B27]/20 pb-2.5">
        <div className="flex items-center space-x-2">
          <span className="p-2 rounded-xl bg-[#0B6E64]/10 text-[#0B6E64]">
            <FileAudio size={18} />
          </span>
          <div>
            <h4 className="font-bold text-xs sm:text-sm text-[#102A43] font-devanagari flex items-center space-x-1.5">
              <span>{label}</span>
              <MorPankhIcon size={14} className="text-[#C59B27]" />
            </h4>
            <p className="text-[11px] text-[#102A43]/70 font-medium">
              {itemTitle ? `«${itemTitle}» के लिए: ` : ''}
              {sublabel}
            </p>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center space-x-2">
          {audioUrl ? (
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold flex items-center space-x-1">
              <CheckCircle size={13} />
              <span>कस्टम ऑडियो संबद्ध</span>
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-amber-100/80 text-amber-900 border border-amber-300/80 text-xs font-medium flex items-center space-x-1">
              <Sparkles size={12} className="text-amber-600" />
              <span>डिफ़ॉल्ट: AI भारतीय स्वर</span>
            </span>
          )}
        </div>
      </div>

      {/* Mode Switcher: File Upload vs URL */}
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'upload'
              ? 'bg-[#0B6E64] text-white shadow-xs'
              : 'bg-white text-[#102A43]/70 hover:bg-white/80 border border-[#C59B27]/25'
          }`}
        >
          <Upload size={13} />
          <span>डिवाइस से फ़ाइल अपलोड (File Upload)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'url'
              ? 'bg-[#0B6E64] text-white shadow-xs'
              : 'bg-white text-[#102A43]/70 hover:bg-white/80 border border-[#C59B27]/25'
          }`}
        >
          <Link2 size={13} />
          <span>क्लाउड / वेब लिंक (Audio URL)</span>
        </button>
      </div>

      {/* Tab 1: File Drag & Drop / Browse */}
      {activeTab === 'upload' && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-5 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer ${
            isDragging
              ? 'border-[#0B6E64] bg-[#0B6E64]/10 scale-[1.01]'
              : 'border-[#C59B27]/40 bg-white hover:border-[#0B6E64]/60 hover:bg-amber-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            id={id}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.flac"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center space-y-2">
            <span className="w-11 h-11 rounded-full bg-[#0B6E64]/10 text-[#0B6E64] flex items-center justify-center">
              <Upload size={20} />
            </span>
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-bold text-[#102A43] font-devanagari">
                ऑडियो फ़ाइल यहाँ खींचें (Drag & Drop) अथवा <span className="text-[#0B6E64] underline">ब्राउज़ करें</span>
              </p>
              <p className="text-[11px] text-gray-500">
                समर्थित प्रारूप: MP3, WAV, M4A, OGG, AAC (अधिकतम 25 MB)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: URL Input */}
      {activeTab === 'url' && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/audio/yamunashtakam.mp3"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#C59B27]/30 text-xs bg-white text-[#102A43] focus:outline-[#0B6E64]"
              />
            </div>
            <button
              type="button"
              onClick={handleUrlSubmit}
              className="px-4 py-2 rounded-xl bg-[#0B6E64] text-white text-xs font-bold hover:bg-[#0B6E64]/90 cursor-pointer shadow-xs shrink-0"
            >
              लिंक जोड़ें
            </button>
          </div>
          <p className="text-[10px] text-gray-500">
            सीधे MP3/WAV लिंक (CDN, Google Drive Direct, S3 या लोकल सर्वर पाथ) दर्ज करें।
          </p>
        </div>
      )}

      {/* Error Message */}
      {uploadError && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Active Audio Player Preview Card */}
      {audioUrl && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white border-2 border-emerald-300 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Music size={16} />
              </span>
              <div>
                <p className="text-xs font-bold text-[#102A43] truncate max-w-[220px] sm:max-w-md">
                  {fileName || 'अपलोड किया गया कस्टम ऑडियो'}
                </p>
                <div className="flex items-center space-x-2 text-[10px] text-gray-500 font-mono">
                  {fileSizeText && <span>{fileSizeText}</span>}
                  {fileSizeText && <span>•</span>}
                  <span className="flex items-center space-x-0.5">
                    <Clock size={10} />
                    <span>कुल अवधि: {formatSeconds(previewDuration)}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClear}
              className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center space-x-1 cursor-pointer transition"
            >
              <Trash2 size={12} />
              <span>हटाएं (Clear)</span>
            </button>
          </div>

          {/* Mini Playback Preview Controls */}
          <div className="flex items-center space-x-3 pt-1 border-t border-gray-100">
            <button
              type="button"
              onClick={togglePlayPreview}
              className="w-8 h-8 rounded-full bg-[#0B6E64] text-white flex items-center justify-center hover:bg-[#0B6E64]/90 transition shadow-xs cursor-pointer shrink-0"
              title={isPlayingPreview ? 'रोकें (Pause)' : 'सुनें (Play Preview)'}
            >
              {isPlayingPreview ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
            </button>

            {/* Time progress bar */}
            <div className="flex-1 space-y-1">
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-[#0B6E64] h-1.5 rounded-full transition-all duration-150"
                  style={{
                    width: `${previewDuration > 0 ? (previewTime / previewDuration) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                <span>{formatSeconds(previewTime)}</span>
                <span>{formatSeconds(previewDuration)}</span>
              </div>
            </div>

            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
              पूर्वावलोकन तैयार
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
