// =============================================================================
// Balbodhini Pathshala - Database Schema Definitions & Runtime Models
// =============================================================================

import {
  CuratedVoiceId,
  ReadingMode,
  AudioContentType,
  AudioStatus,
  AudioJobStatus,
  PronunciationRuleCategory,
  PronunciationMatchType,
  VoiceProfile,
  PronunciationRule,
  AudioAsset,
  AudioJob,
  CANONICAL_VOICE_PROFILES,
} from '../types/audioDatabase';

// -----------------------------------------------------------------------------
// Database Table & Collection Names
// -----------------------------------------------------------------------------
export const DB_TABLES = {
  VOICE_PROFILES: 'voice_profiles',
  PRONUNCIATION_RULES: 'pronunciation_rules',
  AUDIO_ASSETS: 'audio_assets',
  AUDIO_JOBS: 'audio_jobs',
} as const;

export type DbTableName = (typeof DB_TABLES)[keyof typeof DB_TABLES];

// -----------------------------------------------------------------------------
// Field Metadata Descriptors for Schema Reflection & Introspection
// -----------------------------------------------------------------------------

export interface ColumnDescriptor {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'json' | 'date';
  isPrimaryKey?: boolean;
  isNullable?: boolean;
  defaultValue?: unknown;
  foreignKey?: { table: string; column: string };
  allowedValues?: readonly string[];
  description: string;
}

export const VOICE_PROFILE_SCHEMA: Record<keyof VoiceProfile | string, ColumnDescriptor> = {
  id: {
    name: 'id',
    type: 'string',
    isPrimaryKey: true,
    allowedValues: ['vaani', 'meera', 'madhav', 'keshav'],
    description: 'Canonical voice profile identifier',
  },
  nameDevanagari: { name: 'name_devanagari', type: 'string', description: 'Devanagari name (वाणी, मीरा, माधव, केशव)' },
  nameEnglish: { name: 'name_english', type: 'string', description: 'English name (Vaani, Meera, Madhav, Keshav)' },
  titleDevanagari: { name: 'title_devanagari', type: 'string', description: 'Formal Devanagari title' },
  titleEnglish: { name: 'title_english', type: 'string', description: 'Formal English title' },
  gender: { name: 'gender', type: 'string', allowedValues: ['female', 'male'], description: 'Biological gender acoustic model' },
  role: { name: 'role', type: 'string', description: 'Educator or storyteller role' },
  characterDescription: { name: 'character_description', type: 'string', description: 'Timbre and tone narrative' },
  bestSuitedFor: { name: 'best_suited_for', type: 'string', description: 'Recommended curriculum categories' },
  recommendedMode: {
    name: 'recommended_mode',
    type: 'string',
    allowedValues: ['learning', 'story', 'recitation', 'repeat'],
    description: 'Primary reading mode',
  },
  supportedModes: { name: 'supported_modes', type: 'json', description: 'Array of supported reading modes' },
  acoustics: { name: 'acoustics', type: 'json', description: 'Pitch, rate, volume, and sample rate multipliers' },
  providerConfig: { name: 'provider_config', type: 'json', description: 'Gemini, Neural2, and browser speech mappings' },
  sample: { name: 'sample', type: 'json', description: 'Devanagari preview text and benchmark audio' },
  isCurated: { name: 'is_curated', type: 'boolean', defaultValue: true, description: 'Core curated voice flag' },
  isActive: { name: 'is_active', type: 'boolean', defaultValue: true, description: 'Available for selection' },
  isDefault: { name: 'is_default', type: 'boolean', defaultValue: false, description: 'Default voice profile' },
  sortOrder: { name: 'sort_order', type: 'number', defaultValue: 0, description: 'UI ordering priority' },
  createdAt: { name: 'created_at', type: 'date', description: 'Record creation timestamp' },
  updatedAt: { name: 'updated_at', type: 'date', description: 'Record update timestamp' },
};

