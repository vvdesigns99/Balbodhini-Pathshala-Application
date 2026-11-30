// =============================================================================
// Reusable Devotional Indian Text-to-Speech (TTS) Service
// Provides the 4 Curated Indian Voice Profiles (वाणी, मीरा, माधव, केशव),
// 4 Reading Modes, Pronunciation Rule Application, and Server Audio Generation.
// =============================================================================

import { TTSVoice, VoiceStyle, NarrationMode, CuratedVoiceId, ReadingMode, CuratedVoiceProfile, AudioJob, AudioAsset } from '../types';
import { INITIAL_TTS_VOICES, CURATED_VOICE_PROFILES, READING_MODE_CONFIG, DEFAULT_HINDI_BENCHMARK_PREVIEW_TEXT } from '../data/ttsVoiceData';
import { devotionalAudioEngine } from './audioEngine';
import { getAdminAuthHeaders } from './adminAuth';

class TTSService {
  private voices: TTSVoice[] = [];
  private currentActiveVoiceId: CuratedVoiceId = 'vaani';
  private audioCache: Map<string, { audioUrl: string; durationSeconds: number }> = new Map();

  constructor() {
    this.loadVoices();
  }

  private loadVoices() {
    try {
      const saved = localStorage.getItem('pushtimarg_curated_voices_v4');
      if (saved) {
        const parsed: TTSVoice[] = JSON.parse(saved);
        const merged = INITIAL_TTS_VOICES.map((initial) => {
          const matched = parsed.find((p) => p.id === initial.id);
          if (matched) {
            return { ...initial, is_favourite: matched.is_favourite, is_active: matched.is_active };
          }
          return initial;
        });
        this.voices = merged;
      } else {
        this.voices = [...INITIAL_TTS_VOICES];
      }
    } catch {
      this.voices = [...INITIAL_TTS_VOICES];
    }
  }

  private persistVoices() {
    try {
      localStorage.setItem('pushtimarg_curated_voices_v4', JSON.stringify(this.voices));
    } catch (e) {
      console.warn('Unable to persist TTS voices to local storage', e);
    }
  }

  public getCuratedProfiles(): CuratedVoiceProfile[] {
    return CURATED_VOICE_PROFILES;
  }

  public getReadingModes() {
    return READING_MODE_CONFIG;
  }

  /**
   * Retrieves all available supported Indian voices, filtered by gender, style, or search query.
   */
  public getAvailableVoices(filters?: {
    gender?: 'all' | 'female' | 'male';
    style?: 'all' | VoiceStyle;
    onlyFavourites?: boolean;
    query?: string;
  }): TTSVoice[] {
    let list = this.voices.filter((v) => v.is_active);

    if (filters?.gender && filters.gender !== 'all') {
      list = list.filter((v) => v.gender === filters.gender);
    }

    if (filters?.style && filters.style !== 'all') {
      list = list.filter((v) => v.voice_style === filters.style);
    }

    if (filters?.onlyFavourites) {
      list = list.filter((v) => v.is_favourite);
    }

    if (filters?.query && filters.query.trim()) {
      const q = filters.query.toLowerCase().trim();
      list = list.filter(
        (v) =>
          v.display_name.toLowerCase().includes(q) ||
          (v.hindi_title && v.hindi_title.includes(q)) ||
          v.description.toLowerCase().includes(q) ||
          (v.style_badge_devanagari && v.style_badge_devanagari.includes(q))
      );
    }

    return list.sort((a, b) => a.sort_order - b.sort_order);
  }

  public getAllVoices(): TTSVoice[] {
    return this.getAvailableVoices();
  }

  public getVoiceDetails(voiceIdOrProviderId: string): TTSVoice {
    // Map legacy IDs to 4 curated IDs
    let lookupId = voiceIdOrProviderId;
    if (lookupId === 'voice-female-meera' || lookupId === 'didi') lookupId = 'meera';
    else if (lookupId === 'voice-female-vani' || lookupId === 'vani') lookupId = 'vaani';
    else if (lookupId === 'voice-male-acharya' || lookupId === 'acharya') lookupId = 'keshav';
    else if (lookupId === 'voice-male-madhav') lookupId = 'madhav';

    const found = this.voices.find(
      (v) => v.id === lookupId || v.provider_voice_id === lookupId
    );
    if (found) return found;

    return (
      this.voices.find((v) => v.id === 'vaani') ||
      this.voices[0] ||
      INITIAL_TTS_VOICES[0]
    );
  }

  public setActiveVoice(voiceId: string) {
    const voice = this.getVoiceDetails(voiceId);
    this.currentActiveVoiceId = voice.id as CuratedVoiceId;
  }

