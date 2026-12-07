// Per-band lessons (shared by every region of a band) and the drawn model of
// each class. Classes in one band share explanations but each class has its
// own model: proportions, outfit, hair and label detail.
import { BandId, BandLesson, ClassModel, L, RegionId } from './types';

export const bandForClass = (classNum: number): BandId =>
  classNum <= 2 ? 'c1_2' : classNum <= 4 ? 'c3_4' : classNum <= 6 ? 'c5_6' : classNum <= 8 ? 'c7_8' : 'c9_10';

export const BAND_LABEL: Record<BandId, string> = {
  c1_2: 'Class 1–2',
  c3_4: 'Class 3–4',
  c5_6: 'Class 5–6',
  c7_8: 'Class 7–8',
  c9_10: 'Class 9–10',
};

const UNSAFE_SIGNS_YOUNG = [
  L('It hurts, or someone uses force.', 'నొప్పిగా ఉంటుంది, లేదా బలవంతం చేస్తారు.', 'दर्द होता है, या ज़ोर-ज़बरदस्ती होती है।'),
  L('It is on a private part.', 'అది ప్రైవేట్ భాగం మీద ఉంటుంది.', 'वह निजी अंग पर होता है।'),
  L('They say, "Keep it a secret."', '"రహస్యంగా ఉంచు" అంటారు.', 'वे कहते हैं, "राज़ रखना।"'),
  L('They give sweets or toys so you let them.', 'ఒప్పుకోవడానికి మిఠాయిలు, బొమ్మలు ఇస్తారు.', 'मनाने के लिए मिठाई या खिलौने देते हैं।'),
];
const UNSAFE_SIGNS_OLDER = [
  L('Pressure or force, or it does not stop when you say no.', 'ఒత్తిడి లేదా బలవంతం; నువ్వు వద్దన్నా ఆగకపోవడం.', 'दबाव या ज़बरदस्ती, या मना करने पर भी न रुकना।'),
  L('Touching private areas, or asking you to show or touch private areas.', 'ప్రైవేట్ భాగాలను తాకడం, లేదా చూపించమని, తాకమని అడగడం.', 'निजी अंग छूना, या उन्हें दिखाने या छूने को कहना।'),
  L('Asking you to keep it secret.', 'రహస్యంగా ఉంచమని అడగడం.', 'राज़ रखने को कहना।'),
  L('Gifts, money, threats or promises to make you agree.', 'ఒప్పుకోవడానికి బహుమతులు, డబ్బు, బెదిరింపులు, వాగ్దానాలు.', 'मनाने के लिए तोहफ़े, पैसे, धमकी या वादे।'),
];

const FEELINGS = [
  L('Uncomfortable or "funny" inside', 'లోపల ఏదో ఇబ్బందిగా', 'अंदर से असहज या अजीब'),
  L('Scared', 'భయంగా', 'डरा हुआ'),
  L('Confused', 'అయోమయంగా', 'उलझन में'),
  L('Upset or sad', 'బాధగా', 'परेशान या उदास'),
  L('Wanting to move away', 'దూరంగా వెళ్లాలని', 'दूर जाने का मन'),
];
const FEELINGS_OLDER = [
  ...FEELINGS,
  L('Ashamed, though it is not your fault', 'సిగ్గుగా — కానీ అది నీ తప్పు కాదు', 'शर्मिंदा — जबकि ग़लती तुम्हारी नहीं'),
];

const WHAT_TO_DO = [
  L('Say NO in a loud, clear voice.', 'గట్టిగా, స్పష్టంగా "వద్దు" అను.', 'ज़ोर से और साफ़ "नहीं" कहो।'),
  L('Move away if you can.', 'వీలైతే దూరంగా వెళ్లు.', 'हो सके तो दूर हट जाओ।'),
  L('Go to a safe place with other people.', 'ఇతరులు ఉన్న సురక్షిత ప్రదేశానికి వెళ్లు.', 'लोगों वाली सुरक्षित जगह जाओ।'),
  L('Tell a trusted adult.', 'నమ్మకమైన పెద్దవాళ్లకు చెప్పు.', 'किसी भरोसेमंद बड़े को बताओ।'),
  L('If they do not help, keep telling until someone helps.', 'వారు సహాయం చేయకపోతే, ఎవరైనా సహాయం చేసేవరకు చెబుతూనే ఉండు.', 'वे मदद न करें तो तब तक बताती रहो जब तक कोई मदद न करे।'),
];

