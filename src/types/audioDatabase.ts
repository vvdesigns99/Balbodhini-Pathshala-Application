// =============================================================================
// Balbodhini Pathshala - Audio System Architecture Types & Schemas
// Comprehensive TypeScript interfaces for:
// 1. VOICE_PROFILE (The 4 Curated Indian Voice Profiles: Vaani, Meera, Madhav, Keshav)
// 2. PRONUNCIATION_RULE (Pushtimarg & Sanskrit phonetic correction dictionary)
// 3. AUDIO_ASSET (Canonical verified devotional audio deliverables)
// 4. AUDIO_JOB (Background asynchronous synthesis job queue)
// =============================================================================

// -----------------------------------------------------------------------------
// Core Primitive Identifiers & Enums
// -----------------------------------------------------------------------------

/**
 * The 4 canonical Curated Indian Voice IDs.
 * - 'vaani': Female Teacher / Educator (warm, patient, child-friendly)
 * - 'meera': Female Storyteller (calm, gentle, devotional)
 * - 'madhav': Male Educator (natural, clear, patient, medium depth)
 * - 'keshav': Male Devotional Reciter (calm, slightly deeper baritone, traditional)
 */
export type CuratedVoiceId = 'vaani' | 'meera' | 'madhav' | 'keshav';

/**
 * Reading styles tailored for Vedic/Pushtimarg content.
 */
export type ReadingMode = 'learning' | 'story' | 'recitation' | 'repeat';

/**
 * Content categories requiring devotional audio production.
 */
export type AudioContentType =
  | 'lesson'
  | 'story'
  | 'daily_shlok'
  | 'panchang'
  | 'kirtan'
  | 'custom';

/**
 * Audio Asset lifecycle and verification states.
 */
export type AudioStatus =
  | 'pending'
  | 'generating'
  | 'ready'
  | 'needs_review'
  | 'approved'
  | 'failed'
  | 'outdated'
  | 'error'
  | 'archived';

/**
 * Audio Job queue state machine.
 */
export type AudioJobStatus =
  | 'pending'
  | 'generating'
  | 'ready'
  | 'needs_review'
  | 'approved'
  | 'failed'
  | 'outdated'
  | 'error'
  | 'cancelled';

/**
 * Categorization for pronunciation and phonetic rules.
 */
export type PronunciationRuleCategory =
  | 'pushtimarg_names'
  | 'shloka_stotra'
  | 'braj_bhasha'
  | 'leela_places'
  | 'seva_terminology'
  | 'general';

/**
 * Rule matching behavior for phonetic replacements.
 */
export type PronunciationMatchType =
  | 'exact'
  | 'word_boundary'
  | 'regex'
  | 'contains';

/**
 * Voice gender classification.
 */
export type VoiceGender = 'female' | 'male';

/**
 * Supported audio encodings and container formats.
 */
export type AudioFileFormat = 'wav' | 'mp3' | 'ogg' | 'aac';

// =============================================================================
// 1. VOICE_PROFILE
// =============================================================================

/**
 * VOICE_PROFILE defines the acoustic, emotional, and neural synthesis
 * specifications for each persona (Vaani, Meera, Madhav, Keshav).
 */
export interface VoiceProfile {
  /** Canonical unique identifier ('vaani' | 'meera' | 'madhav' | 'keshav') */
  id: CuratedVoiceId;

  /** Display names in Devanagari and English */
  nameDevanagari: string;
  nameEnglish: string;
  titleDevanagari: string;
  titleEnglish: string;

  /** Biological gender profile */
  gender: VoiceGender;

  /** Functional persona role (e.g., 'Warm Indian Female Teacher') */
  role: string;

  /** Detailed character tone, timbre, and pacing description */
  characterDescription: string;

  /** Curriculum and devotional context where this voice excels */
  bestSuitedFor: string;

  /** Default recommended reading mode for this voice */
  recommendedMode: ReadingMode;

  /** All reading modes supported by this persona */
  supportedModes: ReadingMode[];

  /** Acoustic synthesis calibration parameters */
  acoustics: {
    pitchMultiplier: number;
    rateMultiplier: number;
    volumeMultiplier: number;
    sampleRateHz: number;
    formantShift?: number;
  };

  /** Neural TTS provider routing settings */
  providerConfig: {
    provider: 'google_gemini' | 'neural_cloud_indic' | 'browser_speech' | 'custom_neural';
    geminiVoice: string; // e.g., 'Kore', 'Aoede', 'Fenrir', 'Charon'
    neuralVoiceId: string; // e.g., 'hi-IN-Neural2-A', 'hi-IN-Neural2-B'
    browserVoiceFallbackMatch: string[]; // Fallback strings to match client speech synthesis
  };

