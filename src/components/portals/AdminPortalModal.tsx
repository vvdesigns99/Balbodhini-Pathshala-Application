import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Shield,
  Plus,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileEdit,
  Upload,
  Layers,
  Sparkles,
  Search,
  Check,
  Eye,
  Trash2,
  History,
  Database,
  DownloadCloud,
  Mic,
  Volume2,
  ShieldCheck,
  BookA,
  RotateCcw,
  RotateCw,
  Play,
  Square,
  Sparkle,
  Radio,
  BookMarked,
  Music,
  RefreshCw,
  Lock,
  RadioTower,
  LogOut,
} from 'lucide-react';
import {
  Lesson,
  Story,
  ContentStatus,
  VoicePersona,
  VoiceSelection,
  NarrationMode,
  PronunciationEntry,
  TTSVoice,
  CuratedVoiceId,
  ReadingMode,
  AudioStatus,
  TimestampVerse,
} from '../../types';
import { LESSON_SECTIONS } from '../../data/curriculumData';
import { STORY_CATEGORIES } from '../../data/kathaData';
import { CURATED_VOICE_PROFILES, READING_MODE_CONFIG } from '../../data/ttsVoiceData';
import {
  VOICE_OPTIONS,
  NARRATION_MODE_OPTIONS,
  devotionalAudioEngine,
  mapVoiceSelectionToPersona,
  mapPersonaToVoiceSelection,
} from '../../utils/audioEngine';
import { ttsService } from '../../utils/ttsService';
import { validateDevotionalContent, validateAudioGenerationParams } from '../../utils/guardrails';
import { TTSVoiceManagement } from '../admin/TTSVoiceManagement';
import { TTSVoiceSelector } from '../admin/TTSVoiceSelector';
import { AudioGenerationManager } from '../admin/AudioGenerationManager';
import { AirGapGuardrailsPanel } from '../admin/AirGapGuardrailsPanel';
import { AudioFileUploadControl } from '../common/AudioFileUploadControl';
import { CustomAudioUploadModal } from '../common/CustomAudioUploadModal';

