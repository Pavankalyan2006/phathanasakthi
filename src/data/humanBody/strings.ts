// Multilingual UI strings for Human Body Explorer (English, Telugu, Hindi).

import type { UiLang } from '../uiStrings';
import type { AnatomyLayer, AnimationMode, CameraView, SectionId } from './types';

type StringKey =
  | 'tooltip'
  | 'pageTitle'
  | 'pageSubtitle'
  | 'back'
  | 'home'
  | 'explore'
  | 'searchPlaceholder'
  | 'searchNoMatch'
  | 'mode3d'
  | 'mode2d'
  | 'webglFallbackNotice'
  | 'classFallbackNotice'
  | 'medicalDisclaimer'
  | 'layersLabel'
  | 'cameraLabel'
  | 'zoomIn'
  | 'zoomOut'
  | 'resetCamera'
  | 'animControls'
  | 'play'
  | 'pause'
  | 'resume'
  | 'replay'
  | 'restart'
  | 'slowMotion'
  | 'normalSpeed'
  | 'stepBack'
  | 'stepForward'
  | 'listen'
  | 'stopAudio'
  | 'captions'
  | 'location'
  | 'function'
  | 'howItWorks'
  | 'example'
  | 'facts'
  | 'relatedSystems'
  | 'analogyNote'
  | 'quickCheck'
  | 'markStudied'
  | 'studied'
  | 'completeSection'
  | 'sectionCompleted'
  | 'takeQuiz'
  | 'quizTitle'
  | 'questionOf'
  | 'submitAnswer'
  | 'nextQuestion'
  | 'finishQuiz'
  | 'quizScore'
  | 'retryQuiz'
  | 'reviewAnswers'
  | 'correct'
  | 'incorrect'
  | 'explanation'
  | 'starsEarned'
  | 'alreadyRewarded'
  | 'progressTitle'
  | 'partsListLabel'
  | 'selectPartPrompt'
  | 'interactiveActivity'
  | 'stepByStep'
  | 'interactions'
  | 'bodySafetyLink'
  | 'reviewedSource'
  | 'loading3d'
  | 'movementDemo'
  | 'relaxedState'
  | 'contractedState'
  | 'chooseOption'
  | 'dragOrTapHint'
  | 'offlineSaved'
  | 'syncedServer';

