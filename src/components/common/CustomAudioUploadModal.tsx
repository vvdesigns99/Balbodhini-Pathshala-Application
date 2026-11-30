import React, { useState } from 'react';
import { X, Music, Check, Sparkles, BookOpen, AlertTriangle } from 'lucide-react';
import { Lesson, TimestampVerse } from '../../types';
import { useApp } from '../../context/AppContext';
import { AudioFileUploadControl } from './AudioFileUploadControl';
import { MorPankhIcon } from './DevotionalMotif';

export interface CustomAudioUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: Lesson;
  initialVerseIndex?: number; // -1 for entire chapter, >=0 for specific verse
}

export const CustomAudioUploadModal: React.FC<CustomAudioUploadModalProps> = ({
  isOpen,
  onClose,
  lesson,
  initialVerseIndex = -1,
}) => {
  const { updateLessonAudio } = useApp();

  const [targetScope, setTargetScope] = useState<'chapter' | 'verse'>(
    initialVerseIndex >= 0 ? 'verse' : 'chapter'
  );
  const [selectedVerseIndex, setSelectedVerseIndex] = useState<number>(
    initialVerseIndex >= 0 ? initialVerseIndex : 0
  );

  // Determine current audio values for selected scope
  const isVerseTarget = targetScope === 'verse' && lesson.verses && lesson.verses.length > 0;
  const currentVerse = isVerseTarget ? lesson.verses?.[selectedVerseIndex] : null;

  const initialAudioUrl = isVerseTarget
    ? currentVerse?.audioUrl || ''
    : lesson.audioUrl || '';
  const initialDuration = isVerseTarget
    ? 30
    : lesson.audioDurationSeconds || 180;

  const [audioData, setAudioData] = useState<{
    audioUrl: string;
    durationSeconds: number;
    fileName?: string;
  }>({
    audioUrl: initialAudioUrl,
    durationSeconds: initialDuration,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleScopeChange = (scope: 'chapter' | 'verse', vIdx?: number) => {
    setTargetScope(scope);
    const verseIdx = vIdx !== undefined ? vIdx : selectedVerseIndex;
    if (scope === 'verse' && lesson.verses && lesson.verses[verseIdx]) {
      const v = lesson.verses[verseIdx];
      setAudioData({
        audioUrl: v.audioUrl || '',
        durationSeconds: 30,
      });
    } else {
      setAudioData({
        audioUrl: lesson.audioUrl || '',
        durationSeconds: lesson.audioDurationSeconds || 180,
      });
    }
  };

  const handleSave = () => {
    const verseIdx = targetScope === 'verse' ? selectedVerseIndex : undefined;
    updateLessonAudio(lesson.id, audioData.audioUrl, audioData.durationSeconds, verseIdx);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleClear = () => {
    const verseIdx = targetScope === 'verse' ? selectedVerseIndex : undefined;
    updateLessonAudio(lesson.id, '', 0, verseIdx);
    setAudioData({ audioUrl: '', durationSeconds: 0 });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-[#FAF7F2] rounded-[32px] border-2 border-[#C59B27]/40 shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-linear-to-r from-[#0B6E64] to-[#085049] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <span className="p-2 rounded-xl bg-white/15">
              <Music size={20} className="text-amber-200" />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-devanagari flex items-center space-x-1.5">
                <span>कस्टम ऑडियो फ़ाइल अपलोड</span>
                <MorPankhIcon size={16} className="text-amber-300" />
              </h3>
              <p className="text-xs text-white/80 font-devanagari truncate max-w-md">
                अध्याय: {lesson.titleDevanagari}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Helpful Guidance Notice */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start space-x-2.5">
            <Sparkles size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold font-devanagari">
                स्वर-सुधार एवं प्रामाणिक वाचन सुविधा (Custom Voiceover Override)
              </p>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                यदि AI वॉइस-ओवर (Voice Over) उच्चारण, विराम अथवा गति में सही प्रकार से काम नहीं कर रहा हो, तो आप यहाँ इस सम्पूर्ण अध्याय अथवा किसी एक विशिष्ट श्लोक के लिए अपनी स्वयं की रिकॉर्डेड ऑडियो फ़ाइल (MP3, WAV, M4A) अपलोड कर सकते हैं।
              </p>
            </div>
          </div>

          {/* Scope Selection (Whole Chapter vs Specific Verse) */}
          {lesson.verses && lesson.verses.length > 0 && (
            <div className="p-4 rounded-2xl bg-white border border-[#C59B27]/30 space-y-3 shadow-xs">
              <label className="text-xs font-bold text-[#102A43] font-devanagari block">
                ऑडियो किसके लिए लागू करना है? (Upload Scope)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleScopeChange('chapter')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center space-x-2.5 ${
                    targetScope === 'chapter'
                      ? 'bg-[#0B6E64]/10 border-[#0B6E64] text-[#0B6E64] font-bold shadow-xs'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <BookOpen size={16} className={targetScope === 'chapter' ? 'text-[#0B6E64]' : 'text-gray-400'} />
                  <div>
                    <p className="text-xs font-bold font-devanagari">सम्पूर्ण अध्याय / पाठ</p>
                    <p className="text-[10px] text-gray-500">सभी {lesson.verses.length} श्लोकों का सम्मिलित पाठ</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleScopeChange('verse', 0)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center space-x-2.5 ${
                    targetScope === 'verse'
                      ? 'bg-[#0B6E64]/10 border-[#0B6E64] text-[#0B6E64] font-bold shadow-xs'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Music size={16} className={targetScope === 'verse' ? 'text-[#0B6E64]' : 'text-gray-400'} />
                  <div>
                    <p className="text-xs font-bold font-devanagari">विशिष्ट श्लोक (Specific Shloka)</p>
                    <p className="text-[10px] text-gray-500">किसी एक श्लोक की अलग रिकॉर्डिंग</p>
                  </div>
                </button>
              </div>

              {/* If Specific Shloka selected, show verse picker */}
              {targetScope === 'verse' && (
                <div className="pt-2 space-y-1.5 border-t border-gray-100">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    श्लोक चुनें:
                  </label>
                  <select
                    value={selectedVerseIndex}
                    onChange={(e) => {
                      const idx = parseInt(e.target.value, 10);
                      setSelectedVerseIndex(idx);
                      handleScopeChange('verse', idx);
                    }}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/40 text-xs font-devanagari bg-white text-[#102A43] font-medium"
                  >
                    {lesson.verses.map((v, idx) => (
                      <option key={idx} value={idx}>
                        श्लोक {v.verseNumber}: {v.sanskrit.substring(0, 45)}...
                      </option>
                    ))}
                  </select>

                  {/* Shloka Text Preview */}
                  {currentVerse && (
                    <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs font-devanagari text-[#102A43] leading-relaxed">
                      <p className="font-bold text-[#0B6E64] mb-0.5">श्लोक {currentVerse.verseNumber}:</p>
                      <p className="italic font-medium">{currentVerse.sanskrit}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Audio Upload Control */}
          <AudioFileUploadControl
            id="modal-audio-file-upload"
            label={
              targetScope === 'verse'
                ? `श्लोक ${selectedVerseIndex + 1} का ऑडियो फ़ाइल`
                : `अध्याय «${lesson.titleDevanagari}» का ऑडियो फ़ाइल`
            }
            sublabel="MP3, WAV, M4A फ़ाइल अपलोड करें अथवा सीधा ऑडियो लिंक डालें"
            audioUrl={audioData.audioUrl}
            durationSeconds={audioData.durationSeconds}
            onAudioChange={(data) => {
              setAudioData({
                audioUrl: data.audioUrl,
                durationSeconds: data.durationSeconds,
                fileName: data.fileName,
              });
            }}
            onClearAudio={handleClear}
            itemTitle={
              targetScope === 'verse'
                ? `श्लोक ${selectedVerseIndex + 1}`
                : lesson.titleDevanagari
            }
          />

          {savedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold font-devanagari flex items-center space-x-2 animate-in fade-in">
              <Check size={16} className="text-emerald-600" />
              <span>ऑडियो सफलतापूर्वक सुरक्षित किया गया! अब यह तुरंत सक्रिय है।</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#C59B27]/20 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 transition cursor-pointer"
          >
            रद्द करें
          </button>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={!audioData.audioUrl}
              className="px-5 py-2.5 rounded-xl bg-[#0B6E64] hover:bg-[#0B6E64]/90 text-white text-xs sm:text-sm font-bold transition flex items-center space-x-2 cursor-pointer shadow-md disabled:opacity-50"
            >
              <Check size={15} />
              <span>ऑडियो लागू करें (Apply Custom Audio)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
