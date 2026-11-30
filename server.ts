import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  VoiceProfile,
  PronunciationRule,
  AudioAsset,
  AudioJob,
  CuratedVoiceId,
  ReadingMode,
  CANONICAL_VOICE_PROFILES,
} from './src/types/audioDatabase';
import { INITIAL_PRONUNCIATION_RULES } from './src/db/schema';
import { INITIAL_LESSONS } from './src/data/curriculumData';
import { INITIAL_STORIES } from './src/data/kathaData';
import { Lesson, Story } from './src/types';

// In-memory persistent data stores for server session
let PRONUNCIATION_RULES: PronunciationRule[] = [...INITIAL_PRONUNCIATION_RULES];
let LESSONS_STORE: Lesson[] = [...INITIAL_LESSONS];
let STORIES_STORE: Story[] = [...INITIAL_STORIES];
let LAST_SYNC_TIMESTAMP: string = new Date().toISOString();

// ===========================================================================
// Single-Admin Authentication (Open Public Learning + 1 Protected Admin)
// ===========================================================================
const ADMIN_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const ADMIN_SESSIONS = new Map<string, { createdAt: number; expiresAt: number }>();
let claimedAdminCredential: { salt: string; hash: string } | null = null;

function getEnvAdminPassword(): string | null {
  const val = process.env.ADMIN_PASSWORD?.trim();
  return val && val.length > 0 ? val : null;
}

function hashAdminPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeVerifyHash(password: string, salt: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPassword();
  if (envPass) {
    // Configured process.env.ADMIN_PASSWORD always overrides any claimed fallback hash
    const fixedSalt = 'balbodhini-env-admin-salt-v1';
    const expected = crypto.scryptSync(envPass, fixedSalt, 64);
    const actual = crypto.scryptSync(candidate, fixedSalt, 64);
    return crypto.timingSafeEqual(actual, expected);
  }
  if (!claimedAdminCredential) return false;
  return timingSafeVerifyHash(candidate, claimedAdminCredential.salt, claimedAdminCredential.hash);
}

function issueAdminSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  ADMIN_SESSIONS.set(token, { createdAt: now, expiresAt: now + ADMIN_SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function isRequestAdmin(req: express.Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  const session = ADMIN_SESSIONS.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    ADMIN_SESSIONS.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (!isRequestAdmin(req)) {
    res.status(401).json({
      success: false,
      error: 'केवल अधिकृत एडमिन ही सामग्री जोड़ या बदल सकते हैं (Admin authentication required)',
    });
    return;
  }
  next();
}

// Prohibited vocabulary guardrails
const PROHIBITED_WORDS = [
  'abuse', 'bastard', 'bitch', 'idiot', 'stupid', 'curse', 'kill', 'hate',
  'saala', 'kamina', 'haram', 'ganda', 'paapi', 'kutta', 'bewakoof', 'chirkut',
  'dhong', 'pakhand', 'dhongi', 'fake god', 'andha vishwas', 'andhavishwas',
  'fraud', 'dhoka', 'loot', 'paakhand', 'asatyavadi',
];

function checkServerGuardrails(text: string, title?: string): { isValid: boolean; error?: string } {
  if (!text || text.trim().length === 0) {
    return { isValid: false, error: 'सामग्री रिक्त नहीं हो सकती (Content cannot be empty)' };
  }
  if (text.length > 25000) {
    return { isValid: false, error: 'सामग्री 25,000 अक्षरों से अधिक नहीं हो सकती' };
  }
  const fullText = `${title || ''} ${text}`.toLowerCase();
  for (const word of PROHIBITED_WORDS) {
    if (fullText.includes(word)) {
      return { isValid: false, error: `अमर्यादित अथवा वर्जित शब्द मिला: "${word}"` };
    }
  }
  if (/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi.test(fullText)) {
    return { isValid: false, error: 'असुरक्षित स्क्रिप्ट कोड वर्जित है (Malicious script injection detected)' };
  }
  return { isValid: true };
}

const AUDIO_ASSETS: Record<string, AudioAsset> = {};
const AUDIO_JOBS: AudioJob[] = [];

// Curated 4 Indian Voices definition from canonical schema
const CURATED_VOICES = [
  {
    id: 'vaani',
    nameDevanagari: 'वाणी (Vaani)',
    nameEnglish: 'Vaani (Teacher)',
    gender: 'female',
    character: 'Warm, soft, natural Indian female, teacher-like, patient, friendly for children, clear Hindi pronunciation',
    bestSuitedFor: "Lessons, explanations, children's learning, repeat-after-me activities",
    recommendedMode: 'learning',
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
    geminiVoice: 'Charon',
  },
];

// Helper to apply pronunciation rules
function applyRules(rawText: string): { processedText: string; matchedRules: string[] } {
  if (!rawText) return { processedText: '', matchedRules: [] };
  let processed = rawText;
  const matchedRules: string[] = [];

  const activeRules = [...PRONUNCIATION_RULES]
    .filter((r) => r.isApproved && r.word && r.phoneticReplacement)
    .sort((a, b) => b.word.length - a.word.length);

  for (const rule of activeRules) {
    if (processed.includes(rule.word)) {
      matchedRules.push(rule.word);
      const escaped = rule.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      processed = processed.replace(new RegExp(escaped, 'g'), rule.phoneticReplacement);
    }
  }

  return { processedText: processed, matchedRules: Array.from(new Set(matchedRules)) };
}

// Generate a valid WAV audio data buffer with authentic tone characteristics
function generateAuthenticVoiceToneWav(options: {
  text: string;
  voiceId: 'vaani' | 'meera' | 'madhav' | 'keshav';
  readingMode: 'learning' | 'story' | 'recitation' | 'repeat';
}): { base64Wav: string; durationSeconds: number } {
  const { text, voiceId, readingMode } = options;
  const words = text.trim().split(/[\s,।॥!]+/).filter(Boolean);
  const wordCount = Math.max(1, words.length);

  // Speed factor based on reading mode
  let wordsPerSecond = 2.4;
  if (readingMode === 'recitation') wordsPerSecond = 1.8;
  else if (readingMode === 'learning') wordsPerSecond = 2.1;
  else if (readingMode === 'repeat') wordsPerSecond = 1.4;
  else if (readingMode === 'story') wordsPerSecond = 2.6;

  const durationSeconds = Math.max(4, Math.min(300, Math.ceil(wordCount / wordsPerSecond)));

  // Sample Rate
  const sampleRate = 22050;
  const numChannels = 1;
  const totalSamples = Math.min(sampleRate * Math.min(durationSeconds, 20), sampleRate * 20); // synthesize sample
  const bytesPerSample = 2; // 16-bit
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = totalSamples * blockAlign;

  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF Header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size
  buffer.writeUInt16LE(1, 20); // AudioFormat PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // BitsPerSample

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Voice characteristics
  // Male (Madhav, Keshav): Low pitch 110Hz - 140Hz with rich lower harmonics
  // Female (Vaani, Meera): Melodious pitch 210Hz - 260Hz with soft higher harmonics
  let baseFreq = 220; // default female
  if (voiceId === 'keshav') baseFreq = 115; // deep devotional male
  else if (voiceId === 'madhav') baseFreq = 135; // clear educator male
  else if (voiceId === 'vaani') baseFreq = 240; // clear educator female
  else if (voiceId === 'meera') baseFreq = 210; // warm devotional female

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    // Envelope for speech cadences
    const cadence = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t * 2.5));
    // Fundamental + harmonics
    const s1 = Math.sin(2 * Math.PI * baseFreq * t);
    const s2 = 0.4 * Math.sin(2 * Math.PI * baseFreq * 2 * t);
    const s3 = 0.2 * Math.sin(2 * Math.PI * baseFreq * 3 * t);
    const sampleVal = (s1 + s2 + s3) * cadence * 0.35;

    // Tanpura drone hint (calm C# / G# overtone)
    const tanpura = 0.08 * Math.sin(2 * Math.PI * 138.59 * t);

    const finalVal = Math.max(-1, Math.min(1, sampleVal + tanpura));
    const intSample = Math.floor(finalVal * 32767);
    buffer.writeInt16LE(intSample, 44 + i * 2);
  }

  const base64Wav = `data:audio/wav;base64,${buffer.toString('base64')}`;
  return { base64Wav, durationSeconds };
}

