// The ten core Karate lessons, authored once and turned into 200
// class-specific episodes by catalogue.ts. This is a school fitness and
// discipline programme: every movement is done alone, slowly, into empty air.
// No sparring, partner drills, contact, weapons or takedowns, and never an
// instruction to fight. Badges are platform learning badges, not belts or ranks.
// Telugu and Hindi lines should be checked by a native-speaking teacher.
import { ExerciseTheme, L } from './types';

const SPACE = L('An arm\'s-length clear space all around you', 'మీ చుట్టూ ఒక చేయి పొడవు ఖాళీ స్థలం', 'अपने चारों ओर एक हाथ भर खाली जगह');
const AIR = L('Punches and kicks go into empty air — never toward a person.', 'పంచ్‌లు, కిక్‌లు ఖాళీ గాలిలోకే — ఎప్పుడూ ఎవరి వైపూ కాదు.', 'मुक्के और किक खाली हवा में — कभी किसी व्यक्ति की ओर नहीं।');

export const KARATE_THEMES: ExerciseTheme[] = [
  {
    id: 'intro',
    module: 'karate',
    core: 1,
    name: L('Introduction to Karate', 'కరాటే పరిచయం', 'कराटे का परिचय'),
    intro: L('Karate starts with respect: a bow, a calm mind and a safe space.', 'కరాటే గౌరవంతో మొదలవుతుంది: వందనం, ప్రశాంత మనసు, సురక్షిత స్థలం.', 'कराटे सम्मान से शुरू होता है: प्रणाम, शांत मन और सुरक्षित जगह।'),
    why: L('Karate practice builds discipline, focus and self-control.', 'కరాటే సాధన క్రమశిక్షణ, ఏకాగ్రత, స్వీయ నియంత్రణను పెంచుతుంది.', 'कराटे का अभ्यास अनुशासन, एकाग्रता और आत्म-नियंत्रण बढ़ाता है।'),
    goal: L('I can bow, stand still and check that my space is safe.', 'నేను వందనం చేసి, నిశ్చలంగా నిలబడి, నా స్థలం సురక్షితమని చూసుకోగలను.', 'मैं प्रणाम कर सकता/सकती हूँ, शांत खड़ा रह सकता/सकती हूँ और जाँच सकता/सकती हूँ कि जगह सुरक्षित है।'),
    breathing: L('Take three slow breaths before you start.', 'మొదలుపెట్టే ముందు మూడు నెమ్మది శ్వాసలు తీసుకోండి.', 'शुरू करने से पहले तीन धीमी साँसें लो।'),
    mistake: L('Rushing the bow — bow slowly and look down at the floor.', 'హడావిడిగా వందనం — నెమ్మదిగా వంగి నేలను చూడండి.', 'जल्दी में प्रणाम — धीरे से झुको और ज़मीन की ओर देखो।'),
    safety: L('Karate is for keeping safe. If someone is unkind, walk away and tell a trusted adult.', 'కరాటే సురక్షితంగా ఉండటానికే. ఎవరైనా దురుసుగా ఉంటే దూరంగా వెళ్ళి నమ్మకమైన పెద్దవారికి చెప్పండి.', 'कराटे सुरक्षित रहने के लिए है। कोई बुरा बर्ताव करे तो दूर चले जाओ और किसी भरोसेमंद बड़े को बताओ।'),
    modification: L('You can bow by nodding your head while sitting.', 'కూర్చుని తల ఊపి కూడా వందనం చేయవచ్చు.', 'बैठे-बैठे सिर झुकाकर भी प्रणाम कर सकते हो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Stretch your arms out and turn around: nothing and no one should be close.', 'చేతులు చాపి చుట్టూ తిరగండి: దగ్గరగా ఏమీ, ఎవరూ ఉండకూడదు.', 'हाथ फैलाकर घूमो: पास में कुछ भी या कोई भी नहीं होना चाहिए।'),
        demo: { start: 'stand', action: 'arms_side', end: 'stand', framing: 'wide', arrow: { from: [60, 100], to: [140, 100] } },
      },
      {
        text: L('Stand with your feet together and your hands by your sides.', 'పాదాలు కలిపి, చేతులు పక్కన ఉంచి నిలబడండి.', 'पैर मिलाकर और हाथ बगल में रखकर खड़े हो जाओ।'),
        demo: { start: 'attention', action: 'attention', end: 'attention', framing: 'medium' },
      },
      {
        text: L('Bow slowly from your waist and come back up. This means respect.', 'నడుము నుండి నెమ్మదిగా వంగి మళ్ళీ నిలబడండి. దీని అర్థం గౌరవం.', 'कमर से धीरे से झुको और वापस सीधे हो जाओ। इसका मतलब सम्मान है।'),
        demo: { start: 'attention', action: 'bow', end: 'attention', framing: 'medium', arrow: { from: [112, 60], to: [124, 76] } },
        hold: 'reps',
      },
      {
        text: L('Say the karate promise: "I will use karate only to keep safe."', 'కరాటే ప్రమాణం చెప్పండి: "నేను కరాటేను సురక్షితంగా ఉండటానికే వాడతాను."', 'कराटे का वादा बोलो: "मैं कराटे का उपयोग केवल सुरक्षित रहने के लिए करूँगा/करूँगी।"'),
        demo: { start: 'attention', action: 'stand_breathe', end: 'attention', framing: 'close' },
      },
    ],
  },
  {
    id: 'ready',
    module: 'karate',
    core: 2,
    name: L('Ready Position', 'సిద్ధ స్థితి', 'तैयार मुद्रा'),
    intro: L('The ready position is how every karate practice begins.', 'ప్రతి కరాటే సాధన సిద్ధ స్థితితోనే మొదలవుతుంది.', 'हर कराटे अभ्यास तैयार मुद्रा से शुरू होता है।'),
    why: L('A calm, balanced start helps you move with control.', 'ప్రశాంతమైన, సమతుల్యమైన ఆరంభం నియంత్రణతో కదలడానికి సహాయపడుతుంది.', 'शांत और संतुलित शुरुआत से तुम नियंत्रण के साथ हिल पाते हो।'),
    goal: L('I can stand in a steady, relaxed ready position.', 'నేను స్థిరమైన, తేలికైన సిద్ధ స్థితిలో నిలబడగలను.', 'मैं स्थिर और आरामदायक तैयार मुद्रा में खड़ा हो सकता/सकती हूँ।'),
    breathing: L('Breathe slowly; keep your shoulders soft.', 'నెమ్మదిగా శ్వాస తీసుకోండి; భుజాలను వదులుగా ఉంచండి.', 'धीरे साँस लो; कंधे ढीले रखो।'),
    mistake: L('Squeezing the fists very tight — make a soft, firm fist.', 'పిడికిళ్ళను చాలా గట్టిగా బిగించడం — మెత్తగా, దృఢంగా పిడికిలి చేయండి.', 'मुट्ठी बहुत कसकर भींचना — नरम पर मज़बूत मुट्ठी बनाओ।'),
    safety: L('Fold your thumb outside your fingers, never inside.', 'బొటనవేలిని వేళ్ళ బయట మడవండి, లోపల ఎప్పుడూ కాదు.', 'अंगूठा उँगलियों के बाहर मोड़ो, अंदर कभी नहीं।'),
    modification: L('Practise the ready position sitting on a chair.', 'కుర్చీలో కూర్చుని సిద్ధ స్థితిని సాధన చేయండి.', 'कुर्सी पर बैठकर तैयार मुद्रा का अभ्यास करो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Step your feet apart, as wide as your shoulders.', 'పాదాలను భుజాల వెడల్పు దూరంలో ఉంచండి.', 'पैरों को कंधों जितना चौड़ा करो।'),
        demo: { start: 'stand', action: 'ready_open', end: 'ready_open', framing: 'wide', arrow: { from: [100, 168], to: [124, 168] } },
      },
      {
        text: L('Make two fists: curl your fingers in, thumb on the outside.', 'రెండు పిడికిళ్ళు చేయండి: వేళ్ళు లోపలికి, బొటనవేలు బయట.', 'दो मुट्ठियाँ बनाओ: उँगलियाँ अंदर, अंगूठा बाहर।'),
        demo: { start: 'ready_open', action: 'ready', end: 'ready', framing: 'close' },
      },
      {
        text: L('Hold your fists in front of your belt, elbows soft.', 'పిడికిళ్ళను బెల్టు ముందు ఉంచండి, మోచేతులు వదులుగా.', 'मुट्ठियों को बेल्ट के सामने रखो, कोहनियाँ ढीली।'),
        demo: { start: 'ready', action: 'ready', end: 'ready', framing: 'medium' },
        hold: 'breaths',
      },
      {
        text: L('Relax your hands, step your feet together, then step back into ready.', 'చేతులు వదలి, పాదాలు కలిపి, మళ్ళీ సిద్ధ స్థితికి రండి.', 'हाथ ढीले करो, पैर मिलाओ, फिर वापस तैयार मुद्रा में आओ।'),
        demo: { start: 'ready', action: 'stand', end: 'ready', framing: 'wide' },
        hold: 'reps',
      },
    ],
  },
  {
    id: 'stance',
    module: 'karate',
    core: 3,
    name: L('Basic Fighting Stance', 'ప్రాథమిక పోరాట భంగిమ', 'बुनियादी फ़ाइटिंग स्टांस'),
    intro: L('A balanced stance with one foot forward and hands up to guard.', 'ఒక పాదం ముందుకు, చేతులు రక్షణగా పైకి — సమతుల్యమైన భంగిమ.', 'एक पैर आगे और हाथ बचाव के लिए ऊपर — संतुलित मुद्रा।'),
    why: L('A good stance keeps you balanced so you can move or step away quickly.', 'మంచి భంగిమ సమతుల్యంగా ఉంచి, త్వరగా కదలడానికి లేదా దూరంగా వెళ్ళడానికి సహాయపడుతుంది.', 'अच्छी मुद्रा संतुलित रखती है ताकि तुम जल्दी हिल सको या दूर हट सको।'),
    goal: L('I can stand in a balanced stance with my guard up.', 'నేను రక్షణగా చేతులు పైకి ఉంచి సమతుల్య భంగిమలో నిలబడగలను.', 'मैं हाथ बचाव में ऊपर रखकर संतुलित मुद्रा में खड़ा हो सकता/सकती हूँ।'),
    breathing: L('Breathe evenly; keep your knees soft.', 'సమంగా శ్వాస తీసుకోండి; మోకాళ్ళను మెత్తగా ఉంచండి.', 'बराबर साँस लो; घुटने ढीले रखो।'),
    mistake: L('Feet on one line like a tightrope — keep them a little apart sideways.', 'తాడుపై నడిచినట్టు పాదాలు ఒకే గీతపై — పక్కకు కొంచెం దూరంగా ఉంచండి.', 'रस्सी पर चलने जैसे पैर एक लाइन में — उन्हें बगल में थोड़ा दूर रखो।'),
    safety: L('Step on a clear, dry floor; look where you step.', 'శుభ్రమైన, పొడి నేలపై అడుగు వేయండి; ఎక్కడ అడుగు వేస్తున్నారో చూడండి.', 'साफ़, सूखे फ़र्श पर कदम रखो; देखो कहाँ कदम रख रहे हो।'),
    modification: L('Take a smaller step if a big step feels wobbly.', 'పెద్ద అడుగు తూలినట్టు అనిపిస్తే చిన్న అడుగు వేయండి.', 'बड़ा कदम डगमग लगे तो छोटा कदम लो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Start in the ready position.', 'సిద్ధ స్థితిలో మొదలుపెట్టండి.', 'तैयार मुद्रा से शुरू करो।'),
        demo: { start: 'ready', action: 'ready', end: 'ready', framing: 'wide' },
      },
      {
        text: L('Step one foot forward and turn your body a little to the side.', 'ఒక పాదం ముందుకు వేసి, శరీరాన్ని కొంచెం పక్కకు తిప్పండి.', 'एक पैर आगे बढ़ाओ और शरीर थोड़ा तिरछा करो।'),
        demo: { start: 'attention', action: 'guard', end: 'guard', framing: 'wide', arrow: { from: [104, 168], to: [126, 168] } },
      },
      {
        text: L('Bend your knees softly and lift your fists to guard your face.', 'మోకాళ్ళను మెల్లగా వంచి, ముఖాన్ని కాపాడేలా పిడికిళ్ళను ఎత్తండి.', 'घुटने हल्के मोड़ो और चेहरे के बचाव के लिए मुट्ठियाँ उठाओ।'),
        demo: { start: 'guard', action: 'guard', end: 'guard', framing: 'medium' },
        hold: 'breaths',
      },
      {
        text: L('Switch: step the other foot forward and guard again.', 'మార్చండి: మరో పాదం ముందుకు వేసి మళ్ళీ రక్షణ.', 'बदलो: दूसरा पैर आगे करो और फिर से बचाव।'),
        demo: { start: 'guard', action: 'guard_feet_together', end: 'guard', framing: 'wide' },
        hold: 'reps',
      },
    ],
  },
  {
    id: 'punch',
    module: 'karate',
    core: 4,
    name: L('Basic Punch', 'ప్రాథమిక పంచ్', 'बुनियादी मुक्का'),
    intro: L('A straight, slow punch into the air, then pull the fist back.', 'గాలిలోకి నేరుగా, నెమ్మదిగా పంచ్, తర్వాత పిడికిలి వెనక్కి.', 'हवा में सीधा, धीमा मुक्का, फिर मुट्ठी वापस खींचो।'),
    why: L('Punching slowly teaches control and coordination of both arms.', 'నెమ్మదిగా పంచ్ చేయడం రెండు చేతుల నియంత్రణ, సమన్వయం నేర్పుతుంది.', 'धीरे मुक्का मारने से दोनों हाथों का नियंत्रण और तालमेल सीखते हैं।'),
    goal: L('I can punch slowly into the air and pull back with control.', 'నేను గాలిలోకి నెమ్మదిగా పంచ్ చేసి నియంత్రణతో వెనక్కి తీసుకోగలను.', 'मैं हवा में धीरे मुक्का मारकर नियंत्रण से वापस ला सकता/सकती हूँ।'),
    breathing: L('Breathe out as your fist moves forward.', 'పిడికిలి ముందుకు వెళ్ళేటప్పుడు శ్వాస వదలండి.', 'मुट्ठी आगे जाते समय साँस छोड़ो।'),
    mistake: L('Locking the elbow hard — stop just before your arm is fully straight.', 'మోచేతిని గట్టిగా లాక్ చేయడం — చేయి పూర్తిగా నిటారు కాకముందే ఆపండి.', 'कोहनी को झटके से सीधा करना — हाथ पूरा सीधा होने से पहले रुको।'),
    safety: AIR,
    modification: L('Punch even more slowly, one arm at a time, sitting if you like.', 'మరింత నెమ్మదిగా, ఒక్కో చేయితో, కావాలంటే కూర్చుని పంచ్ చేయండి.', 'और भी धीरे, एक-एक हाथ से, चाहो तो बैठकर मुक्का मारो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Stand in ready. Pull one fist back to your hip, knuckles facing down.', 'సిద్ధ స్థితిలో నిలబడండి. ఒక పిడికిలిని తుంటి దగ్గరకు వెనక్కి లాగండి.', 'तैयार मुद्रा में खड़े हो। एक मुट्ठी कूल्हे के पास पीछे खींचो।'),
        demo: { start: 'ready', action: 'chamber', end: 'chamber', framing: 'medium' },
      },
      {
        text: L('Slowly push the other fist straight forward at chest height, into the air.', 'మరో పిడికిలిని ఛాతీ ఎత్తులో, గాలిలోకి నేరుగా నెమ్మదిగా తోయండి.', 'दूसरी मुट्ठी को छाती की ऊँचाई पर, हवा में सीधा धीरे से आगे बढ़ाओ।'),
        supported: L('Slowly reach the other fist forward, halfway, into the air.', 'మరో పిడికిలిని గాలిలోకి సగం దూరం నెమ్మదిగా ముందుకు చాపండి.', 'दूसरी मुट्ठी को हवा में आधी दूरी तक धीरे से आगे बढ़ाओ।'),
        demo: { start: 'chamber', action: 'punch', end: 'punch', framing: 'medium', arrow: { from: [118, 82], to: [150, 82] } },
        supportedDemo: { start: 'chamber', action: 'punch_slow', end: 'punch_slow', framing: 'medium', arrow: { from: [118, 86], to: [140, 92] } },
      },
      {
        text: L('Switch arms: one fist goes forward as the other pulls back to the hip.', 'చేతులు మార్చండి: ఒక పిడికిలి ముందుకు, మరొకటి తుంటి దగ్గరకు.', 'हाथ बदलो: एक मुट्ठी आगे, दूसरी कूल्हे के पास वापस।'),
        demo: { start: 'punch', action: 'chamber', end: 'punch', framing: 'medium' },
        supportedDemo: { start: 'punch_slow', action: 'chamber', end: 'punch_slow', framing: 'medium' },
        hold: 'reps',
      },
      {
        text: L('Finish by bringing both fists back to ready.', 'రెండు పిడికిళ్ళను సిద్ధ స్థితికి తెచ్చి ముగించండి.', 'दोनों मुट्ठियाँ वापस तैयार मुद्रा में लाकर ख़त्म करो।'),
        demo: { start: 'punch', action: 'ready', end: 'ready', framing: 'wide' },
      },
    ],
  },
  {
    id: 'upperblock',
    module: 'karate',
    core: 5,
    name: L('Upper Block', 'పై రక్షణ (అప్పర్ బ్లాక్)', 'ऊपरी बचाव (अपर ब्लॉक)'),
    intro: L('Raise your forearm above your forehead like a roof that protects you.', 'మిమ్మల్ని కాపాడే పైకప్పులా ముంజేతిని నుదుటి పైకి ఎత్తండి.', 'माथे के ऊपर बाँह उठाओ, जैसे छत तुम्हारी रक्षा करती है।'),
    why: L('Blocks are protective moves; they teach you to guard yourself calmly.', 'బ్లాక్‌లు రక్షణ కదలికలు; ప్రశాంతంగా మిమ్మల్ని కాపాడుకోవడం నేర్పుతాయి.', 'ब्लॉक बचाव की हरकतें हैं; ये शांति से खुद को बचाना सिखाती हैं।'),
    goal: L('I can raise an upper block slowly and correctly.', 'నేను అప్పర్ బ్లాక్‌ను నెమ్మదిగా, సరిగ్గా చేయగలను.', 'मैं अपर ब्लॉक धीरे और सही तरीके से कर सकता/सकती हूँ।'),
    breathing: L('Breathe out as your arm rises.', 'చేయి పైకి లేచేటప్పుడు శ్వాస వదలండి.', 'हाथ ऊपर उठाते समय साँस छोड़ो।'),
    mistake: L('Blocking in front of the eyes — the arm goes above the forehead.', 'కళ్ళ ముందు బ్లాక్ చేయడం — చేయి నుదుటి పైకి వెళ్ళాలి.', 'आँखों के सामने ब्लॉक करना — हाथ माथे के ऊपर जाना चाहिए।'),
    safety: L('Move slowly and keep the space above and around you clear.', 'నెమ్మదిగా కదలండి; మీ పైన, చుట్టూ ఖాళీగా ఉంచండి.', 'धीरे हिलो और अपने ऊपर और आसपास की जगह खाली रखो।'),
    modification: L('Practise the arm movement while sitting.', 'కూర్చుని చేతి కదలికను సాధన చేయండి.', 'बैठकर हाथ की हरकत का अभ्यास करो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Stand in ready. Pull one fist back to your hip.', 'సిద్ధ స్థితిలో నిలబడండి. ఒక పిడికిలిని తుంటి దగ్గరకు లాగండి.', 'तैयार मुद्रा में खड़े हो। एक मुट्ठी कूल्हे के पास खींचो।'),
        demo: { start: 'ready', action: 'chamber_front', end: 'chamber_front', framing: 'medium' },
      },
      {
        text: L('Cross the other fist down near your opposite hip.', 'మరో పిడికిలిని ఎదురు తుంటి దగ్గరకు కిందకు తీసుకురండి.', 'दूसरी मुट्ठी को उल्टे कूल्हे के पास नीचे लाओ।'),
        demo: { start: 'chamber_front', action: 'upper_block_prep', end: 'upper_block_prep', framing: 'medium' },
      },
      {
        text: L('Slowly lift that forearm up, past your face, to just above your forehead.', 'ఆ ముంజేతిని నెమ్మదిగా ముఖం దాటి నుదుటి పైకి ఎత్తండి.', 'उस बाँह को धीरे से चेहरे के सामने से होकर माथे के ठीक ऊपर उठाओ।'),
        demo: { start: 'upper_block_prep', action: 'upper_block', end: 'upper_block', framing: 'medium', arrow: { from: [104, 110], to: [114, 52] } },
        hold: 'reps',
      },
      {
        text: L('Lower it and do the same with the other arm.', 'దించి, మరో చేతితో కూడా ఇలాగే చేయండి.', 'नीचे करो और दूसरे हाथ से भी ऐसा ही करो।'),
        demo: { start: 'upper_block', action: 'ready', end: 'upper_block', framing: 'wide' },
      },
    ],
  },
  {
    id: 'lowerblock',
    module: 'karate',
    core: 6,
    name: L('Lower Block', 'కింది రక్షణ (లోయర్ బ్లాక్)', 'निचला बचाव (लोअर ब्लॉक)'),
    intro: L('Sweep your forearm down and out to guard your tummy and legs.', 'పొట్ట, కాళ్ళను కాపాడేలా ముంజేతిని కిందకు, బయటకు తిప్పండి.', 'पेट और पैरों की रक्षा के लिए बाँह को नीचे और बाहर घुमाओ।'),
    why: L('A smooth sweeping block trains arm control and timing.', 'నునుపైన బ్లాక్ చేతి నియంత్రణ, సమయస్ఫూర్తిని నేర్పుతుంది.', 'सधा हुआ ब्लॉक हाथ का नियंत्रण और समय सिखाता है।'),
    goal: L('I can sweep a lower block slowly on both sides.', 'నేను రెండు వైపులా లోయర్ బ్లాక్ నెమ్మదిగా చేయగలను.', 'मैं दोनों तरफ़ लोअर ब्लॉक धीरे से कर सकता/सकती हूँ।'),
    breathing: L('Breathe out as your arm sweeps down.', 'చేయి కిందకు తిరిగేటప్పుడు శ్వాస వదలండి.', 'हाथ नीचे घूमते समय साँस छोड़ो।'),
    mistake: L('Swinging the arm wildly — stop it just past your leg.', 'చేయిని విచ్చలవిడిగా ఊపడం — కాలు దాటగానే ఆపండి.', 'हाथ को बेतहाशा घुमाना — पैर के ठीक आगे रोक दो।'),
    safety: L('Keep an arm\'s length of space to your sides.', 'మీ పక్కల ఒక చేయి పొడవు ఖాళీ ఉంచండి.', 'अपने दोनों ओर एक हाथ भर जगह रखो।'),
    modification: L('Make the movement smaller and slower.', 'కదలికను చిన్నగా, నెమ్మదిగా చేయండి.', 'हरकत को छोटा और धीमा करो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Stand in ready and pull one fist back to your hip.', 'సిద్ధ స్థితిలో నిలబడి ఒక పిడికిలిని తుంటి దగ్గరకు లాగండి.', 'तैयार मुद्रा में खड़े होकर एक मुट्ठी कूल्हे के पास खींचो।'),
        demo: { start: 'ready', action: 'chamber_front', end: 'chamber_front', framing: 'medium' },
      },
      {
        text: L('Bring the other fist up near your opposite ear.', 'మరో పిడికిలిని ఎదురు చెవి దగ్గరకు తీసుకురండి.', 'दूसरी मुट्ठी उल्टे कान के पास लाओ।'),
        demo: { start: 'chamber_front', action: 'lower_block_prep', end: 'lower_block_prep', framing: 'medium' },
      },
      {
        text: L('Sweep it slowly down and out until it stops above your knee.', 'దానిని నెమ్మదిగా కిందకు, బయటకు తిప్పి మోకాలి పైన ఆపండి.', 'उसे धीरे से नीचे और बाहर घुमाकर घुटने के ऊपर रोको।'),
        demo: { start: 'lower_block_prep', action: 'lower_block', end: 'lower_block', framing: 'medium', arrow: { from: [96, 76], to: [132, 136] } },
        hold: 'reps',
      },
      {
        text: L('Return to ready and practise the other side.', 'సిద్ధ స్థితికి వచ్చి మరో వైపు సాధన చేయండి.', 'तैयार मुद्रा में लौटो और दूसरी तरफ़ अभ्यास करो।'),
        demo: { start: 'lower_block', action: 'ready', end: 'lower_block', framing: 'wide' },
      },
    ],
  },
  {
    id: 'middleblock',
    module: 'karate',
    core: 7,
    name: L('Middle Block', 'మధ్య రక్షణ (మిడిల్ బ్లాక్)', 'मध्य बचाव (मिडिल ब्लॉक)'),
    intro: L('Bring your forearm across in front of your chest, standing up straight like a door.', 'ముంజేతిని తలుపులా నిలువుగా ఛాతీ ముందుకు తీసుకురండి.', 'बाँह को दरवाज़े की तरह खड़ा करके छाती के सामने लाओ।'),
    why: L('The middle block teaches you to turn your arm with control.', 'మిడిల్ బ్లాక్ చేతిని నియంత్రణతో తిప్పడం నేర్పుతుంది.', 'मिडिल ब्लॉक हाथ को नियंत्रण से घुमाना सिखाता है।'),
    goal: L('I can make a middle block slowly on both sides.', 'నేను రెండు వైపులా మిడిల్ బ్లాక్ నెమ్మదిగా చేయగలను.', 'मैं दोनों तरफ़ मिडिल ब्लॉक धीरे से कर सकता/सकती हूँ।'),
    breathing: L('Breathe out as your arm turns into place.', 'చేయి స్థానంలోకి తిరిగేటప్పుడు శ్వాస వదలండి.', 'हाथ जगह पर घूमते समय साँस छोड़ो।'),
    mistake: L('Elbow flying out — keep it close to your side.', 'మోచేయి బయటకు వెళ్ళడం — దానిని పక్కకు దగ్గరగా ఉంచండి.', 'कोहनी बाहर निकलना — उसे बगल के पास रखो।'),
    safety: L('Move slowly; keep your space clear in front of you.', 'నెమ్మదిగా కదలండి; మీ ముందు ఖాళీగా ఉంచండి.', 'धीरे हिलो; अपने सामने जगह खाली रखो।'),
    modification: L('Practise one arm at a time, sitting if you like.', 'ఒక్కో చేయితో, కావాలంటే కూర్చుని సాధన చేయండి.', 'एक-एक हाथ से, चाहो तो बैठकर अभ्यास करो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Stand in ready and pull one fist back to your hip.', 'సిద్ధ స్థితిలో నిలబడి ఒక పిడికిలిని తుంటి దగ్గరకు లాగండి.', 'तैयार मुद्रा में खड़े होकर एक मुट्ठी कूल्हे के पास खींचो।'),
        demo: { start: 'ready', action: 'chamber_front', end: 'chamber_front', framing: 'medium' },
      },
      {
        text: L('Bring the other arm out to the side, fist near your shoulder.', 'మరో చేయిని పక్కకు తెచ్చి, పిడికిలి భుజం దగ్గర ఉంచండి.', 'दूसरा हाथ बगल में लाओ, मुट्ठी कंधे के पास।'),
        demo: { start: 'chamber_front', action: 'middle_block_prep', end: 'middle_block_prep', framing: 'medium' },
      },
      {
        text: L('Turn the forearm slowly across to the front of your chest, fist at shoulder height.', 'ముంజేతిని నెమ్మదిగా ఛాతీ ముందుకు తిప్పండి, పిడికిలి భుజం ఎత్తులో.', 'बाँह को धीरे से छाती के सामने घुमाओ, मुट्ठी कंधे की ऊँचाई पर।'),
        demo: { start: 'middle_block_prep', action: 'middle_block', end: 'middle_block', framing: 'medium', arrow: { from: [64, 96], to: [118, 92] } },
        hold: 'reps',
      },
      {
        text: L('Return to ready and practise the other side.', 'సిద్ధ స్థితికి వచ్చి మరో వైపు సాధన చేయండి.', 'तैयार मुद्रा में लौटो और दूसरी तरफ़ अभ्यास करो।'),
        demo: { start: 'middle_block', action: 'ready', end: 'middle_block', framing: 'wide' },
      },
    ],
  },
  {
    id: 'frontkick',
    module: 'karate',
    core: 8,
    name: L('Front Kick', 'ముందు కిక్', 'सामने की किक'),
    intro: L('Lift your knee, push your foot forward low into the air, and bring it back.', 'మోకాలిని ఎత్తి, పాదాన్ని గాలిలోకి కింద ముందుకు తోసి, వెనక్కి తీసుకురండి.', 'घुटना उठाओ, पैर को हवा में नीचे आगे बढ़ाओ, और वापस लाओ।'),
    why: L('Kicking slowly on one leg builds balance and leg control.', 'ఒక కాలిపై నెమ్మదిగా కిక్ చేయడం సమతుల్యం, కాలి నియంత్రణ పెంచుతుంది.', 'एक पैर पर धीरे किक मारने से संतुलन और पैर का नियंत्रण बढ़ता है।'),
    goal: L('I can lift my knee and kick low and slowly, then put my foot down safely.', 'నేను మోకాలు ఎత్తి, తక్కువ ఎత్తులో నెమ్మదిగా కిక్ చేసి, పాదాన్ని సురక్షితంగా దించగలను.', 'मैं घुटना उठाकर नीचे और धीरे किक मारकर पैर सुरक्षित नीचे रख सकता/सकती हूँ।'),
    breathing: L('Breathe out as your foot goes forward.', 'పాదం ముందుకు వెళ్ళేటప్పుడు శ్వాస వదలండి.', 'पैर आगे जाते समय साँस छोड़ो।'),
    mistake: L('Kicking high and fast — keep it low (knee height) and slow.', 'ఎత్తుగా, వేగంగా కిక్ చేయడం — తక్కువగా (మోకాలి ఎత్తు), నెమ్మదిగా.', 'ऊँची और तेज़ किक — नीची (घुटने की ऊँचाई) और धीमी रखो।'),
    safety: L('Kick only into empty space in front of you, near a wall to hold if you wobble.', 'మీ ముందు ఖాళీ స్థలంలోకే కిక్ చేయండి; తూలితే పట్టుకోవడానికి గోడ దగ్గర.', 'सिर्फ़ सामने की खाली जगह में किक मारो; डगमगाओ तो पकड़ने के लिए दीवार के पास।'),
    modification: L('Just lift your knee and put it down, holding a wall or chair.', 'గోడ లేదా కుర్చీ పట్టుకుని మోకాలిని ఎత్తి దించండి అంతే.', 'दीवार या कुर्सी पकड़कर बस घुटना उठाओ और नीचे रखो।'),
    equipment: L('A clear space near a wall or chair', 'గోడ లేదా కుర్చీ దగ్గర ఖాళీ స్థలం', 'दीवार या कुर्सी के पास खाली जगह'),
    bands: ['early', 'middle', 'senior'],
    supportedOnlyIn: ['early'],
    steps: [
      {
        text: L('Stand in your stance with your guard up.', 'రక్షణగా చేతులు పైకి ఉంచి భంగిమలో నిలబడండి.', 'हाथ बचाव में ऊपर रखकर मुद्रा में खड़े हो।'),
        demo: { start: 'guard', action: 'guard_feet_together', end: 'guard_feet_together', framing: 'wide' },
      },
      {
        text: L('Lift the knee of your back leg up in front of you.', 'వెనుక కాలి మోకాలిని మీ ముందు పైకి ఎత్తండి.', 'पीछे वाले पैर का घुटना सामने ऊपर उठाओ।'),
        demo: { start: 'guard_feet_together', action: 'kick_chamber', end: 'kick_chamber', framing: 'medium', arrow: { from: [104, 160], to: [124, 122] } },
        supportedDemo: { start: 'guard_feet_together', action: 'knee_lift', end: 'knee_lift', framing: 'medium', arrow: { from: [104, 160], to: [118, 132] } },
      },
      {
        text: L('Push your foot forward slowly at knee height, then pull it back.', 'పాదాన్ని మోకాలి ఎత్తులో నెమ్మదిగా ముందుకు తోసి, వెనక్కి తీసుకోండి.', 'पैर को घुटने की ऊँचाई पर धीरे से आगे बढ़ाओ, फिर वापस खींचो।'),
        supported: L('Hold your knee up for a moment, then put your foot down softly.', 'మోకాలిని కాసేపు పైకి ఉంచి, తర్వాత పాదాన్ని మెల్లగా దించండి.', 'घुटने को एक पल ऊपर रखो, फिर पैर धीरे से नीचे रखो।'),
        demo: { start: 'kick_chamber', action: 'kick_low', end: 'kick_chamber', framing: 'medium', arrow: { from: [124, 130], to: [152, 140] } },
        supportedDemo: { start: 'knee_lift', action: 'knee_lift', end: 'guard_feet_together', framing: 'medium' },
        hold: 'reps',
      },
      {
        text: L('Put your foot down softly back into your stance. Switch legs.', 'పాదాన్ని మెల్లగా దించి భంగిమలోకి రండి. కాలు మార్చండి.', 'पैर धीरे से नीचे रखकर मुद्रा में लौटो। पैर बदलो।'),
        demo: { start: 'kick_chamber', action: 'guard', end: 'guard', framing: 'wide' },
        supportedDemo: { start: 'knee_lift', action: 'guard', end: 'guard', framing: 'wide' },
      },
    ],
  },
  {
    id: 'footwork',
    module: 'karate',
    core: 9,
    name: L('Basic Movement and Footwork', 'ప్రాథమిక కదలిక, అడుగులు', 'बुनियादी चाल और कदम'),
    intro: L('Step forward, back and to the side while keeping your balance and guard.', 'సమతుల్యం, రక్షణ కాపాడుకుంటూ ముందుకు, వెనక్కి, పక్కకు అడుగు వేయండి.', 'संतुलन और बचाव बनाए रखते हुए आगे, पीछे और बगल में कदम रखो।'),
    why: L('Good footwork lets you move away from danger calmly and quickly.', 'మంచి అడుగులు ప్రమాదం నుండి ప్రశాంతంగా, త్వరగా దూరంగా వెళ్ళేందుకు సహాయపడతాయి.', 'अच्छे कदम खतरे से शांति और जल्दी से दूर जाने में मदद करते हैं।'),
    goal: L('I can step forward, back and sideways in my stance without wobbling.', 'నేను తూలకుండా భంగిమలో ముందుకు, వెనక్కి, పక్కకు అడుగు వేయగలను.', 'मैं बिना डगमगाए मुद्रा में आगे, पीछे और बगल में कदम रख सकता/सकती हूँ।'),
    breathing: L('Breathe evenly; one step, one breath.', 'సమంగా శ్వాస; ఒక అడుగు, ఒక శ్వాస.', 'बराबर साँस; एक कदम, एक साँस।'),
    mistake: L('Crossing your feet — the feet slide, they never cross.', 'పాదాలు అడ్డంగా పెట్టడం — పాదాలు జారతాయి, ఎప్పుడూ దాటవు.', 'पैरों को क्रॉस करना — पैर सरकते हैं, कभी क्रॉस नहीं होते।'),
    safety: L('Look around first; move only in clear space, never near steps or furniture.', 'ముందు చుట్టూ చూడండి; మెట్లు, సామాన్ల దగ్గర కాకుండా ఖాళీ స్థలంలోనే కదలండి.', 'पहले चारों ओर देखो; सीढ़ियों या फ़र्नीचर के पास नहीं, खाली जगह में ही चलो।'),
    modification: L('Take small, slow steps and pause between each one.', 'చిన్న, నెమ్మది అడుగులు వేసి, ప్రతిదాని మధ్య ఆగండి.', 'छोटे, धीमे कदम लो और हर कदम के बीच रुको।'),
    equipment: L('A clear space two big steps long', 'రెండు పెద్ద అడుగుల పొడవు ఖాళీ స్థలం', 'दो बड़े कदम लंबी खाली जगह'),
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Stand in your stance with your guard up.', 'రక్షణగా చేతులు పైకి ఉంచి భంగిమలో నిలబడండి.', 'हाथ बचाव में ऊपर रखकर मुद्रा में खड़े हो।'),
        demo: { start: 'guard', action: 'guard', end: 'guard', framing: 'wide' },
      },
      {
        text: L('Slide your front foot forward, then let your back foot follow.', 'ముందు పాదాన్ని ముందుకు జార్చి, వెనుక పాదం అనుసరించనివ్వండి.', 'आगे वाला पैर आगे सरकाओ, फिर पीछे वाला पैर साथ आने दो।'),
        demo: { start: 'guard', action: 'guard_feet_together', end: 'guard_forward', framing: 'wide', arrow: { from: [100, 166], to: [128, 166] } },
        hold: 'reps',
      },
      {
        text: L('Slide your back foot back, then let your front foot follow.', 'వెనుక పాదాన్ని వెనక్కి జార్చి, ముందు పాదం అనుసరించనివ్వండి.', 'पीछे वाला पैर पीछे सरकाओ, फिर आगे वाला पैर साथ आने दो।'),
        demo: { start: 'guard', action: 'guard_feet_together', end: 'guard_back', framing: 'wide', arrow: { from: [100, 166], to: [76, 166] } },
        hold: 'reps',
      },
      {
        text: L('Step to the side and back to the middle, keeping your guard up.', 'రక్షణగా చేతులు పైకి ఉంచి, పక్కకు అడుగు వేసి మధ్యకు రండి.', 'हाथ बचाव में ऊपर रखते हुए बगल में कदम लो और बीच में लौटो।'),
        demo: { start: 'ready', action: 'side_step', end: 'ready', framing: 'wide', arrow: { from: [100, 166], to: [124, 166] } },
      },
    ],
  },
  {
    id: 'combos',
    module: 'karate',
    core: 10,
    name: L('Basic Defensive Combinations', 'ప్రాథమిక రక్షణ కలయికలు', 'बुनियादी बचाव संयोजन'),
    intro: L('Join a block, a step back and a calm guard into one smooth set.', 'బ్లాక్, వెనక్కి అడుగు, ప్రశాంత రక్షణను ఒక నునుపైన కలయికగా చేయండి.', 'ब्लॉक, पीछे कदम और शांत बचाव को एक सधे हुए क्रम में जोड़ो।'),
    why: L('Linking moves trains memory and coordination; the goal is always to get away safely.', 'కదలికలను కలపడం జ్ఞాపకశక్తి, సమన్వయం పెంచుతుంది; లక్ష్యం ఎప్పుడూ సురక్షితంగా దూరంగా వెళ్ళడమే.', 'हरकतों को जोड़ने से याददाश्त और तालमेल बढ़ता है; लक्ष्य हमेशा सुरक्षित दूर जाना है।'),
    goal: L('I can do a block, step back and guard in the right order, slowly.', 'నేను బ్లాక్, వెనక్కి అడుగు, రక్షణను సరైన క్రమంలో నెమ్మదిగా చేయగలను.', 'मैं ब्लॉक, पीछे कदम और बचाव सही क्रम में धीरे-धीरे कर सकता/सकती हूँ।'),
    breathing: L('One breath for each move; never rush.', 'ప్రతి కదలికకు ఒక శ్వాస; ఎప్పుడూ హడావిడి వద్దు.', 'हर हरकत के लिए एक साँस; कभी जल्दबाज़ी नहीं।'),
    mistake: L('Speeding up — slow and correct is better than fast.', 'వేగం పెంచడం — వేగం కంటే నెమ్మదిగా, సరిగ్గా చేయడం మేలు.', 'तेज़ करना — तेज़ से बेहतर है धीरे और सही।'),
    safety: L('Practise alone in clear space. In real trouble: shout, walk away and tell a trusted adult.', 'ఖాళీ స్థలంలో ఒంటరిగా సాధన చేయండి. నిజమైన ఇబ్బందిలో: గట్టిగా అరవండి, దూరంగా వెళ్ళండి, నమ్మకమైన పెద్దవారికి చెప్పండి.', 'खाली जगह में अकेले अभ्यास करो। असली मुसीबत में: ज़ोर से बोलो, दूर जाओ और भरोसेमंद बड़े को बताओ।'),
    modification: L('Do each move on its own with a pause in between.', 'ప్రతి కదలికను విడిగా, మధ్యలో ఆగుతూ చేయండి.', 'हर हरकत अलग-अलग, बीच में रुककर करो।'),
    equipment: SPACE,
    bands: ['early', 'middle', 'senior'],
    steps: [
      {
        text: L('Start in your stance with your guard up.', 'రక్షణగా చేతులు పైకి ఉంచి భంగిమలో మొదలుపెట్టండి.', 'हाथ बचाव में ऊपर रखकर मुद्रा से शुरू करो।'),
        demo: { start: 'guard', action: 'guard', end: 'guard', framing: 'wide' },
      },
      {
        text: L('Make a slow upper block.', 'నెమ్మదిగా అప్పర్ బ్లాక్ చేయండి.', 'धीरे से अपर ब्लॉक करो।'),
        demo: { start: 'ready', action: 'upper_block', end: 'upper_block', framing: 'medium', arrow: { from: [104, 110], to: [114, 52] } },
      },
      {
        text: L('Step back and bring your guard up.', 'వెనక్కి అడుగు వేసి రక్షణగా చేతులు పైకి తీసుకురండి.', 'पीछे कदम लो और बचाव में हाथ ऊपर लाओ।'),
        demo: { start: 'guard', action: 'guard_feet_together', end: 'guard_back', framing: 'wide', arrow: { from: [100, 166], to: [76, 166] } },
      },
      {
        text: L('Make a slow lower block, then return to ready and bow.', 'నెమ్మదిగా లోయర్ బ్లాక్ చేసి, సిద్ధ స్థితికి వచ్చి వందనం చేయండి.', 'धीरे से लोअर ब्लॉक करो, फिर तैयार मुद्रा में लौटकर प्रणाम करो।'),
        demo: { start: 'lower_block_prep', action: 'lower_block', end: 'ready', framing: 'medium' },
        hold: 'reps',
      },
    ],
  },
];
