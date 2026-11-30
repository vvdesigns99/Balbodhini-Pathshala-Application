// Pushtimarg Daily Panchang and Choghadiya Calculation Engine
// Computes Tithi, Nakshatra, Yoga, Karana, Choghadiya, Ashtayam Seva Timings, and Pushtimarg Utsavs.

export type ChoghadiyaType = 'amrit' | 'shubh' | 'labh' | 'char' | 'rog' | 'kaal' | 'udveg';

export interface ChoghadiyaSlot {
  name: string;
  hindiName: string;
  type: ChoghadiyaType;
  isAuspicious: boolean;
  quality: 'अत्युत्तम' | 'उत्तम' | 'शुभ' | 'सामान्य' | 'अशुभ';
  rulingPlanet: string;
  pushtimargSevaGuide: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  isCurrent: boolean;
}

export interface AshtayamSevaSlot {
  id: string;
  name: string;
  hindiName: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  bhavDescription: string;
  recommendedRaag: string;
  kirtanBhav: string;
  isCurrent: boolean;
}

export interface DailyPanchangData {
  date: Date;
  dateString: string;
  formattedDate: string;
  hindiDayName: string;
  englishDayName: string;
  vikramSamvat: number;
  shakaSamvat: number;
  maas: string;
  hindiMaas: string;
  paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष';
  tithiNumber: number;
  tithiName: string;
  tithiDeity: string;
  nakshatra: string;
  nakshatraLord: string;
  yoga: string;
  karana: string;
  ritu: string;
  sunrise: string;
  sunset: string;
  pushtimargUtsav?: string;
  pushtimargSevaSpecial: string;
  todaysRaag: string;
  currentChoghadiya: ChoghadiyaSlot;
  nextAuspiciousChoghadiya?: ChoghadiyaSlot;
  dayChoghadiyas: ChoghadiyaSlot[];
  nightChoghadiyas: ChoghadiyaSlot[];
  ashtayamSeva: AshtayamSevaSlot[];
  currentAshtayam?: AshtayamSevaSlot;
  sankalpaText: string;
}

// Choghadiya meta details
export const CHOGHADIYA_INFO: Record<
  ChoghadiyaType,
  {
    hindiName: string;
    isAuspicious: boolean;
    quality: 'अत्युत्तम' | 'उत्तम' | 'शुभ' | 'सामान्य' | 'अशुभ';
    rulingPlanet: string;
    pushtimargSevaGuide: string;
    badgeColor: string;
    bgColor: string;
  }
> = {
  amrit: {
    hindiName: 'अमृत',
    isAuspicious: true,
    quality: 'अत्युत्तम',
    rulingPlanet: 'चन्द्र (Moon)',
    pushtimargSevaGuide: 'मंगला सेवा, स्नान, यमुनाजी पूजन, दुग्ध समर्पण एवं स्तोत्र पाठ हेतु सर्वोत्तम।',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    bgColor: 'bg-emerald-50/70',
  },
  shubh: {
    hindiName: 'शुभ',
    isAuspicious: true,
    quality: 'उत्तम',
    rulingPlanet: 'बृहस्पति (Jupiter)',
    pushtimargSevaGuide: 'षोडश ग्रन्थ स्वाध्याय, कीर्तन गायन, गुरु वन्दना एवं भगवत् सेवा हेतु अत्यंत श्रेष्ठ।',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    bgColor: 'bg-amber-50/70',
  },
  labh: {
    hindiName: 'लाभ',
    isAuspicious: true,
    quality: 'शुभ',
    rulingPlanet: 'बुध (Mercury)',
    pushtimargSevaGuide: 'बाल बोध, विद्या अभ्यास, नवीन पाठ आरंभ एवं सत्संग के लिए कल्याणकारी।',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
    bgColor: 'bg-teal-50/70',
  },
  char: {
    hindiName: 'चल',
    isAuspicious: true,
    quality: 'सामान्य',
    rulingPlanet: 'शुक्र (Venus)',
    pushtimargSevaGuide: 'मंदिर दर्शन, यात्रा, सामान्य कार्य एवं सामग्री संचयन हेतु उपयुक्त।',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    bgColor: 'bg-sky-50/70',
  },
  rog: {
    hindiName: 'रोग',
    isAuspicious: false,
    quality: 'अशुभ',
    rulingPlanet: 'मंगल (Mars)',
    pushtimargSevaGuide: 'नवीन कार्य वर्जित; इस समय केवल "श्री कृष्णः शरणं मम" अष्टाक्षर नाम जप करें।',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
    bgColor: 'bg-rose-50/60',
  },
  kaal: {
    hindiName: 'काल',
    isAuspicious: false,
    quality: 'अशुभ',
    rulingPlanet: 'शनि (Saturn)',
    pushtimargSevaGuide: 'शुभ अनुष्ठान टालें; मानसिक सेवा एवं भगवत् स्मरण में चित्त लगाएं।',
    badgeColor: 'bg-slate-200 text-slate-800 border-slate-300',
    bgColor: 'bg-slate-100/60',
  },
  udveg: {
    hindiName: 'उद्वेग',
    isAuspicious: false,
    quality: 'अशुभ',
    rulingPlanet: 'सूर्य (Sun)',
    pushtimargSevaGuide: 'शांति व धैर्य रखें; यमुनाष्टक एवं मंगलाचरण का भावपूर्वक स्मरण करें।',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
    bgColor: 'bg-orange-50/60',
  },
};

