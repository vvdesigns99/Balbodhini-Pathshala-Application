// Pushtimarg Devotional Speech & Audio Synthesis Engine
// Delivers authentic Indian Hindi voice, natural devotional pronunciation,
// 3 narration modes (Paath/Shloka, Teaching, Storytelling), Listen & Repeat mode,
// Multi-Voice Indian Voice selection (Male, Female, Child), Custom Pronunciation Dictionary integration,
// and acoustic Tanpura resonance.

import { VoicePersona, VoiceOption, VoiceSelection, NarrationMode, PronunciationEntry, TimestampVerse, TTSVoice } from '../types';
import { INITIAL_PRONUNCIATION_DICTIONARY, applyPronunciationDictionary } from '../data/pronunciationData';

export function mapVoiceSelectionToPersona(voice: VoiceSelection | VoicePersona | undefined): VoicePersona {
  if (!voice) return 'didi';
  if (voice === 'male' || voice === 'acharya' || voice === 'keshav' || voice === 'govind' || voice === 'damodar') return 'acharya';
  if (voice === 'madhav') return 'madhav';
  if (voice === 'female' || voice === 'didi' || voice === 'kavya' || voice === 'radha' || voice === 'gauri') return 'didi';
  if (voice === 'vani') return 'vani';
  if (voice === 'child' || voice === 'balak' || voice === 'gopal') return 'didi';
  return 'didi';
}

export function mapPersonaToVoiceSelection(persona: VoicePersona | VoiceSelection | undefined): VoiceSelection {
  if (!persona) return 'female';
  if (
    persona === 'acharya' ||
    persona === 'male' ||
    persona === 'madhav' ||
    persona === 'keshav' ||
    persona === 'govind' ||
    persona === 'damodar'
  ) {
    return 'male';
  }
  return 'female';
}

export const NARRATION_MODE_OPTIONS: {
  id: NarrationMode;
  nameDevanagari: string;
  nameEnglish: string;
  badge: string;
  description: string;
  speedMultiplier: number;
}[] = [
  {
    id: 'paath_shloka',
    nameDevanagari: 'पाठ / स्तोत्र शैली (Path)',
    nameEnglish: 'Solemn Paath (Shloka Recitation)',
    badge: 'यति-विराम एवं छंद बद्ध',
    description: 'चरण-दर-चरण विराम, शुद्ध संस्कृत/ब्रज छंद का गंभीर व संयमित पाठ।',
    speedMultiplier: 0.86,
  },
  {
    id: 'learning_teaching',
    nameDevanagari: 'शिक्षण शैली (Teaching)',
    nameEnglish: 'Explanatory Teaching Mode',
    badge: 'पदच्छेद एवं बाल-सुलभ',
    description: 'स्पष्ट संधि-विच्छेद, शब्दों का सुगम उच्चारण एवं व्याख्यात्मक गति।',
    speedMultiplier: 0.94,
  },
  {
    id: 'storytelling',
    nameDevanagari: 'कथा एवं वार्ता शैली (Story)',
    nameEnglish: 'Devotional Storytelling',
    badge: 'भावपूर्ण एवं सजीव',
    description: 'मधुर, वात्सल्यमयी व भावपूर्ण स्वर, पुष्टिमार्गीय वार्ताओं एवं लीलाओं हेतु।',
    speedMultiplier: 1.04,
  },
];

export const VOICE_OPTIONS: VoiceOption[] = [
  // -------------------------------------------------------------------------
  // 1. वाणी (Vaani) - Female Teacher
  // -------------------------------------------------------------------------
  {
    id: 'vaani',
    hindiName: 'वाणी (Vaani)',
    englishName: 'Vaani (Female Teacher)',
    role: 'Warm, soft, natural Indian female, teacher-like, patient, friendly for children',
    description: 'पाठ, शब्दार्थ, व्याख्या व दोहराव अभ्यास हेतु स्पष्ट बाल-सुलभ भारतीय महिला स्वर',
    gender: 'female',
    pitch: 1.15,
    rate: 0.92,
    samplePhraseDevanagari: 'जय श्री कृष्ण प्यारे बच्चों! आज की कक्षा में हम सरल शब्दों में पाठ समझेंगे। शुद्ध उच्चारण के साथ दोहराएँ।',
  },

  // -------------------------------------------------------------------------
  // 2. मीरा (Meera) - Female Storyteller
  // -------------------------------------------------------------------------
  {
    id: 'meera',
    hindiName: 'मीरा (Meera)',
    englishName: 'Meera (Female Storyteller)',
    role: 'Calm, gentle, devotional, expressive, Indian storyteller',
    description: 'कृष्ण बाल लीला, महाप्रभुजी वार्ता एवं भक्ति कथाओं हेतु शांत, वात्सल्यमयी कथा शैली',
    gender: 'female',
    pitch: 1.05,
    rate: 0.88,
    samplePhraseDevanagari: 'जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की एक परम पावन व सुंदर बाल लीला कथा सुनते हैं।',
  },

  // -------------------------------------------------------------------------
  // 3. माधव (Madhav) - Male Teacher / Educator
  // -------------------------------------------------------------------------
  {
    id: 'madhav',
    hindiName: 'माधव (Madhav)',
    englishName: 'Madhav (Male Educator)',
    role: 'Natural Indian male, warm, clear, patient, teacher-like, medium depth',
    description: 'पाठ, व्याख्या, शैक्षणिक सामग्री व सामान्य वाचन हेतु स्पष्ट अनुशासित पुरुष स्वर',
    gender: 'male',
    pitch: 0.82,
    rate: 0.90,
    samplePhraseDevanagari: 'जय श्री कृष्ण! आज के इस पाठ में हम शब्दार्थ, भावार्थ और पुष्टिमार्गीय सिद्धांतों का सरल अध्ययन करेंगे।',
  },

  // -------------------------------------------------------------------------
  // 4. केशव (Keshav) - Male Devotional Reciter
  // -------------------------------------------------------------------------
  {
    id: 'keshav',
    hindiName: 'केशव (Keshav)',
    englishName: 'Keshav (Male Devotional Reciter)',
    role: 'Calm, slightly deeper Indian male voice, devotional, peaceful, respectful',
    description: 'श्लोक, स्तोत्र, मंगलाचरण व नित्य पाठ हेतु पारंपरिक शांत व गंभीर पुरुष आचार्य स्वर',
    gender: 'male',
    pitch: 0.68,
    rate: 0.82,
    samplePhraseDevanagari: 'श्री वल्लभाधीश की जय। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा मुरारिपदपङ्कजस्फुरदमन्दरेणुत्कषाम्।',
  },

  // Backward compatibility aliases
  {
    id: 'didi',
    hindiName: 'मीरा (Meera)',
    englishName: 'Meera (Female)',
    role: 'Calm, gentle devotional female',
    description: 'भक्ति कथा व मंगलाचरण',
    gender: 'female',
    pitch: 1.05,
    rate: 0.88,
    samplePhraseDevanagari: 'जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की कथा सुनते हैं।',
  },
  {
    id: 'acharya',
    hindiName: 'केशव (Keshav)',
    englishName: 'Keshav (Male Reciter)',
    role: 'Calm, deep devotional male',
    description: 'स्तोत्र व श्लोक पाठ',
    gender: 'male',
    pitch: 0.68,
    rate: 0.82,
    samplePhraseDevanagari: 'श्री वल्लभाधीश की जय। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा।',
  },
  {
    id: 'vani',
    hindiName: 'वाणी (Vaani)',
    englishName: 'Vaani (Female Teacher)',
    role: 'Warm, clear teacher female',
    description: 'शिक्षण व पद-विच्छेद',
    gender: 'female',
    pitch: 1.15,
    rate: 0.92,
    samplePhraseDevanagari: 'जय श्री कृष्ण प्यारे बच्चों! आज की कक्षा में हम पाठ समझेंगे।',
  },
];

