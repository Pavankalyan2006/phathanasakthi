// Body regions of the clothed model and what each class band learns about
// them. A region is never "good" or "bad" to touch: what matters is consent,
// the reason, privacy and whether the child feels safe. Private areas follow
// the swimsuit / underwear rule and are never drawn, only outlined on clothes.
// Telugu and Hindi need review by fluent educators; all of it by a
// child-safeguarding professional before classroom use.
import { BandId, L, Region, RegionId, RegionLesson } from './types';

export const REGIONS: Region[] = [
  { id: 'head_face', label: L('Head and face', 'తల మరియు ముఖం', 'सिर और चेहरा'), private: false, views: ['front', 'back'] },
  { id: 'arms_hands', label: L('Arms and hands', 'చేతులు', 'बाँहें और हाथ'), private: false, views: ['front', 'back'] },
  { id: 'chest', label: L('Chest (private)', 'ఛాతీ (ప్రైవేట్)', 'छाती (निजी)'), private: true, views: ['front'] },
  { id: 'tummy', label: L('Tummy', 'పొట్ట', 'पेट'), private: false, views: ['front'] },
  { id: 'private_front', label: L('Between the legs (private)', 'కాళ్ల మధ్య భాగం (ప్రైవేట్)', 'टाँगों के बीच का भाग (निजी)'), private: true, views: ['front'] },
  { id: 'legs_feet', label: L('Legs and feet', 'కాళ్లు మరియు పాదాలు', 'टाँगें और पैर'), private: false, views: ['front', 'back'] },
  { id: 'back', label: L('Back', 'వీపు', 'पीठ'), private: false, views: ['back'] },
  { id: 'bottom', label: L('Bottom (private)', 'పిరుదులు (ప్రైవేట్)', 'नितंब (निजी)'), private: true, views: ['back'] },
];

/** Labels for Classes 1-2: one simple word. */
export const SIMPLE_LABELS: Record<RegionId, ReturnType<typeof L>> = {
  head_face: L('Head', 'తల', 'सिर'),
  arms_hands: L('Hands', 'చేతులు', 'हाथ'),
  chest: L('Private', 'ప్రైవేట్', 'निजी'),
  tummy: L('Tummy', 'పొట్ట', 'पेट'),
  private_front: L('Private', 'ప్రైవేట్', 'निजी'),
  legs_feet: L('Legs', 'కాళ్లు', 'टाँगें'),
  back: L('Back', 'వీపు', 'पीठ'),
  bottom: L('Private', 'ప్రైవేట్', 'निजी'),
};

export const regionById = (id: string) => REGIONS.find((r) => r.id === id);

type Lessons = Record<RegionId, RegionLesson>;