// 7 Choghadiya sequence by day of week (0 = Sunday ... 6 = Saturday)
const DAY_CHOGHADIYA_ORDER: ChoghadiyaType[][] = [
  // Sunday
  ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog', 'udveg'],
  // Monday
  ['amrit', 'kaal', 'shubh', 'rog', 'udveg', 'char', 'labh', 'amrit'],
  // Tuesday
  ['rog', 'udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'],
  // Wednesday
  ['labh', 'amrit', 'kaal', 'shubh', 'rog', 'udveg', 'char', 'labh'],
  // Thursday
  ['shubh', 'rog', 'udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh'],
  // Friday
  ['char', 'labh', 'amrit', 'kaal', 'shubh', 'rog', 'udveg', 'char'],
  // Saturday
  ['kaal', 'shubh', 'rog', 'udveg', 'char', 'labh', 'amrit', 'kaal'],
];

const NIGHT_CHOGHADIYA_ORDER: ChoghadiyaType[][] = [
  // Sunday
  ['shubh', 'amrit', 'char', 'rog', 'kaal', 'labh', 'udveg', 'shubh'],
  // Monday
  ['char', 'rog', 'kaal', 'labh', 'udveg', 'shubh', 'amrit', 'char'],
  // Tuesday
  ['kaal', 'labh', 'udveg', 'shubh', 'amrit', 'char', 'rog', 'kaal'],
  // Wednesday
  ['udveg', 'shubh', 'amrit', 'char', 'rog', 'kaal', 'labh', 'udveg'],
  // Thursday
  ['amrit', 'char', 'rog', 'kaal', 'labh', 'udveg', 'shubh', 'amrit'],
  // Friday
  ['rog', 'kaal', 'labh', 'udveg', 'shubh', 'amrit', 'char', 'rog'],
  // Saturday
  ['labh', 'udveg', 'shubh', 'amrit', 'char', 'rog', 'kaal', 'labh'],
];

const HINDI_DAYS = [
  'रविवार (भानुवासर)',
  'सोमवार (इन्दुवासर)',
  'मंगलवार (भौमवासर)',
  'बुधवार (सौम्यवासर)',
  'गुरुवार (बृहस्पतिवासर)',
  'शुक्रवार (भृगुवासर)',
  'शनिवार (स्थिरवासर)',
];

const TITHI_NAMES = [
  'प्रतिपदा (एकम्)',
  'द्वितीया (दूज)',
  'तृतीया (तीज)',
  'चतुर्थी (चौथ)',
  'पंचमी (पंचमी)',
  'षष्ठी (छठ)',
  'सप्तमी (सातम)',
  'अष्टमी (आठम)',
  'नवमी (नौमी)',
  'दशमी (दसम)',
  'एकादशी (ग्यारस)',
  'द्वादशी (बारस)',
  'त्रयोदशी (तेरस)',
  'चतुर्दशी (चौदस)',
  'पूर्णिमा / अमावस्या',
];