  /** Sample audition benchmark */
  sample: {
    phraseDevanagari: string;
    phraseEnglishTransliteration?: string;
    audioUrl?: string;
    durationSeconds?: number;
  };

  /** System management flags */
  isCurated: boolean;
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;

  /** ISO 8601 Timestamps */
  createdAt: string;
  updatedAt: string;
}

/** Explicit alias for database schema compatibility */
export type VOICE_PROFILE = VoiceProfile;

// =============================================================================
// 2. PRONUNCIATION_RULE
// =============================================================================

/**
 * PRONUNCIATION_RULE specifies phonetic transformations for Pushtimarg deities,
 * Acharyas, Sanskrit conjuncts, and Braj Bhasha vocabulary so neural TTS
 * speaks with traditional purity and accuracy.
 */
export interface PronunciationRule {
  /** Unique rule ID (e.g., 'rule-shrinathji') */
  id: string;

  /** The canonical written word in Devanagari (e.g., 'श्रीनाथजी') */
  word: string;

  /** Optional exact written variation (e.g., 'श्रीनाथ जी') */
  writtenForm?: string;

  /**
   * Phonetic representation for the speech engine (e.g., 'श्री नाथ जी').
   * Uses strategic syllable spacing or Devanagari segmentation so TTS
   * pronounces conjuncts and honorifics naturally.
   */
  phoneticReplacement: string;

  /** Optional International Phonetic Alphabet representation */
  ipa?: string;

  /** Content category */
  category: PronunciationRuleCategory;

  /**
   * Scope constraints: apply only to specific voices or reading modes.
   * If omitted or empty, the rule applies globally across all voices.
   */
  applicableVoiceIds?: CuratedVoiceId[];
  applicableReadingModes?: ReadingMode[];

  /** Pattern matching mechanism */
  matchType: PronunciationMatchType;
  caseSensitive: boolean;

  /** Replacement precedence: higher numbers execute first */
  priority: number;

  /** Historical, scriptural, or doctrinal explanatory note */
  notes?: string;

  /** Audio recording demonstrating authentic human pronunciation */
  referenceAudioUrl?: string;

  /** Editorial approval workflow */
  isApproved: boolean;
  approvedBy?: string;
  approvedAt?: string;

  /** ISO 8601 Timestamps */
  createdAt: string;
  updatedAt: string;
  lastUpdated: string;
}

/** Explicit alias for database schema compatibility */
export type PRONUNCIATION_RULE = PronunciationRule;

// =============================================================================
// 3. AUDIO_ASSET
// =============================================================================

/**
 * AUDIO_ASSET represents a finished, verified devotional audio track
 * stored in cloud storage or rendered via data URI.
 */
export interface AudioAsset {
  /** Unique asset ID (e.g., 'asset_yamunashtakam_01_keshav_v1') */
  id: string;

  /** Reference to originating content (lessonId, storyId, etc.) */
  contentId: string;

  /** Content type classification */
  contentType: AudioContentType;

  /** Human-readable asset title */
  title: string;

  /** Voice persona used for synthesis */
  voiceId: CuratedVoiceId;

  /** Reading style applied */
  readingMode: ReadingMode;

  /** Playable audio source URL (Cloud Storage, CDN, or Data URI) */
  audioUrl: string;

  /** Cloud storage bucket path if persisted */
  storagePath?: string;

  /** Encoding format */
  format: AudioFileFormat;

  /** Track duration in seconds */
  durationSeconds: number;

  /** File size in bytes */
  fileSizeBytes?: number;

  /** Acoustic stream metadata */
  audioMetadata?: {
    sampleRateHz: number;
    channels: number; // 1 = mono, 2 = stereo
    bitrateKbps?: number;
    encoding?: string;
  };

  /** Incremental version counter */
  version: number;

  /** Asset readiness status */
  status: AudioStatus;

  /** SHA-256 hash of processed text for instant caching */
  textHash?: string;

  /** Input raw script before pronunciation rules */
  rawText?: string;

  /** Spoken script after pronunciation rule application */
  processedText?: string;

  /** Array of PronunciationRule IDs or words applied during synthesis */
  pronunciationRulesApplied?: string[];

  /** Playback speed and pitch multipliers */
  speedMultiplier: number;
  pitchMultiplier: number;

  /** Editorial verification audit */
  isVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  approvedBy?: string;
  approvedAt?: string;

  /** Reference to originating AudioJob if created through queue */
  jobId?: string;

  /** Custom metadata (e.g., raga, chhand, composer, tags) */
  metadata?: Record<string, unknown>;

