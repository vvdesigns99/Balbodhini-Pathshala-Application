import { Story, StoryCategory } from '../types';

export const STORY_CATEGORIES: StoryCategory[] = [
  {
    id: 'cat-mahaprabhuji',
    titleDevanagari: 'श्रीमन्महाप्रभुजी',
    titleEnglish: 'Shriman Mahaprabhuji',
    description: 'महाप्रभु वल्लभाचार्य जी के प्राकट्य, बाल्यकाल, पृथ्वी परिक्रमा एवं अलौकिक प्रसंग',
    iconName: 'Sparkles',
    order: 1,
  },
  {
    id: 'cat-gusainji',
    titleDevanagari: 'श्रीगुसाईंजी',
    titleEnglish: 'Shri Gusainji',
    description: 'श्रीविट्ठलनाथजी (श्रीगुसाईंजी) के पावन चरित्र, सेवा प्रणाली एवं कृपा प्रसंग',
    iconName: 'Flame',
    order: 2,
  },
  {
    id: 'cat-ashtasakha',
    titleDevanagari: 'अष्टसखा',
    titleEnglish: 'Ashtasakha',
    description: 'सूरदासजी, कुम्भनदासजी आदि अष्टसखा की अनन्य निष्ठा एवं कीर्तन सेवा की वार्ताएं',
    iconName: 'Music',
    order: 3,
  },
  {
    id: 'cat-navnidhi',
    titleDevanagari: 'नव निधि स्वरूप',
    titleEnglish: 'Nav Nidhi Swaroop',
    description: 'श्रीनाथजी एवं नव निधि स्वरूपों के प्राकट्य एवं पावन लीला कथाएँ',
    iconName: 'Crown',
    order: 4,
  },
  {
    id: 'cat-saatbalak',
    titleDevanagari: 'सात बालक',
    titleEnglish: 'Saat Balak',
    description: 'श्रीगुसाईंजी के सातों लालजी की बाल लीलाएं एवं सात गृहों की स्थापना प्रसंग',
    iconName: 'Users',
    order: 5,
  },
  {
    id: 'cat-vallabhkul',
    titleDevanagari: 'श्रीवल्लभकुल',
    titleEnglish: 'Shri Vallabhkul',
    description: 'श्रीगोपीनाथजी, श्रीहरिरायजी एवं वल्लभकुल आचार्यों के प्रेरक जीवन चरित्र',
    iconName: 'Sun',
    order: 6,
  },
  {
    id: 'cat-vaishnav',
    titleDevanagari: 'वैष्णव कथाएँ (चौरासी-दो सौ बावन)',
    titleEnglish: 'Vaishnav Varta',
    description: 'दामोदरदास हरसानी, पदमनाभदास, गजोबाई, छबीले क्षत्रिय आदि वैष्णवों की वार्ता',
    iconName: 'Heart',
    order: 7,
  },
  {
    id: 'cat-utsav',
    titleDevanagari: 'उत्सव एवं लीला कथाएँ',
    titleEnglish: 'Utsav & Leela Stories',
    description: 'अन्नकूट, झूलनोत्सव, डोल, वसंत, रथयात्रा एवं नन्दमहोत्सव की भावना व कथा',
    iconName: 'PartyPopper',
    order: 8,
  },
  {
    id: 'cat-prerak',
    titleDevanagari: 'अन्य प्रेरक प्रसंग',
    titleEnglish: 'Other Inspiring Stories',
    description: 'जीव दया, सेवा भाव, सत्य, गुरु निष्ठा और बालकों के लिए प्रेरक नैतिक प्रसंग',
    iconName: 'BookOpen',
    order: 9,
  },
];

export const KATHA_CATEGORIES = STORY_CATEGORIES;

