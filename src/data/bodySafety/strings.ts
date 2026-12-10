// Screen words of My Body, My Safety in English, Telugu and Hindi.
import type { UiLang } from '../uiStrings';
import { L, Text } from './types';

export const BS_STRINGS = {
  tooltip: L('My Body Safety', 'నా శరీర భద్రత', 'मेरी शरीर सुरक्षा'),
  title: L('My Body, My Safety', 'నా శరీరం, నా భద్రత', 'मेरा शरीर, मेरी सुरक्षा'),
  subtitle: L(
    'Understand your body, learn personal boundaries and know how to ask for help.',
    'నీ శరీరాన్ని అర్థం చేసుకో, వ్యక్తిగత హద్దులు నేర్చుకో, సహాయం ఎలా అడగాలో తెలుసుకో.',
    'अपने शरीर को समझो, निजी सीमाएँ सीखो और जानो कि मदद कैसे माँगें।'
  ),
  back: L('Back', 'వెనక్కి', 'वापस'),
  hello: L('Hello, {name}!', 'నమస్తే, {name}!', 'नमस्ते, {name}!'),
  teacherName: L('Teacher Asha', 'ఆశా టీచర్', 'आशा टीचर'),
  listen: L('Listen', 'విను', 'सुनो'),
  stop: L('Stop', 'ఆపు', 'रोको'),
  replay: L('Replay', 'మళ్లీ విను', 'फिर सुनो'),
  voiceOn: L('Voice on', 'వాయిస్ ఆన్', 'आवाज़ चालू'),
  voiceOff: L('Voice off', 'వాయిస్ ఆఫ్', 'आवाज़ बंद'),
  captions: L('What Teacher Asha says', 'ఆశా టీచర్ చెప్పేది', 'आशा टीचर क्या कहती हैं'),
  frontView: L('Front', 'ముందు', 'आगे'),
  backView: L('Back view', 'వెనుక', 'पीछे'),
  modelLabel: L('Class {n} body model, {view}', 'తరగతి {n} శరీర నమూనా, {view}', 'कक्षा {n} शरीर मॉडल, {view}'),
  chooseRegion: L('Touch the body to learn', 'శరీరాన్ని తాకి నేర్చుకో', 'शरीर को छूकर सीखो'),
  chooseHint: L('Touch anywhere on the body. Teacher Asha will tell you about that part.', 'శరీరంలో ఎక్కడైనా తాకు. ఆ భాగం గురించి ఆశా టీచర్ చెబుతారు.', 'शरीर पर कहीं भी छुओ। आशा टीचर उस भाग के बारे में बताएँगी।'),
  keysHint: L('With a keyboard, use the arrow keys to move from part to part.', 'కీబోర్డ్‌తో అయితే, ఒక భాగం నుంచి మరో భాగానికి బాణం కీలు వాడు.', 'कीबोर्ड से, एक भाग से दूसरे भाग पर जाने के लिए तीर वाली कुंजियाँ दबाओ।'),
  touchBody: L('Touch the girl in the picture to learn about that part.', 'ఆ భాగం గురించి తెలుసుకోవడానికి బొమ్మలోని అమ్మాయిని తాకు.', 'उस भाग के बारे में जानने के लिए तस्वीर में लड़की को छुओ।'),
  youTouched: L('You touched: {part}', 'నువ్వు తాకినది: {part}', 'तुमने छुआ: {part}'),
  readMore: L('Safe touch, unsafe touch and what to do', 'సురక్షిత స్పర్శ, అసురక్షిత స్పర్శ, ఏం చేయాలి', 'सुरक्षित छूना, असुरक्षित छूना और क्या करें'),
  partsList: L('Parts of the body', 'శరీర భాగాలు', 'शरीर के भाग'),
  privateMark: L('Private: covered by a swimsuit', 'ప్రైవేట్: స్విమ్‌సూట్ కప్పే భాగం', 'निजी: स्विमसूट से ढका भाग'),
  about: L('About this region', 'ఈ భాగం గురించి', 'इस भाग के बारे में'),
  safeTouch: L('Safe and caring touch', 'సురక్షిత, ప్రేమపూర్వక స్పర్శ', 'सुरक्षित और प्यार भरा छूना'),
  unsafeTouch: L('Unsafe or unwanted touch', 'అసురక్షిత లేదా ఇష్టం లేని స్పర్శ', 'असुरक्षित या अनचाहा छूना'),
  unsafeSigns: L('Watch for these signs anywhere on the body:', 'శరీరంలో ఎక్కడైనా ఈ సంకేతాలను గమనించు:', 'शरीर पर कहीं भी इन संकेतों पर ध्यान दो:'),
  contextNote: L(
    'No part of the body is "good" or "bad" to touch. What matters is whether you agree, the reason, privacy, and whether you feel safe.',
    'శరీరంలో ఏ భాగమూ తాకడానికి "మంచిది" లేదా "చెడ్డది" కాదు. నువ్వు ఒప్పుకున్నావా, కారణం ఏమిటి, గోప్యత, నువ్వు సురక్షితంగా భావిస్తున్నావా అనేదే ముఖ్యం.',
    'शरीर का कोई भाग छूने के लिए "अच्छा" या "बुरा" नहीं होता। मायने यह रखता है कि तुम सहमत हो, कारण क्या है, निजता है, और तुम सुरक्षित महसूस करती हो या नहीं।'
  ),
  affect: L('How it may affect you', 'అది నీపై ఎలా ప్రభావం చూపవచ్చు', 'इसका तुम पर क्या असर हो सकता है'),
  affectNote: L(
    'These feelings are normal. You are never responsible for what someone else does.',
    'ఈ భావాలు సహజం. వేరేవారు చేసేదానికి నువ్వు ఎప్పుడూ బాధ్యురాలివి కావు.',
    'ये भावनाएँ सामान्य हैं। किसी और के किए की ज़िम्मेदार तुम कभी नहीं हो।'
  ),
  whatToDo: L('What should I do?', 'నేను ఏం చేయాలి?', 'मुझे क्या करना चाहिए?'),
  whoToTell: L('Who can I go to?', 'నేను ఎవరి దగ్గరికి వెళ్లవచ్చు?', 'मैं किसके पास जा सकती हूँ?'),
  care: L('Health and hygiene help', 'ఆరోగ్యం, పరిశుభ్రత సహాయం', 'स्वास्थ्य और स्वच्छता में मदद'),
  remember: L('Remember', 'గుర్తుంచుకో', 'याद रखो'),
  focus: L('For your class', 'నీ తరగతి కోసం', 'तुम्हारी कक्षा के लिए'),
  lessonDone: L('I finished the lesson', 'నేను పాఠం పూర్తి చేశాను', 'मैंने पाठ पूरा किया'),
  lessonDoneSaved: L('Lesson finished ✓', 'పాఠం పూర్తయింది ✓', 'पाठ पूरा ✓'),
  progress: L('My progress', 'నా ప్రగతి', 'मेरी प्रगति'),
  progressLesson: L('Lesson', 'పాఠం', 'पाठ'),
  progressQuiz: L('Quiz', 'క్విజ్', 'क्विज़'),
  notYet: L('Not yet', 'ఇంకా లేదు', 'अभी नहीं'),
  done: L('Done', 'పూర్తి', 'पूरा'),
  bestScore: L('Best score: {n} / 10', 'అత్యుత్తమ స్కోర్: {n} / 10', 'सबसे अच्छा स्कोर: {n} / 10'),
  quizTitle: L('Test Your Body Safety Awareness', 'నీ శరీర భద్రత అవగాహనను పరీక్షించుకో', 'अपनी शरीर सुरक्षा जागरूकता जाँचो'),
  quizIntro: L(
    'Ten questions for your class. There are no trick questions. After each answer you will see why.',
    'నీ తరగతి కోసం పది ప్రశ్నలు. మోసపు ప్రశ్నలు లేవు. ప్రతి జవాబు తర్వాత ఎందుకో చూపిస్తాం.',
    'तुम्हारी कक्षा के लिए दस सवाल। कोई चालाकी वाला सवाल नहीं। हर जवाब के बाद कारण दिखेगा।'
  ),
  startQuiz: L('Start the quiz', 'క్విజ్ మొదలుపెట్టు', 'क्विज़ शुरू करो'),
  questionOf: L('Question {n} of {total}', 'ప్రశ్న {n} / {total}', 'सवाल {n} / {total}'),
  previous: L('Previous', 'ముందుది', 'पिछला'),
  next: L('Next', 'తర్వాతది', 'अगला'),
  finish: L('See my result', 'నా ఫలితం చూపించు', 'मेरा नतीजा देखो'),
  correct: L('Correct!', 'సరైనది!', 'सही!'),
  notQuite: L('Not quite. The best answer is:', 'కాదు. అత్యుత్తమ జవాబు:', 'पूरा सही नहीं। सबसे अच्छा जवाब:'),
  why: L('Why', 'ఎందుకు', 'क्यों'),
  result: L('Your result', 'నీ ఫలితం', 'तुम्हारा नतीजा'),
  scoreOf: L('{n} out of 10', '10 లో {n}', '10 में से {n}'),
  totalQ: L('Questions', 'ప్రశ్నలు', 'सवाल'),
  correctN: L('Correct', 'సరైనవి', 'सही'),
  incorrectN: L('To learn again', 'మళ్లీ నేర్చుకోవాల్సినవి', 'फिर से सीखने वाले'),
  completed: L('Quiz completed', 'క్విజ్ పూర్తయింది', 'क्विज़ पूरा हुआ'),
  encourageHigh: L('Wonderful! You know how to keep yourself safe and ask for help.', 'అద్భుతం! నిన్ను నువ్వు ఎలా కాపాడుకోవాలో, సహాయం ఎలా అడగాలో నీకు తెలుసు.', 'शानदार! तुम जानती हो कि ख़ुद को सुरक्षित कैसे रखें और मदद कैसे माँगें।'),
  encourageMid: L('Good work! Look at the review to learn the rest.', 'బాగా చేశావు! మిగతావి నేర్చుకోవడానికి సమీక్ష చూడు.', 'अच्छा काम! बाक़ी सीखने के लिए समीक्षा देखो।'),
  encourageLow: L('Thank you for trying. Every answer helps you learn. Let us look at them together.', 'ప్రయత్నించినందుకు ధన్యవాదాలు. ప్రతి జవాబు నేర్చుకోవడానికి సహాయపడుతుంది. కలిసి చూద్దాం.', 'कोशिश के लिए धन्यवाद। हर जवाब सीखने में मदद करता है। आओ साथ में देखें।'),
  scoreNote: L('This score shows what you learned today. It is not a test of you as a person.', 'ఈ స్కోర్ ఈ రోజు నువ్వు ఏం నేర్చుకున్నావో చూపిస్తుంది. ఇది నిన్ను వ్యక్తిగా పరీక్షించడం కాదు.', 'यह स्कोर दिखाता है कि आज तुमने क्या सीखा। यह तुम्हारी परख नहीं है।'),
  review: L('Review answers', 'జవాబులు సమీక్షించు', 'जवाब दोबारा देखो'),
  hideReview: L('Hide review', 'సమీక్ష దాచు', 'समीक्षा छिपाओ'),
  retake: L('Retake the quiz', 'క్విజ్ మళ్లీ రాయి', 'क्विज़ फिर से दो'),
  yourAnswer: L('Your answer', 'నీ జవాబు', 'तुम्हारा जवाब'),
  noAnswer: L('No answer', 'జవాబు లేదు', 'कोई जवाब नहीं'),
  starsEarned: L('+{n} stars added to your collection!', 'నీ సేకరణలో +{n} నక్షత్రాలు చేరాయి!', 'तुम्हारे संग्रह में +{n} सितारे जुड़े!'),
  starsAlready: L('You already earned the stars for this quiz.', 'ఈ క్విజ్ నక్షత్రాలు నువ్వు ఇప్పటికే సంపాదించావు.', 'इस क्विज़ के सितारे तुम पहले ही कमा चुकी हो।'),
  saveFailed: L('Could not save right now. Your result is shown here; try again later.', 'ఇప్పుడు సేవ్ కాలేదు. నీ ఫలితం ఇక్కడ ఉంది; తర్వాత మళ్లీ ప్రయత్నించు.', 'अभी सेव नहीं हो पाया। नतीजा यहाँ दिख रहा है; बाद में फिर कोशिश करो।'),
  helpTitle: L('Trusted adults and asking for help', 'నమ్మకమైన పెద్దవారు, సహాయం అడగడం', 'भरोसेमंद बड़े और मदद माँगना'),
  helpIntro: L(
    'If anything ever worries you, tell a trusted adult. If they do not help, keep telling until someone does.',
    'ఏదైనా నిన్ను కలవరపెడితే, నమ్మకమైన పెద్దవాళ్లకు చెప్పు. వారు సహాయం చేయకపోతే, ఎవరైనా చేసేవరకు చెబుతూనే ఉండు.',
    'अगर कभी कुछ परेशान करे, तो भरोसेमंद बड़े को बताओ। वे मदद न करें तो तब तक बताती रहो जब तक कोई मदद न करे।'
  ),
  helplines: L('Free phone help in India', 'భారతదేశంలో ఉచిత ఫోన్ సహాయం', 'भारत में मुफ़्त फ़ोन सहायता'),
  helpline1098: L('Child Helpline: 1098 (free, day and night)', 'చైల్డ్ హెల్ప్‌లైన్: 1098 (ఉచితం, పగలూ రాత్రీ)', 'चाइल्ड हेल्पलाइन: 1098 (मुफ़्त, दिन-रात)'),
  helpline112: L('Emergency (police, ambulance): 112', 'అత్యవసరం (పోలీసు, అంబులెన్స్): 112', 'आपातकाल (पुलिस, एम्बुलेंस): 112'),
  helplineSource: L(
    'India only. Source: Ministry of Women and Child Development (Child Helpline 1098 under Mission Vatsalya, linked with ERSS 112).',
    'భారతదేశానికి మాత్రమే. మూలం: మహిళా, శిశు అభివృద్ధి మంత్రిత్వ శాఖ (మిషన్ వాత్సల్య కింద చైల్డ్ హెల్ప్‌లైన్ 1098, ERSS 112తో అనుసంధానం).',
    'सिर्फ़ भारत के लिए। स्रोत: महिला एवं बाल विकास मंत्रालय (मिशन वात्सल्य के तहत चाइल्ड हेल्पलाइन 1098, ERSS 112 से जुड़ी)।'
  ),
  appCannot: L(
    'This app cannot call anyone or send help. Ask a trusted adult to help you call.',
    'ఈ యాప్ ఎవరికీ ఫోన్ చేయదు, సహాయం పంపదు. ఫోన్ చేయడానికి నమ్మకమైన పెద్దవాళ్ల సహాయం తీసుకో.',
    'यह ऐप किसी को फ़ोन नहीं कर सकता, न मदद भेज सकता है। फ़ोन करने के लिए किसी भरोसेमंद बड़े की मदद लो।'
  ),
  notStored: L(
    'This page does not save which body parts you look at, and it never asks about your own experiences.',
    'నువ్వు ఏ శరీర భాగాలు చూశావో ఈ పేజీ దాచదు, నీ సొంత అనుభవాల గురించి ఎప్పుడూ అడగదు.',
    'यह पेज नहीं सहेजता कि तुमने कौन से भाग देखे, और कभी तुम्हारे अपने अनुभवों के बारे में नहीं पूछता।'
  ),
  notForProfile: L(
    'This lesson is for girls\' profiles. If your profile is not right, ask your teacher to fix it.',
    'ఈ పాఠం బాలికల ప్రొఫైల్స్ కోసం. నీ ప్రొఫైల్ సరిగా లేకపోతే, సరిచేయమని టీచర్‌ను అడుగు.',
    'यह पाठ लड़कियों की प्रोफ़ाइल के लिए है। तुम्हारी प्रोफ़ाइल सही न हो तो टीचर से ठीक करवाओ।'
  ),
  noClass: L('Your class is not set. Ask your teacher.', 'నీ తరగతి సెట్ కాలేదు. టీచర్‌ను అడుగు.', 'तुम्हारी कक्षा तय नहीं है। टीचर से पूछो।'),
  greetBubble: L(
    "Hi, {name}! Let's learn about body safety. You have the right to say NO and ask for help!",
    'హాయ్, {name}! శరీర భద్రత గురించి నేర్చుకుందాం. వద్దు అని చెప్పే, సహాయం అడిగే హక్కు నీకు ఉంది!',
    'हाय, {name}! आओ शरीर सुरक्षा के बारे में सीखें। तुम्हें ना कहने और मदद माँगने का हक़ है!'
  ),
  chooseClass: L('Your class', 'నీ తరగతి', 'तुम्हारी कक्षा'),
  classNote: L(
    'Your lesson is made for your class. Your teacher sets your class.',
    'నీ పాఠం నీ తరగతి కోసం తయారైంది. నీ తరగతిని టీచర్ సెట్ చేస్తారు.',
    'तुम्हारा पाठ तुम्हारी कक्षा के लिए बना है। तुम्हारी कक्षा टीचर तय करती हैं।'
  ),
  selectedArea: L('Selected area: {part}', 'ఎంచుకున్న భాగం: {part}', 'चुना गया भाग: {part}'),
  noneSelected: L('Selected area: none yet', 'ఎంచుకున్న భాగం: ఇంకా లేదు', 'चुना गया भाग: अभी नहीं'),
  closePanel: L('Close', 'మూసివేయి', 'बंद करो'),
  sayNo: L('"My body belongs to me. I can say NO!"', '"నా శరీరం నాది. నేను వద్దు అని చెప్పగలను!"', '"मेरा शरीर मेरा है। मैं ना कह सकती हूँ!"'),
  trustedAdults: L('My trusted adults', 'నేను నమ్మే పెద్దవారు', 'मेरे भरोसेमंद बड़े'),
  learningProgress: L('Your learning progress', 'నీ నేర్చుకునే ప్రగతి', 'तुम्हारी सीखने की प्रगति'),
  stepBoundaries: L('Body boundaries', 'శరీర హద్దులు', 'शरीर की सीमाएँ'),
  stepTouch: L('Safe and unsafe touch', 'సురక్షిత, అసురక్షిత స్పర్శ', 'सुरक्षित और असुरक्षित छूना'),
  stepHelp: L('Asking for help', 'సహాయం అడగడం', 'मदद माँगना'),
  stepQuiz: L('Quiz challenge', 'క్విజ్ సవాలు', 'क्विज़ चुनौती'),
  braveTitle: L('You are brave!', 'నువ్వు ధైర్యవంతురాలివి!', 'तुम बहादुर हो!'),
  braveText: L('Keep learning!', 'నేర్చుకుంటూ ఉండు!', 'सीखती रहो!'),
  mode3d: L('3D', 'త్రీడీ', 'थ्री-डी'),
  modeDrawing: L('Drawing', 'బొమ్మ', 'चित्र'),
  modeLabel: L('How to show the body', 'శరీరాన్ని ఎలా చూపించాలి', 'शरीर कैसे दिखाएँ'),
  dragHint: L('Drag to turn her around. Touch to learn.', 'తిప్పడానికి లాగు. నేర్చుకోవడానికి తాకు.', 'घुमाने के लिए खींचो। सीखने के लिए छुओ।'),
  loading3d: L('Getting the model ready…', 'నమూనా సిద్ధమవుతోంది…', 'मॉडल तैयार हो रहा है…'),
  reviewNotice: L(
    'Teachers: this content still needs review by a child-safeguarding professional and fluent Telugu/Hindi educators before classroom use.',
    'టీచర్లకు: తరగతిలో వాడే ముందు ఈ విషయాన్ని బాలల రక్షణ నిపుణులు, తెలుగు/హిందీ బాగా వచ్చిన ఉపాధ్యాయులు సమీక్షించాలి.',
    'शिक्षकों के लिए: कक्षा में इस्तेमाल से पहले इस सामग्री की समीक्षा बाल-सुरक्षा विशेषज्ञ और धाराप्रवाह तेलुगु/हिंदी शिक्षकों से करानी बाक़ी है।'
  ),
} satisfies Record<string, Text>;

export type BsKey = keyof typeof BS_STRINGS;

export function bs(lang: UiLang, key: BsKey, vars?: Record<string, string | number>): string {
  const text = BS_STRINGS[key];
  let out = text[lang] || text.English;
  for (const [k, v] of Object.entries(vars || {})) out = out.split(`{${k}}`).join(String(v));
  return out;
}