const STRINGS: Record<StringKey, Record<UiLang, string>> = {
  tooltip: {
    English: 'Learn Human Body',
    Telugu: 'మానవ శరీరం నేర్చుకోండి',
    Hindi: 'मानव शरीर सीखें',
  },
  pageTitle: {
    English: 'Explore the Human Body',
    Telugu: 'మానవ శరీరాన్ని అన్వేషించండి',
    Hindi: 'मानव शरीर का अन्वेषण करें',
  },
  pageSubtitle: {
    English: 'Discover how our amazing body works!',
    Telugu: 'మన అద్భుతమైన శరీరం ఎలా పనిచేస్తుందో తెలుసుకోండి!',
    Hindi: 'जानिए हमारा अद्भुत शरीर कैसे काम करता है!',
  },
  back: { English: 'Back', Telugu: 'వెనక్కి', Hindi: 'वापस' },
  home: { English: 'Explorer Home', Telugu: 'ప్రధాన పేజీ', Hindi: 'मुख्य पृष्ठ' },
  explore: { English: 'Explore', Telugu: 'అన్వేషించండి', Hindi: 'अन्वेषण करें' },
  searchPlaceholder: {
    English: 'Search body parts, organs, bones, systems...',
    Telugu: 'అవయవాలు, ఎముకలు, వ్యవస్థలు వెతకండి...',
    Hindi: 'अंग, हड्डियाँ, तंत्र खोजें...',
  },
  searchNoMatch: {
    English: 'No matching body part or topic found.',
    Telugu: 'సరిపోయే అవయవం లేదా అంశం కనబడలేదు.',
    Hindi: 'कोई मिलता-जुलता अंग या विषय नहीं मिला।',
  },
  mode3d: { English: '3D Model', Telugu: '3D నమూనా', Hindi: '3D मॉडल' },
  mode2d: { English: '2D Diagram', Telugu: '2D చిత్రం', Hindi: '2D चित्र' },
  webglFallbackNotice: {
    English: 'Showing the accessible 2D anatomical diagram. Every lesson and quiz works completely here.',
    Telugu: 'సులభమైన 2D శరీర చిత్రం చూపబడుతోంది. అన్ని పాఠాలు మరియు క్విజ్‌లు ఇక్కడ పూర్తిగా పనిచేస్తాయి.',
    Hindi: 'सुगम 2D शरीर चित्र दिखाया जा रहा है। सभी पाठ और क्विज़ यहाँ पूरी तरह काम करते हैं।',
  },
  classFallbackNotice: {
    English: 'Class not set on profile — showing Class 1–2 foundational level. Ask your teacher to update your class.',
    Telugu: 'ప్రొఫైల్‌లో తరగతి సెట్ చేయబడలేదు — 1–2 తరగతి స్థాయి చూపబడుతోంది.',
    Hindi: 'प्रोफ़ाइल में कक्षा सेट नहीं है — कक्षा 1–2 स्तर दिखाया जा रहा है।',
  },
  medicalDisclaimer: {
    English: 'For school science education only. This explorer does not provide medical diagnosis or treatment advice. Always consult a doctor or trusted adult for health concerns.',
    Telugu: 'పాఠశాల విజ్ఞాన విద్య కోసం మాత్రమే. ఇది వైద్య సలహా లేదా చికిత్స కాదు. ఆరోగ్య సమస్యలకు డాక్టర్ లేదా పెద్దలను సంప్రదించండి.',
    Hindi: 'केवल विद्यालयी विज्ञान शिक्षा के लिए। यह चिकित्सा निदान या उपचार की सलाह नहीं है। स्वास्थ्य संबंधी प्रश्नों के लिए डॉक्टर या बड़े से मिलें।',
  },
  layersLabel: { English: 'Body Layers', Telugu: 'శరీర పొరలు', Hindi: 'शरीर की परतें' },
  cameraLabel: { English: 'Camera View', Telugu: 'దృశ్య కోణం', Hindi: 'कैमरा दृश्य' },
  zoomIn: { English: 'Zoom In', Telugu: 'దగ్గరకు జూమ్', Hindi: 'ज़ूम इन' },
  zoomOut: { English: 'Zoom Out', Telugu: 'దూరంగా జూమ్', Hindi: 'ज़ूम आउट' },
  resetCamera: { English: 'Reset View', Telugu: 'రీసెట్', Hindi: 'रीसेट' },
  animControls: { English: 'Animation Controls', Telugu: 'యానిమేషన్ నియంత్రణలు', Hindi: 'एनीमेशन नियंत्रण' },
  play: { English: 'Play', Telugu: 'ప్లే', Hindi: 'चलाएँ' },
  pause: { English: 'Pause', Telugu: 'ఆపు', Hindi: 'रोकें' },
  resume: { English: 'Resume', Telugu: 'కొనసాగించు', Hindi: 'जारी रखें' },
  replay: { English: 'Replay', Telugu: 'మళ్లీ చూడు', Hindi: 'फिर चलाएँ' },
  restart: { English: 'Restart', Telugu: 'మొదటి నుండి', Hindi: 'शुरू से' },
  slowMotion: { English: 'Slow Motion', Telugu: 'నెమ్మదిగా', Hindi: 'धीमी गति' },
  normalSpeed: { English: 'Normal Speed', Telugu: 'సాధారణ వేగం', Hindi: 'सामान्य गति' },
  stepBack: { English: 'Step Back', Telugu: 'మునుపటి దశ', Hindi: 'पिछला चरण' },
  stepForward: { English: 'Step Forward', Telugu: 'తదుపరి దశ', Hindi: 'अगला चरण' },
  listen: { English: 'Listen', Telugu: 'వినండి', Hindi: 'सुनें' },
  stopAudio: { English: 'Stop Audio', Telugu: 'ఆడియో ఆపు', Hindi: 'ऑडियो रोकें' },
  captions: { English: 'Caption', Telugu: 'వివరణ పాఠం', Hindi: 'उपशीर्षक' },
  location: { English: 'Where it is located', Telugu: 'ఇది ఎక్కడ ఉంటుంది', Hindi: 'यह कहाँ स्थित है' },
  function: { English: 'Main Function', Telugu: 'ప్రధాన పని', Hindi: 'मुख्य कार्य' },
  howItWorks: { English: 'How It Works', Telugu: 'ఇది ఎలా పనిచేస్తుంది', Hindi: 'यह कैसे काम करता है' },
  example: { English: 'Everyday Example', Telugu: 'రోజువారీ ఉదాహరణ', Hindi: 'दैनिक उदाहरण' },
  facts: { English: 'Science Facts', Telugu: 'విజ్ఞాన వాస్తవాలు', Hindi: 'विज्ञान तथ्य' },
  relatedSystems: { English: 'Related Body Systems', Telugu: 'సంబంధిత శరీర వ్యవస్థలు', Hindi: 'संबंधित शरीर तंत्र' },
  analogyNote: { English: 'Helpful analogy', Telugu: 'సులభమైన పోలిక', Hindi: 'सरल तुलना' },
  quickCheck: { English: 'Quick Knowledge Check', Telugu: 'చిన్న ప్రశ్న', Hindi: 'त्वरित ज्ञान जाँच' },
  markStudied: { English: 'Mark as Studied', Telugu: 'నేర్చుకున్నాను', Hindi: 'अध्ययन पूर्ण' },
  studied: { English: 'Studied', Telugu: 'నేర్చుకున్నారు', Hindi: 'अध्ययन किया' },
  completeSection: { English: 'Complete Section Lesson', Telugu: 'విభాగం పూర్తి చేయి', Hindi: 'अध्याय पूरा करें' },
  sectionCompleted: { English: 'Section Completed', Telugu: 'విభాగం పూర్తయింది', Hindi: 'अध्याय पूर्ण' },
  takeQuiz: { English: 'Take 10-Question Quiz', Telugu: '10 ప్రశ్నల క్విజ్ రాయండి', Hindi: '10 प्रश्नों की क्विज़ दें' },
  quizTitle: { English: 'Knowledge Quiz', Telugu: 'విజ్ఞాన క్విజ్', Hindi: 'ज्ञान क्विज़' },
  questionOf: { English: 'Question {n} of {total}', Telugu: 'ప్రశ్న {n} / {total}', Hindi: 'प्रश्न {n} / {total}' },
  submitAnswer: { English: 'Check Answer', Telugu: 'జవాబు పరిశీలించు', Hindi: 'उत्तर जाँचें' },
  nextQuestion: { English: 'Next Question', Telugu: 'తదుపరి ప్రశ్న', Hindi: 'अगला प्रश्न' },
  finishQuiz: { English: 'Finish & See Score', Telugu: 'పూర్తి చేసి స్కోర్ చూడండి', Hindi: 'समाप्त करें और स्कोर देखें' },
  quizScore: { English: 'Your Score', Telugu: 'మీ స్కోర్', Hindi: 'आपका स्कोर' },
  retryQuiz: { English: 'Retry Quiz', Telugu: 'మళ్లీ ప్రయత్నించండి', Hindi: 'फिर से प्रयास करें' },
  reviewAnswers: { English: 'Review All Answers', Telugu: 'అన్ని జవాబులు సమీక్షించండి', Hindi: 'सभी उत्तर देखें' },
  correct: { English: 'Correct', Telugu: 'సరైనది', Hindi: 'सही' },
  incorrect: { English: 'Not quite', Telugu: 'సరికాదు', Hindi: 'सही नहीं' },
  explanation: { English: 'Explanation', Telugu: 'వివరణ', Hindi: 'व्याख्या' },
  starsEarned: { English: '+{n} Stars Earned!', Telugu: '+{n} నక్షత్రాలు సంపాదించారు!', Hindi: '+{n} सितारे मिले!' },
  alreadyRewarded: { English: 'Stars already earned for this quiz in your class — great practice!', Telugu: 'ఈ క్విజ్ నక్షత్రాలు ఇప్పటికే వచ్చాయి — మంచి అభ్యాసం!', Hindi: 'इस क्विज़ के सितारे पहले ही मिल चुके हैं — शानदार अभ्यास!' },
  progressTitle: { English: 'Your Learning Progress', Telugu: 'మీ అభ్యాస పురోగతి', Hindi: 'आपकी सीखने की प्रगति' },
  partsListLabel: { English: 'Text Index (Accessible List)', Telugu: 'అవయవాల జాబితా', Hindi: 'अंगों की सूची' },
  selectPartPrompt: {
    English: 'Tap any body part on the 3D model or pick from the list to inspect it.',
    Telugu: '3D నమూనాలో ఏదైనా అవయవాన్ని తాకండి లేదా జాబితా నుండి ఎంచుకోండి.',
    Hindi: '3D मॉडल पर किसी भी अंग को चुनें या सूची से चुनें।',
  },
  interactiveActivity: { English: 'Interactive Activity', Telugu: 'ఇంటరాక్టివ్ యాక్టివిటీ', Hindi: 'इंटरैक्टिव गतिविधि' },
  stepByStep: { English: 'How It Works Step by Step', Telugu: 'దశలవారీగా ఎలా పనిచేస్తుంది', Hindi: 'चरण-दर-चरण कार्यप्रणाली' },
  interactions: { English: 'How It Connects to Other Systems', Telugu: 'ఇతర వ్యవస్థలతో సంబంధం', Hindi: 'अन्य तंत्रों से संबंध' },
  bodySafetyLink: { English: 'Open My Body, My Safety', Telugu: 'నా శరీరం, నా భద్రత తెరవండి', Hindi: 'मेरा शरीर, मेरी सुरक्षा खोलें' },
  reviewedSource: {
    English: 'Learning content following NCERT / SCERT topics, not yet reviewed by a teacher or doctor. It is not medical advice',
    Telugu: 'NCERT / SCERT అంశాల ఆధారంగా రాసిన అభ్యాస సమాచారం; ఉపాధ్యాయులు లేదా వైద్యులు ఇంకా సమీక్షించలేదు. ఇది వైద్య సలహా కాదు',
    Hindi: 'NCERT / SCERT विषयों पर आधारित सीखने की सामग्री; अभी शिक्षक या डॉक्टर ने इसकी समीक्षा नहीं की है। यह चिकित्सा सलाह नहीं है',
  },
  loading3d: { English: 'Preparing 3D Human Body Model...', Telugu: '3D మానవ శరీర నమూనా సిద్ధమవుతోంది...', Hindi: '3D मानव शरीर मॉडल तैयार हो रहा है...' },
  movementDemo: { English: 'Bones, Muscles & Joints Together', Telugu: 'ఎముకలు, కండరాలు మరియు కీళ్ళు కలిసి పనిచేయుట', Hindi: 'हड्डियाँ, मांसपेशियाँ और जोड़ एक साथ' },
  relaxedState: { English: 'Arm Extended (Biceps Relaxed)', Telugu: 'చేయి చాచినప్పుడు (బైసెప్స్ విశ్రాంతి)', Hindi: 'बाँह सीधी (बाइसेप्स शिथिल)' },
  contractedState: { English: 'Arm Bent (Biceps Contracted)', Telugu: 'చేయి మడిచినప్పుడు (బైసెప్స్ సంకోచం)', Hindi: 'बाँह मुड़ी (बाइसेप्स संकुचित)' },
  chooseOption: { English: 'Select an answer', Telugu: 'జవాబు ఎంచుకోండి', Hindi: 'उत्तर चुनें' },
  dragOrTapHint: {
    English: 'Drag a label or tap a label and then tap the matching slot.',
    Telugu: 'లేబుల్‌ను లాగండి లేదా తాకి సరైన స్థానంలో ఉంచండి.',
    Hindi: 'लेबल को खींचें या टैप करके सही स्थान पर रखें।',
  },
  offlineSaved: { English: 'Saved on this device', Telugu: 'ఈ పరికరంలో సేవ్ చేయబడింది', Hindi: 'इस डिवाइस पर सहेजा गया' },
  syncedServer: { English: 'Synced with your profile', Telugu: 'మీ ప్రొఫైల్‌తో సింక్ అయింది', Hindi: 'आपकी प्रोफ़ाइल से सिंक' },
};