const NAKSHATRAS = [
  { name: 'अश्विनी', lord: 'केतु', deity: 'अश्विनी कुमार' },
  { name: 'भरणी', lord: 'शुक्र', deity: 'यम' },
  { name: 'कृत्तिका', lord: 'सूर्य', deity: 'अग्नि' },
  { name: 'रोहिणी (श्रीकृष्ण प्रिय)', lord: 'चन्द्र', deity: 'ब्रह्मा' },
  { name: 'मृगशिरा', lord: 'मंगल', deity: 'चन्द्र' },
  { name: 'आर्द्रा', lord: 'राहु', deity: 'शिव' },
  { name: 'पुनर्वसु', lord: 'गुरु', deity: 'अदिति' },
  { name: 'पुष्य (अमृत योग)', lord: 'शनि', deity: 'बृहस्पति' },
  { name: 'आश्लेषा', lord: 'बुध', deity: 'सर्प' },
  { name: 'मघा', lord: 'केतु', deity: 'पितृ' },
  { name: 'पूर्वा फाल्गुनी', lord: 'शुक्र', deity: 'भग' },
  { name: 'उत्तरा फाल्गुनी', lord: 'सूर्य', deity: 'अर्यमा' },
  { name: 'हस्त', lord: 'चन्द्र', deity: 'सूर्य' },
  { name: 'चित्रा', lord: 'मंगल', deity: 'विश्वकर्मा' },
  { name: 'स्वाति', lord: 'राहु', deity: 'वायु' },
  { name: 'विशाखा', lord: 'गुरु', deity: 'इंद्राग्नि' },
  { name: 'अनुराधा (राधा रानी प्रिय)', lord: 'शनि', deity: 'मित्र' },
  { name: 'ज्येष्ठा', lord: 'बुध', deity: 'इंद्र' },
  { name: 'मूल', lord: 'केतु', deity: 'निऋति' },
  { name: 'पूर्वाषाढ़ा', lord: 'शुक्र', deity: 'जल' },
  { name: 'उत्तराषाढ़ा', lord: 'सूर्य', deity: 'विश्वेदेव' },
  { name: 'श्रवण', lord: 'चन्द्र', deity: 'विष्णु' },
  { name: 'धनिष्ठा', lord: 'मंगल', deity: 'वसु' },
  { name: 'शतभिषा', lord: 'राहु', deity: 'वरुण' },
  { name: 'पूर्वाभाद्रपद', lord: 'गुरु', deity: 'अजैकपाद' },
  { name: 'उत्तराभाद्रपद', lord: 'शनि', deity: 'अहिर्बुध्न्य' },
  { name: 'रेवती', lord: 'बुध', deity: 'पूषा' },
];

const YOGAS = [
  'विष्कम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति',
  'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि',
  'व्यतीपात', 'वरीयान्', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल',
  'ब्रह्म', 'ऐन्द्र', 'वैधृति'
];

const KARANAS = [
  'बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)',
  'शकुनि', 'चतुष्पाद', 'नाग', 'किंस्तुघ्न'
];

const HINDI_MONTHS = [
  'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
  'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'
];