export const PRONUNCIATION_RULE_SCHEMA: Record<keyof PronunciationRule | string, ColumnDescriptor> = {
  id: { name: 'id', type: 'string', isPrimaryKey: true, description: 'Unique rule identifier' },
  word: { name: 'word', type: 'string', description: 'Devanagari word or phrase to match' },
  writtenForm: { name: 'written_form', type: 'string', isNullable: true, description: 'Variant written spelling' },
  phoneticReplacement: {
    name: 'phonetic_replacement',
    type: 'string',
    description: 'Syllable-spaced or phonetically adjusted spoken form',
  },
  ipa: { name: 'ipa', type: 'string', isNullable: true, description: 'International Phonetic Alphabet representation' },
  category: {
    name: 'category',
    type: 'string',
    allowedValues: ['pushtimarg_names', 'shloka_stotra', 'braj_bhasha', 'leela_places', 'seva_terminology', 'general'],
    description: 'Rule domain category',
  },
  applicableVoiceIds: { name: 'applicable_voice_ids', type: 'json', isNullable: true, description: 'Specific voice filters' },
  applicableReadingModes: { name: 'applicable_reading_modes', type: 'json', isNullable: true, description: 'Reading mode filters' },
  matchType: {
    name: 'match_type',
    type: 'string',
    allowedValues: ['exact', 'word_boundary', 'regex', 'contains'],
    defaultValue: 'exact',
    description: 'Matching strategy',
  },
  caseSensitive: { name: 'case_sensitive', type: 'boolean', defaultValue: false, description: 'Case sensitivity' },
  priority: { name: 'priority', type: 'number', defaultValue: 100, description: 'Application precedence order' },
  notes: { name: 'notes', type: 'string', isNullable: true, description: 'Doctrinal and contextual notes' },
  referenceAudioUrl: { name: 'reference_audio_url', type: 'string', isNullable: true, description: 'Pronunciation guide recording' },
  isApproved: { name: 'is_approved', type: 'boolean', defaultValue: true, description: 'Editorial sign-off' },
  approvedBy: { name: 'approved_by', type: 'string', isNullable: true, description: 'Approver name' },
  approvedAt: { name: 'approved_at', type: 'date', isNullable: true, description: 'Approval timestamp' },
  createdAt: { name: 'created_at', type: 'date', description: 'Creation date' },
  updatedAt: { name: 'updated_at', type: 'date', description: 'Update date' },
  lastUpdated: { name: 'last_updated', type: 'string', description: 'Human readable date' },
};

export const AUDIO_ASSET_SCHEMA: Record<keyof AudioAsset | string, ColumnDescriptor> = {
  id: { name: 'id', type: 'string', isPrimaryKey: true, description: 'Unique audio deliverable ID' },
  contentId: { name: 'content_id', type: 'string', description: 'Referenced lesson or story ID' },
  contentType: {
    name: 'content_type',
    type: 'string',
    allowedValues: ['lesson', 'story', 'daily_shlok', 'panchang', 'kirtan', 'custom'],
    description: 'Content category',
  },
  title: { name: 'title', type: 'string', description: 'Descriptive title' },
  voiceId: {
    name: 'voice_id',
    type: 'string',
    allowedValues: ['vaani', 'meera', 'madhav', 'keshav'],
    foreignKey: { table: 'voice_profiles', column: 'id' },
    description: 'Voice persona used',
  },
  readingMode: {
    name: 'reading_mode',
    type: 'string',
    allowedValues: ['learning', 'story', 'recitation', 'repeat'],
    description: 'Style applied',
  },
  audioUrl: { name: 'audio_url', type: 'string', description: 'Playable stream or data URL' },
  storagePath: { name: 'storage_path', type: 'string', isNullable: true, description: 'Cloud storage bucket path' },
  format: { name: 'format', type: 'string', allowedValues: ['wav', 'mp3', 'ogg', 'aac'], description: 'Audio codec/container' },
  durationSeconds: { name: 'duration_seconds', type: 'number', description: 'Audio playback length in seconds' },
  fileSizeBytes: { name: 'file_size_bytes', type: 'number', isNullable: true, description: 'Payload size' },
  version: { name: 'version', type: 'number', defaultValue: 1, description: 'Incremental version' },
  status: {
    name: 'status',
    type: 'string',
    allowedValues: ['pending', 'generating', 'ready', 'approved', 'error', 'archived'],
    description: 'Review state',
  },
  textHash: { name: 'text_hash', type: 'string', isNullable: true, description: 'SHA-256 text fingerprint' },
  rawText: { name: 'raw_text', type: 'string', isNullable: true, description: 'Original unformatted script' },
  processedText: { name: 'processed_text', type: 'string', isNullable: true, description: 'Script with pronunciation rules' },
  pronunciationRulesApplied: { name: 'pronunciation_rules_applied', type: 'json', description: 'List of rule words applied' },
  speedMultiplier: { name: 'speed_multiplier', type: 'number', defaultValue: 1.0, description: 'Playback pace' },
  pitchMultiplier: { name: 'pitch_multiplier', type: 'number', defaultValue: 1.0, description: 'Acoustic pitch factor' },
  isVerified: { name: 'is_verified', type: 'boolean', defaultValue: false, description: 'Pushtimarg authenticity badge' },
  verifiedBy: { name: 'verified_by', type: 'string', isNullable: true, description: 'Scholar or Acharya reviewer' },
  verifiedAt: { name: 'verified_at', type: 'date', isNullable: true, description: 'Verification timestamp' },
  approvedBy: { name: 'approved_by', type: 'string', isNullable: true, description: 'Admin approver' },
  approvedAt: { name: 'approved_at', type: 'date', isNullable: true, description: 'Approval timestamp' },
  jobId: { name: 'job_id', type: 'string', isNullable: true, description: 'Originating synthesis job' },
  metadata: { name: 'metadata', type: 'json', description: 'Tags, raga, and composer metadata' },
  createdAt: { name: 'created_at', type: 'date', description: 'Creation date' },
  updatedAt: { name: 'updated_at', type: 'date', description: 'Last update date' },
};

