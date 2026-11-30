// =============================================================================
// Balbodhini Pathshala - Content Guardrails & Child Safety Engine
// Enforcing Devotional Sanctity & DPDP Act 2023 (Child Data Protection)
// =============================================================================

export interface DPDPValidationResult {
  isCompliant: boolean;
  piiViolations: string[];
  piiRedactedText: string;
  detectedTypes: ('aadhaar' | 'phone' | 'email' | 'pan' | 'financial' | 'telemetry_tracker')[];
}

export interface GuardrailValidationResult {
  isValid: boolean;
  violations: string[];
  warnings: string[];
  sanitizedText: string;
  dpdpCompliance?: DPDPValidationResult;
}

/**
 * Validates text against the Digital Personal Data Protection (DPDP) Act, 2023.
 * Enforces Section 9 (Processing of personal data of children, strict ban on
 * behavioral tracking, targeted advertising, and PII exfiltration).
 */
export function validateDPDPCompliance(text: string): DPDPValidationResult {
  const piiViolations: string[] = [];
  const detectedTypes: ('aadhaar' | 'phone' | 'email' | 'pan' | 'financial' | 'telemetry_tracker')[] = [];
  let redacted = text;

  if (!text) {
    return { isCompliant: true, piiViolations: [], piiRedactedText: '', detectedTypes: [] };
  }

  // 1. Aadhaar Card Pattern (12 digits with optional spaces or hyphens)
  const aadhaarRegex = /\b[2-9]\d{3}[\s-]?[0-9]{4}[\s-]?[0-9]{4}\b/g;
  if (aadhaarRegex.test(text)) {
    piiViolations.push(
      'DPDP Act 2023 (Sec 9) उल्लंघन: आधार संख्या (Aadhaar Number) का उल्लेख प्रतिबंधित है। बालकों का व्यक्तिगत पहचान डेटा सुरक्षित रखा जाना अनिवार्य है।'
    );
    detectedTypes.push('aadhaar');
    redacted = redacted.replace(aadhaarRegex, '[आधार संख्या सुरक्षित / REDACTED]');
  }

  // 2. Indian Mobile Number (10 digits starting with 6-9 with optional +91/0)
  const phoneRegex = /\b(?:\+91[\-\s]?|0)?[6-9]\d{9}\b/g;
  if (phoneRegex.test(text)) {
    piiViolations.push(
      'DPDP Act 2023 उल्लंघन: व्यक्तिगत मोबाइल संख्या (Phone Number) सम्मिलित है। बालकों के संपर्क डेटा की गोपनीयता आवश्यक है।'
    );
    detectedTypes.push('phone');
    redacted = redacted.replace(phoneRegex, '[फ़ोन नंबर सुरक्षित / REDACTED]');
  }

  // 3. Email Address Pattern
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  if (emailRegex.test(text)) {
    piiViolations.push(
      'DPDP Act 2023 उल्लंघन: व्यक्तिगत ईमेल पता (Email Address) शामिल है। बालकों का संपर्क विवरण सार्वजनिक नहीं किया जा सकता।'
    );
    detectedTypes.push('email');
    redacted = redacted.replace(emailRegex, '[ईमेल सुरक्षित / REDACTED]');
  }

  // 4. PAN Card Pattern (5 letters, 4 digits, 1 letter)
  const panRegex = /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/g;
  if (panRegex.test(text)) {
    piiViolations.push('DPDP Act 2023 उल्लंघन: पैन कार्ड (PAN Card) व्यक्तिगत पहचान संख्या प्रतिबंधित है।');
    detectedTypes.push('pan');
    redacted = redacted.replace(panRegex, '[पैन नंबर सुरक्षित / REDACTED]');
  }

  // 5. Financial / Credit-Debit Card patterns (16 digits)
  const cardRegex = /\b(?:\d{4}[-\s]?){3}\d{4}\b/g;
  if (cardRegex.test(text)) {
    piiViolations.push('DPDP Act 2023 व वित्तीय गोपनीयता: वित्तीय कार्ड संख्या प्रतिबंधित है।');
    detectedTypes.push('financial');
    redacted = redacted.replace(cardRegex, '[वित्तीय डेटा सुरक्षित / REDACTED]');
  }

  // 6. External Telemetry / Ad Tracking Scripts (Prohibited under DPDP Sec 9(2) - behavioral monitoring of children)
  const telemetryRegex = /(?:google-analytics|googletagmanager|fbq\(|pixel|trackEvent|mixpanel|hotjar|adservice|doubleclick)/i;
  if (telemetryRegex.test(text)) {
    piiViolations.push(
      'DPDP Act 2023 (Sec 9.2) उल्लंघन: बालकों के व्यवहार पर नज़र रखने वाले तीसरे पक्ष के ट्रैकर या टेलीमेट्री कोड पूर्णतः वर्जित हैं (Zero Behavioral Tracking).'
    );
    detectedTypes.push('telemetry_tracker');
    redacted = redacted.replace(telemetryRegex, '[ट्रैकर अवरुद्ध / BLOCKED]');
  }

  return {
    isCompliant: piiViolations.length === 0,
    piiViolations,
    piiRedactedText: redacted,
    detectedTypes,
  };
}

// Prohibited terms across Hindi, Sanskrit, Hinglish, and English
// Includes abusive words, derogatory language, disrespectful references to deities/gurus
export const PROHIBITED_DEVOTIONAL_TERMS = [
  // Profanity & Vulgarity (English & Hinglish)
  'abuse', 'bastard', 'bitch', 'idiot', 'stupid', 'curse', 'kill', 'hate',
  'saala', 'kamina', 'haram', 'ganda', 'paapi', 'kutta', 'bewakoof', 'chirkut',
  
  // Derogatory / Disrespectful slurs against sacred traditions
  'dhong', 'pakhand', 'dhongi', 'fake god', 'andha vishwas', 'andhavishwas',
  'fraud', 'dhoka', 'loot', 'paakhand', 'asatyavadi',
];

export const PROHIBITED_WORDS = PROHIBITED_DEVOTIONAL_TERMS;

// Sacred terms that must always be treated with devotion and respect
export const SACRED_ENTITIES = [
  'श्रीनाथजी', 'श्रीकृष्ण', 'कृष्ण', 'श्रीयमुनाजी', 'यमुनाजी', 'महाप्रभुजी',
  'वल्लभाचार्य', 'गोपीनाथजी', 'श्रीगुसाईंजी', 'विट्ठलनाथ', 'गिरिराज',
  'श्रीमद्भागवत', 'यमुनाष्टक', 'मधुराष्टक', 'राधाजी', 'नवनीतप्रियाजी'
];

// Disrespectful prefixes or suffixes
const DISRESPECTFUL_MODIFIERS = [
  'मूर्ख', 'झूठा', 'धूर्त', 'पाखंडी', 'बुरा', 'खराब', 'अधर्म', 'अपमान'
];

/**
 * Validates text content submitted by administrators or users against
 * child safety, devotional sanctity, and formatting guardrails.
 */
export function validateDevotionalContent(
  text: string,
  title?: string
): GuardrailValidationResult {
  const violations: string[] = [];
  const warnings: string[] = [];

  const combinedText = `${title || ''} ${text || ''}`.trim();

  // 1. Emptiness check
  if (!text || text.trim().length === 0) {
    violations.push('सामग्री रिक्त नहीं हो सकती (Content cannot be empty).');
    return { isValid: false, violations, warnings, sanitizedText: '' };
  }

  // 2. Minimum length check for meaningful lessons
  if (text.trim().length < 5) {
    violations.push('सामग्री बहुत छोटी है (Content must be at least 5 characters).');
  }

  // 3. Maximum length bounds (prevents denial of service / memory overflow)
  if (text.length > 20000) {
    violations.push('सामग्री 20,000 अक्षरों से अधिक नहीं हो सकती (Content exceeds maximum 20,000 characters).');
  }

  const lowerText = combinedText.toLowerCase();

  // 4. Check for prohibited/abusive vocabulary
  for (const badWord of PROHIBITED_WORDS) {
    const regex = new RegExp(`\\b${badWord}\\b`, 'i');
    if (regex.test(lowerText) || lowerText.includes(badWord)) {
      violations.push(`अनुपयुक्त या अमर्यादित शब्द वर्जित है: "${badWord}" (Inappropriate word blocked).`);
    }
  }

  // 5. Check for disrespectful pairings with sacred entities
  for (const entity of SACRED_ENTITIES) {
    if (combinedText.includes(entity)) {
      for (const modifier of DISRESPECTFUL_MODIFIERS) {
        if (combinedText.includes(`${modifier} ${entity}`) || combinedText.includes(`${entity} ${modifier}`)) {
          violations.push(
            `धार्मिक मर्यादा उल्लंघन: पवित्र स्वरूप "${entity}" के साथ अनुचित शब्द "${modifier}" स्वीकार्य नहीं है।`
          );
        }
      }
    }
  }

  // 6. Check for malicious script / HTML injection
  if (/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi.test(combinedText) || /javascript:/i.test(combinedText)) {
    violations.push('असुरक्षित स्क्रिप्ट या कोड टैग वर्जित हैं (Script injection detected and blocked).');
  }

  // 7. DPDP Act 2023 Compliance & PII Guardrail Check (Section 9: Child Data Protection)
  const dpdpResult = validateDPDPCompliance(combinedText);
  if (!dpdpResult.isCompliant) {
    violations.push(...dpdpResult.piiViolations);
  }

  // 8. Devanagari script presence warning for devotional curriculum
  const devanagariRegex = /[\u0900-\u097F]/;
  if (!devanagariRegex.test(combinedText)) {
    warnings.push('पाठ में देवनागरी लिपि नहीं मिली। पुष्टिमार्गीय पाठ हेतु देवनागरी अनुशंसित है।');
  }

  // 9. Sanitization: Strip dangerous HTML tags & redact PII while preserving devotional text
  let sanitizedText = text
    .replace(/<[^>]*>?/gm, '') // Remove HTML tags
    .replace(/\s{3,}/g, '  ')   // Normalize excessive whitespace
    .trim();

  // If PII was detected, redact it in the sanitized output as well
  if (!dpdpResult.isCompliant) {
    sanitizedText = validateDPDPCompliance(sanitizedText).piiRedactedText;
  }

  return {
    isValid: violations.length === 0,
    violations,
    warnings,
    sanitizedText,
    dpdpCompliance: dpdpResult,
  };
}

/**
 * Validates audio generation parameters against safety guardrails
 */
export function validateAudioGenerationParams(params: {
  text: string;
  voiceId: string;
  readingMode: string;
  speed?: number;
}): { isValid: boolean; error?: string } {
  if (!params.text || !params.text.trim()) {
    return { isValid: false, error: 'ऑडियो निर्माण हेतु पाठ आवश्यक है (Text is required for TTS).' };
  }

  if (params.text.length > 6000) {
    return {
      isValid: false,
      error: `पाठ की लंबाई (${params.text.length}) अधिकतम सुरक्षित सीमा (6000 अक्षर) से अधिक है। कृपया पाठ को छोटे खंडों में बाँटें।`,
    };
  }

  const validVoices = ['vaani', 'meera', 'madhav', 'keshav'];
  if (!validVoices.includes(params.voiceId)) {
    return { isValid: false, error: `अमान्य स्वर पहचानकर्ता: "${params.voiceId}". मान्य स्वर: ${validVoices.join(', ')}` };
  }

  const validModes = ['learning', 'story', 'recitation', 'repeat'];
  if (!validModes.includes(params.readingMode)) {
    return { isValid: false, error: `अमान्य वाचन शैली: "${params.readingMode}". मान्य शैलियाँ: ${validModes.join(', ')}` };
  }

  if (params.speed !== undefined) {
    if (params.speed < 0.5 || params.speed > 1.6) {
      return { isValid: false, error: `गति गुणक (${params.speed}) बाल-सुलभ सीमा [0.5x - 1.6x] के भीतर होना चाहिए।` };
    }
  }

  // Check content safety of the text to be spoken
  const contentCheck = validateDevotionalContent(params.text);
  if (!contentCheck.isValid) {
    return { isValid: false, error: contentCheck.violations.join('; ') };
  }

  return { isValid: true };
}

/**
 * Role-based permission guardrail
 */
export function checkRolePermission(
  role: string,
  action: 'edit_content' | 'publish_content' | 'delete_content' | 'generate_audio' | 'manage_rules'
): { allowed: boolean; reason?: string } {
  if (role === 'super_admin') {
    return { allowed: true };
  }

  if (role === 'teacher') {
    if (action === 'delete_content' || action === 'manage_rules') {
      return {
        allowed: false,
        reason: 'यह क्रिया केवल मुख्य प्रशासक (Super Admin) द्वारा निष्पादित की जा सकती है।',
      };
    }
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: 'विद्यार्थी अथवा अभिभावक भूमिका में सामग्री संपादन की अनुमति नहीं है। केवल पठन एवं श्रवण अनुमत है।',
  };
}