// Pushtimarg Ashtayam Seva schedule
const ASHTAYAM_SCHEDULE: Omit<AshtayamSevaSlot, 'isCurrent'>[] = [
  {
    id: 'mangala',
    name: 'Mangala',
    hindiName: 'मंगला दर्शन',
    startTime: '06:00 AM',
    endTime: '06:45 AM',
    startMinutes: 6 * 60,
    endMinutes: 6 * 60 + 45,
    bhavDescription: 'बालस्वरूप ठाकुरजी को प्रेमपूर्वक जगाना, झारीजी व दातुन समर्पण।',
    recommendedRaag: 'राग भैरव / राग ललित',
    kirtanBhav: 'जागिये गोपाल लाल, आनंद निधान...',
  },
  {
    id: 'shringar',
    name: 'Shringar',
    hindiName: 'श्रृंगार दर्शन',
    startTime: '07:30 AM',
    endTime: '08:30 AM',
    startMinutes: 7 * 60 + 30,
    endMinutes: 8 * 60 + 30,
    bhavDescription: 'वस्त्र, आभरण, मुकुट, चंद्रिका व मोरपंख धारण कराकर दर्पण दिखाना।',
    recommendedRaag: 'राग बिलावल / राग देवगंधार',
    kirtanBhav: 'आजु अति राजत नवल किशोर...',
  },
  {
    id: 'gwal',
    name: 'Gwal',
    hindiName: 'ग्वाल दर्शन',
    startTime: '09:15 AM',
    endTime: '09:45 AM',
    startMinutes: 9 * 60 + 15,
    endMinutes: 9 * 60 + 45,
    bhavDescription: 'सखाओं के साथ गऊ चारण हेतु प्रस्थान, छाक (लघु कलेवा) समर्पण।',
    recommendedRaag: 'राग आसावरी / राग गौड़',
    kirtanBhav: 'चलो सखा सब धेनु चरावन...',
  },
  {
    id: 'rajbhog',
    name: 'Rajbhog',
    hindiName: 'राजभोग दर्शन',
    startTime: '11:15 AM',
    endTime: '12:15 PM',
    startMinutes: 11 * 60 + 15,
    endMinutes: 12 * 60 + 15,
    bhavDescription: 'विविध पकवान, थाल समर्पण, आरती, अनवसर (विश्राम) भाव।',
    recommendedRaag: 'राग सारंग / राग शुद्ध सारंग',
    kirtanBhav: 'जीवत हैं मेरो लाड़िलो लाल...',
  },
  {
    id: 'utthapan',
    name: 'Utthapan',
    hindiName: 'उत्थापन दर्शन',
    startTime: '04:15 PM',
    endTime: '04:45 PM',
    startMinutes: 16 * 60 + 15,
    endMinutes: 16 * 60 + 45,
    bhavDescription: 'अपराह्न विश्राम से जागरण, झारीजी चरणामृत व शीतल जल सेवा।',
    recommendedRaag: 'राग मुल्तानी / राग भीमपलासी',
    kirtanBhav: 'उठो लाल नैनन को खोलो...',
  },
  {
    id: 'bhog',
    name: 'Bhog',
    hindiName: 'भोग / चन्दन दर्शन',
    startTime: '05:00 PM',
    endTime: '05:30 PM',
    startMinutes: 17 * 60,
    endMinutes: 17 * 60 + 30,
    bhavDescription: 'शीतल फलाहार, दूध, ऋतु अनुकूल मेवा व शीतल भोग समर्पण।',
    recommendedRaag: 'राग पूरिया / राग मारवा',
    kirtanBhav: 'आरोगो बाल कृष्ण लाल...',
  },
  {
    id: 'sandhya',
    name: 'Sandhya Aarti',
    hindiName: 'संध्या आरती',
    startTime: '06:00 PM',
    endTime: '06:45 PM',
    startMinutes: 18 * 60,
    endMinutes: 18 * 60 + 45,
    bhavDescription: 'गोधूलि वेला में गऊओं के साथ गृह आगमन, यशोदा मैया द्वारा आरती व नजर उतारना।',
    recommendedRaag: 'राग यमन / राग कल्याण',
    kirtanBhav: 'आरती कीजै श्री गोवर्धन धर की...',
  },
  {
    id: 'shayan',
    name: 'Shayan',
    hindiName: 'शयन दर्शन',
    startTime: '07:30 PM',
    endTime: '08:15 PM',
    startMinutes: 19 * 60 + 30,
    endMinutes: 20 * 60 + 15,
    bhavDescription: 'सुख-शय्या, चौपड़ पासा, चरण चांपना, लोरी व शांत शयन भाव।',
    recommendedRaag: 'राग बिहाग / राग कान्हड़ा',
    kirtanBhav: 'पोढ़े लाल नवल किशोरी...',
  },
];

/**
 * Format minutes since midnight into 12-hour AM/PM string
 */