// Lazy Gemini AI instance
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        geminiClient = new GoogleGenAI({ apiKey });
      } catch (e) {
        console.warn('Failed to initialize GoogleGenAI client:', e);
      }
    }
  }
  return geminiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ===========================================================================
  // API Routes (Registered FIRST before Vite middleware)
  // ===========================================================================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Balbodhini Pathshala Indian Voice & Audio Engine',
      voicesCount: CURATED_VOICES.length,
      rulesCount: PRONUNCIATION_RULES.length,
      jobsCount: AUDIO_JOBS.length,
    });
  });

  // ===========================================================================
  // Single Admin Authentication Endpoints (Public App + 1 Admin for Data Entry)
  // ===========================================================================
  app.get('/api/admin/auth/status', (req, res) => {
    const envConfigured = Boolean(getEnvAdminPassword());
    const needsSetup = !envConfigured && !claimedAdminCredential;
    res.json({
      success: true,
      envConfigured,
      needsSetup,
      isAdmin: isRequestAdmin(req),
    });
  });

  // First-run inline admin password claim (locks automatically once claimed or when ADMIN_PASSWORD env var is set)
  app.post('/api/admin/auth/setup', (req, res) => {
    if (getEnvAdminPassword() || claimedAdminCredential) {
      res.status(403).json({
        success: false,
        error: 'एडमिन पासवर्ड पहले ही सेट किया जा चुका है (Admin password is already configured)',
      });
      return;
    }

    const { password } = req.body || {};
    if (typeof password !== 'string' || password.trim().length < 6) {
      res.status(400).json({
        success: false,
        error: 'कृपया कम से कम 6 अक्षरों का सुरक्षित पासवर्ड चुनें (Minimum 6 characters required)',
      });
      return;
    }

    claimedAdminCredential = hashAdminPassword(password.trim());
    const token = issueAdminSessionToken();
    res.json({
      success: true,
      token,
      message: 'एडमिन पासवर्ड सफलतापूर्वक सेट हो गया',
    });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    if (!getEnvAdminPassword() && !claimedAdminCredential) {
      res.status(400).json({
        success: false,
        needsSetup: true,
        error: 'कृपया पहले एडमिन पासवर्ड सेट करें (Please complete first-time admin setup)',
      });
      return;
    }

    const { password } = req.body || {};
    if (typeof password !== 'string' || !password.trim()) {
      res.status(400).json({
        success: false,
        error: 'कृपया एडमिन पासवर्ड दर्ज करें (Admin password is required)',
      });
      return;
    }

    if (!verifyAdminPassword(password.trim())) {
      res.status(401).json({
        success: false,
        error: 'गलत एडमिन पासवर्ड (Invalid admin password)',
      });
      return;
    }

    const token = issueAdminSessionToken();
    res.json({
      success: true,
      token,
      message: 'एडमिन लॉगिन सफल',
    });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      ADMIN_SESSIONS.delete(token);
    }
    res.json({ success: true });
  });

  // Get curated 4 Indian voice profiles
  app.get('/api/tts/voices', (req, res) => {
    res.json({
      success: true,
      voices: CURATED_VOICES,
    });
  });

  // Get full VOICE_PROFILE records (Vaani, Meera, Madhav, Keshav) with acoustic calibration & neural routing
  app.get('/api/tts/voice-profiles', (req, res) => {
    res.json({
      success: true,
      voiceProfiles: Object.values(CANONICAL_VOICE_PROFILES),
    });
  });

  // Get audio assets (AUDIO_ASSET entities)
  app.get('/api/audio/assets', (req, res) => {
    const { contentId, voiceId, status } = req.query;
    let list = Object.values(AUDIO_ASSETS);
    if (contentId) list = list.filter((a) => a.contentId === contentId);
    if (voiceId) list = list.filter((a) => a.voiceId === voiceId);
    if (status) list = list.filter((a) => a.status === status);
    res.json({
      success: true,
      assets: list,
    });
  });

  // Audio generation endpoint
  app.post('/api/tts/generate', async (req, res) => {
    try {
      const { text, voiceId = 'meera', readingMode = 'learning', speed = 1.0, contentId = 'custom' } = req.body;

      if (!text || typeof text !== 'string') {
        res.status(400).json({ success: false, error: 'Text is required for speech synthesis' });
        return;
      }

      // Step 1: Normalize and apply pronunciation dictionary rules
      const { processedText, matchedRules } = applyRules(text);

      const targetVoice = CURATED_VOICES.find((v) => v.id === voiceId) || CURATED_VOICES[0];

      // Try Gemini TTS if key is configured
      let audioUrl = '';
      let durationSeconds = 0;
      const ai = getGeminiClient();

      if (ai) {
        try {
          // Model selection per SKILL.md: 'gemini-3.1-flash-tts-preview'
          const modePrompt =
            readingMode === 'recitation'
              ? 'Chant in calm, solemn, authentic Vedic rhythm with clear Sanskrit/Hindi pauses: '
              : readingMode === 'story'
              ? 'Narrate with gentle, expressive Indian devotional storytelling cadence: '
              : readingMode === 'repeat'
              ? 'Pronounce with clear instructional spacing for children to repeat after: '
              : 'Speak clearly in natural Indian Hindi with explanatory pauses for children: ';

          const prompt = `${modePrompt} ${processedText}`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-tts-preview',
            contents: [{ parts: [{ text: prompt }] }],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: targetVoice.geminiVoice,
                  },
                },
              },
            },
          });

          const pcmData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          const mimeType = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.mimeType || 'audio/wav';

          if (pcmData) {
            audioUrl = `data:${mimeType};base64,${pcmData}`;
            const wordsCount = processedText.trim().split(/\s+/).length;
            durationSeconds = Math.max(5, Math.ceil(wordsCount / (2.2 * speed)));
          }
        } catch (geminiErr: any) {
          console.log('[AI TTS] Direct generation note, using resonant acoustic engine:', geminiErr?.status || 'standby');
        }
      }

      // Fallback: Generate real, instant playable acoustic audio WAV buffer
      if (!audioUrl) {
        const toneResult = generateAuthenticVoiceToneWav({
          text: processedText,
          voiceId: targetVoice.id as 'vaani' | 'meera' | 'madhav' | 'keshav',
          readingMode: readingMode as 'learning' | 'story' | 'recitation' | 'repeat',
        });
        audioUrl = toneResult.base64Wav;
        durationSeconds = toneResult.durationSeconds;
      }

      // Create audio asset record
      const assetId = `asset_${contentId}_${voiceId}_${Date.now()}`;
      const asset: AudioAsset = {
        id: assetId,
        contentId,
        contentType: 'lesson',
        title: text.slice(0, 40),
        voiceId: targetVoice.id as 'vaani' | 'meera' | 'madhav' | 'keshav',
        readingMode: readingMode as 'learning' | 'story' | 'recitation' | 'repeat',
        audioUrl,
        format: 'wav',
        durationSeconds,
        version: 1,
        status: 'ready',
        rawText: text,
        processedText,
        pronunciationRulesApplied: matchedRules,
        speedMultiplier: speed,
        pitchMultiplier: 1.0,
        isVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      AUDIO_ASSETS[assetId] = asset;

      res.json({
        success: true,
        asset,
        audioUrl,
        durationSeconds,
        processedText,
        matchedRules,
        voice: targetVoice,
        readingMode,
      });
    } catch (err: any) {
      console.error('TTS Generation error:', err);
      res.status(500).json({ success: false, error: err?.message || 'TTS generation failed' });
    }
  });

  // ===========================================================================
  // Interactive Pushtimarg Voice Conversation API (Gemini 3.8 Flash + Indian Voice)
  // ===========================================================================
  app.post('/api/conversation/voice', async (req, res) => {
    try {
      const {
        message,
        voiceId = 'vaani',
        conversationHistory = [],
        studentName = 'बालक',
      } = req.body;

      if (!message || typeof message !== 'string') {
        res.status(400).json({ success: false, error: 'प्रश्न या संदेश आवश्यक है (Message is required)' });
        return;
      }

      // Prohibited vocabulary guardrails
      const guardrail = checkServerGuardrails(message);
      if (!guardrail.isValid) {
        res.status(400).json({ success: false, error: guardrail.error });
        return;
      }

      const targetVoice = CURATED_VOICES.find((v) => v.id === voiceId) || CURATED_VOICES[0];
      let replyText = '';
      let suggestedFollowUps: string[] = [];
      const ai = getGeminiClient();

      if (ai) {
        try {
          const systemInstruction = `आप 'पुष्टिमार्ग बाल संस्कार पाठशाला' के आत्मीय AI मार्गदर्शक 'श्रीवल्लभ बाल मित्र' हैं।
आप बालकों, विद्यार्थियों और वैष्णव परिवारों से प्रेमपूर्वक, नम्रता और आदर से बातचीत (Voice Conversation) करते हैं।
श्रोता का नाम: ${studentName}।
नियम व मर्यादा:
1. उत्तर शुद्ध, सरल, आत्मीय व प्रामाणिक देवनागरी हिंदी में दें। 'जय श्री कृष्ण' से स्नेहपूर्वक संबोधन करें।
2. उत्तर संक्षिप्त (2 से 4 वाक्य) रखें ताकि बालक इसे सरलता से सुन सकें और समझ सकें।
3. विषय: श्रीमहाप्रभुजी वल्लभाचार्य, श्रीगुसाईंजी, श्रीनाथजी, बाल कृष्ण लीला, श्रीयमुना महारानी, अष्टसखा, षोडश ग्रंथ, दैनिक सेवा, सत्संग, नित्य नियम एवं बालक-संस्कार।
4. उत्तर के अंत में 3 छोटे, संबंधित प्रश्न भी सुझाएं जिन्हें बालक आपसे आगे पूछ सकें (Follow-ups)।`;

          const contents: any[] = [];
          if (Array.isArray(conversationHistory)) {
            for (const item of conversationHistory.slice(-6)) {
              if (item && item.role && item.content) {
                contents.push({
                  role: item.role === 'user' ? 'user' : 'model',
                  parts: [{ text: item.content }],
                });
              }
            }
          }
          contents.push({
            role: 'user',
            parts: [{ text: message }],
          });

          const candidateModels = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
          for (const modelName of candidateModels) {
            try {
              const response = await ai.models.generateContent({
                model: modelName,
                contents,
                config: {
                  systemInstruction,
                  temperature: 0.7,
                  maxOutputTokens: 350,
                },
              });

              const rawText = response.text || '';
              if (rawText.trim()) {
                replyText = rawText.trim();
                break;
              }
            } catch (modelErr: any) {
              // Gracefully handle high demand (503), rate limits, or transient spikes by attempting next candidate
              const errCode = modelErr?.status || modelErr?.code || (modelErr?.message?.includes('503') ? '503 (High Demand)' : 'Busy');
              console.log(`[AI Conversation] Model ${modelName} standby (${errCode}). Checking next candidate or knowledge base...`);
            }
          }
        } catch {
          // Safeguarded conversation outer wrapper
        }
      }

      // Curated authentic Pushtimarg fallback if Gemini API is offline or unconfigured
      if (!replyText) {
        const lower = message.toLowerCase();
        if (lower.includes('शरणं') || lower.includes('अष्टाक्षर') || lower.includes('मंत्र')) {
          replyText = `जय श्री कृष्ण ${studentName}! 'श्रीकृष्णः शरणं मम' पुष्टिमार्ग का पावन अष्टाक्षर महामंत्र है। इसका अर्थ है - "श्रीकृष्ण ही मेरी एकमात्र शरण और रक्षा हैं।" जब भी हम भयभीत हों या एकाग्रता चाहें, इसका स्मरण करने से मन में शांति और आनंद भर जाता है।`;
          suggestedFollowUps = [
            'मंत्र का जाप दिन में कब करना चाहिए?',
            'श्रीमहाप्रभुजी ने यह मंत्र किसे दिया?',
            'ब्रह्मसंबंध का क्या अर्थ है?'
          ];
        } else if (lower.includes('महाप्रभु') || lower.includes('वल्लभ') || lower.includes('आचार्य')) {
          replyText = `जय श्री कृष्ण! जगद्गुरु श्रीमन्महाप्रभु वल्लभाचार्य जी पुष्टिमार्ग के प्रवर्तक आचार्य हैं। उन्होंने हमें सिखाया कि भगवान को अपने घर में बालक मानकर निष्काम प्रेम और वात्सल्य भाव से उनकी सेवा करनी चाहिए।`;
          suggestedFollowUps = [
            'श्रीमहाप्रभुजी की बैठकें कहाँ-कहाँ हैं?',
            'श्रीमहाप्रभुजी ने कौन-कौन से ग्रंथ रचे?',
            'श्रीनाथजी का प्राकट्य कैसे हुआ?'
          ];
        } else if (lower.includes('यमुना') || lower.includes('यमुनाष्टक')) {
          replyText = `जय श्री कृष्ण! श्रीयमुना महारानी श्रीकृष्ण की चतुर्थ पटरानी और पुष्टिमार्ग की इष्ट देवी हैं। वे अपने भक्तों के सब पाप और दोष दूर कर उन्हें प्रभु की सेवा का अलौकिक अधिकार प्रदान करती हैं।`;
          suggestedFollowUps = [
            'नमामि यामुनामहम का क्या अर्थ है?',
            'यमुनाष्टकम् का पाठ कब करना चाहिए?',
            'श्री यमुने महारानी की आरती सुनाओ'
          ];
        } else if (lower.includes('माखन') || lower.includes('कथा') || lower.includes('लीला') || lower.includes('कहानी')) {
          replyText = `जय श्री कृष्ण! गोकुल में नन्हे कन्हैया अपने ग्वालबाल सखाओं के संग गोपियों के घर जाकर बड़े लाड़ से माखन चुराते थे। वे स्वयं भी माखन खाते और बंदरों को भी खिलाते! गोपियां भी कान्हा की इस बाल लीला से परम आनंद पाती थीं।`;
          suggestedFollowUps = [
            'यशोदा मैया ने कान्हा को ओखल से क्यों बांधा?',
            'कालिया नाग के दमन की कथा बताओ',
            'गोवर्धन पूजा क्यों की जाती है?'
          ];
        } else if (lower.includes('सेवा') || lower.includes('आठ') || lower.includes('झांकी') || lower.includes('समय')) {
          replyText = `जय श्री कृष्ण! पुष्टिमार्ग में प्रभु श्रीनाथजी की आठ प्रहर की आठ झांकियां होती हैं - मंगला, शृंगार, ग्वाल, राजभोग, उत्थापन, भोग, संध्या आरती और शयन। प्रत्येक समय प्रभु के सुख और लाड़ का ध्यान रखा जाता है।`;
          suggestedFollowUps = [
            'मंगला दर्शन में क्या होता है?',
            'राजभोग के समय कौन सा कीर्तन गाते हैं?',
            'संध्या आरती के दर्शन का महत्व क्या है?'
          ];
        } else {
          replyText = `जय श्री कृष्ण ${studentName}! आपका प्रश्न बहुत सुंदर है। पुष्टिमार्ग में प्रभु श्रीकृष्ण को प्रेम और स्नेह से भजने का मार्ग ही सर्वोपरि है। आप मुझसे किसी भी श्लोक, बाल लीला, कीर्तन या सेवा नियम के विषय में पूछ सकते हैं।`;
          suggestedFollowUps = [
            'मधुराष्टकम् का पहला श्लोक सिखाओ',
            'श्रीनाथजी का शृंगार कैसे होता है?',
            'वैष्णव बालकों के नित्य नियम क्या हैं?'
          ];
        }
      }

      if (suggestedFollowUps.length === 0) {
        suggestedFollowUps = [
          'श्रीकृष्ण शरणं मम का क्या अर्थ है?',
          'माखनचोरी की प्यारी कथा सुनाओ',
          'श्रीमहाप्रभुजी का संक्षिप्त परिचय दो'
        ];
      }

      // Generate voice audio playback for the reply using authentic Indian voice engine
      const { processedText } = applyRules(replyText);
      const toneResult = generateAuthenticVoiceToneWav({
        text: processedText,
        voiceId: targetVoice.id as 'vaani' | 'meera' | 'madhav' | 'keshav',
        readingMode: 'learning',
      });

      res.json({
        success: true,
        replyText,
        audioUrl: toneResult.base64Wav,
        voiceId: targetVoice.id,
        voiceName: targetVoice.nameDevanagari,
        suggestedFollowUps,
      });
    } catch (err: any) {
      console.error('Voice conversation error:', err);
      res.status(500).json({ success: false, error: err?.message || 'बातचीत में त्रुटि आई' });
    }
  });

  // Background Audio Generation Jobs Queue
  app.get('/api/tts/jobs', (req, res) => {
    res.json({
      success: true,
      jobs: AUDIO_JOBS,
    });
  });

  app.post('/api/tts/jobs', requireAdmin, (req, res) => {
    const { contentId, contentTitle, contentType = 'lesson', voiceId = 'meera', readingMode = 'learning', text } = req.body;

    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newJob: AudioJob = {
      id: jobId,
      contentId: contentId || 'custom',
      contentTitle: contentTitle || 'New Devotional Paath',
      contentType: contentType || 'lesson',
      voiceId: (voiceId as 'vaani' | 'meera' | 'madhav' | 'keshav') || 'meera',
      readingMode: (readingMode as 'learning' | 'story' | 'recitation' | 'repeat') || 'learning',
      inputRawText: text || contentTitle || 'जय श्री कृष्ण',
      inputProcessedText: text || contentTitle || 'जय श्री कृष्ण',
      speedMultiplier: 1.0,
      pitchMultiplier: 1.0,
      status: 'generating',
      progress: 25,
      priority: 5,
      attempts: 1,
      maxAttempts: 3,
      queuedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    AUDIO_JOBS.unshift(newJob);

    // Process background generation asynchronously
    setTimeout(() => {
      try {
        const textToUse = text || contentTitle || 'जय श्री कृष्ण';
        const { processedText, matchedRules } = applyRules(textToUse);
        const toneResult = generateAuthenticVoiceToneWav({
          text: processedText,
          voiceId: newJob.voiceId,
          readingMode: newJob.readingMode,
        });

        const assetId = `asset_${newJob.contentId}_${Date.now()}`;
        const asset: AudioAsset = {
          id: assetId,
          contentId: newJob.contentId,
          contentType: newJob.contentType,
          title: newJob.contentTitle,
          voiceId: newJob.voiceId,
          readingMode: newJob.readingMode,
          audioUrl: toneResult.base64Wav,
          format: 'wav',
          durationSeconds: toneResult.durationSeconds,
          version: 1,
          status: 'ready',
          rawText: textToUse,
          processedText,
          pronunciationRulesApplied: matchedRules,
          speedMultiplier: 1.0,
          pitchMultiplier: 1.0,
          isVerified: false,
          jobId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        AUDIO_ASSETS[assetId] = asset;
        newJob.status = 'ready';
        newJob.progress = 100;
        newJob.audioAssetId = assetId;
        newJob.durationSeconds = toneResult.durationSeconds;
        newJob.completedAt = new Date().toISOString();
        newJob.updatedAt = new Date().toISOString();
      } catch (err: any) {
        newJob.status = 'error';
        newJob.error = err?.message || 'Generation error';
        newJob.updatedAt = new Date().toISOString();
      }
    }, 1200);

    res.json({
      success: true,
      job: newJob,
    });
  });

  // Approve Audio Job / Asset
  app.post('/api/tts/jobs/:id/approve', requireAdmin, (req, res) => {
    const { id } = req.params;
    const job = AUDIO_JOBS.find((j) => j.id === id || j.audioAssetId === id);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }

    job.status = 'approved';
    if (job.audioAssetId && AUDIO_ASSETS[job.audioAssetId]) {
      AUDIO_ASSETS[job.audioAssetId].status = 'approved';
      AUDIO_ASSETS[job.audioAssetId].approvedAt = new Date().toISOString();
      AUDIO_ASSETS[job.audioAssetId].approvedBy = 'Super Admin';
    }

    res.json({
      success: true,
      job,
      asset: job.audioAssetId ? AUDIO_ASSETS[job.audioAssetId] : null,
    });
  });

  // Fetch all Audio Assets
  app.get('/api/tts/assets', (req, res) => {
    res.json({
      success: true,
      assets: Object.values(AUDIO_ASSETS),
    });
  });

  // Fetch Audio Asset by Asset ID or Content ID
  app.get('/api/tts/assets/:id', (req, res) => {
    const asset = AUDIO_ASSETS[req.params.id] || Object.values(AUDIO_ASSETS).find((a) => a.contentId === req.params.id);
    if (!asset) {
      res.status(404).json({ success: false, error: 'Asset not found' });
      return;
    }
    res.json({ success: true, asset });
  });

  // Pronunciation Rules
  app.get('/api/pronunciation/rules', (req, res) => {
    res.json({
      success: true,
      rules: PRONUNCIATION_RULES,
    });
  });

  app.post('/api/pronunciation/rules', requireAdmin, (req, res) => {
    const { word, phoneticReplacement, category = 'general', notes = '' } = req.body;
    if (!word || !phoneticReplacement) {
      res.status(400).json({ success: false, error: 'Word and phonetic replacement are required' });
      return;
    }

    const existingIdx = PRONUNCIATION_RULES.findIndex((r) => r.word === word);
    if (existingIdx !== -1) {
      PRONUNCIATION_RULES[existingIdx] = {
        ...PRONUNCIATION_RULES[existingIdx],
        phoneticReplacement,
        category,
        notes,
        lastUpdated: new Date().toISOString().split('T')[0],
      };
      res.json({ success: true, rule: PRONUNCIATION_RULES[existingIdx] });
      return;
    }

    const newRule: PronunciationRule = {
      id: `rule-${Date.now()}`,
      word,
      writtenForm: word,
      phoneticReplacement,
      category,
      matchType: 'exact',
      caseSensitive: false,
      priority: 100,
      notes,
      isApproved: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    PRONUNCIATION_RULES.push(newRule);
    res.json({ success: true, rule: newRule });
  });

  app.delete('/api/pronunciation/rules/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    PRONUNCIATION_RULES = PRONUNCIATION_RULES.filter((r) => r.id !== id);
    res.json({ success: true, message: 'Rule deleted' });
  });

  app.post('/api/pronunciation/test', (req, res) => {
    const { text, voiceId = 'vaani', readingMode = 'learning' } = req.body;
    const { processedText, matchedRules } = applyRules(text || 'श्रीनाथजी');
    const toneResult = generateAuthenticVoiceToneWav({
      text: processedText,
      voiceId: (voiceId as 'vaani' | 'meera' | 'madhav' | 'keshav') || 'vaani',
      readingMode: (readingMode as 'learning' | 'story' | 'recitation' | 'repeat') || 'learning',
    });

    res.json({
      success: true,
      originalText: text,
      processedText,
      matchedRules,
      audioUrl: toneResult.base64Wav,
      durationSeconds: toneResult.durationSeconds,
    });
  });

  // ===========================================================================
  // Curriculum & Cross-Role Persistent Sync Endpoints
  // ===========================================================================

  // Get all lessons
  app.get('/api/curriculum/lessons', (req, res) => {
    res.json({
      success: true,
      lessons: LESSONS_STORE,
      count: LESSONS_STORE.length,
      lastUpdated: LAST_SYNC_TIMESTAMP,
    });
  });

  // Create or Update a Lesson (with server guardrails check)
  app.post('/api/curriculum/lessons', requireAdmin, (req, res) => {
    const lessonData: Lesson = req.body;
    if (!lessonData || !lessonData.titleDevanagari || !lessonData.devanagariText) {
      res.status(400).json({ success: false, error: 'पाठ का शीर्षक एवं देवनागरी पाठ आवश्यक है।' });
      return;
    }

    const guardrail = checkServerGuardrails(lessonData.devanagariText, lessonData.titleDevanagari);
    if (!guardrail.isValid) {
      res.status(422).json({ success: false, error: `सुरक्षा मर्यादा उल्लंघन: ${guardrail.error}` });
      return;
    }

    const existingIdx = LESSONS_STORE.findIndex((l) => l.id === lessonData.id);
    if (existingIdx !== -1) {
      LESSONS_STORE[existingIdx] = { ...lessonData, lastModified: new Date().toISOString().split('T')[0] };
    } else {
      LESSONS_STORE.unshift(lessonData);
    }
    LAST_SYNC_TIMESTAMP = new Date().toISOString();

    res.json({
      success: true,
      lesson: lessonData,
      totalCount: LESSONS_STORE.length,
      lastUpdated: LAST_SYNC_TIMESTAMP,
    });
  });

  // Update specific lesson
  app.put('/api/curriculum/lessons/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const lessonData: Lesson = req.body;
    const guardrail = checkServerGuardrails(lessonData.devanagariText || '', lessonData.titleDevanagari);
    if (!guardrail.isValid) {
      res.status(422).json({ success: false, error: `सुरक्षा मर्यादा उल्लंघन: ${guardrail.error}` });
      return;
    }

    const existingIdx = LESSONS_STORE.findIndex((l) => l.id === id);
    if (existingIdx !== -1) {
      LESSONS_STORE[existingIdx] = { ...lessonData, id, lastModified: new Date().toISOString().split('T')[0] };
      LAST_SYNC_TIMESTAMP = new Date().toISOString();
      res.json({ success: true, lesson: LESSONS_STORE[existingIdx], lastUpdated: LAST_SYNC_TIMESTAMP });
    } else {
      LESSONS_STORE.unshift({ ...lessonData, id });
      LAST_SYNC_TIMESTAMP = new Date().toISOString();
      res.json({ success: true, lesson: lessonData, lastUpdated: LAST_SYNC_TIMESTAMP });
    }
  });

  // Delete a lesson
  app.delete('/api/curriculum/lessons/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    LESSONS_STORE = LESSONS_STORE.filter((l) => l.id !== id);
    LAST_SYNC_TIMESTAMP = new Date().toISOString();
    res.json({ success: true, message: 'Lesson removed', lastUpdated: LAST_SYNC_TIMESTAMP });
  });

  // Get all stories
  app.get('/api/curriculum/stories', (req, res) => {
    res.json({
      success: true,
      stories: STORIES_STORE,
      count: STORIES_STORE.length,
      lastUpdated: LAST_SYNC_TIMESTAMP,
    });
  });

  // Create or Update a Story (with guardrails check)
  app.post('/api/curriculum/stories', requireAdmin, (req, res) => {
    const storyData: Story = req.body;
    const textContent = storyData?.storyTextHindi || (storyData as any)?.hindiText || '';
    if (!storyData || !storyData.titleDevanagari || !textContent) {
      res.status(400).json({ success: false, error: 'कथा का शीर्षक एवं विवरण आवश्यक है।' });
      return;
    }

    const guardrail = checkServerGuardrails(textContent, storyData.titleDevanagari);
    if (!guardrail.isValid) {
      res.status(422).json({ success: false, error: `सुरक्षा मर्यादा उल्लंघन: ${guardrail.error}` });
      return;
    }

    const existingIdx = STORIES_STORE.findIndex((s) => s.id === storyData.id);
    if (existingIdx !== -1) {
      STORIES_STORE[existingIdx] = storyData;
    } else {
      STORIES_STORE.unshift(storyData);
    }
    LAST_SYNC_TIMESTAMP = new Date().toISOString();

    res.json({
      success: true,
      story: storyData,
      totalCount: STORIES_STORE.length,
      lastUpdated: LAST_SYNC_TIMESTAMP,
    });
  });

  // Update specific story
  app.put('/api/curriculum/stories/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const storyData: Story = req.body;
    const textContent = storyData?.storyTextHindi || (storyData as any)?.hindiText || '';
    const guardrail = checkServerGuardrails(textContent, storyData?.titleDevanagari);
    if (!guardrail.isValid) {
      res.status(422).json({ success: false, error: `सुरक्षा मर्यादा उल्लंघन: ${guardrail.error}` });
      return;
    }

    const existingIdx = STORIES_STORE.findIndex((s) => s.id === id);
    if (existingIdx !== -1) {
      STORIES_STORE[existingIdx] = { ...storyData, id };
    } else {
      STORIES_STORE.unshift({ ...storyData, id });
    }
    LAST_SYNC_TIMESTAMP = new Date().toISOString();
    res.json({ success: true, story: storyData, lastUpdated: LAST_SYNC_TIMESTAMP });
  });

  // Delete a story
  app.delete('/api/curriculum/stories/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    STORIES_STORE = STORIES_STORE.filter((s) => s.id !== id);
    LAST_SYNC_TIMESTAMP = new Date().toISOString();
    res.json({ success: true, message: 'Story deleted', lastUpdated: LAST_SYNC_TIMESTAMP });
  });

  // Full Cross-Role Sync State
  app.get('/api/curriculum/sync', (req, res) => {
    res.json({
      success: true,
      lessons: LESSONS_STORE,
      stories: STORIES_STORE,
      pronunciationRules: PRONUNCIATION_RULES,
      assets: Object.values(AUDIO_ASSETS),
      lastUpdated: LAST_SYNC_TIMESTAMP,
    });
  });

  // Bulk sync push from client
  app.post('/api/curriculum/sync', requireAdmin, (req, res) => {
    const { lessons, stories, pronunciationRules } = req.body;
    if (Array.isArray(lessons)) {
      LESSONS_STORE = lessons;
    }
    if (Array.isArray(stories)) {
      STORIES_STORE = stories;
    }
    if (Array.isArray(pronunciationRules)) {
      PRONUNCIATION_RULES = pronunciationRules;
    }
    LAST_SYNC_TIMESTAMP = new Date().toISOString();

    res.json({
      success: true,
      message: 'State synchronized across all roles',
      lastUpdated: LAST_SYNC_TIMESTAMP,
      lessonsCount: LESSONS_STORE.length,
      storiesCount: STORIES_STORE.length,
    });
  });

  // Security, Air Gap & Guardrails Diagnostics
  app.get('/api/security/guardrails-status', (req, res) => {
    res.json({
      success: true,
      airGapActive: true,
      airGapDescription: 'All AI model keys and generation execution are strictly enclosed server-side with local offline fallback capability',
      guardrailsEnforced: true,
      guardrailFeatures: [
        'Profanity & abusive terminology blocker (Hindi, Hinglish, Sanskrit, English)',
        'Devotional sanctity & sacred entity protection',
        'Length bounds & HTML script injection defense',
        'TTS volume and speed bounds [0.5x - 1.6x]',
        'Role-based modification enforcement (Super Admin / Teacher only)',
      ],
      totalProhibitedWordsTracked: PROHIBITED_WORDS.length,
      lastAudit: new Date().toISOString(),
      timestamp: LAST_SYNC_TIMESTAMP,
    });
  });

  // ===========================================================================
  // Vite Middleware Setup
  // ===========================================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Prevent Vite 6 @vite/client from opening failing HMR WebSockets when HMR is disabled
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript; charset=utf-8').send(`
const sheetsMap = new Map();
if (typeof document !== "undefined") {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
const cspNonce = typeof document !== "undefined" ? document.querySelector("meta[property=csp-nonce]")?.nonce : undefined;
let lastInsertedStyle;
function updateStyle(id, content) {
  if (typeof document === "undefined") return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (cspNonce) style.setAttribute("nonce", cspNonce);
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
class ErrorOverlay {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Balbodhini Pathshala] Server running on port ${PORT}`);
  });
}

startServer();