export function hb(lang: UiLang, key: StringKey, vars?: Record<string, string | number>): string {
  let out = STRINGS[key]?.[lang] || STRINGS[key]?.English || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
  }
  return out;
}

export const LAYER_LABELS: Record<AnatomyLayer, Record<UiLang, string>> = {
  external: { English: 'External Body', Telugu: 'బాహ్య శరీరం', Hindi: 'बाहरी शरीर' },
  skeleton: { English: 'Skeleton', Telugu: 'అస్థిపంజరం', Hindi: 'कंकाल' },
  muscular: { English: 'Muscular', Telugu: 'కండర వ్యవస్థ', Hindi: 'मांसपेशीय' },
  nervous: { English: 'Nervous', Telugu: 'నాడీ వ్యవస్థ', Hindi: 'तंत्रिका तंत्र' },
  circulatory: { English: 'Circulatory', Telugu: 'రక్తప్రసరణ', Hindi: 'परिसंचरण' },
  respiratory: { English: 'Respiratory', Telugu: 'శ్వాసకోశ', Hindi: 'श्वसन तंत्र' },
  digestive: { English: 'Digestive', Telugu: 'జీర్ణ వ్యవస్థ', Hindi: 'पाचन तंत्र' },
  urinary: { English: 'Urinary', Telugu: 'మూత్ర వ్యవస్థ', Hindi: 'मूत्र तंत्र' },
  organs: { English: 'Internal Organs', Telugu: 'అంతర్గత అవయవాలు', Hindi: 'आंतरिक अंग' },
};