function formatMinutesToTime(totalMinutes: number): string {
  const norm = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(norm / 60);
  const minutes = Math.floor(norm % 60);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${displayHours}:${displayMinutes} ${period}`;
}

/**
 * Approximate astronomical lunar calculations for a given Date
 */
export function calculatePanchang(targetDate: Date = new Date()): DailyPanchangData {
  const date = new Date(targetDate);
  const dayOfWeek = date.getDay(); // 0 = Sunday
  const currentMinutes = date.getHours() * 60 + date.getMinutes();

  // Reference epoch: 2024-01-11 11:57 UTC is a known New Moon (Amavasya)
  // Synodic month length = 29.53058770576 days
  const epoch = new Date(Date.UTC(2024, 0, 11, 11, 57, 0)).getTime();
  const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const diffDays = (targetUtc - epoch) / (1000 * 60 * 60 * 24);

  const synodicMonth = 29.53058867;
  const moonPhase = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const tithiIndex = Math.floor((moonPhase / synodicMonth) * 30); // 0 to 29

  const isShukla = tithiIndex < 15;
  const paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष' = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const tithiInPaksha = (tithiIndex % 15) + 1; // 1 to 15

  let tithiName = TITHI_NAMES[tithiInPaksha - 1];
  if (tithiInPaksha === 15) {
    tithiName = isShukla ? 'पूर्णिमा (पूनम)' : 'अमावस्या (मावस)';
  }

  // Nakshatra: Sidereal month approx 27.321661 days
  const siderealMonth = 27.321661;
  const nakshatraIndex = Math.floor((((diffDays + 4.2) % siderealMonth) + siderealMonth) % siderealMonth / (siderealMonth / 27)) % 27;
  const nakshatraObj = NAKSHATRAS[nakshatraIndex] || NAKSHATRAS[3];

  // Yoga & Karana
  const yogaIndex = Math.floor((tithiIndex + nakshatraIndex) % 27);
  const karanaIndex = (tithiIndex * 2) % 11;

  // Month calculation (Chaitra to Phalguna)
  // Rough estimate from solar date:
  // mid-March = Chaitra, mid-August = Bhadrapada, September = Bhadrapada/Ashwin
  const month = date.getMonth(); // 0 = Jan
  const dayOfMonth = date.getDate();
  let maasIndex = (month + 9) % 12; // Jan is ~Paush/Magh
  if (dayOfMonth >= 15) {
    // Advanced to next half
  }
  const hindiMaas = HINDI_MONTHS[maasIndex] || 'भाद्रपद';
  const vikramSamvat = date.getFullYear() + 57;
  const shakaSamvat = date.getFullYear() - 78;

  // Ritu
  let ritu = 'वर्षा ऋतु';
  if (month === 2 || month === 3) ritu = 'वसन्त ऋतु';
  else if (month === 4 || month === 5) ritu = 'ग्रीष्म ऋतु';
  else if (month === 6 || month === 7) ritu = 'वर्षा ऋतु';
  else if (month === 8 || month === 9) ritu = 'शरद ऋतु';
  else if (month === 10 || month === 11) ritu = 'हेमन्त ऋतु';
  else ritu = 'शिशिर ऋतु';

  // Fixed/known Pushtimarg Utsavs based on Month & Paksha & Tithi
  let pushtimargUtsav: string | undefined;
  let pushtimargSevaSpecial = 'आज श्रीजी को शीतल भोग एवं ऋतु अनुकूल वस्त्र धारण कराने का भाव है।';
  let todaysRaag = 'राग बिलावल एवं राग सारंग';

  if (hindiMaas === 'भाद्रपद') {
    if (!isShukla && (tithiInPaksha === 8 || tithiInPaksha === 7)) {
      pushtimargUtsav = 'श्रीकृष्ण जन्माष्टमी / नन्द महोत्सव';
      pushtimargSevaSpecial = 'श्रीजी में आज पंचामृत महाभिषेक, केसर-चन्दन श्रृंगार, एवं खिलौना-पलना दर्शन का विशेष उत्सव है।';
      todaysRaag = 'राग बिलावल, राग कान्हड़ा (नन्द के आनंद भयो...)';
    } else if (isShukla && tithiInPaksha === 8) {
      pushtimargUtsav = 'श्रीमती राधिका जी प्राकट्योत्सव (राधाष्टमी)';
      pushtimargSevaSpecial = 'आज श्री स्वामिनी जी के प्राकट्य निमित्त विशेष बधाई पद एवं सखियों के भाव का कीर्तन होगा।';
      todaysRaag = 'राग गौरी, राग भैरव';
    } else if (isShukla && tithiInPaksha === 11) {
      pushtimargUtsav = 'परिवर्तिनी एकादशी (जलझूलनी एकादशी)';
      pushtimargSevaSpecial = 'श्रीजी को नौका विहार एवं डोल में पधराकर जल विहार कराने की पावन सेवा।';
      todaysRaag = 'राग सारंग';
    }
  } else if (hindiMaas === 'श्रावण') {
    pushtimargUtsav = 'हिंडोला उत्सव (Hindola Manorath)';
    pushtimargSevaSpecial = 'श्रीनाथजी को स्वर्ण, रजत एवं पुष्पों के भव्य हिंडोले में झुलाने का अलौकिक मनोरथ।';
    todaysRaag = 'राग मल्हार, मेघ मल्हार';
  } else if (hindiMaas === 'कार्तिक') {
    if (!isShukla && tithiInPaksha === 15) {
      pushtimargUtsav = 'दीपावली (हाट दर्शन व दीपोत्सव)';
    } else if (isShukla && tithiInPaksha === 1) {
      pushtimargUtsav = 'अन्नकूट महोत्सव (गोवर्धन पूजा)';
      pushtimargSevaSpecial = '५६ भोग अन्नकूट समर्पण एवं गो-क्रीड़ा का सर्वोपरि महामहोत्सव।';
      todaysRaag = 'राग यमन, राग केदार';
    } else if (isShukla && tithiInPaksha === 11) {
      pushtimargUtsav = 'प्रबोधिनी एकादशी (देवउठनी ग्यारस)';
    }
  } else if (hindiMaas === 'वैशाख' && !isShukla && tithiInPaksha === 11) {
    pushtimargUtsav = 'श्रीमद्वल्लभाचार्य जी प्राकट्य महोत्सव';
    pushtimargSevaSpecial = 'श्रीमन्महाप्रभु वल्लभाचार्य जी के प्राकट्य निमित्त षोडश ग्रन्थ एवं मधुराष्टक का महापाठ।';
    todaysRaag = 'राग भैरव (वल्लभ कुल के आधार...)';
  } else if (hindiMaas === 'चैत्र' && isShukla && tithiInPaksha === 6) {
    pushtimargUtsav = 'श्री यमुना छठ (श्री यमुनाजी प्राकट्य)';
    pushtimargSevaSpecial = 'श्री यमुनाष्टक का नव-आवृत्ति पाठ एवं यमुनाजी को चुनरी मनोरथ।';
    todaysRaag = 'राग बिहाग (नमामि यमुनामहम्...)';
  }

  // If no specific festival, standard tithi significance
  if (!pushtimargUtsav) {
    if (tithiInPaksha === 11) {
      pushtimargUtsav = `${isShukla ? 'शुक्ल' : 'कृष्ण'} पक्ष पवित्रा एकादशी व्रत`;
      pushtimargSevaSpecial = 'एकादशी के पावन दिन फलाहार सेवा, संकीर्तन एवं विशेष नामस्मरण का विधान है।';
    } else if (tithiInPaksha === 15 && isShukla) {
      pushtimargUtsav = 'श्री सत्यनारायण / श्रीनाथजी पूर्णिमा दर्शन';
      pushtimargSevaSpecial = 'पूर्णिमा पर चंद्रकान्ति वस्त्र, श्वेत श्रृंगार एवं मधुर रस कीर्तन का भाव।';
    } else if (dayOfWeek === 4) {
      pushtimargSevaSpecial = 'गुरुवार के दिन श्री महाप्रभुजी व श्री गुसाईं जी के वचनामृतों का पठन विशेष श्रेयस्कर है।';
    }
  }

  // Sunrise & Sunset (Standard India Time approx 06:00 AM & 06:30 PM)
  const sunriseMinutes = 6 * 60; // 06:00 AM
  const sunsetMinutes = 18 * 60 + 30; // 06:30 PM
  const daytimeDuration = sunsetMinutes - sunriseMinutes; // 750 min
  const daySlotDuration = daytimeDuration / 8; // 93.75 min

  const nighttimeDuration = 24 * 60 - daytimeDuration; // 690 min
  const nightSlotDuration = nighttimeDuration / 8; // 86.25 min

  const dayOrders = DAY_CHOGHADIYA_ORDER[dayOfWeek];
  const nightOrders = NIGHT_CHOGHADIYA_ORDER[dayOfWeek];

  // Generate Day Choghadiya Slots
  const dayChoghadiyas: ChoghadiyaSlot[] = dayOrders.map((type, idx) => {
    const slotStart = sunriseMinutes + idx * daySlotDuration;
    const slotEnd = slotStart + daySlotDuration;
    const info = CHOGHADIYA_INFO[type];
    const isCurrent = currentMinutes >= slotStart && currentMinutes < slotEnd;

    return {
      name: type,
      hindiName: info.hindiName,
      type,
      isAuspicious: info.isAuspicious,
      quality: info.quality,
      rulingPlanet: info.rulingPlanet,
      pushtimargSevaGuide: info.pushtimargSevaGuide,
      startTime: formatMinutesToTime(slotStart),
      endTime: formatMinutesToTime(slotEnd),
      startMinutes: slotStart,
      endMinutes: slotEnd,
      isCurrent,
    };
  });

  // Generate Night Choghadiya Slots
  const nightChoghadiyas: ChoghadiyaSlot[] = nightOrders.map((type, idx) => {
    let slotStart = sunsetMinutes + idx * nightSlotDuration;
    let slotEnd = slotStart + nightSlotDuration;
    const info = CHOGHADIYA_INFO[type];

    // Wrap-around for night minutes after midnight
    const isCurrent =
      slotStart >= 1440
        ? currentMinutes >= slotStart - 1440 && currentMinutes < slotEnd - 1440
        : slotEnd > 1440
        ? currentMinutes >= slotStart || currentMinutes < slotEnd - 1440
        : currentMinutes >= slotStart && currentMinutes < slotEnd;

    return {
      name: type,
      hindiName: info.hindiName,
      type,
      isAuspicious: info.isAuspicious,
      quality: info.quality,
      rulingPlanet: info.rulingPlanet,
      pushtimargSevaGuide: info.pushtimargSevaGuide,
      startTime: formatMinutesToTime(slotStart),
      endTime: formatMinutesToTime(slotEnd),
      startMinutes: slotStart,
      endMinutes: slotEnd,
      isCurrent,
    };
  });

  const allSlots = [...dayChoghadiyas, ...nightChoghadiyas];
  const currentChoghadiya = allSlots.find((s) => s.isCurrent) || dayChoghadiyas[0];

  // Find next upcoming auspicious Choghadiya
  let nextAuspiciousChoghadiya = allSlots.find(
    (s) => s.isAuspicious && s.startMinutes > currentMinutes
  );
  if (!nextAuspiciousChoghadiya) {
    // If late night, pick first auspicious slot tomorrow morning
    nextAuspiciousChoghadiya = dayChoghadiyas.find((s) => s.isAuspicious);
  }

  // Ashtayam Seva Slots
  const ashtayamSeva: AshtayamSevaSlot[] = ASHTAYAM_SCHEDULE.map((s) => {
    const isCurrent = currentMinutes >= s.startMinutes && currentMinutes < s.endMinutes;
    return {
      ...s,
      isCurrent,
    };
  });

  const currentAshtayam = ashtayamSeva.find((s) => s.isCurrent);

  // Devotional Sanskrit/Hindi Sankalpa Text for audio pronunciation
  const sankalpaText = `आज विक्रम संवत् ${vikramSamvat}, ${hindiMaas} मास, ${paksha}, ${tithiName} तिथि, ${nakshatraObj.name} नक्षत्र, तथा वर्तमान में ${currentChoghadiya.hindiName} चौघड़िया प्रवर्तमान है। ${currentChoghadiya.isAuspicious ? 'यह पुष्टिमार्गीय सेवा व स्तोत्र पाठ हेतु अति शुभ समय है।' : 'इस समय भगवत् नामस्मरण व मानसिक सेवा कल्याणकारी है।'}`;

  return {
    date,
    dateString: date.toISOString().split('T')[0],
    formattedDate: date.toLocaleDateString('hi-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    hindiDayName: HINDI_DAYS[dayOfWeek],
    englishDayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
    vikramSamvat,
    shakaSamvat,
    maas: hindiMaas,
    hindiMaas,
    paksha,
    tithiNumber: tithiInPaksha,
    tithiName,
    tithiDeity: 'भगवान श्रीकृष्ण / श्रीनाथजी',
    nakshatra: nakshatraObj.name,
    nakshatraLord: nakshatraObj.lord,
    yoga: YOGAS[yogaIndex] || 'हर्षण',
    karana: KARANAS[karanaIndex] || 'बव',
    ritu,
    sunrise: '06:00 AM',
    sunset: '06:30 PM',
    pushtimargUtsav,
    pushtimargSevaSpecial,
    todaysRaag,
    currentChoghadiya,
    nextAuspiciousChoghadiya,
    dayChoghadiyas,
    nightChoghadiyas,
    ashtayamSeva,
    currentAshtayam,
    sankalpaText,
  };
}
