-- =============================================================================
-- Balbodhini Pathshala - Relational Database Schema (PostgreSQL / Cloud SQL)
-- Supported Entities:
--   1. VOICE_PROFILES (Vaani, Meera, Madhav, Keshav)
--   2. PRONUNCIATION_RULES (Pushtimarg & Sanskrit phonetic correction dictionary)
--   3. AUDIO_ASSETS (Canonical verified devotional audio deliverables)
--   4. AUDIO_JOBS (Asynchronous TTS synthesis queue)
-- =============================================================================

-- Clean start (optional drop in migration scripts)
-- DROP TABLE IF EXISTS audio_jobs CASCADE;
-- DROP TABLE IF EXISTS audio_assets CASCADE;
-- DROP TABLE IF EXISTS pronunciation_rules CASCADE;
-- DROP TABLE IF EXISTS voice_profiles CASCADE;

-- -----------------------------------------------------------------------------
-- 0. Custom Enum Types
-- -----------------------------------------------------------------------------

DO $$ BEGIN
    CREATE TYPE voice_gender_enum AS ENUM ('female', 'male');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE reading_mode_enum AS ENUM ('learning', 'story', 'recitation', 'repeat');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE audio_content_type_enum AS ENUM ('lesson', 'story', 'daily_shlok', 'panchang', 'kirtan', 'custom');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE audio_status_enum AS ENUM ('pending', 'generating', 'ready', 'approved', 'error', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE audio_job_status_enum AS ENUM ('pending', 'generating', 'ready', 'approved', 'error', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE pronunciation_category_enum AS ENUM (
        'pushtimarg_names',
        'shloka_stotra',
        'braj_bhasha',
        'leela_places',
        'seva_terminology',
        'general'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE pronunciation_match_type_enum AS ENUM ('exact', 'word_boundary', 'regex', 'contains');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- -----------------------------------------------------------------------------
-- 1. Table: VOICE_PROFILES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS voice_profiles (
    id VARCHAR(50) PRIMARY KEY, -- 'vaani', 'meera', 'madhav', 'keshav'
    name_devanagari VARCHAR(100) NOT NULL,
    name_english VARCHAR(100) NOT NULL,
    title_devanagari VARCHAR(150) NOT NULL,
    title_english VARCHAR(150) NOT NULL,
    gender VARCHAR(20) NOT NULL CHECK (gender IN ('female', 'male')),
    role VARCHAR(200) NOT NULL,
    character_description TEXT NOT NULL,
    best_suited_for TEXT NOT NULL,
    recommended_mode VARCHAR(50) NOT NULL DEFAULT 'learning' CHECK (recommended_mode IN ('learning', 'story', 'recitation', 'repeat')),
    supported_modes JSONB NOT NULL DEFAULT '["learning", "story", "recitation", "repeat"]'::jsonb,
    
    -- Acoustic Calibration Parameters
    pitch_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00 CHECK (pitch_multiplier > 0.3 AND pitch_multiplier < 2.0),
    rate_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00 CHECK (rate_multiplier > 0.4 AND rate_multiplier < 2.0),
    volume_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00 CHECK (volume_multiplier > 0 AND volume_multiplier <= 1.5),
    sample_rate_hz INTEGER NOT NULL DEFAULT 22050,
    
    -- Neural TTS Routing
    provider VARCHAR(50) NOT NULL DEFAULT 'google_gemini',
    gemini_voice VARCHAR(100) NOT NULL,
    neural_voice_id VARCHAR(100) NOT NULL,
    browser_fallback_matches JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Sample Audition
    sample_phrase_devanagari TEXT NOT NULL,
    sample_phrase_english TEXT,
    sample_audio_url TEXT,
    sample_duration_seconds INTEGER DEFAULT 7,
    
    -- Administration & Status
    is_curated BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voice_profiles_active ON voice_profiles(is_active, sort_order);

-- -----------------------------------------------------------------------------
-- 2. Table: PRONUNCIATION_RULES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pronunciation_rules (
    id VARCHAR(100) PRIMARY KEY,
    word VARCHAR(255) NOT NULL, -- Canonical Devanagari word (e.g. 'श्रीनाथजी')
    written_form VARCHAR(255),
    phonetic_replacement TEXT NOT NULL, -- Syllable-spaced replacement (e.g. 'श्री नाथ जी')
    ipa VARCHAR(255), -- International Phonetic Alphabet representation
    category VARCHAR(50) NOT NULL DEFAULT 'general' CHECK (
        category IN ('pushtimarg_names', 'shloka_stotra', 'braj_bhasha', 'leela_places', 'seva_terminology', 'general')
    ),
    
    -- Scoping: specific voice personas or reading modes (NULL or empty JSONB means applies to all)
    applicable_voice_ids JSONB DEFAULT '[]'::jsonb,
    applicable_reading_modes JSONB DEFAULT '[]'::jsonb,
    
    match_type VARCHAR(30) NOT NULL DEFAULT 'exact' CHECK (match_type IN ('exact', 'word_boundary', 'regex', 'contains')),
    case_sensitive BOOLEAN NOT NULL DEFAULT FALSE,
    priority INTEGER NOT NULL DEFAULT 100, -- Higher number executes first
    
    notes TEXT,
    reference_audio_url TEXT,
    
    -- Approval Workflow
    is_approved BOOLEAN NOT NULL DEFAULT TRUE,
    approved_by VARCHAR(150),
    approved_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE INDEX IF NOT EXISTS idx_pronunciation_rules_word ON pronunciation_rules(word);
CREATE INDEX IF NOT EXISTS idx_pronunciation_rules_category ON pronunciation_rules(category, is_approved);
CREATE INDEX IF NOT EXISTS idx_pronunciation_rules_priority ON pronunciation_rules(priority DESC);

-- -----------------------------------------------------------------------------
-- 3. Table: AUDIO_ASSETS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audio_assets (
    id VARCHAR(150) PRIMARY KEY,
    content_id VARCHAR(100) NOT NULL,
    content_type VARCHAR(50) NOT NULL CHECK (
        content_type IN ('lesson', 'story', 'daily_shlok', 'panchang', 'kirtan', 'custom')
    ),
    title VARCHAR(255) NOT NULL,
    voice_id VARCHAR(50) NOT NULL REFERENCES voice_profiles(id) ON UPDATE CASCADE,
    reading_mode VARCHAR(50) NOT NULL CHECK (
        reading_mode IN ('learning', 'story', 'recitation', 'repeat')
    ),
    
    -- Audio Payload
    audio_url TEXT NOT NULL,
    storage_path VARCHAR(500),
    format VARCHAR(20) NOT NULL DEFAULT 'wav' CHECK (format IN ('wav', 'mp3', 'ogg', 'aac')),
    duration_seconds NUMERIC(8, 2) NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
    file_size_bytes BIGINT,
    sample_rate_hz INTEGER DEFAULT 22050,
    channels SMALLINT DEFAULT 1,
    bitrate_kbps INTEGER,
    
    -- Versioning & State
    version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
    status VARCHAR(30) NOT NULL DEFAULT 'ready' CHECK (
        status IN ('pending', 'generating', 'ready', 'approved', 'error', 'archived')
    ),
    
    -- Text & Hash for Caching
    text_hash VARCHAR(64),
    raw_text TEXT,
    processed_text TEXT,
    pronunciation_rules_applied JSONB DEFAULT '[]'::jsonb,
    
    speed_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
    pitch_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
    
    -- Verification & Governance
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_by VARCHAR(150),
    verified_at TIMESTAMPTZ,
    approved_by VARCHAR(150),
    approved_at TIMESTAMPTZ,
    
    -- Link to Originating Audio Job
    job_id VARCHAR(100),
    
    -- Metadata (scripture, author, raga, chhand, tags)
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audio_assets_content ON audio_assets(content_id, content_type);
CREATE INDEX IF NOT EXISTS idx_audio_assets_voice ON audio_assets(voice_id, reading_mode);
CREATE INDEX IF NOT EXISTS idx_audio_assets_status ON audio_assets(status);
CREATE INDEX IF NOT EXISTS idx_audio_assets_text_hash ON audio_assets(text_hash);

-- -----------------------------------------------------------------------------
-- 4. Table: AUDIO_JOBS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audio_jobs (
    id VARCHAR(100) PRIMARY KEY,
    content_id VARCHAR(100) NOT NULL,
    content_title VARCHAR(255) NOT NULL,
    content_type VARCHAR(50) NOT NULL DEFAULT 'lesson' CHECK (
        content_type IN ('lesson', 'story', 'daily_shlok', 'panchang', 'kirtan', 'custom')
    ),
    
    voice_id VARCHAR(50) NOT NULL REFERENCES voice_profiles(id) ON UPDATE CASCADE,
    reading_mode VARCHAR(50) NOT NULL DEFAULT 'learning' CHECK (
        reading_mode IN ('learning', 'story', 'recitation', 'repeat')
    ),
    
    input_raw_text TEXT NOT NULL,
    input_processed_text TEXT,
    
    speed_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
    pitch_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
    
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'generating', 'ready', 'approved', 'error', 'cancelled')
    ),
    progress SMALLINT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    priority SMALLINT NOT NULL DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),
    
    attempts SMALLINT NOT NULL DEFAULT 0,
    max_attempts SMALLINT NOT NULL DEFAULT 3,
    error_message TEXT,
    
    -- Deliverable Reference
    audio_asset_id VARCHAR(150) REFERENCES audio_assets(id) ON DELETE SET NULL,
    duration_seconds NUMERIC(8, 2),
    audio_url TEXT,
    pronunciation_rules_matched JSONB DEFAULT '[]'::jsonb,
    
    -- Execution Timings
    queued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    
    created_by VARCHAR(150) DEFAULT 'system',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audio_jobs_status_priority ON audio_jobs(status, priority DESC, queued_at ASC);
CREATE INDEX IF NOT EXISTS idx_audio_jobs_content ON audio_jobs(content_id, voice_id);

-- -----------------------------------------------------------------------------
-- Initial Seed Data: 4 Curated Indian Voice Profiles (Vaani, Meera, Madhav, Keshav)
-- -----------------------------------------------------------------------------

INSERT INTO voice_profiles (
    id,
    name_devanagari,
    name_english,
    title_devanagari,
    title_english,
    gender,
    role,
    character_description,
    best_suited_for,
    recommended_mode,
    supported_modes,
    pitch_multiplier,
    rate_multiplier,
    volume_multiplier,
    sample_rate_hz,
    provider,
    gemini_voice,
    neural_voice_id,
    browser_fallback_matches,
    sample_phrase_devanagari,
    sample_phrase_english,
    sample_duration_seconds,
    is_curated,
    is_active,
    is_default,
    sort_order
) VALUES
(
    'vaani',
    'वाणी',
    'Vaani',
    'वाणी (शिक्षिका स्वर)',
    'Vaani (Female Teacher)',
    'female',
    'Warm, soft, natural Indian female, teacher-like, patient, friendly for children',
    'Warm and patient Indian female voice with clear Hindi pronunciation, ideal for children learning new shlokas, word meanings, and step-by-step recitation.',
    'Lessons, explanations, children’s learning, repeat-after-me activities, grammatical breakdown',
    'learning',
    '["learning", "repeat", "story", "recitation"]'::jsonb,
    1.15,
    0.92,
    1.00,
    22050,
    'google_gemini',
    'Kore',
    'hi-IN-Neural2-A',
    '["kalpana", "vani", "veena", "swara", "female", "hi-in"]'::jsonb,
    'जय श्री कृष्ण प्यारे बच्चों! आज की कक्षा में हम सरल शब्दों में पाठ समझेंगे। शुद्ध उच्चारण के साथ दोहराएँ।',
    'Jai Shri Krishna pyaare bachhon! Aaj ki kaksha mein hum saral shabdon mein paath samjhenge.',
    7,
    TRUE,
    TRUE,
    TRUE,
    1
),
(
    'meera',
    'मीरा',
    'Meera',
    'मीरा (कथा शैली)',
    'Meera (Female Storyteller)',
    'female',
    'Calm, gentle, devotional, expressive, Indian storyteller',
    'Gentle, maternal, and emotionally resonant Indian female voice. Conveys the sweetness of Krishna Bal-leela, Mahaprabhuji varta, and bhakti narrative with natural warmth.',
    'Devotional stories, Krishna Bal-leela, Mahaprabhuji varta, character and value tales, bedtime katha',
    'story',
    '["story", "learning", "recitation"]'::jsonb,
    1.05,
    0.88,
    1.00,
    22050,
    'google_gemini',
    'Aoede',
    'hi-IN-Neural2-C',
    '["meera", "swara", "lekha", "female", "hi-in"]'::jsonb,
    'जय श्री कृष्ण प्यारे बच्चों! आओ आज हम सब मिलकर श्रीनाथ जी की एक परम पावन व सुंदर बाल लीला कथा सुनते हैं।',
    'Jai Shri Krishna pyaare bachhon! Aao aaj hum sab milkar Shrinathji ki ek sundar baal leela katha sunte hain.',
    8,
    TRUE,
    TRUE,
    FALSE,
    2
),
(
    'madhav',
    'माधव',
    'Madhav',
    'माधव (शिक्षक स्वर)',
    'Madhav (Male Educator)',
    'male',
    'Natural Indian male, warm, clear, patient, teacher-like, medium depth',
    'Articulate, clear, and steady Indian male voice with natural clarity. Balances disciplined instruction with encouraging warmth.',
    'Lessons, explanations, educational curriculum, general narration, discipline and history',
    'learning',
    '["learning", "recitation", "repeat", "story"]'::jsonb,
    0.82,
    0.90,
    1.00,
    22050,
    'google_gemini',
    'Fenrir',
    'hi-IN-Neural2-B',
    '["madhav", "madhur", "hemant", "male", "hi-in"]'::jsonb,
    'जय श्री कृष्ण! आज के इस पाठ में हम शब्दार्थ, भावार्थ और पुष्टिमार्गीय सिद्धांतों का सरल अध्ययन करेंगे।',
    'Jai Shri Krishna! Aaj ke is paath mein hum shabdaarth, bhaavaarth aur pushtimargiya siddhanto ka adhyayan karenge.',
    7,
    TRUE,
    TRUE,
    FALSE,
    3
),
(
    'keshav',
    'केशव',
    'Keshav',
    'केशव (स्तोत्र वाचक)',
    'Keshav (Male Devotional Reciter)',
    'male',
    'Calm, slightly deeper Indian male voice, devotional, peaceful, respectful',
    'Traditional, resonant, and solemn Indian male baritone. Recites Sanskrit stotras, Yamunashtakam, and Mangalacharan with sacred serenity and strict metrical rhythm.',
    'Shlokas, stotras, Mangalacharan, Yamunashtakam, Nitya Niyam, solemn devotional recitation',
    'recitation',
    '["recitation", "repeat", "learning"]'::jsonb,
    0.68,
    0.82,
    1.00,
    22050,
    'google_gemini',
    'Charon',
    'hi-IN-Neural2-D',
    '["keshav", "acharya", "vallabh", "male", "hi-in"]'::jsonb,
    'श्री वल्लभाधीश की जय। नमामि यमुनामहं सकलसिद्धिहेतुं मुदा मुरारिपदपङ्कजस्फुरदमन्दरेणुत्कषाम्।',
    'Shri Vallabhadhisha ki Jai. Namami Yamunam-aham sakala-siddhi-hetum muda Murari-pada-pankaja...',
    9,
    TRUE,
    TRUE,
    FALSE,
    4
)
ON CONFLICT (id) DO UPDATE SET
    name_devanagari = EXCLUDED.name_devanagari,
    name_english = EXCLUDED.name_english,
    title_devanagari = EXCLUDED.title_devanagari,
    title_english = EXCLUDED.title_english,
    character_description = EXCLUDED.character_description,
    best_suited_for = EXCLUDED.best_suited_for,
    recommended_mode = EXCLUDED.recommended_mode,
    pitch_multiplier = EXCLUDED.pitch_multiplier,
    rate_multiplier = EXCLUDED.rate_multiplier,
    gemini_voice = EXCLUDED.gemini_voice,
    updated_at = NOW();

-- -----------------------------------------------------------------------------
-- Initial Seed Data: Core Pushtimarg Pronunciation Rules
-- -----------------------------------------------------------------------------

INSERT INTO pronunciation_rules (
    id,
    word,
    written_form,
    phonetic_replacement,
    ipa,
    category,
    priority,
    notes,
    is_approved,
    approved_by,
    approved_at
) VALUES
('rule-shrinathji', 'श्रीनाथजी', 'श्रीनाथजी', 'श्री नाथ जी', '/ʃriː nɑːtʰ dʒiː/', 'pushtimarg_names', 200, 'पुष्टिमार्ग के प्रधान इष्टदेव (देवदमन श्रीनाथजी)', TRUE, 'Acharya Parishad', NOW()),
('rule-shrithakurji', 'श्रीठाकुरजी', 'श्रीठाकुरजी', 'श्री ठाकुर जी', '/ʃriː tʰɑːkʊr dʒiː/', 'pushtimarg_names', 190, 'सेवा स्वरूप बालकृष्ण लाल', TRUE, 'Acharya Parishad', NOW()),
('rule-mahaprabhuji', 'श्रीमन्महाप्रभुजी', 'श्रीमन्महाप्रभुजी', 'श्रीमन महाप्रभु जी', '/ʃriː mən məhɑːprəbʱuː dʒiː/', 'pushtimarg_names', 195, 'आद्य जगद्गुरु श्रीवल्लभाचार्य महाप्रभुजी', TRUE, 'Acharya Parishad', NOW()),
('rule-vallabhacharya', 'श्रीवल्लभाचार्यजी', 'श्रीवल्लभाचार्यजी', 'श्री वल्लभाचार्य जी', '/ʃriː ʋəlləbʱɑːtʃɑːrjə dʒiː/', 'pushtimarg_names', 185, 'पुष्टिमार्ग प्रवर्तक', TRUE, 'Acharya Parishad', NOW()),
('rule-gusaainji', 'श्रीगुसाईंजी', 'श्रीगुसाईंजी', 'श्री गुसाईं जी', '/ʃriː ɡʊsɑːiː dʒiː/', 'pushtimarg_names', 180, 'श्रीविट्ठलनाथजी प्रभुचरण', TRUE, 'Acharya Parishad', NOW()),
('rule-yamunaji', 'श्रीयमुनाजी', 'श्रीयमुनाजी', 'श्री यमुना जी', '/ʃriː jəmʊnɑː dʒiː/', 'pushtimarg_names', 180, 'पुष्टिमार्ग की चतुर्थ पटरानी एवं कृपामयी स्वामिनी', TRUE, 'Acharya Parishad', NOW()),
('rule-girirajji', 'श्रीगिरिराजजी', 'श्रीगिरिराजजी', 'श्री गिरिराज जी', '/ʃriː ɡɪrɪrɑːdʒ dʒiː/', 'pushtimarg_names', 175, 'श्री गोवर्धन पर्वत', TRUE, 'Acharya Parishad', NOW()),
('rule-navneetpriyaji', 'नवनीतप्रियाजी', 'नवनीतप्रियाजी', 'नवनीत प्रिया जी', '/nəʋniːt prɪjɑː dʒiː/', 'pushtimarg_names', 170, 'श्री महाप्रभुजी के गृह सेवित स्वरूप', TRUE, 'Acharya Parishad', NOW()),
('rule-yamunashtakam', 'यमुनाष्टकम्', 'यमुनाष्टकम्', 'यमुना अष्टकम्', '/jəmʊnɑː ɑːʃtəkəm/', 'shloka_stotra', 160, 'श्री महाप्रभुजी विरचित अष्टपदी स्तोत्र', TRUE, 'Acharya Parishad', NOW()),
('rule-madhurashtakam', 'मधुराष्टकम्', 'मधुराष्टकम्', 'मधुर अष्टकम्', '/mədʱʊr ɑːʃtəkəm/', 'shloka_stotra', 160, 'अधरं मधुरं वदनं मधुरम्', TRUE, 'Acharya Parishad', NOW()),
('rule-mangalacharanam', 'मंगलाचरणम्', 'मंगलाचरणम्', 'मङ्गलाचरणम्', '/məŋɡəlɑːtʃərəɳəm/', 'shloka_stotra', 160, 'शुद्ध अनुस्वार व पञ्चमाक्षर उच्चारण', TRUE, 'Acharya Parishad', NOW())
ON CONFLICT (id) DO UPDATE SET
    phonetic_replacement = EXCLUDED.phonetic_replacement,
    notes = EXCLUDED.notes,
    updated_at = NOW();