/* ------------------------------ Classes 1-2 ------------------------------ */
const C1_2: Lessons = {
  head_face: {
    about: L(
      'This is your head and face. You see, hear, smell and talk with them.',
      'ఇది నీ తల మరియు ముఖం. వీటితో నువ్వు చూస్తావు, వింటావు, వాసన చూస్తావు, మాట్లాడతావు.',
      'यह तुम्हारा सिर और चेहरा है। इनसे तुम देखती, सुनती, सूँघती और बोलती हो।'
    ),
    safe: [
      L('Amma combs your hair.', 'అమ్మ నీ జుట్టు దువ్వుతుంది.', 'माँ तुम्हारे बाल संवारती हैं।'),
      L('A nurse checks your eyes with a grown-up there.', 'పెద్దవాళ్లు పక్కన ఉండగా నర్సు నీ కళ్లు చూస్తుంది.', 'बड़ों के सामने नर्स तुम्हारी आँखें देखती हैं।'),
    ],
    unsafe: [
      L('Someone pinches your cheek hard after you said stop.', 'నువ్వు ఆపు అన్న తర్వాత కూడా ఎవరైనా బుగ్గ గట్టిగా గిల్లడం.', 'तुम्हारे रुको कहने के बाद भी कोई गाल ज़ोर से नोचे।'),
      L('Someone wants a kiss and says it is a secret.', 'ఎవరైనా ముద్దు కావాలని, అది రహస్యం అని చెప్పడం.', 'कोई चुम्मी माँगे और कहे कि यह राज़ है।'),
    ],
  },
  arms_hands: {
    about: L(
      'These are your arms and hands. You hold, draw and wave with them.',
      'ఇవి నీ చేతులు. వీటితో నువ్వు పట్టుకుంటావు, బొమ్మలు గీస్తావు, చేయి ఊపుతావు.',
      'ये तुम्हारी बाँहें और हाथ हैं। इनसे तुम पकड़ती, चित्र बनाती और हाथ हिलाती हो।'
    ),
    safe: [
      L('Holding hands with a teacher to cross the road.', 'రోడ్డు దాటడానికి టీచర్ చేయి పట్టుకోవడం.', 'सड़क पार करने के लिए टीचर का हाथ पकड़ना।'),
      L('A friend gives you a high five when you both want to.', 'ఇద్దరికీ ఇష్టమైనప్పుడు స్నేహితురాలు హై-ఫైవ్ ఇవ్వడం.', 'दोनों की मर्ज़ी हो तो सहेली का हाई-फ़ाइव देना।'),
    ],
    unsafe: [
      L('Someone holds your arm tight and will not let go.', 'ఎవరైనా నీ చేయి గట్టిగా పట్టుకుని వదలకపోవడం.', 'कोई तुम्हारी बाँह कसकर पकड़े और न छोड़े।'),
      L('Someone pulls you by the hand to go away with them.', 'ఎవరైనా తమతో రమ్మని నీ చేయి పట్టి లాగడం.', 'कोई तुम्हारा हाथ खींचकर अपने साथ ले जाना चाहे।'),
    ],
  },
  chest: {
    about: L(
      'Your chest is covered by your swimsuit or vest. It is a private part. Private means it is just for you.',
      'నీ ఛాతీ స్విమ్‌సూట్ లేదా బనియన్‌తో కప్పబడి ఉంటుంది. ఇది ప్రైవేట్ భాగం. ప్రైవేట్ అంటే అది నీకు మాత్రమే.',
      'तुम्हारी छाती स्विमसूट या बनियान से ढकी रहती है। यह निजी अंग है। निजी का मतलब — सिर्फ़ तुम्हारा।'
    ),
    safe: [
      L('Amma helps you put on your vest.', 'బనియన్ వేసుకోవడానికి అమ్మ సహాయం చేయడం.', 'बनियान पहनने में माँ का मदद करना।'),
      L('A doctor listens to your heart with Amma or Nanna there.', 'అమ్మ లేదా నాన్న పక్కన ఉండగా డాక్టర్ నీ గుండె చప్పుడు వినడం.', 'माँ या पापा के सामने डॉक्टर का तुम्हारी धड़कन सुनना।'),
    ],
    unsafe: [
      L('Someone touches your chest and says, "Don\'t tell anyone."', 'ఎవరైనా నీ ఛాతీని తాకి "ఎవరికీ చెప్పకు" అనడం.', 'कोई तुम्हारी छाती छुए और कहे, "किसी को मत बताना।"'),
      L('Someone asks you to take off your clothes.', 'ఎవరైనా బట్టలు తీయమని అడగడం.', 'कोई तुमसे कपड़े उतारने को कहे।'),
    ],
  },
  tummy: {
    about: L(
      'This is your tummy. Food goes there and gives you energy to play.',
      'ఇది నీ పొట్ట. తిన్న ఆహారం ఇక్కడికి వెళ్లి ఆడుకోవడానికి శక్తి ఇస్తుంది.',
      'यह तुम्हारा पेट है। खाना यहाँ जाता है और खेलने की ताक़त देता है।'
    ),
    safe: [
      L('Amma rubs your tummy when it hurts and you ask her to.', 'పొట్ట నొప్పిగా ఉన్నప్పుడు నువ్వు అడిగితే అమ్మ రుద్దడం.', 'पेट दर्द में तुम्हारे कहने पर माँ का सहलाना।'),
      L('A doctor gently presses your tummy with Amma there.', 'అమ్మ పక్కన ఉండగా డాక్టర్ మెల్లగా పొట్ట నొక్కి చూడటం.', 'माँ के सामने डॉक्टर का धीरे से पेट दबाकर देखना।'),
    ],
    unsafe: [
      L('Tickling that does not stop when you say stop.', 'నువ్వు ఆపు అన్నా ఆగని చక్కిలిగింతలు.', 'रुको कहने पर भी न रुकने वाली गुदगुदी।'),
      L('Someone lifts your dress to touch your tummy.', 'పొట్ట తాకడానికి ఎవరైనా నీ గౌను పైకి ఎత్తడం.', 'पेट छूने के लिए कोई तुम्हारी फ्रॉक ऊपर करे।'),
    ],
  },
  private_front: {
    about: L(
      'This part is covered by your underwear. It is a private part. Nobody should touch it or look at it.',
      'ఈ భాగం నీ లోదుస్తులతో కప్పబడి ఉంటుంది. ఇది ప్రైవేట్ భాగం. దీన్ని ఎవరూ తాకకూడదు, చూడకూడదు.',
      'यह भाग तुम्हारे अंडरवियर से ढका रहता है। यह निजी अंग है। इसे कोई न छुए, न देखे।'
    ),
    safe: [
      L('Amma helps you wash at bath time when you are small.', 'చిన్నప్పుడు స్నానం చేసేటప్పుడు అమ్మ శుభ్రం చేయడానికి సహాయం చేయడం.', 'छोटे होने पर नहाते समय माँ का साफ़ करने में मदद करना।'),
      L('A doctor checks you only with Amma or Nanna in the room.', 'అమ్మ లేదా నాన్న గదిలో ఉన్నప్పుడే డాక్టర్ చూడటం.', 'माँ या पापा कमरे में हों, तभी डॉक्टर का देखना।'),
    ],
    unsafe: [
      L('Anyone touching it for a game or a secret.', 'ఆట కోసం లేదా రహస్యం పేరుతో ఎవరైనా తాకడం.', 'खेल या राज़ के नाम पर कोई इसे छुए।'),
      L('Anyone asking you to touch their private parts.', 'ఎవరైనా వారి ప్రైవేట్ భాగాలను తాకమని అడగడం.', 'कोई तुमसे अपने निजी अंग छूने को कहे।'),
    ],
  },
  legs_feet: {
    about: L(
      'These are your legs and feet. You run, jump and dance with them.',
      'ఇవి నీ కాళ్లు మరియు పాదాలు. వీటితో పరుగెత్తుతావు, దూకుతావు, నాట్యం చేస్తావు.',
      'ये तुम्हारी टाँगें और पैर हैं। इनसे तुम दौड़ती, कूदती और नाचती हो।'
    ),
    safe: [
      L('A teacher puts a bandage on your scraped knee.', 'గీసుకుపోయిన మోకాలికి టీచర్ కట్టు కట్టడం.', 'छिले घुटने पर टीचर का पट्टी लगाना।'),
      L('Amma helps you tie your shoes.', 'చెప్పులు/బూట్లు వేసుకోవడానికి అమ్మ సహాయం చేయడం.', 'जूते पहनने में माँ का मदद करना।'),
    ],
    unsafe: [
      L('Someone keeps touching your legs when you said no.', 'నువ్వు వద్దన్నా ఎవరైనా కాళ్లను తాకుతూనే ఉండటం.', 'तुम्हारे मना करने पर भी कोई टाँगें छूता रहे।'),
      L('Someone puts their hand under your dress.', 'ఎవరైనా నీ గౌను కిందికి చేయి పెట్టడం.', 'कोई तुम्हारी फ्रॉक के नीचे हाथ डाले।'),
    ],
  },
  back: {
    about: L(
      'This is your back. It helps you stand tall and carry your school bag.',
      'ఇది నీ వీపు. నిటారుగా నిలబడటానికి, బడి సంచి మోయడానికి సహాయపడుతుంది.',
      'यह तुम्हारी पीठ है। यह सीधा खड़े होने और बस्ता उठाने में मदद करती है।'
    ),
    safe: [
      L('A pat on the back for a job well done.', 'మంచి పని చేసినందుకు వీపు మీద మెల్లగా తట్టడం.', 'अच्छे काम पर पीठ थपथपाना।'),
      L('Amma rubs your back when you cannot sleep.', 'నిద్ర రానప్పుడు అమ్మ వీపు నిమరడం.', 'नींद न आने पर माँ का पीठ सहलाना।'),
    ],
    unsafe: [
      L('Someone pushes you hard from behind.', 'ఎవరైనా వెనకనుంచి గట్టిగా తోయడం.', 'कोई पीछे से ज़ोर से धक्का दे।'),
      L('Someone puts a hand inside the back of your clothes.', 'ఎవరైనా వెనక నుంచి నీ బట్టల లోపలికి చేయి పెట్టడం.', 'कोई पीछे से कपड़ों के अंदर हाथ डाले।'),
    ],
  },
  bottom: {
    about: L(
      'Your bottom is covered by your underwear. It is a private part, just for you.',
      'నీ పిరుదులు లోదుస్తులతో కప్పబడి ఉంటాయి. ఇది ప్రైవేట్ భాగం, నీకు మాత్రమే.',
      'तुम्हारे नितंब अंडरवियर से ढके रहते हैं। यह निजी अंग है, सिर्फ़ तुम्हारा।'
    ),
    safe: [
      L('Amma helps you clean up after the toilet when you are small.', 'చిన్నప్పుడు టాయిలెట్ తర్వాత శుభ్రం చేసుకోవడానికి అమ్మ సహాయం చేయడం.', 'छोटे होने पर शौच के बाद साफ़ करने में माँ का मदद करना।'),
      L('A doctor gives an injection with Amma or Nanna there.', 'అమ్మ లేదా నాన్న పక్కన ఉండగా డాక్టర్ ఇంజెక్షన్ ఇవ్వడం.', 'माँ या पापा के सामने डॉक्टर का इंजेक्शन लगाना।'),
    ],
    unsafe: [
      L('Someone pats or touches your bottom for fun.', 'సరదా కోసం ఎవరైనా పిరుదుల మీద తట్టడం లేదా తాకడం.', 'मज़े के लिए कोई नितंब पर थपकी दे या छुए।'),
      L('Someone gives you a sweet to let them touch you there.', 'అక్కడ తాకనివ్వమని ఎవరైనా మిఠాయి ఇవ్వడం.', 'वहाँ छूने देने के लिए कोई मिठाई दे।'),
    ],
  },
};