  /** ISO 8601 Timestamps */
  createdAt: string;
  updatedAt: string;
}

/** Explicit alias for database schema compatibility */
export type AUDIO_ASSET = AudioAsset;

// =============================================================================
// 4. AUDIO_JOB
// =============================================================================

/**
 * AUDIO_JOB tracks an asynchronous synthesis task in the queue,
 * from job dispatch through text processing, audio generation, and asset publishing.
 */
export interface AudioJob {
  /** Unique job ID (e.g., 'job_1725451200_abc12') */
  id: string;

  /** Content target */
  contentId: string;
  contentTitle: string;
  contentType: AudioContentType;

  /** Synthesis parameters */
  voiceId: CuratedVoiceId;
  readingMode: ReadingMode;

  /** Input script */
  inputRawText: string;
  inputProcessedText?: string;

  /** Acoustic adjustments */
  speedMultiplier: number;
  pitchMultiplier: number;

  /** Current execution state */
  status: AudioJobStatus;

  /** Percentage progress (0 to 100) */
  progress: number;

  /** Queue priority (1 = low, 5 = normal, 10 = urgent) */
  priority: number;

  /** Retry tracking */
  attempts: number;
  maxAttempts: number;

  /** Error message if generation failed */
  error?: string | null;

  /** Link to created AudioAsset upon successful generation */
  audioAssetId?: string | null;

  /** Resulting audio duration */
  durationSeconds?: number;

  /** Generated audio URL */
  audioUrl?: string;

  /** List of pronunciation rule words that matched during processing */
  pronunciationRulesMatched?: string[];

  /** Performance and queue metrics */
  queuedAt: string;
  startedAt?: string | null;
  completedAt?: string | null;

  /** User or system process that triggered the job */
  createdBy?: string;

  /** ISO 8601 Timestamps */
  createdAt: string;
  updatedAt: string;
}

/** Explicit alias for database schema compatibility */
export type AUDIO_JOB = AudioJob;

// =============================================================================
// Canonical Initial Seed Constants for the 4 Curated Voice Profiles
// =============================================================================

