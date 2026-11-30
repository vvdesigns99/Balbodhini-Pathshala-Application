import { TTSVoice, CuratedVoiceProfile, CuratedVoiceId, ReadingMode } from '../types';

export const CURATED_VOICE_PROFILES: CuratedVoiceProfile[] = [
  {
    id: 'vaani',
    nameDevanagari: 'वाणी (Vaani)',
    nameEnglish: 'Vaani (Teacher)',
    gender: 'female',
    character: 'Warm, soft, natural Indian female, teacher-like, patient, friendly for children, clear Hindi pronunciation',
    bestSuitedFor: "Lessons, explanations, children's learning, repeat-after-me activities",
    recommendedMode: 'learning',
    samplePhraseDevanagari: 'जय श्री कृष्ण प्यारे बच्चों! आज की कक्षा में हम सरल शब्दों में पाठ समझेंगे। शुद्ध उच्चारण के साथ दोहराएँ।',
    pitchMultiplier: 1.15,
    rateMultiplier: 0.92,
    geminiVoice: 'Kore',
  },
  {
    id: 'meera',
    nameDevanagari: 'मीरा (Meera)',
    nameEnglish: 'Meera (Storyteller)',
    gender: 'female',
    character: 'Calm, gentle, devotional, expressive, Indian storyteller',
    bestSuitedFor: 'Devotional stories, Krishna stories, Mahaprabhuji stories, character/value stories',
    recommendedMode: 'story',
    samplePhraseDevanagari: 'जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की एक परम पावन व सुंदर बाल लीला कथा सुनते हैं।',
    pitchMultiplier: 1.05,
    rateMultiplier: 0.88,
    geminiVoice: 'Aoede',
  },
  {
    id: 'madhav',
    nameDevanagari: 'माधव (Madhav)',
    nameEnglish: 'Madhav (Educator)',
    gender: 'male',
    character: 'Natural Indian male, warm, clear, patient, teacher-like, medium depth',
    bestSuitedFor: 'Lessons, explanations, educational content, general narration',
    recommendedMode: 'learning',
    samplePhraseDevanagari: 'जय श्री कृष्ण! आज के इस पाठ में हम शब्दार्थ, भावार्थ और पुष्टिमार्गीय सिद्धांतों का सरल अध्ययन करेंगे।',
    pitchMultiplier: 0.86,
    rateMultiplier: 0.90,
    geminiVoice: 'Fenrir',
  },
  {
    id: 'keshav',
    nameDevanagari: 'केशव (Keshav)',
    nameEnglish: 'Keshav (Devotional Reciter)',
    gender: 'male',
    character: 'Calm, slightly deeper Indian male voice, devotional, peaceful, respectful, NOT dramatic',
    bestSuitedFor: 'Shlokas, stotras, devotional recitation, religious narration',
    recommendedMode: 'recitation',
    samplePhraseDevanagari: 'श्री वल्लभाधीश की जय। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा मुरारिपदपङ्कजस्फुरदमन्दरेणुत्कषाम्।',
    pitchMultiplier: 0.72,
    rateMultiplier: 0.82,
    geminiVoice: 'Charon',
  },
];

export const READING_MODE_CONFIG: {
  id: ReadingMode;
  nameDevanagari: string;
  nameEnglish: string;
  badge: string;
  description: string;
  speedMultiplier: number;
}[] = [
  {
    id: 'learning',
    nameDevanagari: 'शिक्षण शैली (Learning)',
    nameEnglish: 'Learning Mode',
    badge: 'पद-विच्छेद एवं सुगम',
    description: 'स्पष्ट शब्द पृथक्करण, शांत गति, व्याख्यात्मक विराम, बाल-सुलभ उच्चारण।',
    speedMultiplier: 0.92,
  },
  {
    id: 'story',
    nameDevanagari: 'कथा शैली (Story)',
    nameEnglish: 'Story Mode',
    badge: 'भावपूर्ण व सजीव',
    description: 'भावपूर्ण उतार-चढ़ाव, वात्सल्यमयी शैली, भक्ति व मूल्य आधारित कथा वाचन।',
    speedMultiplier: 1.02,
  },
  {
    id: 'recitation',
    nameDevanagari: 'पाठ / स्तोत्र शैली (Recitation)',
    nameEnglish: 'Shloka Recitation',
    badge: 'छंदबद्ध व गंभीर',
    description: 'यति-विराम, छंदोबद्ध गति, शुद्ध श्लोक व स्तोत्र पाठ हेतु पारंपरिक शांत आचार्य स्वर।',
    speedMultiplier: 0.84,
  },
  {
    id: 'repeat',
    nameDevanagari: 'दोहराव शैली (Repeat-after-me)',
    nameEnglish: 'Repeat-after-me Mode',
    badge: 'सुनें और दोहराएँ',
    description: 'पंक्ति वाचन के पश्चात छात्र के अभ्यास हेतु विराम, कंठस्थ कराने हेतु सर्वोत्तम।',
    speedMultiplier: 0.88,
  },
];