/* ------------------------------ Classes 3-4 ------------------------------ */
const C3_4: Lessons = {
  head_face: {
    about: L(
      'Your head and face show how you feel. You can decide who hugs you or kisses your cheek.',
      'నీ తల, ముఖం నీ భావాలను చూపిస్తాయి. నిన్ను ఎవరు హత్తుకోవాలి, ఎవరు బుగ్గ మీద ముద్దు పెట్టాలి అనేది నువ్వే నిర్ణయించవచ్చు.',
      'तुम्हारा सिर और चेहरा तुम्हारी भावनाएँ दिखाते हैं। कौन तुम्हें गले लगाए या गाल चूमे, यह तुम तय कर सकती हो।'
    ),
    safe: [
      L('Granny kisses your forehead and you are happy about it.', 'అమ్మమ్మ నుదుటి మీద ముద్దు పెడితే నీకు సంతోషంగా ఉండటం.', 'नानी माथा चूमें और तुम्हें अच्छा लगे।'),
      L('A teacher checks for a fever with an adult nearby.', 'పెద్దవాళ్లు దగ్గర ఉండగా టీచర్ జ్వరం ఉందేమో చూడటం.', 'बड़ों के पास होते हुए टीचर का बुख़ार देखना।'),
    ],
    unsafe: [
      L('An uncle insists on a kiss even when you turn away.', 'నువ్వు ముఖం తిప్పుకున్నా ఒక అంకుల్ ముద్దు కావాలని బలవంతం చేయడం.', 'तुम मुँह फेर लो फिर भी कोई अंकल चुम्मी पर ज़ोर दें।'),
      L('Someone covers your mouth so you cannot shout.', 'అరవకుండా ఎవరైనా నీ నోరు మూయడం.', 'कोई तुम्हारा मुँह बंद करे ताकि तुम चिल्ला न सको।'),
    ],
  },
  arms_hands: {
    about: L(
      'Your arms and hands help you play and work. A touch on the arm can be friendly or unwanted.',
      'నీ చేతులు ఆడటానికి, పని చేయడానికి సహాయపడతాయి. చేతి మీద స్పర్శ స్నేహపూర్వకంగా ఉండవచ్చు లేదా ఇష్టం లేనిదిగా ఉండవచ్చు.',
      'तुम्हारी बाँहें और हाथ खेलने-काम करने में मदद करते हैं। बाँह पर छूना दोस्ताना भी हो सकता है और अनचाहा भी।'
    ),
    safe: [
      L('A coach shows you how to hold a bat.', 'బ్యాట్ ఎలా పట్టుకోవాలో కోచ్ చూపించడం.', 'कोच का बल्ला पकड़ना सिखाना।'),
      L('A friend helps you up when you fall.', 'నువ్వు పడిపోతే స్నేహితురాలు లేపడం.', 'गिरने पर सहेली का उठाना।'),
    ],
    unsafe: [
      L('Someone twists your arm to make you obey.', 'చెప్పినట్టు చేయమని ఎవరైనా చేయి మెలిపెట్టడం.', 'बात मनवाने के लिए कोई बाँह मरोड़े।'),
      L('Someone strokes your arm in a way that feels strange.', 'వింతగా అనిపించేలా ఎవరైనా చేయి నిమరడం.', 'कोई अजीब ढंग से बाँह सहलाए।'),
    ],
  },
  chest: {
    about: L(
      'The chest is a private part, under your swimsuit. Others should not touch it, and you should not be asked to show it.',
      'ఛాతీ స్విమ్‌సూట్ కింద ఉండే ప్రైవేట్ భాగం. ఇతరులు దీన్ని తాకకూడదు, చూపించమని నిన్ను అడగకూడదు.',
      'छाती स्विमसूट के नीचे का निजी अंग है। दूसरे इसे न छुएँ, और न तुमसे इसे दिखाने को कहें।'
    ),
    safe: [
      L('A doctor uses a stethoscope with your parent in the room.', 'అమ్మానాన్న గదిలో ఉండగా డాక్టర్ స్టెతస్కోప్ పెట్టడం.', 'माता-पिता के कमरे में रहते डॉक्टर का स्टेथोस्कोप लगाना।'),
      L('Changing clothes alone in a closed room.', 'మూసిన గదిలో ఒంటరిగా బట్టలు మార్చుకోవడం.', 'बंद कमरे में अकेले कपड़े बदलना।'),
    ],
    unsafe: [
      L('Someone touches your chest and says it is "our secret".', 'ఎవరైనా ఛాతీని తాకి "ఇది మన రహస్యం" అనడం.', 'कोई छाती छुए और कहे "यह हमारा राज़ है"।'),
      L('Someone asks you to lift your top for a photo.', 'ఫోటో కోసం పై దుస్తులు ఎత్తమని ఎవరైనా అడగడం.', 'कोई फ़ोटो के लिए ऊपर का कपड़ा उठाने को कहे।'),
    ],
  },
  tummy: {
    about: L(
      'Your tummy is not a private part, but you still choose who touches it.',
      'పొట్ట ప్రైవేట్ భాగం కాదు, కానీ దాన్ని ఎవరు తాకాలో నువ్వే ఎంచుకుంటావు.',
      'पेट निजी अंग नहीं है, फिर भी इसे कौन छुए यह तुम चुनती हो।'
    ),
    safe: [
      L('A nurse checks your tummy ache at the school health check, with a teacher there.', 'బడి ఆరోగ్య పరీక్షలో టీచర్ ఉండగా నర్సు పొట్ట నొప్పి చూడటం.', 'स्कूल स्वास्थ्य जाँच में टीचर के सामने नर्स का पेट दर्द देखना।'),
      L('Playful tickling that stops as soon as you say stop.', 'ఆపు అనగానే ఆగిపోయే సరదా చక్కిలిగింతలు.', 'रुको कहते ही रुक जाने वाली मज़ेदार गुदगुदी।'),
    ],
    unsafe: [
      L('Tickling that goes on and moves towards private parts.', 'ఆగకుండా ప్రైవేట్ భాగాల వైపు వెళ్లే చక్కిలిగింతలు.', 'न रुकने वाली और निजी अंगों की ओर बढ़ती गुदगुदी।'),
      L('Someone touches under your clothes when you are alone.', 'నువ్వు ఒంటరిగా ఉన్నప్పుడు ఎవరైనా బట్టల కింద తాకడం.', 'अकेले में कोई कपड़ों के नीचे छुए।'),
    ],
  },
  private_front: {
    about: L(
      'The part between your legs is private. Only for washing, toileting help when needed, or a doctor with a parent there.',
      'కాళ్ల మధ్య భాగం ప్రైవేట్. శుభ్రం చేయడానికి, అవసరమైనప్పుడు టాయిలెట్ సహాయానికి, లేదా అమ్మానాన్న ఉండగా డాక్టర్ చూడటానికి మాత్రమే.',
      'टाँगों के बीच का भाग निजी है। सिर्फ़ सफ़ाई, ज़रूरत पड़ने पर शौच में मदद, या माता-पिता के सामने डॉक्टर की जाँच के लिए।'
    ),
    safe: [
      L('You wash yourself at bath time.', 'స్నానం చేసేటప్పుడు నువ్వే శుభ్రం చేసుకోవడం.', 'नहाते समय ख़ुद सफ़ाई करना।'),
      L('A doctor explains first and checks with your mother present.', 'డాక్టర్ ముందుగా వివరించి, అమ్మ ఉండగా పరీక్షించడం.', 'डॉक्टर पहले समझाएँ और माँ के सामने जाँचें।'),
    ],
    unsafe: [
      L('Any touch here that is a "secret game".', 'ఇక్కడ "రహస్య ఆట" పేరుతో ఏ స్పర్శ అయినా.', 'यहाँ "राज़ वाले खेल" के नाम पर कोई भी छूना।'),
      L('Being shown pictures or videos of private parts.', 'ప్రైవేట్ భాగాల ఫోటోలు లేదా వీడియోలు చూపించడం.', 'निजी अंगों की तस्वीरें या वीडियो दिखाना।'),
    ],
  },
  legs_feet: {
    about: L(
      'Your legs carry you to safety. They can help you walk away from someone who makes you feel unsafe.',
      'నీ కాళ్లు నిన్ను సురక్షిత ప్రదేశానికి తీసుకెళ్తాయి. భయం కలిగించే వారి దగ్గర నుంచి దూరంగా వెళ్లడానికి సహాయపడతాయి.',
      'तुम्हारी टाँगें तुम्हें सुरक्षित जगह ले जाती हैं। डर लगाने वाले से दूर जाने में मदद करती हैं।'
    ),
    safe: [
      L('A PT teacher helps you stretch in class.', 'క్లాసులో పీటీ టీచర్ కాళ్లు సాగదీయడానికి సహాయం చేయడం.', 'कक्षा में पीटी टीचर का स्ट्रेच करवाना।'),
      L('Amma puts oil on your dry feet.', 'పొడిబారిన పాదాలకు అమ్మ నూనె రాయడం.', 'सूखे पैरों पर माँ का तेल लगाना।'),
    ],
    unsafe: [
      L('Someone slides a hand up your leg under your skirt.', 'ఎవరైనా స్కర్ట్ కింద నీ కాలు పైకి చేయి జరపడం.', 'कोई स्कर्ट के नीचे टाँग पर ऊपर की ओर हाथ फिराए।'),
      L('Someone blocks your way so you cannot leave.', 'నువ్వు వెళ్లకుండా ఎవరైనా దారి అడ్డుకోవడం.', 'कोई रास्ता रोके ताकि तुम जा न सको।'),
    ],
  },
  back: {
    about: L(
      'Your back is not private, but you can still say no to a touch you do not want.',
      'వీపు ప్రైవేట్ భాగం కాదు, అయినా ఇష్టం లేని స్పర్శకు నువ్వు వద్దు అనవచ్చు.',
      'पीठ निजी अंग नहीं है, फिर भी अनचाहे छूने को तुम मना कर सकती हो।'
    ),
    safe: [
      L('A friendly hug from a family member when you want one.', 'నువ్వు కోరుకున్నప్పుడు కుటుంబ సభ్యుల ఆప్యాయమైన కౌగిలి.', 'चाहने पर घरवालों का प्यार भरा गले लगाना।'),
      L('A teacher pats your back to say well done.', 'బాగా చేశావు అని టీచర్ వీపు తట్టడం.', 'शाबाशी में टीचर का पीठ थपथपाना।'),
    ],
    unsafe: [
      L('A long hug that you cannot get out of.', 'నువ్వు విడిపించుకోలేని పెద్ద కౌగిలి.', 'लंबा गले लगाना जिससे तुम छूट न सको।'),
      L('Someone rubs your back and asks you to keep it secret.', 'ఎవరైనా వీపు నిమిరి రహస్యంగా ఉంచమనడం.', 'कोई पीठ सहलाए और राज़ रखने को कहे।'),
    ],
  },
  bottom: {
    about: L(
      'Your bottom is private. Nobody should touch it, smack it as a joke, or ask to see it.',
      'పిరుదులు ప్రైవేట్. ఎవరూ వాటిని తాకకూడదు, సరదాకి కొట్టకూడదు, చూపించమని అడగకూడదు.',
      'नितंब निजी हैं। कोई इन्हें न छुए, मज़ाक में न मारे, न दिखाने को कहे।'
    ),
    safe: [
      L('A doctor gives an injection and explains why, with a parent there.', 'అమ్మానాన్న ఉండగా డాక్టర్ ఎందుకో చెప్పి ఇంజెక్షన్ ఇవ్వడం.', 'माता-पिता के सामने डॉक्टर का कारण बताकर इंजेक्शन लगाना।'),
      L('Sitting on a chair or a mat on your own.', 'నువ్వే కుర్చీ లేదా చాప మీద కూర్చోవడం.', 'ख़ुद कुर्सी या चटाई पर बैठना।'),
    ],
    unsafe: [
      L('Someone touches your bottom in a crowd.', 'గుంపులో ఎవరైనా నీ పిరుదులను తాకడం.', 'भीड़ में कोई तुम्हारे नितंब छुए।'),
      L('Someone wants you to sit on their lap when you do not want to.', 'నీకు ఇష్టం లేకపోయినా ఎవరైనా ఒడిలో కూర్చోమనడం.', 'तुम्हारे न चाहने पर कोई गोद में बैठने को कहे।'),
    ],
  },
};