// Devanagari numbers to Hindi word conversion map
const DEVANAGARI_NUMBER_MAP: Record<string, string> = {
  '०': 'शून्य',
  '१': 'एक',
  '२': 'दो',
  '३': 'तीन',
  '४': 'चार',
  '५': 'पाँच',
  '६': 'छह',
  '७': 'सात',
  '८': 'आठ',
  '९': 'नौ',
  '१०': 'दस',
  '११': 'ग्यारह',
  '१२': 'बारह',
  '१३': 'तेरह',
  '१४': 'चौदह',
  '१५': 'पंद्रह',
  '१६': 'सोलह',
  '१७': 'सत्रह',
  '१८': 'अठारह',
  '१९': 'उन्नीस',
  '२०': 'बीस',
  '२१': 'इक्कीस',
  '२२': 'बाईस',
  '२३': 'तेईस',
  '२४': 'चौबीस',
  '२५': 'पच्चीस',
  '१५३५': 'पंद्रह सौ पैंतीस',
  '१५३६': 'पंद्रह सौ छत्तीस',
  '१५५०': 'पंद्रह सौ पचास',
  '१५८४': 'पंद्रह सौ चौरासी',
  '८४': 'चौरासी',
  '२५२': 'दो सौ बावन',
  '१०८': 'एक सौ आठ',
};

const ARABIC_NUMBER_MAP: Record<string, string> = {
  '0': 'शून्य',
  '1': 'एक',
  '2': 'दो',
  '3': 'तीन',
  '4': 'चार',
  '5': 'पाँच',
  '6': 'छह',
  '7': 'सात',
  '8': 'आठ',
  '9': 'नौ',
  '10': 'दस',
  '11': 'ग्यारह',
  '12': 'बारह',
  '13': 'तेरह',
  '14': 'चौदह',
  '15': 'पंद्रह',
  '16': 'सोलह',
  '17': 'सत्रह',
  '18': 'अठारह',
  '19': 'उन्नीस',
  '20': 'बीस',
  '84': 'चौरासी',
  '252': 'दो सौ बावन',
  '108': 'एक सौ आठ',
  '1535': 'पंद्रह सौ पैंतीस',
};

/**
 * Universal Devanagari to Indian Romanized Phonetics converter.
 * Used whenever a device lacks a native Hindi voice pack, ensuring
 * that standard voices articulate Indian devotional phonetics accurately.
 */
export function devanagariToRomanPhonetics(devanagariText: string): string {
  if (!devanagariText) return '';

  const vowels: Record<string, string> = {
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
    'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'अं': 'am', 'अः': 'ah', 'ॐ': 'Aum',
  };

  const matras: Record<string, string> = {
    'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'ॄ': 'ree',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॅ': 'e', 'ॉ': 'o',
  };

  const consonants: Record<string, string> = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
    'क्ष': 'ksha', 'त्र': 'tra', 'ज्ञ': 'gya', 'श्र': 'shra',
    'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
  };

  let result = '';
  const text = devanagariText;
  const len = text.length;

  for (let i = 0; i < len; i++) {
    const char = text[i];
    const nextChar = i + 1 < len ? text[i + 1] : '';

    if (vowels[char]) {
      result += vowels[char];
    } else if (consonants[char]) {
      const base = consonants[char];
      if (nextChar === '्') {
        result += base.replace(/a$/, '');
        i++; // skip virama
      } else if (matras[nextChar]) {
        result += base.replace(/a$/, '') + matras[nextChar];
        i++; // skip matra
      } else if (nextChar === 'ं') {
        result += base + 'am';
        i++;
      } else if (nextChar === 'ँ') {
        result += base + 'an';
        i++;
      } else if (nextChar === 'ः') {
        result += base + 'aha';
        i++;
      } else {
        result += base.endsWith('a') ? base : base + 'a';
      }
    } else if (char === 'ं') {
      result += 'm';
    } else if (char === 'ँ') {
      result += 'n';
    } else if (char === 'ः') {
      result += 'h';
    } else if (char === '।' || char === '॥') {
      result += '. ';
    } else {
      result += char;
    }
  }

  return result
    .replace(/aa([aeiou])/g, 'a$1')
    .replace(/Shree/gi, 'Shri')
    .replace(/shree/gi, 'shri')
    .replace(/krishn\b/gi, 'Krishna')
    .replace(/vallabh\b/gi, 'Vallabh')
    .replace(/yamuna\b/gi, 'Yamuna')
    .replace(/mahaaprabhuji/gi, 'Mahaprabhuji')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Preprocesses text by applying custom pronunciation rules and phonetic spacing.
 */
