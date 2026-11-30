// Re-export full Audio Database Schemas and Interfaces
export * from './audioDatabase';
import {
  CuratedVoiceId,
  ReadingMode,
  AudioStatus,
  AudioAsset,
  AudioJob,
  VoiceProfile,
  PronunciationRule,
  AUDIO_ASSET,
  VOICE_PROFILE,
  PRONUNCIATION_RULE,
  AUDIO_JOB,
} from './audioDatabase';

export type UserRole = 'student' | 'parent' | 'teacher' | 'super_admin';

export type NavigationTab = 'home' | 'learn' | 'listen' | 'katha' | 'my';

export type ContentStatus = 'draft' | 'under_review' | 'approved' | 'published' | 'archived';

export type ProgressStatus = 'not_started' | 'learning' | 'completed';

export type NarrationMode = 'paath_shloka' | 'learning_teaching' | 'storytelling';

export interface CuratedVoiceProfile {
  id: 'vaani' | 'meera' | 'madhav' | 'keshav';
  nameDevanagari: string;
  nameEnglish: string;
  gender: 'female' | 'male';
  character: string;
  bestSuitedFor: string;
  recommendedMode: 'learning' | 'story' | 'recitation' | 'repeat';
  samplePhraseDevanagari: string;
  pitchMultiplier: number;
  rateMultiplier: number;
  geminiVoice: string;
}

export type VoicePersona =
  | 'acharya'
  | 'didi'
  | 'balak'
  | 'madhav'
  | 'keshav'
  | 'govind'
  | 'damodar'
  | 'vani'
  | 'kavya'
  | 'radha'
  | 'gauri'
  | 'gopal'
  | string;

export type VoiceSelection = 'male' | 'female' | 'child'; // Male Indian Devotional Voice, Female Indian Devotional Voice, Child Disciple Voice

export type VoiceStyle = 'devotional' | 'teacher' | 'storytelling';

export interface TTSVoice {
  id: string;
  provider: 'neural_cloud_indic' | 'google_indic_cloud' | 'web_speech_indic' | 'custom_neural';
  provider_voice_id: string; // e.g. hi-IN-Neural2-A, hi-IN-SwaraNeural, hi-IN-MadhurNeural, hi-IN-Neural2-D, etc.
  display_name: string; // e.g. Meera, Vani, Kavya, Madhav, Vallabh, Keshav
  hindi_title?: string; // e.g. मीरा, वाणी, काव्या, माधव, वल्लभ, केशव
  gender: 'female' | 'male';
  language: string; // Hindi
  locale: string; // hi-IN
  voice_style: VoiceStyle;
  style_badge_devanagari?: string; // e.g. शांत एवं भक्तिमय, सरल शिक्षक शैली, कहानी शैली
  description: string;
  preview_audio_url?: string;
  sample_phrase_devanagari: string;
  is_active: boolean;
  is_default: boolean;
  is_favourite?: boolean;
  sort_order: number;
  pitch_modifier?: number;
  rate_modifier?: number;
  created_at: string;
  updated_at: string;
}

export interface PronunciationEntry {
  id: string;
  word: string;
  writtenForm?: string;
  phoneticSpoken?: string;
  phoneticReplacement?: string;
  category?: 'pushtimarg_names' | 'shloka_stotra' | 'braj_bhasha' | 'leela_places' | 'general' | 'scriptures' | 'lilas';
  notes?: string;
  audioNote?: string;
  isApproved?: boolean;
  referenceAudioUrl?: string;
  lastUpdated?: string;
}

export interface AudioVerificationDetails {
  isVerified: boolean;
  verifiedBy?: string;
  verifiedDate?: string;
  verificationDate?: string;
  audioVersion?: number;
  voiceId?: string;
  narrationMode?: NarrationMode;
  voicePersona?: VoicePersona;
  audioType?: 'ai_generated' | 'human_recorded' | 'recorded_upload';
  reviewerNotes?: string;
  notes?: string;
}

