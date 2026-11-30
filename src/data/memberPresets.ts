import { MemberUser, UserRole } from '../types';

export interface MemberLoginPreset {
  id: string;
  role: UserRole;
  titleDevanagari: string;
  titleEnglish: string;
  badgeDevanagari: string;
  memberSubtitle: string;
  description: string;
  demoUser: MemberUser;
  demoCredentials: {
    identifierLabel: string;
    identifierValue: string;
    secretLabel: string;
    secretValue: string;
  };
  features: string[];
  themeColor: {
    accent: string;
    border: string;
    bg: string;
    badgeBg: string;
    text: string;
  };
}

export const MEMBER_LOGIN_PRESETS: MemberLoginPreset[] = [
  {
    id: 'preset-student',
    role: 'student',
    titleDevanagari: 'विद्यार्थी सदस्य',
    titleEnglish: 'Student Member',
    badgeDevanagari: 'बाल संस्कार',
    memberSubtitle: '५ से १४ वर्ष के बालकों के लिए पावन शिक्षण',
    description: 'सरल ५-टैब मोबाइल शिक्षण अनुभव, शुद्ध पाठ श्रवण, श्लोक पठन और रोचक कथा संसार।',
    demoUser: {
      id: 'student-1',
      name: 'Bal Krishna',
      nameDevanagari: 'बाल कृष्ण',
      role: 'student',
      roleTitle: 'Student Disciple',
      roleTitleDevanagari: 'बाल संस्कार विद्यार्थी',
      memberTypeLabel: 'विद्यार्थी',
      badgeColor: '#D9777F',
      assignedClass: 'बाल संस्कार वर्ग - १ (आयु ७ वर्ष)',
      familyId: 'family-parekh-101',
    },
    demoCredentials: {
      identifierLabel: 'विद्यार्थी नाम (Student Name)',
      identifierValue: 'बाल कृष्ण (Bal Krishna)',
      secretLabel: 'विद्यार्थी पिन (Student PIN)',
      secretValue: '1234',
    },
    features: [
      'नित्य नियम व स्तोत्र पाठन (Synchronized Audio)',
      'सुनें और दोहराएँ (Listen & Repeat Mode)',
      'पुष्टिमार्गीय बाल कथा संसार',
      'अंक व पुरस्कार (XP & Badges)',
    ],
    themeColor: {
      accent: '#D9777F',
      border: 'border-[#D9777F]/30',
      bg: 'bg-[#FFF5F6]',
      badgeBg: 'bg-[#D9777F]/10 text-[#D9777F]',
      text: 'text-[#D9777F]',
    },
  },
  {
    id: 'preset-parent',
    role: 'parent',
    titleDevanagari: 'अभिभावक सदस्य',
    titleEnglish: 'Parent Member',
    badgeDevanagari: 'पालक / माता-पिता',
    memberSubtitle: 'बालकों की प्रगति व दैनिक संस्कार अनुशीलन',
    description: 'बालकों के शिक्षण प्रगति, गृहकार्य (Assignments), सुरक्षा पिन और प्रोफ़ाइल प्रबंधन।',
    demoUser: {
      id: 'parent-1',
      name: 'Rajesh Parekh',
      nameDevanagari: 'राजेश जी पारेख',
      email: 'parent@pushtimarg.org',
      phone: '+91 98765 43210',
      role: 'parent',
      roleTitle: 'Guardian / Parent',
      roleTitleDevanagari: 'अभिभावक (पालक)',
      memberTypeLabel: 'अभिभावक',
      badgeColor: '#E67E22',
      familyId: 'family-parekh-101',
    },
    demoCredentials: {
      identifierLabel: 'ईमेल अथवा दूरभाष (Email / Mobile)',
      identifierValue: 'parent@pushtimarg.org',
      secretLabel: 'अभिभावक पिन (Parent PIN)',
      secretValue: '4321',
    },
    features: [
      'बालकों की दैनिक व साप्ताहिक प्रगति रिपोर्ट',
      'गृहकार्य व श्लोक स्मरण अनुमोदन',
      'सुरक्षित बाल पिन (Child PIN Protection)',
      'पारिवारिक प्रोफ़ाइल प्रबंधन',
    ],
    themeColor: {
      accent: '#E67E22',
      border: 'border-[#E67E22]/30',
      bg: 'bg-[#FFF9F2]',
      badgeBg: 'bg-[#E67E22]/10 text-[#E67E22]',
      text: 'text-[#E67E22]',
    },
  },
  {
    id: 'preset-teacher',
    role: 'teacher',
    titleDevanagari: 'आचार्य / शिक्षक सदस्य',
    titleEnglish: 'Teacher / Acharya Member',
    badgeDevanagari: 'बाल संस्कार शिक्षक',
    memberSubtitle: 'कक्षा संचालन, श्लोक परीक्षण व अभ्यास वितरण',
    description: 'कक्षाओं का प्रबंधन, अभ्यास निर्माण, बालकों के शुद्ध उच्चारण का अवलोकन और समीक्षा।',
    demoUser: {
      id: 'teacher-1',
      name: 'Pt. Govardhan Sharma',
      nameDevanagari: 'पं. श्री गोवर्धन जी शर्मा',
      email: 'acharya@balbodhini.edu',
      role: 'teacher',
      roleTitle: 'Head Acharya / Teacher',
      roleTitleDevanagari: 'मुख्य आचार्य / शिक्षक',
      memberTypeLabel: 'आचार्य / शिक्षक',
      badgeColor: '#0B6E64',
      assignedClass: 'कक्षा १ व २ (प्राथमिक एवं मध्यम वर्ग)',
    },
    demoCredentials: {
      identifierLabel: 'शिक्षक आईडी (Teacher ID / Email)',
      identifierValue: 'acharya@balbodhini.edu',
      secretLabel: 'गोपनीय कूटशब्द (Password)',
      secretValue: 'teacher@pushtimarg',
    },
    features: [
      'कक्षावार विद्यार्थी सूची व उपस्थिति',
      'नया गृहकार्य व श्लोक अभ्यास सृजन',
      'विद्यार्थी वाचन का परीक्षण व टिप्पणी',
      'पाठ्यक्रम प्रगति ट्रैकिंग',
    ],
    themeColor: {
      accent: '#0B6E64',
      border: 'border-[#0B6E64]/30',
      bg: 'bg-[#F2FAF9]',
      badgeBg: 'bg-[#0B6E64]/10 text-[#0B6E64]',
      text: 'text-[#0B6E64]',
    },
  },
  {
    id: 'preset-admin',
    role: 'super_admin',
    titleDevanagari: 'मुख्य प्रशासक सदस्य',
    titleEnglish: 'Super Admin Member',
    badgeDevanagari: 'प्रशासन व संपादन',
    memberSubtitle: 'धार्मिक सामग्री संपादन, स्वर व्यवस्था व पूर्ण नियंत्रण',
    description: 'देवनागरी सामग्री संपादन, स्वर चयन (४ भारतीय स्वर), मर्यादा गार्डरेल्स और सर्व-भूमिका सिंक।',
    demoUser: {
      id: 'admin-1',
      name: 'Vallabh Vedanta Samiti Admin',
      nameDevanagari: 'श्री वल्लभ वेदांत समिति (प्रशासक)',
      email: 'admin@balbodhini.org',
      role: 'super_admin',
      roleTitle: 'Super Administrator',
      roleTitleDevanagari: 'मुख्य व्यवस्थापक',
      memberTypeLabel: 'मुख्य प्रशासक',
      badgeColor: '#8A6707',
    },
    demoCredentials: {
      identifierLabel: 'प्रशासक ईमेल (Admin Email)',
      identifierValue: 'admin@balbodhini.org',
      secretLabel: 'सुरक्षा कूटशब्द (Admin Key)',
      secretValue: 'admin@pushtimarg',
    },
    features: [
      'पाठ व कथा संपादन (Devanagari CMS CRUD)',
      '४ भारतीय देवनागरी स्वर व्यवस्था (TTS Studio)',
      'सामग्री मर्यादा व सुरक्षा गार्डरेल्स (Air Gap)',
      'सर्व-भूमिका तत्काल लाइव सिंक (Cross-Role Sync)',
    ],
    themeColor: {
      accent: '#8A6707',
      border: 'border-[#8A6707]/30',
      bg: 'bg-[#FFFDF5]',
      badgeBg: 'bg-[#8A6707]/10 text-[#8A6707]',
      text: 'text-[#8A6707]',
    },
  },
];