export const INITIAL_TTS_VOICES: TTSVoice[] = [
  // -------------------------------------------------------------------------
  // 1. वाणी (Vaani) - Female Teacher
  // -------------------------------------------------------------------------
  {
    id: 'vaani',
    provider: 'custom_neural',
    provider_voice_id: 'indic-vaani-teacher',
    display_name: 'वाणी (Vaani)',
    hindi_title: 'वाणी',
    gender: 'female',
    language: 'Hindi',
    locale: 'hi-IN',
    voice_style: 'teacher',
    style_badge_devanagari: 'शिक्षक शैली • स्पष्ट उच्चारण',
    description: 'Warm, soft, natural Indian female, teacher-like, patient, friendly for children, clear Hindi pronunciation.',
    sample_phrase_devanagari: 'जय श्री कृष्ण प्यारे बच्चों! आज की कक्षा में हम सरल शब्दों में पाठ समझेंगे। शुद्ध उच्चारण के साथ दोहराएँ।',
    is_active: true,
    is_default: true,
    is_favourite: true,
    sort_order: 1,
    pitch_modifier: 1.15,
    rate_modifier: 0.92,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  },

  // -------------------------------------------------------------------------
  // 2. मीरा (Meera) - Female Storyteller
  // -------------------------------------------------------------------------
  {
    id: 'meera',
    provider: 'custom_neural',
    provider_voice_id: 'indic-meera-storyteller',
    display_name: 'मीरा (Meera)',
    hindi_title: 'मीरा',
    gender: 'female',
    language: 'Hindi',
    locale: 'hi-IN',
    voice_style: 'storytelling',
    style_badge_devanagari: 'कथा वाचिका • शांत व भक्तिमय',
    description: 'Calm, gentle, devotional, expressive, Indian storyteller for Krishna & Mahaprabhuji stories.',
    sample_phrase_devanagari: 'जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की एक परम पावन व सुंदर बाल लीला कथा सुनते हैं।',
    is_active: true,
    is_default: false,
    is_favourite: true,
    sort_order: 2,
    pitch_modifier: 1.05,
    rate_modifier: 0.88,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  },

  // -------------------------------------------------------------------------
  // 3. माधव (Madhav) - Male Teacher
  // -------------------------------------------------------------------------
  {
    id: 'madhav',
    provider: 'custom_neural',
    provider_voice_id: 'indic-madhav-educator',
    display_name: 'माधव (Madhav)',
    hindi_title: 'माधव',
    gender: 'male',
    language: 'Hindi',
    locale: 'hi-IN',
    voice_style: 'teacher',
    style_badge_devanagari: 'शिक्षक शैली • अनुशासित वाचक',
    description: 'Natural Indian male, warm, clear, patient, teacher-like, medium depth for educational lessons.',
    sample_phrase_devanagari: 'जय श्री कृष्ण! आज के इस पाठ में हम शब्दार्थ, भावार्थ और पुष्टिमार्गीय सिद्धांतों का सरल अध्ययन करेंगे।',
    is_active: true,
    is_default: false,
    is_favourite: true,
    sort_order: 3,
    pitch_modifier: 0.86,
    rate_modifier: 0.90,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  },

  // -------------------------------------------------------------------------
  // 4. केशव (Keshav) - Male Devotional Reciter
  // -------------------------------------------------------------------------
  {
    id: 'keshav',
    provider: 'custom_neural',
    provider_voice_id: 'indic-keshav-reciter',
    display_name: 'केशव (Keshav)',
    hindi_title: 'केशव',
    gender: 'male',
    language: 'Hindi',
    locale: 'hi-IN',
    voice_style: 'devotional',
    style_badge_devanagari: 'पारंपरिक स्तोत्र पाठी • गंभीर व शांत',
    description: 'Calm, slightly deeper Indian male voice, devotional, peaceful, respectful for shlokas & stotras.',
    sample_phrase_devanagari: 'श्री वल्लभाधीश की जय। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा मुरारिपदपङ्कजस्फुरदमन्दरेणुत्कषाम्।',
    is_active: true,
    is_default: false,
    is_favourite: true,
    sort_order: 4,
    pitch_modifier: 0.72,
    rate_modifier: 0.82,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  },
];

export const DEFAULT_HINDI_SAMPLE_TEST_TEXT = 'जय श्री कृष्ण। आज हम श्रीमन्महाप्रभुजी की एक पावन कथा सुनेंगे।';
export const DEFAULT_HINDI_BENCHMARK_PREVIEW_TEXT = 'जय श्री कृष्ण! श्रीमन्महाप्रभु वल्लभाचार्य जी की पावन वाणी एवं नित्य पाठ का शुद्ध उच्चारण श्रवण करें। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा।';