export interface StudentProfile {
  id: string;
  parentId: string;
  name: string;
  age: number;
  avatar: string;
  pin?: string;
  classId?: string;
  joinedAt: string;
  completedLessonsCount: number;
  totalListeningMinutes: number;
  lastActiveLessonId?: string;
}

export interface ParentAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  studentProfiles: StudentProfile[];
}

export interface TeacherAccount {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  classes: string[];
}

export interface TimestampVerse {
  verseNumber: number;
  sanskrit: string;
  hindi: string;
  startTime?: number;
  endTime?: number;
  timestampSeconds?: number;
  meaning?: string;
  audioUrl?: string;
  audioType?: 'ai_generated' | 'human_recorded' | 'recorded_upload';
}

export interface LessonSection {
  id: string;
  title: string;
  order: number;
}

export interface Lesson {
  id: string;
  sectionId: string;
  sectionTitle: string;
  lessonNumber: string | number;
  titleDevanagari: string;
  titleEnglish: string;
  subtitle?: string;
  category: string;
  raga?: string;
  occasion?: string;
  authorOrComposer?: string;
  devanagariText: string;
  hindiTranslation?: string;
  bhavarth?: string;
  verses?: TimestampVerse[];
  audioUrl: string;
  audioDurationSeconds: number;
  narrator?: string;
  voiceId?: string;
  voiceSelection?: VoiceSelection;
  narrationMode?: NarrationMode;
  voicePersona?: VoicePersona;
  preferredVoice?: VoicePersona;
  audioType?: 'ai_generated' | 'human_recorded' | 'recorded_upload';
  audioVerification?: AudioVerificationDetails;
  audioStatus?: AudioStatus;
  curatedVoiceId?: CuratedVoiceId;
  readingMode?: ReadingMode;
  audioAssetId?: string;
  audioVersion?: number;
  status: ContentStatus;
  version: number;
  isDownloadable?: boolean;
  coverImage?: string;
  tags: string[];
  offlineSizeMb?: number;
  isFeatured?: boolean;
  lastModified?: string;
}

export interface StoryCategory {
  id: string;
  titleDevanagari: string;
  titleEnglish: string;
  description: string;
  iconName: string;
  order: number;
}

export interface Story {
  id: string;
  categoryId: string;
  categoryTitle: string;
  titleDevanagari: string;
  titleEnglish: string;
  subtitle: string;
  coverArtwork: string;
  storyTextHindi: string;
  audioUrl: string;
  audioDurationSeconds: number;
  durationSeconds?: number;
  readingTimeMinutes?: number;
  ageGroup: string;
  tags: string[];
  authorSource: string;
  narrator?: string;
  voiceId?: string;
  voiceSelection?: VoiceSelection;
  narrationMode?: NarrationMode;
  voicePersona?: VoicePersona;
  preferredVoice?: VoicePersona;
  audioType?: 'ai_generated' | 'human_recorded' | 'recorded_upload';
  audioVerification?: AudioVerificationDetails;
  audioStatus?: AudioStatus;
  curatedVoiceId?: CuratedVoiceId;
  readingMode?: ReadingMode;
  audioAssetId?: string;
  audioVersion?: number;
  publishDate?: string;
  sequence?: number;
  isFeatured?: boolean;
  moralDevanagari?: string;
  moralHindi?: string;
  status: ContentStatus;
  version: number;
  offlineSizeMb?: number;
}

export interface Assignment {
  id: string;
  title: string;
  lessonId: string;
  lessonTitleDevanagari?: string;
  lessonTitle?: string;
  classId: string;
  className?: string;
  teacherName?: string;
  teacherNote: string;
  assignedStudentIds: string[];
  completedStudentIds?: string[];
  assignedDate?: string;
  createdAt?: string;
  dueDate: string;
  status?: 'assigned' | 'submitted' | 'reviewed';
}

export interface AppNotification {
  id: string;
  type: 'new_paath' | 'new_katha' | 'assignment' | 'class_reminder' | 'announcement';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetLessonId?: string;
  targetStoryId?: string;
  targetAssignmentId?: string;
}