export const AdminPortalModal: React.FC = () => {
  const {
    isAdminPortalOpen,
    setIsAdminPortalOpen,
    lessons,
    addLesson,
    updateLesson,
    deleteLesson,
    stories,
    addStory,
    updateStory,
    deleteStory,
    pronunciationDictionary,
    addPronunciationEntry,
    updatePronunciationEntry,
    deletePronunciationEntry,
    resetPronunciationDictionary,
    syncCurriculumAcrossRoles,
    lastSyncTime,
    isSyncing,
    airGapReport,
    isAdminAuthenticated,
    logoutAdmin,
    currentUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'lessons_list' | 'stories_list' | 'audio_manager' | 'tts_voices' | 'lesson_editor' | 'story_editor' | 'dictionary' | 'workflow' | 'schema' | 'airgap_guardrails'
  >('lessons_list');

  // Audio generation & outdating tracking
  const [originalLessonText, setOriginalLessonText] = useState('');
  const [curatedVoiceId, setCuratedVoiceId] = useState<CuratedVoiceId>('vaani');
  const [curatedReadingMode, setCuratedReadingMode] = useState<ReadingMode>('learning');
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const [originalStoryText, setOriginalStoryText] = useState('');
  const [storyCuratedVoiceId, setStoryCuratedVoiceId] = useState<CuratedVoiceId>('meera');
  const [storyCuratedReadingMode, setStoryCuratedReadingMode] = useState<ReadingMode>('story');
  const [isGeneratingStoryAudio, setIsGeneratingStoryAudio] = useState(false);
  const [storyAudioNotice, setStoryAudioNotice] = useState<string | null>(null);

  // ==========================================
  // Lesson Editor State
  // ==========================================
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [titleDev, setTitleDev] = useState('');
  const [titleEng, setTitleEng] = useState('');
  const [sectionId, setSectionId] = useState('2');
  const [category, setCategory] = useState('नित्यपाठ एवं स्तोत्र');
  const [raga, setRaga] = useState('सारंग');
  const [author, setAuthor] = useState('श्रीमन्महाप्रभु वल्लभाचार्यजी');
  const [devanagariText, setDevanagariText] = useState('');
  const [hindiTranslation, setHindiTranslation] = useState('');
  const [bhavarth, setBhavarth] = useState('');
  const [audioType, setAudioType] = useState<'ai_generated' | 'recorded_upload'>('ai_generated');
  const [voiceId, setVoiceId] = useState<string>('voice-female-meera');
  const [voiceSelection, setVoiceSelection] = useState<VoiceSelection>('female');
  const [narrationMode, setNarrationMode] = useState<NarrationMode>('paath_shloka');
  const [audioUrl, setAudioUrl] = useState('');
  const [durationSecs, setDurationSecs] = useState(180);
  const [status, setStatus] = useState<ContentStatus>('draft');
  const [version, setVersion] = useState(1);
  const [isAudioVerified, setIsAudioVerified] = useState(false);
  const [verifiedBy, setVerifiedBy] = useState('श्री वल्लभ वेदांत समिति');
  const [verificationNotes, setVerificationNotes] = useState('पूर्ण पाठ का श्रवण कर शुद्ध उच्चारण प्रमाणित किया गया।');
  const [lessonVerses, setLessonVerses] = useState<TimestampVerse[]>([]);
  const [isCustomAudioModalOpen, setIsCustomAudioModalOpen] = useState(false);
  const [selectedLessonForCustomAudio, setSelectedLessonForCustomAudio] = useState<Lesson | null>(null);

  // ==========================================
  // Story Editor State
  // ==========================================
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [storyTitleDev, setStoryTitleDev] = useState('');
  const [storyTitleEng, setStoryTitleEng] = useState('');
  const [storyCategoryId, setStoryCategoryId] = useState('cat-mahaprabhuji');
  const [storySubtitle, setStorySubtitle] = useState('');
  const [storyTextHindi, setStoryTextHindi] = useState('');
  const [storyMoralDev, setStoryMoralDev] = useState('');
  const [storyAgeGroup, setStoryAgeGroup] = useState('सभी आयु वर्ग');
  const [storyAuthorSource, setStoryAuthorSource] = useState('श्री चौरासी वैष्णवन की वार्ता');
  const [storyCoverArtwork, setStoryCoverArtwork] = useState('https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80');
  const [storyVoiceId, setStoryVoiceId] = useState<string>('voice-male-madhav');
  const [storyVoiceSelection, setStoryVoiceSelection] = useState<VoiceSelection>('male');
  const [storyNarrationMode, setStoryNarrationMode] = useState<NarrationMode>('storytelling');
  const [storyAudioType, setStoryAudioType] = useState<'ai_generated' | 'recorded_upload'>('ai_generated');
  const [storyAudioUrl, setStoryAudioUrl] = useState('');
  const [storyDurationSecs, setStoryDurationSecs] = useState(210);
  const [storyStatus, setStoryStatus] = useState<ContentStatus>('draft');
  const [storyVersion, setStoryVersion] = useState(1);
  const [isStoryAudioVerified, setIsStoryAudioVerified] = useState(false);
  const [storyVerifiedBy, setStoryVerifiedBy] = useState('श्री वल्लभ वेदांत समिति');
  const [storyVerificationNotes, setStoryVerificationNotes] = useState('कथा वाचन भाव एवं शुद्ध उच्चारण प्रमाणित।');

  // ==========================================
  // Pronunciation Dictionary CMS State
  // ==========================================
  const [dictSearch, setDictSearch] = useState('');
  const [dictCategoryFilter, setDictCategoryFilter] = useState('all');
  const [newWord, setNewWord] = useState('');
  const [newPhonetic, setNewPhonetic] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newCategory, setNewCategory] = useState<'pushtimarg_names' | 'scriptures' | 'lilas' | 'general'>('pushtimarg_names');
  const [editingDictId, setEditingDictId] = useState<string | null>(null);

  // Live Testing state
  const [isTestingAudio, setIsTestingAudio] = useState(false);

  if (!isAdminPortalOpen || !isAdminAuthenticated) return null;

  // ------------------------------------------
  // Lesson Handlers
  // ------------------------------------------
  const handleEditLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setTitleDev(lesson.titleDevanagari);
    setTitleEng(lesson.titleEnglish);
    setSectionId(lesson.sectionId);
    setCategory(lesson.category);
    setRaga(lesson.raga || '');
    setAuthor(lesson.authorOrComposer || '');
    setDevanagariText(lesson.devanagariText);
    setOriginalLessonText(lesson.devanagariText);
    setHindiTranslation(lesson.hindiTranslation || '');
    setBhavarth(lesson.bhavarth || '');
    setAudioType(lesson.audioType || 'ai_generated');

    const assignedVoiceId = lesson.voiceId || (lesson.voiceSelection === 'male' ? 'voice-male-vallabh' : 'voice-female-meera');
    setVoiceId(assignedVoiceId);

    const mappedVoice = lesson.voiceSelection || (lesson.preferredVoice ? mapPersonaToVoiceSelection(lesson.preferredVoice) : 'female');
    setVoiceSelection(mappedVoice);
    setNarrationMode(lesson.narrationMode || 'paath_shloka');
    setAudioUrl(lesson.audioUrl);
    setDurationSecs(lesson.audioDurationSeconds);
    setStatus(lesson.status || 'published');
    setVersion(lesson.version || 1);

    const resolvedCuratedVoice = (lesson.curatedVoiceId || (mappedVoice === 'male' ? 'keshav' : 'vaani')) as CuratedVoiceId;
    setCuratedVoiceId(resolvedCuratedVoice);
    const resolvedMode = (lesson.readingMode || (lesson.narrationMode === 'storytelling' ? 'story' : lesson.narrationMode === 'learning_teaching' ? 'learning' : 'recitation')) as ReadingMode;
    setCuratedReadingMode(resolvedMode);
    setAudioNotice(null);

    setIsAudioVerified(lesson.audioVerification?.isVerified || false);
    setVerifiedBy(lesson.audioVerification?.verifiedBy || 'श्री वल्लभ वेदांत समिति');
    setVerificationNotes(lesson.audioVerification?.notes || '');
    setLessonVerses(lesson.verses ? JSON.parse(JSON.stringify(lesson.verses)) : []);
    setActiveTab('lesson_editor');
  };

  const handleNewLesson = () => {
    setEditingLessonId(null);
    setTitleDev('');
    setTitleEng('');
    setSectionId('2');
    setCategory('नित्यपाठ एवं स्तोत्र');
    setRaga('सारंग');
    setAuthor('श्रीमन्महाप्रभु वल्लभाचार्यजी');
    setDevanagariText('');
    setOriginalLessonText('');
    setHindiTranslation('');
    setBhavarth('');
    setAudioType('ai_generated');
    setVoiceId('voice-female-meera');
    setCuratedVoiceId('vaani');
    setCuratedReadingMode('learning');
    setVoiceSelection('female');
    setNarrationMode('paath_shloka');
    setAudioUrl('https://actions.google.com/sounds/v1/water/stream_water.ogg');
    setDurationSecs(180);
    setStatus('draft');
    setVersion(1);
    setAudioNotice(null);
    setIsAudioVerified(false);
    setVerifiedBy('श्री वल्लभ वेदांत समिति');
    setVerificationNotes('प्रारूप चरण - अभी परीक्षण शेष है।');
    setLessonVerses([]);
    setActiveTab('lesson_editor');
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const guardrail = validateDevotionalContent(devanagariText, titleDev);
    if (!guardrail.isValid) {
      alert(`सामग्री मर्यादा उल्लंघन (Devotional Guardrail Blocked):\n\n${guardrail.violations.join('\n')}`);
      return;
    }
    const sec = LESSON_SECTIONS.find((s) => s.id === sectionId);
    const resolvedPersona = mapVoiceSelectionToPersona(voiceSelection);
    const voiceObj = ttsService.getVoiceDetails(curatedVoiceId);

    const isTextModified = Boolean(
      originalLessonText && originalLessonText.trim() !== devanagariText.trim() && audioUrl
    );
    const currentAudioStatus: AudioStatus = isTextModified ? 'outdated' : (editingLessonId ? (lessons.find(l => l.id === editingLessonId)?.audioStatus || 'ready') : 'pending');

    const lessonData: Lesson = {
      id: editingLessonId || `lesson-custom-${Date.now()}`,
      sectionId,
      sectionTitle: sec?.title || 'स्तोत्र एवं नित्यपाठ',
      lessonNumber: editingLessonId
        ? lessons.find((l) => l.id === editingLessonId)?.lessonNumber || 31
        : lessons.length + 1,
      titleDevanagari: titleDev,
      titleEnglish: titleEng || titleDev,
      subtitle: `${category} • राग ${raga}`,
      category,
      raga,
      authorOrComposer: author,
      devanagariText,
      hindiTranslation,
      bhavarth,
      audioType,
      voiceId: curatedVoiceId,
      curatedVoiceId,
      voiceSelection,
      preferredVoice: resolvedPersona,
      narrationMode,
      readingMode: curatedReadingMode,
      audioStatus: currentAudioStatus,
      audioVerification: {
        isVerified: isAudioVerified,
        verifiedBy: verifiedBy,
        verificationDate: new Date().toISOString().split('T')[0],
        notes: verificationNotes,
        voiceId: curatedVoiceId,
        audioType,
      },
      audioUrl: audioUrl || 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
      audioDurationSeconds: durationSecs,
      status,
      version: version + 1,
      lastModified: new Date().toISOString().split('T')[0],
      tags: [category, raga, 'पुष्टिमार्ग', voiceObj.display_name],
      verses: devanagariText
        .split('\n\n')
        .filter(Boolean)
        .map((chunk, idx) => {
          const existingVerse = lessonVerses[idx];
          return {
            verseNumber: idx + 1,
            sanskrit: chunk,
            hindi: existingVerse?.hindi || `श्लोक ${idx + 1} का सरल अर्थ`,
            timestampSeconds: idx * 25,
            audioUrl: existingVerse?.audioUrl,
            audioType: existingVerse?.audioType,
          };
        }),
    };

    if (editingLessonId) {
      updateLesson(lessonData);
    } else {
      addLesson(lessonData);
    }
    setActiveTab('lessons_list');
  };

  const handleSaveAndGenerateLesson = async () => {
    if (!devanagariText.trim()) return;
    const guardrail = validateDevotionalContent(devanagariText, titleDev);
    if (!guardrail.isValid) {
      alert(`सामग्री मर्यादा उल्लंघन (Devotional Guardrail Blocked):\n\n${guardrail.violations.join('\n')}`);
      return;
    }
    setIsGeneratingAudio(true);
    setAudioNotice('ऑडियो निर्माण हो रहा है...');
    const sec = LESSON_SECTIONS.find((s) => s.id === sectionId);
    const resolvedPersona = mapVoiceSelectionToPersona(voiceSelection);
    const voiceObj = ttsService.getVoiceDetails(curatedVoiceId);
    const targetId = editingLessonId || `lesson-custom-${Date.now()}`;

    const lessonData: Lesson = {
      id: targetId,
      sectionId,
      sectionTitle: sec?.title || 'स्तोत्र एवं नित्यपाठ',
      lessonNumber: editingLessonId
        ? lessons.find((l) => l.id === editingLessonId)?.lessonNumber || 31
        : lessons.length + 1,
      titleDevanagari: titleDev,
      titleEnglish: titleEng || titleDev,
      subtitle: `${category} • राग ${raga}`,
      category,
      raga,
      authorOrComposer: author,
      devanagariText,
      hindiTranslation,
      bhavarth,
      audioType: 'ai_generated',
      voiceId: curatedVoiceId,
      curatedVoiceId,
      voiceSelection,
      preferredVoice: resolvedPersona,
      narrationMode,
      readingMode: curatedReadingMode,
      audioStatus: 'generating',
      audioVerification: {
        isVerified: true,
        verifiedBy,
        verificationDate: new Date().toISOString().split('T')[0],
        notes: verificationNotes,
        voiceId: curatedVoiceId,
        audioType: 'ai_generated',
      },
      audioUrl: audioUrl || 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
      audioDurationSeconds: durationSecs,
      status,
      version: version + 1,
      lastModified: new Date().toISOString().split('T')[0],
      tags: [category, raga, 'पुष्टिमार्ग', voiceObj.display_name],
      verses: devanagariText
        .split('\n\n')
        .filter(Boolean)
        .map((chunk, idx) => {
          const existingVerse = lessonVerses[idx];
          return {
            verseNumber: idx + 1,
            sanskrit: chunk,
            hindi: existingVerse?.hindi || `श्लोक ${idx + 1} का सरल अर्थ`,
            timestampSeconds: idx * 25,
            audioUrl: existingVerse?.audioUrl,
            audioType: existingVerse?.audioType,
          };
        }),
    };

    if (editingLessonId) {
      updateLesson(lessonData);
    } else {
      addLesson(lessonData);
      setEditingLessonId(targetId);
    }

    try {
      const res = await ttsService.generateAudio({
        contentId: targetId,
        text: devanagariText,
        voiceId: curatedVoiceId,
        speed: 1.0,
        mode: curatedReadingMode,
      });

      if (res.success && res.audioUrl) {
        updateLesson({
          ...lessonData,
          audioUrl: res.audioUrl,
          audioDurationSeconds: res.durationSeconds,
          audioStatus: 'ready',
        });
        setAudioUrl(res.audioUrl);
        setDurationSecs(res.durationSeconds);
        setOriginalLessonText(devanagariText);
        setAudioNotice(`✓ ऑडियो सफलतापूर्वक निर्मित! (${res.durationSeconds}s)`);
      } else {
        updateLesson({
          ...lessonData,
          audioStatus: 'failed',
        });
        setAudioNotice('ऑडियो निर्माण असफल रहा।');
      }
    } catch {
      updateLesson({
        ...lessonData,
        audioStatus: 'failed',
      });
      setAudioNotice('ऑडियो निर्माण में त्रुटि आई।');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // ------------------------------------------
  // Story Handlers
  // ------------------------------------------
  const handleEditStory = (story: Story) => {
    setEditingStoryId(story.id);
    setStoryTitleDev(story.titleDevanagari);
    setStoryTitleEng(story.titleEnglish);
    setStoryCategoryId(story.categoryId);
    setStorySubtitle(story.subtitle || '');
    setStoryTextHindi(story.storyTextHindi);
    setOriginalStoryText(story.storyTextHindi);
    setStoryMoralDev(story.moralDevanagari || '');
    setStoryAgeGroup(story.ageGroup || 'सभी आयु वर्ग');
    setStoryAuthorSource(story.authorSource || 'श्री चौरासी वैष्णवन की वार्ता');
    setStoryCoverArtwork(story.coverArtwork);
    setStoryAudioType(story.audioType || 'ai_generated');

    const assignedVoiceId = story.voiceId || (story.voiceSelection === 'female' ? 'voice-female-kavya' : 'voice-male-keshav');
    setStoryVoiceId(assignedVoiceId);

    const mappedVoice = story.voiceSelection || (story.preferredVoice ? mapPersonaToVoiceSelection(story.preferredVoice) : 'male');
    setStoryVoiceSelection(mappedVoice);
    setStoryNarrationMode(story.narrationMode || 'storytelling');
    setStoryAudioUrl(story.audioUrl);
    setStoryDurationSecs(story.durationSeconds || 210);
    setStoryStatus(story.status || 'published');
    setStoryVersion(story.version || 1);

    const resolvedCuratedVoice = (story.curatedVoiceId || (mappedVoice === 'female' ? 'meera' : 'madhav')) as CuratedVoiceId;
    setStoryCuratedVoiceId(resolvedCuratedVoice);
    setStoryCuratedReadingMode((story.readingMode || 'story') as ReadingMode);
    setStoryAudioNotice(null);

    setIsStoryAudioVerified(story.audioVerification?.isVerified || false);
    setStoryVerifiedBy(story.audioVerification?.verifiedBy || 'श्री वल्लभ वेदांत समिति');
    setStoryVerificationNotes(story.audioVerification?.notes || '');
    setActiveTab('story_editor');
  };

  const handleNewStory = () => {
    setEditingStoryId(null);
    setStoryTitleDev('');
    setStoryTitleEng('');
    setStoryCategoryId('cat-mahaprabhuji');
    setStorySubtitle('');
    setStoryTextHindi('');
    setOriginalStoryText('');
    setStoryMoralDev('');
    setStoryAgeGroup('सभी आयु वर्ग');
    setStoryAuthorSource('श्री चौरासी वैष्णवन की वार्ता');
    setStoryCoverArtwork('https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80');
    setStoryAudioType('ai_generated');
    setStoryVoiceId('voice-male-keshav');
    setStoryCuratedVoiceId('meera');
    setStoryCuratedReadingMode('story');
    setStoryVoiceSelection('male');
    setStoryNarrationMode('storytelling');
    setStoryAudioUrl('https://actions.google.com/sounds/v1/water/stream_water.ogg');
    setStoryDurationSecs(210);
    setStoryStatus('draft');
    setStoryVersion(1);
    setStoryAudioNotice(null);
    setIsStoryAudioVerified(false);
    setStoryVerifiedBy('श्री वल्लभ वेदांत समिति');
    setStoryVerificationNotes('प्रारूप चरण - कथा वाचन परीक्षण शेष।');
    setActiveTab('story_editor');
  };

  const handleSaveStory = (e: React.FormEvent) => {
    e.preventDefault();
    const guardrail = validateDevotionalContent(storyTextHindi, storyTitleDev);
    if (!guardrail.isValid) {
      alert(`सामग्री मर्यादा उल्लंघन (Devotional Guardrail Blocked):\n\n${guardrail.violations.join('\n')}`);
      return;
    }
    const cat = STORY_CATEGORIES.find((c) => c.id === storyCategoryId);
    const resolvedPersona = mapVoiceSelectionToPersona(storyVoiceSelection);
    const voiceObj = ttsService.getVoiceDetails(storyCuratedVoiceId);

    const isTextModified = Boolean(
      originalStoryText && originalStoryText.trim() !== storyTextHindi.trim() && storyAudioUrl
    );
    const currentAudioStatus: AudioStatus = isTextModified ? 'outdated' : (editingStoryId ? (stories.find(s => s.id === editingStoryId)?.audioStatus || 'ready') : 'pending');

    const storyData: Story = {
      id: editingStoryId || `story-custom-${Date.now()}`,
      categoryId: storyCategoryId,
      categoryTitle: cat?.titleDevanagari || 'पुष्टिमार्गीय प्रसंग',
      titleDevanagari: storyTitleDev,
      titleEnglish: storyTitleEng || storyTitleDev,
      subtitle: storySubtitle,
      coverArtwork: storyCoverArtwork || 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
      storyTextHindi: storyTextHindi,
      audioUrl: storyAudioUrl || 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
      audioDurationSeconds: storyDurationSecs,
      durationSeconds: storyDurationSecs,
      readingTimeMinutes: Math.max(2, Math.ceil(storyTextHindi.length / 300)),
      ageGroup: storyAgeGroup,
      tags: [cat?.titleDevanagari || 'कथा', 'पुष्टिमार्ग', 'वार्ता', voiceObj.display_name],
      authorSource: storyAuthorSource,
      narrator: `${voiceObj.display_name} (${voiceObj.hindi_title})`,
      voiceId: storyCuratedVoiceId,
      curatedVoiceId: storyCuratedVoiceId,
      voiceSelection: storyVoiceSelection,
      preferredVoice: resolvedPersona,
      narrationMode: storyNarrationMode,
      readingMode: storyCuratedReadingMode,
      audioType: storyAudioType,
      audioStatus: currentAudioStatus,
      audioVerification: {
        isVerified: isStoryAudioVerified,
        verifiedBy: storyVerifiedBy,
        verificationDate: new Date().toISOString().split('T')[0],
        notes: storyVerificationNotes,
        voiceId: storyCuratedVoiceId,
        audioType: storyAudioType,
      },
      publishDate: new Date().toISOString().split('T')[0],
      sequence: editingStoryId ? stories.find((s) => s.id === editingStoryId)?.sequence || 1 : stories.length + 1,
      moralDevanagari: storyMoralDev,
      moralHindi: storyMoralDev,
      status: storyStatus,
      version: storyVersion + 1,
    };

    if (editingStoryId) {
      updateStory(storyData);
    } else {
      addStory(storyData);
    }
    setActiveTab('stories_list');
  };

  const handleSaveAndGenerateStory = async () => {
    if (!storyTextHindi.trim()) return;
    const guardrail = validateDevotionalContent(storyTextHindi, storyTitleDev);
    if (!guardrail.isValid) {
      alert(`सामग्री मर्यादा उल्लंघन (Devotional Guardrail Blocked):\n\n${guardrail.violations.join('\n')}`);
      return;
    }
    setIsGeneratingStoryAudio(true);
    setStoryAudioNotice('कथा ऑडियो निर्माण हो रहा है...');
    const cat = STORY_CATEGORIES.find((c) => c.id === storyCategoryId);
    const resolvedPersona = mapVoiceSelectionToPersona(storyVoiceSelection);
    const voiceObj = ttsService.getVoiceDetails(storyCuratedVoiceId);
    const targetId = editingStoryId || `story-custom-${Date.now()}`;

    const storyData: Story = {
      id: targetId,
      categoryId: storyCategoryId,
      categoryTitle: cat?.titleDevanagari || 'पुष्टिमार्गीय प्रसंग',
      titleDevanagari: storyTitleDev,
      titleEnglish: storyTitleEng || storyTitleDev,
      subtitle: storySubtitle,
      coverArtwork: storyCoverArtwork || 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
      storyTextHindi: storyTextHindi,
      audioUrl: storyAudioUrl || 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
      audioDurationSeconds: storyDurationSecs,
      durationSeconds: storyDurationSecs,
      readingTimeMinutes: Math.max(2, Math.ceil(storyTextHindi.length / 300)),
      ageGroup: storyAgeGroup,
      tags: [cat?.titleDevanagari || 'कथा', 'पुष्टिमार्ग', 'वार्ता', voiceObj.display_name],
      authorSource: storyAuthorSource,
      narrator: `${voiceObj.display_name} (${voiceObj.hindi_title})`,
      voiceId: storyCuratedVoiceId,
      curatedVoiceId: storyCuratedVoiceId,
      voiceSelection: storyVoiceSelection,
      preferredVoice: resolvedPersona,
      narrationMode: storyNarrationMode,
      readingMode: storyCuratedReadingMode,
      audioType: 'ai_generated',
      audioStatus: 'generating',
      audioVerification: {
        isVerified: true,
        verifiedBy: storyVerifiedBy,
        verificationDate: new Date().toISOString().split('T')[0],
        notes: storyVerificationNotes,
        voiceId: storyCuratedVoiceId,
        audioType: 'ai_generated',
      },
      publishDate: new Date().toISOString().split('T')[0],
      sequence: editingStoryId ? stories.find((s) => s.id === editingStoryId)?.sequence || 1 : stories.length + 1,
      moralDevanagari: storyMoralDev,
      moralHindi: storyMoralDev,
      status: storyStatus,
      version: storyVersion + 1,
    };

    if (editingStoryId) {
      updateStory(storyData);
    } else {
      addStory(storyData);
      setEditingStoryId(targetId);
    }

    try {
      const res = await ttsService.generateAudio({
        contentId: targetId,
        text: storyTextHindi,
        voiceId: storyCuratedVoiceId,
        speed: 1.0,
        mode: storyCuratedReadingMode,
      });

      if (res.success && res.audioUrl) {
        updateStory({
          ...storyData,
          audioUrl: res.audioUrl,
          audioDurationSeconds: res.durationSeconds,
          durationSeconds: res.durationSeconds,
          audioStatus: 'ready',
        });
        setStoryAudioUrl(res.audioUrl);
        setStoryDurationSecs(res.durationSeconds);
        setOriginalStoryText(storyTextHindi);
        setStoryAudioNotice(`✓ कथा ऑडियो निर्मित! (${res.durationSeconds}s)`);
      } else {
        updateStory({
          ...storyData,
          audioStatus: 'failed',
        });
        setStoryAudioNotice('ऑडियो निर्माण असफल रहा।');
      }
    } catch {
      updateStory({
        ...storyData,
        audioStatus: 'failed',
      });
      setStoryAudioNotice('ऑडियो निर्माण असफल रहा।');
    } finally {
      setIsGeneratingStoryAudio(false);
    }
  };

  // ------------------------------------------
  // Pronunciation Dictionary Handlers
  // ------------------------------------------
  const handleSaveDictEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord || !newPhonetic) return;

    const entry: PronunciationEntry = {
      id: editingDictId || `dict-${Date.now()}`,
      word: newWord.trim(),
      phoneticReplacement: newPhonetic.trim(),
      category: newCategory,
      audioNote: newNote.trim(),
      lastUpdated: new Date().toISOString().split('T')[0],
    };

    if (editingDictId) {
      updatePronunciationEntry(entry);
    } else {
      addPronunciationEntry(entry);
    }

    // Sync to persistent server pronunciation service
    ttsService.savePronunciationRule({
      word: newWord.trim(),
      phoneticReplacement: newPhonetic.trim(),
      category: newCategory,
      notes: newNote.trim(),
    });

    setEditingDictId(null);
    setNewWord('');
    setNewPhonetic('');
    setNewNote('');
  };

  const handleEditDictEntry = (entry: PronunciationEntry) => {
    setEditingDictId(entry.id);
    setNewWord(entry.word);
    setNewPhonetic(entry.phoneticReplacement);
    setNewNote(entry.audioNote || '');
    setNewCategory(entry.category || 'pushtimarg_names');
  };

  // Test Speech Playback with Dynamic Indian Voice Engine
  const handleTestAudio = (text: string, voiceOrId: string | VoiceSelection, mode: NarrationMode) => {
    if (!text) return;
    setIsTestingAudio(true);
    const isDirectVoiceId = ttsService.getAllVoices().some((v) => v.id === voiceOrId);
    if (isDirectVoiceId) {
      ttsService.speakDevotional(text, voiceOrId, mode, 1.0);
    } else {
      const persona = mapVoiceSelectionToPersona(voiceOrId as VoiceSelection);
      devotionalAudioEngine.speakDevanagari(text, persona, 1.0, mode);
    }
    setTimeout(() => setIsTestingAudio(false), 2500);
  };

  // Filtered dictionary entries
  const filteredDict = pronunciationDictionary.filter((entry) => {
    const matchesSearch =
      entry.word.toLowerCase().includes(dictSearch.toLowerCase()) ||
      entry.phoneticReplacement.toLowerCase().includes(dictSearch.toLowerCase()) ||
      (entry.audioNote && entry.audioNote.toLowerCase().includes(dictSearch.toLowerCase()));
    const matchesCategory = dictCategoryFilter === 'all' || entry.category === dictCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#FAF7F2] w-full max-w-5xl rounded-3xl shadow-2xl border border-[#C59B27]/50 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 bg-[#102A43] text-white flex items-center justify-between border-b border-[#C59B27]/30">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-[#C59B27]/20 text-[#C59B27] border border-[#C59B27]/40">
              <Shield size={22} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-bold text-base font-devanagari">
                  पुष्टिमार्ग सामग्री एवं ध्वनि प्रबंधन व्यवस्था (Admin Portal)
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C59B27] text-[#102A43] font-bold">
                  Pushtimarg CMS
                </span>
              </div>
              <p className="text-xs text-[#FAF7F2]/75">
                पाठ एवं कथा निर्माण, भारतीय देवनागरी स्वर चयन (Male/Female/Child), वाचन शैली व शुद्ध उच्चारण प्रबंधन
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => {
                devotionalAudioEngine.stop();
                setIsAdminPortalOpen(false);
                logoutAdmin();
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 border border-red-400/40 text-xs font-bold transition cursor-pointer"
              title="एडमिन सत्र समाप्त करें (Exit Admin Mode)"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline font-devanagari">एडमिन लॉगआउट</span>
            </button>
            <button
              onClick={() => {
                devotionalAudioEngine.stop();
                setIsAdminPortalOpen(false);
              }}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Real-time Public Synchronization & Air-Gap Status Strip */}
        <div className="bg-gradient-to-r from-[#FAF7F2] via-white to-[#F0FFF4] border-b border-[#C59B27]/20 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-3">
            <span className="flex items-center text-emerald-800 font-bold space-x-1.5 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
              <span>सार्वजनिक लाइव सिंक (Public Live Sync)</span>
            </span>
            <span className="text-gray-600 hidden sm:inline font-devanagari">
              एडमिन द्वारा सहेजा गया कोई भी पाठ, श्लोक, कथा या कस्टम ऑडियो तुरंत सभी पाठकों को बिना लॉगिन के लाइव उपलब्ध होगा।
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-gray-500 font-mono text-[11px]">अंतिम सिंक: {lastSyncTime}</span>
            <button
              onClick={() => syncCurriculumAcrossRoles(false)}
              disabled={isSyncing}
              className="flex items-center space-x-1 px-2.5 py-1 bg-white border border-[#C59B27]/30 hover:bg-[#FAF7F2] text-[#8A6707] rounded-lg font-medium transition cursor-pointer disabled:opacity-50"
              title="सभी भूमिकाओं के डेटा को तत्काल सिंक्रनाइज़ करें"
            >
              <RefreshCw size={12} className={isSyncing ? 'animate-spin text-[#0B6E64]' : ''} />
              <span>{isSyncing ? 'सिंक हो रहा है...' : 'अभी सिंक करें (Sync Now)'}</span>
            </button>
            <div className="flex items-center space-x-1 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md text-[11px] font-semibold">
              <Lock size={11} className="text-amber-700" />
              <span>एयर गैप: 100% सुरक्षित</span>
            </div>
          </div>
        </div>

        {/* Sub-nav Tabs */}
        <div className="p-3 bg-[#FFFDF9] border-b border-[#C59B27]/20 flex items-center justify-between overflow-x-auto gap-2">
          <div className="flex items-center space-x-2 shrink-0">
            {/* Air Gap & Guardrails Tab */}
            <button
              onClick={() => setActiveTab('airgap_guardrails')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1.5 ${
                activeTab === 'airgap_guardrails'
                  ? 'bg-gradient-to-r from-[#9C4221] to-[#102A43] text-white shadow-sm'
                  : 'bg-[#FFF5F2] border border-[#9C4221]/30 text-[#9C4221] hover:bg-[#9C4221]/10'
              }`}
            >
              <ShieldCheck size={13} className={activeTab === 'airgap_guardrails' ? 'text-amber-300' : 'text-[#9C4221]'} />
              <span>एयर गैप व मर्यादा (Air Gap & Safety)</span>
            </button>

            {/* Lessons List */}
            <button
              onClick={() => setActiveTab('lessons_list')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1 ${
                activeTab === 'lessons_list'
                  ? 'bg-[#102A43] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              <BookOpen size={13} />
              <span>पाठ संग्रह ({lessons.length})</span>
            </button>

            {/* Stories List */}
            <button
              onClick={() => setActiveTab('stories_list')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1 ${
                activeTab === 'stories_list'
                  ? 'bg-[#8A6707] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#8A6707] hover:bg-[#8A6707]/10'
              }`}
            >
              <Sparkles size={13} />
              <span>कथा संग्रह ({stories.length})</span>
            </button>

            {/* Bulk Audio Generation Manager */}
            <button
              onClick={() => setActiveTab('audio_manager')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1.5 ${
                activeTab === 'audio_manager'
                  ? 'bg-gradient-to-r from-[#0B6E64] to-[#C59B27] text-white shadow-sm'
                  : 'bg-[#FAF7F2] border border-[#0B6E64]/40 text-[#0B6E64] hover:bg-[#0B6E64]/10'
              }`}
            >
              <Sparkles size={13} className={activeTab === 'audio_manager' ? 'text-amber-200' : 'text-[#0B6E64]'} />
              <span>ऑडियो जनरेशन प्रबंधक (Bulk Audio)</span>
            </button>

            {/* Indian TTS Voice Studio */}
            <button
              onClick={() => setActiveTab('tts_voices')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1.5 ${
                activeTab === 'tts_voices'
                  ? 'bg-gradient-to-r from-[#0B6E64] to-[#102A43] text-white shadow-sm'
                  : 'bg-[#FAF7F2] border border-[#0B6E64]/30 text-[#0B6E64] hover:bg-[#0B6E64]/10'
              }`}
            >
              <Mic size={13} className={activeTab === 'tts_voices' ? 'text-[#F6AD55]' : 'text-[#0B6E64]'} />
              <span>भारतीय स्वर व्यवस्था (6 Voices)</span>
            </button>

            {/* New Lesson */}
            <button
              onClick={handleNewLesson}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1 ${
                activeTab === 'lesson_editor' && !editingLessonId
                  ? 'bg-[#0B6E64] text-white shadow-sm'
                  : 'bg-white border border-[#0B6E64]/30 text-[#0B6E64] hover:bg-[#0B6E64]/10'
              }`}
            >
              <Plus size={13} />
              <span>+ नया पाठ (Lesson)</span>
            </button>

            {/* New Story */}
            <button
              onClick={handleNewStory}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1 ${
                activeTab === 'story_editor' && !editingStoryId
                  ? 'bg-[#E67E22] text-white shadow-sm'
                  : 'bg-white border border-[#E67E22]/30 text-[#E67E22] hover:bg-[#E67E22]/10'
              }`}
            >
              <Plus size={13} />
              <span>+ नई कथा (Story)</span>
            </button>

            {/* Pronunciation Dictionary */}
            <button
              onClick={() => setActiveTab('dictionary')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari flex items-center space-x-1 ${
                activeTab === 'dictionary'
                  ? 'bg-[#102A43] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              <BookA size={13} />
              <span>उच्चारण शब्दकोश ({pronunciationDictionary.length})</span>
            </button>

            {/* Approval Workflow */}
            <button
              onClick={() => setActiveTab('workflow')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer font-devanagari ${
                activeTab === 'workflow'
                  ? 'bg-[#102A43] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              अनुमोदन कार्यप्रवाह
            </button>

            {/* DB Schema */}
            <button
              onClick={() => setActiveTab('schema')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1 ${
                activeTab === 'schema'
                  ? 'bg-[#102A43] text-white shadow-sm'
                  : 'bg-white border border-[#C59B27]/20 text-[#102A43] hover:bg-[#FAF7F2]'
              }`}
            >
              <Database size={13} />
              <span>DB Schema</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* ========================================================================= */}
          {/* TAB: Bulk Audio Generation Manager */}
          {/* ========================================================================= */}
          {activeTab === 'audio_manager' && (
            <AudioGenerationManager
              lessons={lessons}
              stories={stories}
              onUpdateLesson={updateLesson}
              onUpdateStory={updateStory}
            />
          )}

          {/* ========================================================================= */}
          {/* TAB 1: Lessons List */}
          {/* ========================================================================= */}
          {activeTab === 'lessons_list' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                    प्रमाणित पुष्टिमार्गीय पाठ एवं स्तोत्र संग्रह ({lessons.length})
                  </h3>
                  <p className="text-xs text-gray-500 font-devanagari">
                    पाठ में निर्धारित VoiceSelection (Male/Female/Child) एवं NarrationMode (Path/Teaching)
                  </p>
                </div>
                <button
                  onClick={handleNewLesson}
                  className="px-3 py-1.5 rounded-xl bg-[#0B6E64] text-white text-xs font-bold font-devanagari flex items-center space-x-1 cursor-pointer hover:bg-[#0B6E64]/90 shadow-sm"
                >
                  <Plus size={14} />
                  <span>नया पाठ जोड़ें</span>
                </button>
              </div>

              <div className="space-y-2">
                {lessons.map((lesson) => {
                  const currentVoice = lesson.voiceSelection || (lesson.preferredVoice ? mapPersonaToVoiceSelection(lesson.preferredVoice) : 'female');
                  const currentMode = lesson.narrationMode || 'paath_shloka';
                  return (
                    <div
                      key={lesson.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#C59B27]/20 hover:border-[#0B6E64] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                    >
                      <div className="flex items-center space-x-3 min-w-0 pr-2">
                        <span className="w-8 h-8 rounded-xl bg-[#102A43]/10 font-bold text-xs text-[#102A43] flex items-center justify-center font-mono shrink-0">
                          {lesson.lessonNumber}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="font-bold text-sm text-[#102A43] font-devanagari truncate">
                              {lesson.titleDevanagari}
                            </h4>
                            <span
                              className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                                lesson.status === 'published'
                                  ? 'bg-green-100 text-green-800'
                                  : lesson.status === 'approved'
                                  ? 'bg-blue-100 text-blue-800'
                                  : lesson.status === 'under_review'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {lesson.status || 'published'}
                            </span>

                            {lesson.audioVerification?.isVerified ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                                <ShieldCheck size={11} />
                                <span>ऑडियो प्रमाणित ✓</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] px-2 py-0.2 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                सत्यापन लंबित
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#1E293B]/70 truncate mt-0.5 font-devanagari">
                            {lesson.category} • v{lesson.version || 1} • राग {lesson.raga || 'सामान्य'} •
                            <span className="font-bold text-[#0B6E64] ml-1">
                              स्वर:{' '}
                              {currentVoice === 'male'
                                ? 'पुरुष (आचार्य श्री)'
                                : currentVoice === 'female'
                                ? 'महिला (दीदी/माताजी)'
                                : 'बालक वाणी'}
                            </span>{' '}
                            •
                            <span className="font-bold text-[#8A6707] ml-1">
                              शैली:{' '}
                              {currentMode === 'paath_shloka'
                                ? 'पाठ/स्तोत्र'
                                : currentMode === 'learning_teaching'
                                ? 'शिक्षण'
                                : 'कथा'}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                        <button
                          onClick={() =>
                            handleTestAudio(
                              lesson.devanagariText.slice(0, 100),
                              currentVoice,
                              currentMode
                            )
                          }
                          className="p-2 rounded-xl bg-[#0B6E64]/10 text-[#0B6E64] hover:bg-[#0B6E64]/20 transition text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                          title="पूर्वावलोकन सुनें"
                        >
                          <Volume2 size={14} />
                          <span className="hidden sm:inline">उच्चारण परीक्षण</span>
                        </button>

                        <button
                          onClick={() => {
                            setSelectedLessonForCustomAudio(lesson);
                            setIsCustomAudioModalOpen(true);
                          }}
                          className="p-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 transition text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                          title="कस्टम ऑडियो फ़ाइल अपलोड करें (अध्याय अथवा श्लोक)"
                        >
                          <Upload size={14} className="text-amber-700" />
                          <span className="hidden sm:inline">कस्टम ऑडियो</span>
                        </button>

                        <button
                          onClick={() => handleEditLesson(lesson)}
                          className="p-2 rounded-xl bg-[#FAF7F2] border border-[#C59B27]/30 text-[#102A43] hover:bg-[#FAF3E3] transition text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                        >
                          <FileEdit size={14} />
                          <span>संपादित करें</span>
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`क्या आप '${lesson.titleDevanagari}' पाठ को हटाना चाहते हैं?`)) {
                              deleteLesson(lesson.id);
                            }
                          }}
                          className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                          title="हटाएँ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: Stories List */}
          {/* ========================================================================= */}
          {activeTab === 'stories_list' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                    पुष्टिमार्गीय कथा एवं वार्ता संग्रह ({stories.length})
                  </h3>
                  <p className="text-xs text-gray-500 font-devanagari">
                    कथा में निर्धारित VoiceSelection (Male/Female/Child) एवं NarrationMode (Story/Teaching)
                  </p>
                </div>
                <button
                  onClick={handleNewStory}
                  className="px-3 py-1.5 rounded-xl bg-[#E67E22] text-white text-xs font-bold font-devanagari flex items-center space-x-1 cursor-pointer hover:bg-[#E67E22]/90 shadow-sm"
                >
                  <Plus size={14} />
                  <span>नई कथा जोड़ें</span>
                </button>
              </div>

              <div className="space-y-2">
                {stories.map((story) => {
                  const currentVoice = story.voiceSelection || (story.preferredVoice ? mapPersonaToVoiceSelection(story.preferredVoice) : 'male');
                  const currentMode = story.narrationMode || 'storytelling';
                  return (
                    <div
                      key={story.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#C59B27]/20 hover:border-[#E67E22] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                    >
                      <div className="flex items-center space-x-3 min-w-0 pr-2">
                        <img
                          src={story.coverArtwork}
                          alt={story.titleDevanagari}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-[#C59B27]/30 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="font-bold text-sm text-[#102A43] font-devanagari truncate">
                              {story.titleDevanagari}
                            </h4>
                            <span
                              className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                                story.status === 'published'
                                  ? 'bg-green-100 text-green-800'
                                  : story.status === 'approved'
                                  ? 'bg-blue-100 text-blue-800'
                                  : story.status === 'under_review'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {story.status || 'published'}
                            </span>

                            {story.audioVerification?.isVerified ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                                <ShieldCheck size={11} />
                                <span>कथा स्वर प्रमाणित ✓</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] px-2 py-0.2 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                सत्यापन लंबित
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#1E293B]/70 truncate mt-0.5 font-devanagari">
                            {story.categoryTitle} • {story.ageGroup || 'सभी आयु'} • v{story.version || 1} •
                            <span className="font-bold text-[#E67E22] ml-1">
                              स्वर:{' '}
                              {currentVoice === 'male'
                                ? 'पुरुष (आचार्य श्री)'
                                : currentVoice === 'female'
                                ? 'महिला (दीदी/माताजी)'
                                : 'बालक वाणी'}
                            </span>{' '}
                            •
                            <span className="font-bold text-[#8A6707] ml-1">
                              शैली:{' '}
                              {currentMode === 'storytelling'
                                ? 'कथा वाचन'
                                : currentMode === 'learning_teaching'
                                ? 'शिक्षण'
                                : 'पाठ'}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                        <button
                          onClick={() =>
                            handleTestAudio(
                              story.storyTextHindi.slice(0, 120),
                              currentVoice,
                              currentMode
                            )
                          }
                          className="p-2 rounded-xl bg-[#E67E22]/10 text-[#E67E22] hover:bg-[#E67E22]/20 transition text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                          title="कथा वाचन पूर्वावलोकन सुनें"
                        >
                          <Volume2 size={14} />
                          <span className="hidden sm:inline">कथा वाचन सुनें</span>
                        </button>

                        <button
                          onClick={() => handleEditStory(story)}
                          className="p-2 rounded-xl bg-[#FAF7F2] border border-[#C59B27]/30 text-[#102A43] hover:bg-[#FAF3E3] transition text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                        >
                          <FileEdit size={14} />
                          <span>संपादित करें</span>
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`क्या आप '${story.titleDevanagari}' कथा को हटाना चाहते हैं?`)) {
                              deleteStory(story.id);
                            }
                          }}
                          className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                          title="हटाएँ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2.5: Indian TTS Voice Management Studio (बहु-स्वर भारतीय AI चयन) */}
          {/* ========================================================================= */}
          {activeTab === 'tts_voices' && (
            <div className="space-y-4">
              <TTSVoiceManagement
                lessons={lessons}
                stories={stories}
                onSelectVoiceForContent={(selectedVoiceId, mode) => {
                  setVoiceId(selectedVoiceId);
                  setStoryVoiceId(selectedVoiceId);
                  const v = ttsService.getVoiceDetails(selectedVoiceId);
                  setVoiceSelection(v.gender === 'female' ? 'female' : 'male');
                  setStoryVoiceSelection(v.gender === 'female' ? 'female' : 'male');
                  setNarrationMode(mode);
                  setStoryNarrationMode(mode);
                }}
              />
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: Lesson Editor (पाठ संपादक) */}
          {/* ========================================================================= */}
          {activeTab === 'lesson_editor' && (
            <form onSubmit={handleSaveLesson} className="space-y-4 bg-white p-5 rounded-3xl border border-[#C59B27]/30 shadow-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-[#0B6E64]/15 text-[#0B6E64]">
                    <BookOpen size={16} />
                  </div>
                  <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                    {editingLessonId ? 'पाठ एवं ऑडियो संपादन (Edit Devanagari Lesson & Voice)' : 'नया पाठ निर्माण (Create Lesson)'}
                  </h3>
                </div>
                <span className="text-xs text-[#1E293B]/60 font-mono">
                  संस्करण: v{version}
                </span>
              </div>

              {/* Title Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    पाठ का देवनागरी शीर्षक *
                  </label>
                  <input
                    type="text"
                    required
                    value={titleDev}
                    onChange={(e) => setTitleDev(e.target.value)}
                    placeholder="उदा: श्रीयमुनाष्टकम्"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#0B6E64]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43]">
                    Title in English / Transliteration
                  </label>
                  <input
                    type="text"
                    value={titleEng}
                    onChange={(e) => setTitleEng(e.target.value)}
                    placeholder="e.g. Sri Yamunashtakam"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs focus:outline-[#0B6E64]"
                  />
                </div>
              </div>

              {/* Meta Selection Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    श्रेणी (Category)
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  >
                    <option value="नित्यपाठ एवं स्तोत्र">नित्यपाठ एवं स्तोत्र</option>
                    <option value="वैष्णव दैनिक आचरण">वैष्णव दैनिक आचरण</option>
                    <option value="षोडश ग्रन्थ">षोडश ग्रन्थ</option>
                    <option value="धोळ एवं पद">धोळ एवं पद</option>
                    <option value="कीर्तन संग्रह">कीर्तन संग्रह</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    राग (Raga)
                  </label>
                  <input
                    type="text"
                    value={raga}
                    onChange={(e) => setRaga(e.target.value)}
                    placeholder="उदा: सारंग, आसावरी, बिहाग"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    अनुमोदन स्थिति (Workflow Status)
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ContentStatus)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-bold"
                  >
                    <option value="draft">प्रारूप (Draft)</option>
                    <option value="under_review">पुनरावलोकन में (Under Review)</option>
                    <option value="approved">अनुमोदित (Approved)</option>
                    <option value="published">प्रकाशित (Published)</option>
                  </select>
                </div>
              </div>

              {/* Sanskrit Verses */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    मूल देवनागरी श्लोक / पद पाठ (Sanskrit / Braj Bhasha Verses) *
                  </label>
                  <button
                    type="button"
                    onClick={() => handleTestAudio(devanagariText, voiceSelection, narrationMode)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0B6E64]/10 text-[#0B6E64] font-bold hover:bg-[#0B6E64]/20 transition flex items-center space-x-1 cursor-pointer"
                  >
                    <Volume2 size={13} />
                    <span>वाचन परीक्षण (Listen Live Preview)</span>
                  </button>
                </div>
                <textarea
                  rows={5}
                  required
                  value={devanagariText}
                  onChange={(e) => setDevanagariText(e.target.value)}
                  placeholder="नमामि यमुनामहं सकलसिद्धिहेतुं मुदा..."
                  className="w-full p-3 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari leading-relaxed focus:outline-[#0B6E64]"
                />
              </div>

              {/* Text Outdated Warning */}
              {Boolean(originalLessonText && originalLessonText.trim() !== devanagariText.trim() && audioUrl) && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center space-x-2.5">
                    <AlertTriangle size={18} className="text-amber-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold font-devanagari">
                        पाठ सामग्री में परिवर्तन हुआ है (Text has changed)
                      </p>
                      <p className="text-[11px] text-amber-800">
                        मौजूदा ऑडियो इस नए पाठ से मेल नहीं खा सकता (स्थिति: Outdated)। कृपया नया ऑडियो निर्मित करें।
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAndGenerateLesson}
                    disabled={isGeneratingAudio}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center space-x-1 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCw size={13} className={isGeneratingAudio ? 'animate-spin' : ''} />
                    <span>{isGeneratingAudio ? 'निर्माण जारी...' : 'पुनः ऑडियो निर्माण करें'}</span>
                  </button>
                </div>
              )}

              {/* Bhavarth & Mahatmya */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#102A43] font-devanagari">
                  पुष्टिमार्गीय भावार्थ व महात्म्य
                </label>
                <textarea
                  rows={3}
                  value={bhavarth}
                  onChange={(e) => setBhavarth(e.target.value)}
                  placeholder="बालकों के लिए प्रेरणादायी पुष्टिमार्गीय भावार्थ व महात्म्य..."
                  className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:ring-1 focus:ring-[#0B6E64]"
                />
              </div>

              {/* SECTION 10: AUTOMATIC INDIAN AI AUDIO SECTION */}
              <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#0B6E64]/30 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#0B6E64]/20 pb-2.5 gap-2">
                  <div className="flex items-center space-x-2">
                    <Mic size={18} className="text-[#0B6E64]" />
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-[#102A43] font-devanagari">
                        भारतीय AI स्वर एवं स्वतः ऑडियो निर्माण (Indian AI Audio)
                      </h4>
                      <p className="text-[10px] text-gray-500">
                        उच्चारण नियमों एवं शुद्ध देवनागरी ध्वनि के साथ सर्वर-साइड जनरेशन
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase bg-emerald-100 text-emerald-800 flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                      <span>
                        {Boolean(originalLessonText && originalLessonText.trim() !== devanagariText.trim() && audioUrl)
                          ? '● Outdated'
                          : isGeneratingAudio
                          ? '● Generating'
                          : audioUrl
                          ? '● Ready'
                          : '● Pending'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Voice and Mode Grids */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Curated Voice */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      निर्धारित भारतीय AI स्वर (Curated Indian Voice)
                    </label>
                    <select
                      value={curatedVoiceId}
                      onChange={(e) => {
                        const v = e.target.value as CuratedVoiceId;
                        setCuratedVoiceId(v);
                        const prof = CURATED_VOICE_PROFILES.find((p) => p.id === v);
                        if (prof) {
                          setVoiceSelection(prof.gender === 'female' ? 'female' : 'male');
                          setCuratedReadingMode(prof.recommendedMode);
                        }
                      }}
                      className="w-full p-2 rounded-xl border border-[#0B6E64]/30 text-xs font-bold bg-white text-[#102A43]"
                    >
                      {CURATED_VOICE_PROFILES.map((vp) => (
                        <option key={vp.id} value={vp.id}>
                          {vp.nameDevanagari} ({vp.nameEnglish}) — {vp.character} ({vp.gender === 'female' ? 'महिला' : 'पुरुष'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Reading Mode */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      वाचन शैली (Reading Mode)
                    </label>
                    <select
                      value={curatedReadingMode}
                      onChange={(e) => {
                        const m = e.target.value as ReadingMode;
                        setCuratedReadingMode(m);
                        setNarrationMode(
                          m === 'story'
                            ? 'storytelling'
                            : m === 'learning'
                            ? 'learning_teaching'
                            : 'paath_shloka'
                        );
                      }}
                      className="w-full p-2 rounded-xl border border-[#0B6E64]/30 text-xs font-bold bg-white text-[#102A43]"
                    >
                      <option value="learning">सीखने की शैली (Learning Mode - धीमा व स्पष्ट उच्चारण)</option>
                      <option value="recitation">स्तोत्र पाठ (Recitation Mode - लयबद्ध व प्रामाणिक विराम)</option>
                      <option value="repeat">सुनें और दोहराएं (Repeat After Me - बालकों के अभ्यास हेतु विराम)</option>
                      <option value="story">कथा वाचन (Storytelling Mode - भावपूर्ण अभिव्यक्ति)</option>
                    </select>
                  </div>
                </div>

                {/* Audio URL, Duration and Action Buttons */}
                <div className="p-3 rounded-xl bg-white border border-[#C59B27]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-[#102A43]">ऑडियो अवधि:</span>
                      <span className="font-mono text-gray-700">{Math.floor(durationSecs / 60)}:{(durationSecs % 60).toString().padStart(2, '0')} min</span>
                      <span className="text-gray-400">•</span>
                      <span className="font-bold text-[#102A43]">प्रकार:</span>
                      <span className="text-[#0B6E64] font-medium">{audioType === 'ai_generated' ? 'AI भारतीय स्वर' : 'कस्टम फ़ाइल'}</span>
                    </div>
                    {audioNotice && (
                      <p className="text-[11px] font-bold text-emerald-700 animate-pulse font-devanagari">
                        {audioNotice}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTestAudio(devanagariText, voiceSelection, narrationMode)}
                      className="px-3 py-1.5 rounded-lg bg-[#0B6E64]/10 text-[#0B6E64] hover:bg-[#0B6E64]/20 text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <Play size={12} />
                      <span>पूर्वावलोकन</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveAndGenerateLesson}
                      disabled={isGeneratingAudio || !devanagariText.trim()}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0B6E64] hover:bg-[#0B6E64]/90 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw size={12} className={isGeneratingAudio ? 'animate-spin' : ''} />
                      <span>{isGeneratingAudio ? 'निर्माण जारी...' : 'ऑडियो जनरेट करें'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('dictionary')}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#C59B27]/30 text-[#8A6707] hover:bg-[#FAF3E3] text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <BookA size={12} />
                      <span>उच्चारण नियम</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Audio Source & Verification Attestation */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#C59B27]/30 space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#C59B27]/20 pb-2">
                  <span className="text-xs font-bold text-[#102A43] font-devanagari">
                    ऑडियो प्रकार एवं प्रामाणिकता सत्यापन (Verification Details)
                  </span>
                  <select
                    value={audioType}
                    onChange={(e) => setAudioType(e.target.value as 'ai_generated' | 'recorded_upload')}
                    className="p-1.5 rounded-lg border border-[#C59B27]/30 text-xs font-bold bg-white text-[#102A43]"
                  >
                    <option value="ai_generated">एआई-जनित प्राकृतिक भारतीय स्वर (AI Generated)</option>
                    <option value="recorded_upload">रिकॉर्डेड ऑडियो फ़ाइल / URL (Recorded Audio)</option>
                  </select>
                </div>

                {audioType === 'recorded_upload' && (
                  <AudioFileUploadControl
                    id="admin-lesson-audio-file"
                    label="सम्पूर्ण अध्याय / पाठ का कस्टम ऑडियो फ़ाइल अपलोड करें"
                    sublabel="MP3, WAV, M4A, OGG फ़ाइल अपलोड करें अथवा सीधा वेब लिंक दर्ज करें"
                    audioUrl={audioUrl}
                    durationSeconds={durationSecs}
                    onAudioChange={(data) => {
                      setAudioUrl(data.audioUrl);
                      setDurationSecs(data.durationSeconds);
                      setAudioType('recorded_upload');
                    }}
                    onClearAudio={() => {
                      setAudioUrl('');
                      setDurationSecs(0);
                    }}
                    itemTitle={titleDev || 'अध्याय पाठ'}
                  />
                )}

                {/* Verse-by-verse Custom Audio Section */}
                <div className="pt-2 border-t border-[#C59B27]/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#102A43] font-devanagari flex items-center space-x-1.5">
                      <Music size={14} className="text-[#0B6E64]" />
                      <span>प्रत्येक श्लोक हेतु अलग ऑडियो (Individual Verse Audio Override)</span>
                    </span>
                    <span className="text-[11px] text-gray-500 font-devanagari">
                      (यदि किसी एक श्लोक का AI उच्चारण सही न हो तो केवल उसी का ऑडियो बदलें)
                    </span>
                  </div>

                  {devanagariText.trim() ? (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                      {devanagariText
                        .split('\n\n')
                        .filter(Boolean)
                        .map((chunk, vIdx) => {
                          const verseAudio = lessonVerses[vIdx]?.audioUrl;
                          return (
                            <div
                              key={vIdx}
                              className="p-3 rounded-xl bg-white border border-[#C59B27]/25 space-y-2 shadow-2xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0B6E64]/10 text-[#0B6E64]">
                                  श्लोक {vIdx + 1}
                                </span>
                                {verseAudio ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center space-x-1">
                                    <Check size={11} />
                                    <span>कस्टम ऑडियो लोड है</span>
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-gray-400">
                                    डिफ़ॉल्ट AI स्वर सक्रिय
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-devanagari text-[#102A43] line-clamp-2 italic">
                                {chunk}
                              </p>
                              <AudioFileUploadControl
                                id={`verse-audio-${vIdx}`}
                                label={`श्लोक ${vIdx + 1} ऑडियो फ़ाइल`}
                                audioUrl={verseAudio || ''}
                                durationSeconds={30}
                                onAudioChange={(data) => {
                                  setLessonVerses((prev) => {
                                    const next = [...prev];
                                    next[vIdx] = {
                                      verseNumber: vIdx + 1,
                                      sanskrit: chunk,
                                      hindi: next[vIdx]?.hindi || `श्लोक ${vIdx + 1} का सरल अर्थ`,
                                      timestampSeconds: vIdx * 25,
                                      audioUrl: data.audioUrl,
                                      audioType: 'recorded_upload',
                                    };
                                    return next;
                                  });
                                }}
                                onClearAudio={() => {
                                  setLessonVerses((prev) => {
                                    const next = [...prev];
                                    if (next[vIdx]) {
                                      next[vIdx] = {
                                        ...next[vIdx],
                                        audioUrl: undefined,
                                        audioType: 'ai_generated',
                                      };
                                    }
                                    return next;
                                  });
                                }}
                                itemTitle={`श्लोक ${vIdx + 1}`}
                              />
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 font-devanagari italic">
                      ऊपर देवनागरी मूल पाठ दर्ज करें, जिसके बाद यहाँ श्लोकवार ऑडियो नियंत्रण प्रदर्शित होगा।
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="audioVerifiedCheck"
                      checked={isAudioVerified}
                      onChange={(e) => setIsAudioVerified(e.target.checked)}
                      className="w-4 h-4 text-[#0B6E64] rounded border-gray-300 focus:ring-[#0B6E64]"
                    />
                    <label
                      htmlFor="audioVerifiedCheck"
                      className="text-xs font-bold text-[#102A43] font-devanagari cursor-pointer flex items-center space-x-1"
                    >
                      <span>इस पाठ का उच्चारण एवं स्वर पूरी तरह शुद्ध व प्रामाणिक है (Audio Verified)</span>
                      {isAudioVerified && <ShieldCheck size={14} className="text-emerald-600" />}
                    </label>
                  </div>

                  {isAudioVerified && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-600">सत्यापनकर्ता विद्वान / संस्था</label>
                        <input
                          type="text"
                          value={verifiedBy}
                          onChange={(e) => setVerifiedBy(e.target.value)}
                          className="w-full p-2 rounded-lg border border-[#C59B27]/30 text-xs bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-600">सत्यापन टिप्पणी</label>
                        <input
                          type="text"
                          value={verificationNotes}
                          onChange={(e) => setVerificationNotes(e.target.value)}
                          className="w-full p-2 rounded-lg border border-[#C59B27]/30 text-xs bg-white font-devanagari"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-between pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setActiveTab('lessons_list')}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
                >
                  रद्द करें
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleTestAudio(devanagariText, voiceSelection, narrationMode)}
                    className="px-4 py-2 rounded-xl bg-[#0B6E64]/15 text-[#0B6E64] text-xs font-bold hover:bg-[#0B6E64]/25 transition cursor-pointer flex items-center space-x-1"
                  >
                    <Volume2 size={14} />
                    <span>वाचन सुनें</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAndGenerateLesson}
                    disabled={isGeneratingAudio || !devanagariText.trim()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0B6E64] to-[#C59B27] text-white text-xs font-bold hover:brightness-110 transition cursor-pointer shadow-md flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    <Sparkles size={14} className={isGeneratingAudio ? 'animate-spin' : ''} />
                    <span>{isGeneratingAudio ? 'ऑडियो निर्माण जारी...' : 'सुरक्षित करें एवं ऑडियो बनाएं'}</span>
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#102A43] text-white text-xs font-bold hover:bg-[#102A43]/90 transition cursor-pointer shadow-md font-devanagari"
                  >
                    {editingLessonId ? 'परिवर्तन सुरक्षित करें' : 'नया पाठ प्रकाशित करें'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: Story Editor (कथा संपादक) */}
          {/* ========================================================================= */}
          {activeTab === 'story_editor' && (
            <form onSubmit={handleSaveStory} className="space-y-4 bg-white p-5 rounded-3xl border border-[#C59B27]/30 shadow-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-[#E67E22]/15 text-[#E67E22]">
                    <Sparkles size={16} />
                  </div>
                  <h3 className="font-bold text-sm text-[#102A43] font-devanagari">
                    {editingStoryId ? 'कथा एवं वाचन संपादन (Edit Story & Devotional Voice)' : 'नई कथा निर्माण (Create Story)'}
                  </h3>
                </div>
                <span className="text-xs text-[#1E293B]/60 font-mono">
                  संस्करण: v{storyVersion}
                </span>
              </div>

              {/* Story Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    कथा का देवनागरी शीर्षक *
                  </label>
                  <input
                    type="text"
                    required
                    value={storyTitleDev}
                    onChange={(e) => setStoryTitleDev(e.target.value)}
                    placeholder="उदा: सूरदासजी और श्रीनाथजी की अनोखी झांकी"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari focus:outline-[#E67E22]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43]">
                    Story Title in English / Transliteration
                  </label>
                  <input
                    type="text"
                    value={storyTitleEng}
                    onChange={(e) => setStoryTitleEng(e.target.value)}
                    placeholder="e.g. Surdasji and Shrinathji Shringar"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs focus:outline-[#E67E22]"
                  />
                </div>
              </div>

              {/* Story Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    कथा श्रेणी (Category)
                  </label>
                  <select
                    value={storyCategoryId}
                    onChange={(e) => setStoryCategoryId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  >
                    {STORY_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.titleDevanagari} ({cat.titleEnglish})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    आयु वर्ग (Target Age Group)
                  </label>
                  <select
                    value={storyAgeGroup}
                    onChange={(e) => setStoryAgeGroup(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  >
                    <option value="सभी आयु वर्ग">सभी आयु वर्ग (All Ages)</option>
                    <option value="5-8 वर्ष">5-8 वर्ष (Young Children)</option>
                    <option value="8-12 वर्ष">8-12 वर्ष (Balaks)</option>
                    <option value="12+ वर्ष">12+ वर्ष (Teens & Youth)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    अनुमोदन स्थिति (Workflow Status)
                  </label>
                  <select
                    value={storyStatus}
                    onChange={(e) => setStoryStatus(e.target.value as ContentStatus)}
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-bold"
                  >
                    <option value="draft">प्रारूप (Draft)</option>
                    <option value="under_review">पुनरावलोकन में (Under Review)</option>
                    <option value="approved">अनुमोदित (Approved)</option>
                    <option value="published">प्रकाशित (Published)</option>
                  </select>
                </div>
              </div>

              {/* Subtitle & Source */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    उपशीर्षक (Subtitle / Context)
                  </label>
                  <input
                    type="text"
                    value={storySubtitle}
                    onChange={(e) => setStorySubtitle(e.target.value)}
                    placeholder="उदा: नेत्रहीन सूरदासजी द्वारा श्रीनाथजी के आभूषणों का हुबहू कीर्तन वर्णन"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    प्रामाणिक ग्रंथ स्रोत (Scriptural Source)
                  </label>
                  <input
                    type="text"
                    value={storyAuthorSource}
                    onChange={(e) => setStoryAuthorSource(e.target.value)}
                    placeholder="उदा: श्री चौरासी वैष्णवन की वार्ता"
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  />
                </div>
              </div>

              {/* Story Narrative Text */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    कथा का सरल हिंदी / ब्रजभाषा वाचन पाठ (Story Narrative Text) *
                  </label>
                  <button
                    type="button"
                    onClick={() => handleTestAudio(storyTextHindi, storyVoiceSelection, storyNarrationMode)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#E67E22]/10 text-[#E67E22] font-bold hover:bg-[#E67E22]/20 transition flex items-center space-x-1 cursor-pointer"
                  >
                    <Volume2 size={13} />
                    <span>कथा वाचन सुनें (Listen Story)</span>
                  </button>
                </div>
                <textarea
                  rows={6}
                  required
                  value={storyTextHindi}
                  onChange={(e) => setStoryTextHindi(e.target.value)}
                  placeholder="एक बार श्रीगिरिराजजी स्थित हवेली में..."
                  className="w-full p-3 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari leading-relaxed focus:outline-[#E67E22]"
                />
              </div>

              {/* Story Text Outdated Warning */}
              {Boolean(originalStoryText && originalStoryText.trim() !== storyTextHindi.trim() && storyAudioUrl) && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center space-x-2.5">
                    <AlertTriangle size={18} className="text-amber-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold font-devanagari">
                        कथा पाठ में परिवर्तन हुआ है (Story text has changed)
                      </p>
                      <p className="text-[11px] text-amber-800">
                        मौजूदा ऑडियो इस नई कथा से मेल नहीं खा सकता (स्थिति: Outdated)। कृपया नया ऑडियो निर्मित करें।
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAndGenerateStory}
                    disabled={isGeneratingAudio}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center space-x-1 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCw size={13} className={isGeneratingAudio ? 'animate-spin' : ''} />
                    <span>{isGeneratingAudio ? 'निर्माण जारी...' : 'पुनः कथा ऑडियो बनाएं'}</span>
                  </button>
                </div>
              )}

              {/* Moral & Artwork */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43] font-devanagari">
                    कथा से सीख / प्रेरणादायी सन्देश (Moral / Takeaway)
                  </label>
                  <textarea
                    rows={2}
                    value={storyMoralDev}
                    onChange={(e) => setStoryMoralDev(e.target.value)}
                    placeholder="सच्ची भक्ति हृदय के प्रेम और निष्कपट भाव से होती है..."
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#102A43]">
                    चित्र कला URL (Cover Artwork URL)
                  </label>
                  <input
                    type="url"
                    value={storyCoverArtwork}
                    onChange={(e) => setStoryCoverArtwork(e.target.value)}
                    placeholder="https://..."
                    className="w-full p-2.5 rounded-xl border border-[#C59B27]/30 text-xs"
                  />
                </div>
              </div>

              {/* SECTION 10: AUTOMATIC INDIAN AI STORY AUDIO SECTION */}
              <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#E67E22]/30 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E67E22]/20 pb-2.5 gap-2">
                  <div className="flex items-center space-x-2">
                    <Mic size={18} className="text-[#E67E22]" />
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-[#102A43] font-devanagari">
                        भारतीय AI कथा स्वर एवं स्वतः ऑडियो निर्माण (Story Audio)
                      </h4>
                      <p className="text-[10px] text-gray-500">
                        भावपूर्ण वाचन, शुद्ध उच्चारण व विराम के साथ सर्वर-साइड जनरेशन
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase bg-amber-100 text-amber-800 flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span>
                      <span>
                        {Boolean(originalStoryText && originalStoryText.trim() !== storyTextHindi.trim() && storyAudioUrl)
                          ? '● Outdated'
                          : isGeneratingAudio
                          ? '● Generating'
                          : storyAudioUrl
                          ? '● Ready'
                          : '● Pending'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Voice and Mode Grids */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Curated Voice */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      निर्धारित कथा AI स्वर (Curated Story Voice)
                    </label>
                    <select
                      value={storyCuratedVoiceId}
                      onChange={(e) => {
                        const v = e.target.value as CuratedVoiceId;
                        setStoryCuratedVoiceId(v);
                        const prof = CURATED_VOICE_PROFILES.find((p) => p.id === v);
                        if (prof) {
                          setStoryVoiceSelection(prof.gender === 'female' ? 'female' : 'male');
                          setStoryCuratedReadingMode(prof.recommendedMode);
                        }
                      }}
                      className="w-full p-2 rounded-xl border border-[#E67E22]/30 text-xs font-bold bg-white text-[#102A43]"
                    >
                      {CURATED_VOICE_PROFILES.map((vp) => (
                        <option key={vp.id} value={vp.id}>
                          {vp.nameDevanagari} ({vp.nameEnglish}) — {vp.character} ({vp.gender === 'female' ? 'महिला' : 'पुरुष'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Reading Mode */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      कथा वाचन शैली (Reading Mode)
                    </label>
                    <select
                      value={storyCuratedReadingMode}
                      onChange={(e) => {
                        const m = e.target.value as ReadingMode;
                        setStoryCuratedReadingMode(m);
                        setStoryNarrationMode(
                          m === 'story'
                            ? 'storytelling'
                            : m === 'learning'
                            ? 'learning_teaching'
                            : 'paath_shloka'
                        );
                      }}
                      className="w-full p-2 rounded-xl border border-[#E67E22]/30 text-xs font-bold bg-white text-[#102A43]"
                    >
                      <option value="story">कथा वाचन (Storytelling Mode - भावपूर्ण अभिव्यक्ति)</option>
                      <option value="learning">सीखने की शैली (Learning Mode - धीमा व सरल उच्चारण)</option>
                      <option value="recitation">स्तोत्र पाठ (Recitation Mode - लयबद्ध)</option>
                      <option value="repeat">सुनें और दोहराएं (Repeat After Me - अभ्यास हेतु)</option>
                    </select>
                  </div>
                </div>

                {/* Audio URL, Duration and Action Buttons */}
                <div className="p-3 rounded-xl bg-white border border-[#C59B27]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-[#102A43]">कथा अवधि:</span>
                      <span className="font-mono text-gray-700">{Math.floor(storyDurationSecs / 60)}:{(storyDurationSecs % 60).toString().padStart(2, '0')} min</span>
                      <span className="text-gray-400">•</span>
                      <span className="font-bold text-[#102A43]">प्रकार:</span>
                      <span className="text-[#E67E22] font-medium">{storyAudioType === 'ai_generated' ? 'AI भारतीय स्वर' : 'कस्टम फ़ाइल'}</span>
                    </div>
                    {audioNotice && (
                      <p className="text-[11px] font-bold text-amber-700 animate-pulse font-devanagari">
                        {audioNotice}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTestAudio(storyTextHindi, storyVoiceSelection, storyNarrationMode)}
                      className="px-3 py-1.5 rounded-lg bg-[#E67E22]/10 text-[#E67E22] hover:bg-[#E67E22]/20 text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <Play size={12} />
                      <span>पूर्वावलोकन</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveAndGenerateStory}
                      disabled={isGeneratingAudio || !storyTextHindi.trim()}
                      className="px-3.5 py-1.5 rounded-lg bg-[#E67E22] hover:bg-[#E67E22]/90 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                    >
                      <RotateCw size={12} className={isGeneratingAudio ? 'animate-spin' : ''} />
                      <span>{isGeneratingAudio ? 'निर्माण जारी...' : 'कथा ऑडियो बनाएं'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('dictionary')}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#C59B27]/30 text-[#8A6707] hover:bg-[#FAF3E3] text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                    >
                      <BookA size={12} />
                      <span>उच्चारण नियम</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Story Audio Source & Verification Attestation */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#C59B27]/30 space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#C59B27]/20 pb-2">
                  <span className="text-xs font-bold text-[#102A43] font-devanagari">
                    कथा ऑडियो प्रकार एवं प्रामाणिकता सत्यापन (Story Verification)
                  </span>
                  <select
                    value={storyAudioType}
                    onChange={(e) => setStoryAudioType(e.target.value as 'ai_generated' | 'recorded_upload')}
                    className="p-1.5 rounded-lg border border-[#C59B27]/30 text-xs font-bold bg-white text-[#102A43]"
                  >
                    <option value="ai_generated">एआई-जनित प्राकृतिक भारतीय कथा स्वर (AI Generated)</option>
                    <option value="recorded_upload">रिकॉर्डेड कथा ऑडियो URL (Recorded File)</option>
                  </select>
                </div>

                {storyAudioType === 'recorded_upload' && (
                  <AudioFileUploadControl
                    id="admin-story-audio-file"
                    label="कथा का कस्टम ऑडियो फ़ाइल अपलोड करें"
                    sublabel="MP3, WAV, M4A, OGG फ़ाइल अपलोड करें अथवा सीधा वेब लिंक दर्ज करें"
                    audioUrl={storyAudioUrl}
                    durationSeconds={storyDurationSecs}
                    onAudioChange={(data) => {
                      setStoryAudioUrl(data.audioUrl);
                      setStoryDurationSecs(data.durationSeconds);
                      setStoryAudioType('recorded_upload');
                    }}
                    onClearAudio={() => {
                      setStoryAudioUrl('');
                      setStoryDurationSecs(0);
                    }}
                    itemTitle={storyTitleDev || 'पुष्टिमार्गीय कथा'}
                  />
                )}

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="storyAudioVerifiedCheck"
                      checked={isStoryAudioVerified}
                      onChange={(e) => setIsStoryAudioVerified(e.target.checked)}
                      className="w-4 h-4 text-[#E67E22] rounded border-gray-300 focus:ring-[#E67E22]"
                    />
                    <label
                      htmlFor="storyAudioVerifiedCheck"
                      className="text-xs font-bold text-[#102A43] font-devanagari cursor-pointer flex items-center space-x-1"
                    >
                      <span>इस कथा का वाचन एवं उच्चारण पूरी तरह शुद्ध व प्रमाणित है (Story Audio Verified)</span>
                      {isStoryAudioVerified && <ShieldCheck size={14} className="text-emerald-600" />}
                    </label>
                  </div>

                  {isStoryAudioVerified && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-600">सत्यापनकर्ता विद्वान / समिति</label>
                        <input
                          type="text"
                          value={storyVerifiedBy}
                          onChange={(e) => setStoryVerifiedBy(e.target.value)}
                          className="w-full p-2 rounded-lg border border-[#C59B27]/30 text-xs bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-600">सत्यापन टिप्पणी</label>
                        <input
                          type="text"
                          value={storyVerificationNotes}
                          onChange={(e) => setStoryVerificationNotes(e.target.value)}
                          className="w-full p-2 rounded-lg border border-[#C59B27]/30 text-xs bg-white font-devanagari"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-between pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setActiveTab('stories_list')}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
                >
                  रद्द करें
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleTestAudio(storyTextHindi, storyVoiceSelection, storyNarrationMode)}
                    className="px-4 py-2 rounded-xl bg-[#E67E22]/15 text-[#E67E22] text-xs font-bold hover:bg-[#E67E22]/25 transition cursor-pointer flex items-center space-x-1"
                  >
                    <Volume2 size={14} />
                    <span>कथा वाचन सुनें</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAndGenerateStory}
                    disabled={isGeneratingAudio || !storyTextHindi.trim()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E67E22] to-[#C59B27] text-white text-xs font-bold hover:brightness-110 transition cursor-pointer shadow-md flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    <Sparkles size={14} className={isGeneratingAudio ? 'animate-spin' : ''} />
                    <span>{isGeneratingAudio ? 'ऑडियो निर्माण जारी...' : 'सुरक्षित करें एवं ऑडियो बनाएं'}</span>
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#102A43] text-white text-xs font-bold hover:bg-[#102A43]/90 transition cursor-pointer shadow-md font-devanagari"
                  >
                    {editingStoryId ? 'कथा परिवर्तन सुरक्षित करें' : 'नई कथा प्रकाशित करें'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: Pronunciation Dictionary CMS */}
          {/* ========================================================================= */}
          {activeTab === 'dictionary' && (
            <div className="space-y-4">
              {/* Add / Edit Entry Form */}
              <form onSubmit={handleSaveDictEntry} className="p-4 bg-white rounded-2xl border border-[#C59B27]/30 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <h4 className="font-bold text-xs text-[#102A43] flex items-center space-x-2 font-devanagari">
                    <BookA size={16} className="text-[#8A6707]" />
                    <span>
                      {editingDictId ? 'उच्चारण नियम संपादित करें' : 'नया पुष्टिमार्गीय उच्चारण नियम जोड़ें'}
                    </span>
                  </h4>
                  {editingDictId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDictId(null);
                        setNewWord('');
                        setNewPhonetic('');
                        setNewNote('');
                      }}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      रद्द करें
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      मूल शब्द (Original Word / Sandhi) *
                    </label>
                    <input
                      type="text"
                      required
                      value={newWord}
                      onChange={(e) => setNewWord(e.target.value)}
                      placeholder="उदा: श्रीवल्लभाधीश"
                      className="w-full p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      ध्वन्यात्मक रूप (Spoken Phonetic Text) *
                    </label>
                    <input
                      type="text"
                      required
                      value={newPhonetic}
                      onChange={(e) => setNewPhonetic(e.target.value)}
                      placeholder="उदा: श्री वल्लभा धीश"
                      className="w-full p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari font-bold text-[#0B6E64]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#102A43] font-devanagari">
                      श्रेणी (Category)
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                    >
                      <option value="pushtimarg_names">पुष्टिमार्गीय नाम (Pushtimarg Names)</option>
                      <option value="scriptures">शास्त्र व स्तोत्र (Scriptures)</option>
                      <option value="lilas">लीला एवं उत्सव (Lilas)</option>
                      <option value="general">सामान्य (General Sanskrit)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="उच्चारण निर्देश या संदर्भ टिप्पणी..."
                    className="flex-1 p-2 rounded-xl border border-[#C59B27]/30 text-xs font-devanagari"
                  />

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTestAudio(newPhonetic || newWord, 'female', 'paath_shloka')}
                      className="px-3 py-2 rounded-xl bg-[#0B6E64]/10 text-[#0B6E64] font-bold text-xs hover:bg-[#0B6E64]/20 transition flex items-center space-x-1 cursor-pointer"
                    >
                      <Volume2 size={13} />
                      <span>सुनें</span>
                    </button>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#8A6707] text-white font-bold text-xs hover:bg-[#8A6707]/90 transition cursor-pointer font-devanagari"
                    >
                      {editingDictId ? 'नियम अद्यतन करें' : 'नियम सुरक्षित करें'}
                    </button>
                  </div>
                </div>
              </form>

              {/* Dictionary Entries Table */}
              <div className="bg-white rounded-2xl border border-[#C59B27]/25 shadow-xs overflow-hidden">
                <div className="p-3 bg-[#FAF7F2] border-b border-[#C59B27]/20 flex flex-col sm:flex-row items-center justify-between gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={dictSearch}
                      onChange={(e) => setDictSearch(e.target.value)}
                      placeholder="शब्द खोजें..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#C59B27]/20 text-xs bg-white font-devanagari"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={resetPronunciationDictionary}
                      className="px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition flex items-center space-x-1 cursor-pointer"
                      title="पुष्टिमार्ग मानक शब्दकोश पर पुनर्स्थापित करें"
                    >
                      <RotateCcw size={12} />
                      <span className="font-devanagari">मानक शब्दकोश लोड करें</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto max-h-80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF7F2] text-[#102A43] font-bold border-b border-[#C59B27]/20 font-devanagari">
                      <tr>
                        <th className="p-2.5">मूल शब्द (Original)</th>
                        <th className="p-2.5">ध्वन्यात्मक रूप (Spoken Phonetics)</th>
                        <th className="p-2.5">विवरण / निर्देश</th>
                        <th className="p-2.5 text-right">कार्य (Actions)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {filteredDict.map((item) => (
                        <tr key={item.id} className="hover:bg-[#FAF7F2]/50 transition">
                          <td className="p-2.5 font-devanagari font-bold text-[#102A43] text-sm">
                            {item.word}
                          </td>
                          <td className="p-2.5 font-devanagari font-semibold text-[#0B6E64]">
                            {item.phoneticReplacement}
                          </td>
                          <td className="p-2.5 text-gray-500 text-[11px] font-devanagari">
                            {item.audioNote || '—'}
                          </td>
                          <td className="p-2.5 text-right space-x-1.5 shrink-0">
                            <button
                              onClick={() => handleTestAudio(item.phoneticReplacement, 'female', 'paath_shloka')}
                              className="p-1.5 rounded-lg bg-[#0B6E64]/10 text-[#0B6E64] hover:bg-[#0B6E64]/20 transition cursor-pointer"
                              title="उच्चारण सुनें"
                            >
                              <Volume2 size={13} />
                            </button>
                            <button
                              onClick={() => handleEditDictEntry(item)}
                              className="p-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition cursor-pointer"
                              title="संपादित करें"
                            >
                              <FileEdit size={13} />
                            </button>
                            <button
                              onClick={() => deletePronunciationEntry(item.id)}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                              title="हटाएँ"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: Workflow (४-स्तरीय कार्यप्रवाह) */}
          {/* ========================================================================= */}
          {activeTab === 'workflow' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-[#C59B27]/25 shadow-sm space-y-3">
                <h3 className="font-bold text-sm text-[#102A43] font-devanagari flex items-center space-x-2">
                  <ShieldCheck size={18} className="text-[#0B6E64]" />
                  <span>४-स्तरीय धार्मिक सामग्री एवं ऑडियो अनुमोदन कार्यप्रवाह (4-Tier Approval Workflow)</span>
                </h3>
                <p className="text-xs text-[#1E293B]/70 leading-relaxed font-devanagari">
                  पुष्टिमार्गीय पाठ, स्तोत्र एवं कथाओं की शुद्धता सुनिश्चित करने हेतु प्रत्येक सामग्री व ध्वनि को चार चरणों से गुजरना अनिवार्य है:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-left space-y-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-800">
                      चरण १
                    </span>
                    <h5 className="font-bold text-xs text-gray-800 font-devanagari">प्रारूप (Draft)</h5>
                    <p className="text-[11px] text-gray-600">
                      पाठ/कथा लेखक द्वारा मूल देवनागरी पाठ व पुष्टिमार्गीय भावार्थ का प्रविष्टि चरण।
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-left space-y-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                      चरण २
                    </span>
                    <h5 className="font-bold text-xs text-amber-900 font-devanagari">पुनरावलोकन (Under Review)</h5>
                    <p className="text-[11px] text-amber-800">
                      व्याकरण, राग, स्वर (Male/Female/Child) व वाचन शैली (Path/Story) का परीक्षण।
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-left space-y-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-200 text-blue-900">
                      चरण ३
                    </span>
                    <h5 className="font-bold text-xs text-blue-900 font-devanagari">अनुमोदित (Approved)</h5>
                    <p className="text-[11px] text-blue-800">
                      पुष्टिमार्गीय विद्वान समिति द्वारा ऑडियो एवं उच्चारण की आधिकारिक मोहर।
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-green-50 border border-green-200 text-left space-y-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-200 text-green-900">
                      चरण ४
                    </span>
                    <h5 className="font-bold text-xs text-green-900 font-devanagari">प्रकाशित (Published)</h5>
                    <p className="text-[11px] text-green-800">
                      विद्यार्थियों एवं वैष्णव परिवारों के लिए लाइव ऐप पर श्रवण व पाठन हेतु उपलब्ध।
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 7: Database Schema & Migrations */}
          {/* ========================================================================= */}
          {activeTab === 'schema' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#102A43] text-[#FAF7F2] font-mono text-xs overflow-x-auto space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[#C59B27] font-bold">
                    -- PostgreSQL / Supabase Schema (Multi-Indian Voice TTS, Lessons & Stories)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-900 text-emerald-300 rounded font-sans">
                    Production DDL (6 Distinct Indian Voices)
                  </span>
                </div>
                <pre className="text-[#FAF7F2]/90 leading-relaxed">
{`-- =========================================================================
-- 1. TTS VOICES TABLE (भारतीय बहु-स्वर विन्यास तालिका)
-- =========================================================================
CREATE TABLE tts_voices (
    id VARCHAR(100) PRIMARY KEY,
    display_name VARCHAR(100) NOT NULL,
    hindi_title VARCHAR(100) NOT NULL,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('female', 'male', 'child')),
    accent VARCHAR(20) NOT NULL DEFAULT 'hi-IN',
    voice_style VARCHAR(50) NOT NULL,
    provider VARCHAR(50) NOT NULL DEFAULT 'web_speech_api',
    provider_voice_id VARCHAR(100) NOT NULL UNIQUE,
    audio_sample_url TEXT,
    pitch_modifier NUMERIC(3,2) DEFAULT 1.00,
    rate_modifier NUMERIC(3,2) DEFAULT 1.00,
    character_description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Initial Voice Profiles Seed (Distinct Provider Voice IDs)
INSERT INTO tts_voices (id, display_name, hindi_title, gender, accent, voice_style, provider, provider_voice_id, pitch_modifier, rate_modifier, character_description)
VALUES
('voice-female-meera', 'मीरा दीदी (Meera Didi)', 'सौम्य एवं भक्ति भाव स्वर', 'female', 'hi-IN', 'Soft & Devotional', 'web_speech_api', 'hi-IN-Standard-A', 1.02, 0.92, 'शांत, वात्सल्यमयी व स्तोत्र पाठ हेतु आदर्श'),
('voice-female-vani', 'वाणी जी (Vani Ji)', 'शिक्षण व व्याकरण मार्गदर्शिका', 'female', 'hi-IN', 'Teacher / Educational', 'web_speech_api', 'hi-IN-Standard-D', 1.00, 0.95, 'स्पष्ट पद-विच्छेद व शुद्ध उच्चारण'),
('voice-female-kavya', 'काव्या (Kavya)', 'रसपूर्ण कथा वाचिका', 'female', 'hi-IN', 'Storytelling', 'web_speech_api', 'hi-IN-Wavenet-A', 1.05, 0.98, 'भावपूर्ण, रोचक व आकर्षक लीला कथा वाचन'),
('voice-male-madhav', 'माधव जी (Madhav Ji)', 'गंभीर व शांत भक्ति स्वर', 'male', 'hi-IN', 'Calm & Devotional', 'web_speech_api', 'hi-IN-Standard-B', 0.94, 0.90, 'गंभीर, धीर व परमानंदयुक्त भक्ति भाव'),
('voice-male-vallabh', 'वल्लभ शास्त्री (Vallabh Shastri)', 'आचार्य एवं श्लोक पाठी', 'male', 'hi-IN', 'Teacher / Educational', 'web_speech_api', 'hi-IN-Standard-C', 0.96, 0.94, 'वैदिक शुद्धता व स्पष्ट श्लोक पठन'),
('voice-male-keshav', 'केशव दास (Keshav Das)', 'वार्ता एवं लीला कथा वाचक', 'male', 'hi-IN', 'Storytelling', 'web_speech_api', 'hi-IN-Wavenet-B', 0.98, 0.96, 'पुष्टिमार्गीय वैष्णव वार्ता व लीला प्रसंग');

-- =========================================================================
-- 2. LESSONS TABLE (पाठ, स्तोत्र, स्वर चयन व वाचन शैली)
-- =========================================================================
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id TEXT NOT NULL,
    lesson_number INT NOT NULL,
    title_devanagari TEXT NOT NULL,
    title_english TEXT NOT NULL,
    category TEXT NOT NULL,
    raga TEXT,
    author TEXT,
    devanagari_text TEXT NOT NULL,
    hindi_translation TEXT,
    bhavarth TEXT,

    -- Voice & TTS Dynamic Performance Fields
    voice_id VARCHAR(100) REFERENCES tts_voices(id) DEFAULT 'voice-female-meera',
    voice_selection VARCHAR(20) DEFAULT 'female' CHECK (voice_selection IN ('male', 'female', 'child')),
    preferred_voice VARCHAR(20) DEFAULT 'didi',
    narration_mode VARCHAR(30) DEFAULT 'paath_shloka' CHECK (narration_mode IN ('paath_shloka', 'learning_teaching', 'storytelling')),
    audio_type VARCHAR(20) DEFAULT 'ai_generated' CHECK (audio_type IN ('ai_generated', 'recorded_upload', 'human_recorded')),

    -- Audio Verification & Attestation
    is_audio_verified BOOLEAN DEFAULT FALSE,
    verified_by TEXT,
    verification_date DATE,
    verification_notes TEXT,

    audio_url TEXT NOT NULL,
    audio_duration_seconds INT NOT NULL DEFAULT 180,
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'under_review', 'approved', 'published')),
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 3. STORIES TABLE (कथा, वार्ता, स्वर चयन व वाचन शैली)
-- =========================================================================
CREATE TABLE stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id TEXT NOT NULL,
    category_title TEXT NOT NULL,
    title_devanagari TEXT NOT NULL,
    title_english TEXT NOT NULL,
    subtitle TEXT,
    cover_artwork TEXT NOT NULL,
    story_text_hindi TEXT NOT NULL,
    moral_devanagari TEXT,
    moral_hindi TEXT,
    age_group VARCHAR(50) DEFAULT 'सभी आयु वर्ग',
    author_source TEXT,
    narrator TEXT,

    -- Voice & TTS Dynamic Performance Fields
    voice_id VARCHAR(100) REFERENCES tts_voices(id) DEFAULT 'voice-male-keshav',
    voice_selection VARCHAR(20) DEFAULT 'male' CHECK (voice_selection IN ('male', 'female', 'child')),
    preferred_voice VARCHAR(20) DEFAULT 'acharya',
    narration_mode VARCHAR(30) DEFAULT 'storytelling' CHECK (narration_mode IN ('storytelling', 'learning_teaching', 'paath_shloka')),
    audio_type VARCHAR(20) DEFAULT 'ai_generated' CHECK (audio_type IN ('ai_generated', 'recorded_upload', 'human_recorded')),

    -- Audio Verification & Attestation
    is_audio_verified BOOLEAN DEFAULT FALSE,
    verified_by TEXT,
    verification_date DATE,
    verification_notes TEXT,

    audio_url TEXT NOT NULL,
    audio_duration_seconds INT NOT NULL DEFAULT 210,
    duration_seconds INT NOT NULL DEFAULT 210,
    reading_time_minutes INT NOT NULL DEFAULT 3,
    sequence INT NOT NULL DEFAULT 1,
    is_featured BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'under_review', 'approved', 'published')),
    version INT NOT NULL DEFAULT 1,
    publish_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 4. PRONUNCIATION DICTIONARY (शुद्ध उच्चारण शब्दकोश)
-- =========================================================================
CREATE TABLE pronunciation_dictionary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    word TEXT NOT NULL UNIQUE,
    phonetic_replacement TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'pushtimarg_names',
    audio_note TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- =========================================================================
-- 5. ALTER TABLE MIGRATION SCRIPT (For existing deployments)
-- =========================================================================
-- ALTER TABLE lessons ADD COLUMN IF NOT EXISTS voice_id VARCHAR(100) REFERENCES tts_voices(id) DEFAULT 'voice-female-meera';
-- ALTER TABLE lessons ADD COLUMN IF NOT EXISTS voice_selection VARCHAR(20) DEFAULT 'female';
-- ALTER TABLE lessons ADD COLUMN IF NOT EXISTS narration_mode VARCHAR(30) DEFAULT 'paath_shloka';
-- ALTER TABLE stories ADD COLUMN IF NOT EXISTS voice_id VARCHAR(100) REFERENCES tts_voices(id) DEFAULT 'voice-male-keshav';
-- ALTER TABLE stories ADD COLUMN IF NOT EXISTS voice_selection VARCHAR(20) DEFAULT 'male';
-- ALTER TABLE stories ADD COLUMN IF NOT EXISTS narration_mode VARCHAR(30) DEFAULT 'storytelling';`}
                </pre>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: Air Gap & Guardrails Panel */}
          {/* ========================================================================= */}
          {activeTab === 'airgap_guardrails' && <AirGapGuardrailsPanel />}
        </div>
      </div>

      {/* Custom Audio Upload Modal for Lessons */}
      {selectedLessonForCustomAudio && (
        <CustomAudioUploadModal
          isOpen={isCustomAudioModalOpen}
          onClose={() => {
            setIsCustomAudioModalOpen(false);
            setSelectedLessonForCustomAudio(null);
          }}
          lesson={selectedLessonForCustomAudio}
        />
      )}
    </div>
  );
};