export const INITIAL_STORIES: Story[] = [
  {
    id: 'story-1',
    categoryId: 'cat-mahaprabhuji',
    categoryTitle: 'श्रीमन्महाप्रभुजी',
    titleDevanagari: 'चम्पारण्य में अग्निकुण्ड से प्राकट्य',
    titleEnglish: 'Prakatya in Champaranya Fire',
    subtitle: 'वैश्वानरावतार श्रीमन्महाप्रभु वल्लभाचार्य जी का दिव्य प्राकट्य',
    coverArtwork: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    storyTextHindi: `विक्रम संवत् १५३५, वैशाख कृष्ण एकादशी की पावन रात्रि को छत्तीसगढ़ के घने चम्पारण्य वन में एक अलौकिक घटना घटी।

श्रीलक्ष्मण भट्ट जी और माता इल्लम्मागारू जी काशी से दक्षिण भारत जा रहे थे। मार्ग में चम्पारण्य के शमी वृक्ष के नीचे माताजी को प्रसव हुआ। परिस्थितियों के कारण उन्होंने उस नन्हे बालक को वस्त्र में लपेटकर वहां सुरक्षित पत्तों पर रख दिया।

अगले दिन जब वे दोनों उस स्थान पर लौटे, तो उन्होंने एक विस्मयकारी दृश्य देखा! बालक के चारों ओर अग्निदेव की प्रज्वलित ज्वालाएं एक चक्र बनाकर रक्षा कर रही थीं, और बीच में नन्हा बालक अंगूठा चूसता हुआ मुस्कुरा रहा था। अग्नि की ज्वालाएं बालक को स्पर्श किए बिना पुष्पों की भांति शीतल लग रही थीं।

माता-पिता ने हाथ जोड़कर प्रणाम किया। अग्निदेव अंतर्धान हो गए और माता इल्लम्मागारू ने उस साक्षात् वैश्वानर (अग्नि) स्वरूप बालक को अपनी गोद में उठा लिया। यही बालक आगे चलकर जगत के उद्धारकर्ता 'श्रीमन्महाप्रभु वल्लभाचार्य' कहलाए।`,
    audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    audioDurationSeconds: 215,
    durationSeconds: 215,
    readingTimeMinutes: 4,
    ageGroup: 'सभी आयु वर्ग',
    tags: ['महाप्रभुजी', 'चम्पारण्य', 'प्राकट्य', 'बाललीला'],
    authorSource: 'श्री चौरासी वैष्णवन की वार्ता एवं श्रीवल्लभ दिग्विजय',
    narrator: 'आचार्य श्री श्यामसुंदर जी',
    voiceSelection: 'male',
    preferredVoice: 'acharya',
    narrationMode: 'storytelling',
    audioType: 'ai_generated',
    audioVerification: {
      isVerified: true,
      verifiedBy: 'श्री वल्लभ वेदांत समिति',
      verificationDate: '2026-05-16',
      notes: 'प्रमाणित कथा वाचन शैली',
    },
    publishDate: '2026-05-15',
    sequence: 1,
    isFeatured: true,
    moralDevanagari: 'भगवान जब धर्म और भक्ति की रक्षा के लिए अवतरित होते हैं, तो प्रकृति के समस्त तत्व उनके सेवक बन जाते हैं।',
    moralHindi: 'भगवान जब धर्म और भक्ति की रक्षा के लिए अवतरित होते हैं, तो प्रकृति के समस्त तत्व उनके सेवक बन जाते हैं।',
    status: 'published',
    version: 1,
    offlineSizeMb: 4.8,
  },
  {
    id: 'story-2',
    categoryId: 'cat-ashtasakha',
    categoryTitle: 'अष्टसखा',
    titleDevanagari: 'सूरदासजी और श्रीनाथजी की अनोखी झांकी',
    titleEnglish: 'Surdasji and Shrinathji Shringar',
    subtitle: 'नेत्रहीन सूरदासजी द्वारा श्रीनाथजी के आभूषणों का हुबहू कीर्तन वर्णन',
    coverArtwork: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
    storyTextHindi: `एक बार श्रीगिरिराजजी स्थित हवेली में गुसाईंजी श्रीविट्ठलनाथजी के मन में विचार आया कि महाकवि सूरदासजी के दिव्य नेत्रों की परीक्षा की जाए।

उस दिन एकादशी थी। गुसाईंजी ने श्रीनाथजी को कोई वस्त्र नहीं धराए, केवल मोतियों की माला और आभूषणों से ही अलौकिक शृंगार किया।

जब सूरदासजी कीर्तन करने पधारे, तो गुसाईंजी ने कहा — "सूरदासजी! आज हमारे लाडले ठाकुरजी का शृंगार कैसा है, इसका पद गाइए!"

नेत्रहीन सूरदासजी ने एक क्षण ध्यान लगाया, और उनके मुख से तुरंत यह अमर पद निकल पड़ा:

"देखे री हरि नंगम नंगा।
जलसुत भूषण अंग बिराजत, बसन न एकौ अंगा॥"

अर्थात् आज तो मेरे कन्हैया नंग-धड़ंग विराजे हैं, उनके तन पर एक भी वस्त्र नहीं है, केवल जलसुत (मोतियों) के आभूषण ही सुशोभित हैं!

यह सुनकर उपस्थित सभी वैष्णव और श्रीगुसाईंजी गद्गद हो गए और सूरदासजी के प्रेम एवं दिव्य चक्षुओं की भूरि-भूरि प्रशंसा करने लगे।`,
    audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    audioDurationSeconds: 190,
    durationSeconds: 190,
    readingTimeMinutes: 3,
    ageGroup: '8-12 वर्ष',
    tags: ['सूरदास', 'अष्टसखा', 'श्रीनाथजी', 'शृंगार', 'कीर्तन'],
    authorSource: 'श्री चौरासी वैष्णवन की वार्ता',
    narrator: 'दीदी श्री राधा जी',
    voiceSelection: 'female',
    preferredVoice: 'didi',
    narrationMode: 'storytelling',
    audioType: 'ai_generated',
    audioVerification: {
      isVerified: true,
      verifiedBy: 'श्री वल्लभ वेदांत समिति',
      verificationDate: '2026-06-02',
      notes: 'मधुर वात्सल्य भाव युक्त कथा वाचन',
    },
    publishDate: '2026-06-01',
    sequence: 2,
    isFeatured: true,
    moralDevanagari: 'सच्ची भक्ति चर्म चक्षुओं (बाहरी आँखों) से नहीं, अपितु हृदय के प्रेम और निष्कपट भाव से की जाती है।',
    moralHindi: 'सच्ची भक्ति चर्म चक्षुओं (बाहरी आँखों) से नहीं, अपितु हृदय के प्रेम और निष्कपट भाव से की जाती है।',
    status: 'published',
    version: 1,
    offlineSizeMb: 4.2,
  },
  {
    id: 'story-3',
    categoryId: 'cat-vaishnav',
    categoryTitle: 'वैष्णव कथाएँ (चौरासी-दो सौ बावन)',
    titleDevanagari: 'दामोदरदास हरसानी जी का अनन्य समर्पण',
    titleEnglish: 'Damodardas Harsani Ji Ananya Samarpan',
    subtitle: 'श्रीमहाप्रभुजी के प्रथम एवं अंतरंग निज सेवक की वार्ता',
    coverArtwork: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    storyTextHindi: `दामोदरदास हरसानी (दामू भाई) श्रीमन्महाप्रभु वल्लभाचार्य जी के प्रथम और सबसे प्रिय सेवक थे।

श्रीमहाप्रभुजी जब तीनों बार भारत परिक्रमा पर पधारे, दामू भाई सदैव उनके साथ एक छाया की तरह रहते थे। जब गोकुल में श्रावण शुक्ल एकादशी को श्रीठाकुरजी ने साक्षात् प्रकट होकर महाप्रभुजी को 'ब्रह्मसंबंध मंत्र' प्रदान किया, तब महाप्रभुजी ने सबसे पहले दामू भाई को ही ब्रह्मसंबंध कराया।

दामू भाई का नियम था कि जब तक महाप्रभुजी को कोई वस्तु पहले समर्पित न हो जाए, वे उसका स्पर्श भी नहीं करते थे। एक बार अत्यंत शीत ऋतु में मार्ग में केवल एक ही कम्बल था। दामू भाई ने स्वयं पूरी रात जागकर कम्बल महाप्रभुजी के ऊपर ओढ़ाए रखा और स्वयं ठंड में बैठे रहे।

जब महाप्रभुजी ने प्रातः पूछा, तो दामू भाई बोले — "प्रभो! आपके सुख में ही मेरा जीवन है। सेवक का धर्म अपने सुख को भूलकर स्वामी के सुख की चिंता करना है।"`,
    audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    audioDurationSeconds: 210,
    durationSeconds: 210,
    readingTimeMinutes: 4,
    ageGroup: 'सभी आयु वर्ग',
    tags: ['दामोदरदास', 'हरसानी', 'महाप्रभुजी', 'ब्रह्मसंबंध', 'सेवा'],
    authorSource: 'श्री चौरासी वैष्णवन की वार्ता (प्रथम वार्ता)',
    narrator: 'पाठशाला गुरु',
    publishDate: '2026-06-10',
    sequence: 3,
    isFeatured: true,
    moralDevanagari: 'गुरु एवं ठाकुरजी की निष्काम सेवा ही जीवन का सबसे बड़ा आनंद और सिद्धि है।',
    moralHindi: 'गुरु एवं ठाकुरजी की निष्काम सेवा ही जीवन का सबसे बड़ा आनंद और सिद्धि है।',
    status: 'published',
    version: 1,
    offlineSizeMb: 4.5,
  },
  {
    id: 'story-4',
    categoryId: 'cat-utsav',
    categoryTitle: 'उत्सव एवं लीला कथाएँ',
    titleDevanagari: 'श्रीगोवर्धन अन्नकूट उत्सव का अलौकिक प्रसंग',
    titleEnglish: 'Shri Govardhan Annakut Utsav',
    subtitle: '५६ भोग, मावे के पहाड़ और श्रीनाथजी का सहस्त्र भुजाओं से भोग आरोगना',
    coverArtwork: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    storyTextHindi: `दीपावली के दूसरे दिन कार्तिक शुक्ल प्रतिपदा को पुष्टिमार्ग में भव्य 'अन्नकूट उत्सव' मनाया जाता है।

द्वापर युग में भगवान श्रीकृष्ण ने इंद्र की पूजा रुकवाकर साक्षात् गिरिराज गोवर्धन की पूजा कराई थी। ब्रजवासियों ने भांति-भांति के पकवान, मावा, खाजा, मठरी, और दूध की मटकियां गिरिराजजी के सम्मुख अर्पित कीं। तब श्रीकृष्ण ने स्वयं एक विशाल दिव्य स्वरूप धारण कर 'मैं ही शैल हूँ' (हंतोऽयं गिरिरूपाऽस्मि) कहते हुए सहस्त्र भुजाओं से समस्त अन्नकूट का भोग आरोग लिया था।

श्रीमहाप्रभुजी ने जतीपुरा (श्रीगोवर्धन) में इसी भाव से विशाल अन्नकूट महोत्सव का पुनः प्राकट्य किया। आज भी नाथद्वारा एवं सभी हवेलियों में मणों-मण चावल का पहाड़ और ५६ भोग सजाए जाते हैं।`,
    audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    audioDurationSeconds: 230,
    durationSeconds: 230,
    readingTimeMinutes: 5,
    ageGroup: 'सभी आयु वर्ग',
    tags: ['अन्नकूट', 'गोवर्धन', 'उत्सव', 'छप्पन भोग'],
    authorSource: 'श्रीमद्भागवत एवं पुष्टिमार्गीय उत्सव भावना',
    narrator: 'आचार्य श्री',
    publishDate: '2026-06-15',
    sequence: 4,
    isFeatured: false,
    moralDevanagari: 'प्रकृति और ईश्वर का आभार प्रकट करना ही वास्तविक उत्सव है।',
    moralHindi: 'प्रकृति और ईश्वर का आभार प्रकट करना ही वास्तविक उत्सव है।',
    status: 'published',
    version: 1,
    offlineSizeMb: 5.1,
  },
  {
    id: 'story-5',
    categoryId: 'cat-navnidhi',
    categoryTitle: 'नव निधि स्वरूप',
    titleDevanagari: 'श्री नवनीतप्रियजी की माखन चोरी बाल लीला',
    titleEnglish: 'Shri Navneet Priyaji Makhan Chori Leela',
    subtitle: 'हाथ में माखन की मटुकिया लिए नन्हे ठाकुरजी का वात्सल्य प्रसंग',
    coverArtwork: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
    storyTextHindi: `श्री नवनीतप्रियजी पुष्टिमार्ग के अत्यंत रसमय बाल स्वरूप हैं। इस स्वरूप में ठाकुरजी घुटनों के बल चलते हुए अपने एक करकमल में ताजा माखन का गोला लिए हुए हैं।

श्रीमहाप्रभुजी जब बालमुकुंद की सेवा करते थे, तो नवनीतप्रियजी साक्षात् बालक बनकर महाप्रभुजी की गोद में बैठकर माखन मिश्री आरोगते थे। जब भी महाप्रभुजी ग्रंथ लिखने बैठते, नन्हे ठाकुरजी कलम पकड़ लेते और मुस्कुराने लगते।

महाप्रभुजी ने उन्हें अत्यंत दुलार से 'नवनीतप्रियजी' (माखन चोर लालजी) नाम दिया। आज भी नाथद्वारा में श्रीनाथजी के मंदिर में प्रथम गृह में नवनीतप्रियजी विराजमान हैं।`,
    audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    audioDurationSeconds: 180,
    durationSeconds: 180,
    readingTimeMinutes: 3,
    ageGroup: '4-8 वर्ष',
    tags: ['नवनीतप्रियजी', 'माखनचोर', 'बाललीला', 'नाथद्वारा'],
    authorSource: 'श्रीवल्लभ चरित्र',
    narrator: 'दीदी',
    publishDate: '2026-06-20',
    sequence: 5,
    isFeatured: false,
    moralDevanagari: 'भगवान को बाल भाव से प्रेम करने पर वे हमारे सबसे प्यारे सखा और लाडले बन जाते हैं।',
    moralHindi: 'भगवान को बाल भाव से प्रेम करने पर वे हमारे सबसे प्यारे सखा और लाडले बन जाते हैं।',
    status: 'published',
    version: 1,
    offlineSizeMb: 3.9,
  },
  {
    id: 'story-6',
    categoryId: 'cat-prerak',
    categoryTitle: 'अन्य प्रेरक प्रसंग',
    titleDevanagari: 'गजोबाई की निस्वार्थ सेवा भावना',
    titleEnglish: 'Gajobai Nishkama Seva Bhavana',
    subtitle: 'पुष्टिमार्गीय कन्याओं के लिए पावन प्रेरणा',
    coverArtwork: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    storyTextHindi: `गजोबाई श्रीगुसाईंजी की परम कृपापात्र शिष्या थीं। वे अपने घर में ठाकुरजी के लिए दिन-रात अत्यंत पवित्र भाव से सुन्दर वस्त्र, पुष्पमालाएं और चरणामृत की सामग्री तैयार करती थीं।

एक बार पड़ोस की एक महिला ने उनसे पूछा — "गजोबाई! तुम संसार के किसी आमोद-प्रमोद में नहीं जातीं, दिन-रात केवल सेवा ही करती हो, तुम्हें क्या मिलता है?"

गजोबाई ने अत्यंत विनम्रता से उत्तर दिया — "संसार की वस्तुओं का सुख क्षणिक है, परन्तु जब मैं अपने प्यारे गोपाल के लिए एक भी फूल पिरोती हूँ, तो जो अलौकिक शांति हृदय को मिलती है, वह तीनों लोकों में कहीं नहीं है।"

गजोबाई का यह प्रसंग सिखाता है कि निस्वार्थ सेवा ही मन को सच्चा संतोष प्रदान करती है।`,
    audioUrl: 'https://actions.google.com/sounds/v1/water/stream_water.ogg',
    audioDurationSeconds: 175,
    durationSeconds: 175,
    readingTimeMinutes: 3,
    ageGroup: '8-12 वर्ष',
    tags: ['गजोबाई', 'वार्ता', 'सेवा', 'संस्कार'],
    authorSource: 'दो सौ बावन वैष्णवन की वार्ता',
    narrator: 'पाठशाला गुरु',
    publishDate: '2026-06-25',
    sequence: 6,
    isFeatured: false,
    moralDevanagari: 'सच्ची सेवा वही है जो बिना किसी दिखावे और स्वार्थ के केवल प्रभु की प्रसन्नता के लिए की जाए।',
    moralHindi: 'सच्ची सेवा वही है जो बिना किसी दिखावे और स्वार्थ के केवल प्रभु की प्रसन्नता के लिए की जाए।',
    status: 'published',
    version: 1,
    offlineSizeMb: 3.8,
  }
];