/* ------------------------------ Classes 5-6 ------------------------------ */
const C5_6: Lessons = {
  head_face: {
    about: L(
      'Your face and head are part of your personal space. Consent means you agree freely, and you can change your mind.',
      'నీ ముఖం, తల నీ వ్యక్తిగత స్థలంలో భాగం. సమ్మతి అంటే ఇష్టపూర్వకంగా ఒప్పుకోవడం; నువ్వు మనసు మార్చుకోవచ్చు కూడా.',
      'तुम्हारा चेहरा और सिर तुम्हारे निजी दायरे का हिस्सा है। सहमति का मतलब है मन से हाँ कहना, और तुम अपना मन बदल भी सकती हो।'
    ),
    safe: [
      L('A relative asks, "Can I hug you?" and waits for your answer.', 'ఒక బంధువు "నిన్ను హత్తుకోవచ్చా?" అని అడిగి నీ జవాబు కోసం ఆగడం.', 'कोई रिश्तेदार पूछे, "गले लगा सकता हूँ?" और जवाब का इंतज़ार करे।'),
      L('A dentist explains each step before checking your teeth.', 'పళ్లు చూసే ముందు డెంటిస్ట్ ప్రతి దశ వివరించడం.', 'दाँत देखने से पहले डेंटिस्ट का हर क़दम समझाना।'),
    ],
    unsafe: [
      L('Someone keeps touching your hair or face after you said stop.', 'నువ్వు ఆపమన్నా ఎవరైనా జుట్టు లేదా ముఖం తాకుతూనే ఉండటం.', 'रुकने को कहने के बाद भी कोई बाल या चेहरा छूता रहे।'),
      L('Someone says, "If you love me, you will kiss me."', '"నన్ను ఇష్టపడితే ముద్దు పెడతావు" అని ఎవరైనా అనడం.', 'कोई कहे, "मुझसे प्यार करती हो तो चूमोगी।"'),
    ],
  },
  arms_hands: {
    about: L(
      'Your hands are yours. Nobody can make you touch someone else, especially their private parts.',
      'నీ చేతులు నీవి. ఇతరులను, ముఖ్యంగా వారి ప్రైవేట్ భాగాలను, తాకమని నిన్ను ఎవరూ బలవంతం చేయలేరు.',
      'तुम्हारे हाथ तुम्हारे हैं। कोई तुम्हें किसी और को, ख़ासकर उनके निजी अंग छूने पर मजबूर नहीं कर सकता।'
    ),
    safe: [
      L('A handshake with a new classmate.', 'కొత్త క్లాస్‌మేట్‌తో కరచాలనం.', 'नई सहपाठी से हाथ मिलाना।'),
      L('A nurse takes your pulse and tells you why.', 'ఎందుకో చెప్పి నర్సు నాడి చూడటం.', 'नर्स का कारण बताकर नब्ज़ देखना।'),
    ],
    unsafe: [
      L('Someone pulls your hand towards their body.', 'ఎవరైనా నీ చేతిని వారి శరీరం వైపు లాగడం.', 'कोई तुम्हारा हाथ अपने शरीर की ओर खींचे।'),
      L('Someone grabs your wrist so you cannot leave.', 'నువ్వు వెళ్లకుండా ఎవరైనా మణికట్టు పట్టుకోవడం.', 'कोई कलाई पकड़े ताकि तुम जा न सको।'),
    ],
  },
  chest: {
    about: L(
      'Your chest is private. As you grow, your body changes: this is normal. Your privacy matters even more as you grow.',
      'ఛాతీ ప్రైవేట్ భాగం. పెరిగే కొద్దీ శరీరం మారుతుంది — ఇది సహజం. పెరిగే కొద్దీ నీ గోప్యత మరింత ముఖ్యం.',
      'छाती निजी अंग है। बड़े होते हुए शरीर बदलता है — यह सामान्य है। बड़े होने के साथ तुम्हारी निजता और भी ज़रूरी है।'
    ),
    safe: [
      L('Asking your mother or a woman teacher about body changes.', 'శరీర మార్పుల గురించి అమ్మను లేదా మహిళా టీచర్‌ను అడగడం.', 'शरीर के बदलावों के बारे में माँ या महिला टीचर से पूछना।'),
      L('A doctor examines you after explaining, with a trusted woman present.', 'వివరించిన తర్వాత, నమ్మకమైన మహిళ పక్కన ఉండగా డాక్టర్ పరీక్షించడం.', 'समझाने के बाद, भरोसेमंद महिला के सामने डॉक्टर की जाँच।'),
    ],
    unsafe: [
      L('Comments or jokes about your chest that make you uneasy.', 'నీ ఛాతీ గురించి ఇబ్బంది కలిగించే వ్యాఖ్యలు లేదా జోకులు.', 'तुम्हारी छाती पर असहज करने वाली बातें या मज़ाक।'),
      L('"Accidental" touches that keep happening.', 'మళ్లీ మళ్లీ జరిగే "పొరపాటు" స్పర్శలు.', 'बार-बार होने वाले "ग़लती से" छूना।'),
    ],
  },
  tummy: {
    about: L(
      'Your tummy is not private, but any touch should stop when you say no.',
      'పొట్ట ప్రైవేట్ కాదు, కానీ నువ్వు వద్దంటే ఏ స్పర్శ అయినా ఆగాలి.',
      'पेट निजी नहीं है, पर तुम मना करो तो कोई भी छूना रुकना चाहिए।'
    ),
    safe: [
      L('A doctor checks a stomach ache and explains what they are doing.', 'కడుపు నొప్పిని డాక్టర్ ఏం చేస్తున్నారో చెబుతూ పరీక్షించడం.', 'पेट दर्द में डॉक्टर का बताते हुए जाँच करना।'),
      L('A friend helps you breathe slowly when you feel sick.', 'నీకు బాగాలేనప్పుడు నెమ్మదిగా శ్వాస తీసుకోవడానికి స్నేహితురాలు సహాయం చేయడం.', 'तबीयत ख़राब होने पर सहेली का धीरे साँस लेने में मदद करना।'),
    ],
    unsafe: [
      L('A touch that starts as play and turns into something you do not like.', 'ఆటగా మొదలై నీకు నచ్చనిదిగా మారే స్పర్శ.', 'खेल से शुरू होकर नापसंद बन जाने वाला छूना।'),
      L('Someone who is nice to you only when nobody else is around.', 'ఎవరూ లేనప్పుడు మాత్రమే నీతో మంచిగా ఉండే వ్యక్తి.', 'कोई जो सिर्फ़ अकेले में ही तुमसे बहुत मीठा बने।'),
    ],
  },
  private_front: {
    about: L(
      'This area is private. A medical check needs a reason, an explanation and a trusted adult present. Any other touch here is not okay.',
      'ఈ భాగం ప్రైవేట్. వైద్య పరీక్షకు కారణం, వివరణ, నమ్మకమైన పెద్దవాళ్లు పక్కన ఉండటం అవసరం. మిగతా ఏ స్పర్శ అయినా సరికాదు.',
      'यह भाग निजी है। डॉक्टरी जाँच के लिए कारण, समझाना और किसी भरोसेमंद बड़े का साथ होना ज़रूरी है। इसके अलावा यहाँ कोई भी छूना ठीक नहीं।'
    ),
    safe: [
      L('Keeping yourself clean, especially during periods.', 'ముఖ్యంగా నెలసరి సమయంలో నిన్ను నువ్వు శుభ్రంగా ఉంచుకోవడం.', 'ख़ासकर माहवारी के समय ख़ुद को साफ़ रखना।'),
      L('A doctor examines you with your mother present, after asking.', 'అడిగిన తర్వాత, అమ్మ ఉండగా డాక్టర్ పరీక్షించడం.', 'पूछने के बाद, माँ के सामने डॉक्टर की जाँच।'),
    ],
    unsafe: [
      L('Anyone touching here and offering gifts to keep quiet.', 'ఇక్కడ తాకి, మౌనంగా ఉండమని బహుమతులు ఇవ్వడం.', 'यहाँ छूकर चुप रहने के लिए तोहफ़े देना।'),
      L('Anyone asking you to show this area, in person or on a phone.', 'నేరుగా గానీ ఫోన్‌లో గానీ ఈ భాగాన్ని చూపించమని అడగడం.', 'सामने या फ़ोन पर यह भाग दिखाने को कहना।'),
    ],
  },
  legs_feet: {
    about: L(
      'Your legs help you move away. Moving away from someone who makes you uncomfortable is always allowed.',
      'నీ కాళ్లు దూరంగా వెళ్లడానికి సహాయపడతాయి. అసౌకర్యం కలిగించే వారి నుంచి దూరంగా వెళ్లడం ఎప్పుడూ సరైనదే.',
      'तुम्हारी टाँगें दूर जाने में मदद करती हैं। असहज करने वाले से दूर जाना हमेशा ठीक है।'
    ),
    safe: [
      L('A sports coach helps fix your posture, in front of the team.', 'జట్టు ముందే కోచ్ నీ భంగిమ సరిచేయడం.', 'टीम के सामने कोच का तुम्हारी मुद्रा ठीक करना।'),
      L('First aid for a sprained ankle at school.', 'బడిలో బెణికిన చీలమండకు ప్రథమ చికిత్స.', 'स्कूल में मुड़े टख़ने की प्राथमिक चिकित्सा।'),
    ],
    unsafe: [
      L('Someone rests a hand on your thigh and will not move it.', 'ఎవరైనా నీ తొడ మీద చేయి పెట్టి తీయకపోవడం.', 'कोई जाँघ पर हाथ रखे और न हटाए।'),
      L('Someone follows you after you walked away.', 'నువ్వు దూరంగా వెళ్లినా ఎవరైనా వెంబడించడం.', 'तुम्हारे दूर जाने पर भी कोई पीछा करे।'),
    ],
  },
  back: {
    about: L(
      'Your back is not private, but it is part of your body and your choice. A hug should feel safe, not trapped.',
      'వీపు ప్రైవేట్ కాదు, కానీ అది నీ శరీరం, నీ ఇష్టం. కౌగిలి సురక్షితంగా అనిపించాలి, బంధించినట్టు కాదు.',
      'पीठ निजी नहीं, पर यह तुम्हारा शरीर और तुम्हारी मर्ज़ी है। गले लगना सुरक्षित लगे, जकड़ा हुआ नहीं।'
    ),
    safe: [
      L('A side hug from a friend who asked first.', 'ముందుగా అడిగిన స్నేహితురాలి పక్క కౌగిలి.', 'पहले पूछने वाली सहेली का बगल से गले लगना।'),
      L('Someone helps you with a heavy bag.', 'బరువైన సంచి మోయడానికి ఎవరైనా సహాయం చేయడం.', 'कोई भारी बस्ता उठाने में मदद करे।'),
    ],
    unsafe: [
      L('Someone snaps the strap of your inner clothes as a "joke".', '"జోక్" పేరుతో ఎవరైనా లోదుస్తుల పట్టీ లాగడం.', '"मज़ाक" में कोई अंदरूनी कपड़ों की पट्टी खींचे।'),
      L('A massage you did not ask for, when you are alone with someone.', 'ఎవరితోనైనా ఒంటరిగా ఉన్నప్పుడు నువ్వు అడగని మసాజ్.', 'किसी के साथ अकेले होने पर बिना माँगी मालिश।'),
    ],
  },
  bottom: {
    about: L(
      'Your bottom is private. Being touched there on purpose, even "by mistake" again and again, is not okay.',
      'పిరుదులు ప్రైవేట్. అక్కడ కావాలని తాకడం, మళ్లీ మళ్లీ "పొరపాటున" తాకడం కూడా సరికాదు.',
      'नितंब निजी हैं। जानबूझकर वहाँ छूना, या बार-बार "ग़लती से" छूना भी ठीक नहीं।'
    ),
    safe: [
      L('An injection at a clinic, explained, with a parent present.', 'అమ్మానాన్న పక్కన ఉండగా, వివరించి క్లినిక్‌లో ఇంజెక్షన్.', 'माता-पिता के सामने, समझाकर क्लिनिक में इंजेक्शन।'),
      L('Changing for sports in a girls-only changing room.', 'ఆటల కోసం బాలికల గదిలో మాత్రమే బట్టలు మార్చుకోవడం.', 'खेल के लिए सिर्फ़ लड़कियों के कमरे में कपड़े बदलना।'),
    ],
    unsafe: [
      L('Someone touches you there while pretending to help you up.', 'లేపుతున్నట్టు నటిస్తూ ఎవరైనా అక్కడ తాకడం.', 'उठाने का बहाना करके कोई वहाँ छुए।'),
      L('Someone says you will get in trouble if you tell.', 'చెబితే నీకే ఇబ్బంది అని ఎవరైనా అనడం.', 'कोई कहे कि बताया तो तुम मुसीबत में पड़ोगी।'),
    ],
  },
};