export function preprocessDevanagariForSpeech(
  rawText: string,
  customDict: PronunciationEntry[] = INITIAL_PRONUNCIATION_DICTIONARY,
  narrationMode: NarrationMode = 'paath_shloka'
): string {
  if (!rawText) return '';

  let text = rawText;

  // 1. Apply user/admin custom pronunciation dictionary first
  const { processedText } = applyPronunciationDictionary(text, customDict);
  text = processedText;

  // 2. Replace numbers
  Object.entries(DEVANAGARI_NUMBER_MAP).forEach(([devNum, hindiWord]) => {
    const reg = new RegExp(devNum, 'g');
    text = text.replace(reg, ` ${hindiWord} `);
  });

  Object.entries(ARABIC_NUMBER_MAP).forEach(([arabNum, hindiWord]) => {
    const reg = new RegExp(`\\b${arabNum}\\b`, 'g');
    text = text.replace(reg, ` ${hindiWord} `);
  });

  // 3. Mode-specific punctuation & pause handling
  if (narrationMode === 'paath_shloka') {
    // Slower, disciplined pauses on danda
    text = text.replace(/॥/g, ' ... ');
    text = text.replace(/।/g, ' , ');
  } else {
    text = text.replace(/॥/g, '. ');
    text = text.replace(/।/g, ', ');
  }

  // 4. Strip noise characters
  text = text.replace(/[\(\)\[\]\{\}\*\_~#`•–—/]/g, ' ');

  // 5. Normalise spaces
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Splits continuous story or lesson text into natural spoken paragraphs
 */
export function splitTextIntoNarrativeChunks(text: string): string[] {
  if (!text) return [];

  const rawParagraphs = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const chunks: string[] = [];

  rawParagraphs.forEach((p) => {
    if (p.length < 180) {
      chunks.push(p);
    } else {
      const sentences = p.split(/([।॥.!?\n]+)/).filter((s) => s.trim().length > 0);
      let temp = '';
      for (let i = 0; i < sentences.length; i++) {
        temp += sentences[i];
        if (temp.length > 120 || i === sentences.length - 1) {
          if (temp.trim().length > 0) {
            chunks.push(temp.trim());
          }
          temp = '';
        }
      }
    }
  });

  return chunks.length > 0 ? chunks : [text.trim()];
}

declare global {
  interface Window {
    __devotionalUtterances?: SpeechSynthesisUtterance[];
  }
}

export interface VoiceResolutionResult {
  voice: SpeechSynthesisVoice | null;
  isNativeHindi: boolean;
  isMaleTarget: boolean;
  isFemaleTarget: boolean;
  isChildTarget: boolean;
  effectivePitch: number;
  effectiveRate: number;
  langTag: string;
}

class DevotionalAudioEngine {
  private audioCtx: AudioContext | null = null;
  private isTanpuraPlaying = false;
  private oscillators: OscillatorNode[] = [];
  private tanpuraGain: GainNode | null = null;

  // Speech synthesis state
  private isSynthesizerActive = false;
  private isPaused = false;
  private currentPersona: VoicePersona = 'didi';
  private currentMode: NarrationMode = 'paath_shloka';
  private currentPlaybackRate = 1.0;
  private customDictionary: PronunciationEntry[] = INITIAL_PRONUNCIATION_DICTIONARY;

  // Narrative continuous playback
  private narrativeChunks: string[] = [];
  private currentChunkIndex = 0;
  private onChunkChangeCallback: ((index: number, total: number, chunkText: string) => void) | null = null;
  private onStoryCompleteCallback: (() => void) | null = null;

  // Listen & Repeat State Machine
  private isRepeatModeActive = false;
  private repeatVerses: TimestampVerse[] = [];
  private currentRepeatIndex = 0;
  private isWaitingForRepeat = false;
  private repeatCountdown = 0;
  private repeatCountdownTimer: ReturnType<typeof setInterval> | null = null;
  private onRepeatVerseChangeCallback: ((verseIndex: number, verse: TimestampVerse) => void) | null = null;
  private onWaitingForRepeatCallback: ((isWaiting: boolean, remainingSeconds: number) => void) | null = null;
  private onRepeatCompleteCallback: (() => void) | null = null;

  private watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private chromeKeepAliveTimer: ReturnType<typeof setInterval> | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.__devotionalUtterances = window.__devotionalUtterances || [];
      if ('speechSynthesis' in window) {
        this.loadVoices();
        window.speechSynthesis.onvoiceschanged = () => {
          this.loadVoices();
        };
      }
    }
  }

  private loadVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length > 0) {
          this.cachedVoices = v;
        }
      } catch {
        // Ignored
      }
    }
  }

  private initAudioContext() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setCustomDictionary(dictionary: PronunciationEntry[]) {
    this.customDictionary = dictionary;
  }

  public getCustomDictionary(): PronunciationEntry[] {
    return this.customDictionary;
  }

  public playTempleBellChime() {
    try {
      this.initAudioContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const fundamental = 880; // A5 Temple bronze resonance
      const harmonics = [1, 2.01, 3.02, 4.04];
      const gains = [0.18, 0.09, 0.04, 0.02];

      const masterGain = this.audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.3, now);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
      masterGain.connect(this.audioCtx.destination);

      harmonics.forEach((h, idx) => {
        const osc = this.audioCtx!.createOscillator();
        const g = this.audioCtx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fundamental * h, now);
        g.gain.setValueAtTime(gains[idx], now);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.0);
      });
    } catch {
      // AudioContext blocked
    }
  }

  public startTanpuraDrone(rootFreq = 138.59) {
    if (this.isTanpuraPlaying) return;
    this.initAudioContext();
    if (!this.audioCtx) return;

    try {
      this.tanpuraGain = this.audioCtx.createGain();
      this.tanpuraGain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
      this.tanpuraGain.connect(this.audioCtx.destination);

      const freqs = [rootFreq * 1.5, rootFreq, rootFreq, rootFreq * 0.5];
      this.oscillators = freqs.map((freq, idx) => {
        const osc = this.audioCtx!.createOscillator();
        const panner = this.audioCtx!.createStereoPanner ? this.audioCtx!.createStereoPanner() : null;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.audioCtx!.currentTime);
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, this.audioCtx!.currentTime);

        if (panner) {
          panner.pan.setValueAtTime((idx - 1.5) * 0.4, this.audioCtx!.currentTime);
          osc.connect(panner);
          panner.connect(this.tanpuraGain!);
        } else {
          osc.connect(this.tanpuraGain!);
        }

        osc.start();
        return osc;
      });

      this.isTanpuraPlaying = true;
    } catch {
      // Ignored
    }
  }

  public startTanpura(key = 'C#') {
    const keyMap: Record<string, number> = {
      C: 130.81,
      'C#': 138.59,
      D: 146.83,
      'D#': 155.56,
      E: 164.81,
      F: 174.61,
      'F#': 185.0,
      G: 196.0,
      'G#': 207.65,
      A: 220.0,
      'A#': 233.08,
      B: 246.94,
    };
    const freq = keyMap[key] || 138.59;
    this.startTanpuraDrone(freq);
  }

  private activeAudioElement: HTMLAudioElement | null = null;

  public playAudioUrl(url: string, onEnded?: () => void): HTMLAudioElement {
    return this.playRecordedAudio(url, { onEnded });
  }

  public playRecordedAudio(
    url: string,
    options?: {
      rate?: number;
      startSeconds?: number;
      onTimeUpdate?: (currentSecs: number, totalDuration: number) => void;
      onEnded?: () => void;
      onError?: (err: any) => void;
    }
  ): HTMLAudioElement {
    this.stopSpeaking();
    this.stopAudioElement();

    const audio = new Audio(url);
    if (options?.rate) {
      audio.playbackRate = options.rate;
    }
    if (options?.startSeconds && options.startSeconds > 0) {
      audio.currentTime = options.startSeconds;
    }

    this.activeAudioElement = audio;

    if (options?.onTimeUpdate) {
      audio.ontimeupdate = () => {
        options.onTimeUpdate!(audio.currentTime, audio.duration || 0);
      };
      audio.onloadedmetadata = () => {
        options.onTimeUpdate!(audio.currentTime, audio.duration || 0);
      };
    }

    const cleanup = () => {
      if (this.activeAudioElement === audio) {
        this.activeAudioElement = null;
      }
      if (options?.onEnded) options.onEnded();
    };

    audio.onended = cleanup;
    audio.onerror = (e) => {
      console.warn('Recorded audio playback note/error:', e);
      cleanup();
      if (options?.onError) options.onError(e);
    };

    audio.play().catch((err) => {
      console.warn('Audio play notice (e.g. autoplay restriction):', err);
      cleanup();
      if (options?.onError) options.onError(err);
    });

    return audio;
  }

  public pauseRecordedAudio(): void {
    if (this.activeAudioElement && !this.activeAudioElement.paused) {
      try {
        this.activeAudioElement.pause();
      } catch (err) {
        console.warn('Pause error:', err);
      }
    }
  }

  public resumeRecordedAudio(): void {
    if (this.activeAudioElement && this.activeAudioElement.paused) {
      this.activeAudioElement.play().catch((err) => {
        console.warn('Resume audio notice:', err);
      });
    }
  }

  public seekRecordedAudio(seconds: number): void {
    if (this.activeAudioElement) {
      try {
        this.activeAudioElement.currentTime = seconds;
      } catch (err) {
        console.warn('Seek audio notice:', err);
      }
    }
  }

  public setRecordedAudioPlaybackRate(rate: number): void {
    if (this.activeAudioElement) {
      this.activeAudioElement.playbackRate = rate;
    }
  }

  public isRecordedAudioActive(): boolean {
    return !!this.activeAudioElement && !this.activeAudioElement.paused;
  }

  public getActiveAudioElement(): HTMLAudioElement | null {
    return this.activeAudioElement;
  }

  public stopAudioElement() {
    if (this.activeAudioElement) {
      try {
        this.activeAudioElement.pause();
        this.activeAudioElement.currentTime = 0;
      } catch {
        // Ignored
      }
      this.activeAudioElement = null;
    }
  }

  public stopTanpuraDrone() {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignored
      }
    });
    this.oscillators = [];
    this.isTanpuraPlaying = false;
  }

  public stopTanpura() {
    this.stopTanpuraDrone();
  }

  /**
   * Discovers and selects the best Indian voice available on the device / browser,
   * accurately resolving Male and Female profiles across Android, Chrome,
   * Edge, macOS, iOS, Windows, Linux.
   */
  public resolveVoiceDetails(
    persona: VoicePersona = 'meera',
    voiceConfig?: TTSVoice | { id?: string; provider_voice_id?: string; gender?: string; display_name?: string }
  ): VoiceResolutionResult {
    let voices = this.cachedVoices;
    if ((!voices || voices.length === 0) && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        voices = window.speechSynthesis.getVoices() || [];
        if (voices.length > 0) this.cachedVoices = voices;
      } catch {
        voices = [];
      }
    }
    voices = voices || [];

    const voiceId = (voiceConfig?.id || persona || '').toLowerCase();
    const providerVoiceId = (voiceConfig?.provider_voice_id || '').toLowerCase();
    
    // Determine Target Profile matching the 4 Curated Indian Voices
    const isVaani = voiceId === 'vaani' || voiceId.includes('vaani') || voiceId.includes('vani');
    const isMeera = voiceId === 'meera' || voiceId.includes('meera') || persona === 'didi';
    const isMadhav = voiceId === 'madhav' || voiceId.includes('madhav');
    const isKeshav = voiceId === 'keshav' || voiceId.includes('keshav') || persona === 'acharya' || voiceId.includes('acharya');

    const isMaleTarget = isKeshav || isMadhav || voiceConfig?.gender === 'male' || voiceId.includes('male');
    const isFemaleTarget = !isMaleTarget;

    // Distinct Pitch & Rate defaults for each of the 4 Indian personas
    let effectivePitch = 1.05;
    let effectiveRate = 0.88;

    if (isKeshav) {
      effectivePitch = 0.68; // Deep, solemn traditional guru/reciter baritone
      effectiveRate = 0.82; // Traditional recitation pacing
    } else if (isMadhav) {
      effectivePitch = 0.82; // Resonant, crisp educator baritone
      effectiveRate = 0.90; // Disciplined teaching tempo
    } else if (isVaani) {
      effectivePitch = 1.15; // Bright, articulate teaching female tone
      effectiveRate = 0.92; // Clear explanatory speed
    } else {
      // Meera (Default Female Devotional Storyteller)
      effectivePitch = 1.05;
      effectiveRate = 0.88;
    }

    if (voiceConfig && 'pitch_modifier' in voiceConfig && voiceConfig.pitch_modifier) {
      effectivePitch = voiceConfig.pitch_modifier;
    }
    if (voiceConfig && 'rate_modifier' in voiceConfig && voiceConfig.rate_modifier) {
      effectiveRate = voiceConfig.rate_modifier;
    }

    if (voices.length === 0) {
      return {
        voice: null,
        isNativeHindi: true,
        isMaleTarget,
        isFemaleTarget,
        isChildTarget: false,
        effectivePitch,
        effectiveRate,
        langTag: 'hi-IN',
      };
    }

    // 1. Direct Hindi voices (hi-IN, hi_IN, hi, Hindi, हिन्दी)
    const hindiVoices = voices.filter(
      (v) =>
        v.lang.toLowerCase().startsWith('hi') ||
        v.name.toLowerCase().includes('hindi') ||
        v.name.includes('हिन्दी')
    );

    // Male identifiers in voice names/URIs across Android, Windows, Edge, Apple, Chrome
    const maleKeywords = [
      'male', 'madhur', 'hemant', 'prabhat', 'rishi', 'ravi', 'gurdeep', 'keshav', 'vallabh',
      'x-cme', 'x-cmd', 'x-cmf', 'x-hid', 'x-hie', 'x-hib', 'x-hic', 'david', 'george', 'guy',
      'mark', 'daniel', 'natural male', 'google uk english male'
    ];

    // Female identifiers in voice names/URIs
    const femaleKeywords = [
      'female', 'swara', 'kalpana', 'meera', 'vani', 'kavya', 'lekha', 'veena', 'neerja', 'heera',
      'x-cfa', 'x-cfn', 'x-hia', 'x-hif', 'zira', 'susan', 'samantha', 'natural female', 'google हिन्दी', 'google hindi'
    ];

    if (isMaleTarget) {
      // 1. Check if there is a native Hindi male voice (e.g. Edge Madhur, Hemant, Android hi-in-x-cme, hi-in-x-cmd)
      const hindiMale = hindiVoices.find((v) => {
        const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
        return maleKeywords.some((k) => full.includes(k));
      });

      if (hindiMale) {
        return {
          voice: hindiMale,
          isNativeHindi: true,
          isMaleTarget: true,
          isFemaleTarget: false,
          isChildTarget: false,
          effectivePitch,
          effectiveRate,
          langTag: hindiMale.lang || 'hi-IN',
        };
      }

      // 2. Check for Indian English Male voices (e.g. Rishi, Ravi, Android en-in-x-cme, Microsoft Ravi)
      const indianMale = voices.find((v) => {
        const lang = v.lang.toLowerCase();
        const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
        const isIndic = lang.includes('in') || full.includes('india') || full.includes('indian');
        const isMale = maleKeywords.some((k) => full.includes(k)) && !femaleKeywords.some((k) => full.includes(k));
        return isIndic && isMale;
      });

      if (indianMale) {
        return {
          voice: indianMale,
          isNativeHindi: false, // will use roman phonetic transliteration for crystal-clear Sanskrit recitation
          isMaleTarget: true,
          isFemaleTarget: false,
          isChildTarget: false,
          effectivePitch,
          effectiveRate,
          langTag: indianMale.lang || 'en-IN',
        };
      }

      // 3. Check for any system Male voice (e.g. Microsoft David, Google UK Male, Alex)
      const systemMale = voices.find((v) => {
        const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
        return maleKeywords.some((k) => full.includes(k)) && !femaleKeywords.some((k) => full.includes(k));
      });

      if (systemMale) {
        return {
          voice: systemMale,
          isNativeHindi: false,
          isMaleTarget: true,
          isFemaleTarget: false,
          isChildTarget: false,
          effectivePitch,
          effectiveRate,
          langTag: systemMale.lang || 'en-US',
        };
      }

      // 4. If only generic Hindi voice is present, use it with deep pitch modulation
      if (hindiVoices.length > 0) {
        return {
          voice: hindiVoices[0],
          isNativeHindi: true,
          isMaleTarget: true,
          isFemaleTarget: false,
          isChildTarget: false,
          effectivePitch,
          effectiveRate,
          langTag: hindiVoices[0].lang || 'hi-IN',
        };
      }
    } else {
      // Female Target (Meera Didi or Vaani Ji)
      let preferredFemale: SpeechSynthesisVoice | undefined;
      if (isVaani) {
        preferredFemale = hindiVoices.find((v) => {
          const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
          return full.includes('kalpana') || full.includes('vani') || full.includes('cfa') || full.includes('hia') || full.includes('veena');
        });
      } else {
        preferredFemale = hindiVoices.find((v) => {
          const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
          return full.includes('swara') || full.includes('meera') || full.includes('cfn') || full.includes('hif') || full.includes('lekha') || full.includes('google हिन्दी');
        });
      }

      const femaleVoice = preferredFemale || hindiVoices.find((v) => {
        const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
        return femaleKeywords.some((k) => full.includes(k));
      }) || hindiVoices[0];

      if (femaleVoice) {
        return {
          voice: femaleVoice,
          isNativeHindi: true,
          isMaleTarget: false,
          isFemaleTarget: true,
          isChildTarget: false,
          effectivePitch,
          effectiveRate,
          langTag: femaleVoice.lang || 'hi-IN',
        };
      }

      // Indian English female voice fallback
      const indianFemale = voices.find((v) => {
        const lang = v.lang.toLowerCase();
        const full = (v.name + ' ' + (v.voiceURI || '')).toLowerCase();
        const isIndic = lang.includes('in') || full.includes('india') || full.includes('indian');
        return isIndic && femaleKeywords.some((k) => full.includes(k));
      });

      if (indianFemale) {
        return {
          voice: indianFemale,
          isNativeHindi: false,
          isMaleTarget: false,
          isFemaleTarget: true,
          isChildTarget: false,
          effectivePitch,
          effectiveRate,
          langTag: indianFemale.lang || 'en-IN',
        };
      }
    }

    // Default fallback
    const fallbackVoice = voices.find((v) => v.default) || voices[0] || null;
    return {
      voice: fallbackVoice,
      isNativeHindi: true,
      isMaleTarget,
      isFemaleTarget,
      isChildTarget: false,
      effectivePitch,
      effectiveRate,
      langTag: fallbackVoice?.lang || 'hi-IN',
    };
  }

  public getBestIndianVoice(
    persona: VoicePersona = 'didi',
    voiceConfig?: TTSVoice | { id?: string; provider_voice_id?: string; gender?: string; display_name?: string }
  ): { voice: SpeechSynthesisVoice | null; isNativeHindi: boolean } {
    const res = this.resolveVoiceDetails(persona, voiceConfig);
    return { voice: res.voice, isNativeHindi: res.isNativeHindi };
  }

  /**
   * Speaks Devanagari text using a specific TTSVoice configuration with distinct pitch/rate profiles.
   */
  public speakWithVoiceConfig(options: {
    text: string;
    voice: TTSVoice;
    speedMultiplier?: number;
    narrationMode?: NarrationMode;
    onComplete?: () => void;
  }) {
    this.stopSpeaking();
    this.initAudioContext();

    const { text, voice, speedMultiplier = 1.0, narrationMode = 'paath_shloka', onComplete } = options;
    const cleanText = preprocessDevanagariForSpeech(text, this.customDictionary, narrationMode);
    if (!cleanText) {
      if (onComplete) onComplete();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onComplete) onComplete();
      return;
    }

    const resolution = this.resolveVoiceDetails(voice.id, voice);
    let textToSpeak = cleanText;
    if (!resolution.isNativeHindi) {
      textToSpeak = devanagariToRomanPhonetics(cleanText);
    }
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    utterance.lang = resolution.langTag || 'hi-IN';
    if (resolution.voice) {
      utterance.voice = resolution.voice;
    }

    // Apply voice-specific pitch and rate modifiers
    let modeRateMultiplier = 1.0;
    if (narrationMode === 'paath_shloka') modeRateMultiplier = 0.86;
    else if (narrationMode === 'storytelling') modeRateMultiplier = 1.04;
    else if (narrationMode === 'learning_teaching') modeRateMultiplier = 0.94;

    utterance.rate = Math.max(0.60, Math.min(1.6, resolution.effectiveRate * speedMultiplier * modeRateMultiplier));
    utterance.pitch = Math.max(0.65, Math.min(1.6, resolution.effectivePitch));

    if (window.__devotionalUtterances) {
      window.__devotionalUtterances.push(utterance);
    }

    let finished = false;
    const cleanup = () => {
      if (finished) return;
      finished = true;
      if (window.__devotionalUtterances) {
        const idx = window.__devotionalUtterances.indexOf(utterance);
        if (idx !== -1) window.__devotionalUtterances.splice(idx, 1);
      }
      if (onComplete) onComplete();
    };

    utterance.onend = cleanup;
    utterance.onerror = cleanup;

    // Execute with a micro-interval to allow clean speech pipeline reset
    setTimeout(() => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        cleanup();
      }
    }, 40);
  }

  /**
   * Continuous narration of complete story or lesson texts in Indian Hindi.
   */
  public startNarrativePlayback(
    fullText: string,
    persona: VoicePersona = 'didi',
    rate = 1.0,
    mode: NarrationMode = 'paath_shloka',
    onChunkChange?: (index: number, total: number, chunkText: string) => void,
    onComplete?: () => void
  ) {
    this.stopSpeaking();
    this.initAudioContext();

    this.currentPersona = persona;
    this.currentPlaybackRate = rate;
    this.currentMode = mode;
    this.onChunkChangeCallback = onChunkChange || null;
    this.onStoryCompleteCallback = onComplete || null;

    const chunks = splitTextIntoNarrativeChunks(fullText);
    if (!chunks || chunks.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    this.narrativeChunks = chunks;
    this.currentChunkIndex = 0;
    this.isSynthesizerActive = true;
    this.isPaused = false;

    this.speakCurrentChunk();
  }

  private speakCurrentChunk() {
    if (!this.isSynthesizerActive || this.currentChunkIndex >= this.narrativeChunks.length) {
      this.isSynthesizerActive = false;
      if (this.onStoryCompleteCallback) {
        this.onStoryCompleteCallback();
      }
      return;
    }

    const currentText = this.narrativeChunks[this.currentChunkIndex];
    if (this.onChunkChangeCallback) {
      this.onChunkChangeCallback(this.currentChunkIndex, this.narrativeChunks.length, currentText);
    }

    const cleanChunk = preprocessDevanagariForSpeech(currentText, this.customDictionary, this.currentMode);
    if (!cleanChunk) {
      this.currentChunkIndex++;
      this.speakCurrentChunk();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.currentChunkIndex++;
      this.speakCurrentChunk();
      return;
    }

    const resolution = this.resolveVoiceDetails(this.currentPersona);
    let textToSpeak = cleanChunk;
    if (!resolution.isNativeHindi) {
      textToSpeak = devanagariToRomanPhonetics(cleanChunk);
    }
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    utterance.lang = resolution.langTag || 'hi-IN';
    if (resolution.voice) {
      utterance.voice = resolution.voice;
    }

    let modeMultiplier = 1.0;
    if (this.currentMode === 'paath_shloka') modeMultiplier = 0.86;
    else if (this.currentMode === 'storytelling') modeMultiplier = 1.04;
    else if (this.currentMode === 'learning_teaching') modeMultiplier = 0.94;

    utterance.rate = Math.max(0.60, Math.min(1.6, resolution.effectiveRate * this.currentPlaybackRate * modeMultiplier));
    utterance.pitch = Math.max(0.65, Math.min(1.6, resolution.effectivePitch));

    if (window.__devotionalUtterances) {
      window.__devotionalUtterances.push(utterance);
    }

    let chunkEnded = false;
    const onEnd = () => {
      if (chunkEnded) return;
      chunkEnded = true;
      if (this.watchdogTimer) {
        clearTimeout(this.watchdogTimer);
        this.watchdogTimer = null;
      }
      if (window.__devotionalUtterances) {
        const idx = window.__devotionalUtterances.indexOf(utterance);
        if (idx !== -1) window.__devotionalUtterances.splice(idx, 1);
      }

      if (this.isSynthesizerActive && !this.isPaused) {
        this.currentChunkIndex++;
        const pauseDelay = this.currentMode === 'paath_shloka' ? 650 : 350;
        setTimeout(() => {
          this.speakCurrentChunk();
        }, pauseDelay);
      }
    };

    utterance.onend = onEnd;
    utterance.onerror = onEnd;

    // Safety Watchdog
    const approxDurationMs = Math.max(3000, (cleanChunk.length / 5) * 1000 * (1 / (utterance.rate || 1)) + 4000);
    this.watchdogTimer = setTimeout(() => {
      if (!chunkEnded && this.isSynthesizerActive) {
        onEnd();
      }
    }, approxDurationMs);

    setTimeout(() => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        onEnd();
      }
    }, 30);
  }

  // ---------------------------------------------------------------------------
  // LISTEN & REPEAT RECITATION ENGINE
  // ---------------------------------------------------------------------------

  public startListenAndRepeatMode(
    verses: TimestampVerse[],
    persona: VoicePersona = 'didi',
    rate = 0.9,
    onVerseChange?: (verseIndex: number, verse: TimestampVerse) => void,
    onWaitingStateChange?: (isWaiting: boolean, remainingSeconds: number) => void,
    onComplete?: () => void
  ) {
    this.stopSpeaking();
    this.initAudioContext();

    if (!verses || verses.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    this.repeatVerses = verses;
    this.currentRepeatIndex = 0;
    this.currentPersona = persona;
    this.currentPlaybackRate = rate;
    this.currentMode = 'learning_teaching';
    this.isRepeatModeActive = true;
    this.isWaitingForRepeat = false;

    this.onRepeatVerseChangeCallback = onVerseChange || null;
    this.onWaitingForRepeatCallback = onWaitingStateChange || null;
    this.onRepeatCompleteCallback = onComplete || null;

    this.reciteRepeatVerse();
  }

  private reciteRepeatVerse() {
    if (!this.isRepeatModeActive || this.currentRepeatIndex >= this.repeatVerses.length) {
      this.isRepeatModeActive = false;
      this.isWaitingForRepeat = false;
      if (this.onRepeatCompleteCallback) {
        this.onRepeatCompleteCallback();
      }
      return;
    }

    const currentVerse = this.repeatVerses[this.currentRepeatIndex];
    if (this.onRepeatVerseChangeCallback) {
      this.onRepeatVerseChangeCallback(this.currentRepeatIndex, currentVerse);
    }
    if (this.onWaitingForRepeatCallback) {
      this.onWaitingForRepeatCallback(false, 0);
    }

    const verseText = currentVerse.sanskrit || currentVerse.hindi || '';
    const cleanVerse = preprocessDevanagariForSpeech(verseText, this.customDictionary, 'learning_teaching');

    if (!cleanVerse) {
      this.currentRepeatIndex++;
      this.reciteRepeatVerse();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.currentRepeatIndex++;
      this.reciteRepeatVerse();
      return;
    }

    const resolution = this.resolveVoiceDetails(this.currentPersona);
    let textToSpeak = cleanVerse;
    if (!resolution.isNativeHindi) {
      textToSpeak = devanagariToRomanPhonetics(cleanVerse);
    }
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    utterance.lang = resolution.langTag || 'hi-IN';
    if (resolution.voice) {
      utterance.voice = resolution.voice;
    }

    utterance.rate = Math.max(0.65, Math.min(1.4, resolution.effectiveRate * this.currentPlaybackRate * 0.9));
    utterance.pitch = Math.max(0.65, Math.min(1.5, resolution.effectivePitch));

    if (window.__devotionalUtterances) {
      window.__devotionalUtterances.push(utterance);
    }

    let finished = false;
    const onRecitationEnd = () => {
      if (finished) return;
      finished = true;
      if (window.__devotionalUtterances) {
        const idx = window.__devotionalUtterances.indexOf(utterance);
        if (idx !== -1) window.__devotionalUtterances.splice(idx, 1);
      }

      if (this.isRepeatModeActive && !this.isPaused) {
        this.startStudentRepeatCountdown(currentVerse);
      }
    };

    utterance.onend = onRecitationEnd;
    utterance.onerror = onRecitationEnd;

    setTimeout(() => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        onRecitationEnd();
      }
    }, 30);
  }

  private startStudentRepeatCountdown(verse: TimestampVerse) {
    this.isWaitingForRepeat = true;
    const wordsCount = (verse.sanskrit || verse.hindi || '').split(/\s+/).length;
    const durationNeeded = Math.max(4, Math.min(12, Math.ceil(wordsCount * 0.95)));

    this.repeatCountdown = durationNeeded;
    if (this.onWaitingForRepeatCallback) {
      this.onWaitingForRepeatCallback(true, this.repeatCountdown);
    }

    if (this.repeatCountdownTimer) {
      clearInterval(this.repeatCountdownTimer);
    }

    this.repeatCountdownTimer = setInterval(() => {
      this.repeatCountdown--;
      if (this.onWaitingForRepeatCallback) {
        this.onWaitingForRepeatCallback(true, Math.max(0, this.repeatCountdown));
      }

      if (this.repeatCountdown <= 0) {
        if (this.repeatCountdownTimer) {
          clearInterval(this.repeatCountdownTimer);
          this.repeatCountdownTimer = null;
        }
        this.isWaitingForRepeat = false;
        if (this.onWaitingForRepeatCallback) {
          this.onWaitingForRepeatCallback(false, 0);
        }

        this.playTempleBellChime();
        setTimeout(() => {
          if (this.isRepeatModeActive && !this.isPaused) {
            this.currentRepeatIndex++;
            this.reciteRepeatVerse();
          }
        }, 850);
      }
    }, 1000);
  }

  public repeatCurrentVerse() {
    if (!this.isRepeatModeActive) return;
    if (this.repeatCountdownTimer) {
      clearInterval(this.repeatCountdownTimer);
      this.repeatCountdownTimer = null;
    }
    this.isWaitingForRepeat = false;
    this.reciteRepeatVerse();
  }

  public nextRepeatVerse() {
    if (!this.isRepeatModeActive) return;
    if (this.repeatCountdownTimer) {
      clearInterval(this.repeatCountdownTimer);
      this.repeatCountdownTimer = null;
    }
    this.isWaitingForRepeat = false;
    this.currentRepeatIndex++;
    this.reciteRepeatVerse();
  }

  public isListenAndRepeatModeActive(): boolean {
    return this.isRepeatModeActive;
  }

  public isCurrentlyWaitingForRepeat(): boolean {
    return this.isWaitingForRepeat;
  }

  public getRepeatCountdown(): number {
    return this.repeatCountdown;
  }

  // ---------------------------------------------------------------------------
  // SINGLE UTTERANCE / SAMPLE PLAYERS
  // ---------------------------------------------------------------------------

  public speakDevanagari(
    text: string,
    persona: VoicePersona = 'didi',
    rate = 1.0,
    mode: NarrationMode = 'paath_shloka',
    onEnd?: () => void
  ) {
    this.stopSpeaking();
    this.initAudioContext();

    const cleanText = preprocessDevanagariForSpeech(text, this.customDictionary, mode);
    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    const resolution = this.resolveVoiceDetails(persona);
    let textToSpeak = cleanText;
    if (!resolution.isNativeHindi) {
      textToSpeak = devanagariToRomanPhonetics(cleanText);
    }
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    utterance.lang = resolution.langTag || 'hi-IN';
    if (resolution.voice) {
      utterance.voice = resolution.voice;
    }

    utterance.rate = Math.max(0.60, Math.min(1.6, resolution.effectiveRate * rate));
    utterance.pitch = Math.max(0.65, Math.min(1.6, resolution.effectivePitch));

    if (window.__devotionalUtterances) {
      window.__devotionalUtterances.push(utterance);
    }

    let finished = false;
    const cleanup = () => {
      if (finished) return;
      finished = true;
      if (window.__devotionalUtterances) {
        const idx = window.__devotionalUtterances.indexOf(utterance);
        if (idx !== -1) window.__devotionalUtterances.splice(idx, 1);
      }
      if (onEnd) onEnd();
    };

    utterance.onend = cleanup;
    utterance.onerror = cleanup;

    setTimeout(() => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        cleanup();
      }
    }, 40);
  }

  public async testVoiceSample(persona: VoicePersona) {
    const config = VOICE_OPTIONS.find((v) => v.id === persona) || VOICE_OPTIONS[0];
    this.playTempleBellChime();

    // Map to canonical curated voice ID
    let targetId = 'vaani';
    if (persona === 'keshav' || persona === 'acharya') targetId = 'keshav';
    else if (persona === 'madhav') targetId = 'madhav';
    else if (persona === 'meera' || persona === 'didi') targetId = 'meera';
    else targetId = 'vaani';

    try {
      // First try fetching server-generated AI audio for 100% genuine male/female Indian voice distinction
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: config.samplePhraseDevanagari,
          voiceId: targetId,
          readingMode: targetId === 'keshav' ? 'recitation' : targetId === 'meera' ? 'story' : 'learning',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.audioUrl) {
          this.playAudioUrl(data.audioUrl);
          return;
        }
      }
    } catch {
      // Server not reachable or error, proceed to client fallback
    }

    // Client speech synthesis fallback
    setTimeout(() => {
      this.speakDevanagari(config.samplePhraseDevanagari, persona, 1.0, 'learning_teaching');
    }, 120);
  }

  public pauseSpeaking() {
    this.isPaused = true;
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignored
      }
    }
  }

  public resumeSpeaking() {
    this.isPaused = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        } else if (this.isSynthesizerActive) {
          if (this.isRepeatModeActive) {
            this.reciteRepeatVerse();
          } else {
            this.speakCurrentChunk();
          }
        }
      } catch {
        if (this.isSynthesizerActive) {
          if (this.isRepeatModeActive) {
            this.reciteRepeatVerse();
          } else {
            this.speakCurrentChunk();
          }
        }
      }
    } else if (this.isSynthesizerActive) {
      if (this.isRepeatModeActive) {
        this.reciteRepeatVerse();
      } else {
        this.speakCurrentChunk();
      }
    }
  }

  public stopSpeaking() {
    this.stopAudioElement();
    this.isSynthesizerActive = false;
    this.isPaused = false;
    this.isRepeatModeActive = false;
    this.isWaitingForRepeat = false;
    this.currentChunkIndex = 0;
    this.narrativeChunks = [];

    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }

    if (this.chromeKeepAliveTimer) {
      clearInterval(this.chromeKeepAliveTimer);
      this.chromeKeepAliveTimer = null;
    }

    if (this.repeatCountdownTimer) {
      clearInterval(this.repeatCountdownTimer);
      this.repeatCountdownTimer = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignored
      }
    }

    if (typeof window !== 'undefined' && window.__devotionalUtterances) {
      window.__devotionalUtterances = [];
    }
  }

  public stop() {
    this.stopSpeaking();
  }

  public setPlaybackRate(rate: number) {
    this.currentPlaybackRate = rate;
  }

  public setVoicePersona(persona: VoicePersona) {
    this.currentPersona = persona;
    // If currently speaking narrative or repeat verse, immediately re-speak active chunk with new voice
    if (this.isSynthesizerActive && !this.isPaused) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignored
        }
      }
      setTimeout(() => {
        if (this.isRepeatModeActive) {
          this.reciteRepeatVerse();
        } else if (this.narrativeChunks.length > 0) {
          this.speakCurrentChunk();
        }
      }, 50);
    }
  }

  public setNarrationMode(mode: NarrationMode) {
    this.currentMode = mode;
  }

  public isSpeakingActive(): boolean {
    return this.isSynthesizerActive || this.isRepeatModeActive;
  }

  public isSpeakingPaused(): boolean {
    return this.isPaused;
  }

  public updateMediaSession(title: string, artist: string, album: string, artworkUrl?: string) {
    if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title,
          artist,
          album,
          artwork: artworkUrl
            ? [
                { src: artworkUrl, sizes: '96x96', type: 'image/jpeg' },
                { src: artworkUrl, sizes: '128x128', type: 'image/jpeg' },
                { src: artworkUrl, sizes: '192x192', type: 'image/jpeg' },
                { src: artworkUrl, sizes: '512x512', type: 'image/jpeg' },
              ]
            : [],
        });

        navigator.mediaSession.setActionHandler('play', () => this.resumeSpeaking());
        navigator.mediaSession.setActionHandler('pause', () => this.pauseSpeaking());
        navigator.mediaSession.setActionHandler('stop', () => this.stopSpeaking());
      } catch {
        // Not supported
      }
    }
  }
}

export const devotionalAudioEngine = new DevotionalAudioEngine();