export const CAMERA_LABELS: Record<CameraView, Record<UiLang, string>> = {
  front: { English: 'Front', Telugu: 'ముందు', Hindi: 'सामने' },
  back: { English: 'Back', Telugu: 'వెనుక', Hindi: 'पीछे' },
  left: { English: 'Left Side', Telugu: 'ఎడమ వైపు', Hindi: 'बायाँ भाग' },
  right: { English: 'Right Side', Telugu: 'కుడి వైపు', Hindi: 'दायाँ भाग' },
};

export const ANIMATION_LABELS: Record<AnimationMode, Record<UiLang, string>> = {
  idle: { English: 'Gentle Breathing', Telugu: 'సాధారణ శ్వాస', Hindi: 'सामान्य श्वास' },
  heartbeat: { English: 'Heartbeat & Circulation', Telugu: 'గుండె కొట్టుకోవడం', Hindi: 'हृदय की धड़कन' },
  breathing: { English: 'Breathing & Lungs', Telugu: 'శ్వాసక్రియ', Hindi: 'श्वसन क्रिया' },
  digestion: { English: 'Food Digestion Flow', Telugu: 'ఆహార జీర్ణక్రియ', Hindi: 'भोजन पाचन क्रम' },
  muscle: { English: 'Muscle Contraction', Telugu: 'కండర సంకోచం', Hindi: 'मांसपेशी संकुचन' },
  nervous: { English: 'Nerve Signal Travel', Telugu: 'నాడీ సంకేత ప్రయాణం', Hindi: 'तंत्रिका संकेत प्रवाह' },
  skeleton: { English: 'Joint & Bone Motion', Telugu: 'కీలు మరియు ఎముక కదలిక', Hindi: 'जोड़ और हड्डी गति' },
};

