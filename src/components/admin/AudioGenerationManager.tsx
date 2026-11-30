import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Volume2,
  Square,
  Play,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Clock,
  ShieldCheck,
  Upload,
  BookA,
  Search,
  Filter,
  Layers,
  ChevronDown,
  Info,
  Check,
  X,
  FileAudio,
  Radio,
  Sliders,
  AlertCircle
} from 'lucide-react';
import { Lesson, Story, CuratedVoiceId, ReadingMode, AudioStatus } from '../../types';
import { CURATED_VOICE_PROFILES, READING_MODE_CONFIG } from '../../data/ttsVoiceData';
import { ttsService } from '../../utils/ttsService';
import { devotionalAudioEngine } from '../../utils/audioEngine';
import { AudioFileUploadControl } from '../common/AudioFileUploadControl';

interface AudioGenerationManagerProps {
  lessons: Lesson[];
  stories: Story[];
  onUpdateLesson: (lesson: Lesson) => void;
  onUpdateStory: (story: Story) => void;
}

type FilterStatus = 'all' | 'missing' | 'ready' | 'generating' | 'outdated' | 'needs_review' | 'failed';

export const AudioGenerationManager: React.FC<AudioGenerationManagerProps> = ({
  lessons,
  stories,
  onUpdateLesson,
  onUpdateStory,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Bulk processing state
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0, message: '' });
  const [batchVoiceOverride, setBatchVoiceOverride] = useState<CuratedVoiceId | 'auto'>('auto');

  // Fix Pronunciation Modal State
  const [fixPronunModal, setFixPronunModal] = useState<{
    isOpen: boolean;
    contentId: string;
    contentTitle: string;
    word: string;
    phoneticReplacement: string;
    category: string;
    notes: string;
    applyToAllFuture: boolean;
    previewAudioUrl?: string;
    isTesting: boolean;
    testSuccess?: boolean;
  }>({
    isOpen: false,
    contentId: '',
    contentTitle: '',
    word: '',
    phoneticReplacement: '',
    category: 'pushtimarg_names',
    notes: '',
    applyToAllFuture: true,
    isTesting: false,
  });

  // Custom Audio Upload Modal State
  const [customAudioModal, setCustomAudioModal] = useState<{
    isOpen: boolean;
    contentId: string;
    contentTitle: string;
    isLesson: boolean;
    audioUrl: string;
  }>({
    isOpen: false,
    contentId: '',
    contentTitle: '',
    isLesson: true,
    audioUrl: '',
  });

  // Combine lessons and stories into unified items
  const allItems = [
    ...lessons.map((l) => ({
      id: l.id,
      title: l.titleDevanagari,
      subtitle: l.subtitle || l.category,
      category: l.category,
      type: 'lesson' as const,
      text: l.devanagariText,
      audioUrl: l.audioUrl,
      durationSeconds: l.audioDurationSeconds,
      voiceId: (l.curatedVoiceId || (l.voiceSelection === 'male' ? 'keshav' : 'vaani')) as CuratedVoiceId,
      readingMode: (l.readingMode || (l.narrationMode === 'storytelling' ? 'story' : l.narrationMode === 'learning_teaching' ? 'learning' : 'recitation')) as ReadingMode,
      status: (l.audioStatus || (l.audioVerification?.isVerified ? 'ready' : l.audioUrl && l.audioUrl.length > 10 ? 'ready' : 'pending')) as AudioStatus,
      rawItem: l,
    })),
    ...stories.map((s) => ({
      id: s.id,
      title: s.titleDevanagari,
      subtitle: s.categoryTitle || 'पुष्टिमार्गीय कथा',
      category: s.categoryTitle,
      type: 'story' as const,
      text: s.storyTextHindi,
      audioUrl: s.audioUrl,
      durationSeconds: s.audioDurationSeconds || s.durationSeconds || 180,
      voiceId: (s.curatedVoiceId || 'meera') as CuratedVoiceId,
      readingMode: (s.readingMode || 'story') as ReadingMode,
      status: (s.audioStatus || (s.audioVerification?.isVerified ? 'ready' : s.audioUrl && s.audioUrl.length > 10 ? 'ready' : 'pending')) as AudioStatus,
      rawItem: s,
    })),
  ];

  // Filter items
  const filteredItems = allItems.filter((item) => {
    // Status Filter
    if (activeFilter === 'missing') {
      if (item.status === 'ready' || item.status === 'approved') return false;
    } else if (activeFilter === 'ready') {
      if (item.status !== 'ready' && item.status !== 'approved') return false;
    } else if (activeFilter === 'generating') {
      if (item.status !== 'generating') return false;
    } else if (activeFilter === 'outdated') {
      if (item.status !== 'outdated') return false;
    } else if (activeFilter === 'needs_review') {
      if (item.status !== 'needs_review') return false;
    } else if (activeFilter === 'failed') {
      if (item.status !== 'failed' && item.status !== 'error') return false;
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Calculate statistics
  const stats = {
    total: allItems.length,
    ready: allItems.filter((i) => i.status === 'ready' || i.status === 'approved').length,
    generating: allItems.filter((i) => i.status === 'generating').length,
    outdated: allItems.filter((i) => i.status === 'outdated').length,
    needsReview: allItems.filter((i) => i.status === 'needs_review').length,
    failed: allItems.filter((i) => i.status === 'failed' || i.status === 'error').length,
    missing: allItems.filter((i) => !i.audioUrl || i.status === 'pending').length,
  };

  // Toggle selection
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map((i) => i.id)));
    }
  };

  const toggleSelectItem = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  // Play / Preview audio
  const handlePlayPreview = async (item: typeof allItems[0]) => {
    if (playingId === item.id) {
      devotionalAudioEngine.stopSpeaking();
      setPlayingId(null);
      return;
    }

    setPlayingId(item.id);
    if (item.audioUrl && item.audioUrl.startsWith('data:audio')) {
      devotionalAudioEngine.playAudioUrl(item.audioUrl, () => setPlayingId(null));
    } else {
      await ttsService.previewVoice(
        item.voiceId,
        item.text.slice(0, 160),
        1.0,
        item.readingMode,
        () => setPlayingId(null)
      );
    }
  };

  // Single Item Generation
  const handleGenerateSingle = async (item: typeof allItems[0]) => {
    updateItemStatus(item.id, item.type, 'generating');

    try {
      const voiceToUse = item.voiceId;
      const res = await ttsService.generateAudio({
        contentId: item.id,
        text: item.text,
        voiceId: voiceToUse,
        speed: 1.0,
        mode: item.readingMode,
      });

      if (res.success && res.audioUrl) {
        if (item.type === 'lesson') {
          const l = item.rawItem as Lesson;
          onUpdateLesson({
            ...l,
            audioUrl: res.audioUrl,
            audioDurationSeconds: res.durationSeconds,
            curatedVoiceId: voiceToUse,
            audioStatus: 'ready',
            audioVerification: {
              ...l.audioVerification,
              isVerified: true,
              verificationDate: new Date().toISOString().split('T')[0],
              voiceId: voiceToUse,
              audioType: 'ai_generated',
            },
          });
        } else {
          const s = item.rawItem as Story;
          onUpdateStory({
            ...s,
            audioUrl: res.audioUrl,
            audioDurationSeconds: res.durationSeconds,
            durationSeconds: res.durationSeconds,
            curatedVoiceId: voiceToUse,
            audioStatus: 'ready',
            audioVerification: {
              ...s.audioVerification,
              isVerified: true,
              verificationDate: new Date().toISOString().split('T')[0],
              voiceId: voiceToUse,
              audioType: 'ai_generated',
            },
          });
        }
      } else {
        updateItemStatus(item.id, item.type, 'failed');
      }
    } catch {
      updateItemStatus(item.id, item.type, 'failed');
    }
  };

  // Approve Audio
  const handleApproveAudio = (item: typeof allItems[0]) => {
    if (item.type === 'lesson') {
      const l = item.rawItem as Lesson;
      onUpdateLesson({
        ...l,
        audioStatus: 'approved',
        audioVerification: {
          ...l.audioVerification,
          isVerified: true,
          verifiedDate: new Date().toISOString().split('T')[0],
          verificationDate: new Date().toISOString().split('T')[0],
        },
      });
    } else {
      const s = item.rawItem as Story;
      onUpdateStory({
        ...s,
        audioStatus: 'approved',
        audioVerification: {
          ...s.audioVerification,
          isVerified: true,
          verifiedDate: new Date().toISOString().split('T')[0],
          verificationDate: new Date().toISOString().split('T')[0],
        },
      });
    }
  };

  // Update item status helper
  const updateItemStatus = (id: string, type: 'lesson' | 'story', status: AudioStatus) => {
    if (type === 'lesson') {
      const l = lessons.find((item) => item.id === id);
      if (l) {
        onUpdateLesson({ ...l, audioStatus: status });
      }
    } else {
      const s = stories.find((item) => item.id === id);
      if (s) {
        onUpdateStory({ ...s, audioStatus: status });
      }
    }
  };

  // Change Voice for an item
  const handleChangeVoice = (item: typeof allItems[0], newVoiceId: CuratedVoiceId) => {
    if (item.type === 'lesson') {
      const l = item.rawItem as Lesson;
      onUpdateLesson({
        ...l,
        curatedVoiceId: newVoiceId,
        audioStatus: l.audioUrl ? 'outdated' : 'pending',
      });
    } else {
      const s = item.rawItem as Story;
      onUpdateStory({
        ...s,
        curatedVoiceId: newVoiceId,
        audioStatus: s.audioUrl ? 'outdated' : 'pending',
      });
    }
  };

  // Bulk Generation Execution
  const handleBulkGenerate = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkProcessing(true);
    const targetItems = allItems.filter((i) => selectedIds.has(i.id));
    setBulkProgress({ current: 0, total: targetItems.length, message: 'शुरू हो रहा है...' });

    let current = 0;
    for (const item of targetItems) {
      current++;
      setBulkProgress({
        current,
        total: targetItems.length,
        message: `ऑडियो निर्माण: ${item.title} (${current}/${targetItems.length})`,
      });

      // Mark generating
      updateItemStatus(item.id, item.type, 'generating');

      try {
        const voiceToUse =
          batchVoiceOverride !== 'auto'
            ? batchVoiceOverride
            : item.type === 'story'
            ? 'meera'
            : item.readingMode === 'recitation'
            ? 'keshav'
            : 'vaani';

        const res = await ttsService.generateAudio({
          contentId: item.id,
          text: item.text,
          voiceId: voiceToUse,
          speed: 1.0,
          mode: item.readingMode,
        });

        if (res.success && res.audioUrl) {
          if (item.type === 'lesson') {
            const l = item.rawItem as Lesson;
            onUpdateLesson({
              ...l,
              audioUrl: res.audioUrl,
              audioDurationSeconds: res.durationSeconds,
              curatedVoiceId: voiceToUse,
              audioStatus: 'ready',
              audioVerification: {
                ...l.audioVerification,
                isVerified: true,
                verificationDate: new Date().toISOString().split('T')[0],
                voiceId: voiceToUse,
                audioType: 'ai_generated',
              },
            });
          } else {
            const s = item.rawItem as Story;
            onUpdateStory({
              ...s,
              audioUrl: res.audioUrl,
              audioDurationSeconds: res.durationSeconds,
              durationSeconds: res.durationSeconds,
              curatedVoiceId: voiceToUse,
              audioStatus: 'ready',
              audioVerification: {
                ...s.audioVerification,
                isVerified: true,
                verificationDate: new Date().toISOString().split('T')[0],
                voiceId: voiceToUse,
                audioType: 'ai_generated',
              },
            });
          }
        } else {
          updateItemStatus(item.id, item.type, 'failed');
        }
      } catch {
        updateItemStatus(item.id, item.type, 'failed');
      }

      // Small pause between background tasks
      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    setIsBulkProcessing(false);
    setSelectedIds(new Set());
  };

  // Bulk Approve All Ready
  const handleBulkApprove = () => {
    const readyItems = allItems.filter((i) => i.status === 'ready');
    readyItems.forEach((item) => handleApproveAudio(item));
  };

  // Bulk Regenerate Outdated
  const handleBulkRegenerateOutdated = async () => {
    const outdated = allItems.filter((i) => i.status === 'outdated');
    if (outdated.length === 0) return;
    setSelectedIds(new Set(outdated.map((i) => i.id)));
    // Trigger bulk generation for these
  };

  // Fix Pronunciation Modal Handlers
  const handleOpenFixPronunciation = (item: typeof allItems[0]) => {
    setFixPronunModal({
      isOpen: true,
      contentId: item.id,
      contentTitle: item.title,
      word: '',
      phoneticReplacement: '',
      category: 'pushtimarg_names',
      notes: `${item.title} हेतु विशेष उच्चारण नियम`,
      applyToAllFuture: true,
      isTesting: false,
    });
  };

  const handleTestPronunciation = async () => {
    if (!fixPronunModal.phoneticReplacement && !fixPronunModal.word) return;
    setFixPronunModal((prev) => ({ ...prev, isTesting: true }));

    const res = await ttsService.testPronunciation({
      text: fixPronunModal.phoneticReplacement || fixPronunModal.word,
      voiceId: 'vaani',
    });

    if (res) {
      setFixPronunModal((prev) => ({
        ...prev,
        isTesting: false,
        testSuccess: true,
        previewAudioUrl: res.audioUrl,
      }));
    } else {
      setFixPronunModal((prev) => ({ ...prev, isTesting: false }));
    }
  };

  const handleSavePronunciationRule = async () => {
    if (!fixPronunModal.word || !fixPronunModal.phoneticReplacement) return;

    await ttsService.savePronunciationRule({
      word: fixPronunModal.word.trim(),
      phoneticReplacement: fixPronunModal.phoneticReplacement.trim(),
      category: fixPronunModal.category,
      notes: fixPronunModal.notes,
    });

    // Close modal and prompt to regenerate audio for content
    const targetContentId = fixPronunModal.contentId;
    setFixPronunModal((prev) => ({ ...prev, isOpen: false }));

    const target = allItems.find((i) => i.id === targetContentId);
    if (target) {
      handleGenerateSingle(target);
    }
  };

  // Custom Audio Modal Handlers
  const handleOpenCustomAudio = (item: typeof allItems[0]) => {
    setCustomAudioModal({
      isOpen: true,
      contentId: item.id,
      contentTitle: item.title,
      isLesson: item.type === 'lesson',
      audioUrl: item.audioUrl || '',
    });
  };

  const handleSaveCustomAudio = () => {
    if (!customAudioModal.audioUrl) return;

    if (customAudioModal.isLesson) {
      const l = lessons.find((item) => item.id === customAudioModal.contentId);
      if (l) {
        onUpdateLesson({
          ...l,
          audioUrl: customAudioModal.audioUrl,
          audioType: 'recorded_upload',
          audioStatus: 'ready',
          audioVerification: {
            ...l.audioVerification,
            isVerified: true,
            audioType: 'recorded_upload',
            verificationDate: new Date().toISOString().split('T')[0],
          },
        });
      }
    } else {
      const s = stories.find((item) => item.id === customAudioModal.contentId);
      if (s) {
        onUpdateStory({
          ...s,
          audioUrl: customAudioModal.audioUrl,
          audioType: 'recorded_upload',
          audioStatus: 'ready',
          audioVerification: {
            ...s.audioVerification,
            isVerified: true,
            audioType: 'recorded_upload',
            verificationDate: new Date().toISOString().split('T')[0],
          },
        });
      }
    }

    setCustomAudioModal((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#102A43] via-[#0B6E64] to-[#102A43] text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold tracking-wide uppercase backdrop-blur-xs">
              <Sparkles size={12} className="text-[#F6AD55]" />
              <span>Bulk Audio Generation Manager</span>
            </div>
            <h2 className="text-xl font-bold font-devanagari text-white">
              पुष्टिमार्ग ऑडियो जनरेशन प्रबंधक (Audio Generation Manager)
            </h2>
            <p className="text-xs text-white/80 font-devanagari leading-relaxed">
              समस्त पाठों, स्तोत्रों एवं कथाओं का स्वचालित भारतीय AI स्वर निर्माण। व्यवस्थापक को कभी भी हस्तचालित रूप से ऑडियो फ़ाइल डाउनलोड अथवा पुनः अपलोड करने की आवश्यकता नहीं है।
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {isBulkProcessing ? (
              <div className="px-4 py-2 rounded-2xl bg-amber-500/90 text-white text-xs font-bold flex items-center space-x-2 animate-pulse shadow-sm">
                <RotateCw size={14} className="animate-spin" />
                <span>निर्मित हो रहा है...</span>
              </div>
            ) : (
              <button
                onClick={handleBulkApprove}
                className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer"
              >
                <CheckCircle2 size={14} />
                <span>तैयार ऑडियो अनुमोदित करें</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar (Visible when bulk generating) */}
      {isBulkProcessing && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-900 font-devanagari">
            <div className="flex items-center space-x-2">
              <RotateCw size={14} className="animate-spin text-amber-600" />
              <span>{bulkProgress.message}</span>
            </div>
            <span>
              {bulkProgress.current} / {bulkProgress.total} (
              {Math.round((bulkProgress.current / (bulkProgress.total || 1)) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-amber-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-[#0B6E64] h-2.5 rounded-full transition-all duration-300"
              style={{
                width: `${Math.round((bulkProgress.current / (bulkProgress.total || 1)) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        <button
          onClick={() => setActiveFilter('all')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-[#102A43] text-white border-[#102A43] shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-[#102A43] hover:border-[#0B6E64]'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">कुल सामग्री</span>
          <span className="text-lg font-bold font-mono">{stats.total}</span>
        </button>

        <button
          onClick={() => setActiveFilter('ready')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'ready'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-emerald-800 hover:border-emerald-500'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">तैयार / प्रमाणित</span>
          <span className="text-lg font-bold font-mono">{stats.ready}</span>
        </button>

        <button
          onClick={() => setActiveFilter('generating')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'generating'
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-amber-800 hover:border-amber-500'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">प्रगति पर</span>
          <span className="text-lg font-bold font-mono">{stats.generating}</span>
        </button>

        <button
          onClick={() => setActiveFilter('needs_review')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'needs_review'
              ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-purple-800 hover:border-purple-500'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">समीक्षाधीन</span>
          <span className="text-lg font-bold font-mono">{stats.needsReview}</span>
        </button>

        <button
          onClick={() => setActiveFilter('outdated')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'outdated'
              ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-amber-700 hover:border-amber-600'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">पुराना ऑडियो</span>
          <span className="text-lg font-bold font-mono">{stats.outdated}</span>
        </button>

        <button
          onClick={() => setActiveFilter('failed')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'failed'
              ? 'bg-red-600 text-white border-red-600 shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-red-800 hover:border-red-500'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">असफल</span>
          <span className="text-lg font-bold font-mono">{stats.failed}</span>
        </button>

        <button
          onClick={() => setActiveFilter('missing')}
          className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
            activeFilter === 'missing'
              ? 'bg-gray-700 text-white border-gray-700 shadow-sm'
              : 'bg-white border-[#C59B27]/20 text-gray-700 hover:border-gray-500'
          }`}
        >
          <span className="text-[10px] opacity-75 font-devanagari block">अनुपलब्ध</span>
          <span className="text-lg font-bold font-mono">{stats.missing}</span>
        </button>
      </div>

      {/* Bulk Action & Controls Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-[#C59B27]/30 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Checkbox Select All & Batch Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={toggleSelectAll}
            className="px-3 py-1.5 rounded-xl border border-[#C59B27]/30 text-xs font-bold text-[#102A43] hover:bg-[#FAF7F2] transition flex items-center space-x-1.5 cursor-pointer"
          >
            <div
              className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                selectedIds.size > 0 && selectedIds.size === filteredItems.length
                  ? 'bg-[#0B6E64] border-[#0B6E64] text-white'
                  : 'border-gray-400 bg-white'
              }`}
            >
              {selectedIds.size > 0 && selectedIds.size === filteredItems.length && <Check size={12} />}
            </div>
            <span>
              {selectedIds.size === filteredItems.length && filteredItems.length > 0
                ? 'अचयनित करें (Deselect)'
                : `सभी चुनें (${filteredItems.length})`}
            </span>
          </button>

          {selectedIds.size > 0 && (
            <>
              {/* Batch Voice Override */}
              <div className="flex items-center space-x-1 bg-[#FAF7F2] px-2 py-1 rounded-xl border border-[#C59B27]/20">
                <span className="text-[11px] font-bold text-[#102A43] font-devanagari">स्वर:</span>
                <select
                  value={batchVoiceOverride}
                  onChange={(e) => setBatchVoiceOverride(e.target.value as any)}
                  className="text-xs bg-white border border-[#C59B27]/30 rounded-lg p-1 font-devanagari"
                >
                  <option value="auto">स्वचालित (Auto / Context-aware)</option>
                  <option value="vaani">वाणी (शिक्षक)</option>
                  <option value="meera">मीरा (कथा)</option>
                  <option value="madhav">माधव (शिक्षक)</option>
                  <option value="keshav">केशव (स्तोत्र/भक्ति)</option>
                </select>
              </div>

              <button
                onClick={handleBulkGenerate}
                disabled={isBulkProcessing}
                className="px-3.5 py-1.5 rounded-xl bg-[#0B6E64] hover:bg-[#0B6E64]/90 text-white text-xs font-bold font-devanagari flex items-center space-x-1.5 shadow-sm transition cursor-pointer"
              >
                <Sparkles size={14} className="text-[#F6AD55]" />
                <span>चयनित का ऑडियो निर्माण करें ({selectedIds.size})</span>
              </button>
            </>
          )}

          {stats.outdated > 0 && (
            <button
              onClick={handleBulkRegenerateOutdated}
              className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold font-devanagari flex items-center space-x-1 hover:bg-amber-100 transition cursor-pointer"
            >
              <RotateCw size={13} />
              <span>पुराने ऑडियो पुनः बनाएँ ({stats.outdated})</span>
            </button>
          )}
        </div>

        {/* Right: Search */}
        <div className="relative w-full md:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="पाठ अथवा कथा खोजें..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#0B6E64]"
          />
        </div>
      </div>

      {/* Content Items List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-[#C59B27]/20 space-y-2">
            <Info size={28} className="mx-auto text-gray-400" />
            <p className="text-sm font-bold text-[#102A43] font-devanagari">
              कोई सामग्री नहीं मिली। फ़िल्टर अथवा खोज शब्द बदलें।
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isSelected = selectedIds.has(item.id);
            const isPlaying = playingId === item.id;
            const currentVoice = CURATED_VOICE_PROFILES.find((v) => v.id === item.voiceId) || CURATED_VOICE_PROFILES[0];
            const currentMode = READING_MODE_CONFIG.find((m) => m.id === item.readingMode) || READING_MODE_CONFIG[0];

            return (
              <div
                key={item.id}
                className={`p-4 rounded-3xl border-2 bg-white transition space-y-3 shadow-xs ${
                  isSelected
                    ? 'border-[#0B6E64] ring-2 ring-[#0B6E64]/20'
                    : 'border-[#C59B27]/20 hover:border-[#0B6E64]/40'
                }`}
              >
                {/* Header Row: Checkbox, Title, Badges */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                  <div className="flex items-center space-x-3 min-w-0">
                    <button
                      onClick={() => toggleSelectItem(item.id)}
                      className="p-1 cursor-pointer shrink-0"
                    >
                      <div
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${
                          isSelected
                            ? 'bg-[#0B6E64] border-[#0B6E64] text-white'
                            : 'border-gray-300 bg-white hover:border-[#0B6E64]'
                        }`}
                      >
                        {isSelected && <Check size={13} />}
                      </div>
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="font-bold text-sm text-[#102A43] font-devanagari truncate">
                          {item.title}
                        </h4>
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-[#FAF7F2] text-[#8A6707] font-bold border border-[#C59B27]/20">
                          {item.type === 'lesson' ? 'पाठ / स्तोत्र' : 'कथा'}
                        </span>
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-gray-100 text-gray-700 font-medium">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 font-devanagari truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center space-x-2 shrink-0">
                    {item.status === 'ready' || item.status === 'approved' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        <CheckCircle2 size={12} className="text-emerald-700" />
                        <span>● Ready</span>
                      </span>
                    ) : item.status === 'generating' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold animate-pulse">
                        <RotateCw size={12} className="animate-spin text-amber-700" />
                        <span>● Generating...</span>
                      </span>
                    ) : item.status === 'outdated' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                        <AlertTriangle size={12} className="text-amber-600" />
                        <span>● Outdated</span>
                      </span>
                    ) : item.status === 'failed' || item.status === 'error' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-bold">
                        <AlertCircle size={12} className="text-red-600" />
                        <span>● Audio generation failed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-bold">
                        <Clock size={12} className="text-gray-500" />
                        <span>● Pending</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Warning notice if outdated or failed */}
                {item.status === 'outdated' && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-devanagari flex items-center space-x-2">
                    <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                    <span>
                      पाठ सामग्री में परिवर्तन हुआ है। पुराना ऑडियो इस पाठ से मेल नहीं खा सकता। कृपया पुनः निर्माण करें।
                    </span>
                  </div>
                )}

                {item.status === 'failed' && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-devanagari flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <AlertCircle size={15} className="text-red-600 shrink-0" />
                      <span>ऑडियो निर्माण असफल रहा। आप पुनः प्रयास कर सकते हैं।</span>
                    </div>
                    <button
                      onClick={() => handleGenerateSingle(item)}
                      className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold text-[11px] hover:bg-red-700 transition cursor-pointer shrink-0"
                    >
                      Retry Generation
                    </button>
                  </div>
                )}

                {/* Audio Parameters & Voice Row */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs bg-[#FAF7F2] p-2.5 rounded-2xl border border-[#C59B27]/15">
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase font-mono">स्वर (Voice)</span>
                    <select
                      value={item.voiceId}
                      onChange={(e) => handleChangeVoice(item, e.target.value as CuratedVoiceId)}
                      className="mt-0.5 bg-white border border-[#C59B27]/30 rounded-lg p-1 text-xs font-devanagari font-bold text-[#0B6E64] w-full"
                    >
                      {CURATED_VOICE_PROFILES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.nameDevanagari} ({v.character})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase font-mono">शैली (Mode)</span>
                    <span className="font-bold text-[#102A43] font-devanagari block mt-1">
                      {currentMode.nameDevanagari}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase font-mono">भाषा (Language)</span>
                    <span className="font-bold text-[#102A43] font-devanagari block mt-1">
                      {item.type === 'lesson' ? 'संस्कृत / हिंदी' : 'हिंदी / ब्रजभाषा'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase font-mono">अवधि (Duration)</span>
                    <span className="font-mono font-bold text-[#102A43] block mt-1">
                      {Math.floor(item.durationSeconds / 60)}:
                      {String(item.durationSeconds % 60).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center space-x-1.5">
                    {/* Preview / Stop */}
                    <button
                      onClick={() => handlePlayPreview(item)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                        isPlaying
                          ? 'bg-red-500 text-white hover:bg-red-600'
                          : 'bg-[#0B6E64] text-white hover:bg-[#0B6E64]/90'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Square size={12} />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Play size={12} className="ml-0.5" />
                          <span>▶ Preview</span>
                        </>
                      )}
                    </button>

                    {/* Approve */}
                    <button
                      onClick={() => handleApproveAudio(item)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <CheckCircle2 size={13} />
                      <span>Approve</span>
                    </button>

                    {/* Regenerate Audio */}
                    <button
                      onClick={() => handleGenerateSingle(item)}
                      disabled={item.status === 'generating'}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] text-[#102A43] border border-[#C59B27]/30 hover:bg-[#FAF3E3] text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <RotateCw size={13} className={item.status === 'generating' ? 'animate-spin' : ''} />
                      <span>Regenerate</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {/* Fix Pronunciation */}
                    <button
                      onClick={() => handleOpenFixPronunciation(item)}
                      className="px-2.5 py-1.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 text-xs font-bold transition flex items-center space-x-1 cursor-pointer font-devanagari"
                      title="शब्द उच्चारण सुधार"
                    >
                      <BookA size={13} />
                      <span>Pronunciation</span>
                    </button>

                    {/* Upload Custom Audio */}
                    <button
                      onClick={() => handleOpenCustomAudio(item)}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 text-xs font-bold transition flex items-center space-x-1 cursor-pointer font-devanagari"
                      title="कस्टम ऑडियो अपलोड"
                    >
                      <Upload size={13} />
                      <span>Upload Custom Audio</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Fix Pronunciation Modal */}
      {fixPronunModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-5 max-w-lg w-full border border-[#C59B27]/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2 text-[#0B6E64]">
                <BookA size={18} />
                <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                  शब्द उच्चारण सुधार (Fix Pronunciation)
                </h3>
              </div>
              <button
                onClick={() => setFixPronunModal((prev) => ({ ...prev, isOpen: false }))}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-500 font-devanagari">
              सामग्री: <strong>{fixPronunModal.contentTitle}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#102A43] font-devanagari block">
                  अशुद्ध / मूल शब्द (Original Word) *
                </label>
                <input
                  type="text"
                  value={fixPronunModal.word}
                  onChange={(e) =>
                    setFixPronunModal((prev) => ({ ...prev, word: e.target.value }))
                  }
                  placeholder="उदा: श्रीनाथजी अथवा वल्लभाधीश"
                  className="w-full mt-1 p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari font-bold focus:outline-[#0B6E64]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#102A43] font-devanagari block">
                  ध्वन्यात्मक रूप (Spoken Phonetic Replacement) *
                </label>
                <input
                  type="text"
                  value={fixPronunModal.phoneticReplacement}
                  onChange={(e) =>
                    setFixPronunModal((prev) => ({
                      ...prev,
                      phoneticReplacement: e.target.value,
                    }))
                  }
                  placeholder="उदा: श्री नाथ जी अथवा वल्लभा धीश"
                  className="w-full mt-1 p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari font-bold text-[#0B6E64] focus:outline-[#0B6E64]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#102A43] font-devanagari block">
                  श्रेणी (Category)
                </label>
                <select
                  value={fixPronunModal.category}
                  onChange={(e) =>
                    setFixPronunModal((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="w-full mt-1 p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#0B6E64]"
                >
                  <option value="pushtimarg_names">पुष्टिमार्गीय नाम (Pushtimarg Names)</option>
                  <option value="shloka_stotra">स्तोत्र एवं श्लोक (Shloka / Stotra)</option>
                  <option value="braj_bhasha">ब्रजभाषा पद (Braj Bhasha)</option>
                  <option value="general">सामान्य (General)</option>
                </select>
              </div>

              {/* Checkbox: Apply this pronunciation to all future content */}
              <label className="flex items-center space-x-2 text-xs font-devanagari text-[#102A43] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={fixPronunModal.applyToAllFuture}
                  onChange={(e) =>
                    setFixPronunModal((prev) => ({
                      ...prev,
                      applyToAllFuture: e.target.checked,
                    }))
                  }
                  className="rounded text-[#0B6E64] focus:ring-[#0B6E64]"
                />
                <span className="font-bold">
                  इस उच्चारण को भविष्य की समस्त सामग्री पर लागू करें (Apply to all future content)
                </span>
              </label>

              {/* Test Audio Result */}
              {fixPronunModal.testSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-devanagari flex items-center space-x-2">
                  <CheckCircle2 size={15} className="text-emerald-600" />
                  <span>शुद्ध उच्चारण परीक्षण सफल!</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t">
              <button
                type="button"
                onClick={handleTestPronunciation}
                disabled={fixPronunModal.isTesting || !fixPronunModal.word}
                className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] text-[#0B6E64] border border-[#0B6E64]/30 hover:bg-[#0B6E64]/10 text-xs font-bold transition flex items-center space-x-1 cursor-pointer font-devanagari"
              >
                <Volume2 size={14} />
                <span>
                  {fixPronunModal.isTesting ? 'उच्चारण परीक्षण...' : 'सुधार सुनें (Preview)'}
                </span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setFixPronunModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-3.5 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
                >
                  रद्द करें
                </button>
                <button
                  type="button"
                  onClick={handleSavePronunciationRule}
                  disabled={!fixPronunModal.word || !fixPronunModal.phoneticReplacement}
                  className="px-4 py-2 rounded-xl bg-[#0B6E64] text-white text-xs font-bold hover:bg-[#0B6E64]/90 transition cursor-pointer font-devanagari flex items-center space-x-1.5"
                >
                  <Sparkles size={14} />
                  <span>सहेजें एवं ऑडियो पुनः बनाएं</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Audio Upload Modal */}
      {customAudioModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-5 max-w-lg w-full border border-[#C59B27]/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2 text-blue-700">
                <Upload size={18} />
                <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                  कस्टम ऑडियो अपलोड (Upload Custom Audio)
                </h3>
              </div>
              <button
                onClick={() => setCustomAudioModal((prev) => ({ ...prev, isOpen: false }))}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-600 font-devanagari">
              सामग्री: <strong>{customAudioModal.contentTitle}</strong>
            </p>
            <p className="text-[11px] text-gray-500 font-devanagari">
              यदि आपके पास किसी शास्त्रीय संगीतज्ञ अथवा बालक द्वारा गाया गया प्रमाणित ऑडियो है, तो आप यहाँ उसका URL अथवा फ़ाइल लिंक जोड़ सकते हैं। AI ऑडियो संरक्षित रहेगा।
            </p>

            <div className="space-y-3">
              <AudioFileUploadControl
                id="admin-manager-audio-file"
                label="कस्टम ऑडियो फ़ाइल (MP3, WAV, M4A)"
                sublabel="फ़ाइल चुनें, ड्रॉप करें अथवा सीधा ऑडियो लिंक दर्ज करें"
                audioUrl={customAudioModal.audioUrl}
                durationSeconds={180}
                onAudioChange={(data) =>
                  setCustomAudioModal((prev) => ({ ...prev, audioUrl: data.audioUrl }))
                }
                onClearAudio={() =>
                  setCustomAudioModal((prev) => ({ ...prev, audioUrl: '' }))
                }
                itemTitle={customAudioModal.contentTitle}
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setCustomAudioModal((prev) => ({ ...prev, isOpen: false }))}
                className="px-3.5 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
              >
                रद्द करें
              </button>
              <button
                type="button"
                onClick={handleSaveCustomAudio}
                disabled={!customAudioModal.audioUrl}
                className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 transition cursor-pointer font-devanagari flex items-center space-x-1.5"
              >
                <CheckCircle2 size={14} />
                <span>कस्टम ऑडियो लागू करें</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