export const AUDIO_JOB_SCHEMA: Record<keyof AudioJob | string, ColumnDescriptor> = {
  id: { name: 'id', type: 'string', isPrimaryKey: true, description: 'Queue task ID' },
  contentId: { name: 'content_id', type: 'string', description: 'Target lesson or story ID' },
  contentTitle: { name: 'content_title', type: 'string', description: 'Target display title' },
  contentType: {
    name: 'content_type',
    type: 'string',
    allowedValues: ['lesson', 'story', 'daily_shlok', 'panchang', 'kirtan', 'custom'],
    description: 'Content category',
  },
  voiceId: {
    name: 'voice_id',
    type: 'string',
    allowedValues: ['vaani', 'meera', 'madhav', 'keshav'],
    foreignKey: { table: 'voice_profiles', column: 'id' },
    description: 'Target voice persona',
  },
  readingMode: {
    name: 'reading_mode',
    type: 'string',
    allowedValues: ['learning', 'story', 'recitation', 'repeat'],
    description: 'Target reading mode',
  },
  inputRawText: { name: 'input_raw_text', type: 'string', description: 'Raw script input' },
  inputProcessedText: { name: 'input_processed_text', type: 'string', isNullable: true, description: 'Processed script' },
  speedMultiplier: { name: 'speed_multiplier', type: 'number', defaultValue: 1.0, description: 'Speed adjustment' },
  pitchMultiplier: { name: 'pitch_multiplier', type: 'number', defaultValue: 1.0, description: 'Pitch adjustment' },
  status: {
    name: 'status',
    type: 'string',
    allowedValues: ['pending', 'generating', 'ready', 'approved', 'error', 'cancelled'],
    description: 'Queue execution status',
  },
  progress: { name: 'progress', type: 'number', defaultValue: 0, description: 'Completion percentage' },
  priority: { name: 'priority', type: 'number', defaultValue: 5, description: 'Execution priority (1 to 10)' },
  attempts: { name: 'attempts', type: 'number', defaultValue: 0, description: 'Execution attempt count' },
  maxAttempts: { name: 'max_attempts', type: 'number', defaultValue: 3, description: 'Max retry limit' },
  error: { name: 'error', type: 'string', isNullable: true, description: 'Failure error message' },
  audioAssetId: {
    name: 'audio_asset_id',
    type: 'string',
    isNullable: true,
    foreignKey: { table: 'audio_assets', column: 'id' },
    description: 'Created asset reference',
  },
  durationSeconds: { name: 'duration_seconds', type: 'number', isNullable: true, description: 'Rendered track length' },
  audioUrl: { name: 'audio_url', type: 'string', isNullable: true, description: 'Generated audio data or stream' },
  pronunciationRulesMatched: { name: 'pronunciation_rules_matched', type: 'json', description: 'Matched dictionary words' },
  queuedAt: { name: 'queued_at', type: 'date', description: 'Queue enqueue timestamp' },
  startedAt: { name: 'started_at', type: 'date', isNullable: true, description: 'Processing start timestamp' },
  completedAt: { name: 'completed_at', type: 'date', isNullable: true, description: 'Completion timestamp' },
  createdBy: { name: 'created_by', type: 'string', isNullable: true, description: 'User or system author' },
  createdAt: { name: 'created_at', type: 'date', description: 'Creation timestamp' },
  updatedAt: { name: 'updated_at', type: 'date', description: 'Last update timestamp' },
};