const WHO_TO_TELL = [
  L('Amma, Nanna or a grown-up at home you trust', 'అమ్మ, నాన్న లేదా ఇంట్లో నువ్వు నమ్మే పెద్దవాళ్లు', 'माँ, पापा या घर के भरोसेमंद बड़े'),
  L('Your class teacher or headmaster', 'నీ క్లాస్ టీచర్ లేదా ప్రధానోపాధ్యాయులు', 'तुम्हारी क्लास टीचर या प्रधानाध्यापक'),
  L('A school counsellor, nurse or doctor', 'బడి కౌన్సెలర్, నర్సు లేదా డాక్టర్', 'स्कूल काउंसलर, नर्स या डॉक्टर'),
  L('An anganwadi or ASHA worker, or another trusted adult', 'అంగన్‌వాడీ లేదా ఆశా కార్యకర్త, లేదా మరో నమ్మకమైన పెద్దవారు', 'आँगनवाड़ी या आशा कार्यकर्ता, या कोई और भरोसेमंद बड़ा'),
];

export const BAND_LESSONS: Record<BandId, BandLesson> = {
  c1_2: {
    title: L('My body is mine', 'నా శరీరం నాది', 'मेरा शरीर मेरा है'),
    welcome: L(
      "I am Teacher Asha. Today we will learn about your body and how to stay safe. Tap a part of the picture and I will tell you about it.",
      'నేను ఆశా టీచర్‌ని. ఈ రోజు మనం నీ శరీరం గురించి, సురక్షితంగా ఎలా ఉండాలో నేర్చుకుందాం. బొమ్మలో ఒక భాగం నొక్కు, దాని గురించి చెబుతాను.',
      'मैं आशा टीचर हूँ। आज हम तुम्हारे शरीर और सुरक्षित रहने के बारे में सीखेंगे। तस्वीर में कोई भाग छुओ, मैं उसके बारे में बताऊँगी।'
    ),
    focus: [
      { title: L('My space', 'నా స్థలం', 'मेरी जगह'), text: L('Everyone has a bubble of space around them. You can say "Please give me space."', 'ప్రతి ఒక్కరి చుట్టూ ఒక బుడగలాంటి స్థలం ఉంటుంది. "దయచేసి కొంచెం దూరం" అని చెప్పవచ్చు.', 'हर किसी के चारों ओर एक बुलबुले जैसी जगह होती है। तुम कह सकती हो, "कृपया थोड़ा दूर रहिए।"') },
      { title: L('Swimsuit rule', 'స్విమ్‌సూట్ నియమం', 'स्विमसूट नियम'), text: L('The parts covered by a swimsuit are private.', 'స్విమ్‌సూట్ కప్పే భాగాలు ప్రైవేట్.', 'स्विमसूट से ढके भाग निजी होते हैं।') },
      { title: L('Tell a grown-up', 'పెద్దవాళ్లకు చెప్పు', 'बड़ों को बताओ'), text: L('If a touch feels bad, tell a grown-up you trust.', 'ఏదైనా స్పర్శ బాగాలేకపోతే, నమ్మే పెద్దవాళ్లకు చెప్పు.', 'कोई छूना बुरा लगे तो भरोसेमंद बड़े को बताओ।') },
    ],
    privateRule: L(
      'This is a private part. Nobody should touch it or ask to see it, and nobody should ask you to touch theirs.',
      'ఇది ప్రైవేట్ భాగం. దీన్ని ఎవరూ తాకకూడదు, చూడాలని అడగకూడదు; వారి భాగాన్ని తాకమని నిన్ను అడగకూడదు.',
      'यह निजी अंग है। इसे कोई न छुए, न देखने को कहे, और न तुमसे अपना छूने को कहे।'
    ),
    unsafeSigns: UNSAFE_SIGNS_YOUNG,
    feelings: FEELINGS,
    whatToDo: WHAT_TO_DO,
    whoToTell: WHO_TO_TELL,
    careNote: L(
      'Sometimes a grown-up helps you bathe, or a doctor checks you. They should tell you why, be gentle, and a parent should be with you.',
      'కొన్నిసార్లు పెద్దవాళ్లు స్నానం చేయించవచ్చు, డాక్టర్ పరీక్షించవచ్చు. ఎందుకో చెప్పాలి, మెల్లగా ఉండాలి, అమ్మానాన్న నీతో ఉండాలి.',
      'कभी बड़े नहलाने में मदद करते हैं, या डॉक्टर जाँच करते हैं। वे कारण बताएँ, प्यार से करें, और माता-पिता तुम्हारे साथ हों।'
    ),
  },
  c3_4: {
    title: L('Private parts, safe and unsafe touch', 'ప్రైవేట్ భాగాలు, సురక్షిత మరియు అసురక్షిత స్పర్శ', 'निजी अंग, सुरक्षित और असुरक्षित छूना'),
    welcome: L(
      'I am Teacher Asha. Let us learn which parts are private and how to tell a safe touch from an unsafe one. Choose a part of the picture.',
      'నేను ఆశా టీచర్‌ని. ఏ భాగాలు ప్రైవేట్, సురక్షిత స్పర్శకు అసురక్షిత స్పర్శకు తేడా ఏమిటో నేర్చుకుందాం. బొమ్మలో ఒక భాగం ఎంచుకో.',
      'मैं आशा टीचर हूँ। आओ सीखें कि कौन से अंग निजी हैं और सुरक्षित व असुरक्षित छूने में फ़र्क़ कैसे करें। तस्वीर में कोई भाग चुनो।'
    ),
    focus: [
      { title: L('Secrets vs surprises', 'రహస్యాలు vs ఆశ్చర్యాలు', 'राज़ बनाम सरप्राइज़'), text: L('A surprise, like a birthday gift, is shared soon and makes people happy. A secret about touching should always be told.', 'పుట్టినరోజు బహుమతి లాంటి ఆశ్చర్యం త్వరలోనే చెబుతారు, అందరికీ సంతోషం. స్పర్శ గురించిన రహస్యాన్ని ఎప్పుడూ చెప్పాలి.', 'सरप्राइज़, जैसे जन्मदिन का तोहफ़ा, जल्दी बता दिया जाता है और ख़ुशी देता है। छूने से जुड़ा राज़ हमेशा बताना चाहिए।') },
      { title: L('Safe touch', 'సురక్షిత స్పర్శ', 'सुरक्षित छूना'), text: L('Safe touch is caring, has a reason, and stops when you say stop.', 'సురక్షిత స్పర్శ ప్రేమగా, కారణంతో ఉంటుంది; ఆపు అంటే ఆగుతుంది.', 'सुरक्षित छूना प्यार भरा, किसी कारण से होता है और रुको कहने पर रुकता है।') },
      { title: L('Simple stories', 'చిన్న కథలు', 'छोटी कहानियाँ'), text: L('Riya\'s neighbour offered chocolates to sit on his lap. Riya said no, went home and told her mother. That was brave and right.', 'ఒడిలో కూర్చోమని రియాకు పక్కింటాయన చాక్లెట్లు ఇచ్చాడు. రియా వద్దని చెప్పి, ఇంటికి వెళ్లి అమ్మకు చెప్పింది. అది ధైర్యం, సరైనది.', 'रिया के पड़ोसी ने गोद में बैठने के लिए चॉकलेट दी। रिया ने मना किया, घर जाकर माँ को बताया। यह बहादुरी और सही था।') },
    ],
    privateRule: L(
      'Private parts are covered by your swimsuit or underwear. Nobody should touch them, look at them or take pictures of them, and nobody should ask you to touch theirs.',
      'ప్రైవేట్ భాగాలు స్విమ్‌సూట్ లేదా లోదుస్తులతో కప్పబడి ఉంటాయి. వాటిని ఎవరూ తాకకూడదు, చూడకూడదు, ఫోటోలు తీయకూడదు; వారివి తాకమని నిన్ను అడగకూడదు.',
      'निजी अंग स्विमसूट या अंडरवियर से ढके रहते हैं। कोई इन्हें न छुए, न देखे, न फ़ोटो ले, और न तुमसे अपने छूने को कहे।'
    ),
    unsafeSigns: UNSAFE_SIGNS_YOUNG,
    feelings: FEELINGS,
    whatToDo: WHAT_TO_DO,
    whoToTell: WHO_TO_TELL,
    careNote: L(
      'A doctor or nurse may need to check your body when you are ill. They explain why, and your parent or a trusted adult stays with you.',
      'నీకు ఒంట్లో బాగాలేనప్పుడు డాక్టర్ లేదా నర్సు పరీక్షించవలసి రావచ్చు. ఎందుకో వివరిస్తారు, అమ్మానాన్న లేదా నమ్మకమైన పెద్దవారు నీతో ఉంటారు.',
      'बीमार होने पर डॉक्टर या नर्स को जाँच करनी पड़ सकती है। वे कारण बताते हैं और माता-पिता या भरोसेमंद बड़ा तुम्हारे साथ रहता है।'
    ),
  },
  c5_6: {
    title: L('Boundaries, consent and saying no', 'హద్దులు, సమ్మతి, వద్దు అనడం', 'सीमाएँ, सहमति और ना कहना'),
    welcome: L(
      'I am Teacher Asha. Today we will talk about boundaries, consent and what to do in uncomfortable situations. Choose a part of the picture to begin.',
      'నేను ఆశా టీచర్‌ని. ఈ రోజు హద్దులు, సమ్మతి, అసౌకర్య పరిస్థితుల్లో ఏం చేయాలో మాట్లాడుకుందాం. మొదలుపెట్టడానికి బొమ్మలో ఒక భాగం ఎంచుకో.',
      'मैं आशा टीचर हूँ। आज हम सीमाओं, सहमति और असहज हालात में क्या करें, इस पर बात करेंगे। शुरू करने के लिए तस्वीर में कोई भाग चुनो।'
    ),
    focus: [
      { title: L('Boundaries', 'హద్దులు', 'सीमाएँ'), text: L('A boundary is a line you set for your body and feelings. Good friends respect it.', 'హద్దు అంటే నీ శరీరం, భావాల కోసం నువ్వు గీసే గీత. మంచి స్నేహితులు దాన్ని గౌరవిస్తారు.', 'सीमा वह रेखा है जो तुम अपने शरीर और भावनाओं के लिए खींचती हो। अच्छे दोस्त उसका सम्मान करते हैं।') },
      { title: L('Consent', 'సమ్మతి', 'सहमति'), text: L('Consent is a free "yes". You can say no, and you can change a yes to a no.', 'సమ్మతి అంటే స్వేచ్ఛగా చెప్పే "సరే". వద్దు అనవచ్చు, సరేను వద్దుగా మార్చుకోవచ్చు.', 'सहमति आज़ाद "हाँ" है। तुम ना कह सकती हो और हाँ को ना में बदल सकती हो।') },
      { title: L('Pressure', 'ఒత్తిడి', 'दबाव'), text: L('"Everyone does it" or "you owe me" is pressure. Pressure is not consent.', '"అందరూ చేస్తారు", "నువ్వు నాకు రుణపడి ఉన్నావు" అనేది ఒత్తిడి. ఒత్తిడి సమ్మతి కాదు.', '"सब करते हैं" या "तुम पर मेरा एहसान है" दबाव है। दबाव सहमति नहीं है।') },
    ],
    privateRule: L(
      'Private areas are those covered by a swimsuit or underwear. Touching them, asking to see them, or asking you to touch someone else\'s is not okay, whoever it is.',
      'స్విమ్‌సూట్ లేదా లోదుస్తులు కప్పే భాగాలు ప్రైవేట్. వాటిని తాకడం, చూపించమనడం, వేరేవారివి తాకమనడం — ఎవరైనా సరే — సరికాదు.',
      'स्विमसूट या अंडरवियर से ढके भाग निजी हैं। उन्हें छूना, दिखाने को कहना, या किसी और के छूने को कहना ठीक नहीं — चाहे कोई भी हो।'
    ),
    unsafeSigns: UNSAFE_SIGNS_OLDER,
    feelings: FEELINGS,
    whatToDo: WHAT_TO_DO,
    whoToTell: WHO_TO_TELL,
    careNote: L(
      'Health checks are okay when they have a reason, are explained to you, and a trusted adult is present. You can ask questions and ask for a woman doctor or nurse.',
      'ఆరోగ్య పరీక్షకు కారణం ఉండి, నీకు వివరించి, నమ్మకమైన పెద్దవారు ఉంటే అది సరైనదే. నువ్వు ప్రశ్నలు అడగవచ్చు, మహిళా డాక్టర్ లేదా నర్సును అడగవచ్చు.',
      'स्वास्थ्य जाँच ठीक है जब उसका कारण हो, तुम्हें समझाया जाए और कोई भरोसेमंद बड़ा मौजूद हो। तुम सवाल पूछ सकती हो और महिला डॉक्टर या नर्स माँग सकती हो।'
    ),
  },
  c7_8: {
    title: L('Respect, peer pressure and staying safe', 'గౌరవం, తోటివారి ఒత్తిడి, సురక్షితంగా ఉండటం', 'सम्मान, साथियों का दबाव और सुरक्षित रहना'),
    welcome: L(
      'I am Teacher Asha. Today: peer pressure, inappropriate behaviour, safety at school and in public places, and keeping your digital life private. Choose a part of the picture.',
      'నేను ఆశా టీచర్‌ని. ఈ రోజు: తోటివారి ఒత్తిడి, అనుచిత ప్రవర్తన, బడిలో, బహిరంగ ప్రదేశాల్లో భద్రత, నీ డిజిటల్ జీవితాన్ని గోప్యంగా ఉంచడం. బొమ్మలో ఒక భాగం ఎంచుకో.',
      'मैं आशा टीचर हूँ। आज: साथियों का दबाव, अनुचित व्यवहार, स्कूल और सार्वजनिक जगहों पर सुरक्षा, और अपनी डिजिटल ज़िंदगी निजी रखना। तस्वीर में कोई भाग चुनो।'
    ),
    focus: [
      { title: L('Peer pressure', 'తోటివారి ఒత్తిడి', 'साथियों का दबाव'), text: L('Dares, teasing and "just a joke" do not cancel your right to say no. Real friends stop.', 'సవాళ్లు, ఆటపట్టింపులు, "జోక్ మాత్రమే" — ఇవేవీ నీ వద్దు అనే హక్కును రద్దు చేయవు. నిజమైన స్నేహితులు ఆగుతారు.', 'चुनौती, चिढ़ाना और "बस मज़ाक" तुम्हारे ना कहने के हक़ को ख़त्म नहीं करते। सच्चे दोस्त रुक जाते हैं।') },
      { title: L('Public and school safety', 'బహిరంగ, బడి భద్రత', 'सार्वजनिक और स्कूल सुरक्षा'), text: L('In crowds, buses or empty corridors, stay near others and tell a teacher, conductor or other woman if someone bothers you.', 'గుంపుల్లో, బస్సుల్లో, ఖాళీ వరండాల్లో ఇతరుల దగ్గర ఉండు; ఎవరైనా ఇబ్బంది పెడితే టీచర్, కండక్టర్ లేదా మరో మహిళకు చెప్పు.', 'भीड़, बस या सुनसान गलियारे में दूसरों के पास रहो; कोई परेशान करे तो टीचर, कंडक्टर या किसी महिला को बताओ।') },
      { title: L('Digital privacy', 'డిజిటల్ గోప్యత', 'डिजिटल निजता'), text: L('Never share passwords, your address or private photos. Block and report anyone who asks for them.', 'పాస్‌వర్డ్‌లు, చిరునామా, ప్రైవేట్ ఫోటోలు ఎప్పుడూ పంచుకోకు. అవి అడిగేవారిని బ్లాక్ చేసి రిపోర్ట్ చేయి.', 'पासवर्ड, पता या निजी फ़ोटो कभी साझा न करो। माँगने वाले को ब्लॉक और रिपोर्ट करो।') },
    ],
    privateRule: L(
      'Private areas are those covered by a swimsuit or underwear. Touching, showing or asking for images of private areas is inappropriate, in person or online.',
      'స్విమ్‌సూట్ లేదా లోదుస్తులు కప్పే భాగాలు ప్రైవేట్. వాటిని తాకడం, చూపించడం, వాటి చిత్రాలు అడగడం — నేరుగా గానీ ఆన్‌లైన్‌లో గానీ — అనుచితం.',
      'स्विमसूट या अंडरवियर से ढके भाग निजी हैं। उन्हें छूना, दिखाना या उनकी तस्वीरें माँगना — सामने या ऑनलाइन — अनुचित है।'
    ),
    unsafeSigns: UNSAFE_SIGNS_OLDER,
    feelings: FEELINGS_OLDER,
    whatToDo: [
      ...WHAT_TO_DO,
      L('Online: do not reply, block, report, and keep the messages to show an adult.', 'ఆన్‌లైన్‌లో: జవాబివ్వకు, బ్లాక్ చేయి, రిపోర్ట్ చేయి, మెసేజ్‌లు పెద్దవాళ్లకు చూపించడానికి ఉంచు.', 'ऑनलाइन: जवाब न दो, ब्लॉक करो, रिपोर्ट करो, और मैसेज बड़ों को दिखाने के लिए रखो।'),
    ],
    whoToTell: WHO_TO_TELL,
    careNote: L(
      'Medical and hygiene help, including during periods, should be respectful, explained and with your consent. You can always ask for a woman doctor or nurse and a trusted adult to be with you.',
      'నెలసరి సమయం సహా వైద్య, పరిశుభ్రత సహాయం గౌరవంగా, వివరించి, నీ సమ్మతితో ఉండాలి. మహిళా డాక్టర్ లేదా నర్సు, నమ్మకమైన పెద్దవారు నీతో ఉండాలని ఎప్పుడైనా అడగవచ్చు.',
      'माहवारी समेत डॉक्टरी और स्वच्छता संबंधी मदद सम्मान से, समझाकर और तुम्हारी सहमति से हो। तुम हमेशा महिला डॉक्टर या नर्स और किसी भरोसेमंद बड़े को साथ रखने के लिए कह सकती हो।'
    ),
  },
  c9_10: {
    title: L('Consent, respect and reporting', 'సమ్మతి, గౌరవం, ఫిర్యాదు చేయడం', 'सहमति, सम्मान और शिकायत करना'),
    welcome: L(
      'I am Teacher Asha. Today: consent and respect, harassment, online safety, manipulation and coercion, and how to report. Choose a part of the picture.',
      'నేను ఆశా టీచర్‌ని. ఈ రోజు: సమ్మతి, గౌరవం, వేధింపు, ఆన్‌లైన్ భద్రత, మోసపూరిత ప్రభావం, బలవంతం, ఎలా ఫిర్యాదు చేయాలి. బొమ్మలో ఒక భాగం ఎంచుకో.',
      'मैं आशा टीचर हूँ। आज: सहमति और सम्मान, उत्पीड़न, ऑनलाइन सुरक्षा, बहकाना और ज़बरदस्ती, और शिकायत कैसे करें। तस्वीर में कोई भाग चुनो।'
    ),
    focus: [
      { title: L('Manipulation and coercion', 'మోసపూరిత ప్రభావం, బలవంతం', 'बहकाना और ज़बरदस्ती'), text: L('Flattery, gifts, isolation from friends, guilt or threats used to get you to do something are warning signs.', 'ఏదైనా చేయించడానికి పొగడ్తలు, బహుమతులు, స్నేహితుల నుంచి దూరం చేయడం, అపరాధభావం, బెదిరింపులు వాడటం ప్రమాద సంకేతాలు.', 'कुछ करवाने के लिए तारीफ़, तोहफ़े, दोस्तों से दूर करना, अपराधबोध या धमकी — ये ख़तरे के संकेत हैं।') },
      { title: L('Online safety', 'ఆన్‌లైన్ భద్రత', 'ऑनलाइन सुरक्षा'), text: L('People online may not be who they say. If someone threatens to share images, do not pay or send more: save the evidence and tell an adult.', 'ఆన్‌లైన్‌లో ఉన్నవారు చెప్పినవారు కాకపోవచ్చు. ఎవరైనా చిత్రాలు పంచుతామని బెదిరిస్తే డబ్బు ఇవ్వకు, ఇంకేమీ పంపకు: ఆధారాలు దాచి పెద్దవాళ్లకు చెప్పు.', 'ऑनलाइन लोग वो नहीं भी हो सकते जो बताते हैं। कोई तस्वीरें बाँटने की धमकी दे तो पैसे न दो, और कुछ न भेजो: सबूत रखो और बड़ों को बताओ।') },
      { title: L('Reporting', 'ఫిర్యాదు', 'शिकायत'), text: L('You can report to a trusted adult, your school, Child Helpline 1098, or the police at 112. Reporting is your right.', 'నమ్మకమైన పెద్దవాళ్లకు, బడికి, చైల్డ్ హెల్ప్‌లైన్ 1098కి, లేదా 112లో పోలీసులకు ఫిర్యాదు చేయవచ్చు. ఫిర్యాదు చేయడం నీ హక్కు.', 'तुम किसी भरोसेमंद बड़े, स्कूल, चाइल्ड हेल्पलाइन 1098 या पुलिस (112) को शिकायत कर सकती हो। शिकायत करना तुम्हारा हक़ है।') },
    ],
    privateRule: L(
      'Private areas are those covered by a swimsuit or underwear. Unwanted touching, showing, or creating or sharing images of them is harassment or abuse, never your fault, and can be reported.',
      'స్విమ్‌సూట్ లేదా లోదుస్తులు కప్పే భాగాలు ప్రైవేట్. ఇష్టం లేని స్పర్శ, చూపించడం, వాటి చిత్రాలు తయారుచేయడం లేదా పంచడం వేధింపు లేదా హింస — ఎప్పుడూ నీ తప్పు కాదు — ఫిర్యాదు చేయవచ్చు.',
      'स्विमसूट या अंडरवियर से ढके भाग निजी हैं। अनचाहा छूना, दिखाना, या उनकी तस्वीरें बनाना या बाँटना उत्पीड़न या शोषण है — कभी तुम्हारी ग़लती नहीं — और इसकी शिकायत की जा सकती है।'
    ),
    unsafeSigns: [
      ...UNSAFE_SIGNS_OLDER,
      L('Slowly making you feel special, then asking you to break your own rules (grooming).', 'నిన్ను మెల్లగా ప్రత్యేకంగా భావించేలా చేసి, తర్వాత నీ సొంత నియమాలు ఉల్లంఘించమని అడగడం (గ్రూమింగ్).', 'धीरे-धीरे तुम्हें ख़ास महसूस कराकर फिर अपने ही नियम तोड़ने को कहना (ग्रूमिंग)।'),
    ],
    feelings: FEELINGS_OLDER,
    whatToDo: [
      ...WHAT_TO_DO,
      L('Online: do not reply or pay, block, report, and keep the evidence.', 'ఆన్‌లైన్‌లో: జవాబివ్వకు, డబ్బు ఇవ్వకు, బ్లాక్ చేయి, రిపోర్ట్ చేయి, ఆధారాలు దాచు.', 'ऑनलाइन: जवाब न दो, पैसे न दो, ब्लॉक करो, रिपोर्ट करो और सबूत रखो।'),
    ],
    whoToTell: [
      ...WHO_TO_TELL,
      L('Child Helpline 1098 or the police at 112, with an adult\'s help', 'పెద్దవాళ్ల సహాయంతో చైల్డ్ హెల్ప్‌లైన్ 1098 లేదా 112లో పోలీసులు', 'किसी बड़े की मदद से चाइल्ड हेल्पलाइन 1098 या पुलिस 112'),
    ],
    careNote: L(
      'Medical and hygiene care needs a reason, an explanation and your consent. You may ask for a woman doctor or nurse and a chaperone, and you may ask questions at every step.',
      'వైద్య, పరిశుభ్రత సంరక్షణకు కారణం, వివరణ, నీ సమ్మతి అవసరం. మహిళా డాక్టర్ లేదా నర్సు, తోడుగా ఒకరు కావాలని అడగవచ్చు; ప్రతి దశలో ప్రశ్నలు అడగవచ్చు.',
      'डॉक्टरी और स्वच्छता देखभाल के लिए कारण, समझाना और तुम्हारी सहमति ज़रूरी है। तुम महिला डॉक्टर या नर्स और साथ में किसी को माँग सकती हो, और हर क़दम पर सवाल पूछ सकती हो।'
    ),
  },
};

