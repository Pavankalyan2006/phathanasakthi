// 7 Human Body Systems — Skeletal, Muscular, Nervous, Circulatory, Respiratory, Digestive, Urinary.

import { CONTENT_VERSION, type BodySystemId, type BodySystemInfo, type ContentMeta } from './types';

const META: ContentMeta = {
  source: 'Written for this app to follow NCERT Science (Classes 5–10) and SCERT Telangana Biology topics; not yet checked against the textbooks',
  reviewer: 'Not reviewed yet',
  reviewDate: '',
  version: CONTENT_VERSION,
  status: 'needs_review',
};

export const BODY_SYSTEMS: BodySystemInfo[] = [
  {
    id: 'skeletal',
    name: { English: 'Skeletal System', Telugu: 'అస్థిపంజర వ్యవస్థ', Hindi: 'कंकाल तंत्र' },
    layer: 'skeleton',
    animationMode: 'skeleton',
    purpose: {
      English: 'Gives the body shape and support, protects vital organs, and provides attachment points for muscles.',
      Telugu: 'శరీరానికి ఆకారం, ఆధారాన్ని ఇస్తుంది, ముఖ్య అవయవాలను రక్షిస్తుంది మరియు కండరాలకు ఆధారంగా నిలుస్తుంది.',
      Hindi: 'शरीर को आकार व सहारा देता है, प्रमुख अंगों की रक्षा करता है और मांसपेशियों को जोड़ता है।',
    },
    explanation: {
      c1_2: {
        English: 'All the bones inside your body form your skeleton. It helps you stand tall and keeps your heart and brain safe.',
        Telugu: 'మీ శరీరంలోని అన్ని ఎముకలు కలిసి అస్థిపంజరాన్ని ఏర్పరుస్తాయి. ఇది మిమ్మల్ని నిటారుగా ఉంచి గుండె, మెదడును కాపాడుతుంది.',
        Hindi: 'शरीर की सभी हड्डियाँ मिलकर कंकाल बनाती हैं। यह आपको सीधा रखता है और हृदय व मस्तिष्क की रक्षा करता है।',
      },
      c3_4: {
        English: 'Bones, joints, and cartilage work together so your body is both sturdy and able to bend when you walk or play.',
        Telugu: 'ఎముకలు, కీళ్ళు, మృదులాస్థి కలిసి శరీరానికి బలాన్ని మరియు వంపు గుణాన్ని ఇస్తాయి.',
        Hindi: 'हड्डियाँ, जोड़ और उपास्थि मिलकर शरीर को मजबूती और लचीलापन दोनों देते हैं।',
      },
      c5_6: {
        English: 'The 206 bones of the adult skeletal system protect organs (skull for brain, ribs for heart/lungs) and work with muscles across joints.',
        Telugu: '206 ఎముకలు అవయవాలను రక్షిస్తాయి (పుర్రె మెదడును, పక్కటెముకలు గుండెను) మరియు కీళ్ల వద్ద కండరాలతో కలిసి పనిచేస్తాయి.',
        Hindi: '206 हड्डियाँ अंगों की रक्षा करती हैं (खोपड़ी मस्तिष्क की, पसलियाँ हृदय व फेफड़ों की) और जोड़ों पर गति कराती हैं।',
      },
      c7_8: {
        English: 'Living bones store minerals like calcium and phosphorus and contain bone marrow that manufactures red and white blood cells.',
        Telugu: 'ఎముకలు కాల్షియం, ఫాస్పరస్ నిల్వ చేసి ఎముక మజ్జలో ఎర్ర, తెల్ల రక్త కణాలను తయారుచేస్తాయి.',
        Hindi: 'जीवित हड्डियाँ कैल्शियम व फॉस्फोरस संचित करती हैं और अस्थि मज्जा में रक्त कोशिकाएँ बनाती हैं।',
      },
      c9_10: {
        English: 'The axial and appendicular divisions coordinate structural biomechanics, mineral homeostasis, and hematopoiesis through dynamic osteoblast-osteoclast remodeling.',
        Telugu: 'అక్షీయ మరియు ఉపాంగ అస్థిపంజరాలు ఖనిజ సమతుల్యత, రక్త కణోత్పత్తి మరియు శరీర నిర్మాణ బలాన్ని నిర్వహిస్తాయి.',
        Hindi: 'अक्षीय व उपांगीय कंकाल खनिज समस्थापन, रक्त निर्माण और यांत्रिक सहारा प्रदान करते हैं।',
      },
    },
    mainOrgans: [
      { English: 'Skull', Telugu: 'పుర్రె', Hindi: 'खोपड़ी' },
      { English: 'Spine (Vertebral Column)', Telugu: 'వెన్నెముక', Hindi: 'रीढ़ की हड्डी' },
      { English: 'Rib Cage', Telugu: 'పక్కటెముకల బోను', Hindi: 'पसली पिंजर' },
      { English: 'Pelvis & Limb Bones', Telugu: 'కటి మరియు చేయి-కాలు ఎముకలు', Hindi: 'श्रोणि और हाथ-पैर की हड्डियाँ' },
    ],
    organIds: ['skull', 'spine', 'rib_cage', 'pelvis'],
    steps: [
      { English: '1. Bones link together at joints using strong ligaments.', Telugu: '1. ఎముకలు బలమైన లిగమెంట్లతో కీళ్ల వద్ద కలుస్తాయి.', Hindi: '1. हड्डियाँ स्नायुबंधन द्वारा जोड़ों पर जुड़ती हैं।' },
      { English: '2. Smooth cartilage cushions bone ends so they glide easily.', Telugu: '2. మృదులాస్థి ఎముకల చివరలకు మెత్తని రక్షణనిస్తుంది.', Hindi: '2. कोमल उपास्थि हड्डियों के सिरों को घर्षण से बचाती है।' },
      { English: '3. Muscles pull on bones via tendons to produce movement.', Telugu: '3. కండరాలు టెండన్ల ద్వారా ఎముకలను లాగి కదలికనిస్తాయి.', Hindi: '3. मांसपेशियाँ कंडराओं से हड्डियों को खींचकर गति कराती हैं।' },
      { English: '4. Bone marrow inside long bones steadily creates fresh blood cells.', Telugu: '4. ఎముక మజ్జ నిరంతరం కొత్త రక్త కణాలను తయారుచేస్తుంది.', Hindi: '4. अस्थि मज्जा निरंतर नई रक्त कोशिकाएँ बनाती है।' },
    ],
    interactions: [
      { English: 'Muscular System: Muscles attach to bones to move joints.', Telugu: 'కండర వ్యవస్థ: కండరాలు ఎముకలకు అతుక్కుని కీళ్లను కదిలిస్తాయి.', Hindi: 'मांसपेशीय तंत्र: मांसपेशियाँ हड्डियों को खींचकर गति कराती हैं।' },
      { English: 'Circulatory System: Bone marrow produces red and white blood cells.', Telugu: 'రక్తప్రసరణ వ్యవస్థ: ఎముక మజ్జ రక్త కణాలను ఉత్పత్తి చేస్తుంది.', Hindi: 'परिसंचरण तंत्र: अस्थि मज्जा रक्त कोशिकाएँ बनाती है।' },
      { English: 'Nervous System: Skull and spine shield the brain and spinal cord.', Telugu: 'నాడీ వ్యవస్థ: పుర్రె మరియు వెన్నెముక మెదడు, వెన్నుపామును రక్షిస్తాయి.', Hindi: 'तंत्रिका तंत्र: खोपड़ी व रीढ़ मस्तिष्क व मेरुरज्जु की रक्षा करते हैं।' },
    ],
    everydayExample: {
      English: 'Standing upright during morning assembly and bending your knee while climbing stairs.',
      Telugu: 'ఉదయం ప్రార్థనలో నిటారుగా నిలబడటం మరియు మెట్లు ఎక్కేటప్పుడు మోకాలు వంచడం.',
      Hindi: 'प्रार्थना सभा में सीधा खड़ा होना और सीढ़ियाँ चढ़ते समय घुटना मोड़ना।',
    },
    activityTitle: {
      English: 'Match each bone group to what it protects',
      Telugu: 'ప్రతి ఎముక భాగాన్ని అది రక్షించే అవయవంతో జతచేయండి',
      Hindi: 'प्रत्येक हड्डी को उसके द्वारा सुरक्षित अंग से मिलाएँ',
    },
    activitySteps: [
      { English: 'Skull → Protects the Brain', Telugu: 'పుర్రె → మెదడును రక్షిస్తుంది', Hindi: 'खोपड़ी → मस्तिष्क की रक्षा' },
      { English: 'Rib Cage → Protects Heart and Lungs', Telugu: 'పక్కటెముకలు → గుండె, ఊపిరితిత్తులను రక్షిస్తాయి', Hindi: 'पसली पिंजर → हृदय और फेफड़ों की रक्षा' },
      { English: 'Spine → Protects the Spinal Cord', Telugu: 'వెన్నెముక → వెన్నుపామును రక్షిస్తుంది', Hindi: 'रीढ़ → मेरुरज्जु की रक्षा' },
    ],
    meta: META,
  },

  {
    id: 'muscular',
    name: { English: 'Muscular System', Telugu: 'కండర వ్యవస్థ', Hindi: 'मांसपेशीय तंत्र' },
    layer: 'muscular',
    animationMode: 'muscle',
    purpose: {
      English: 'Creates all body movement—from running and smiling to pumping blood and digesting food.',
      Telugu: 'నడక, నవ్వు నుండి రక్తం పంప్ చేయడం, ఆహారం జీర్ణం చేయడం వరకు శరీరంలోని అన్ని కదలికలను నిర్వహిస్తుంది.',
      Hindi: 'दौड़ने व मुस्कुराने से लेकर रक्त पंप करने और भोजन आगे बढ़ाने तक सभी गतियाँ कराता है।',
    },
    explanation: {
      c1_2: {
        English: 'Muscles are soft, stretchy bands under your skin that pull your bones so you can run, smile, and blink.',
        Telugu: 'కండరాలు మీ చర్మం కింద ఉండే సాగే పొరలు; ఇవి ఎముకలను లాగి మీరు పరిగెత్తడానికి, నవ్వడానికి సహాయపడతాయి.',
        Hindi: 'मांसपेशियाँ त्वचा के नीचे लचीले हिस्से हैं जो आपको दौड़ने, मुस्कुराने और पलक झपकाने में मदद करती हैं।',
      },
      c3_4: {
        English: 'You have over 600 muscles! Some move when you choose (arms, legs), while others work automatically (heart, stomach).',
        Telugu: 'మీ శరీరంలో 600కు పైగా కండరాలు ఉన్నాయి! కొన్ని మీ ఇష్టంతో, మరికొన్ని (గుండె, కడుపు) స్వయంగా పనిచేస్తాయి.',
        Hindi: 'शरीर में 600 से अधिक मांसपेशियाँ हैं! कुछ इच्छा से (हाथ-पैर) और कुछ स्वतः (हृदय, पेट) चलती हैं।',
      },
      c5_6: {
        English: 'Three muscle types exist: skeletal muscles (voluntary movement), smooth muscles (organs like stomach), and cardiac muscle (heart).',
        Telugu: 'మూడు రకాల కండరాలు ఉన్నాయి: అస్థి కండరాలు (స్వచ్ఛంద), నునుపు కండరాలు (అవయవాలు), హృదయ కండరం (గుండె).',
        Hindi: 'तीन प्रकार की मांसपेशियाँ हैं: कंकाल (ऐच्छिक), चिकनी (आंतरिक अंग) और हृदय मांसपेशी।',
      },
      c7_8: {
        English: 'Skeletal muscles always pull in opposing pairs—one contracts and shortens while its partner relaxes and lengthens.',
        Telugu: 'అస్థి కండరాలు ఎల్లప్పుడూ వ్యతిరేక జతలుగా పనిచేస్తాయి—ఒకటి సంకోచిస్తే మరొకటి విశ్రాంతి తీసుకుంటుంది.',
        Hindi: 'कंकाल मांसपेशियाँ विपरीत जोड़ों में काम करती हैं—एक सिकुड़ती है तो दूसरी शिथिल होती है।',
      },
      c9_10: {
        English: 'Motor neurons trigger calcium-mediated sliding of actin and myosin filaments, consuming ATP and releasing heat that helps maintain body temperature.',
        Telugu: 'చాలక నాడులు యాక్టిన్, మయోసిన్ తంతువుల సంకోచాన్ని ప్రేరేపించి ATP శక్తితో కదలిక మరియు వేడిని ఉత్పత్తి చేస్తాయి.',
        Hindi: 'प्रेरक तंत्रिकाएँ एक्टिन-मायोसिन संकुचन प्रारंभ करती हैं, जिससे गति व शरीर का ताप उत्पन्न होता है।',
      },
    },
    mainOrgans: [
      { English: 'Skeletal Muscles (Arms, Legs, Core)', Telugu: 'అస్థి కండరాలు', Hindi: 'कंकाल मांसपेशियाँ' },
      { English: 'Smooth Muscles (Digestive & Vessels)', Telugu: 'నునుపు కండరాలు', Hindi: 'चिकनी मांसपेशियाँ' },
      { English: 'Cardiac Muscle (Heart)', Telugu: 'హృదయ కండరం', Hindi: 'हृदय मांसपेशी' },
      { English: 'Tendons', Telugu: 'టెండన్లు', Hindi: 'कंडराएँ (टेंडन)' },
    ],
    organIds: ['biceps_triceps', 'quadriceps_hamstrings', 'core_muscles'],
    steps: [
      { English: '1. The brain sends a quick nerve signal to a skeletal muscle.', Telugu: '1. మెదడు కండరానికి వేగంగా నాడీ సంకేతం పంపుతుంది.', Hindi: '1. मस्तिष्क मांसपेशी को तंत्रिका संकेत भेजता है।' },
      { English: '2. Muscle fibers contract (shorten and tighten).', Telugu: '2. కండర తంతువులు సంకోచించి చిన్నవవుతాయి.', Hindi: '2. मांसपेशी तंतु सिकुड़कर छोटे होते हैं।' },
      { English: '3. The tendon pulls the attached bone across a joint.', Telugu: '3. టెండన్ కీలు వద్ద ఉన్న ఎముకను లాగుతుంది.', Hindi: '3. कंडरा जुड़ी हुई हड्डी को जोड़ पर खींचती है।' },
      { English: '4. The partner muscle contracts later to return the bone smoothly.', Telugu: '4. జత కండరం సంకోచించి ఎముకను తిరిగి సాధారణ స్థితికి తెస్తుంది.', Hindi: '4. साथी मांसपेशी सिकुड़कर हड्डी को वापस लौटाती है।' },
    ],
    interactions: [
      { English: 'Skeletal System: Bones act as levers pulled by muscles.', Telugu: 'అస్థిపంజర వ్యవస్థ: కండరాలు లాగే లివర్లుగా ఎముకలు పనిచేస్తాయి.', Hindi: 'कंकाल तंत्र: हड्डियाँ मांसपेशियों के लिए उत्तोलक बनती हैं।' },
      { English: 'Nervous System: Motor nerves command every voluntary movement.', Telugu: 'నాడీ వ్యవస్థ: ప్రతి స్వచ్ఛంద కదలికను నాడులు నియంత్రిస్తాయి.', Hindi: 'तंत्रिका तंत्र: प्रेरक तंत्रिकाएँ हर गति को नियंत्रित करती हैं।' },
      { English: 'Circulatory & Respiratory: Deliver oxygen and glucose to fuel active muscles.', Telugu: 'రక్తప్రసరణ, శ్వాసకోశ: కండరాలకు ఆక్సిజన్ మరియు శక్తిని అందిస్తాయి.', Hindi: 'परिसंचरण व श्वसन: सक्रिय मांसपेशियों को ऑक्सीजन और ऊर्जा देते हैं।' },
    ],
    everydayExample: {
      English: 'Bending your elbow to lift a notebook or smiling at a classmate.',
      Telugu: 'నోట్‌బుక్ ఎత్తడానికి మోచేయి మడవడం లేదా స్నేహితుని చూసి నవ్వడం.',
      Hindi: 'कॉपी उठाने के लिए कोहनी मोड़ना या दोस्त को देखकर मुस्कुराना।',
    },
    activityTitle: {
      English: 'Put a muscle movement in the right order',
      Telugu: 'కండర కదలిక దశలను సరైన క్రమంలో అమర్చండి',
      Hindi: 'मांसपेशी गति के चरणों को सही क्रम में लगाएँ',
    },
    activitySteps: [
      { English: 'Brain sends signal', Telugu: 'మెదడు సంకేతం పంపుతుంది', Hindi: 'मस्तिष्क संकेत भेजता है' },
      { English: 'Muscle contracts and shortens', Telugu: 'కండరం సంకోచిస్తుంది', Hindi: 'मांसपेशी सिकुड़ती है' },
      { English: 'Tendon pulls the bone at the joint', Telugu: 'టెండన్ కీలు వద్ద ఎముకను లాగుతుంది', Hindi: 'कंडरा जोड़ पर हड्डी खींचती है' },
    ],
    meta: META,
  },

  {
    id: 'nervous',
    name: { English: 'Nervous System', Telugu: 'నాడీ వ్యవస్థ', Hindi: 'तंत्रिका तंत्र' },
    layer: 'nervous',
    animationMode: 'nervous',
    purpose: {
      English: 'Receives information from senses, thinks and remembers, and coordinates every organ and movement.',
      Telugu: 'ఇంద్రియాల నుండి సమాచారం అందుకుని, ఆలోచించి, శరీరంలోని అన్ని అవయవాలను సమన్వయం చేస్తుంది.',
      Hindi: 'इंद्रियों से जानकारी प्राप्त कर सोचने, याद रखने और सभी अंगों का समन्वय करने का काम करता है।',
    },
    explanation: {
      c1_2: {
        English: 'Your brain and nerves act like tiny messengers carrying signals all over your body in less than a second.',
        Telugu: 'మీ మెదడు మరియు నాడులు ఒక సెకనులోపే శరీరం అంతటా సందేశాలను మోసుకెళ్లే వార్తాహరుల్లా పనిచేస్తాయి.',
        Hindi: 'मस्तिष्क और तंत्रिकाएँ संदेशवाहक की तरह एक सेकंड से कम समय में पूरे शरीर में संदेश भेजती हैं।',
      },
      c3_4: {
        English: 'The brain, spinal cord, and nerves work together so you can pull your hand back fast from a hot cup or solve a math puzzle.',
        Telugu: 'మెదడు, వెన్నుపాము, నాడులు కలిసి వేడి వస్తువు తగిలినప్పుడు వెంటనే చెయ్యి వెనక్కి తీయడానికి మరియు ఆలోచించడానికి సహాయపడతాయి.',
        Hindi: 'मस्तिष्क, मेरुरज्जु और तंत्रिकाएँ मिलकर गर्म चीज़ से तुरंत हाथ हटाने और गणित हल करने में मदद करती हैं।',
      },
      c5_6: {
        English: 'Sensory nerves bring messages from eyes, ears, nose, tongue, and skin to the brain; motor nerves carry commands back to muscles.',
        Telugu: 'జ్ఞాన నాడులు ఇంద్రియాల నుండి మెదడుకు, చాలక నాడులు మెదడు నుండి కండరాలకు సందేశాలు చేరవేస్తాయి.',
        Hindi: 'संवेदी तंत्रिकाएँ इंद्रियों से मस्तिष्क तक और प्रेरक तंत्रिकाएँ मस्तिष्क से मांसपेशियों तक संदेश लाती हैं।',
      },
      c7_8: {
        English: 'The Central Nervous System (brain + spinal cord) integrates signals, while reflex arcs through the spinal cord protect us in milliseconds.',
        Telugu: 'కేంద్ర నాడీ వ్యవస్థ (మెదడు + వెన్నుపాము) సంకేతాలను విశ్లేషిస్తుంది; ప్రతీకార చర్యలు మనల్ని తక్షణమే కాపాడుతాయి.',
        Hindi: 'केंद्रीय तंत्रिका तंत्र (मस्तिष्क व मेरुरज्जु) संकेत संभालता है और प्रतिवर्ती क्रियाएँ हमें तुरंत सुरक्षित रखती हैं।',
      },
      c9_10: {
        English: 'Neurons propagate action potentials along myelinated axons and communicate chemically across synapses, coordinating somatic and autonomic control.',
        Telugu: 'న్యూరాన్లు ఆక్సాన్ల ద్వారా విద్యుత్ సంకేతాలను, సైనాప్స్ వద్ద రసాయన సంకేతాలను ప్రసారం చేసి శరీరాన్ని నియంత్రిస్తాయి.',
        Hindi: 'न्यूरॉन्स एक्सॉन से विद्युत आवेग और सिनैप्स पर रासायनिक संकेतों द्वारा ऐच्छिक व स्वायत्त नियंत्रण करते हैं।',
      },
    },
    mainOrgans: [
      { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
      { English: 'Spinal Cord', Telugu: 'వెన్నుపాము', Hindi: 'मेरुरज्जु' },
      { English: 'Sensory & Motor Nerves', Telugu: 'జ్ఞాన మరియు చాలక నాడులు', Hindi: 'संवेदी व प्रेरक तंत्रिकाएँ' },
      { English: 'Sense Organs', Telugu: 'ఇంద్రియ అవయవాలు', Hindi: 'इंद्रिय अंग' },
    ],
    organIds: ['brain'],
    steps: [
      { English: '1. A sense organ detects a signal (like seeing a moving ball).', Telugu: '1. ఇంద్రియ అవయవం సంకేతాన్ని (ఉదా. వస్తున్న బంతి) గుర్తిస్తుంది.', Hindi: '1. इंद्रिय अंग किसी संकेत (जैसे आती गेंद) को पहचानता है।' },
      { English: '2. Sensory nerves carry the impulse to the spinal cord and brain.', Telugu: '2. జ్ఞాన నాడులు సంకేతాన్ని వెన్నుపాము ద్వారా మెదడుకు చేరవేస్తాయి.', Hindi: '2. संवेदी तंत्रिकाएँ संदेश को मेरुरज्जु और मस्तिष्क तक भेजती हैं।' },
      { English: '3. The brain processes the message and selects an action.', Telugu: '3. మెదడు సందేశాన్ని అర్థం చేసుకుని చర్యను నిర్ణయిస్తుంది.', Hindi: '3. मस्तिष्क संदेश समझकर सही प्रतिक्रिया तय करता है।' },
      { English: '4. Motor nerves instruct hand and arm muscles to catch the ball.', Telugu: '4. చాలక నాడులు బంతిని పట్టుకోవడానికి చేతి కండరాలకు ఆదేశిస్తాయి.', Hindi: '4. प्रेरक तंत्रिकाएँ हाथ की मांसपेशियों को गेंद पकड़ने का आदेश देती हैं।' },
    ],
    interactions: [
      { English: 'All Systems: Controls heartbeat rhythm, breathing rate, digestion, and every voluntary action.', Telugu: 'అన్ని వ్యవస్థలు: గుండె లయ, శ్వాస, జీర్ణక్రియ మరియు స్వచ్ఛంద కదలికలను నియంత్రిస్తుంది.', Hindi: 'सभी तंत्र: धड़कन, साँस, पाचन और हर ऐच्छिक गति को नियंत्रित करता है।' },
      { English: 'Skeletal System: Protected inside the bony skull and vertebral column.', Telugu: 'అస్థిపంజరం: పుర్రె మరియు వెన్నెముక లోపల సురక్షితంగా ఉంటుంది.', Hindi: 'कंकाल तंत्र: खोपड़ी और रीढ़ की हड्डी के भीतर सुरक्षित।' },
    ],
    everydayExample: {
      English: 'Catching a thrown ball or pulling a finger away quickly from a hot pan.',
      Telugu: 'విసిరిన బంతిని పట్టుకోవడం లేదా వేడి పాత్ర తగిలినప్పుడు వెంటనే చెయ్యి వెనక్కి తీయడం.',
      Hindi: 'उछाली गई गेंद पकड़ना या गर्म बर्तन छूते ही तुरंत हाथ हटाना।',
    },
    activityTitle: {
      English: 'Trace a nerve signal from sense to action',
      Telugu: 'ఇంద్రియం నుండి చర్య వరకు నాడీ సంకేత మార్గాన్ని అమర్చండి',
      Hindi: 'इंद्रिय से क्रिया तक तंत्रिका संदेश का क्रम मिलाएँ',
    },
    activitySteps: [
      { English: 'Sense organ detects stimulus', Telugu: 'ఇంద్రియం ఉద్దీపనను గుర్తిస్తుంది', Hindi: 'इंद्रिय उद्दीपन पहचानती है' },
      { English: 'Sensory nerve sends message to brain', Telugu: 'జ్ఞాన నాడి మెదడుకు సందేశం పంపుతుంది', Hindi: 'संवेदी तंत्रिका मस्तिष्क को संदेश भेजती है' },
      { English: 'Motor nerve directs muscle to move', Telugu: 'చాలక నాడి కండరాన్ని కదిలిస్తుంది', Hindi: 'प्रेरक तंत्रिका मांसपेशी को चलाती है' },
    ],
    meta: META,
  },

  {
    id: 'circulatory',
    name: { English: 'Circulatory System', Telugu: 'రక్తప్రసరణ వ్యవస్థ', Hindi: 'परिसंचरण तंत्र' },
    layer: 'circulatory',
    animationMode: 'heartbeat',
    purpose: {
      English: 'Transports oxygen, nutrients, water, and immune cells to every part of the body and carries away waste.',
      Telugu: 'శరీరంలోని ప్రతి భాగానికి ఆక్సిజన్, పోషకాలు, రోగనిరోధక కణాలను చేరవేసి వ్యర్థాలను తొలగిస్తుంది.',
      Hindi: 'ऑक्सीजन, पोषक तत्व व प्रतिरक्षा कोशिकाएँ पूरे शरीर में पहुँचाता है और अपशिष्ट हटाता है।',
    },
    explanation: {
      c1_2: {
        English: 'Your heart pumps blood through tiny tubes all around your body so every finger and toe gets fresh food and air.',
        Telugu: 'మీ గుండె చిన్న నాళాల ద్వారా శరీరం అంతటా రక్తాన్ని పంపుతూ ప్రతి భాగానికి ఆహారం, గాలిని అందిస్తుంది.',
        Hindi: 'हृदय छोटी नलियों से पूरे शरीर में रक्त पहुँचाता है ताकि हर हिस्से को ऊर्जा और हवा मिले।',
      },
      c3_4: {
        English: 'The circulatory system has three main parts: the heart (pump), blood (delivery fluid), and blood vessels (delivery roads).',
        Telugu: 'రక్తప్రసరణ వ్యవస్థలో మూడు ముఖ్య భాగాలు: గుండె (పంపు), రక్తం (రవాణా ద్రవం), రక్తనాళాలు (మార్గాలు).',
        Hindi: 'परिसंचरण तंत्र के तीन भाग हैं: हृदय (पंप), रक्त (द्रव) और रक्त वाहिकाएँ (मार्ग)।',
      },
      c5_6: {
        English: 'Arteries carry oxygen-rich blood away from the heart, veins bring blood back to the heart, and tiny capillaries exchange gases with cells.',
        Telugu: 'ధమనులు గుండె నుండి శుద్ధ రక్తాన్ని బయటకు, సిరలు తిరిగి గుండెకు చేరవేస్తాయి; కేశనాళికలు కణాలకు ఆక్సిజన్ ఇస్తాయి.',
        Hindi: 'धमनियाँ ऑक्सीजन युक्त रक्त बाहर ले जाती हैं, शिराएँ वापस लाती हैं और केशिकाएँ कोशिकाओं से आदान-प्रदान करती हैं।',
      },
      c7_8: {
        English: 'Blood contains red blood cells (carry oxygen via hemoglobin), white blood cells (fight germs), platelets (help clot cuts), and liquid plasma.',
        Telugu: 'రక్తంలో ఎర్ర రక్త కణాలు (ఆక్సిజన్), తెల్ల రక్త కణాలు (క్రిములతో పోరాటం), ప్లేట్‌లెట్లు (రక్తం గడ్డకట్టడం), ప్లాస్మా ఉంటాయి.',
        Hindi: 'रक्त में लाल रक्त कण (ऑक्सीजन), श्वेत रक्त कण (रोगाणु से लड़ना), प्लेटलेट्स (थक्का) और प्लाज़्मा होते हैं।',
      },
      c9_10: {
        English: 'Closed double circulation maintains high systemic arterial pressure for efficient nutrient delivery, waste removal to kidneys/lungs, and thermoregulation.',
        Telugu: 'ద్వంద్వ రక్తప్రసరణ అధిక పీడనంతో పోషకాల సరఫరా, వ్యర్థాల తొలగింపు మరియు ఉష్ణ నియంత్రణను సమర్థవంతంగా నిర్వహిస్తుంది.',
        Hindi: 'बंद दोहरा परिसंचरण उच्च दाब से पोषक तत्व पहुँचाता है और अपशिष्ट को गुर्दों व फेफड़ों तक लाता है।',
      },
    },
    mainOrgans: [
      { English: 'Heart', Telugu: 'గుండె', Hindi: 'हृदय' },
      { English: 'Arteries', Telugu: 'ధమనులు', Hindi: 'धमनियाँ' },
      { English: 'Veins', Telugu: 'సిరలు', Hindi: 'शिराएँ' },
      { English: 'Capillaries & Blood', Telugu: 'కేశనాళికలు మరియు రక్తం', Hindi: 'केशिकाएँ और रक्त' },
    ],
    organIds: ['heart'],
    steps: [
      { English: '1. Heart pumps blood to the lungs to pick up fresh oxygen.', Telugu: '1. గుండె ఆక్సిజన్ కోసం రక్తాన్ని ఊపిరితిత్తులకు పంపుతుంది.', Hindi: '1. हृदय ऑक्सीजन लेने रक्त को फेफड़ों में भेजता है।' },
      { English: '2. Oxygen-rich blood returns to the left side of the heart.', Telugu: '2. ఆక్సిజన్ నిండిన రక్తం గుండె ఎడమ భాగానికి తిరిగి వస్తుంది.', Hindi: '2. ऑक्सीजन युक्त रक्त हृदय के बाएँ भाग में लौटता है।' },
      { English: '3. Arteries deliver oxygenated blood and nutrients to all cells.', Telugu: '3. ధమనులు అన్ని కణాలకు ఆక్సిజన్, పోషకాలను చేరవేస్తాయి.', Hindi: '3. धमनियाँ सभी कोशिकाओं को ऑक्सीजन और पोषक तत्व पहुँचाती हैं।' },
      { English: '4. Veins carry carbon dioxide-rich blood back to the heart to repeat the loop.', Telugu: '4. సిరలు కార్బన్ డైఆక్సైడ్ ఉన్న రక్తాన్ని తిరిగి గుండెకు తెస్తాయి.', Hindi: '4. शिराएँ कार्बन डाइऑक्साइड वाला रक्त वापस हृदय तक लाती हैं।' },
    ],
    interactions: [
      { English: 'Respiratory System: Lungs load oxygen into blood and remove CO₂.', Telugu: 'శ్వాసకోశ వ్యవస్థ: ఊపిరితిత్తులు రక్తంలోకి ఆక్సిజన్ చేర్చి CO₂ తొలగిస్తాయి.', Hindi: 'श्वसन तंत्र: फेफड़े रक्त में ऑक्सीजन भरते हैं और CO₂ निकालते हैं।' },
      { English: 'Digestive System: Small intestine passes absorbed nutrients into the bloodstream.', Telugu: 'జీర్ణ వ్యవస్థ: చిన్న ప్రేగు పోషకాలను రక్తంలోకి పంపుతుంది.', Hindi: 'पाचन तंत्र: छोटी आँत पोषक तत्वों को रक्त में मिलाती है।' },
      { English: 'Urinary System: Kidneys filter liquid waste from circulating blood.', Telugu: 'మూత్ర వ్యవస్థ: మూత్రపిండాలు రక్తంలోని వ్యర్థాలను వడపోస్తాయి.', Hindi: 'मूत्र तंत्र: गुर्दे प्रवाहित रक्त से अपशिष्ट छानते हैं।' },
    ],
    everydayExample: {
      English: 'Feeling a steady pulse at your wrist that speeds up when you run and slows down when you rest.',
      Telugu: 'మణికట్టు వద్ద నాడి స్పందనను గమనించడం—పరిగెత్తినప్పుడు వేగంగా, విశ్రాంతిలో నెమ్మదిగా ఉంటుంది.',
      Hindi: 'कलाई पर नाड़ी महसूस करना—दौड़ने पर तेज और आराम करने पर धीमी हो जाती है।',
    },
    activityTitle: {
      English: 'Order the loop of blood through heart and lungs',
      Telugu: 'గుండె మరియు ఊపిరితిత్తుల గుండా రక్త ప్రవాహ క్రమాన్ని అమర్చండి',
      Hindi: 'हृदय और फेफड़ों में रक्त प्रवाह का सही क्रम चुनें',
    },
    activitySteps: [
      { English: 'Right heart sends blood to lungs', Telugu: 'కుడి గుండె రక్తాన్ని ఊపిరితిత్తులకు పంపుతుంది', Hindi: 'दायाँ हृदय रक्त फेफड़ों को भेजता है' },
      { English: 'Lungs add oxygen to blood', Telugu: 'ఊపిరితిత్తులు రక్తంలో ఆక్సిజన్ కలుపుతాయి', Hindi: 'फेफड़े रक्त में ऑक्सीजन मिलाते हैं' },
      { English: 'Left heart pumps oxygen-rich blood to body', Telugu: 'ఎడమ గుండె శరీరం అంతటా శుద్ధ రక్తాన్ని పంపుతుంది', Hindi: 'बायाँ हृदय पूरे शरीर में शुद्ध रक्त पंप करता है' },
    ],
    meta: META,
  },

  {
    id: 'respiratory',
    name: { English: 'Respiratory System', Telugu: 'శ్వాసకోశ వ్యవస్థ', Hindi: 'श्वसन तंत्र' },
    layer: 'respiratory',
    animationMode: 'breathing',
    purpose: {
      English: 'Brings fresh oxygen into the body for energy and breathes out waste carbon dioxide.',
      Telugu: 'శక్తి కోసం శరీరంలోకి స్వచ్ఛమైన ఆక్సిజన్‌ను తెచ్చి, వ్యర్థ కార్బన్ డైఆక్సైడ్‌ను బయటకు పంపుతుంది.',
      Hindi: 'ऊर्जा के लिए ताज़ी ऑक्सीजन शरीर में लाता है और अपशिष्ट कार्बन डाइऑक्साइड बाहर निकालता है।',
    },
    explanation: {
      c1_2: {
        English: 'When you breathe in through your nose, fresh air fills your two lungs. When you breathe out, used air leaves.',
        Telugu: 'మీరు ముక్కు ద్వారా గాలి పీల్చినప్పుడు స్వచ్ఛమైన గాలి ఊపిరితిత్తులలో నిండుతుంది; వదిలినప్పుడు వాడిన గాలి బయటకు వెళ్తుంది.',
        Hindi: 'नाक से साँस लेने पर ताज़ी हवा फेफड़ों में भरती है और साँस छोड़ने पर पुरानी हवा बाहर निकलती है।',
      },
      c3_4: {
        English: 'Air follows a clean pathway: nose → windpipe → lungs. Breathing slowly and deeply helps you stay calm and focused.',
        Telugu: 'గాలి ముక్కు → శ్వాసనాళం → ఊపిరితిత్తుల మార్గంలో ప్రయాణిస్తుంది. నెమ్మదిగా లోతైన శ్వాస ప్రశాంతతనిస్తుంది.',
        Hindi: 'हवा नाक → श्वास नली → फेफड़ों तक जाती है। गहरी और धीमी साँस मन को शांत रखती है।',
      },
      c5_6: {
        English: 'The trachea branches into two bronchi and smaller bronchioles ending in tiny alveoli where oxygen passes into blood.',
        Telugu: 'శ్వాసనాళం రెండు శ్వాసనాళికలుగా చీలి చిన్న వాయు కోశాలకు (అల్వియోలి) చేరుతుంది; అక్కడ ఆక్సిజన్ రక్తంలో కలుస్తుంది.',
        Hindi: 'श्वास नली दो श्वसनियों और सूक्ष्म वायुकोषों (एल्वियोली) में बँटती है जहाँ ऑक्सीजन रक्त में मिलती है।',
      },
      c7_8: {
        English: 'Breathing (external ventilation) supplies oxygen needed for cellular respiration inside every cell to release energy from glucose.',
        Telugu: 'శ్వాసక్రియ ప్రతి కణంలోని కణ శ్వాసక్రియకు అవసరమైన ఆక్సిజన్‌ను అందించి గ్లూకోజ్ నుండి శక్తిని విడుదల చేస్తుంది.',
        Hindi: 'श्वसन कोशिकाओं को ऑक्सीजन देता है जिससे ग्लूकोज़ के विघटन से ऊर्जा मुक्त होती है।',
      },
      c9_10: {
        English: 'Diaphragmatic and intercostal mechanics drive pulmonary ventilation, while diffusion across respiratory membranes sustains aerobic ATP production.',
        Telugu: 'డయాఫ్రామ్ మరియు పక్కటెముకల కండరాలు శ్వాస యాంత్రికతను నడిపిస్తూ కణాలలో ఏరోబిక్ ATP ఉత్పత్తికి తోడ్పడతాయి.',
        Hindi: 'डायाफ्राम व पसली मांसपेशियाँ फेफड़ों में वायु संचार करती हैं जिससे कोशिकाओं में एरोबिक एटीपी निर्माण होता है।',
      },
    },
    mainOrgans: [
      { English: 'Nose & Nasal Cavity', Telugu: 'ముక్కు', Hindi: 'नाक और नासा गुहा' },
      { English: 'Trachea (Windpipe)', Telugu: 'శ్వాసనాళం', Hindi: 'श्वास नली (ट्रैकिया)' },
      { English: 'Lungs & Alveoli', Telugu: 'ఊపిరితిత్తులు మరియు వాయు కోశాలు', Hindi: 'फेफड़े और वायुकोष' },
      { English: 'Diaphragm', Telugu: 'డయాఫ్రామ్', Hindi: 'डायाफ्राम' },
    ],
    organIds: ['lungs'],
    steps: [
      { English: '1. Air enters through the nose, where tiny hairs filter dust.', Telugu: '1. గాలి ముక్కు ద్వారా ప్రవేశించి దుమ్ము వడపోయబడుతుంది.', Hindi: '1. हवा नाक से अंदर आती है जहाँ बाल धूल रोकते हैं।' },
      { English: '2. Air flows down the windpipe (trachea) into left and right bronchi.', Telugu: '2. గాలి శ్వాసనాళం ద్వారా ఎడమ, కుడి ఊపిరితిత్తులలోకి వెళ్తుంది.', Hindi: '2. हवा श्वास नली से बाएँ व दाएँ फेफड़े में जाती है।' },
      { English: '3. Alveoli transfer oxygen into blood and collect carbon dioxide.', Telugu: '3. అల్వియోలి రక్తానికి ఆక్సిజన్ ఇచ్చి కార్బన్ డైఆక్సైడ్ తీసుకుంటాయి.', Hindi: '3. वायुकोष रक्त को ऑक्सीजन देते हैं और CO₂ लेते हैं।' },
      { English: '4. The diaphragm relaxes upward to breathe carbon dioxide out.', Telugu: '4. డయాఫ్రామ్ పైకి లేచి కార్బన్ డైఆక్సైడ్‌ను బయటకు పంపుతుంది.', Hindi: '4. डायाफ्राम ऊपर उठकर कार्बन डाइऑक्साइड बाहर निकालता है।' },
    ],
    interactions: [
      { English: 'Circulatory System: Blood transports lung oxygen to every body cell.', Telugu: 'రక్తప్రసరణ: ఊపిరితిత్తుల ఆక్సిజన్‌ను రక్తం ప్రతి కణానికి చేరవేస్తుంది.', Hindi: 'परिसंचरण तंत्र: रक्त फेफड़ों की ऑक्सीजन हर कोशिका तक पहुँचाता है।' },
      { English: 'Muscular System: Diaphragm and rib muscles power every breath.', Telugu: 'కండర వ్యవస్థ: డయాఫ్రామ్, పక్కటెముక కండరాలు ప్రతి శ్వాసను నడిపిస్తాయి.', Hindi: 'मांसपेशीय तंत्र: डायाफ्राम और पसली मांसपेशियाँ साँस चलाती हैं।' },
    ],
    everydayExample: {
      English: 'Taking three calm deep breaths before a test or breathing faster after playing kho-kho.',
      Telugu: 'పరీక్షకు ముందు మూడుసార్లు లోతుగా శ్వాస తీసుకోవడం లేదా ఆట ఆడాక వేగంగా శ్వాస తీసుకోవడం.',
      Hindi: 'परीक्षा से पहले तीन गहरी साँसें लेना या खेल के बाद तेज साँस चलना।',
    },
    activityTitle: {
      English: 'Follow the path of fresh air into the lungs',
      Telugu: 'స్వచ్ఛమైన గాలి ఊపిరితిత్తులకు చేరే మార్గాన్ని అమర్చండి',
      Hindi: 'ताज़ी हवा के फेफड़ों तक जाने का सही क्रम चुनें',
    },
    activitySteps: [
      { English: 'Nose filters and warms air', Telugu: 'ముక్కు గాలిని శుభ్రపరుస్తుంది', Hindi: 'नाक हवा को छानती और गर्म करती है' },
      { English: 'Trachea carries air to bronchi', Telugu: 'శ్వాసనాళం గాలిని కిందికి పంపుతుంది', Hindi: 'श्वास नली हवा को नीचे ले जाती है' },
      { English: 'Alveoli pass oxygen into blood', Telugu: 'అల్వియోలి రక్తంలోకి ఆక్సిజన్ పంపుతాయి', Hindi: 'वायुकोष ऑक्सीजन रक्त में पहुँचाते हैं' },
    ],
    meta: META,
  },

  {
    id: 'digestive',
    name: { English: 'Digestive System', Telugu: 'జీర్ణ వ్యవస్థ', Hindi: 'पाचन तंत्र' },
    layer: 'digestive',
    animationMode: 'digestion',
    purpose: {
      English: 'Breaks food into tiny nutrients that blood carries for energy, growth, and repair.',
      Telugu: 'ఆహారాన్ని సూక్ష్మ పోషకాలుగా మార్చి శక్తి, పెరుగుదల మరియు మరమ్మతు కోసం రక్తానికి అందిస్తుంది.',
      Hindi: 'भोजन को सूक्ष्म पोषक तत्वों में तोड़ता है जो ऊर्जा, वृद्धि और मरम्मत के लिए रक्त में जाते हैं।',
    },
    explanation: {
      c1_2: {
        English: 'When you eat healthy food, your mouth, stomach, and intestines turn it into energy so you can grow and play.',
        Telugu: 'మీరు ఆరోగ్యకరమైన ఆహారం తిన్నప్పుడు నోరు, కడుపు, ప్రేగులు దానిని శక్తిగా మారుస్తాయి.',
        Hindi: 'स्वस्थ भोजन खाने पर मुँह, पेट और आँतें उसे खेलने व बढ़ने की ऊर्जा में बदलती हैं।',
      },
      c3_4: {
        English: 'Food travels a long journey: Mouth → Food Pipe → Stomach → Small Intestine → Large Intestine.',
        Telugu: 'ఆహారం నోరు → అన్నవాహిక → జీర్ణాశయం → చిన్న ప్రేగు → పెద్ద ప్రేగు మార్గంలో ప్రయాణిస్తుంది.',
        Hindi: 'भोजन मुँह → ग्रासनली → आमाशय → छोटी आँत → बड़ी आँत के मार्ग से गुजरता है।',
      },
      c5_6: {
        English: 'The liver and pancreas add helpful juices in the small intestine so nutrients pass through villi into the bloodstream.',
        Telugu: 'కాలేయం, క్లోమం తమ రసాలను చిన్న ప్రేగులోకి పంపి పోషకాలు విల్లై ద్వారా రక్తంలో చేరడానికి సహాయపడతాయి.',
        Hindi: 'यकृत और अग्न्याशय छोटी आँत में पाचक रस मिलाते हैं ताकि विलाई पोषक तत्व रक्त में पहुँचा सकें।',
      },
      c7_8: {
        English: 'Mechanical chewing and peristalsis pair with enzymes (amylase, pepsin, trypsin, lipase) to turn starch, protein, and fats into simple molecules.',
        Telugu: 'నమలడం మరియు ఎంజైమ్‌లు (అమైలేజ్, పెప్సిన్, లైపేజ్) పిండి, ప్రోటీన్, కొవ్వులను సాధారణ అణువులుగా మారుస్తాయి.',
        Hindi: 'चबाना और एंजाइम (एमाइलेज, पेप्सिन, लाइपेज) कार्बोहाइड्रेट, प्रोटीन व वसा को सरल अणुओं में बदलते हैं।',
      },
      c9_10: {
        English: 'Sequential enzymatic hydrolysis across the alimentary canal yields glucose, amino acids, and fatty acids for absorption, assimilation, and egestion of fiber residue.',
        Telugu: 'జీర్ణనాళం అంతటా జరిగే ఎంజైమ్ విశ్లేషణ గ్లూకోజ్, అమైనో ఆమ్లాలు, కొవ్వు ఆమ్లాలను ఉత్పత్తి చేసి కణాలకు అందిస్తుంది.',
        Hindi: 'आहार नाल में क्रमिक एंजाइमी पाचन से ग्लूकोज़, अमीनो अम्ल व वसीय अम्ल अवशोषण व स्वांगीकरण के लिए तैयार होते हैं।',
      },
    },
    mainOrgans: [
      { English: 'Mouth & Esophagus', Telugu: 'నోరు మరియు అన్నవాహిక', Hindi: 'मुँह और ग्रासनली' },
      { English: 'Stomach', Telugu: 'జీర్ణాశయం (కడుపు)', Hindi: 'आमाशय (पेट)' },
      { English: 'Liver & Pancreas', Telugu: 'కాలేయం మరియు క్లోమం', Hindi: 'यकृत और अग्न्याशय' },
      { English: 'Small & Large Intestines', Telugu: 'చిన్న మరియు పెద్ద ప్రేగులు', Hindi: 'छोटी और बड़ी आँत' },
    ],
    organIds: ['stomach', 'liver', 'pancreas', 'small_intestine', 'large_intestine'],
    steps: [
      { English: '1. Mouth: Teeth chew food and saliva softens starch.', Telugu: '1. నోరు: దంతాలు నమిలి, లాలాజలం ఆహారాన్ని మెత్తగా చేస్తుంది.', Hindi: '1. मुँह: दाँत भोजन चबाते हैं और लार मिलाते हैं।' },
      { English: '2. Esophagus & Stomach: Food slides down and churns with gastric juice.', Telugu: '2. అన్నవాహిక & కడుపు: ఆహారం కిందికి వెళ్లి జఠర రసాలతో కలుస్తుంది.', Hindi: '2. ग्रासनली व आमाशय: भोजन मथकर जठर रस से मिलता है।' },
      { English: '3. Small Intestine: Liver bile and pancreatic enzymes finish digestion; villi absorb nutrients.', Telugu: '3. చిన్న ప్రేగు: పైత్యరసం, క్లోమ రసాలతో జీర్ణమై పోషకాలు శోషించబడతాయి.', Hindi: '3. छोटी आँत: पित्त व अग्न्याशयी रस पाचन पूरा करते हैं और विलाई पोषक तत्व सोखते हैं।' },
      { English: '4. Large Intestine: Absorbs water and moves solid waste out.', Telugu: '4. పెద్ద ప్రేగు: నీటిని శోషించి వ్యర్థాలను బయటకు పంపుతుంది.', Hindi: '4. बड़ी आँत: पानी सोखकर अपशिष्ट बाहर निकालती है।' },
    ],
    interactions: [
      { English: 'Circulatory System: Carries absorbed nutrients from small intestine to all organs.', Telugu: 'రక్తప్రసరణ: చిన్న ప్రేగు నుండి పోషకాలను అన్ని అవయవాలకు చేరవేస్తుంది.', Hindi: 'परिसंचरण तंत्र: छोटी आँत से पोषक तत्व पूरे शरीर में पहुँचाता है।' },
      { English: 'Muscular System: Smooth muscles push food forward by gentle wave-like peristalsis.', Telugu: 'కండర వ్యవస్థ: నునుపు కండరాలు ఆహారాన్ని ముందుకు నెడతాయి.', Hindi: 'मांसपेशीय तंत्र: चिकनी मांसपेशियाँ भोजन को आगे बढ़ाती हैं।' },
    ],
    everydayExample: {
      English: 'Eating idli, dal, and fruit for breakfast so your body has steady energy for school.',
      Telugu: 'బడిలో చురుకుగా ఉండటానికి అల్పాహారంలో ఇడ్లీ, పప్పు, పండ్లు తినడం.',
      Hindi: 'स्कूल के लिए ऊर्जा पाने हेतु नाश्ते में इडली, दाल और फल खाना।',
    },
    activityTitle: {
      English: 'Place the food journey in the right sequence',
      Telugu: 'ఆహార ప్రయాణ దశలను సరైన క్రమంలో అమర్చండి',
      Hindi: 'भोजन की यात्रा के चरणों को सही क्रम में रखें',
    },
    activitySteps: [
      { English: 'Mouth chews food with saliva', Telugu: 'నోటిలో ఆహారం నమలబడుతుంది', Hindi: 'मुँह में भोजन चबाया जाता है' },
      { English: 'Stomach churns food with juices', Telugu: 'కడుపులో జీర్ణ రసాలతో కలుస్తుంది', Hindi: 'आमाशय में पाचक रसों से मिलता है' },
      { English: 'Small intestine absorbs nutrients', Telugu: 'చిన్న ప్రేగు పోషకాలను శోషిస్తుంది', Hindi: 'छोटी आँत पोषक तत्व सोखती है' },
    ],
    meta: META,
  },

  {
    id: 'urinary',
    name: { English: 'Urinary System', Telugu: 'మూత్ర (విసర్జన) వ్యవస్థ', Hindi: 'मूत्र (उत्सर्जन) तंत्र' },
    layer: 'urinary',
    animationMode: 'heartbeat',
    purpose: {
      English: 'Filters liquid waste from blood, maintains body water balance, and removes urine safely.',
      Telugu: 'రక్తంలోని ద్రవ వ్యర్థాలను వడపోసి, శరీర నీటి సమతుల్యతను కాపాడి మూత్రాన్ని సురక్షితంగా బయటకు పంపుతుంది.',
      Hindi: 'रक्त से द्रव अपशिष्ट छानता है, जल संतुलन रखता है और मूत्र को सुरक्षित बाहर निकालता है।',
    },
    explanation: {
      c1_2: {
        English: 'Your two kidneys clean your blood and send extra water to your bladder so your body stays fresh inside.',
        Telugu: 'మీ రెండు మూత్రపిండాలు రక్తాన్ని శుభ్రం చేసి అదనపు నీటిని మూత్రాశయానికి పంపుతాయి.',
        Hindi: 'आपके दोनों गुर्दे रक्त साफ करते हैं और अतिरिक्त पानी मूत्राशय में भेजते हैं।',
      },
      c3_4: {
        English: 'The urinary system includes two kidneys, two thin tubes (ureters), the urinary bladder, and the urethra.',
        Telugu: 'మూత్ర వ్యవస్థలో రెండు మూత్రపిండాలు, రెండు మూత్రనాళాలు, మూత్రాశయం మరియు యూరెత్రా ఉంటాయి.',
        Hindi: 'मूत्र तंत्र में दो गुर्दे, दो मूत्रवाहिनियाँ, मूत्राशय और मूत्रमार्ग शामिल हैं।',
      },
      c5_6: {
        English: 'Kidneys filter waste like urea out of the bloodstream while returning clean water and minerals your body still needs.',
        Telugu: 'మూత్రపిండాలు యూరియా వంటి వ్యర్థాలను తొలగించి శరీరానికి అవసరమైన నీరు, ఖనిజాలను తిరిగి రక్తంలోకి పంపుతాయి.',
        Hindi: 'गुर्दे यूरिया जैसे अपशिष्ट निकालकर आवश्यक पानी व खनिज रक्त में वापस लौटाते हैं।',
      },
      c7_8: {
        English: 'Millions of nephrons inside the kidneys continuously clean blood and adjust urine concentration according to how much water you drink.',
        Telugu: 'మూత్రపిండాలలోని లక్షలాది నెఫ్రాన్లు మీరు తాగే నీటికి అనుగుణంగా శరీర ద్రవాలను సమతుల్యం చేస్తాయి.',
        Hindi: 'गुर्दों के लाखों नेफ्रॉन आपके पानी पीने के अनुसार जल संतुलन और रक्त शुद्धिकरण करते हैं।',
      },
      c9_10: {
        English: 'Renal nephrons execute glomerular filtration, selective tubular reabsorption, and secretion to excrete nitrogenous wastes while preserving osmotic and electrolyte homeostasis.',
        Telugu: 'నెఫ్రాన్లు నత్రజని వ్యర్థాలను విసర్జిస్తూ శరీర ఆస్మాటిక్ మరియు ఎలక్ట్రోలైట్ సమతుల్యతను నిర్వహిస్తాయి.',
        Hindi: 'नेफ्रॉन नाइट्रोजनी अपशिष्ट का उत्सर्जन करते हुए परासरणी व इलेक्ट्रोलाइट समस्थापन बनाए रखते हैं।',
      },
    },
    mainOrgans: [
      { English: 'Two Kidneys', Telugu: 'రెండు మూత్రపిండాలు', Hindi: 'दो गुर्दे (वृक्क)' },
      { English: 'Two Ureters', Telugu: 'రెండు మూత్రనాళాలు', Hindi: 'दो मूत्रवाहिनियाँ' },
      { English: 'Urinary Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
      { English: 'Urethra', Telugu: 'మూత్రమార్గం', Hindi: 'मूत्रमार्ग' },
    ],
    organIds: ['kidneys', 'bladder'],
    steps: [
      { English: '1. Blood carries dissolved wastes into both kidneys.', Telugu: '1. రక్తం వ్యర్థాలను రెండు మూత్రపిండాలకు తీసుకువస్తుంది.', Hindi: '1. रक्त घुले अपशिष्ट को दोनों गुर्दों में लाता है।' },
      { English: '2. Nephrons filter out wastes and balance water levels.', Telugu: '2. నెఫ్రాన్లు వ్యర్థాలను వడపోసి నీటిని సమతుల్యం చేస్తాయి.', Hindi: '2. नेफ्रॉन अपशिष्ट छानते हैं और जल संतुलित करते हैं।' },
      { English: '3. Urine travels down two narrow ureters to the bladder.', Telugu: '3. మూత్రం రెండు నాళాల ద్వారా మూత్రాశయానికి చేరుతుంది.', Hindi: '3. मूत्र दोनों मूत्रवाहिनियों से मूत्राशय तक जाता है।' },
      { English: '4. The bladder stores urine safely until restroom time.', Telugu: '4. టాయిలెట్ సమయం వచ్చేవరకు మూత్రాశయం మూత్రాన్ని నిల్వ చేస్తుంది.', Hindi: '4. शौचालय जाने तक मूत्राशय मूत्र को सुरक्षित रखता है।' },
    ],
    interactions: [
      { English: 'Circulatory System: Brings blood constantly to the kidneys for filtration.', Telugu: 'రక్తప్రసరణ: వడపోత కోసం రక్తాన్ని నిరంతరం మూత్రపిండాలకు చేరవేస్తుంది.', Hindi: 'परिसंचरण तंत्र: छानने हेतु लगातार रक्त गुर्दों तक लाता है।' },
      { English: 'Nervous System: Signals when the bladder is full.', Telugu: 'నాడీ వ్యవస్థ: మూత్రాశయం నిండినప్పుడు సంకేతం ఇస్తుంది.', Hindi: 'तंत्रिका तंत्र: मूत्राशय भरने पर संकेत देता है।' },
    ],
    everydayExample: {
      English: 'Drinking clean water throughout the day so your kidneys can keep your body hydrated and healthy.',
      Telugu: 'మూత్రపిండాలు ఆరోగ్యంగా పనిచేయడానికి రోజంతా శుభ్రమైన నీరు తాగడం.',
      Hindi: 'गुर्दों को स्वस्थ रखने और शरीर में पानी की कमी रोकने के लिए दिन भर साफ पानी पीना।',
    },
    activityTitle: {
      English: 'Order how the urinary system cleans blood',
      Telugu: 'మూత్ర వ్యవస్థ రక్తాన్ని శుద్ధి చేసే క్రమాన్ని అమర్చండి',
      Hindi: 'मूत्र तंत्र द्वारा रक्त छानने के चरणों को क्रम में रखें',
    },
    activitySteps: [
      { English: 'Kidneys filter waste from blood', Telugu: 'మూత్రపిండాలు రక్తాన్ని వడపోస్తాయి', Hindi: 'गुर्दे रक्त से अपशिष्ट छानते हैं' },
      { English: 'Ureters carry urine to bladder', Telugu: 'మూత్రనాళాలు మూత్రాన్ని మూత్రాశయానికి తెస్తాయి', Hindi: 'मूत्रवाहिनियाँ मूत्र को मूत्राशय में लाती हैं' },
      { English: 'Bladder stores urine until release', Telugu: 'మూత్రాశయం తగిన సమయం వరకు నిల్వ చేస్తుంది', Hindi: 'मूत्राशय समय होने तक मूत्र संग्रहित रखता है' },
    ],
    meta: META,
  },
];

export function getBodySystem(id: BodySystemId): BodySystemInfo | undefined {
  return BODY_SYSTEMS.find((s) => s.id === id);
}