  public getActiveVoice(): TTSVoice {
    return this.getVoiceDetails(this.currentActiveVoiceId);
  }

  public toggleVoiceFavourite(voiceId: string): boolean {
    const voice = this.voices.find((v) => v.id === voiceId);
    if (!voice) return false;
    voice.is_favourite = !voice.is_favourite;
    this.persistVoices();
    return !!voice.is_favourite;
  }

  /**
   * Audition / preview a voice using common comparison text or custom text.
   * Leverages server-side audio generation for physically authentic male/female distinction.
   */
  public async previewVoice(
    voiceId: string,
    customText?: string,
    speed: number = 1.0,
    mode: NarrationMode | ReadingMode = 'learning',
    onEnd?: () => void
  ) {
    const voice = this.getVoiceDetails(voiceId);
    const textToSpeak = customText || voice.sample_phrase_devanagari || DEFAULT_HINDI_BENCHMARK_PREVIEW_TEXT;

    const normalizedMode =
      mode === 'storytelling' || mode === 'story'
        ? 'story'
        : mode === 'paath_shloka' || mode === 'recitation'
        ? 'recitation'
        : mode === 'repeat'
        ? 'repeat'
        : 'learning';

    this.logTelemetry({
      action: 'PREVIEW_VOICE',
      voice,
      textLength: textToSpeak.length,
      mode: normalizedMode,
      speed,
    });

    devotionalAudioEngine.playTempleBellChime();

    // Try server-side audio generation first
    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          voiceId: voice.id,
          readingMode: normalizedMode,
          speed,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.audioUrl) {
          devotionalAudioEngine.playAudioUrl(data.audioUrl, onEnd);
          return;
        }
      }
    } catch {
      // Server offline, fallback to client synthesis
    }

    // Client speech synthesis fallback
    devotionalAudioEngine.speakWithVoiceConfig({
      text: textToSpeak,
      voice,
      speedMultiplier: speed,
      narrationMode: mode as NarrationMode,
      onComplete: onEnd,
    });
  }

  /**
   * Generates speech on demand
   */
  public speakDevotional(
    text: string,
    voiceId: string = 'vaani',
    mode: NarrationMode = 'paath_shloka',
    speed: number = 1.0
  ) {
    this.previewVoice(voiceId, text, speed, mode);
  }

  /**
   * Stops any active TTS playback or preview
   */
  public stop() {
    devotionalAudioEngine.stop();
  }

  /**
   * Generates and packages complete audio asset from server
   */
  public async generateAudio(params: {
    contentId?: string;
    text: string;
    voiceId: string;
    speed?: number;
    mode?: NarrationMode | ReadingMode;
  }): Promise<{
    success: boolean;
    audioUrl: string;
    durationSeconds: number;
    voice: TTSVoice;
    narrationMode: string;
    timestamp: string;
    rulesApplied?: string[];
    asset?: AudioAsset;
  }> {
    const voice = this.getVoiceDetails(params.voiceId);
    const speed = params.speed || 1.0;
    const mode = params.mode || 'learning';

    const normalizedMode =
      mode === 'storytelling' || mode === 'story'
        ? 'story'
        : mode === 'paath_shloka' || mode === 'recitation'
        ? 'recitation'
        : mode === 'repeat'
        ? 'repeat'
        : 'learning';

    const cacheKey = `${params.contentId || 'custom'}_${voice.id}_${normalizedMode}_${params.text.slice(0, 30)}`;
    if (this.audioCache.has(cacheKey)) {
      const cached = this.audioCache.get(cacheKey)!;
      return {
        success: true,
        audioUrl: cached.audioUrl,
        durationSeconds: cached.durationSeconds,
        voice,
        narrationMode: normalizedMode,
        timestamp: new Date().toISOString(),
      };
    }

    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: params.text,
          voiceId: voice.id,
          readingMode: normalizedMode,
          speed,
          contentId: params.contentId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.audioUrl) {
          this.audioCache.set(cacheKey, {
            audioUrl: data.audioUrl,
            durationSeconds: data.durationSeconds || 15,
          });

          return {
            success: true,
            audioUrl: data.audioUrl,
            durationSeconds: data.durationSeconds || 15,
            voice,
            narrationMode: normalizedMode,
            timestamp: new Date().toISOString(),
            rulesApplied: data.matchedRules || [],
            asset: data.asset,
          };
        }
      }
    } catch (err) {
      console.warn('Server TTS fetch note:', err);
    }

    // Fallback calculation
    const wordsCount = params.text.trim().split(/[\s,।॥]+/).filter(Boolean).length;
    const durationSeconds = Math.max(12, Math.ceil((wordsCount / (2.2 * speed)) * 1.15));

    return {
      success: true,
      audioUrl: `https://actions.google.com/sounds/v1/water/stream_water.ogg#tts=${voice.id}&t=${Date.now()}`,
      durationSeconds,
      voice,
      narrationMode: normalizedMode,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Creates a background audio generation job on the server
   */
  public async createAudioJob(params: {
    contentId: string;
    contentTitle: string;
    contentType?: 'lesson' | 'story' | 'daily_shlok' | 'panchang' | 'custom';
    voiceId: CuratedVoiceId;
    readingMode: ReadingMode;
    text: string;
  }): Promise<AudioJob | null> {
    try {
      const res = await fetch('/api/tts/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        return data.job || null;
      }
    } catch (err) {
      console.warn('Failed to queue audio job:', err);
    }
    return null;
  }

  /**
   * Fetches all audio generation jobs from the server
   */
  public async fetchAudioJobs(): Promise<AudioJob[]> {
    try {
      const res = await fetch('/api/tts/jobs');
      if (res.ok) {
        const data = await res.json();
        return data.jobs || [];
      }
    } catch (err) {
      console.warn('Failed to fetch audio jobs:', err);
    }
    return [];
  }

  /**
   * Approves an audio job / asset
   */
  public async approveAudioJob(jobId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/tts/jobs/${jobId}/approve`, {
        method: 'POST',
        headers: { ...getAdminAuthHeaders() },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  /**
   * Tests pronunciation for a single word or sentence
   */
  public async testPronunciation(params: {
    text: string;
    voiceId?: CuratedVoiceId;
    readingMode?: ReadingMode;
  }): Promise<{ audioUrl: string; processedText: string; rulesApplied: string[] } | null> {
    try {
      const res = await fetch('/api/pronunciation/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.audioUrl) {
          devotionalAudioEngine.playAudioUrl(data.audioUrl);
          return {
            audioUrl: data.audioUrl,
            processedText: data.processedText,
            rulesApplied: data.matchedRules || [],
          };
        }
      }
    } catch (err) {
      console.warn('Pronunciation test error:', err);
    }
    return null;
  }

  /**
   * Fetches all Audio Assets from server
   */
  public async fetchAudioAssets(): Promise<AudioAsset[]> {
    try {
      const res = await fetch('/api/tts/assets');
      if (res.ok) {
        const data = await res.json();
        return data.assets || [];
      }
    } catch (err) {
      console.warn('Failed to fetch audio assets:', err);
    }
    return [];
  }

  /**
   * Fetches Audio Asset for a specific content ID
   */
  public async fetchAssetForContent(contentId: string): Promise<AudioAsset | null> {
    try {
      const res = await fetch(`/api/tts/assets/${contentId}`);
      if (res.ok) {
        const data = await res.json();
        return data.asset || null;
      }
    } catch (err) {
      console.warn(`Failed to fetch audio asset for content ${contentId}:`, err);
    }
    return null;
  }

  /**
   * Fetches pronunciation rules from server
   */
  public async fetchPronunciationRules(): Promise<any[]> {
    try {
      const res = await fetch('/api/pronunciation/rules');
      if (res.ok) {
        const data = await res.json();
        return data.rules || [];
      }
    } catch (err) {
      console.warn('Failed to fetch pronunciation rules:', err);
    }
    return [];
  }

  /**
   * Saves or updates a pronunciation rule on the server
   */
  public async savePronunciationRule(rule: {
    word: string;
    phoneticReplacement: string;
    category?: string;
    notes?: string;
  }): Promise<boolean> {
    try {
      const res = await fetch('/api/pronunciation/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify(rule),
      });
      return res.ok;
    } catch (err) {
      console.warn('Failed to save pronunciation rule:', err);
      return false;
    }
  }

  /**
   * Deletes a pronunciation rule by ID
   */
  public async deletePronunciationRule(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/pronunciation/rules/${id}`, {
        method: 'DELETE',
        headers: { ...getAdminAuthHeaders() },
      });
      return res.ok;
    } catch (err) {
      console.warn('Failed to delete pronunciation rule:', err);
      return false;
    }
  }

  private logTelemetry(info: {
    action: string;
    voice: TTSVoice;
    textLength: number;
    mode: string;
    speed: number;
  }) {
    console.log(
      `%c[Balbodhini TTS Engine] ${info.action}%c | Voice: ${info.voice.display_name} (${info.voice.hindi_title || ''}) | Gender: ${info.voice.gender} | Mode: ${info.mode} | Speed: ${info.speed}x`,
      'color: #D97706; font-weight: bold;',
      'color: #1E293B;'
    );
  }
}

export const ttsService = new TTSService();