export const REMEMBER = L(
  'My body belongs to me. I deserve respect. I can ask for help.',
  'నా శరీరం నాది. నాకు గౌరవం దక్కాలి. నేను సహాయం అడగగలను.',
  'मेरा शरीर मेरा है। मैं सम्मान की हक़दार हूँ। मैं मदद माँग सकती हूँ।'
);

const ALL_REGIONS: RegionId[] = ['head_face', 'arms_hands', 'chest', 'tummy', 'private_front', 'legs_feet', 'back', 'bottom'];

/** Each class's drawn model. Fully clothed; private areas only outlined on the clothes. */
export const CLASS_MODELS: ClassModel[] = [
  { classNum: 1, band: 'c1_2', headRatio: 0.26, height: 150, outfit: 'frock', hair: 'two_puffs', labelDetail: 'simple', hotspotMin: 30, regions: ALL_REGIONS,
    colors: { top: '#f9a8d4', bottom: '#f9a8d4', accent: '#fde047', hair: '#3f2a1d', skin: '#c68a5e' } },
  { classNum: 2, band: 'c1_2', headRatio: 0.25, height: 156, outfit: 'frock', hair: 'two_plaits', labelDetail: 'simple', hotspotMin: 30, regions: ALL_REGIONS,
    colors: { top: '#c4b5fd', bottom: '#c4b5fd', accent: '#fbbf24', hair: '#2b1d14', skin: '#b97a4f' } },
  { classNum: 3, band: 'c3_4', headRatio: 0.23, height: 162, outfit: 'pinafore', hair: 'two_plaits', labelDetail: 'full', hotspotMin: 26, regions: ALL_REGIONS,
    colors: { top: '#ffffff', bottom: '#2563eb', accent: '#1d4ed8', hair: '#2b1d14', skin: '#a86b45' } },
  { classNum: 4, band: 'c3_4', headRatio: 0.22, height: 166, outfit: 'pinafore', hair: 'one_plait', labelDetail: 'full', hotspotMin: 26, regions: ALL_REGIONS,
    colors: { top: '#ffffff', bottom: '#0f766e', accent: '#f59e0b', hair: '#3f2a1d', skin: '#c68a5e' } },
  { classNum: 5, band: 'c5_6', headRatio: 0.2, height: 170, outfit: 'kurta_pyjama', hair: 'one_plait', labelDetail: 'full', hotspotMin: 24, regions: ALL_REGIONS,
    colors: { top: '#f472b6', bottom: '#fde68a', accent: '#be185d', hair: '#2b1d14', skin: '#b97a4f' } },
  { classNum: 6, band: 'c5_6', headRatio: 0.19, height: 174, outfit: 'kurta_pyjama', hair: 'ponytail', labelDetail: 'full', hotspotMin: 24, regions: ALL_REGIONS,
    colors: { top: '#60a5fa', bottom: '#e5e7eb', accent: '#1e3a8a', hair: '#3f2a1d', skin: '#a86b45' } },
  { classNum: 7, band: 'c7_8', headRatio: 0.17, height: 178, outfit: 'uniform_skirt', hair: 'two_plaits', labelDetail: 'full', hotspotMin: 22, regions: ALL_REGIONS,
    colors: { top: '#f0f9ff', bottom: '#1e3a8a', accent: '#b91c1c', hair: '#2b1d14', skin: '#c68a5e' } },
  { classNum: 8, band: 'c7_8', headRatio: 0.165, height: 180, outfit: 'uniform_skirt', hair: 'ponytail', labelDetail: 'full', hotspotMin: 22, regions: ALL_REGIONS,
    colors: { top: '#f0fdf4', bottom: '#166534', accent: '#facc15', hair: '#1f140d', skin: '#b97a4f' } },
  { classNum: 9, band: 'c9_10', headRatio: 0.155, height: 184, outfit: 'salwar_dupatta', hair: 'long_plait', labelDetail: 'full', hotspotMin: 20, regions: ALL_REGIONS,
    colors: { top: '#a78bfa', bottom: '#ede9fe', accent: '#7c3aed', hair: '#1f140d', skin: '#a86b45' } },
  { classNum: 10, band: 'c9_10', headRatio: 0.15, height: 186, outfit: 'salwar_dupatta', hair: 'bun', labelDetail: 'full', hotspotMin: 20, regions: ALL_REGIONS,
    colors: { top: '#14b8a6', bottom: '#ccfbf1', accent: '#f97316', hair: '#2b1d14', skin: '#c68a5e' } },
];

export const modelForClass = (classNum: number): ClassModel =>
  CLASS_MODELS.find((m) => m.classNum === classNum) || CLASS_MODELS[0];