export const SECTION_CARDS: Array<{
  id: SectionId;
  title: Record<UiLang, string>;
  description: Record<UiLang, string>;
  defaultLayer: AnatomyLayer;
  defaultAnim: AnimationMode;
  accent: string;
  surface: string;
  previewKind: SectionId;
}> = [
  {
    id: 'external',
    title: {
      English: 'External Body Parts',
      Telugu: 'బాహ్య శరీర భాగాలు',
      Hindi: 'बाहरी शारीरिक अंग',
    },
    description: {
      English: 'Explore 23 visible parts from head to toes and learn how each helps us every day.',
      Telugu: 'తల నుండి కాలి వేళ్ల వరకు 23 బాహ్య భాగాలు మరియు వాటి ఉపయోగాలు తెలుసుకోండి.',
      Hindi: 'सिर से पैर की उंगलियों तक 23 बाहरी अंगों और उनके कार्यों को जानें।',
    },
    defaultLayer: 'external',
    defaultAnim: 'idle',
    accent: '#0284c7',
    surface: 'from-sky-50 via-white to-cyan-50 border-sky-200',
    previewKind: 'external',
  },
  {
    id: 'organs',
    title: {
      English: 'Internal Organs',
      Telugu: 'అంతర్గత అవయవాలు',
      Hindi: 'आंतरिक अंग',
    },
    description: {
      English: 'Look inside the body to study 10 vital organs including the brain, heart, lungs, and stomach.',
      Telugu: 'మెదడు, గుండె, ఊపిరితిత్తులు, కడుపు వంటి 10 ప్రధాన అంతర్గత అవయవాలను పరిశీలించండి.',
      Hindi: 'मस्तिष्क, हृदय, फेफड़े और पेट सहित 10 प्रमुख आंतरिक अंगों का अध्ययन करें।',
    },
    defaultLayer: 'organs',
    defaultAnim: 'heartbeat',
    accent: '#e11d48',
    surface: 'from-rose-50 via-white to-orange-50 border-rose-200',
    previewKind: 'organs',
  },
  {
    id: 'skeleton',
    title: {
      English: 'Skeleton and Muscles',
      Telugu: 'అస్థిపంజరం మరియు కండరాలు',
      Hindi: 'कंकाल और मांसपेशियाँ',
    },
    description: {
      English: 'See how major bones, joints, and muscles work together to support and move your body.',
      Telugu: 'ఎముకలు, కీళ్ళు మరియు కండరాలు కలిసి మన శరీరానికి బలం, కదలిక ఎలా ఇస్తాయో చూడండి.',
      Hindi: 'देखें कि हड्डियाँ, जोड़ और मांसपेशियाँ मिलकर शरीर को सहारा और गति कैसे देती हैं।',
    },
    defaultLayer: 'skeleton',
    defaultAnim: 'skeleton',
    accent: '#d97706',
    surface: 'from-amber-50 via-white to-yellow-50 border-amber-200',
    previewKind: 'skeleton',
  },
  {
    id: 'systems',
    title: {
      English: 'Human Body Systems',
      Telugu: 'మానవ శరీర వ్యవస్థలు',
      Hindi: 'मानव शरीर तंत्र',
    },
    description: {
      English: 'Follow 7 connected systems step by step: skeletal, muscular, nervous, circulatory, respiratory, digestive, and urinary.',
      Telugu: '7 ముఖ్య శరీర వ్యవస్థలు ఒకదానితో ఒకటి కలిసి ఎలా పనిచేస్తాయో దశలవారీగా తెలుసుకోండి.',
      Hindi: '7 जुड़े हुए शरीर तंत्रों को चरण-दर-चरण समझें और उनकी आपसी साझेदारी देखें।',
    },
    defaultLayer: 'circulatory',
    defaultAnim: 'heartbeat',
    accent: '#7c3aed',
    surface: 'from-violet-50 via-white to-indigo-50 border-violet-200',
    previewKind: 'systems',
  },
  {
    id: 'senses',
    title: {
      English: 'Five Senses',
      Telugu: 'పంచేంద్రియాలు',
      Hindi: 'पाँच इंद्रियाँ',
    },
    description: {
      English: 'Discover sight, hearing, smell, taste, and touch through safe everyday activities.',
      Telugu: 'చూపు, వినికిడి, వాసన, రుచి మరియు స్పర్శ మన పరిసరాలను ఎలా తెలియజేస్తాయో తెలుసుకోండి.',
      Hindi: 'दृष्टि, श्रवण, गंध, स्वाद और स्पर्श को सुरक्षित गतिविधियों से समझें।',
    },
    defaultLayer: 'external',
    defaultAnim: 'nervous',
    accent: '#059669',
    surface: 'from-emerald-50 via-white to-teal-50 border-emerald-200',
    previewKind: 'senses',
  },
  {
    id: 'health',
    title: {
      English: 'Health and Body Care',
      Telugu: 'ఆరోగ్యం మరియు శరీర సంరక్షణ',
      Hindi: 'स्वास्थ्य और शरीर की देखभाल',
    },
    description: {
      English: 'Build healthy daily habits: handwashing, dental care, nutrition, exercise, sleep, water, and posture.',
      Telugu: 'చేతులు కడుక్కోవడం, దంత సంరక్షణ, పోషకాహారం, వ్యాయామం, నిద్ర, నీరు మరియు సరైన భంగిమ నేర్చుకోండి.',
      Hindi: 'स्वच्छता, हाथ धोना, दांतों की देखभाल, पोषण, व्यायाम, नींद, जल और सही मुद्रा सीखें।',
    },
    defaultLayer: 'external',
    defaultAnim: 'idle',
    accent: '#0d9488',
    surface: 'from-teal-50 via-white to-emerald-50 border-teal-200',
    previewKind: 'health',
  },
];