export const CANONICAL_VOICE_PROFILES: Record<CuratedVoiceId, VoiceProfile> = {
  vaani: {
    id: 'vaani',
    nameDevanagari: 'वाणी',
    nameEnglish: 'Vaani',
    titleDevanagari: 'वाणी (शिक्षिका स्वर)',
    titleEnglish: 'Vaani (Female Teacher)',
    gender: 'female',
    role: 'Warm, soft, natural Indian female, teacher-like, patient, friendly for children',
    characterDescription:
      'Warm and patient Indian female voice with clear Hindi pronunciation, ideal for children learning new shlokas, word meanings, and step-by-step recitation.',
    bestSuitedFor:
      'Lessons, explanations, children’s learning, repeat-after-me activities, grammatical breakdown',
    recommendedMode: 'learning',
    supportedModes: ['learning', 'repeat', 'story', 'recitation'],
    acoustics: {
      pitchMultiplier: 1.15,
      rateMultiplier: 0.92,
      volumeMultiplier: 1.0,
      sampleRateHz: 22050,
    },
    providerConfig: {
      provider: 'google_gemini',
      geminiVoice: 'Kore',
      neuralVoiceId: 'hi-IN-Neural2-A',
      browserVoiceFallbackMatch: ['kalpana', 'vani', 'veena', 'swara', 'female', 'hi-in'],
    },
    sample: {
      phraseDevanagari:
        'जय श्री कृष्ण प्यारे बच्चों! आज की कक्षा में हम सरल शब्दों में पाठ समझेंगे। शुद्ध उच्चारण के साथ दोहराएँ।',
      phraseEnglishTransliteration:
        'Jai Shri Krishna pyaare bachhon! Aaj ki kaksha mein hum saral shabdon mein paath samjhenge.',
      durationSeconds: 7,
    },
    isCurated: true,
    isActive: true,
    isDefault: true,
    sortOrder: 1,
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
  },

  meera: {
    id: 'meera',
    nameDevanagari: 'मीरा',
    nameEnglish: 'Meera',
    titleDevanagari: 'मीरा (कथा शैली)',
    titleEnglish: 'Meera (Female Storyteller)',
    gender: 'female',
    role: 'Calm, gentle, devotional, expressive, Indian storyteller',
    characterDescription:
      'Gentle, maternal, and emotionally resonant Indian female voice. Conveys the sweetness of Krishna Bal-leela, Mahaprabhuji varta, and bhakti narrative with natural warmth.',
    bestSuitedFor:
      'Devotional stories, Krishna Bal-leela, Mahaprabhuji varta, character and value tales, bedtime katha',
    recommendedMode: 'story',
    supportedModes: ['story', 'learning', 'recitation'],
    acoustics: {
      pitchMultiplier: 1.05,
      rateMultiplier: 0.88,
      volumeMultiplier: 1.0,
      sampleRateHz: 22050,
    },
    providerConfig: {
      provider: 'google_gemini',
      geminiVoice: 'Aoede',
      neuralVoiceId: 'hi-IN-Neural2-C',
      browserVoiceFallbackMatch: ['meera', 'swara', 'lekha', 'female', 'hi-in'],
    },
    sample: {
      phraseDevanagari:
        'जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की एक परम पावन व सुंदर बाल लीला कथा सुनते हैं।',
      phraseEnglishTransliteration:
        'Jai Shri Krishna pyaare bachhon! Aao aaj hum sab milkar Shrinathji ki ek sundar baal leela katha sunte hain.',
      durationSeconds: 8,
    },
    isCurated: true,
    isActive: true,
    isDefault: false,
    sortOrder: 2,
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
  },

  madhav: {
    id: 'madhav',
    nameDevanagari: 'माधव',
    nameEnglish: 'Madhav',
    titleDevanagari: 'माधव (शिक्षक स्वर)',
    titleEnglish: 'Madhav (Male Educator)',
    gender: 'male',
    role: 'Natural Indian male, warm, clear, patient, teacher-like, medium depth',
    characterDescription:
      'Articulate, clear, and steady Indian male voice with natural clarity. Balances disciplined instruction with encouraging warmth.',
    bestSuitedFor:
      'Lessons, explanations, educational curriculum, general narration, discipline and history',
    recommendedMode: 'learning',
    supportedModes: ['learning', 'recitation', 'repeat', 'story'],
    acoustics: {
      pitchMultiplier: 0.82,
      rateMultiplier: 0.90,
      volumeMultiplier: 1.0,
      sampleRateHz: 22050,
    },
    providerConfig: {
      provider: 'google_gemini',
      geminiVoice: 'Fenrir',
      neuralVoiceId: 'hi-IN-Neural2-B',
      browserVoiceFallbackMatch: ['madhav', 'madhur', 'hemant', 'male', 'hi-in'],
    },
    sample: {
      phraseDevanagari:
        'जय श्री कृष्ण! आज के इस पाठ में हम शब्दार्थ, भावार्थ और पुष्टिमार्गीय सिद्धांतों का सरल अध्ययन करेंगे।',
      phraseEnglishTransliteration:
        'Jai Shri Krishna! Aaj ke is paath mein hum shabdaarth, bhaavaarth aur pushtimargiya siddhanto ka adhyayan karenge.',
      durationSeconds: 7,
    },
    isCurated: true,
    isActive: true,
    isDefault: false,
    sortOrder: 3,
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
  },

  keshav: {
    id: 'keshav',
    nameDevanagari: 'केशव',
    nameEnglish: 'Keshav',
    titleDevanagari: 'केशव (स्तोत्र वाचक)',
    titleEnglish: 'Keshav (Male Devotional Reciter)',
    gender: 'male',
    role: 'Calm, slightly deeper Indian male voice, devotional, peaceful, respectful',
    characterDescription:
      'Traditional, resonant, and solemn Indian male baritone. Recites Sanskrit stotras, Yamunashtakam, and Mangalacharan with sacred serenity and strict metrical rhythm.',
    bestSuitedFor:
      'Shlokas, stotras, Mangalacharan, Yamunashtakam, Nitya Niyam, solemn devotional recitation',
    recommendedMode: 'recitation',
    supportedModes: ['recitation', 'repeat', 'learning'],
    acoustics: {
      pitchMultiplier: 0.68,
      rateMultiplier: 0.82,
      volumeMultiplier: 1.0,
      sampleRateHz: 22050,
    },
    providerConfig: {
      provider: 'google_gemini',
      geminiVoice: 'Charon',
      neuralVoiceId: 'hi-IN-Neural2-D',
      browserVoiceFallbackMatch: ['keshav', 'acharya', 'vallabh', 'male', 'hi-in'],
    },
    sample: {
      phraseDevanagari:
        'श्री वल्लभाधीश की जय। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा मुरारिपदपङ्कजस्फुरदमन्दरेणुत्कषाम्।',
      phraseEnglishTransliteration:
        'Shri Vallabhadhisha ki Jai. Namami Yamunam-aham sakala-siddhi-hetum muda Murari-pada-pankaja...',
      durationSeconds: 9,
    },
    isCurated: true,
    isActive: true,
    isDefault: false,
    sortOrder: 4,
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
  },
};