export interface DownloadedItem {
  id: string;
  contentId: string;
  contentType: 'lesson' | 'story' | 'kirtan';
  title: string;
  category: string;
  durationSeconds: number;
  sizeMb?: number;
  fileSizeBytes: number;
  downloadedAt: string;
  audioUrl: string;
}

export interface OfflineToastInfo {
  id: string;
  title: string;
  subtitle?: string;
  sizeMb?: number;
  timestamp: number;
}

export interface AudioTrack {
  id: string;
  title: string;
  subtitle?: string;
  audioUrl: string;
  durationSeconds: number;
  category: string;
  coverImage?: string;
  raga?: string;
  verses?: TimestampVerse[];
  text?: string;
  type: 'lesson' | 'story' | 'kirtan';
  voiceId?: string;
  narrationMode?: NarrationMode;
  voicePersona?: VoicePersona;
  audioType?: 'ai_generated' | 'human_recorded' | 'recorded_upload';
  isVerified?: boolean;
}

export interface LearningProgress {
  lessonId: string;
  status: ProgressStatus;
  lastListenedSeconds: number;
  completedAt?: string;
  listenedCount: number;
}

export interface ContentVersion {
  id: string;
  contentId: string;
  versionNumber: number;
  changedBy: string;
  changeSummary: string;
  updatedAt: string;
  previousContent: string;
}

export interface ReaderSettings {
  fontSize: 'small' | 'medium' | 'large' | 'extra_large';
  lineSpacing: 'normal' | 'relaxed' | 'spacious';
  theme: 'makhan' | 'ivory' | 'sepia' | 'dark';
}

export interface DailyShlok {
  id: string;
  titleDevanagari: string;
  titleEnglish?: string;
  shlokSanskrit: string;
  transliteration?: string;
  wordMeanings?: { word: string; meaning: string }[];
  hindiMeaning: string;
  bhavarth: string;
  sourceScripture: string;
  authorOrComposer: string;
  deityOrSubject: string;
  chhandOrRaga?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  audioType?: 'ai_generated' | 'human_recorded' | 'recorded_upload';
  matchedLessonId?: string;
  tags?: string[];
}

export interface VoiceOption {
  id: VoicePersona;
  hindiName: string;
  englishName: string;
  role: string;
  description: string;
  gender: 'male' | 'female' | 'child';
  pitch: number;
  rate: number;
  samplePhraseDevanagari: string;
}

export type ShlokQuizMode = 'identify_shlok' | 'complete_line' | 'scripture_deity' | 'mixed';
export type ShlokQuizDifficulty = 'easy' | 'medium' | 'hard';

export interface ShlokQuizOption {
  id: string;
  textDevanagari: string;
  subtext?: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface ShlokQuizQuestion {
  id: string;
  type: 'identify_shlok' | 'complete_line' | 'scripture_deity';
  audioPromptText: string;
  audioSnippetLabel: string;
  questionPromptDevanagari: string;
  questionPromptEnglish?: string;
  options: ShlokQuizOption[];
  correctOptionId: string;
  fullShlok: string;
  hindiMeaning: string;
  bhavarth?: string;
  wordMeanings?: { word: string; meaning: string }[];
  scripture: string;
  author: string;
  ragaOrChhand?: string;
  hint: string;
  difficulty: ShlokQuizDifficulty;
  tags?: string[];
}

export interface ShlokQuizSessionStats {
  totalAnswered: number;
  correctCount: number;
  incorrectCount: number;
  currentStreak: number;
  bestStreak: number;
  earnedXp: number;
  earnedCoins: number;
  completedAt?: string;
}

export type LoginMemberType = 'student' | 'parent' | 'teacher' | 'super_admin';

export interface MemberUser {
  id: string;
  name: string;
  nameDevanagari: string;
  email?: string;
  phone?: string;
  role: UserRole;
  roleTitle: string;
  roleTitleDevanagari: string;
  avatar?: string;
  memberTypeLabel: string;
  badgeColor: string;
  assignedClass?: string;
  familyId?: string;
  loginTimestamp?: string;
}