/* ------------------------------ Classes 7-8 ------------------------------ */
const C7_8: Lessons = {
  head_face: {
    about: L(
      'Your face and image belong to you. Nobody should take or share photos of you without your permission.',
      'నీ ముఖం, నీ చిత్రం నీవి. నీ అనుమతి లేకుండా ఎవరూ నీ ఫోటోలు తీయకూడదు, పంచుకోకూడదు.',
      'तुम्हारा चेहरा और तस्वीर तुम्हारी है। तुम्हारी इजाज़त के बिना कोई तुम्हारी फ़ोटो न ले, न बाँटे।'
    ),
    safe: [
      L('A class photo the teacher takes for the school record.', 'బడి రికార్డు కోసం టీచర్ తీసే క్లాస్ ఫోటో.', 'स्कूल रिकॉर्ड के लिए टीचर की खींची क्लास फ़ोटो।'),
      L('A friend asks before posting a photo with you in it.', 'నువ్వున్న ఫోటో పోస్ట్ చేసే ముందు స్నేహితురాలు అడగడం.', 'तुम्हारी फ़ोटो डालने से पहले सहेली का पूछना।'),
    ],
    unsafe: [
      L('Someone touches your face or hair to tease you while others laugh.', 'ఇతరులు నవ్వుతుంటే ఆటపట్టించడానికి ఎవరైనా ముఖం లేదా జుట్టు తాకడం.', 'दूसरे हँसें और चिढ़ाने के लिए कोई चेहरा या बाल छुए।'),
      L('Someone edits or shares your photo to make fun of you.', 'నిన్ను ఎగతాళి చేయడానికి ఎవరైనా నీ ఫోటోను మార్చి పంచుకోవడం.', 'मज़ाक उड़ाने के लिए कोई तुम्हारी फ़ोटो बदलकर बाँटे।'),
    ],
  },
  arms_hands: {
    about: L(
      'A touch on the arm can be friendly, but grabbing, pulling or not letting go is not. Peer pressure does not change your right to say no.',
      'చేతి మీద స్పర్శ స్నేహపూర్వకంగా ఉండవచ్చు, కానీ పట్టుకోవడం, లాగడం, వదలకపోవడం కాదు. తోటివారి ఒత్తిడి నీ "వద్దు" అనే హక్కును మార్చదు.',
      'बाँह पर छूना दोस्ताना हो सकता है, पर पकड़ना, खींचना या न छोड़ना नहीं। साथियों का दबाव तुम्हारे मना करने के हक़ को नहीं बदलता।'
    ),
    safe: [
      L('Holding hands in a group game everyone agreed to.', 'అందరూ ఒప్పుకున్న గుంపు ఆటలో చేతులు పట్టుకోవడం.', 'सबकी सहमति वाले समूह खेल में हाथ पकड़ना।'),
      L('A teacher guides your hand in a science experiment.', 'సైన్స్ ప్రయోగంలో టీచర్ నీ చేతిని నడిపించడం.', 'विज्ञान प्रयोग में टीचर का हाथ पकड़कर सिखाना।'),
    ],
    unsafe: [
      L('Classmates dare someone to grab your hand or arm.', 'నీ చేయి పట్టుకోమని క్లాస్‌మేట్లు ఎవరికైనా సవాలు విసరడం.', 'सहपाठी किसी को तुम्हारा हाथ पकड़ने की चुनौती दें।'),
      L('An older student holds your arm to stop you leaving.', 'నువ్వు వెళ్లకుండా పెద్ద విద్యార్థి చేయి పట్టుకోవడం.', 'कोई बड़ा छात्र जाने से रोकने को बाँह पकड़े।'),
    ],
  },
  chest: {
    about: L(
      'Your chest is private. Staring, comments, touching or asking for photos of it are inappropriate behaviour.',
      'ఛాతీ ప్రైవేట్. దాన్ని తదేకంగా చూడటం, వ్యాఖ్యలు, తాకడం, ఫోటోలు అడగడం అనుచిత ప్రవర్తన.',
      'छाती निजी है। उसे घूरना, टिप्पणी करना, छूना या उसकी फ़ोटो माँगना अनुचित व्यवहार है।'
    ),
    safe: [
      L('Talking to a woman doctor or your mother about body changes.', 'శరీర మార్పుల గురించి మహిళా డాక్టర్‌తో లేదా అమ్మతో మాట్లాడటం.', 'शरीर के बदलावों पर महिला डॉक्टर या माँ से बात करना।'),
      L('A medical check that is explained, with a trusted woman present.', 'వివరించి, నమ్మకమైన మహిళ పక్కన ఉండగా జరిగే వైద్య పరీక్ష.', 'समझाकर, भरोसेमंद महिला के सामने होने वाली जाँच।'),
    ],
    unsafe: [
      L('Brushing against you on purpose in a crowded bus.', 'రద్దీ బస్సులో కావాలని నీకు తగలడం.', 'भीड़ भरी बस में जानबूझकर टकराना।'),
      L('Messages asking for a photo of your body.', 'నీ శరీరం ఫోటో అడిగే మెసేజ్‌లు.', 'तुम्हारे शरीर की फ़ोटो माँगने वाले मैसेज।'),
    ],
  },
  tummy: {
    about: L(
      'Your tummy is not private, but comments about your body, size or shape can hurt. Your body deserves respect.',
      'పొట్ట ప్రైవేట్ కాదు, కానీ నీ శరీరం, పరిమాణం, ఆకారం గురించి వ్యాఖ్యలు బాధ కలిగించవచ్చు. నీ శరీరానికి గౌరవం దక్కాలి.',
      'पेट निजी नहीं, पर शरीर, आकार या बनावट पर टिप्पणियाँ दुख दे सकती हैं। तुम्हारा शरीर सम्मान का हक़दार है।'
    ),
    safe: [
      L('A doctor checks a stomach pain and explains.', 'డాక్టర్ కడుపు నొప్పి వివరిస్తూ పరీక్షించడం.', 'डॉक्टर का समझाते हुए पेट दर्द की जाँच।'),
      L('Learning yoga breathing with a teacher.', 'టీచర్‌తో యోగా శ్వాస నేర్చుకోవడం.', 'टीचर से योग में साँस लेना सीखना।'),
    ],
    unsafe: [
      L('Poking your tummy and calling you names.', 'పొట్ట పొడిచి పేర్లు పెట్టి పిలవడం.', 'पेट में उँगली चुभाकर नाम रखना।'),
      L('Lifting your shirt or kurta as a prank.', 'ఆటపట్టించడానికి చొక్కా లేదా కుర్తా పైకెత్తడం.', 'शरारत में कमीज़ या कुर्ता ऊपर करना।'),
    ],
  },
  private_front: {
    about: L(
      'This area is private. Touching, showing, or sending pictures of private parts is never a game, a dare or a "test of trust".',
      'ఈ భాగం ప్రైవేట్. ప్రైవేట్ భాగాలను తాకడం, చూపించడం, వాటి చిత్రాలు పంపడం ఎప్పుడూ ఆట, సవాలు లేదా "నమ్మకానికి పరీక్ష" కాదు.',
      'यह भाग निजी है। निजी अंगों को छूना, दिखाना या उनकी तस्वीरें भेजना कभी खेल, चुनौती या "भरोसे की परीक्षा" नहीं है।'
    ),
    safe: [
      L('Using clean sanitary pads and asking a woman teacher for help when needed.', 'శుభ్రమైన శానిటరీ ప్యాడ్‌లు వాడటం, అవసరమైతే మహిళా టీచర్‌ను సహాయం అడగడం.', 'साफ़ सैनिटरी पैड इस्तेमाल करना और ज़रूरत पर महिला टीचर से मदद माँगना।'),
      L('A medical check that is explained, with consent and a trusted adult.', 'వివరించి, సమ్మతితో, నమ్మకమైన పెద్దవాళ్ల సమక్షంలో వైద్య పరీక్ష.', 'समझाकर, सहमति से और भरोसेमंद बड़े के सामने जाँच।'),
    ],
    unsafe: [
      L('A friend or "boyfriend" asking you to send private pictures.', 'స్నేహితుడు లేదా "బాయ్‌ఫ్రెండ్" ప్రైవేట్ చిత్రాలు పంపమని అడగడం.', 'कोई दोस्त या "बॉयफ़्रेंड" निजी तस्वीरें भेजने को कहे।'),
      L('Anyone touching you here, whoever they are.', 'ఎవరైనా సరే ఇక్కడ తాకడం.', 'कोई भी हो, यहाँ छूना।'),
    ],
  },
  legs_feet: {
    about: L(
      'Your legs take you to safe places: a busy shop, a teacher, a friend\'s group. Plan safe routes to school.',
      'నీ కాళ్లు నిన్ను సురక్షిత ప్రదేశాలకు తీసుకెళ్తాయి — రద్దీ దుకాణం, టీచర్, స్నేహితుల గుంపు. బడికి సురక్షిత దారులు ముందే ఆలోచించుకో.',
      'तुम्हारी टाँगें सुरक्षित जगह ले जाती हैं — भीड़ वाली दुकान, टीचर, सहेलियों का समूह। स्कूल के सुरक्षित रास्ते पहले से सोच लो।'
    ),
    safe: [
      L('Walking to school with friends on a busy road.', 'రద్దీ రోడ్డు మీద స్నేహితులతో బడికి నడవడం.', 'भीड़ वाली सड़क पर सहेलियों के साथ स्कूल जाना।'),
      L('A coach helps you stretch during practice, in front of others.', 'అందరి ముందే ప్రాక్టీస్‌లో కోచ్ సాగదీయడానికి సహాయం చేయడం.', 'सबके सामने अभ्यास में कोच का स्ट्रेच करवाना।'),
    ],
    unsafe: [
      L('Someone touches your legs under the desk.', 'బెంచీ కింద ఎవరైనా కాళ్లు తాకడం.', 'कोई बेंच के नीचे टाँगें छुए।'),
      L('Someone keeps following you on the way home.', 'ఇంటికి వెళ్లే దారిలో ఎవరైనా వెంబడిస్తూనే ఉండటం.', 'कोई घर लौटते समय पीछा करता रहे।'),
    ],
  },
  back: {
    about: L(
      'Your back is not private, but touching it to tease, scare or control you is not okay.',
      'వీపు ప్రైవేట్ కాదు, కానీ ఆటపట్టించడానికి, భయపెట్టడానికి, నియంత్రించడానికి తాకడం సరికాదు.',
      'पीठ निजी नहीं, पर चिढ़ाने, डराने या क़ाबू करने के लिए छूना ठीक नहीं।'
    ),
    safe: [
      L('A pat on the back from your coach after a match.', 'మ్యాచ్ తర్వాత కోచ్ వీపు తట్టడం.', 'मैच के बाद कोच का पीठ थपथपाना।'),
      L('A hug with a close friend when you both want it.', 'ఇద్దరికీ ఇష్టమైనప్పుడు ఆత్మీయ స్నేహితురాలితో కౌగిలి.', 'दोनों की मर्ज़ी हो तो पक्की सहेली से गले मिलना।'),
    ],
    unsafe: [
      L('Pulling the strap of your inner clothes in class.', 'క్లాసులో లోదుస్తుల పట్టీ లాగడం.', 'कक्षा में अंदरूनी कपड़ों की पट्टी खींचना।'),
      L('Writing on your back or sticking notes on it to mock you.', 'ఎగతాళి చేయడానికి వీపు మీద రాయడం లేదా చీటీలు అతికించడం.', 'मज़ाक उड़ाने को पीठ पर लिखना या पर्ची चिपकाना।'),
    ],
  },
  bottom: {
    about: L(
      'Your bottom is private. Touching it in crowds, on buses or in queues is harassment, and it is never your fault.',
      'పిరుదులు ప్రైవేట్. గుంపుల్లో, బస్సుల్లో, క్యూల్లో అక్కడ తాకడం వేధింపు — అది ఎప్పుడూ నీ తప్పు కాదు.',
      'नितंब निजी हैं। भीड़, बस या कतार में वहाँ छूना उत्पीड़न है — और यह कभी तुम्हारी ग़लती नहीं।'
    ),
    safe: [
      L('An injection at a clinic with consent and a trusted adult.', 'సమ్మతితో, నమ్మకమైన పెద్దవాళ్ల సమక్షంలో క్లినిక్‌లో ఇంజెక్షన్.', 'सहमति से, भरोसेमंद बड़े के सामने क्लिनिक में इंजेक्शन।'),
      L('Changing in a private space with the door closed.', 'తలుపు మూసి ప్రైవేట్ ప్రదేశంలో బట్టలు మార్చుకోవడం.', 'दरवाज़ा बंद करके निजी जगह कपड़े बदलना।'),
    ],
    unsafe: [
      L('Someone presses against you from behind in a queue.', 'క్యూలో ఎవరైనా వెనకనుంచి నీకు అదిమి నిలబడటం.', 'कतार में कोई पीछे से सटकर दबाए।'),
      L('Someone touches you there and says nobody will believe you.', 'ఎవరైనా అక్కడ తాకి, నిన్ను ఎవరూ నమ్మరు అనడం.', 'कोई वहाँ छुए और कहे कि कोई तुम पर यक़ीन नहीं करेगा।'),
    ],
  },
};

