// =============================================================================
// Balbodhini Pathshala - Audio Database Module Export
// =============================================================================

export * from './schema';

import {
  CuratedVoiceId,
  ReadingMode,
  VoiceProfile,
  PronunciationRule,
  AudioAsset,
  AudioJob,
} from '../types/audioDatabase';

import {
  INITIAL_VOICE_PROFILES,
  INITIAL_PRONUNCIATION_RULES,
  validateVoiceProfile,
  validatePronunciationRule,
  validateAudioAsset,
  validateAudioJob,
} from './schema';

/**
 * In-memory / cache data repository conforming to the database schemas.
 * Powers the server session and client state synchronizations.
 */
export class AudioDatabaseRepository {
  private voiceProfiles: Map<CuratedVoiceId, VoiceProfile> = new Map();
  private pronunciationRules: Map<string, PronunciationRule> = new Map();
  private audioAssets: Map<string, AudioAsset> = new Map();
  private audioJobs: Map<string, AudioJob> = new Map();

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // Seed the 4 curated Indian voice profiles
    for (const vp of INITIAL_VOICE_PROFILES) {
      this.voiceProfiles.set(vp.id, { ...vp });
    }

    // Seed core Pushtimarg pronunciation rules
    for (const rule of INITIAL_PRONUNCIATION_RULES) {
      this.pronunciationRules.set(rule.id, { ...rule });
    }
  }

  // --- Voice Profiles ---
  public getVoiceProfiles(): VoiceProfile[] {
    return Array.from(this.voiceProfiles.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  public getVoiceProfile(id: CuratedVoiceId): VoiceProfile | undefined {
    return this.voiceProfiles.get(id);
  }

  public saveVoiceProfile(profile: VoiceProfile): { success: boolean; errors?: string[] } {
    const validation = validateVoiceProfile(profile);
    if (!validation.valid) return { success: false, errors: validation.errors };

    this.voiceProfiles.set(profile.id, { ...profile, updatedAt: new Date().toISOString() });
    return { success: true };
  }

  // --- Pronunciation Rules ---
  public getPronunciationRules(): PronunciationRule[] {
    return Array.from(this.pronunciationRules.values()).sort((a, b) => b.priority - a.priority);
  }

  public getApprovedPronunciationRules(): PronunciationRule[] {
    return this.getPronunciationRules().filter((r) => r.isApproved);
  }

  public savePronunciationRule(rule: PronunciationRule): { success: boolean; errors?: string[] } {
    const validation = validatePronunciationRule(rule);
    if (!validation.valid) return { success: false, errors: validation.errors };

    this.pronunciationRules.set(rule.id, { ...rule, updatedAt: new Date().toISOString() });
    return { success: true };
  }

  public deletePronunciationRule(id: string): boolean {
    return this.pronunciationRules.delete(id);
  }

  // --- Audio Assets ---
  public getAudioAssets(): AudioAsset[] {
    return Array.from(this.audioAssets.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getAudioAsset(id: string): AudioAsset | undefined {
    return this.audioAssets.get(id);
  }

  public findAsset(contentId: string, voiceId: CuratedVoiceId, readingMode: ReadingMode): AudioAsset | undefined {
    return Array.from(this.audioAssets.values()).find(
      (a) => a.contentId === contentId && a.voiceId === voiceId && a.readingMode === readingMode && a.status !== 'error'
    );
  }

  public saveAudioAsset(asset: AudioAsset): { success: boolean; errors?: string[] } {
    const validation = validateAudioAsset(asset);
    if (!validation.valid) return { success: false, errors: validation.errors };

    this.audioAssets.set(asset.id, { ...asset, updatedAt: new Date().toISOString() });
    return { success: true };
  }

  // --- Audio Jobs ---
  public getAudioJobs(): AudioJob[] {
    return Array.from(this.audioJobs.values()).sort(
      (a, b) => new Date(b.queuedAt).getTime() - new Date(a.queuedAt).getTime()
    );
  }

  public getAudioJob(id: string): AudioJob | undefined {
    return this.audioJobs.get(id);
  }

  public saveAudioJob(job: AudioJob): { success: boolean; errors?: string[] } {
    const validation = validateAudioJob(job);
    if (!validation.valid) return { success: false, errors: validation.errors };

    this.audioJobs.set(job.id, { ...job, updatedAt: new Date().toISOString() });
    return { success: true };
  }
}

export const audioDb = new AudioDatabaseRepository();