// -----------------------------------------------------------------------------
// Runtime Schema Validation Functions
// -----------------------------------------------------------------------------

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateVoiceProfile(profile: Partial<VoiceProfile>): ValidationResult {
  const errors: string[] = [];
  const validVoiceIds: CuratedVoiceId[] = ['vaani', 'meera', 'madhav', 'keshav'];

  if (!profile.id || !validVoiceIds.includes(profile.id)) {
    errors.push(`Invalid voice profile id: must be one of ${validVoiceIds.join(', ')}`);
  }
  if (!profile.nameDevanagari?.trim()) errors.push('nameDevanagari is required');
  if (!profile.nameEnglish?.trim()) errors.push('nameEnglish is required');
  if (!profile.gender || !['female', 'male'].includes(profile.gender)) {
    errors.push("gender must be either 'female' or 'male'");
  }
  if (profile.acoustics) {
    if (profile.acoustics.pitchMultiplier <= 0.2 || profile.acoustics.pitchMultiplier > 2.5) {
      errors.push('pitchMultiplier must be between 0.2 and 2.5');
    }
    if (profile.acoustics.rateMultiplier <= 0.3 || profile.acoustics.rateMultiplier > 2.5) {
      errors.push('rateMultiplier must be between 0.3 and 2.5');
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validatePronunciationRule(rule: Partial<PronunciationRule>): ValidationResult {
  const errors: string[] = [];

  if (!rule.id?.trim()) errors.push('Rule id is required');
  if (!rule.word?.trim()) errors.push('word (Devanagari term) is required');
  if (!rule.phoneticReplacement?.trim()) errors.push('phoneticReplacement is required');

  const validCategories: PronunciationRuleCategory[] = [
    'pushtimarg_names',
    'shloka_stotra',
    'braj_bhasha',
    'leela_places',
    'seva_terminology',
    'general',
  ];
  if (rule.category && !validCategories.includes(rule.category)) {
    errors.push(`Invalid category: must be one of ${validCategories.join(', ')}`);
  }

  return { valid: errors.length === 0, errors };
}

export function validateAudioAsset(asset: Partial<AudioAsset>): ValidationResult {
  const errors: string[] = [];
  const validVoiceIds: CuratedVoiceId[] = ['vaani', 'meera', 'madhav', 'keshav'];
  const validModes: ReadingMode[] = ['learning', 'story', 'recitation', 'repeat'];
  const validStatuses: AudioStatus[] = ['pending', 'generating', 'ready', 'approved', 'error', 'archived'];

  if (!asset.id?.trim()) errors.push('Asset id is required');
  if (!asset.contentId?.trim()) errors.push('contentId is required');
  if (!asset.voiceId || !validVoiceIds.includes(asset.voiceId)) {
    errors.push(`Invalid voiceId: must be one of ${validVoiceIds.join(', ')}`);
  }
  if (!asset.readingMode || !validModes.includes(asset.readingMode)) {
    errors.push(`Invalid readingMode: must be one of ${validModes.join(', ')}`);
  }
  if (!asset.audioUrl?.trim()) errors.push('audioUrl is required');
  if (asset.durationSeconds === undefined || asset.durationSeconds < 0) {
    errors.push('durationSeconds must be non-negative');
  }
  if (asset.status && !validStatuses.includes(asset.status)) {
    errors.push(`Invalid status: must be one of ${validStatuses.join(', ')}`);
  }

  return { valid: errors.length === 0, errors };
}

export function validateAudioJob(job: Partial<AudioJob>): ValidationResult {
  const errors: string[] = [];
  const validVoiceIds: CuratedVoiceId[] = ['vaani', 'meera', 'madhav', 'keshav'];
  const validModes: ReadingMode[] = ['learning', 'story', 'recitation', 'repeat'];
  const validStatuses: AudioJobStatus[] = ['pending', 'generating', 'ready', 'approved', 'error', 'cancelled'];

  if (!job.id?.trim()) errors.push('Job id is required');
  if (!job.contentId?.trim()) errors.push('contentId is required');
  if (!job.voiceId || !validVoiceIds.includes(job.voiceId)) {
    errors.push(`Invalid voiceId: must be one of ${validVoiceIds.join(', ')}`);
  }
  if (!job.readingMode || !validModes.includes(job.readingMode)) {
    errors.push(`Invalid readingMode: must be one of ${validModes.join(', ')}`);
  }
  if (!job.inputRawText?.trim()) errors.push('inputRawText is required');
  if (job.status && !validStatuses.includes(job.status)) {
    errors.push(`Invalid status: must be one of ${validStatuses.join(', ')}`);
  }
  if (job.progress !== undefined && (job.progress < 0 || job.progress > 100)) {
    errors.push('progress must be an integer between 0 and 100');
  }

  return { valid: errors.length === 0, errors };
}

// -----------------------------------------------------------------------------
// Seed Database Fixtures
// -----------------------------------------------------------------------------

export const INITIAL_VOICE_PROFILES: VoiceProfile[] = Object.values(CANONICAL_VOICE_PROFILES);

export const INITIAL_PRONUNCIATION_RULES: PronunciationRule[] = [
  {
    id: 'rule-shrinathji',
    word: 'श्रीनाथजी',
    writtenForm: 'श्रीनाथजी',
    phoneticReplacement: 'श्री नाथ जी',
    ipa: '/ʃriː nɑːtʰ dʒiː/',
    category: 'pushtimarg_names',
    priority: 200,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'पुष्टिमार्ग के प्रधान इष्टदेव (देवदमन श्रीनाथजी)',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-shrithakurji',
    word: 'श्रीठाकुरजी',
    writtenForm: 'श्रीठाकुरजी',
    phoneticReplacement: 'श्री ठाकुर जी',
    ipa: '/ʃriː tʰɑːkʊr dʒiː/',
    category: 'pushtimarg_names',
    priority: 190,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'सेवा स्वरूप बालकृष्ण लाल',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-mahaprabhuji',
    word: 'श्रीमन्महाप्रभुजी',
    writtenForm: 'श्रीमन्महाप्रभुजी',
    phoneticReplacement: 'श्रीमन महाप्रभु जी',
    ipa: '/ʃriː mən məhɑːprəbʱuː dʒiː/',
    category: 'pushtimarg_names',
    priority: 195,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'आद्य जगद्गुरु श्रीवल्लभाचार्य महाप्रभुजी',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-vallabhacharya',
    word: 'श्रीवल्लभाचार्यजी',
    writtenForm: 'श्रीवल्लभाचार्यजी',
    phoneticReplacement: 'श्री वल्लभाचार्य जी',
    ipa: '/ʃriː ʋəlləbʱɑːtʃɑːrjə dʒiː/',
    category: 'pushtimarg_names',
    priority: 185,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'पुष्टिमार्ग प्रवर्तक',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-gusaainji',
    word: 'श्रीगुसाईंजी',
    writtenForm: 'श्रीगुसाईंजी',
    phoneticReplacement: 'श्री गुसाईं जी',
    ipa: '/ʃriː ɡʊsɑːiː dʒiː/',
    category: 'pushtimarg_names',
    priority: 180,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'श्रीविट्ठलनाथजी प्रभुचरण',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-yamunaji',
    word: 'श्रीयमुनाजी',
    writtenForm: 'श्रीयमुनाजी',
    phoneticReplacement: 'श्री यमुना जी',
    ipa: '/ʃriː jəmʊnɑː dʒiː/',
    category: 'pushtimarg_names',
    priority: 180,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'पुष्टिमार्ग की चतुर्थ पटरानी एवं कृपामयी स्वामिनी',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-girirajji',
    word: 'श्रीगिरिराजजी',
    writtenForm: 'श्रीगिरिराजजी',
    phoneticReplacement: 'श्री गिरिराज जी',
    ipa: '/ʃriː ɡɪrɪrɑːdʒ dʒiː/',
    category: 'pushtimarg_names',
    priority: 175,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'श्री गोवर्धन पर्वत',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-yamunashtakam',
    word: 'यमुनाष्टकम्',
    writtenForm: 'यमुनाष्टकम्',
    phoneticReplacement: 'यमुना अष्टकम्',
    ipa: '/jəmʊnɑː ɑːʃtəkəm/',
    category: 'shloka_stotra',
    priority: 160,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'श्री महाप्रभुजी विरचित अष्टपदी स्तोत्र',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-madhurashtakam',
    word: 'मधुराष्टकम्',
    writtenForm: 'मधुराष्टकम्',
    phoneticReplacement: 'मधुर अष्टकम्',
    ipa: '/mədʱʊr ɑːʃtəkəm/',
    category: 'shloka_stotra',
    priority: 160,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'अधरं मधुरं वदनं मधुरम्',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
  {
    id: 'rule-mangalacharanam',
    word: 'मंगलाचरणम्',
    writtenForm: 'मंगलाचरणम्',
    phoneticReplacement: 'मङ्गलाचरणम्',
    ipa: '/məŋɡəlɑːtʃərəɳəm/',
    category: 'shloka_stotra',
    priority: 160,
    matchType: 'exact',
    caseSensitive: false,
    notes: 'शुद्ध अनुस्वार व पञ्चमाक्षर उच्चारण',
    isApproved: true,
    approvedBy: 'Acharya Parishad',
    approvedAt: '2026-09-01T00:00:00.000Z',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-04T12:00:00.000Z',
    lastUpdated: '2026-09-01',
  },
];