/* ------------------------------ Classes 9-10 ----------------------------- */
const C9_10: Lessons = {
  head_face: {
    about: L(
      'Consent is clear, free and can be taken back at any time. Silence or a forced "yes" is not consent.',
      'సమ్మతి స్పష్టంగా, స్వేచ్ఛగా ఉండాలి, ఎప్పుడైనా వెనక్కి తీసుకోవచ్చు. మౌనం లేదా బలవంతపు "సరే" సమ్మతి కాదు.',
      'सहमति साफ़ और आज़ाद होती है, और कभी भी वापस ली जा सकती है। चुप्पी या दबाव में कहा "हाँ" सहमति नहीं है।'
    ),
    safe: [
      L('Someone asks before hugging you and accepts a "no" calmly.', 'హత్తుకునే ముందు అడిగి, "వద్దు" అంటే ప్రశాంతంగా అంగీకరించడం.', 'गले लगाने से पहले पूछना और "ना" को शांति से मान लेना।'),
      L('A doctor explains an eye or ear check before starting.', 'కళ్లు లేదా చెవి పరీక్ష మొదలుపెట్టే ముందు డాక్టర్ వివరించడం.', 'आँख या कान की जाँच से पहले डॉक्टर का समझाना।'),
    ],
    unsafe: [
      L('Someone who keeps asking after you said no, until you give in.', 'నువ్వు వద్దన్నా, నువ్వు లొంగేదాకా అడుగుతూనే ఉండటం.', 'तुम्हारे मना करने के बाद भी तब तक पूछते रहना जब तक तुम हार न मान लो।'),
      L('Morphing or sharing your photo to shame or threaten you.', 'అవమానించడానికి లేదా బెదిరించడానికి నీ ఫోటోను మార్ఫ్ చేయడం లేదా పంచడం.', 'शर्मिंदा करने या धमकाने के लिए तुम्हारी फ़ोटो बदलना या बाँटना।'),
    ],
  },
  arms_hands: {
    about: L(
      'Respect goes both ways: you also ask before touching others, and you accept their "no".',
      'గౌరవం రెండు వైపులా: ఇతరులను తాకే ముందు నువ్వు కూడా అడగాలి, వారి "వద్దు"ను అంగీకరించాలి.',
      'सम्मान दोनों तरफ़ होता है: दूसरों को छूने से पहले तुम भी पूछो और उनकी "ना" मानो।'
    ),
    safe: [
      L('A handshake at a school event.', 'బడి కార్యక్రమంలో కరచాలనం.', 'स्कूल कार्यक्रम में हाथ मिलाना।'),
      L('A lab partner steadies your hand when you both agree.', 'ఇద్దరూ ఒప్పుకున్నప్పుడు ల్యాబ్ భాగస్వామి నీ చేతిని పట్టి నిలపడం.', 'दोनों सहमत हों तो लैब साथी का हाथ थामकर संभालना।'),
    ],
    unsafe: [
      L('Grabbing your hand or phone to read your messages.', 'నీ మెసేజ్‌లు చదవడానికి చేయి లేదా ఫోన్ లాక్కోవడం.', 'तुम्हारे मैसेज पढ़ने के लिए हाथ या फ़ोन छीनना।'),
      L('Holding your wrist to force you to stay and "talk".', '"మాట్లాడటానికి" ఉండమని బలవంతంగా మణికట్టు పట్టుకోవడం.', '"बात करने" के लिए ज़बरदस्ती कलाई पकड़कर रोकना।'),
    ],
  },
  chest: {
    about: L(
      'Your chest is private. Unwanted touching, staring, comments or requests for images are sexual harassment, and the law in India protects children against it.',
      'ఛాతీ ప్రైవేట్. ఇష్టం లేని స్పర్శ, తదేకంగా చూడటం, వ్యాఖ్యలు, చిత్రాలు అడగడం లైంగిక వేధింపు; భారతదేశంలో చట్టం పిల్లలను దీని నుంచి రక్షిస్తుంది.',
      'छाती निजी है। अनचाहा छूना, घूरना, टिप्पणी या तस्वीरें माँगना यौन उत्पीड़न है, और भारत में क़ानून बच्चों को इससे बचाता है।'
    ),
    safe: [
      L('A health check explained by a doctor, with consent and a woman present.', 'డాక్టర్ వివరించి, సమ్మతితో, మహిళ పక్కన ఉండగా ఆరోగ్య పరీక్ష.', 'डॉक्टर के समझाने पर, सहमति से और महिला की मौजूदगी में जाँच।'),
      L('Asking a school counsellor about body changes.', 'శరీర మార్పుల గురించి బడి కౌన్సెలర్‌ను అడగడం.', 'शरीर के बदलावों पर स्कूल काउंसलर से पूछना।'),
    ],
    unsafe: [
      L('Comments, songs or gestures about your body in the street or online.', 'వీధిలో లేదా ఆన్‌లైన్‌లో నీ శరీరం గురించి వ్యాఖ్యలు, పాటలు, సైగలు.', 'सड़क या ऑनलाइन तुम्हारे शरीर पर टिप्पणी, गाने या इशारे।'),
      L('Being asked for images "to prove you trust me".', '"నన్ను నమ్ముతున్నావని నిరూపించు" అంటూ చిత్రాలు అడగడం.', '"भरोसा साबित करो" कहकर तस्वीरें माँगना।'),
    ],
  },
  tummy: {
    about: L(
      'Your body is yours, whatever its shape or size. Body shaming is a form of harassment too.',
      'నీ శరీరం ఆకారం, పరిమాణం ఏదైనా అది నీది. శరీరాన్ని ఎగతాళి చేయడం కూడా ఒక రకమైన వేధింపే.',
      'तुम्हारा शरीर, चाहे जैसा भी हो, तुम्हारा है। शरीर का मज़ाक उड़ाना भी उत्पीड़न का एक रूप है।'
    ),
    safe: [
      L('A doctor examines a stomach problem and explains each step.', 'డాక్టర్ ప్రతి దశ వివరిస్తూ కడుపు సమస్యను పరీక్షించడం.', 'डॉक्टर का हर क़दम बताते हुए पेट की जाँच करना।'),
      L('A friend checks on you when you feel unwell.', 'నీకు బాగాలేనప్పుడు స్నేహితురాలు యోగక్షేమాలు అడగడం.', 'तबीयत ख़राब होने पर सहेली का हाल पूछना।'),
    ],
    unsafe: [
      L('Being touched while someone pretends to "check" you.', '"పరీక్షిస్తున్నట్టు" నటిస్తూ ఎవరైనా తాకడం.', '"जाँचने" का बहाना करके छूना।'),
      L('Being pressured with threats like "I will tell everyone".', '"అందరికీ చెబుతాను" వంటి బెదిరింపులతో ఒత్తిడి చేయడం.', '"सबको बता दूँगा" जैसी धमकियों से दबाव डालना।'),
    ],
  },
  private_front: {
    about: L(
      'This area is private. No relationship, gift, promise or threat makes touching it, showing it or sharing images of it okay. Grooming means someone slowly builds trust to break your boundaries.',
      'ఈ భాగం ప్రైవేట్. ఏ సంబంధం, బహుమతి, వాగ్దానం, బెదిరింపు అయినా ఇక్కడ తాకడాన్ని, చూపించడాన్ని, చిత్రాలు పంచుకోవడాన్ని సరైనదిగా చేయవు. గ్రూమింగ్ అంటే ఎవరైనా మెల్లగా నమ్మకం పెంచుకుని నీ హద్దులు దాటడం.',
      'यह भाग निजी है। कोई रिश्ता, तोहफ़ा, वादा या धमकी इसे छूना, दिखाना या इसकी तस्वीरें बाँटना ठीक नहीं बनाती। ग्रूमिंग का मतलब है कोई धीरे-धीरे भरोसा जीतकर तुम्हारी सीमाएँ तोड़े।'
    ),
    safe: [
      L('Menstrual hygiene and asking a trusted woman or doctor for help.', 'నెలసరి పరిశుభ్రత, నమ్మకమైన మహిళ లేదా డాక్టర్‌ను సహాయం అడగడం.', 'माहवारी स्वच्छता और भरोसेमंद महिला या डॉक्टर से मदद माँगना।'),
      L('A medical exam only with a reason, an explanation, consent and a chaperone.', 'కారణం, వివరణ, సమ్మతి, తోడుగా ఒకరు ఉన్నప్పుడే వైద్య పరీక్ష.', 'कारण, समझाना, सहमति और साथ में कोई हो, तभी डॉक्टरी जाँच।'),
    ],
    unsafe: [
      L('Someone online asks for private images, then threatens to share them.', 'ఆన్‌లైన్‌లో ఎవరైనా ప్రైవేట్ చిత్రాలు అడిగి, తర్వాత వాటిని పంచుతానని బెదిరించడం.', 'ऑनलाइन कोई निजी तस्वीरें माँगे और फिर बाँटने की धमकी दे।'),
      L('Anyone touching you here, including someone you know or love.', 'నీకు తెలిసినవారు, ప్రేమించేవారు సహా ఎవరైనా ఇక్కడ తాకడం.', 'कोई भी यहाँ छुए, चाहे जान-पहचान वाला या प्यार करने वाला हो।'),
    ],
  },
  legs_feet: {
    about: L(
      'Your safety plan: know safe places on your routes, travel with others when you can, and keep a trusted adult\'s number.',
      'నీ భద్రతా ప్రణాళిక: నీ దారుల్లో సురక్షిత ప్రదేశాలు తెలుసుకో, వీలైనప్పుడు ఇతరులతో ప్రయాణించు, నమ్మకమైన పెద్దవాళ్ల నంబర్ దగ్గర ఉంచుకో.',
      'तुम्हारी सुरक्षा योजना: रास्तों पर सुरक्षित जगहें जानो, जब हो सके साथ में चलो, और किसी भरोसेमंद बड़े का नंबर पास रखो।'
    ),
    safe: [
      L('A physiotherapist treats a sports injury with your guardian present.', 'నీ సంరక్షకుల సమక్షంలో ఫిజియోథెరపిస్ట్ ఆటల గాయానికి చికిత్స చేయడం.', 'अभिभावक के सामने फ़िज़ियोथेरेपिस्ट का खेल की चोट का इलाज।'),
      L('Walking home in a group after evening class.', 'సాయంత్రం క్లాసు తర్వాత గుంపుగా ఇంటికి నడవడం.', 'शाम की क्लास के बाद समूह में घर लौटना।'),
    ],
    unsafe: [
      L('Being followed or stalked, in person or online.', 'నేరుగా లేదా ఆన్‌లైన్‌లో వెంబడించడం.', 'सामने या ऑनलाइन पीछा किया जाना।'),
      L('Someone touches your thigh and laughs it off as a joke.', 'ఎవరైనా తొడ తాకి జోక్ అని నవ్వేయడం.', 'कोई जाँघ छुए और मज़ाक कहकर हँस दे।'),
    ],
  },
  back: {
    about: L(
      'Your back is not private, but being cornered, held or touched to control you is a warning sign.',
      'వీపు ప్రైవేట్ కాదు, కానీ నిన్ను మూలకు నెట్టడం, పట్టుకోవడం, నియంత్రించడానికి తాకడం ప్రమాద సంకేతం.',
      'पीठ निजी नहीं, पर तुम्हें कोने में घेरना, पकड़ना या क़ाबू करने के लिए छूना ख़तरे का संकेत है।'
    ),
    safe: [
      L('A team hug after a win that everyone joins freely.', 'గెలుపు తర్వాత అందరూ ఇష్టంగా పాల్గొనే జట్టు కౌగిలి.', 'जीत के बाद टीम का गले मिलना जिसमें सब अपनी मर्ज़ी से हों।'),
      L('A trainer corrects your posture after asking.', 'అడిగిన తర్వాత శిక్షకులు నీ భంగిమ సరిచేయడం.', 'पूछने के बाद ट्रेनर का मुद्रा ठीक करना।'),
    ],
    unsafe: [
      L('Being pushed into a room or corner.', 'గదిలోకి లేదా మూలకు నెట్టబడటం.', 'कमरे या कोने में धकेला जाना।'),
      L('Someone touches your back and says you "owe" them for their help.', 'సహాయం చేశాను కాబట్టి నువ్వు "రుణపడి ఉన్నావు" అంటూ వీపు తాకడం.', 'कोई पीठ छुए और कहे कि मदद के बदले तुम पर "उधार" है।'),
    ],
  },
  bottom: {
    about: L(
      'Your bottom is private. Groping in public places is a crime. Reporting it is right, and it is never your fault.',
      'పిరుదులు ప్రైవేట్. బహిరంగ ప్రదేశాల్లో అక్కడ తాకడం నేరం. ఫిర్యాదు చేయడం సరైనది, అది ఎప్పుడూ నీ తప్పు కాదు.',
      'नितंब निजी हैं। सार्वजनिक जगह पर वहाँ छूना अपराध है। शिकायत करना सही है, और यह कभी तुम्हारी ग़लती नहीं।'
    ),
    safe: [
      L('An injection with consent, explained, with a trusted adult.', 'సమ్మతితో, వివరించి, నమ్మకమైన పెద్దవాళ్లతో ఇంజెక్షన్.', 'सहमति से, समझाकर, भरोसेमंद बड़े के साथ इंजेक्शन।'),
      L('Choosing your own seat away from someone who makes you uneasy.', 'ఇబ్బంది కలిగించే వ్యక్తికి దూరంగా నీ సీటు నువ్వే ఎంచుకోవడం.', 'असहज करने वाले से दूर अपनी सीट ख़ुद चुनना।'),
    ],
    unsafe: [
      L('Groping in a bus, train or crowd.', 'బస్సు, రైలు లేదా గుంపులో తడమడం.', 'बस, ट्रेन या भीड़ में टटोलना।'),
      L('Someone touches you and later blames your clothes.', 'ఎవరైనా తాకి, తర్వాత నీ బట్టలను నిందించడం.', 'कोई छुए और बाद में तुम्हारे कपड़ों को दोष दे।'),
    ],
  },
};

export const REGION_LESSONS: Record<BandId, Lessons> = { c1_2: C1_2, c3_4: C3_4, c5_6: C5_6, c7_8: C7_8, c9_10: C9_10 };

export const regionLesson = (band: BandId, region: RegionId): RegionLesson => REGION_LESSONS[band][region];
