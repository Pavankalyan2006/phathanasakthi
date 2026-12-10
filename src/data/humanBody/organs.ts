// 10 Major Internal Organs — Anatomically accurate, age-appropriate, EN/TE/HI, Classes 1–10.

import { CONTENT_VERSION, type ContentMeta, type InternalOrgan } from './types';

const META: ContentMeta = {
  source: 'Written for this app to follow NCERT Science (Classes 3–10) and SCERT Telangana Biology topics; not yet checked against the textbooks',
  reviewer: 'Not reviewed yet',
  reviewDate: '',
  version: CONTENT_VERSION,
  status: 'needs_review',
};

export const INTERNAL_ORGANS: InternalOrgan[] = [
  {
    id: 'brain',
    meshId: 'org_brain',
    name: { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
    pronunciation: 'brayn',
    location: {
      English: 'Inside the upper head, protected by the hard skull bones.',
      Telugu: 'తల పైభాగంలో, గట్టి పుర్రె ఎముకల లోపల సురక్షితంగా ఉంటుంది.',
      Hindi: 'सिर के ऊपरी भाग में, कठोर खोपड़ी की हड्डियों के भीतर सुरक्षित।',
    },
    mainFunction: {
      English: 'Controls thinking, learning, memory, senses, emotions, and body movement.',
      Telugu: 'ఆలోచన, అభ్యాసం, జ్ఞాపకశక్తి, ఇంద్రియాలు, భావాలు మరియు కదలికలను నియంత్రిస్తుంది.',
      Hindi: 'सोचने, सीखने, स्मृति, इंद्रियों, भावनाओं और शरीर की सभी गतियों को नियंत्रित करता है।',
    },
    howItWorks: {
      c1_2: {
        English: 'Your brain is the helper inside your head. It helps you think, remember names, feel happy, and move your hands and feet.',
        Telugu: 'మెదడు మీ తల లోపల ఉండే ప్రధాన నియంత్రకం. ఇది ఆలోచించడానికి, గుర్తుంచుకోవడానికి, చేతులు కాళ్లు కదిలించడానికి సహాయపడుతుంది.',
        Hindi: 'मस्तिष्क आपके सिर के अंदर का मुख्य केंद्र है। यह सोचने, याद रखने और हाथ-पैर हिलाने में मदद करता है।',
      },
      c3_4: {
        English: 'The brain receives messages from your eyes, ears, nose, tongue, and skin, and sends quick instructions to your muscles.',
        Telugu: 'కళ్ళు, చెవులు, ముక్కు, నాలుక, చర్మం నుండి సందేశాలు అందుకుని కండరాలకు తక్షణ ఆదేశాలు పంపుతుంది.',
        Hindi: 'मस्तिष्क आँख, कान, नाक, जीभ और त्वचा से संदेश प्राप्त कर मांसपेशियों को तुरंत निर्देश भेजता है।',
      },
      c5_6: {
        English: 'The brain has three major parts: cerebrum (thinking and memory), cerebellum (balance and coordination), and brainstem (breathing and heartbeat).',
        Telugu: 'మెదడులో మూడు ప్రధాన భాగాలు ఉన్నాయి: సెరిబ్రమ్ (ఆలోచన), సెరిబెల్లమ్ (సమతుల్యత), బ్రెయిన్‌స్టెమ్ (శ్వాస, గుండె).',
        Hindi: 'मस्तिष्क के तीन मुख्य भाग हैं: सेरीब्रम (सोच व स्मृति), सेरीबेलम (संतुलन) और ब्रेनस्टेम (साँस व धड़कन)।',
      },
      c7_8: {
        English: 'Billions of nerve cells called neurons communicate through electrical and chemical impulses, linking the brain with the spinal cord.',
        Telugu: 'కోట్లాది న్యూరాన్లు విద్యుత్, రసాయన సంకేతాల ద్వారా సమాచారాన్ని పంచుకుంటూ వెన్నుపాముతో కలిసి పనిచేస్తాయి.',
        Hindi: 'अरबों तंत्रिका कोशिकाएँ (न्यूरॉन्स) विद्युत व रासायनिक संकेतों से मेरुरज्जु के साथ मिलकर काम करती हैं।',
      },
      c9_10: {
        English: 'Forebrain, midbrain, and hindbrain regions integrate sensory processing, voluntary motor control, autonomic homeostasis, and synaptic plasticity underlying learning.',
        Telugu: 'ముందు, మధ్య, వెనుక మెదడు భాగాలు ఇంద్రియ సమన్వయం, స్వచ్ఛంద కదలికలు మరియు అభ్యాసానికి కారణమయ్యే సైనాప్టిక్ మార్పులను నిర్వహిస్తాయి.',
        Hindi: 'अग्र, मध्य और पश्च मस्तिष्क संवेदी विश्लेषण, ऐच्छिक गति, स्वायत्त समस्थापन और सीखने की सिनैप्टिक प्रक्रिया का संचालन करते हैं।',
      },
    },
    relatedSystems: ['nervous'],
    layer: 'nervous',
    animationMode: 'nervous',
    animationSteps: [
      {
        English: '1. A sense organ detects a sight, sound, or touch.',
        Telugu: '1. ఇంద్రియ అవయవం దృశ్యం, శబ్దం లేదా స్పర్శను గుర్తిస్తుంది.',
        Hindi: '1. इंद्रिय अंग किसी दृश्य, ध्वनि या स्पर्श को पहचानता है।',
      },
      {
        English: '2. Sensory nerves carry the fast electrical signal to the brain.',
        Telugu: '2. జ్ఞాన నాడులు వేగంగా సంకేతాన్ని మెదడుకు చేరవేస్తాయి.',
        Hindi: '2. संवेदी तंत्रिकाएँ तेज संकेत मस्तिष्क तक पहुँचाती हैं।',
      },
      {
        English: '3. The brain processes the message and decides the response.',
        Telugu: '3. మెదడు సందేశాన్ని విశ్లేషించి స్పందనను నిర్ణయిస్తుంది.',
        Hindi: '3. मस्तिष्क संदेश को समझकर प्रतिक्रिया तय करता है।',
      },
      {
        English: '4. Motor nerves send instructions down the spinal cord to muscles.',
        Telugu: '4. చాలక నాడులు వెన్నుపాము ద్వారా కండరాలకు ఆదేశాలు పంపుతాయి.',
        Hindi: '4. प्रेरक तंत्रिकाएँ मेरुरज्जु से मांसपेशियों को निर्देश भेजती हैं।',
      },
    ],
    facts: [
      {
        English: 'Even while you sleep, your brain stays active organizing memories and controlling breathing.',
        Telugu: 'మీరు నిద్రపోతున్నప్పుడు కూడా మెదడు జ్ఞాపకాలను అమరుస్తూ, శ్వాసను నియంత్రిస్తుంది.',
        Hindi: 'सोते समय भी मस्तिष्क स्मृतियों को व्यवस्थित करता है और साँस नियंत्रित रखता है।',
      },
      {
        English: 'Drinking water and sleeping 9–11 hours helps a student’s brain stay sharp.',
        Telugu: 'తగినంత నీరు తాగడం మరియు మంచి నిద్ర మెదడు చురుకుగా ఉండటానికి తోడ్పడతాయి.',
        Hindi: 'पर्याप्त पानी और अच्छी नींद विद्यार्थी के मस्तिष्क को सक्रिय रखती है।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like a school principal’s office receiving updates and coordinating every classroom smoothly.',
      Telugu: 'సులభమైన పోలిక: పాఠశాల మొత్తాన్ని సమన్వయం చేసే ప్రధాన కార్యాలయంలా పనిచేస్తుంది.',
      Hindi: 'सरल तुलना: विद्यालय के मुख्य कार्यालय की तरह जो सभी विभागों में तालमेल रखता है।',
    },
    checkQuestion: {
      prompt: {
        English: 'Which part of the brain mainly controls balance when you walk or ride a bicycle?',
        Telugu: 'నడిచేటప్పుడు లేదా సైకిల్ తొక్కేటప్పుడు సమతుల్యతను నియంత్రించే మెదడు భాగం ఏది?',
        Hindi: 'चलते या साइकिल चलाते समय संतुलन को मस्तिष्क का कौन-सा भाग नियंत्रित करता है?',
      },
      options: [
        { English: 'Cerebellum', Telugu: 'సెరిబెల్లమ్', Hindi: 'सेरीबेलम' },
        { English: 'Stomach', Telugu: 'కడుపు', Hindi: 'पेट' },
        { English: 'Rib cage', Telugu: 'పక్కటెముకల బోను', Hindi: 'पसली पिंजर' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The cerebellum at the lower back of the brain coordinates balance and smooth muscle movements.',
        Telugu: 'మెదడు వెనుక కింది భాగంలోని సెరిబెల్లమ్ సమతుల్యత మరియు కండరాల సమన్వయాన్ని నియంత్రిస్తుంది.',
        Hindi: 'मस्तिष्क के पिछले निचले भाग में स्थित सेरीबेलम संतुलन और गतियों का तालमेल बनाता है।',
      },
    },
    meta: META,
  },

  {
    id: 'heart',
    meshId: 'org_heart',
    name: { English: 'Heart', Telugu: 'గుండె', Hindi: 'हृदय (दिल)' },
    pronunciation: 'hahrt',
    location: {
      English: 'In the center of the chest, tilted slightly to the left, behind the breastbone.',
      Telugu: 'ఛాతీ మధ్యలో కొద్దిగా ఎడమవైపుకు వాలి, రొమ్ము ఎముక వెనుక ఉంటుంది.',
      Hindi: 'छाती के मध्य में, हल्का बाईं ओर झुका हुआ, उरोस्थि के पीछे स्थित।',
    },
    mainFunction: {
      English: 'Pumps blood continuously through blood vessels to deliver oxygen and nutrients.',
      Telugu: 'ఆక్సిజన్ మరియు పోషకాలను చేరవేయడానికి రక్తనాళాల ద్వారా నిరంతరం రక్తాన్ని పంప్ చేస్తుంది.',
      Hindi: 'ऑक्सीजन और पोषक तत्व पहुँचाने के लिए रक्त वाहिकाओं में लगातार रक्त पंप करता है।',
    },
    howItWorks: {
      c1_2: {
        English: 'Your heart is about the size of your closed fist. It beats steadily day and night to send blood all around your body.',
        Telugu: 'మీ గుండె మీ మూసిన పిడికిలి పరిమాణంలో ఉంటుంది. ఇది రాత్రింబవళ్లు కొట్టుకుంటూ శరీరం అంతటా రక్తాన్ని పంపుతుంది.',
        Hindi: 'आपका हृदय आपकी बंद मुट्ठी के आकार का है। यह दिन-रात धड़ककर पूरे शरीर में रक्त पहुँचाता है।',
      },
      c3_4: {
        English: 'The heart is a strong muscular pump. When you run or play, it beats faster to send more oxygen-rich blood to your muscles.',
        Telugu: 'గుండె ఒక బలమైన కండర పంపు. మీరు పరిగెత్తినప్పుడు కండరాలకు ఎక్కువ ఆక్సిజన్ ఇవ్వడానికి ఇది వేగంగా కొట్టుకుంటుంది.',
        Hindi: 'हृदय एक मजबूत मांसपेशीय पंप है। दौड़ते समय यह तेज धड़ककर मांसपेशियों को अधिक ऑक्सीजन पहुँचाता है।',
      },
      c5_6: {
        English: 'The heart has four chambers—two upper atria and two lower ventricles—plus one-way valves that keep blood flowing forward.',
        Telugu: 'గుండెలో నాలుగు గదులు ఉంటాయి—రెండు పై కర్ణికలు, రెండు కింది జఠరికలు—మరియు కవాటాలు రక్తాన్ని ఒకే దిశలో పంపుతాయి.',
        Hindi: 'हृदय में चार कक्ष होते हैं—दो ऊपरी अलिंद और दो निचले निलय—तथा वाल्व रक्त को एक दिशा में बहाते हैं।',
      },
      c7_8: {
        English: 'The right side sends deoxygenated blood to the lungs to pick up oxygen; the left side pumps oxygen-rich blood through the aorta to the whole body.',
        Telugu: 'కుడి భాగం ఆక్సిజన్ తక్కువగా ఉన్న రక్తాన్ని ఊపిరితిత్తులకు, ఎడమ భాగం ఆక్సిజన్ ఉన్న రక్తాన్ని శరీరం మొత్తానికి పంపుతుంది.',
        Hindi: 'दायाँ भाग कम ऑक्सीजन वाला रक्त फेफड़ों को और बायाँ भाग ऑक्सीजन युक्त रक्त पूरे शरीर को भेजता है।',
      },
      c9_10: {
        English: 'Human double circulation separates pulmonary and systemic loops via the interventricular septum; the SA node initiates rhythmic cardiac cycles.',
        Telugu: 'మానవ ద్వంద్వ రక్తప్రసరణ ఊపిరితిత్తుల మరియు శరీర వలయాలను వేరుగా ఉంచుతుంది; SA నోడ్ గుండె లయను ప్రారంభిస్తుంది.',
        Hindi: 'दोहरा परिसंचरण फुफ्फुसीय और दैहिक रक्त को अलग रखता है; एसए नोड हृदय चक्र की लय प्रारंभ करता है।',
      },
    },
    relatedSystems: ['circulatory', 'respiratory'],
    layer: 'circulatory',
    animationMode: 'heartbeat',
    animationSteps: [
      {
        English: '1. Blood returning from the body enters the right atrium.',
        Telugu: '1. శరీరం నుండి తిరిగి వచ్చిన రక్తం కుడి కర్ణికలోకి ప్రవేశిస్తుంది.',
        Hindi: '1. शरीर से लौटा रक्त दाएँ अलिंद में प्रवेश करता है।',
      },
      {
        English: '2. The right ventricle pumps it to the lungs to collect fresh oxygen.',
        Telugu: '2. కుడి జఠరిక దానిని ఆక్సిజన్ కోసం ఊపిరితిత్తులకు పంపుతుంది.',
        Hindi: '2. दायाँ निलय इसे ताज़ी ऑक्सीजन लेने फेफड़ों में भेजता है।',
      },
      {
        English: '3. Oxygen-rich blood returns to the left atrium and enters the left ventricle.',
        Telugu: '3. ఆక్సిజన్ నిండిన రక్తం ఎడమ కర్ణిక ద్వారా ఎడమ జఠరికకు చేరుతుంది.',
        Hindi: '3. ऑक्सीजन युक्त रक्त बाएँ अलिंद से बाएँ निलय में आता है।',
      },
      {
        English: '4. The strong left ventricle pumps blood through arteries to the entire body.',
        Telugu: '4. బలమైన ఎడమ జఠరిక ధమనుల ద్వారా శరీరం అంతటా రక్తాన్ని పంపుతుంది.',
        Hindi: '4. मजबूत बायाँ निलय धमनियों से पूरे शरीर में रक्त पंप करता है।',
      },
    ],
    facts: [
      {
        English: 'A healthy resting heart beats roughly 70 to 100 times every minute in school-age children.',
        Telugu: 'పాఠశాల వయసు పిల్లలలో ఆరోగ్యకరమైన గుండె నిమిషానికి సుమారు 70 నుండి 100 సార్లు కొట్టుకుంటుంది.',
        Hindi: 'विद्यालयी आयु के बच्चों में स्वस्थ हृदय प्रति मिनट लगभग 70 से 100 बार धड़कता है।',
      },
      {
        English: 'Active outdoor play keeps the heart muscle strong and healthy.',
        Telugu: 'రోజూ ఆటలు ఆడటం మరియు వ్యాయామం చేయడం గుండె కండరాన్ని బలంగా ఉంచుతుంది.',
        Hindi: 'नियमित खेल और व्यायाम हृदय की मांसपेशी को मजबूत रखते हैं।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like a reliable two-way water pump that never takes a day off.',
      Telugu: 'సులభమైన పోలిక: విరామం లేకుండా పనిచేసే బలమైన నీటి పంపులాంటిది.',
      Hindi: 'सरल तुलना: एक निरंतर चलने वाले मजबूत जल पंप की तरह।',
    },
    checkQuestion: {
      prompt: {
        English: 'How many chambers does the human heart have?',
        Telugu: 'మానవ గుండెలో ఎన్ని గదులు ఉంటాయి?',
        Hindi: 'मानव हृदय में कितने कक्ष होते हैं?',
      },
      options: [
        { English: '4 chambers', Telugu: '4 గదులు', Hindi: '4 कक्ष' },
        { English: '2 chambers', Telugu: '2 గదులు', Hindi: '2 कक्ष' },
        { English: '8 chambers', Telugu: '8 గదులు', Hindi: '8 कक्ष' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The heart has two upper atria and two lower ventricles—four chambers in total.',
        Telugu: 'గుండెలో రెండు పై కర్ణికలు మరియు రెండు కింది జఠరికలు—మొత్తం నాలుగు గదులు ఉంటాయి.',
        Hindi: 'हृदय में दो ऊपरी अलिंद और दो निचले निलय—कुल चार कक्ष होते हैं।',
      },
    },
    meta: META,
  },

  {
    id: 'lungs',
    meshId: 'org_lungs',
    name: { English: 'Lungs', Telugu: 'ఊపిరితిత్తులు', Hindi: 'फेफड़े' },
    pronunciation: 'luhngz',
    location: {
      English: 'One on the left and one on the right inside the chest, protected by the rib cage.',
      Telugu: 'ఛాతీలో పక్కటెముకల బోను లోపల, ఎడమ మరియు కుడి వైపులా ఉంటాయి.',
      Hindi: 'छाती में पसली पिंजर के अंदर बाईं और दाईं ओर स्थित।',
    },
    mainFunction: {
      English: 'Bring oxygen from inhaled air into the blood and remove carbon dioxide when we breathe out.',
      Telugu: 'పీల్చిన గాలిలోని ఆక్సిజన్‌ను రక్తంలోకి చేర్చి, కార్బన్ డైఆక్సైడ్‌ను బయటకు పంపుతాయి.',
      Hindi: 'साँस से ली गई ऑक्सीजन को रक्त में मिलाते हैं और कार्बन डाइऑक्साइड बाहर निकालते हैं।',
    },
    howItWorks: {
      c1_2: {
        English: 'You have two soft, spongy lungs in your chest. They fill up with air when you breathe in and let air out when you breathe out.',
        Telugu: 'మీ ఛాతీలో రెండు మెత్తని ఊపిరితిత్తులు ఉన్నాయి. గాలి పీల్చినప్పుడు ఇవి ఉబ్బుతాయి, వదిలినప్పుడు తగ్గుతాయి.',
        Hindi: 'आपकी छाती में दो कोमल स्पंजी फेफड़े हैं। साँस लेने पर वे हवा से भरते हैं और छोड़ने पर खाली होते हैं।',
      },
      c3_4: {
        English: 'Air travels through your nose and windpipe into both lungs. Your lungs pass fresh oxygen to your blood so your body can make energy.',
        Telugu: 'గాలి ముక్కు, శ్వాసనాళం ద్వారా ఊపిరితిత్తులకు చేరుతుంది. ఇవి రక్తానికి ఆక్సిజన్‌ను అందిస్తాయి.',
        Hindi: 'हवा नाक और श्वास नली से फेफड़ों में पहुँचती है, जहाँ से ऑक्सीजन रक्त में जाती है।',
      },
      c5_6: {
        English: 'Inside the lungs, air tubes branch like an upside-down tree into millions of tiny air sacs (alveoli) wrapped in thin blood vessels.',
        Telugu: 'ఊపిరితిత్తుల లోపల గాలి నాళాలు చెట్టు కొమ్మల్లా విస్తరించి లక్షలాది చిన్న వాయు కోశాలకు (అల్వియోలి) చేరుతాయి.',
        Hindi: 'फेफड़ों में श्वास नलियाँ पेड़ की शाखाओं की तरह बंटकर लाखों सूक्ष्म वायुकोषों (एल्वियोली) तक पहुँचती हैं।',
      },
      c7_8: {
        English: 'When the dome-shaped diaphragm flattens downward, chest space increases and air rushes in; oxygen diffuses into capillaries while CO₂ leaves.',
        Telugu: 'డయాఫ్రామ్ కిందికి కదిలినప్పుడు గాలి లోపలికి వస్తుంది; కేశనాళికలలో ఆక్సిజన్ లోపలికి, CO₂ బయటకు మారుతాయి.',
        Hindi: 'डायाफ्राम के नीचे खिंचने पर हवा अंदर आती है; केशिकाओं में ऑक्सीजन प्रवेश करती है और CO₂ बाहर निकलती है।',
      },
      c9_10: {
        English: 'Alveolar-capillary membranes maximize surface area for passive gas diffusion down partial pressure gradients, binding O₂ to hemoglobin for cellular respiration.',
        Telugu: 'అల్వియోలార్-కేశనాళిక పొరలు అధిక ఉపరితల వైశాల్యంతో వాయు వ్యాపనాన్ని నిర్వహించి హిమోగ్లోబిన్‌కు ఆక్సిజన్‌ను అందిస్తాయి.',
        Hindi: 'वायुकोष-केशिका झिल्ली उच्च सतह क्षेत्र द्वारा गैसों का विसरण करती है और ऑक्सीजन हीमोग्लोबिन से जुड़ती है।',
      },
    },
    relatedSystems: ['respiratory', 'circulatory'],
    layer: 'respiratory',
    animationMode: 'breathing',
    animationSteps: [
      {
        English: '1. Inhale: The diaphragm moves down and the rib cage lifts outward.',
        Telugu: '1. ఉచ్ఛ్వాస: డయాఫ్రామ్ కిందికి కదిలి, పక్కటెముకలు విస్తరిస్తాయి.',
        Hindi: '1. अंतःश्वसन: डायाफ्राम नीचे जाता है और पसलियाँ बाहर फैलती हैं।',
      },
      {
        English: '2. Fresh air flows down the trachea and bronchi into both lungs.',
        Telugu: '2. స్వచ్ఛమైన గాలి శ్వాసనాళం ద్వారా రెండు ఊపిరితిత్తులలోకి వెళ్తుంది.',
        Hindi: '2. ताज़ी हवा श्वास नली व श्वसनी से दोनों फेफड़ों में भरती है।',
      },
      {
        English: '3. Tiny air sacs pass oxygen into the blood and collect carbon dioxide.',
        Telugu: '3. చిన్న వాయు కోశాలు రక్తానికి ఆక్సిజన్ ఇచ్చి కార్బన్ డైఆక్సైడ్ తీసుకుంటాయి.',
        Hindi: '3. सूक्ष्म वायुकोष रक्त को ऑक्सीजन देते हैं और कार्बन डाइऑक्साइड लेते हैं।',
      },
      {
        English: '4. Exhale: The diaphragm relaxes upward, gently pushing carbon dioxide out.',
        Telugu: '4. నిశ్వాస: డయాఫ్రామ్ పైకి లేచి కార్బన్ డైఆక్సైడ్‌ను బయటకు పంపుతుంది.',
        Hindi: '4. निःश्वसन: डायाफ्राम ऊपर उठकर कार्बन डाइऑक्साइड बाहर निकालता है।',
      },
    ],
    facts: [
      {
        English: 'The left lung is slightly smaller than the right lung to leave comfortable room for the heart.',
        Telugu: 'గుండెకు స్థలం కల్పించడానికి ఎడమ ఊపిరితిత్తి కుడిదాని కంటే కొద్దిగా చిన్నదిగా ఉంటుంది.',
        Hindi: 'हृदय को स्थान देने के लिए बायाँ फेफड़ा दाएँ से थोड़ा छोटा होता है।',
      },
      {
        English: 'Trees and clean green spaces help keep the air we breathe fresh.',
        Telugu: 'చెట్లు మరియు పచ్చదనం మనం పీల్చే గాలిని స్వచ్ఛంగా ఉంచుతాయి.',
        Hindi: 'पेड़-पौधे और स्वच्छ वातावरण हमारी साँस की हवा को शुद्ध रखते हैं।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like two soft sponges that gently fill with air and squeeze it out.',
      Telugu: 'సులభమైన పోలిక: గాలిని పీల్చుకుని వదిలే రెండు మెత్తని స్పాంజిలలాంటివి.',
      Hindi: 'सरल तुलना: दो कोमल स्पंज की तरह जो हवा भरते और छोड़ते हैं।',
    },
    checkQuestion: {
      prompt: {
        English: 'Which gas do the lungs take from the air into our blood?',
        Telugu: 'ఊపిరితిత్తులు గాలి నుండి మన రక్తంలోకి తీసుకునే వాయువు ఏది?',
        Hindi: 'फेफड़े हवा से कौन-सी गैस हमारे रक्त में पहुँचाते हैं?',
      },
      options: [
        { English: 'Oxygen', Telugu: 'ఆక్సిజన్', Hindi: 'ऑक्सीजन' },
        { English: 'Helium', Telugu: 'హీలియం', Hindi: 'हीलियम' },
        { English: 'Smoke', Telugu: 'పొగ', Hindi: 'धुआँ' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Our cells need oxygen to release energy from food, and the lungs bring oxygen into the bloodstream.',
        Telugu: 'ఆహారం నుండి శక్తిని విడుదల చేయడానికి మన కణాలకు ఆక్సిజన్ అవసరం.',
        Hindi: 'भोजन से ऊर्जा बनाने के लिए कोशिकाओं को ऑक्सीजन चाहिए जो फेफड़े रक्त में पहुँचाते हैं।',
      },
    },
    meta: META,
  },

  {
    id: 'liver',
    meshId: 'org_liver',
    name: { English: 'Liver', Telugu: 'కాలేయం', Hindi: 'यकृत (लिवर)' },
    pronunciation: 'liv-er',
    location: {
      English: 'Upper right side of the abdomen, tucked right beneath the rib cage and diaphragm.',
      Telugu: 'ఉదరం పై కుడి భాగంలో, పక్కటెముకలు మరియు డయాఫ్రామ్ కింద ఉంటుంది.',
      Hindi: 'पेट के ऊपरी दाएँ भाग में, पसलियों और डायाफ्राम के ठीक नीचे।',
    },
    mainFunction: {
      English: 'Makes bile to digest fats, stores energy, and cleans harmful substances from the blood.',
      Telugu: 'కొవ్వుల జీర్ణక్రియకు పైత్యరసం తయారుచేస్తుంది, శక్తిని నిల్వ చేస్తుంది మరియు రక్తాన్ని శుద్ధి చేస్తుంది.',
      Hindi: 'वसा पचाने के लिए पित्त बनाता है, ऊर्जा संचित करता है और रक्त को शुद्ध करता है।',
    },
    howItWorks: {
      c1_2: {
        English: 'Your liver is a big reddish-brown helper on the right side of your tummy. It helps use food and keeps your blood clean.',
        Telugu: 'కాలేయం మీ పొట్ట కుడివైపు ఉండే పెద్ద అవయవం. ఇది ఆహారాన్ని ఉపయోగించుకోవడానికి మరియు రక్తాన్ని శుభ్రంగా ఉంచడానికి సహాయపడుతుంది.',
        Hindi: 'यकृत पेट के दाईं ओर स्थित बड़ा अंग है। यह भोजन को उपयोगी बनाने और रक्त साफ रखने में मदद करता है।',
      },
      c3_4: {
        English: 'The liver is the largest internal organ. It stores extra sugar as energy for later and helps digest oily foods.',
        Telugu: 'కాలేయం శరీరంలోనే అతి పెద్ద అంతర్గత అవయవం. ఇది అదనపు శక్తిని నిల్వ చేసి కొవ్వు ఆహారాన్ని జీర్ణం చేయడంలో సహాయపడుతుంది.',
        Hindi: 'यकृत सबसे बड़ा आंतरिक अंग है। यह अतिरिक्त ऊर्जा संचित करता है और वसायुक्त भोजन पचाने में मदद करता है।',
      },
      c5_6: {
        English: 'The liver produces bile (stored in the gallbladder) to break fats into tiny droplets and filters nutrient-rich blood from the intestines.',
        Telugu: 'కాలేయం పైత్యరసాన్ని తయారుచేసి కొవ్వులను చిన్న కణాలుగా మారుస్తుంది మరియు ప్రేగుల నుండి వచ్చే రక్తాన్ని వడపోస్తుంది.',
        Hindi: 'यकृत पित्त रस बनाता है जो वसा को छोटी बूंदों में तोड़ता है और आँतों से आए रक्त को शुद्ध करता है।',
      },
      c7_8: {
        English: 'Liver cells regulate blood glucose by converting excess glucose to glycogen, synthesize plasma proteins, and detoxify metabolic wastes.',
        Telugu: 'కాలేయ కణాలు గ్లూకోజ్‌ను గ్లైకోజెన్‌గా నిల్వ చేసి, ప్రోటీన్లను తయారుచేసి వ్యర్థాలను తొలగిస్తాయి.',
        Hindi: 'यकृत कोशिकाएँ अतिरिक्त ग्लूकोज़ को ग्लाइकोजन में बदलती हैं, प्रोटीन बनाती हैं और हानिकारक तत्व हटाती हैं।',
      },
      c9_10: {
        English: 'Receiving nutrient-laden blood via the hepatic portal vein, hepatocytes perform bile synthesis, glycogenolysis, urea cycle detoxification, and lipid metabolism.',
        Telugu: 'హెపాటిక్ పోర్టల్ సిర ద్వారా వచ్చే రక్తాన్ని కాలేయ కణాలు శుద్ధి చేసి యూరియా చక్రం, గ్లైకోజెన్ నియంత్రణ నిర్వహిస్తాయి.',
        Hindi: 'हेपेटिक पोर्टल शिरा से रक्त प्राप्त कर यकृत कोशिकाएँ पित्त निर्माण, यूरिया चक्र और चयापचय का संचालन करती हैं।',
      },
    },
    relatedSystems: ['digestive'],
    layer: 'digestive',
    animationMode: 'digestion',
    animationSteps: [
      {
        English: '1. Nutrient-rich blood from digested food arrives at the liver.',
        Telugu: '1. జీర్ణమైన ఆహార పోషకాలతో కూడిన రక్తం కాలేయానికి చేరుతుంది.',
        Hindi: '1. पचे भोजन के पोषक तत्वों वाला रक्त यकृत में पहुँचता है।',
      },
      {
        English: '2. The liver sorts nutrients, stores extra energy, and removes waste.',
        Telugu: '2. కాలేయం పోషకాలను వేరు చేసి, అదనపు శక్తిని నిల్వ చేసి వ్యర్థాలను తొలగిస్తుంది.',
        Hindi: '2. यकृत पोषक तत्वों को छाँटता, ऊर्जा संचित करता और अपशिष्ट हटाता है।',
      },
      {
        English: '3. Bile made by the liver travels to the small intestine to help digest fats.',
        Telugu: '3. కాలేయం తయారుచేసిన పైత్యరసం కొవ్వులను జీర్ణం చేయడానికి చిన్న ప్రేగుకు వెళ్తుంది.',
        Hindi: '3. यकृत द्वारा बना पित्त वसा पाचन के लिए छोटी आँत में जाता है।',
      },
    ],
    facts: [
      {
        English: 'The liver is the largest internal organ and performs hundreds of vital chemical jobs.',
        Telugu: 'కాలేయం అతి పెద్ద అంతర్గత అవయవం మరియు వందలాది రసాయన పనులను నిర్వహిస్తుంది.',
        Hindi: 'यकृत सबसे बड़ा आंतरिक अंग है और सैकड़ों महत्वपूर्ण रासायनिक कार्य करता है।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like a smart processing and recycling center for nutrients in the body.',
      Telugu: 'సులభమైన పోలిక: పోషకాలను శుద్ధి చేసి నిల్వ చేసే సమర్థవంతమైన కేంద్రంలాంటిది.',
      Hindi: 'सरल तुलना: शरीर के पोषक तत्वों का स्मार्ट प्रोसेसिंग और सफाई केंद्र।',
    },
    checkQuestion: {
      prompt: {
        English: 'What greenish digestive juice does the liver make to help break down fats?',
        Telugu: 'కొవ్వులను జీర్ణం చేయడానికి కాలేయం తయారుచేసే రసం ఏది?',
        Hindi: 'वसा को तोड़ने के लिए यकृत कौन-सा पाचक रस बनाता है?',
      },
      options: [
        { English: 'Bile', Telugu: 'పైత్యరసం (బైల్)', Hindi: 'पित्त रस (बाइल)' },
        { English: 'Saliva', Telugu: 'లాలాజలం', Hindi: 'लार' },
        { English: 'Tears', Telugu: 'కన్నీళ్లు', Hindi: 'आँसू' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Bile emulsifies fats into tiny droplets so enzymes in the small intestine can digest them.',
        Telugu: 'పైత్యరసం కొవ్వులను చిన్న చుక్కలుగా మార్చి జీర్ణక్రియను సులభం చేస్తుంది.',
        Hindi: 'पित्त रस वसा को छोटी बूंदों में तोड़कर पाचन आसान बनाता है।',
      },
    },
    meta: META,
  },

  {
    id: 'stomach',
    meshId: 'org_stomach',
    name: { English: 'Stomach', Telugu: 'కడుపు (జీర్ణాశయం)', Hindi: 'आमाशय (पेट)' },
    pronunciation: 'stuhm-uhk',
    location: {
      English: 'Upper left side of the abdomen, just below the rib cage, connected to the food pipe.',
      Telugu: 'ఉదరం పై ఎడమ భాగంలో, పక్కటెముకల కింద అన్నవాహికకు అనుసంధానమై ఉంటుంది.',
      Hindi: 'पेट के ऊपरी बाएँ भाग में, पसलियों के नीचे और ग्रासनली से जुड़ा हुआ।',
    },
    mainFunction: {
      English: 'Churns chewed food with digestive juices to turn it into a smooth mixture.',
      Telugu: 'నమిలిన ఆహారాన్ని జీర్ణ రసాలతో కలిపి మెత్తని గుజ్జుగా మారుస్తుంది.',
      Hindi: 'चबाए हुए भोजन को पाचक रसों के साथ मथकर कोमल मिश्रण बनाता है।',
    },
    howItWorks: {
      c1_2: {
        English: 'Your stomach is like a stretchy J-shaped pouch. Food goes there after you chew and swallow so your body can get energy.',
        Telugu: 'మీ జీర్ణాశయం J-ఆకారపు సంచిలా ఉంటుంది. మీరు తిన్న ఆహారం ఇక్కడికి చేరి శక్తిగా మారడం మొదలవుతుంది.',
        Hindi: 'आमाशय J-आकार की लचीली थैली है। भोजन निगलने के बाद यहीं आकर पचना शुरू होता है।',
      },
      c3_4: {
        English: 'Muscular walls squeeze and churn food while safe stomach juices break it down and stop many germs that enter with food.',
        Telugu: 'జీర్ణాశయ కండరాలు ఆహారాన్ని బాగా చిలుకుతాయి; జీర్ణ రసాలు ఆహారాన్ని విడగొట్టి క్రిములను నాశనం చేస్తాయి.',
        Hindi: 'मांसपेशीय दीवारें भोजन को मथती हैं और पाचक रस उसे तोड़ते व कीटाणुओं को नष्ट करते हैं।',
      },
      c5_6: {
        English: 'Gastric juice contains mild hydrochloric acid and enzymes that begin breaking down proteins, while mucus shields the stomach wall.',
        Telugu: 'జఠర రసంలోని ఆమ్లం మరియు ఎంజైమ్‌లు ప్రోటీన్లను విడగొడతాయి; శ్లేష్మ పొర జీర్ణాశయ గోడలను కాపాడుతుంది.',
        Hindi: 'जठर रस में हाइड्रोक्लोरिक अम्ल और एंजाइम प्रोटीन तोड़ते हैं, जबकि श्लेष्मा आमाशय की दीवार को बचाता है।',
      },
      c7_8: {
        English: 'Peristaltic contractions mix food with pepsin and HCl into semi-liquid chyme, releasing it gradually into the small intestine.',
        Telugu: 'పెరిస్టాల్టిక్ కదలికలు పెప్సిన్, HCl తో ఆహారాన్ని కైమ్‌గా మార్చి నెమ్మదిగా చిన్న ప్రేగులోకి పంపుతాయి.',
        Hindi: 'क्रमाकुंचन गतियाँ पेप्सिन व अम्ल के साथ भोजन को काइम बनाकर धीरे-धीरे छोटी आँत में भेजती हैं।',
      },
      c9_10: {
        English: 'Gastric glands secrete HCl (activating pepsinogen to pepsin and maintaining pH ~2), intrinsic factor, and protective bicarbonate-rich mucus before pyloric emptying.',
        Telugu: 'జఠర గ్రంథులు HCl, పెప్సినోజెన్ మరియు రక్షణ శ్లేష్మాన్ని స్రవించి ప్రోటీన్ల ప్రాథమిక జీర్ణక్రియను నిర్వహిస్తాయి.',
        Hindi: 'जठर ग्रंथियाँ HCl (पेप्सिनोजन को सक्रिय कर), श्लेष्मा और पाचक एंजाइम स्रावित कर प्रोटीन पाचन करती हैं।',
      },
    },
    relatedSystems: ['digestive'],
    layer: 'digestive',
    animationMode: 'digestion',
    animationSteps: [
      {
        English: '1. Chewed food slides down the esophagus into the J-shaped stomach.',
        Telugu: '1. నమిలిన ఆహారం అన్నవాహిక ద్వారా జీర్ణాశయంలోకి చేరుతుంది.',
        Hindi: '1. चबाया भोजन ग्रासनली से आमाशय में पहुँचता है।',
      },
      {
        English: '2. Stomach muscles gently churn the food with gastric juices.',
        Telugu: '2. జీర్ణాశయ కండరాలు ఆహారాన్ని జఠర రసాలతో బాగా కలుపుతాయి.',
        Hindi: '2. आमाशय की मांसपेशियाँ भोजन को जठर रस के साथ मथती हैं।',
      },
      {
        English: '3. Smooth chyme moves slowly into the small intestine for nutrient absorption.',
        Telugu: '3. మెత్తని ఆహార గుజ్జు పోషకాల శోషణ కోసం చిన్న ప్రేగులోకి వెళ్తుంది.',
        Hindi: '3. नरम मिश्रण (काइम) पोषक तत्वों के अवशोषण हेतु छोटी आँत में जाता है।',
      },
    ],
    facts: [
      {
        English: 'A thick mucus lining protects the stomach’s own walls from its digestive acid.',
        Telugu: 'మందపాటి శ్లేష్మ పొర జీర్ణాశయ గోడలను దాని ఆమ్లం నుండి సురక్షితంగా కాపాడుతుంది.',
        Hindi: 'मोटी श्लेष्मा परत आमाशय की दीवारों को उसके अपने पाचक अम्ल से सुरक्षित रखती है।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like a gentle kitchen mixer that blends food into soup.',
      Telugu: 'సులభమైన పోలిక: ఆహారాన్ని మెత్తగా చేసే మిక్సర్‌లా పనిచేస్తుంది.',
      Hindi: 'सरल तुलना: एक कोमल मिक्सर की तरह जो भोजन को गाढ़े सूप जैसा बना देता है।',
    },
    checkQuestion: {
      prompt: {
        English: 'What protects the inside wall of the stomach from its own acidic digestive juice?',
        Telugu: 'జీర్ణాశయ లోపలి గోడలను దాని ఆమ్లం నుండి ఏమి కాపాడుతుంది?',
        Hindi: 'आमाशय की भीतरी दीवार को उसके अपने अम्ल से कौन बचाता है?',
      },
      options: [
        { English: 'A protective mucus lining', Telugu: 'రక్షణ శ్లేష్మ పొర', Hindi: 'सुरक्षात्मक श्लेष्मा परत' },
        { English: 'Hair follicles', Telugu: 'వెంట్రుకలు', Hindi: 'बाल' },
        { English: 'Tooth enamel', Telugu: 'దంత ఎనామెల్', Hindi: 'दाँतों का इनेमल' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Special cells line the stomach with thick mucus so digestive acid breaks down food safely.',
        Telugu: 'ప్రత్యేక కణాలు స్రవించే శ్లేష్మ పొర జీర్ణాశయాన్ని ఆమ్లం నుండి కాపాడుతుంది.',
        Hindi: 'विशेष कोशिकाओं से बनी श्लेष्मा परत आमाशय की दीवार को अम्ल से सुरक्षित रखती है।',
      },
    },
    meta: META,
  },

  {
    id: 'kidneys',
    meshId: 'org_kidneys',
    name: { English: 'Kidneys', Telugu: 'మూత్రపిండాలు', Hindi: 'गुर्दे (वृक्क)' },
    pronunciation: 'kid-neez',
    location: {
      English: 'Two bean-shaped organs toward the back of the lower abdomen, one on each side of the spine.',
      Telugu: 'వెన్నెముకకు ఇరువైపులా, ఉదరం వెనుక కింది భాగంలో చిక్కుడు గింజ ఆకారంలో ఉంటాయి.',
      Hindi: 'रीढ़ की हड्डी के दोनों ओर पेट के पिछले हिस्से में सेम के आकार के दो अंग।',
    },
    mainFunction: {
      English: 'Filter waste and extra water from the blood to make urine and balance body fluids.',
      Telugu: 'రక్తంలోని వ్యర్థాలను, అదనపు నీటిని వడపోసి మూత్రాన్ని తయారుచేస్తాయి మరియు శరీర నీటిని సమతుల్యం చేస్తాయి.',
      Hindi: 'रक्त से अपशिष्ट और अतिरिक्त पानी छानकर मूत्र बनाते हैं और शरीर का जल संतुलन रखते हैं।',
    },
    howItWorks: {
      c1_2: {
        English: 'You have two bean-shaped kidneys near your lower back. They clean your blood like tiny water filters.',
        Telugu: 'మీ నడుము వెనుక చిక్కుడు గింజ ఆకారంలో రెండు మూత్రపిండాలు ఉంటాయి. ఇవి రక్తాన్ని వడపోసి శుభ్రం చేస్తాయి.',
        Hindi: 'आपकी पीठ के निचले हिस्से में सेम के आकार के दो गुर्दे हैं। वे छलनी की तरह रक्त साफ करते हैं।',
      },
      c3_4: {
        English: 'Kidneys remove liquid waste from blood and send it through two tubes to the bladder. Drinking enough clean water helps kidneys stay healthy.',
        Telugu: 'మూత్రపిండాలు రక్తంలోని వ్యర్థాలను వేరు చేసి రెండు నాళాల ద్వారా మూత్రాశయానికి పంపుతాయి. తగినంత నీరు తాగడం వీటికి మంచిది.',
        Hindi: 'गुर्दे रक्त से अपशिष्ट निकालकर मूत्राशय में भेजते हैं। पर्याप्त साफ पानी पीना गुर्दों को स्वस्थ रखता है।',
      },
      c5_6: {
        English: 'Blood flows constantly through the kidneys, where waste products like urea and excess salts are filtered out while useful substances return to the blood.',
        Telugu: 'మూత్రపిండాల గుండా రక్తం నిరంతరం ప్రవహిస్తూ యూరియా వంటి వ్యర్థాలను తొలగించి, ఉపయోగకరమైన పదార్థాలను తిరిగి రక్తంలో ఉంచుతుంది.',
        Hindi: 'गुर्दों में रक्त लगातार छनता है; यूरिया व अतिरिक्त लवण बाहर निकलते हैं और उपयोगी तत्व रक्त में लौट जाते हैं।',
      },
      c7_8: {
        English: 'Each kidney holds roughly one million microscopic filters called nephrons that perform filtration and selective reabsorption.',
        Telugu: 'ప్రతి మూత్రపిండంలో దాదాపు పది లక్షల నెఫ్రాన్లు ఉండి వడపోత మరియు పునఃశోషణ నిర్వహిస్తాయి.',
        Hindi: 'प्रत्येक गुर्दे में लगभग दस लाख सूक्ष्म छानक (नेफ्रॉन) होते हैं जो निस्यंदन व पुनः अवशोषण करते हैं।',
      },
      c9_10: {
        English: 'Nephrons execute glomerular ultrafiltration, tubular reabsorption of glucose/water/ions, and tubular secretion to maintain osmoregulation and acid-base homeostasis.',
        Telugu: 'నెఫ్రాన్లు గ్లోమెరులర్ అల్ట్రాఫిల్ట్రేషన్, పునఃశోషణ ద్వారా శరీర ద్రవ మరియు ఆమ్ల-క్షార సమతుల్యతను కాపాడుతాయి.',
        Hindi: 'नेफ्रॉन ग्लोमेरुलर निस्यंदन, नलिकीय पुनः अवशोषण और स्राव द्वारा परासरण-नियमन और समस्थापन बनाए रखते हैं।',
      },
    },
    relatedSystems: ['urinary', 'circulatory'],
    layer: 'urinary',
    animationMode: 'heartbeat',
    animationSteps: [
      {
        English: '1. Blood carrying cellular wastes enters the kidneys through renal arteries.',
        Telugu: '1. కణ వ్యర్థాలతో కూడిన రక్తం మూత్రపిండాలలోకి ప్రవేశిస్తుంది.',
        Hindi: '1. अपशिष्ट युक्त रक्त वृक्क धमनियों से गुर्दों में प्रवेश करता है।',
      },
      {
        English: '2. Millions of tiny nephrons filter out urea and extra water.',
        Telugu: '2. లక్షలాది నెఫ్రాన్లు యూరియా మరియు అదనపు నీటిని వడపోస్తాయి.',
        Hindi: '2. लाखों सूक्ष्म नेफ्रॉन यूरिया व अतिरिक्त जल छान लेते हैं।',
      },
      {
        English: '3. Clean blood returns to circulation while urine flows down ureters to the bladder.',
        Telugu: '3. శుభ్రమైన రక్తం తిరిగి శరీరానికి, మూత్రం నాళాల ద్వారా మూత్రాశయానికి చేరుతుంది.',
        Hindi: '3. स्वच्छ रक्त शरीर में लौटता है और मूत्र मूत्रवाहिनियों से मूत्राशय में जाता है।',
      },
    ],
    facts: [
      {
        English: 'Kidneys filter your entire blood supply many times every single day.',
        Telugu: 'మూత్రపిండాలు ప్రతిరోజూ మీ శరీరంలోని మొత్తం రక్తాన్ని అనేకసార్లు వడపోస్తాయి.',
        Hindi: 'गुर्दे हर दिन आपके पूरे शरीर के रक्त को कई बार छानकर साफ करते हैं।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like two ultra-fine water purifiers that keep what is useful and wash away waste.',
      Telugu: 'సులభమైన పోలిక: మంచినీటిని ఉంచి వ్యర్థాలను తొలగించే రెండు సూక్ష్మ ఫిల్టర్లలాంటివి.',
      Hindi: 'सरल तुलना: दो सूक्ष्म जल-शोधक (फिल्टर) जो उपयोगी तत्व बचाते और अपशिष्ट हटाते हैं।',
    },
    checkQuestion: {
      prompt: {
        English: 'What are the tiny filtering units inside each kidney called?',
        Telugu: 'ప్రతి మూత్రపిండం లోపల ఉండే సూక్ష్మ వడపోత భాగాలను ఏమంటారు?',
        Hindi: 'प्रत्येक गुर्दे के अंदर की सूक्ष्म छानक इकाइयों को क्या कहते हैं?',
      },
      options: [
        { English: 'Nephrons', Telugu: 'నెఫ్రాన్లు', Hindi: 'नेफ्रॉन' },
        { English: 'Alveoli', Telugu: 'అల్వియోలి', Hindi: 'एल्वियोली' },
        { English: 'Ribs', Telugu: 'పక్కటెముకలు', Hindi: 'पसलियाँ' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Each kidney has about a million nephrons that clean blood and balance water.',
        Telugu: 'ప్రతి మూత్రపిండంలో సుమారు పది లక్షల నెఫ్రాన్లు రక్తాన్ని శుద్ధి చేస్తాయి.',
        Hindi: 'प्रत्येक गुर्दे में लगभग दस लाख नेफ्रॉन रक्त को शुद्ध करते हैं।',
      },
    },
    meta: META,
  },

  {
    id: 'small_intestine',
    meshId: 'org_small_intestine',
    name: { English: 'Small Intestine', Telugu: 'చిన్న ప్రేగు', Hindi: 'छोटी आँत' },
    pronunciation: 'smawl in-tes-tin',
    location: {
      English: 'Coiled neatly in the middle of the lower abdomen, just below the stomach.',
      Telugu: 'కడుపుకు కింద, ఉదరం మధ్య భాగంలో చక్కగా చుట్టుకుని ఉంటుంది.',
      Hindi: 'आमाशय के नीचे, पेट के मध्य भाग में कुंडली की तरह लिपटी हुई।',
    },
    mainFunction: {
      English: 'Completes food digestion and absorbs nutrients into the bloodstream.',
      Telugu: 'ఆహార జీర్ణక్రియను పూర్తి చేసి పోషకాలను రక్తంలోకి శోషిస్తుంది.',
      Hindi: 'भोजन का पाचन पूरा करती है और पोषक तत्वों को रक्त में अवशोषित करती है।',
    },
    howItWorks: {
      c1_2: {
        English: 'After the stomach, food travels through a long winding tube called the small intestine. It takes all the good vitamins and energy into your blood.',
        Telugu: 'కడుపు తర్వాత ఆహారం పొడవైన చిన్న ప్రేగులోకి వెళ్తుంది. ఇది మంచి పోషకాలన్నింటినీ మీ రక్తంలోకి పంపుతుంది.',
        Hindi: 'आमाशय के बाद भोजन लंबी मुड़ी हुई छोटी आँत में जाता है, जहाँ से सभी पोषक तत्व रक्त में जाते हैं।',
      },
      c3_4: {
        English: 'Even though it is called "small" because it is narrow, the small intestine is very long so it has plenty of space to absorb nutrients.',
        Telugu: 'ఇది సన్నగా ఉండటం వల్ల చిన్న ప్రేగు అంటారు కానీ చాలా పొడవుగా ఉండి పోషకాలను పూర్తిగా గ్రహిస్తుంది.',
        Hindi: 'यह पतली होने के कारण छोटी कहलाती है, पर बहुत लंबी होती है ताकि सभी पोषक तत्व अवशोषित हो सकें।',
      },
      c5_6: {
        English: 'Digestive juices from the liver, pancreas, and intestinal wall finish breaking down carbohydrates, proteins, and fats into absorbable nutrients.',
        Telugu: 'కాలేయం, క్లోమం మరియు ప్రేగు రసాలు కార్బోహైడ్రేట్లు, ప్రోటీన్లు, కొవ్వులను పూర్తిగా జీర్ణం చేస్తాయి.',
        Hindi: 'यकृत, अग्न्याशय और आँत के रस कार्बोहाइड्रेट, प्रोटीन व वसा का पाचन पूरा करते हैं।',
      },
      c7_8: {
        English: 'Millions of tiny finger-like projections called villi line the inner wall, multiplying surface area so nutrients pass quickly into blood capillaries.',
        Telugu: 'లోపలి గోడపై ఉన్న లక్షలాది విల్లై అనే వేళ్ల వంటి నిర్మాణాలు ఉపరితల వైశాల్యాన్ని పెంచి పోషకాలను వేగంగా శోషిస్తాయి.',
        Hindi: 'भीतरी दीवार पर लाखों उंगली जैसे रसांकुर (विलाई) सतह क्षेत्र बढ़ाकर पोषक तत्व रक्त में पहुँचाते हैं।',
      },
      c9_10: {
        English: 'Duodenum, jejunum, and ileum execute alkaline enzymatic hydrolysis and active/passive nutrient transport via microvilli-covered enterocytes and lacteals.',
        Telugu: 'డుయోడినమ్, జెజునమ్, ఇలియమ్ భాగాలు ఎంజైమ్ విశ్లేషణ మరియు మైక్రోవిల్లై ద్వారా పోషక రవాణా నిర్వహిస్తాయి.',
        Hindi: 'ग्रहणी, मध्यांत्र और शेषांत्र क्षारीय एंजाइमी पाचन तथा सूक्ष्मांकुरों द्वारा पोषक तत्वों का अवशोषण करते हैं।',
      },
    },
    relatedSystems: ['digestive', 'circulatory'],
    layer: 'digestive',
    animationMode: 'digestion',
    animationSteps: [
      {
        English: '1. Food from the stomach mixes with bile and pancreatic enzymes.',
        Telugu: '1. కడుపు నుండి వచ్చిన ఆహారం పైత్యరసం, క్లోమ రసాలతో కలుస్తుంది.',
        Hindi: '1. आमाशय से आया भोजन पित्त और अग्न्याशयी रसों से मिलता है।',
      },
      {
        English: '2. Nutrients are broken down into tiny molecules.',
        Telugu: '2. పోషకాలు అత్యంత సూక్ష్మ అణువులుగా విడిపోతాయి.',
        Hindi: '2. पोषक तत्व सूक्ष्म अणुओं में टूट जाते हैं।',
      },
      {
        English: '3. Villi absorb nutrients into the bloodstream to feed every cell.',
        Telugu: '3. విల్లై పోషకాలను రక్తంలోకి శోషించి ప్రతి కణానికి అందిస్తాయి.',
        Hindi: '3. रसांकुर (विलाई) पोषक तत्वों को रक्त में अवशोषित कर कोशिकाओं तक पहुँचाते हैं।',
      },
    ],
    facts: [
      {
        English: 'In an adult, the coiled small intestine is roughly 6 meters long—longer than a school classroom bench!',
        Telugu: 'పెద్దవారిలో చుట్టుకుని ఉండే చిన్న ప్రేగు సుమారు 6 మీటర్ల పొడవు ఉంటుంది.',
        Hindi: 'वयस्कों में कुंडलीनुमा छोटी आँत लगभग 6 मीटर लंबी होती है।',
      },
    ],
    analogy: {
      English: 'Helpful analogy: Like a long garden hose lined with tiny sponges absorbing good nutrients.',
      Telugu: 'సులభమైన పోలిక: మంచి పోషకాలను పీల్చుకునే చిన్న స్పాంజిలతో నిండిన పొడవైన గొట్టంలాంటిది.',
      Hindi: 'सरल तुलना: सूक्ष्म स्पंज से सजी एक लंबी नली जो सारे उपयोगी पोषक तत्व सोख लेती है।',
    },
    checkQuestion: {
      prompt: {
        English: 'What tiny finger-like structures inside the small intestine absorb digested nutrients?',
        Telugu: 'చిన్న ప్రేగు లోపల పోషకాలను శోషించే చిన్న వేళ్ల వంటి నిర్మాణాలను ఏమంటారు?',
        Hindi: 'छोटी आँत के अंदर पोषक तत्वों को अवशोषित करने वाली उंगली जैसी संरचनाएँ क्या कहलाती हैं?',
      },
      options: [
        { English: 'Villi', Telugu: 'విల్లై (చూషకాలు)', Hindi: 'रसांकुर (विलाई)' },
        { English: 'Molers', Telugu: 'దంతాలు', Hindi: 'दाँत' },
        { English: 'Ribs', Telugu: 'పక్కటెముకలు', Hindi: 'पसलियाँ' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Villi vastly increase the inner surface area of the small intestine for fast nutrient absorption.',
        Telugu: 'విల్లై చిన్న ప్రేగు లోపలి వైశాల్యాన్ని పెంచి పోషకాలను త్వరగా రక్తంలోకి చేరుస్తాయి.',
        Hindi: 'रसांकुर (विलाई) छोटी आँत का सतह क्षेत्र बढ़ाकर तेजी से पोषक तत्व अवशोषित करते हैं।',
      },
    },
    meta: META,
  },

  {
    id: 'large_intestine',
    meshId: 'org_large_intestine',
    name: { English: 'Large Intestine', Telugu: 'పెద్ద ప్రేగు', Hindi: 'बड़ी आँत' },
    pronunciation: 'lahrj in-tes-tin',
    location: {
      English: 'Frames the outer sides and top of the lower abdomen around the small intestine.',
      Telugu: 'చిన్న ప్రేగు చుట్టూ ఉదరం కింది భాగంలో చట్రంలా అమరి ఉంటుంది.',
      Hindi: 'छोटी आँत के चारों ओर पेट के निचले भाग में फ्रेम की तरह स्थित।',
    },
    mainFunction: {
      English: 'Absorbs remaining water and minerals and prepares solid waste to leave the body.',
      Telugu: 'మిగిలిన నీరు, ఖనిజాలను శోషించి, జీర్ణం కాని వ్యర్థాలను బయటకు పంపడానికి సిద్ధం చేస్తుంది.',
      Hindi: 'बचे हुए पानी व खनिजों को सोखती है और अपशिष्ट को शरीर से बाहर निकालने हेतु तैयार करती है।',
    },
    howItWorks: {
      c1_2: {
        English: 'The large intestine takes back useful water from leftover food and moves what the body does not need out safely.',
        Telugu: 'పెద్ద ప్రేగు మిగిలిన ఆహారం నుండి అవసరమైన నీటిని తిరిగి తీసుకుని, వ్యర్థాలను బయటకు పంపుతుంది.',
        Hindi: 'बड़ी आँत बचे भोजन से उपयोगी पानी सोख लेती है और बेकार अपशिष्ट को बाहर निकालती है।',
      },
      c3_4: {
        English: 'It is shorter but wider than the small intestine. Eating fruits, vegetables, and whole grains gives fiber that keeps it working smoothly.',
        Telugu: 'ఇది చిన్న ప్రేగు కంటే వెడల్పుగా ఉంటుంది. పండ్లు, కూరగాయలలోని పీచుపదార్థం దీనిని ఆరోగ్యంగా ఉంచుతుంది.',
        Hindi: 'यह छोटी आँत से चौड़ी पर छोटी होती है। फल, सब्जियाँ और रेशेदार भोजन इसे स्वस्थ रखते हैं।',
      },
      c5_6: {
        English: 'As undigested food moves up, across, and down the colon, water and electrolytes are absorbed and helpful gut bacteria produce Vitamin K.',
        Telugu: 'జీర్ణం కాని ఆహారం పెద్ద ప్రేగు ద్వారా కదులుతున్నప్పుడు నీరు శోషించబడుతుంది; మంచి బ్యాక్టీరియా విటమిన్-కె తయారుచేస్తాయి.',
        Hindi: 'कोलन में पानी और लवण अवशोषित होते हैं और लाभदायक जीवाणु विटामिन K बनाते हैं।',
      },
      c7_8: {
        English: 'The cecum, colon, and rectum recover vital fluids so the body stays hydrated, while dietary fiber maintains healthy peristalsis.',
        Telugu: 'సీకమ్, కోలన్, రెక్టమ్ భాగాలు నీటిని తిరిగి పొంది శరీరాన్ని హైడ్రేట్‌గా ఉంచుతాయి.',
        Hindi: 'सीकम, कोलन और मलाशय जल संचित कर शरीर को निर्जलीकरण से बचाते हैं और रेशा पाचन गति बनाए रखता है।',
      },
      c9_10: {
        English: 'Colonic mucosa performs net water and sodium reabsorption while commensal microbiota ferment dietary fiber into short-chain fatty acids and synthesize vitamins.',
        Telugu: 'పెద్ద ప్రేగు పొర నీరు, సోడియం శోషణను మరియు సూక్ష్మజీవుల సహకారంతో విటమిన్ల తయారీని నిర్వహిస్తుంది.',
        Hindi: 'कोलन झिल्ली जल व सोडियम का अवशोषण करती है और सहजीवी सूक्ष्मजीव रेशे से लाभकारी तत्व व विटामिन बनाते हैं।',
      },
    },
    relatedSystems: ['digestive'],
    layer: 'digestive',
    animationMode: 'digestion',
    animationSteps: [
      {
        English: '1. Leftover liquid mixture enters the large intestine from the small intestine.',
        Telugu: '1. చిన్న ప్రేగు నుండి మిగిలిన ద్రవ మిశ్రమం పెద్ద ప్రేగులోకి వస్తుంది.',
        Hindi: '1. छोटी आँत से बचा द्रव मिश्रण बड़ी आँत में प्रवेश करता है।',
      },
      {
        English: '2. Water and useful salts are absorbed back into the body.',
        Telugu: '2. నీరు మరియు ఉపయోగకరమైన లవణాలు తిరిగి శరీరంలోకి శోషించబడతాయి.',
        Hindi: '2. पानी और उपयोगी खनिज शरीर में वापस सोख लिए जाते हैं।',
      },
      {
        English: '3. Solid waste moves out of the body to keep the digestive track clean.',
        Telugu: '3. ఘన వ్యర్థం బయటకు వెళ్లి జీర్ణవ్యవస్థ శుభ్రంగా ఉంటుంది.',
        Hindi: '3. ठोस अपशिष्ट बाहर निकलकर पाचन तंत्र को स्वच्छ रखता है।',
      },
    ],
    facts: [
      {
        English: 'Helpful friendly bacteria live in the large intestine and assist with Vitamin K production.',
        Telugu: 'పెద్ద ప్రేగులో ఉండే మంచి బ్యాక్టీరియా విటమిన్-కె తయారీలో సహాయపడతాయి.',
        Hindi: 'बड़ी आँत में रहने वाले मित्र जीवाणु विटामिन K बनाने में मदद करते हैं।',
      },
    ],
    checkQuestion: {
      prompt: {
        English: 'What is the main job of the large intestine?',
        Telugu: 'పెద్ద ప్రేగు యొక్క ప్రధాన పని ఏమిటి?',
        Hindi: 'बड़ी आँत का मुख्य कार्य क्या है?',
      },
      options: [
        { English: 'Absorb water and form solid waste', Telugu: 'నీటిని శోషించి వ్యర్థాలను సిద్ధం చేయడం', Hindi: 'पानी सोखना और ठोस अपशिष्ट बनाना' },
        { English: 'Pump blood to the brain', Telugu: 'మెదడుకు రక్తం పంప్ చేయడం', Hindi: 'मस्तिष्क को रक्त पंप करना' },
        { English: 'Hold the vocal cords', Telugu: 'స్వర తంత్రులను కలిగి ఉండటం', Hindi: 'स्वर तंतु रखना' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The large intestine reclaims water and salts before waste leaves the body.',
        Telugu: 'వ్యర్థాలు బయటకు వెళ్లే ముందు పెద్ద ప్రేగు నీరు మరియు లవణాలను తిరిగి గ్రహిస్తుంది.',
        Hindi: 'बड़ी आँत अपशिष्ट निकलने से पहले जल और लवण को वापस अवशोषित कर लेती है।',
      },
    },
    meta: META,
  },

  {
    id: 'pancreas',
    meshId: 'org_pancreas',
    name: { English: 'Pancreas', Telugu: 'క్లోమం', Hindi: 'अग्न्याशय (पैंक्रियास)' },
    pronunciation: 'pang-kree-uhs',
    location: {
      English: 'Tucked horizontally just behind and below the stomach in the upper abdomen.',
      Telugu: 'ఉదరం పైభాగంలో, జీర్ణాశయానికి కొద్దిగా వెనుక మరియు కింద అడ్డంగా ఉంటుంది.',
      Hindi: 'पेट के ऊपरी हिस्से में आमाशय के ठीक पीछे और नीचे आड़ा स्थित।',
    },
    mainFunction: {
      English: 'Makes digestive enzymes for the small intestine and hormones like insulin to balance blood sugar.',
      Telugu: 'చిన్న ప్రేగు కోసం జీర్ణ ఎంజైమ్‌లను మరియు రక్తంలో చక్కెరను నియంత్రించే ఇన్సులిన్‌ను తయారుచేస్తుంది.',
      Hindi: 'छोटी आँत के लिए पाचक एंजाइम और रक्त शर्करा नियंत्रित करने हेतु इंसुलिन हार्मोन बनाता है।',
    },
    howItWorks: {
      c1_2: {
        English: 'Your pancreas is a small leaf-shaped helper behind your stomach. It makes special juices that help break down food.',
        Telugu: 'క్లోమం కడుపు వెనుక ఉండే ఆకు ఆకారపు అవయవం. ఇది ఆహారాన్ని జీర్ణం చేసే ప్రత్యేక రసాలను తయారుచేస్తుంది.',
        Hindi: 'अग्न्याशय पेट के पीछे पत्ते जैसा अंग है। यह भोजन पचाने वाले खास रस बनाता है।',
      },
      c3_4: {
        English: 'The pancreas helps your body use sugar from food cleanly for steady energy throughout the school day.',
        Telugu: 'క్లోమం ఆహారంలోని చక్కెరను శరీరం శక్తిగా మార్చుకోవడానికి సహాయపడుతుంది.',
        Hindi: 'अग्न्याशय भोजन की शर्करा को पूरे दिन स्थिर ऊर्जा के रूप में उपयोग करने में मदद करता है।',
      },
      c5_6: {
        English: 'The pancreas has two jobs: sending digestive juice into the small intestine and releasing insulin into the blood to manage energy levels.',
        Telugu: 'క్లోమానికి రెండు పనులు ఉన్నాయి: చిన్న ప్రేగుకు జీర్ణ రసాలు పంపడం మరియు రక్తంలోకి ఇన్సులిన్ విడుదల చేయడం.',
        Hindi: 'अग्न्याशय के दो कार्य हैं: छोटी आँत में पाचक रस भेजना और रक्त में इंसुलिन छोड़ना।',
      },
      c7_8: {
        English: 'Pancreatic juice contains amylase, trypsin, and lipase to digest starch, proteins, and fats, while islets of Langerhans regulate blood glucose.',
        Telugu: 'క్లోమ రసంలోని అమైలేజ్, ట్రిప్సిన్, లైపేజ్ ఆహారాన్ని జీర్ణం చేస్తాయి; లాంగర్‌హాన్స్ కణాలు రక్త చక్కెరను నియంత్రిస్తాయి.',
        Hindi: 'अग्न्याशयी रस के एमाइलेज, ट्रिप्सिन और लाइपेज भोजन पचाते हैं तथा लैंगरहैंस द्वीपिकाएँ शर्करा नियंत्रित करती हैं।',
      },
      c9_10: {
        English: 'As a dual exocrine-endocrine gland, acinar cells secrete bicarbonate-rich digestive zymogens while alpha and beta islet cells secrete glucagon and insulin for glycemic homeostasis.',
        Telugu: 'బహిఃస్రావ మరియు అంతఃస్రావ గ్రంథిగా క్లోమం జీర్ణ ఎంజైమ్‌లను, ఇన్సులిన్ మరియు గ్లూకగాన్ హార్మోన్లను స్రవిస్తుంది.',
        Hindi: 'मिश्रित ग्रंथि के रूप में अग्न्याशय पाचक एंजाइम के साथ इंसुलिन व ग्लूकागन द्वारा रक्त शर्करा समस्थापन बनाए रखता है।',
      },
    },
    relatedSystems: ['digestive'],
    layer: 'digestive',
    animationMode: 'digestion',
    animationSteps: [
      {
        English: '1. Food enters the small intestine, signaling the pancreas.',
        Telugu: '1. ఆహారం చిన్న ప్రేగులోకి రాగానే క్లోమానికి సంకేతం అందుతుంది.',
        Hindi: '1. भोजन छोटी आँत में आते ही अग्न्याशय को संकेत मिलता है।',
      },
      {
        English: '2. Pancreatic enzymes flow into the small intestine to break down food.',
        Telugu: '2. క్లోమ ఎంజైమ్‌లు చిన్న ప్రేగులోకి ప్రవహించి ఆహారాన్ని విడగొడతాయి.',
        Hindi: '2. अग्न्याशयी एंजाइम छोटी आँत में आकर भोजन तोड़ते हैं।',
      },
      {
        English: '3. Insulin helps body cells take in glucose safely for energy.',
        Telugu: '3. ఇన్సులిన్ శరీర కణాలు గ్లూకోజ్‌ను శక్తిగా ఉపయోగించుకోవడానికి సహాయపడుతుంది.',
        Hindi: '3. इंसुलिन कोशिकाओं को ऊर्जा हेतु ग्लूकोज़ लेने में सहायता करता है।',
      },
    ],
    facts: [
      {
        English: 'The pancreas is shaped a little like a flat leaf tucked behind the stomach.',
        Telugu: 'క్లోమం కడుపు వెనుక అమరి ఉండే ఆకు ఆకారంలో ఉంటుంది.',
        Hindi: 'अग्न्याशय पेट के पीछे पत्ते के आकार का होता है।',
      },
    ],
    checkQuestion: {
      prompt: {
        English: 'Which hormone made by the pancreas helps regulate sugar in the blood?',
        Telugu: 'రక్తంలో చక్కెర స్థాయిని నియంత్రించడానికి క్లోమం తయారుచేసే హార్మోన్ ఏది?',
        Hindi: 'रक्त में शर्करा को नियंत्रित करने के लिए अग्न्याशय कौन-सा हार्मोन बनाता है?',
      },
      options: [
        { English: 'Insulin', Telugu: 'ఇన్సులిన్', Hindi: 'इंसुलिन' },
        { English: 'Keratin', Telugu: 'కెరాటిన్', Hindi: 'केराटिन' },
        { English: 'Enamel', Telugu: 'ఎనామెల్', Hindi: 'इनेमल' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Insulin helps cells absorb glucose from the bloodstream to use as steady energy.',
        Telugu: 'ఇన్సులిన్ రక్తంలోని గ్లూకోజ్‌ను కణాలు శక్తిగా ఉపయోగించుకోవడానికి సహాయపడుతుంది.',
        Hindi: 'इंसुलिन रक्त से ग्लूकोज़ को कोशिकाओं तक पहुँचाने में मदद करता है।',
      },
    },
    meta: META,
  },

  {
    id: 'bladder',
    meshId: 'org_bladder',
    name: { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
    pronunciation: 'blad-er',
    location: {
      English: 'Low in the pelvis, right behind the lower front hip bones.',
      Telugu: 'కటి ప్రాంతంలో, కింది పొట్ట ముందు ఎముకల వెనుక ఉంటుంది.',
      Hindi: 'श्रोणि (पेल्विस) के निचले हिस्से में कूल्हे की हड्डियों के पीछे।',
    },
    mainFunction: {
      English: 'Safely stores urine made by the kidneys until it is ready to leave the body.',
      Telugu: 'మూత్రపిండాలు తయారుచేసిన మూత్రాన్ని బయటకు పంపే వరకు సురక్షితంగా నిల్వ చేస్తుంది.',
      Hindi: 'गुर्दों द्वारा बनाए गए मूत्र को शरीर से बाहर निकलने तक सुरक्षित संग्रहित रखता है।',
    },
    howItWorks: {
      c1_2: {
        English: 'Your bladder is a soft, stretchy little pouch low in your tummy. When it fills up, it tells your brain it is time to use the restroom.',
        Telugu: 'మూత్రాశయం కింది పొట్టలో ఉండే మెత్తని సంచి. ఇది నిండినప్పుడు టాయిలెట్‌కు వెళ్లాలని మెదడుకు చెబుతుంది.',
        Hindi: 'मूत्राशय पेट के निचले हिस्से में लचीली थैली है। भरने पर यह मस्तिष्क को शौचालय जाने का संकेत देती है।',
      },
      c3_4: {
        English: 'Two slender tubes bring urine from the kidneys into the bladder. Using the restroom on time and drinking clean water keep it healthy.',
        Telugu: 'రెండు సన్నని నాళాలు మూత్రపిండాల నుండి మూత్రాన్ని మూత్రాశయానికి తెస్తాయి. సమయానికి టాయిలెట్‌కు వెళ్లడం ఆరోగ్యకరం.',
        Hindi: 'दो पतली नलियाँ गुर्दों से मूत्र को मूत्राशय में लाती हैं। समय पर शौचालय जाना और साफ पानी पीना इसे स्वस्थ रखता है।',
      },
      c5_6: {
        English: 'The urinary bladder expands like a gentle balloon as urine arrives via the ureters, then contracts smoothly to empty through the urethra.',
        Telugu: 'మూత్రనాళాల ద్వారా మూత్రం రాగానే మూత్రాశయం విస్తరించి, తగిన సమయంలో యూరెత్రా ద్వారా బయటకు పంపుతుంది.',
        Hindi: 'मूत्रवाहिनियों से मूत्र आने पर मूत्राशय गुब्बारे की तरह फैलता है और मूत्रमार्ग से खाली होता है।',
      },
      c7_8: {
        English: 'Stretch receptors in the muscular bladder wall notify the nervous system when volume rises, coordinating voluntary release.',
        Telugu: 'మూత్రాశయ గోడలలోని గ్రాహకాలు నిండినట్లు నాడీ వ్యవస్థకు సమాచారం అందిస్తాయి.',
        Hindi: 'मूत्राशय की दीवार में स्थित संवेदी ग्राही भरने पर तंत्रिका तंत्र को संदेश भेजते हैं।',
      },
      c9_10: {
        English: 'Lined by expandable transitional epithelium and surrounded by the detrusor smooth muscle, the urinary bladder coordinates micturition via autonomic and somatic sphincters.',
        Telugu: 'విస్తరించగల ఉపకళ మరియు డిట్రూసర్ కండరాలతో మూత్రాశయం నాడీ నియంత్రణలో మూత్ర విసర్జన నిర్వహిస్తుంది.',
        Hindi: 'संक्रमणीय उपकला और डेट्रूसर मांसपेशी से बना मूत्राशय तंत्रिका नियंत्रण द्वारा मूत्र उत्सर्जन करता है।',
      },
    },
    relatedSystems: ['urinary', 'nervous'],
    layer: 'urinary',
    animationMode: 'idle',
    animationSteps: [
      {
        English: '1. Kidneys filter blood and produce urine.',
        Telugu: '1. మూత్రపిండాలు రక్తాన్ని వడపోసి మూత్రాన్ని తయారుచేస్తాయి.',
        Hindi: '1. गुर्दे रक्त छानकर मूत्र बनाते हैं।',
      },
      {
        English: '2. Ureters carry urine steadily down to the urinary bladder.',
        Telugu: '2. మూత్రనాళాలు మూత్రాన్ని మూత్రాశయానికి చేరవేస్తాయి.',
        Hindi: '2. मूत्रवाहिनियाँ मूत्र को मूत्राशय तक ले जाती हैं।',
      },
      {
        English: '3. When full, nerve signals tell the brain it is time to empty the bladder.',
        Telugu: '3. నిండినప్పుడు నాడీ సంకేతాలు మెదడుకు తెలియజేస్తాయి.',
        Hindi: '3. भरने पर तंत्रिका संकेत मस्तिष्क को सूचित करते हैं।',
      },
    ],
    facts: [
      {
        English: 'Listening to your body and not holding urine for too long keeps the urinary system healthy.',
        Telugu: 'మూత్రాన్ని ఎక్కువసేపు ఆపుకోకుండా సమయానికి వెళ్లడం మూత్రవ్యవస్థను ఆరోగ్యంగా ఉంచుతుంది.',
        Hindi: 'मूत्र को अधिक देर न रोकना और समय पर शौचालय जाना मूत्र तंत्र को स्वस्थ रखता है।',
      },
    ],
    checkQuestion: {
      prompt: {
        English: 'Which organs send urine down to the bladder?',
        Telugu: 'ఏ అవయవాలు మూత్రాన్ని మూత్రాశయానికి పంపుతాయి?',
        Hindi: 'कौन-से अंग मूत्र को मूत्राशय तक भेजते हैं?',
      },
      options: [
        { English: 'Kidneys', Telugu: 'మూత్రపిండాలు', Hindi: 'गुर्दे' },
        { English: 'Lungs', Telugu: 'ఊపిరితిత్తులు', Hindi: 'फेफड़े' },
        { English: 'Ears', Telugu: 'చెవులు', Hindi: 'कान' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The two kidneys filter blood to form urine, which flows through the ureters to the bladder.',
        Telugu: 'రెండు మూత్రపిండాలు రక్తాన్ని వడపోసి తయారుచేసిన మూత్రం మూత్రాశయానికి చేరుతుంది.',
        Hindi: 'दोनों गुर्दे रक्त छानकर मूत्र बनाते हैं जो मूत्रवाहिनियों से मूत्राशय में जाता है।',
      },
    },
    meta: META,
  },
];

export function getInternalOrgan(id: string): InternalOrgan | undefined {
  return INTERNAL_ORGANS.find((o) => o.id === id);
}
