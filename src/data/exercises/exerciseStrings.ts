// The words of the child-facing Exercises screens (Yoga and Karate) in
// English, Telugu and Hindi. Every line can also be spoken aloud, so keep it
// short and in the words a child hears at home and school. Teacher and
// headmaster screens stay in English, like the rest of the staff app.
// Unit tested: every key in all three languages, each in its own script.
import { UiLang } from '../uiStrings';

const S = {
  exercises: { English: 'Exercises', Telugu: 'వ్యాయామాలు', Hindi: 'व्यायाम' },
  exercisesSay: {
    English: 'Yoga and Karate. Move, breathe and feel strong.',
    Telugu: 'యోగా మరియు కరాటే. కదలండి, శ్వాస తీసుకోండి, బలంగా ఉండండి.',
    Hindi: 'योग और कराटे। हिलो-डुलो, साँस लो, मज़बूत बनो।',
  },
  yoga: { English: 'Yoga', Telugu: 'యోగా', Hindi: 'योग' },
  karate: { English: 'Karate', Telugu: 'కరాటే', Hindi: 'कराटे' },
  yogaSay: {
    English: 'Gentle poses and slow breathing.',
    Telugu: 'మెల్లని ఆసనాలు, నెమ్మదిగా శ్వాస.',
    Hindi: 'आसान आसन और धीमी साँस।',
  },
  karateSay: {
    English: 'Stances, blocks and kicks in the air. No touching anyone.',
    Telugu: 'నిలబడే తీరు, అడ్డుకోవడం, గాలిలో కిక్కులు. ఎవరినీ తాకకూడదు.',
    Hindi: 'खड़े होने का तरीका, बचाव और हवा में किक। किसी को छूना नहीं।',
  },
  chooseModule: { English: 'What shall we do today?', Telugu: 'ఈ రోజు ఏమి చేద్దాం?', Hindi: 'आज हम क्या करें?' },
  chooseInstructor: { English: 'Choose your guide', Telugu: 'మీ గైడ్‌ను ఎంచుకోండి', Hindi: 'अपना साथी चुनो' },
  instructorNote: {
    English: 'Both guides teach the same lessons. Pick the one you like.',
    Telugu: 'ఇద్దరు గైడ్‌లు ఒకే పాఠాలు నేర్పిస్తారు. మీకు నచ్చినవారిని ఎంచుకోండి.',
    Hindi: 'दोनों साथी एक जैसे पाठ सिखाते हैं। जो पसंद हो उसे चुनो।',
  },
  change: { English: 'Change', Telugu: 'మార్చు', Hindi: 'बदलो' },
  level_beginner: { English: 'Beginner', Telugu: 'ప్రారంభ స్థాయి', Hindi: 'शुरुआती' },
  level_intermediate: { English: 'Intermediate', Telugu: 'మధ్య స్థాయి', Hindi: 'मध्यम' },
  level_advanced: { English: 'Advanced', Telugu: 'ఉన్నత స్థాయి', Hindi: 'उन्नत' },
  episodeN: { English: 'Episode {n}', Telugu: 'ఎపిసోడ్ {n}', Hindi: 'एपिसोड {n}' },
  minutesN: { English: '{n} min', Telugu: '{n} నిమి', Hindi: '{n} मिनट' },
  start: { English: 'Start', Telugu: 'మొదలుపెట్టు', Hindi: 'शुरू करो' },
  continue: { English: 'Continue', Telugu: 'కొనసాగించు', Hindi: 'आगे बढ़ो' },
  continueFrom: { English: 'Continue from step {n}', Telugu: '{n}వ దశ నుండి కొనసాగించు', Hindi: 'चरण {n} से आगे बढ़ो' },
  startOver: { English: 'Start from the beginning', Telugu: 'మొదటి నుండి మొదలుపెట్టు', Hindi: 'शुरू से करो' },
  practiseAgain: { English: 'Practise again', Telugu: 'మళ్ళీ సాధన చేయి', Hindi: 'फिर से अभ्यास करो' },
  nextForYou: { English: 'Next for you', Telugu: 'మీ తర్వాతి పాఠం', Hindi: 'तुम्हारा अगला पाठ' },
  allDone: {
    English: 'You have practised every open episode. Wonderful!',
    Telugu: 'తెరిచిన అన్ని ఎపిసోడ్‌లు సాధన చేశారు. అద్భుతం!',
    Hindi: 'तुमने सभी खुले एपिसोड का अभ्यास कर लिया। बहुत बढ़िया!',
  },
  lockedPractise: {
    English: 'Practise {n} more Beginner episodes to open this level.',
    Telugu: 'ఈ స్థాయి తెరవడానికి ఇంకా {n} ప్రారంభ ఎపిసోడ్‌లు సాధన చేయండి.',
    Hindi: 'यह स्तर खोलने के लिए {n} और शुरुआती एपिसोड का अभ्यास करो।',
  },
  lockedPractiseMid: {
    English: 'Practise {n} more Intermediate episodes to open this level.',
    Telugu: 'ఈ స్థాయి తెరవడానికి ఇంకా {n} మధ్య స్థాయి ఎపిసోడ్‌లు సాధన చేయండి.',
    Hindi: 'यह स्तर खोलने के लिए {n} और मध्यम एपिसोड का अभ्यास करो।',
  },
  lockedTeacher: {
    English: 'Your teacher will open this level when you are ready.',
    Telugu: 'మీరు సిద్ధంగా ఉన్నప్పుడు మీ ఉపాధ్యాయులు ఈ స్థాయిని తెరుస్తారు.',
    Hindi: 'जब तुम तैयार होगे, तुम्हारे शिक्षक यह स्तर खोलेंगे।',
  },
  locked: { English: 'Locked', Telugu: 'మూసి ఉంది', Hindi: 'बंद है' },
  safetyTitle: { English: 'Before we start', Telugu: 'మొదలుపెట్టే ముందు', Hindi: 'शुरू करने से पहले' },
  safetySpace: {
    English: 'I have a clear space around me.',
    Telugu: 'నా చుట్టూ ఖాళీ స్థలం ఉంది.',
    Hindi: 'मेरे चारों ओर खाली जगह है।',
  },
  safetyFeel: {
    English: 'I feel well today. Nothing hurts.',
    Telugu: 'ఈ రోజు నేను బాగున్నాను. ఏమీ నొప్పి లేదు.',
    Hindi: 'आज मैं ठीक हूँ। कहीं दर्द नहीं है।',
  },
  safetyWater: {
    English: 'I can rest and drink water when I need to.',
    Telugu: 'అవసరమైనప్పుడు నేను విశ్రాంతి తీసుకుని నీళ్ళు తాగగలను.',
    Hindi: 'ज़रूरत हो तो मैं आराम करके पानी पी सकता हूँ।',
  },
  safetyAdult: {
    English: 'An adult is nearby.',
    Telugu: 'దగ్గరలో ఒక పెద్దవారు ఉన్నారు.',
    Hindi: 'पास में कोई बड़ा है।',
  },
  safetyInstructor: {
    English: 'My teacher or a trained instructor is with me.',
    Telugu: 'నా ఉపాధ్యాయులు లేదా శిక్షణ పొందిన బోధకులు నాతో ఉన్నారు.',
    Hindi: 'मेरे शिक्षक या प्रशिक्षित प्रशिक्षक मेरे साथ हैं।',
  },
  safetyTickAll: {
    English: 'Tick each one to start.',
    Telugu: 'మొదలుపెట్టడానికి ప్రతి దానిని టిక్ చేయండి.',
    Hindi: 'शुरू करने के लिए हर एक पर टिक करो।',
  },
  imReady: { English: "I'm ready", Telugu: 'నేను సిద్ధం', Hindi: 'मैं तैयार हूँ' },
  notToday: { English: 'Not today', Telugu: 'ఈ రోజు కాదు', Hindi: 'आज नहीं' },
  adultNeeded: {
    English: 'Do this with an adult nearby.',
    Telugu: 'దగ్గరలో పెద్దవారు ఉన్నప్పుడు చేయండి.',
    Hindi: 'यह किसी बड़े के पास रहते हुए करो।',
  },
  instructorNeeded: {
    English: 'Do this with your teacher or a trained instructor.',
    Telugu: 'మీ ఉపాధ్యాయులు లేదా శిక్షణ పొందిన బోధకులతో చేయండి.',
    Hindi: 'यह अपने शिक्षक या प्रशिक्षित प्रशिक्षक के साथ करो।',
  },
  warmup: { English: 'Warm-up', Telugu: 'వార్మప్', Hindi: 'वार्म-अप' },
  cooldown: { English: 'Cool-down', Telugu: 'కూల్-డౌన్', Hindi: 'कूल-डाउन' },
  stepOf: { English: 'Step {n} of {total}', Telugu: '{total}లో {n}వ దశ', Hindi: '{total} में से चरण {n}' },
  back: { English: 'Back', Telugu: 'వెనక్కి', Hindi: 'पीछे' },
  next: { English: 'Next', Telugu: 'తర్వాత', Hindi: 'आगे' },
  pause: { English: 'Pause', Telugu: 'ఆపు', Hindi: 'रोको' },
  view3d: { English: '3D', Telugu: '3డి', Hindi: '3डी' },
  viewDrawing: { English: 'Drawing', Telugu: 'బొమ్మ', Hindi: 'चित्र' },
  viewLabel: { English: 'How to show the guide', Telugu: 'గైడ్‌ను ఎలా చూపాలి', Hindi: 'साथी को कैसे दिखाएँ' },
  slowMotion: { English: 'Slow', Telugu: 'నెమ్మది', Hindi: 'धीमा' },
  normalSpeed: { English: 'Normal', Telugu: 'మామూలు', Hindi: 'सामान्य' },
  speedLabel: { English: 'Speed', Telugu: 'వేగం', Hindi: 'गति' },
  replay: { English: 'Replay', Telugu: 'మళ్ళీ చూడు', Hindi: 'फिर से देखो' },
  cameraLabel: { English: 'Camera', Telugu: 'కెమెరా', Hindi: 'कैमरा' },
  camAngle: { English: 'Angle', Telugu: 'కోణం', Hindi: 'तिरछा' },
  camFront: { English: 'Front', Telugu: 'ముందు', Hindi: 'सामने' },
  camSide: { English: 'Side', Telugu: 'పక్క', Hindi: 'बगल' },
  camClose: { English: 'Zoom in', Telugu: 'దగ్గరగా', Hindi: 'पास से' },
  dragToTurn: { English: 'Drag to turn the guide around.', Telugu: 'గైడ్‌ను తిప్పడానికి లాగండి.', Hindi: 'साथी को घुमाने के लिए खींचो।' },
  play: { English: 'Play', Telugu: 'ప్లే', Hindi: 'चलाओ' },
  listen: { English: 'Listen', Telugu: 'విను', Hindi: 'सुनो' },
  close: { English: 'Close', Telugu: 'మూసివేయి', Hindi: 'बंद करो' },
  breathsN: { English: '{n} slow breaths', Telugu: '{n} నెమ్మది శ్వాసలు', Hindi: '{n} धीमी साँसें' },
  repsN: { English: 'Do it {n} times', Telugu: '{n} సార్లు చేయండి', Hindi: '{n} बार करो' },
  whyItHelps: { English: 'Why it helps', Telugu: 'ఇది ఎందుకు మంచిది', Hindi: 'यह क्यों अच्छा है' },
  breathing: { English: 'Breathing', Telugu: 'శ్వాస', Hindi: 'साँस' },
  careful: { English: 'Be careful', Telugu: 'జాగ్రత్త', Hindi: 'ध्यान रखो' },
  easierWay: { English: 'Easier way', Telugu: 'సులభమైన మార్గం', Hindi: 'आसान तरीका' },
  safety: { English: 'Safety', Telugu: 'భద్రత', Hindi: 'सुरक्षा' },
  whatYouLearn: { English: 'What you will learn', Telugu: 'మీరు ఏమి నేర్చుకుంటారు', Hindi: 'तुम क्या सीखोगे' },
  youNeed: { English: 'You need', Telugu: 'మీకు కావలసినవి', Hindi: 'तुम्हें चाहिए' },
  didYouPractise: {
    English: 'Did you practise it with your body?',
    Telugu: 'మీరు శరీరంతో సాధన చేశారా?',
    Hindi: 'क्या तुमने शरीर से अभ्यास किया?',
  },
  checkSlow: {
    English: 'I did every step slowly.',
    Telugu: 'ప్రతి దశను నెమ్మదిగా చేశాను.',
    Hindi: 'मैंने हर चरण धीरे-धीरे किया।',
  },
  checkBreath: {
    English: 'I kept breathing slowly.',
    Telugu: 'నెమ్మదిగా శ్వాస తీసుకుంటూనే ఉన్నాను.',
    Hindi: 'मैं धीरे-धीरे साँस लेता रहा।',
  },
  checkSafe: {
    English: 'I stopped if anything hurt.',
    Telugu: 'ఏదైనా నొప్పి వస్తే ఆపేశాను.',
    Hindi: 'कुछ दर्द हुआ तो मैं रुक गया।',
  },
  iPractised: { English: 'I practised it!', Telugu: 'నేను సాధన చేశాను!', Hindi: 'मैंने अभ्यास किया!' },
  iOnlyWatched: { English: 'I only watched', Telugu: 'నేను చూశాను మాత్రమే', Hindi: 'मैंने सिर्फ़ देखा' },
  watchedSaved: {
    English: 'Saved as watched. Practise it with your body another time!',
    Telugu: 'చూసినట్లు సేవ్ అయింది. ఇంకోసారి శరీరంతో సాధన చేయండి!',
    Hindi: 'देखा हुआ सेव हो गया। अगली बार शरीर से अभ्यास करना!',
  },
  saving: { English: 'Saving…', Telugu: 'సేవ్ అవుతోంది…', Hindi: 'सेव हो रहा है…' },
  saveFailed: {
    English: 'Could not save. Check the internet and try again.',
    Telugu: 'సేవ్ కాలేదు. ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.',
    Hindi: 'सेव नहीं हुआ। इंटरनेट देखकर फिर कोशिश करो।',
  },
  tryAgain: { English: 'Try again', Telugu: 'మళ్ళీ ప్రయత్నించు', Hindi: 'फिर कोशिश करो' },
  wellDone: { English: 'Well done!', Telugu: 'చాలా బాగుంది!', Hindi: 'शाबाश!' },
  starsAdded: { English: '+{n} stars', Telugu: '+{n} నక్షత్రాలు', Hindi: '+{n} सितारे' },
  starsAlready: {
    English: 'Stars for this episode were already earned.',
    Telugu: 'ఈ ఎపిసోడ్‌కు నక్షత్రాలు ముందే వచ్చాయి.',
    Hindi: 'इस एपिसोड के सितारे पहले ही मिल चुके हैं।',
  },
  newBadge: { English: 'New badge!', Telugu: 'కొత్త బ్యాడ్జ్!', Hindi: 'नया बैज!' },
  myBadges: { English: 'My learning badges', Telugu: 'నా అభ్యాస బ్యాడ్జ్‌లు', Hindi: 'मेरे सीखने के बैज' },
  badgesNote: {
    English: 'Badges show what you practised. They are not karate belts.',
    Telugu: 'బ్యాడ్జ్‌లు మీరు సాధన చేసినవి చూపిస్తాయి. ఇవి కరాటే బెల్టులు కావు.',
    Hindi: 'बैज बताते हैं कि तुमने क्या अभ्यास किया। ये कराटे बेल्ट नहीं हैं।',
  },
  status_not_started: { English: 'Not started', Telugu: 'మొదలుపెట్టలేదు', Hindi: 'शुरू नहीं किया' },
  status_in_progress: { English: 'Started', Telugu: 'మొదలైంది', Hindi: 'शुरू किया' },
  status_viewed: { English: 'Watched', Telugu: 'చూశారు', Hindi: 'देखा' },
  status_practice_completed: { English: 'Practised', Telugu: 'సాధన చేశారు', Hindi: 'अभ्यास किया' },
  status_teacher_verified: { English: 'Teacher checked', Telugu: 'ఉపాధ్యాయులు చూశారు', Hindi: 'शिक्षक ने देखा' },
  practisedOf: {
    English: '{n} of {total} practised',
    Telugu: '{total}లో {n} సాధన చేశారు',
    Hindi: '{total} में से {n} का अभ्यास',
  },
  watchedN: { English: '{n} watched', Telugu: '{n} చూశారు', Hindi: '{n} देखे' },
  checkedN: { English: '{n} checked by teacher', Telugu: '{n} ఉపాధ్యాయులు చూశారు', Hindi: '{n} शिक्षक ने देखे' },
  percentNote: {
    English: 'Counts episodes you practised, not ones you only watched.',
    Telugu: 'సాధన చేసిన ఎపిసోడ్‌లను మాత్రమే లెక్కిస్తుంది, చూసినవి కాదు.',
    Hindi: 'सिर्फ़ अभ्यास किए एपिसोड गिने जाते हैं, देखे हुए नहीं।',
  },
  privacy: {
    English: 'This app never uses your camera. Only you and your teacher see your progress.',
    Telugu: 'ఈ యాప్ మీ కెమెరాను ఎప్పుడూ వాడదు. మీ ప్రగతి మీకు, మీ ఉపాధ్యాయులకు మాత్రమే కనిపిస్తుంది.',
    Hindi: 'यह ऐप कभी तुम्हारा कैमरा नहीं इस्तेमाल करता। तुम्हारी प्रगति सिर्फ़ तुम और तुम्हारे शिक्षक देखते हैं।',
  },
  notReviewedYet: {
    English: 'These lessons are still being checked by a trained instructor. They will open here soon.',
    Telugu: 'ఈ పాఠాలను శిక్షణ పొందిన బోధకులు ఇంకా పరిశీలిస్తున్నారు. త్వరలో ఇక్కడ తెరుచుకుంటాయి.',
    Hindi: 'इन पाठों की जाँच अभी एक प्रशिक्षित प्रशिक्षक कर रहे हैं। ये जल्द ही यहाँ खुलेंगे।',
  },
  loading: { English: 'Loading…', Telugu: 'లోడ్ అవుతోంది…', Hindi: 'लोड हो रहा है…' },
  loadFailed: {
    English: 'Could not load your exercises. Check the internet and try again.',
    Telugu: 'మీ వ్యాయామాలు లోడ్ కాలేదు. ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.',
    Hindi: 'तुम्हारे व्यायाम लोड नहीं हुए। इंटरनेट देखकर फिर कोशिश करो।',
  },
  teacherOpened: {
    English: 'Your teacher opened this level for you.',
    Telugu: 'మీ ఉపాధ్యాయులు ఈ స్థాయిని మీ కోసం తెరిచారు.',
    Hindi: 'तुम्हारे शिक्षक ने यह स्तर तुम्हारे लिए खोला।',
  },
  episodes: { English: 'Episodes', Telugu: 'ఎపిసోడ్‌లు', Hindi: 'एपिसोड' },
  motionOff: {
    English: 'Moving pictures are off on this device. You will see still pictures.',
    Telugu: 'ఈ పరికరంలో కదిలే బొమ్మలు ఆపివేయబడ్డాయి. మీకు నిలిచిన బొమ్మలు కనిపిస్తాయి.',
    Hindi: 'इस डिवाइस पर चलती तस्वीरें बंद हैं। तुम्हें रुकी हुई तस्वीरें दिखेंगी।',
  },
} satisfies Record<string, Record<UiLang, string>>;

export type ExKey = keyof typeof S;
export const EXERCISE_STRINGS: Record<ExKey, Record<UiLang, string>> = S;

/** A child-facing Exercises label in the child's screen language (English fallback). */
export function et(lang: UiLang | undefined, key: ExKey, vars: Record<string, string | number> = {}): string {
  const row = EXERCISE_STRINGS[key];
  const text = (lang && row[lang]) || row.English;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
