// Five Senses (5 inclusive modules) and Health & Body Care (9 evidence-based topics) — EN/TE/HI.
// Educational science information only; never provides medical diagnosis or treatment advice.

import { CONTENT_VERSION, type ContentMeta, type HealthTopic, type SenseModule } from './types';

const META: ContentMeta = {
  source: 'Written for this app to follow NCERT EVS & Science (Classes 1–10) and WHO School Health Guidelines topics; not yet checked against the textbooks',
  reviewer: 'Not reviewed yet',
  reviewDate: '',
  version: CONTENT_VERSION,
  status: 'needs_review',
};

export const FIVE_SENSES: SenseModule[] = [
  {
    id: 'sight',
    organPartId: 'eyes',
    senseName: { English: 'Sight', Telugu: 'చూపు (దృష్టి)', Hindi: 'दृष्टि (देखना)' },
    organName: { English: 'Eyes', Telugu: 'కళ్ళు', Hindi: 'आँखें' },
    howItHelps: {
      c1_2: {
        English: 'Our eyes help us see colors, shapes, sizes, smiles, and where we are walking.',
        Telugu: 'మన కళ్ళు రంగులు, ఆకారాలు, నవ్వులు మరియు మనం నడిచే దారిని చూడటానికి సహాయపడతాయి.',
        Hindi: 'हमारी आँखें रंग, आकार, मुस्कान और रास्ता देखने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Light bounces off objects into our eyes so our brain can recognize faces, books, and traffic signals.',
        Telugu: 'వస్తువులపై పడిన కాంతి మన కళ్ళలోకి చేరి ముఖాలు, పుస్తకాలు మరియు ట్రాఫిక్ సిగ్నళ్లను గుర్తించడంలో సహాయపడుతుంది.',
        Hindi: 'वस्तुओं से परावर्तित प्रकाश आँखों में जाता है जिससे मस्तिष्क चेहरे, किताबें और संकेत पहचानता है।',
      },
      c5_6: {
        English: 'The lens focuses light onto the retina at the back of the eye, and the optic nerve carries visual signals to the brain.',
        Telugu: 'లెన్స్ కాంతిని రెటీనాపై కేంద్రీకరిస్తుంది; దృక్ నాడి ఆ దృశ్య సంకేతాలను మెదడుకు చేరవేస్తుంది.',
        Hindi: 'लेंस प्रकाश को रेटिना पर केंद्रित करता है और दृक तंत्रिका संकेत मस्तिष्क तक पहुँचाती है।',
      },
      c7_8: {
        English: 'Binocular vision from two eyes lets the brain judge distance and depth accurately when catching a ball or stepping safely.',
        Telugu: 'రెండు కళ్ళ దృష్టి వల్ల మెదడు దూరం మరియు లోతును ఖచ్చితంగా అంచనా వేయగలదు.',
        Hindi: 'दोनों आँखों की द्विनेत्री दृष्टि से मस्तिष्क दूरी और गहराई का सटीक अनुमान लगाता है।',
      },
      c9_10: {
        English: 'Retinal rods (scotopic vision) and cones (photopic color vision) convert electromagnetic light waves into neural signals decoded by the occipital cortex.',
        Telugu: 'రెటీనాలోని రాడ్స్ మరియు కోన్స్ కాంతి తరంగాలను నాడీ సంకేతాలుగా మార్చి మెదడు దృశ్య కేంద్రానికి పంపుతాయి.',
        Hindi: 'रेटिना की शलाकाएँ और शंकु प्रकाश तरंगों को तंत्रिका संकेतों में बदलकर दृष्टि केंद्र तक भेजते हैं।',
      },
    },
    environmentDemo: {
      English: 'Scenario: A school bus turns on its blinking yellow indicator at a crosswalk. Sight notices light and color instantly so you pause safely.',
      Telugu: 'ఉదాహరణ: రోడ్డు దాటే చోట బస్సు పసుపు లైటు వెలగడం చూసి వెంటనే జాగ్రత్తగా ఆగుతాము.',
      Hindi: 'उदाहरण: सड़क पार करते समय स्कूल बस की पीली लाइट देखकर हम तुरंत सुरक्षित रुक जाते हैं।',
    },
    safeScenarios: [
      {
        prompt: {
          English: 'Which everyday safety cue relies on the sense of sight?',
          Telugu: 'కింది వాటిలో ఏ భద్రతా సంకేతం చూపుపై ఆధారపడుతుంది?',
          Hindi: 'निम्न में से कौन-सा सुरक्षा संकेत दृष्टि पर निर्भर करता है?',
        },
        choices: [
          { English: 'Seeing a red traffic light at a zebra crossing', Telugu: 'జీబ్రా క్రాసింగ్ వద్ద ఎర్ర ట్రాఫిక్ లైటు చూడటం', Hindi: 'ज़ेबरा क्रॉसिंग पर लाल ट्रैफिक लाइट देखना' },
          { English: 'Tasting sweet mango juice', Telugu: 'తీయని మామిడి రసం రుచి చూడటం', Hindi: 'मीठे आम का रस चखना' },
          { English: 'Smelling warm rain on soil', Telugu: 'మట్టి వాసన చూడటం', Hindi: 'मिट्टी की सोंधी खुशबू सूँघना' },
        ],
        correctIndex: 0,
        feedback: {
          English: 'Eyes detect light and colors like traffic lights and road signs to keep us safe.',
          Telugu: 'కళ్ళు ట్రాఫిక్ లైట్లు, రోడ్డు గుర్తులను గుర్తించి మనల్ని సురక్షితంగా ఉంచుతాయి.',
          Hindi: 'आँखें ट्रैफिक लाइट और सड़क संकेतों के रंग व आकार पहचानकर हमें सुरक्षित रखती हैं।',
        },
      },
    ],
    accessibilityNote: {
      English: 'People with low vision or blindness navigate and learn wonderfully using Braille touch, audio books, and sound cues.',
      Telugu: 'దృష్టి లోపం ఉన్నవారు బ్రెయిలీ లిపి, ఆడియో పుస్తకాలు మరియు శబ్ద సంకేతాలతో అద్భుతంగా చదువుకుంటారు.',
      Hindi: 'कम दृष्टि या दृष्टिबाधित लोग ब्रेल स्पर्श, ऑडियो पुस्तकों और ध्वनि संकेतों से अद्भुत ढंग से सीखते हैं।',
    },
    meta: META,
  },

  {
    id: 'hearing',
    organPartId: 'ears',
    senseName: { English: 'Hearing', Telugu: 'వినికిడి', Hindi: 'श्रवण (सुनना)' },
    organName: { English: 'Ears', Telugu: 'చెవులు', Hindi: 'कान' },
    howItHelps: {
      c1_2: {
        English: 'Our ears help us listen to teachers, family, birds singing, and gentle music.',
        Telugu: 'మన చెవులు టీచర్ మాటలు, కుటుంబ సభ్యులు, పక్షుల కిలకిలలు మరియు సంగీతం వినడానికి సహాయపడతాయి.',
        Hindi: 'हमारे कान शिक्षकों, परिवार, पक्षियों की चहचहाहट और संगीत सुनने में मदद करते हैं।',
      },
      c3_4: {
        English: 'Sound travels through air in invisible vibrations. Our ears catch these vibrations and tell the brain whether a sound is loud or soft.',
        Telugu: 'ధ్వని గాలిలో కంపనాల రూపంలో ప్రయాణిస్తుంది. మన చెవులు వాటిని గ్రహించి మెదడుకు చేరవేస్తాయి.',
        Hindi: 'ध्वनि हवा में कंपन के रूप में चलती है। कान इन्हें पकड़कर मस्तिष्क को बताते हैं कि आवाज़ तेज है या धीमी।',
      },
      c5_6: {
        English: 'Outer ear funnels sound to the eardrum; tiny middle-ear bones amplify vibrations for the spiral inner ear (cochlea).',
        Telugu: 'బయటి చెవి శబ్దాన్ని కర్ణభేరికి చేరుస్తుంది; మధ్య చెవి ఎముకలు కంపనాలను పెంచి లోపలి చెవికి అందిస్తాయి.',
        Hindi: 'बाहरी कान ध्वनि को पर्दे तक ले जाता है और मध्य कान की छोटी हड्डियाँ कंपन को भीतरी कान तक पहुँचाती हैं।',
      },
      c7_8: {
        English: 'Using two ears helps us locate the direction a sound comes from—essential for hearing approaching vehicles or voices.',
        Telugu: 'రెండు చెవులు శబ్దం ఏ దిశ నుండి వస్తుందో గుర్తించడానికి సహాయపడతాయి.',
        Hindi: 'दोनों कान मिलकर ध्वनि की दिशा पहचानने में मदद करते हैं, जैसे आती हुई गाड़ी की आवाज़।',
      },
      c9_10: {
        English: 'Auditory hair cells inside the cochlea transduce frequency-specific fluid waves into action potentials along the auditory nerve; avoiding prolonged loud noise preserves these delicate cells.',
        Telugu: 'కాక్లియాలోని సూక్ష్మ కేశ కణాలు ధ్వని పౌనఃపున్యాలను నాడీ సంకేతాలుగా మారుస్తాయి; అధిక శబ్దాలకు దూరంగా ఉండటం వీటిని కాపాడుతుంది.',
        Hindi: 'कोक्लिया की रोम कोशिकाएँ ध्वनि आवृत्तियों को तंत्रिका संकेतों में बदलती हैं; तेज शोर से बचना इनकी सुरक्षा करता है।',
      },
    },
    environmentDemo: {
      English: 'Scenario: Hearing a bicycle bell ring behind you in a lane alerts you to step neatly to the side.',
      Telugu: 'ఉదాహరణ: వెనుక నుండి సైకిల్ గంట శబ్దం వినిపించినప్పుడు సురక్షితంగా పక్కకు తప్పుకుంటాము.',
      Hindi: 'उदाहरण: पीछे से साइकिल की घंटी सुनकर हम सुरक्षित रूप से किनारे हो जाते हैं।',
    },
    safeScenarios: [
      {
        prompt: {
          English: 'How does hearing protect you when walking along a quiet lane?',
          Telugu: 'రోడ్డు పక్కన నడిచేటప్పుడు వినికిడి మిమ్మల్ని ఎలా కాపాడుతుంది?',
          Hindi: 'सड़क किनारे चलते समय सुनने की शक्ति आपकी रक्षा कैसे करती है?',
        },
        choices: [
          { English: 'Alerting you to an approaching bicycle bell or horn', Telugu: 'వెనుక వస్తున్న సైకిల్ గంట లేదా హారన్ వినిపించడం', Hindi: 'पीछे से आती साइकिल की घंटी या हॉर्न सुनकर' },
          { English: 'Telling whether water is salty', Telugu: 'నీరు ఉప్పగా ఉందో లేదో చెప్పడం', Hindi: 'पानी खारा है या मीठा पहचानकर' },
          { English: 'Measuring room temperature', Telugu: 'గది ఉష్ణోగ్రత కొలవడం', Hindi: 'कमरे का तापमान मापकर' },
        ],
        correctIndex: 0,
        feedback: {
          English: 'Hearing warns us about sounds coming from directions we are not looking toward.',
          Telugu: 'మనం చూడని దిశ నుండి వచ్చే శబ్దాలను వినికిడి ముందుగానే హెచ్చరిస్తుంది.',
          Hindi: 'श्रवण शक्ति हमें उन दिशाओं से आने वाली आवाज़ों के प्रति सचेत करती है जहाँ हम नहीं देख रहे होते।',
        },
      },
    ],
    accessibilityNote: {
      English: 'Students who are deaf or hard of hearing communicate richly through sign language, visual captions, and vibrating alerts.',
      Telugu: 'వినికిడి లోపం ఉన్న విద్యార్థులు సైగ భాష, రాత వివరణలు (క్యాప్షన్లు) ద్వారా అద్భుతంగా నేర్చుకుంటారు.',
      Hindi: 'श्रवण बाधित विद्यार्थी सांकेतिक भाषा, लिखित उपशीर्षक और दृश्य संकेतों से सहजता से संवाद व अध्ययन करते हैं।',
    },
    meta: META,
  },

  {
    id: 'smell',
    organPartId: 'nose',
    senseName: { English: 'Smell', Telugu: 'వాసన (ఘ్రాణం)', Hindi: 'गंध (सूँघना)' },
    organName: { English: 'Nose', Telugu: 'ముక్కు', Hindi: 'नाक' },
    howItHelps: {
      c1_2: {
        English: 'Our nose lets us enjoy the sweet smell of jasmine flowers and freshly cooked meals.',
        Telugu: 'మన ముక్కు మల్లెపూల సువాసన మరియు వేడి వంటల వాసనను గుర్తించడానికి సహాయపడుతుంది.',
        Hindi: 'हमारी नाक चमेली के फूलों और ताज़े बने भोजन की खुशबू पहचानने में मदद करती है।',
      },
      c3_4: {
        English: 'Smell also warns us if food has gone stale or if there is smoke nearby so we can tell an adult right away.',
        Telugu: 'ఆహారం పాడైపోయినా లేదా దగ్గరలో పొగ ఉన్నా వాసన ద్వారా ముందుగానే గుర్తించి పెద్దలకు చెప్పవచ్చు.',
        Hindi: 'गंध हमें बासी भोजन या धुएँ के बारे में तुरंत चेतावनी देती है ताकि हम बड़े को बता सकें।',
      },
      c5_6: {
        English: 'Tiny invisible scent particles float in air into the nose and activate olfactory receptors that signal the brain.',
        Telugu: 'గాలిలో తేలియాడే సూక్ష్మ వాసన కణాలు ముక్కులోని ఘ్రాణ గ్రాహకాలను ప్రేరేపించి మెదడుకు సమాచారం ఇస్తాయి.',
        Hindi: 'हवा में मौजूद सूक्ष्म गंध कण नाक के घ्राण ग्राही को सक्रिय कर मस्तिष्क को संदेश भेजते हैं।',
      },
      c7_8: {
        English: 'Smell works closely with taste—that is why food seems blander when your nose is stuffed during a common cold.',
        Telugu: 'వాసన మరియు రుచి కలిసి పనిచేస్తాయి—అందుకే జలుబు చేసినప్పుడు ఆహారం రుచి తక్కువగా అనిపిస్తుంది.',
        Hindi: 'गंध और स्वाद साथ काम करते हैं—इसीलिए जुकाम में नाक बंद होने पर भोजन का स्वाद कम लगता है।',
      },
      c9_10: {
        English: 'Volatile odorant molecules dissolve in nasal mucus, binding to olfactory chemoreceptors whose axons project directly to the olfactory bulb and limbic memory regions.',
        Telugu: 'వాసన అణువులు నాసికా శ్లేష్మంలో కరిగి రసాయన గ్రాహకాల ద్వారా మెదడులోని జ్ఞాపక కేంద్రాలకు సంకేతాలు పంపుతాయి.',
        Hindi: 'वाष्पशील गंध अणु नासा श्लेष्मा में घुलकर घ्राण रसायनग्राही द्वारा सीधे मस्तिष्क के स्मृति केंद्रों से जुड़ते हैं।',
      },
    },
    environmentDemo: {
      English: 'Scenario: Noticing a sour smell from an old lunchbox warns you not to eat spoiled food.',
      Telugu: 'ఉదాహరణ: పాడైన ఆహారం నుండి వచ్చే పుల్లని వాసన దానిని తినకూడదని హెచ్చరిస్తుంది.',
      Hindi: 'उदाहरण: खराब भोजन की खट्टी गंध हमें उसे न खाने की चेतावनी देती है।',
    },
    safeScenarios: [
      {
        prompt: {
          English: 'Why does food often taste less flavorful when you have a blocked nose?',
          Telugu: 'జలుబుతో ముక్కు మూసుకుపోయినప్పుడు ఆహారం రుచి తక్కువగా ఎందుకు అనిపిస్తుంది?',
          Hindi: 'जुकाम से नाक बंद होने पर भोजन का स्वाद कम क्यों लगता है?',
        },
        choices: [
          { English: 'Smell and taste work together to create full flavor', Telugu: 'వాసన మరియు రుచి కలిసి పూర్తి రుచిని ఇస్తాయి', Hindi: 'गंध और स्वाद मिलकर भोजन का पूरा स्वाद बनाते हैं' },
          { English: 'Teeth stop working', Telugu: 'దంతాలు పనిచేయవు', Hindi: 'दाँत काम करना बंद कर देते हैं' },
          { English: 'Eyes cannot see the plate', Telugu: 'కళ్ళు పళ్ళెం చూడలేవు', Hindi: 'आँखें थाली नहीं देख पातीं' },
        ],
        correctIndex: 0,
        feedback: {
          English: 'Much of what we call flavor comes from aromas reaching smell sensors inside the nose.',
          Telugu: 'మనం అనుభవించే రుచిలో ఎక్కువ భాగం ముక్కులోని వాసన గ్రాహకాల ద్వారానే తెలుస్తుంది.',
          Hindi: 'भोजन के स्वाद का बड़ा हिस्सा नाक में पहुँचने वाली सुगंध से महसूस होता है।',
        },
      },
    ],
    accessibilityNote: {
      English: 'People with reduced sense of smell rely safely on visual date labels, timers, and smoke alarms.',
      Telugu: 'వాసన గుర్తించే శక్తి తక్కువగా ఉన్నవారు తేదీ లేబుళ్లు, అలారాల ద్వారా సురక్షితంగా ఉంటారు.',
      Hindi: 'कम गंध संवेदन वाले लोग तिथि लेबल और अलार्म के माध्यम से सुरक्षित रहते हैं।',
    },
    meta: META,
  },

  {
    id: 'taste',
    organPartId: 'mouth',
    senseName: { English: 'Taste', Telugu: 'రుచి', Hindi: 'स्वाद (चखना)' },
    organName: { English: 'Tongue', Telugu: 'నాలుక', Hindi: 'जीभ' },
    howItHelps: {
      c1_2: {
        English: 'Your tongue helps you taste sweet fruit, sour lemon, salty soup, and bitter neem leaves.',
        Telugu: 'మీ నాలుక తీపి పండ్లు, పుల్లని నిమ్మకాయ, ఉప్పు మరియు చేదు రుచులను తెలుసుకోవడానికి సహాయపడుతుంది.',
        Hindi: 'आपकी जीभ मीठे फल, खट्टे नींबू, नमकीन सूप और कड़वे स्वाद को पहचानती है।',
      },
      c3_4: {
        English: 'Tiny bumps on the tongue hold taste buds. Saliva dissolves food gently so taste buds can send flavor messages to the brain.',
        Telugu: 'నాలుకపై ఉండే చిన్న రుచి మొగ్గలు లాలాజలంతో కలిసిన ఆహార రుచిని మెదడుకు తెలియజేస్తాయి.',
        Hindi: 'जीभ पर मौजूद स्वाद कलिकाएँ लार में घुले भोजन का स्वाद मस्तिष्क को बताती हैं।',
      },
      c5_6: {
        English: 'Humans recognize five basic tastes: sweet, sour, salty, bitter, and umami (savory)—all sensed across the tongue.',
        Telugu: 'మానవులు ఐదు ప్రాథమిక రుచులను గుర్తిస్తారు: తీపి, పులుపు, ఉప్పు, చేదు మరియు ఉమామి.',
        Hindi: 'मानव पाँच मुख्य स्वाद पहचानते हैं: मीठा, खट्टा, नमकीन, कड़वा और उमामी (स्वादिष्ट)।',
      },
      c7_8: {
        English: 'Taste buds renew regularly and work alongside tongue muscles that mix food with saliva and shape spoken words.',
        Telugu: 'రుచి మొగ్గలు తరచుగా పునరుత్పత్తి అవుతాయి; నాలుక కండరాలు ఆహారాన్ని కలిపి మాటలను స్పష్టంగా ఉచ్చరిస్తాయి.',
        Hindi: 'स्वाद कलिकाएँ नियमित नवीनीकृत होती हैं और जीभ की मांसपेशियाँ भोजन मिलाने व बोलने में मदद करती हैं।',
      },
      c9_10: {
        English: 'Gustatory chemoreceptors inside papillae detect dissolved ions and organic compounds, relaying signals via cranial nerves to the gustatory cortex.',
        Telugu: 'పాపిల్లేలోని రుచి రసాయన గ్రాహకాలు కరిగిన అయాన్లను గుర్తించి కపాల నాడుల ద్వారా మెదడుకు పంపుతాయి.',
        Hindi: 'पैपिला में स्थित स्वाद रसायनग्राही घुले तत्वों को पहचानकर कपाल तंत्रिकाओं से मस्तिष्क को संकेत भेजते हैं।',
      },
    },
    environmentDemo: {
      English: 'Scenario: Tasting a fresh ripe banana vs. a sour drop of lemon shows how taste buds recognize different natural foods.',
      Telugu: 'ఉదాహరణ: పండిన అరటిపండు తీపి మరియు నిమ్మరసం పులుపును నాలుక వెంటనే వేరు చేసి గుర్తిస్తుంది.',
      Hindi: 'उदाहरण: पके केले की मिठास और नींबू की खटास को जीभ तुरंत अलग-अलग पहचानती है।',
    },
    safeScenarios: [
      {
        prompt: {
          English: 'Which five basic tastes can the human tongue detect?',
          Telugu: 'మానవ నాలుక గుర్తించే ఐదు ప్రాథమిక రుచులు ఏవి?',
          Hindi: 'मानव जीभ कौन-से पाँच मुख्य स्वाद पहचान सकती है?',
        },
        choices: [
          { English: 'Sweet, sour, salty, bitter, and umami', Telugu: 'తీపి, పులుపు, ఉప్పు, చేదు మరియు ఉమామి', Hindi: 'मीठा, खट्टा, नमकीन, कड़वा और उमामी' },
          { English: 'Red, blue, green, yellow, and orange', Telugu: 'ఎరుపు, నీలం, ఆకుపచ్చ, పసుపు, నారింజ', Hindi: 'लाल, नीला, हरा, पीला और नारंगी' },
          { English: 'Loud, quiet, fast, slow, and bright', Telugu: 'బిగ్గరగా, నెమ్మదిగా, వేగంగా, ప్రకాశంగా', Hindi: 'तेज, धीमा, भारी, हल्का और चमकीला' },
        ],
        correctIndex: 0,
        feedback: {
          English: 'Taste buds detect sweet, sour, salty, bitter, and savory (umami) flavors across the tongue.',
          Telugu: 'నాలుక అంతటా ఉండే రుచి మొగ్గలు తీపి, పులుపు, ఉప్పు, చేదు, ఉమామి రుచులను గుర్తిస్తాయి.',
          Hindi: 'जीभ पर मौजूद स्वाद कलिकाएँ मीठा, खट्टा, नमकीन, कड़वा और उमामी स्वाद पहचानती हैं।',
        },
      },
    ],
    accessibilityNote: {
      English: 'Never taste unknown liquids, medicines, or science materials—only taste safe food given by a trusted adult.',
      Telugu: 'తెలియని ద్రవాలు లేదా మందులను ఎప్పుడూ రుచి చూడకూడదు—పెద్దలు ఇచ్చిన సురక్షిత ఆహారాన్ని మాత్రమే తినాలి.',
      Hindi: 'अनजान तरल या दवाइयों को कभी न चखें—केवल बड़े द्वारा दिया गया सुरक्षित भोजन ही चखें।',
    },
    meta: META,
  },

  {
    id: 'touch',
    organPartId: 'skin',
    senseName: { English: 'Touch', Telugu: 'స్పర్శ', Hindi: 'स्पर्श (छूना)' },
    organName: { English: 'Skin', Telugu: 'చర్మం', Hindi: 'त्वचा' },
    howItHelps: {
      c1_2: {
        English: 'Our skin lets us feel soft cotton, rough tree bark, cool water, and a gentle breeze.',
        Telugu: 'మన చర్మం మెత్తని దూది, గరుకు చెట్టు బెరడు, చల్లని నీరు మరియు గాలిని అనుభవించడానికి సహాయపడుతుంది.',
        Hindi: 'हमारी त्वचा कोमल रुई, खुरदुरी छाल, ठंडे पानी और हल्की हवा को महसूस कराती है।',
      },
      c3_4: {
        English: 'Touch sensors all over our skin warn us quickly if something is too hot, too cold, or sharp so we stay safe.',
        Telugu: 'చర్మం అంతటా ఉండే స్పర్శ గ్రాహకాలు వేడి, చలి లేదా పదునైన వస్తువుల గురించి వెంటనే హెచ్చరిస్తాయి.',
        Hindi: 'त्वचा के स्पर्श ग्राही बहुत गर्म, ठंडी या नुकीली वस्तु के बारे में तुरंत चेतावनी देते हैं।',
      },
      c5_6: {
        English: 'Fingertips and lips have many closely packed nerve endings, making them much more sensitive than the skin on our back.',
        Telugu: 'వేలికొనలు, పెదవులలో నాడీ చివరలు దగ్గరగా ఉండటం వల్ల అవి వీపు చర్మం కంటే ఎక్కువ సున్నితంగా ఉంటాయి.',
        Hindi: 'उंगलियों के सिरों और होंठों पर अधिक तंत्रिकाएँ होती हैं, इसलिए वे पीठ की तुलना में अधिक संवेदनशील हैं।',
      },
      c7_8: {
        English: 'Specialized skin receptors detect four main sensations: light pressure, deep vibration, temperature (warm/cool), and pain.',
        Telugu: 'చర్మంలోని ప్రత్యేక గ్రాహకాలు ఒత్తిడి, కంపనం, ఉష్ణోగ్రత మరియు నొప్పిని వేర్వేరుగా గుర్తిస్తాయి.',
        Hindi: 'त्वचा के विशेष ग्राही हल्का दबाव, कंपन, तापमान और दर्द को अलग-अलग पहचानते हैं।',
      },
      c9_10: {
        English: 'Cutaneous mechanoreceptors, thermoreceptors, and nociceptors route somatosensory information via spinal tracts to the parietal somatosensory cortex.',
        Telugu: 'చర్మంలోని మెకానో, థర్మో మరియు నోసిసెప్టర్లు వెన్నుపాము ద్వారా మెదడు స్పర్శ కేంద్రానికి సమాచారం అందిస్తాయి.',
        Hindi: 'त्वचा के यांत्रिक, ताप और दर्द ग्राही मेरुरज्जु के माध्यम से मस्तिष्क के संवेदी क्षेत्र को संकेत भेजते हैं।',
      },
    },
    environmentDemo: {
      English: 'Scenario: Feeling the warmth rising near a hot kettle lets you keep a safe distance without getting burned.',
      Telugu: 'ఉదాహరణ: వేడి గిన్నె దగ్గర వేడిని చర్మం గ్రహించి చేయి కాలకుండా జాగ్రత్తపడటానికి సహాయపడుతుంది.',
      Hindi: 'उदाहरण: गर्म बर्तन के पास की गर्मी महसूस कर हम सुरक्षित दूरी बनाए रखते हैं।',
    },
    safeScenarios: [
      {
        prompt: {
          English: 'Which part of the body has some of the most sensitive touch receptors?',
          Telugu: 'శరీరంలోని ఏ భాగంలో అత్యంత సున్నితమైన స్పర్శ గ్రాహకాలు ఉంటాయి?',
          Hindi: 'शरीर के किस हिस्से में सबसे अधिक संवेदनशील स्पर्श ग्राही होते हैं?',
        },
        choices: [
          { English: 'Fingertips', Telugu: 'వేలికొనలు', Hindi: 'उंगलियों के सिरे' },
          { English: 'Heels of the feet', Telugu: 'పాదాల మడమలు', Hindi: 'पैरों की एड़ियाँ' },
          { English: 'Hair ends', Telugu: 'జుట్టు చివరలు', Hindi: 'बालों के सिरे' },
        ],
        correctIndex: 0,
        feedback: {
          English: 'Fingertips have densely packed nerve endings so we can write, hold small things, and read Braille.',
          Telugu: 'వేలికొనలలో ఎక్కువ నాడీ చివరలు ఉండటం వల్ల సూక్ష్మ స్పర్శను వెంటనే గుర్తించగలము.',
          Hindi: 'उंगलियों के सिरों पर घनी तंत्रिकाएँ होती हैं जिनसे हम बारीक चीज़ें और ब्रेल महसूस करते हैं।',
        },
      },
    ],
    accessibilityNote: {
      English: 'Remember: everyone has the right to safe and respectful boundaries. Talk to a trusted parent or teacher if any touch makes you uncomfortable.',
      Telugu: 'గుర్తుంచుకోండి: సురక్షితమైన, గౌరవప్రదమైన హద్దులు ప్రతి ఒక్కరి హక్కు. ఏదైనా అసౌకర్యంగా అనిపిస్తే పెద్దలకు చెప్పండి.',
      Hindi: 'याद रखें: सुरक्षित और सम्मानजनक सीमाएँ हर बच्चे का अधिकार हैं। असहज लगने पर तुरंत भरोसेमंद बड़े से बात करें।',
    },
    meta: META,
  },
];

export const HEALTH_TOPICS: HealthTopic[] = [
  {
    id: 'hygiene',
    title: { English: 'Personal Hygiene', Telugu: 'వ్యక్తిగత పరిశుభ్రత', Hindi: 'व्यक्तिगत स्वच्छता' },
    summary: {
      English: 'Daily bathing, clean clothes, and trimmed nails keep skin fresh and stop germs from spreading.',
      Telugu: 'రోజూ స్నానం, శుభ్రమైన దుస్తులు మరియు కత్తిరించిన గోళ్లు చర్మాన్ని ఆరోగ్యంగా, క్రిముల నుండి దూరంగా ఉంచుతాయి.',
      Hindi: 'रोज़ स्नान, साफ कपड़े और कटे नाखून त्वचा को स्वच्छ रखते हैं और कीटाणुओं से बचाते हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Taking a bath, combing hair, and wearing clean uniforms every day helps you feel fresh and ready to learn.',
        Telugu: 'రోజూ స్నానం చేసి, జుట్టు దువ్వుకుని, శుభ్రమైన దుస్తులు వేసుకుంటే ఉత్సాహంగా ఉంటాము.',
        Hindi: 'रोज़ नहाना, कंघी करना और साफ वर्दी पहनना हमें तरोताज़ा और स्वस्थ रखता है।',
      },
      c3_4: {
        English: 'Sweat and dust collect on skin while we play. Washing daily with mild soap removes grime and keeps skin pores clean.',
        Telugu: 'ఆటల సమయంలో చర్మంపై చెమట, దుమ్ము చేరుతాయి. రోజూ సబ్బుతో స్నానం చేయడం వల్ల చర్మం శుభ్రంగా ఉంటుంది.',
        Hindi: 'खेलते समय त्वचा पर पसीना और धूल जमा होती है। रोज़ साबुन से नहाने से त्वचा साफ रहती है।',
      },
      c5_6: {
        English: 'Keeping nails trimmed prevents dirt and microbes from hiding under fingernails, and washing feet keeps skin healthy.',
        Telugu: 'గోళ్లు కత్తిరించుకోవడం వల్ల వాటి కింద మురికి, క్రిములు చేరవు; పాదాలు శుభ్రంగా కడుక్కోవడం ఆరోగ్యకరం.',
        Hindi: 'नाखून छोटे रखने से उनके नीचे गंदगी और कीटाणु जमा नहीं होते, और साफ कपड़े त्वचा को स्वस्थ रखते हैं।',
      },
      c7_8: {
        English: 'During growth years, sweat and oil glands become more active—daily bathing, clean cotton clothes, and gentle face washing support healthy skin.',
        Telugu: 'పెరుగుతున్న వయసులో స్వేద, తైల గ్రంథులు చురుకుగా ఉంటాయి—రోజూ స్నానం మరియు శుభ్రమైన దుస్తులు చర్మ ఆరోగ్యాన్ని కాపాడుతాయి.',
        Hindi: 'किशोरावस्था में पसीने व तैल ग्रंथियाँ सक्रिय होती हैं—नियमित स्नान और स्वच्छ सूती कपड़े त्वचा के लिए उत्तम हैं।',
      },
      c9_10: {
        English: 'Consistent personal hygiene lowers surface pathogen load, supports intact skin barrier function, and prevents common dermatological and communicable infections.',
        Telugu: 'క్రమమైన వ్యక్తిగత పరిశుభ్రత చర్మ రక్షణ పొరను బలంగా ఉంచి అంటువ్యాధుల ప్రమాదాన్ని తగ్గిస్తుంది.',
        Hindi: 'नियमित स्वच्छता त्वचा अवरोध को मजबूत रखती है और संक्रामक रोगों का जोखिम कम करती है।',
      },
    },
    dailyHabits: [
      { English: 'Bathe daily with clean water and soap', Telugu: 'రోజూ శుభ్రమైన నీరు, సబ్బుతో స్నానం చేయండి', Hindi: 'रोज़ साफ पानी और साबुन से नहाएँ' },
      { English: 'Keep fingernails and toenails short and clean', Telugu: 'చేతి, కాలి గోళ్లను చిన్నగా, శుభ్రంగా ఉంచండి', Hindi: 'हाथ व पैर के नाखून साफ और छोटे रखें' },
      { English: 'Wear freshly washed clothes and socks', Telugu: 'శుభ్రంగా ఉతికిన దుస్తులు, సాక్స్ వేసుకోండి', Hindi: 'साफ धुले कपड़े और मोज़े पहनें' },
    ],
    scienceReason: {
      English: 'Clean skin acts as our first natural defense barrier against harmful microbes.',
      Telugu: 'శుభ్రమైన చర్మం హానికరమైన సూక్ష్మజీవుల నుండి మన మొదటి సహజ రక్షణ కవచం.',
      Hindi: 'स्वच्छ त्वचा हानिकारक रोगाणुओं के विरुद्ध हमारी पहली प्राकृतिक सुरक्षा दीवार है।',
    },
    quizTip: {
      English: 'Remember: trimmed nails leave no hiding place for dirt and germs.',
      Telugu: 'గుర్తుంచుకోండి: చిన్న గోళ్ల కింద మురికి, క్రిములు చేరలేవు.',
      Hindi: 'याद रखें: छोटे नाखूनों के नीचे गंदगी और कीटाणु नहीं छिप सकते।',
    },
    meta: META,
  },
  {
    id: 'handwashing',
    title: { English: 'Handwashing', Telugu: 'చేతులు కడుక్కోవడం', Hindi: 'हाथ धोना' },
    summary: {
      English: 'Washing hands with soap and clean water for at least 20 seconds removes germs before eating and after restroom use.',
      Telugu: 'తినడానికి ముందు, టాయిలెట్ తర్వాత కనీసం 20 సెకన్లు సబ్బుతో చేతులు కడుక్కోవడం క్రిములను తొలగిస్తుంది.',
      Hindi: 'खाने से पहले और शौचालय के बाद कम से कम 20 सेकंड साबुन से हाथ धोना कीटाणु दूर करता है।',
    },
    explanation: {
      c1_2: {
        English: 'Wash palms, backs of hands, between fingers, and thumbs with soap while counting slowly to 20!',
        Telugu: '20 వరకు నెమ్మదిగా లెక్కిస్తూ అరచేతులు, వేళ్ల మధ్య, బొటనవేళ్లను సబ్బుతో శుభ్రంగా కడుక్కోండి!',
        Hindi: '20 तक धीरे गिनते हुए हथेली, उंगलियों के बीच और अंगूठे को साबुन से अच्छी तरह धोएँ!',
      },
      c3_4: {
        English: 'Always wash hands before eating, after using the toilet, after playing outside, and after coughing or sneezing.',
        Telugu: 'తినే ముందు, టాయిలెట్ తర్వాత, బయట ఆడుకున్నాక, తుమ్మిన తర్వాత తప్పక చేతులు కడుక్కోవాలి.',
        Hindi: 'खाने से पहले, शौचालय के बाद, खेलकर आने पर और छींकने-खाँसने के बाद हमेशा हाथ धोएँ।',
      },
      c5_6: {
        English: 'Plain water rinses dust, but soap breaks down oily films that hold invisible bacteria and viruses onto skin.',
        Telugu: 'నీరు దుమ్మును కడుగుతుంది, కానీ సబ్బు చర్మంపై క్రిములను అంటిపెట్టి ఉంచే జిడ్డు పొరను తొలగిస్తుంది.',
        Hindi: 'सादा पानी धूल हटाता है, जबकि साबुन त्वचा पर चिपके कीटाणुओं की तैलीय परत को तोड़कर बाहर बहा देता है।',
      },
      c7_8: {
        English: 'Soap molecules are amphiphilic—one end binds oily viral envelopes and dirt while the other binds water, washing pathogens safely away.',
        Telugu: 'సబ్బు అణువుల ఒక చివర క్రిముల జిడ్డు పొరను, మరొక చివర నీటిని పట్టుకుని వ్యాధికారకాలను కడిగివేస్తాయి.',
        Hindi: 'साबुन के अणु एक सिरे से कीटाणुओं की वसा परत और दूसरे से पानी को जोड़कर उन्हें सुरक्षित धो देते हैं।',
      },
      c9_10: {
        English: 'Proper 20-second handwashing with soap interrupts fecal-oral and fomite transmission pathways, significantly reducing diarrheal and respiratory illnesses.',
        Telugu: '20 సెకన్ల సబ్బుతో చేతుల శుభ్రత ఉదర మరియు శ్వాసకోశ అంటువ్యాధుల వ్యాప్తిని గణనీయంగా తగ్గిస్తుంది.',
        Hindi: 'साबुन से 20 सेकंड हाथ धोना संक्रामक और श्वसन रोगों के संचरण चक्र को प्रभावी ढंग से तोड़ता है।',
      },
    },
    dailyHabits: [
      { English: 'Wash with soap for 20 seconds before every meal', Telugu: 'ప్రతి భోజనానికి ముందు 20 సెకన్లు సబ్బుతో కడుక్కోండి', Hindi: 'हर भोजन से पहले 20 सेकंड साबुन से हाथ धोएँ' },
      { English: 'Scrub between fingers, thumbs, and under nails', Telugu: 'వేళ్ల మధ్య, బొటనవేళ్లు, గోళ్ల కింద శుభ్రం చేయండి', Hindi: 'उंगलियों के बीच, अंगूठे और नाखूनों के नीचे रगड़ें' },
      { English: 'Dry hands with a clean towel or air dry', Telugu: 'శుభ్రమైన తువ్వాలుతో తుడుచుకోండి', Hindi: 'साफ तौलिए से हाथ सुखाएँ' },
    ],
    scienceReason: {
      English: 'Soap lifts microscopic germs and oils off skin much better than water alone.',
      Telugu: 'నీటి కంటే సబ్బు సూక్ష్మ క్రిములను, జిడ్డును చాలా మెరుగ్గా తొలగిస్తుంది.',
      Hindi: 'केवल पानी की तुलना में साबुन सूक्ष्म कीटाणुओं और गंदगी को कहीं बेहतर हटाता है।',
    },
    quizTip: {
      English: 'Remember the golden number: at least 20 seconds with soap and clean water.',
      Telugu: 'గుర్తుంచుకోండి: కనీసం 20 సెకన్లు సబ్బు మరియు శుభ్రమైన నీటితో కడుక్కోవాలి.',
      Hindi: 'याद रखें: साबुन और साफ पानी से कम से कम 20 सेकंड हाथ धोना चाहिए।',
    },
    meta: META,
  },
  {
    id: 'dental',
    title: { English: 'Dental Care', Telugu: 'దంత సంరక్షణ', Hindi: 'दाँतों की देखभाल' },
    summary: {
      English: 'Brushing twice a day for 2 minutes and rinsing after meals protects tooth enamel and gums.',
      Telugu: 'రోజుకు రెండుసార్లు 2 నిమిషాలు బ్రష్ చేయడం, తిన్నాక నోరు పుక్కిలించడం దంతాలను, చిగుళ్లను కాపాడుతుంది.',
      Hindi: 'दिन में दो बार 2 मिनट ब्रश करना और भोजन के बाद कुल्ला करना दाँतों व मसूड़ों की रक्षा करता है।',
    },
    explanation: {
      c1_2: {
        English: 'Brush your teeth gently every morning and before bed so your smile stays bright and strong.',
        Telugu: 'ప్రతి ఉదయం మరియు రాత్రి పడుకునే ముందు నెమ్మదిగా బ్రష్ చేస్తే మీ దంతాలు బలంగా ఉంటాయి.',
        Hindi: 'रोज़ सुबह और रात सोने से पहले धीरे-धीरे ब्रश करें ताकि आपके दाँत मजबूत और चमकदार रहें।',
      },
      c3_4: {
        English: 'Rinse your mouth with clean water after eating sweets or meals so sticky bits do not stay on your teeth.',
        Telugu: 'భోజనం లేదా తీపి తిన్న తర్వాత శుభ్రమైన నీటితో నోరు పుక్కిలిస్తే ఆహార కణాలు దంతాలపై నిలవవు.',
        Hindi: 'मीठा या भोजन खाने के बाद साफ पानी से कुल्ला करें ताकि दाँतों पर कण न चिपकें।',
      },
      c5_6: {
        English: 'Oral bacteria feed on leftover sugars and make acids that slowly weaken enamel, causing cavities—brushing removes plaque safely.',
        Telugu: 'నోటిలోని బ్యాక్టీరియా చక్కెరను ఆమ్లంగా మార్చి ఎనామెల్‌ను బలహీనపరుస్తుంది—బ్రషింగ్ ఆ పొరను తొలగిస్తుంది.',
        Hindi: 'मुँह के जीवाणु बची शर्करा से अम्ल बनाते हैं जो इनेमल को नुकसान पहुँचाता है—ब्रश करने से प्लाक हटता है।',
      },
      c7_8: {
        English: 'Soft-bristled brushing with fluoride toothpaste, cleaning the tongue gently, and limiting sugary snacks protect both enamel and gums.',
        Telugu: 'మృదువైన బ్రష్, ఫ్లోరైడ్ టూత్‌పేస్ట్ మరియు చక్కెర తక్కువగా తీసుకోవడం దంత ఆరోగ్యాన్ని కాపాడుతాయి.',
        Hindi: 'नरम ब्रश, फ्लोराइड टूथपेस्ट, जीभ की सफाई और मीठे स्नैक्स कम खाना दाँतों व मसूड़ों को स्वस्थ रखता है।',
      },
      c9_10: {
        English: 'Preventing acid-induced enamel demineralization requires twice-daily plaque disruption, post-meal rinsing, and periodic preventive dental checkups.',
        Telugu: 'ఆమ్లాల వల్ల ఎనామెల్ క్షీణతను అరికట్టడానికి రోజుకు రెండుసార్లు బ్రషింగ్ మరియు క్రమమైన దంత పరీక్షలు అవసరం.',
        Hindi: 'अम्ल से इनेमल क्षरण रोकने के लिए दिन में दो बार सफाई, कुल्ला और नियमित दंत जाँच आवश्यक है।',
      },
    },
    dailyHabits: [
      { English: 'Brush morning and night for 2 full minutes', Telugu: 'ఉదయం, రాత్రి 2 నిమిషాల పాటు బ్రష్ చేయండి', Hindi: 'सुबह और रात पूरे 2 मिनट ब्रश करें' },
      { English: 'Rinse mouth with water after snacks and meals', Telugu: 'తిన్న తర్వాత నీటితో నోరు పుక్కిలించండి', Hindi: 'खाने के बाद साफ पानी से कुल्ला करें' },
      { English: 'Replace your toothbrush every 3–4 months', Telugu: 'ప్రతి 3–4 నెలలకు బ్రష్ మార్చండి', Hindi: 'हर 3–4 महीने में टूथब्रश बदलें' },
    ],
    scienceReason: {
      English: 'Removing food residue stops plaque bacteria from producing enamel-damaging acid.',
      Telugu: 'ఆహార కణాలను తొలగిస్తే బ్యాక్టీరియా ఎనామెల్‌ను దెబ్బతీసే ఆమ్లాన్ని తయారుచేయలేవు.',
      Hindi: 'भोजन के अवशेष हटने से जीवाणु दाँतों को नुकसान पहुँचाने वाला अम्ल नहीं बना पाते।',
    },
    quizTip: {
      English: 'Brush twice daily—especially before sleeping at night.',
      Telugu: 'రోజుకు రెండుసార్లు—ముఖ్యంగా రాత్రి నిద్రకు ముందు తప్పక బ్రష్ చేయాలి.',
      Hindi: 'दिन में दो बार—विशेष रूप से रात सोने से पहले ब्रश करना आवश्यक है।',
    },
    meta: META,
  },
  {
    id: 'nutrition',
    title: { English: 'Balanced Nutrition', Telugu: 'సమతుల్య పోషకాహారం', Hindi: 'संतुलित पोषण' },
    summary: {
      English: 'Eating colorful grains, dals/proteins, vegetables, fruits, and healthy fats fuels growing bodies and brains.',
      Telugu: 'ధాన్యాలు, పప్పులు, కూరగాయలు, పండ్లు మరియు మంచి కొవ్వులు పెరిగే శరీరానికి, మెదడుకు శక్తినిస్తాయి.',
      Hindi: 'अनाज, दालें, रंग-बिरंगी सब्जियाँ, फल और स्वस्थ वसा बढ़ते शरीर व मस्तिष्क को ऊर्जा देते हैं।',
    },
    explanation: {
      c1_2: {
        English: 'A rainbow plate of rice or roti, dal, colorful vegetables, and fruit helps you grow tall and stay active.',
        Telugu: 'అన్నం లేదా రొట్టె, పప్పు, రంగురంగుల కూరగాయలు, పండ్లతో కూడిన భోజనం మిమ్మల్ని బలంగా పెంచుతుంది.',
        Hindi: 'रोटी-चावल, दाल, रंग-बिरंगी सब्जियों और फलों की थाली आपको मजबूत और फुर्तीला बनाती है।',
      },
      c3_4: {
        English: 'Carbohydrates give energy, proteins build muscles, and vitamins and minerals from fruits and greens protect us from falling sick.',
        Telugu: 'కార్బోహైడ్రేట్లు శక్తిని, ప్రోటీన్లు కండరాల పెరుగుదలను, విటమిన్లు మరియు ఖనిజాలు వ్యాధుల నుండి రక్షణనిస్తాయి.',
        Hindi: 'कार्बोहाइड्रेट ऊर्जा देते हैं, प्रोटीन शरीर बढ़ाते हैं और विटामिन-खनिज बीमारियों से बचाते हैं।',
      },
      c5_6: {
        English: 'A balanced diet includes all five nutrient groups plus fiber and water, while keeping very sugary or ultra-processed snacks occasional.',
        Telugu: 'సమతుల్య ఆహారంలో ఐదు పోషక వర్గాలతో పాటు పీచుపదార్థం, నీరు ఉంటాయి; జంక్ ఫుడ్ తగ్గించాలి.',
        Hindi: 'संतुलित आहार में सभी पोषक तत्व, रेशा और पानी शामिल हैं; अत्यधिक पैकेट बंद जंक फूड से बचना चाहिए।',
      },
      c7_8: {
        English: 'Iron (leafy greens, jaggery, legumes) supports hemoglobin, calcium (milk, ragi, sesame) strengthens bones, and Vitamin C aids iron absorption.',
        Telugu: 'ఇనుము (ఆకుకూరలు, పప్పులు) రక్తానికి, కాల్షియం (పాలు, రాగి) ఎముకలకు, విటమిన్-సి రోగనిరోధక శక్తికి తోడ్పడతాయి.',
        Hindi: 'आयरन (हरी पत्तेदार सब्जियाँ) रक्त के लिए, कैल्शियम (दूध, रागी) हड्डियों के लिए और विटामिन C अवशोषण में सहायक है।',
      },
      c9_10: {
        English: 'Macronutrients (carbohydrates, proteins, lipids) and micronutrients (vitamins, minerals) sustain cellular respiration, enzyme catalysis, tissue synthesis, and immune competence.',
        Telugu: 'స్థూల మరియు సూక్ష్మ పోషకాలు కణ శ్వాసక్రియ, కణజాల నిర్మాణం మరియు రోగనిరోధక వ్యవస్థను సమర్థంగా నడిపిస్తాయి.',
        Hindi: 'वृहद और सूक्ष्म पोषक तत्व कोशिकीय श्वसन, ऊतक निर्माण और प्रतिरक्षा प्रणाली को सशक्त बनाते हैं।',
      },
    },
    dailyHabits: [
      { English: 'Include grains, protein (dal/eggs/nuts), and vegetables daily', Telugu: 'ప్రతిరోజూ ధాన్యాలు, పప్పులు/ప్రోటీన్, కూరగాయలు తినండి', Hindi: 'प्रतिदिन अनाज, प्रोटीन (दाल/मेवे) और सब्जियाँ खाएँ' },
      { English: 'Eat at least 1–2 seasonal fresh fruits every day', Telugu: 'రోజూ కనీసం 1–2 తాజా పండ్లు తినండి', Hindi: 'रोज़ 1–2 ताज़े मौसमी फल खाएँ' },
      { English: 'Never skip breakfast before school', Telugu: 'బడికి వెళ్లే ముందు అల్పాహారం తప్పక తినండి', Hindi: 'स्कूल जाने से पहले पौष्टिक नाश्ता ज़रूर करें' },
    ],
    scienceReason: {
      English: 'No single food contains every nutrient—variety gives cells every building block they need.',
      Telugu: 'ఏ ఒక్క ఆహారంలోనూ అన్ని పోషకాలు ఉండవు—వైవిధ్యమైన ఆహారం శరీరానికి అన్ని పోషకాలను అందిస్తుంది.',
      Hindi: 'किसी एक भोजन में सभी पोषक तत्व नहीं होते—विविध आहार शरीर की सभी जरूरतें पूरी करता है।',
    },
    quizTip: {
      English: 'Proteins are body-building nutrients; carbohydrates are energy-giving nutrients.',
      Telugu: 'ప్రోటీన్లు శరీర నిర్మాణానికి; కార్బోహైడ్రేట్లు శక్తినివ్వడానికి తోడ్పడతాయి.',
      Hindi: 'प्रोटीन शरीर-निर्माण के और कार्बोहाइड्रेट ऊर्जा देने वाले पोषक तत्व हैं।',
    },
    meta: META,
  },
  {
    id: 'exercise',
    title: { English: 'Daily Exercise & Play', Telugu: 'రోజువారీ వ్యాయామం & ఆటలు', Hindi: 'दैनिक व्यायाम और खेल' },
    summary: {
      English: 'Active movement strengthens the heart, lungs, bones, and muscles while lifting mood and concentration.',
      Telugu: 'చురుకైన ఆటలు మరియు వ్యాయామం గుండె, ఊపిరితిత్తులు, ఎముకలు, కండరాలను బలపరిచి ఏకాగ్రతను పెంచుతాయి.',
      Hindi: 'सक्रिय खेल और व्यायाम हृदय, फेफड़े, हड्डियों व मांसपेशियों को मजबूत करते हैं और एकाग्रता बढ़ाते हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Running, skipping, yoga, and outdoor games make your heart, arms, and legs grow strong and happy!',
        Telugu: 'పరిగెత్తడం, స్కిప్పింగ్, యోగా మరియు ఆటలు మీ గుండె, చేతులు, కాళ్లను బలంగా ఉంచుతాయి!',
        Hindi: 'दौड़ना, रस्सी कूदना, योग और खेल आपके हृदय, हाथ व पैरों को मजबूत और खुश रखते हैं!',
      },
      c3_4: {
        English: 'Aim for about 60 minutes of active play, walking, cycling, or sports every day, with warm-up stretches first.',
        Telugu: 'రోజూ సుమారు 60 నిమిషాలు ఆటలు, నడక లేదా వ్యాయామం చేయడం ఆరోగ్యానికి చాలా మంచిది.',
        Hindi: 'प्रतिदिन लगभग 60 मिनट सक्रिय खेल, पैदल चलना, साइकिल या व्यायाम करना स्वस्थ विकास के लिए उत्तम है।',
      },
      c5_6: {
        English: 'During exercise, the heart beats faster and lungs breathe deeper so muscles receive extra oxygen and grow stronger over time.',
        Telugu: 'వ్యాయామంలో గుండె వేగంగా కొట్టుకుని, ఊపిరితిత్తులు ఎక్కువ ఆక్సిజన్ అందించి కండరాలను బలపరుస్తాయి.',
        Hindi: 'व्यायाम के दौरान हृदय तेज धड़कता है और फेफड़े अधिक ऑक्सीजन पहुँचाकर मांसपेशियों को मजबूत बनाते हैं।',
      },
      c7_8: {
        English: 'Weight-bearing activities build bone density, aerobic play boosts cardiovascular endurance, and stretching improves joint flexibility.',
        Telugu: 'వ్యాయామం ఎముకల సాంద్రతను, గుండె సహనశక్తిని మరియు కీళ్ల వంపును మెరుగుపరుస్తుంది.',
        Hindi: 'खेल और व्यायाम हड्डियों का घनत्व, हृदय क्षमता और जोड़ों का लचीलापन बढ़ाते हैं।',
      },
      c9_10: {
        English: 'Regular physical activity increases stroke volume, improves insulin sensitivity, releases mood-supporting endorphins, and enhances cognitive memory consolidation.',
        Telugu: 'క్రమమైన వ్యాయామం గుండె సామర్థ్యాన్ని, ఇన్సులిన్ పనితీరును మరియు జ్ఞాపకశక్తిని మెరుగుపరుస్తుంది.',
        Hindi: 'नियमित व्यायाम हृदय क्षमता, इंसुलिन संवेदनशीलता, मानसिक स्वास्थ्य और स्मरण शक्ति को बेहतर बनाता है।',
      },
    },
    dailyHabits: [
      { English: 'Play or exercise actively for ~60 minutes daily', Telugu: 'రోజూ సుమారు 60 నిమిషాలు చురుకుగా ఆడుకోండి', Hindi: 'प्रतिदिन लगभग 60 मिनट सक्रिय खेल या व्यायाम करें' },
      { English: 'Warm up before sports and stretch gently after', Telugu: 'ఆటలకు ముందు వార్మప్, తర్వాత స్ట్రెచింగ్ చేయండి', Hindi: 'खेल से पहले वार्मअप और बाद में हल्की स्ट्रेचिंग करें' },
      { English: 'Take movement breaks during long study sessions', Telugu: 'ఎక్కువసేపు చదివేటప్పుడు చిన్న నడక విరామాలు తీసుకోండి', Hindi: 'लंबी पढ़ाई के बीच थोड़े समय चलकर ब्रेक लें' },
    ],
    scienceReason: {
      English: 'Active movement signals bones and muscles to grow denser and keeps circulation brisk.',
      Telugu: 'చురుకైన కదలిక ఎముకలు, కండరాలు బలంగా పెరగడానికి మరియు రక్తప్రసరణ మెరుగవడానికి తోడ్పడుతుంది.',
      Hindi: 'सक्रिय व्यायाम हड्डियों व मांसपेशियों को मजबूत बनाता है और रक्त संचार को बेहतर रखता है।',
    },
    quizTip: {
      English: 'Both your heart and lungs get stronger when you stay physically active.',
      Telugu: 'శారీరక చురుకుదనం గుండె మరియు ఊపిరితిత్తులు రెండింటినీ బలపరుస్తుంది.',
      Hindi: 'शारीरिक सक्रियता से हृदय और फेफड़े दोनों मजबूत होते हैं।',
    },
    meta: META,
  },
  {
    id: 'sleep',
    title: { English: 'Restful Sleep', Telugu: 'తగినంత నిద్ర', Hindi: 'पर्याप्त और गहरी नींद' },
    summary: {
      English: 'Quality sleep lets the brain store lessons in memory and lets the body grow and repair cells.',
      Telugu: 'మంచి నిద్ర మెదడు పాఠాలను జ్ఞాపకశక్తిలో నిల్వ చేసుకోవడానికి, శరీరం పెరగడానికి సహాయపడుతుంది.',
      Hindi: 'अच्छी नींद मस्तिष्क को पाठ याद रखने और शरीर को बढ़ने व कोशिकाओं की मरम्मत करने में मदद करती है।',
    },
    explanation: {
      c1_2: {
        English: 'Going to bed on time gives your body and brain time to recharge so you wake up cheerful for school.',
        Telugu: 'సమయానికి నిద్రపోవడం వల్ల మీ శరీరం, మెదడు తిరిగి శక్తిని పొంది ఉదయం ఉత్సాహంగా నిద్రలేస్తారు.',
        Hindi: 'समय पर सोने से शरीर और मस्तिष्क को आराम मिलता है और सुबह आप ताज़गी से उठते हैं।',
      },
      c3_4: {
        English: 'School-age children need about 9 to 11 hours of sleep each night. Turning off screens before bed helps you fall asleep peacefully.',
        Telugu: 'పాఠశాల పిల్లలకు రాత్రి 9 నుండి 11 గంటల నిద్ర అవసరం. నిద్రకు ముందు స్క్రీన్లు ఆపివేయడం మంచిది.',
        Hindi: 'स्कूली बच्चों को रात में 9 से 11 घंटे की नींद चाहिए। सोने से पहले स्क्रीन बंद रखना लाभकारी है।',
      },
      c5_6: {
        English: 'While you sleep, your body releases growth hormone to build bones and muscles, and your brain organizes everything you studied.',
        Telugu: 'నిద్రలో శరీరం పెరుగుదల హార్మోన్‌ను విడుదల చేస్తుంది మరియు మెదడు మీరు చదివిన పాఠాలను భద్రపరుస్తుంది.',
        Hindi: 'नींद के दौरान शरीर वृद्धि हार्मोन छोड़ता है और मस्तिष्क पढ़े गए पाठों को स्मृति में संजोता है।',
      },
      c7_8: {
        English: 'Teens (Classes 7–10) still need 8–10 hours of sleep; regular sleep schedules support attention, mood, and immune strength.',
        Telugu: '7–10 తరగతుల విద్యార్థులకు 8–10 గంటల నిద్ర అవసరం; క్రమమైన నిద్ర ఏకాగ్రతను, రోగనిరోధక శక్తిని పెంచుతుంది.',
        Hindi: 'किशोरों को 8–10 घंटे की नींद चाहिए; नियमित समय पर सोने से एकाग्रता और रोग-प्रतिरोधक क्षमता बढ़ती है।',
      },
      c9_10: {
        English: 'Circadian melatonin rhythms coordinate NREM and REM sleep cycles crucial for synaptic memory consolidation, tissue repair, and metabolic regulation.',
        Telugu: 'సర్కేడియన్ లయలు మరియు NREM/REM నిద్ర చక్రాలు జ్ఞాపకశక్తి స్థిరీకరణ మరియు కణజాల మరమ్మతుకు కీలకం.',
        Hindi: 'सर्कैडियन लय और गहरी नींद चक्र स्मृति संचयन, ऊतक मरम्मत और चयापचय संतुलन के लिए आवश्यक हैं।',
      },
    },
    dailyHabits: [
      { English: 'Sleep at a consistent bedtime every night', Telugu: 'ప్రతిరోజూ ఒకే సమయానికి నిద్రపోండి', Hindi: 'हर रात एक निश्चित समय पर सोएँ' },
      { English: 'Keep phones and bright screens off 30–60 minutes before sleep', Telugu: 'నిద్రకు 30–60 నిమిషాల ముందు స్క్రీన్లు ఆపివేయండి', Hindi: 'सोने से 30–60 मिनट पहले मोबाइल व स्क्रीन बंद रखें' },
      { English: 'Keep the sleeping space dark, calm, and airy', Telugu: 'నిద్రించే గదిని ప్రశాంతంగా, గాలి వచ్చేలా ఉంచండి', Hindi: 'सोने का कमरा शांत, अंधेरा और हवादार रखें' },
    ],
    scienceReason: {
      English: 'During deep sleep, the brain consolidates learning and the body performs peak growth and repair.',
      Telugu: 'గాఢ నిద్రలో మెదడు నేర్చుకున్నది భద్రపరుస్తుంది మరియు శరీర మరమ్మతు జరుగుతుంది.',
      Hindi: 'गहरी नींद में मस्तिष्क सीखे पाठ पक्के करता है और शरीर की वृद्धि व मरम्मत होती है।',
    },
    quizTip: {
      English: 'Sleep is when your brain organizes new memories from school!',
      Telugu: 'బడిలో నేర్చుకున్న విషయాలను మెదడు నిద్రలోనే జ్ఞాపకంగా నిల్వ చేస్తుంది!',
      Hindi: 'नींद के समय ही मस्तिष्क स्कूल में सीखी गई बातें स्मृति में सहेजता है!',
    },
    meta: META,
  },
  {
    id: 'hydration',
    title: { English: 'Clean Water & Hydration', Telugu: 'శుభ్రమైన నీరు (హైడ్రేషన్)', Hindi: 'स्वच्छ जल और जलयोजन' },
    summary: {
      English: 'Drinking safe, clean water throughout the day supports blood flow, digestion, kidneys, and temperature control.',
      Telugu: 'రోజంతా శుభ్రమైన నీరు తాగడం రక్తప్రసరణ, జీర్ణక్రియ, మూత్రపిండాలు మరియు శరీర ఉష్ణోగ్రతకు తోడ్పడుతుంది.',
      Hindi: 'दिन भर साफ पानी पीना रक्त प्रवाह, पाचन, गुर्दों और शरीर का तापमान संतुलित रखता है।',
    },
    explanation: {
      c1_2: {
        English: 'Just like plants need water to stay green, your body needs clean drinking water all day—especially on warm days.',
        Telugu: 'మొక్కలకు నీరు అవసరమైనట్లే మీ శరీరానికి కూడా రోజంతా శుభ్రమైన నీరు అవసరం.',
        Hindi: 'जैसे पौधों को पानी चाहिए, वैसे ही आपके शरीर को दिन भर साफ पानी की जरूरत होती है।',
      },
      c3_4: {
        English: 'More than half of your body weight is water! Carry a clean water bottle to school and sip water regularly.',
        Telugu: 'మీ శరీర బరువులో సగానికి పైగా నీరే! బడికి శుభ్రమైన నీటి బాటిల్ తీసుకెళ్లి తరచూ తాగండి.',
        Hindi: 'आपके शरीर का आधे से अधिक हिस्सा पानी है! स्कूल में साफ पानी की बोतल रखें और नियमित पिएँ।',
      },
      c5_6: {
        English: 'Water helps saliva soften food, keeps blood flowing smoothly, lets kidneys flush waste, and cools you through sweat.',
        Telugu: 'నీరు జీర్ణక్రియకు, రక్త ప్రవాహానికి, మూత్రపిండాల శుభ్రతకు మరియు చెమట ద్వారా శరీరం చల్లబడటానికి సహాయపడుతుంది.',
        Hindi: 'पानी भोजन पचाने, रक्त प्रवाह, गुर्दों की सफाई और पसीने से शरीर ठंडा रखने में मदद करता है।',
      },
      c7_8: {
        English: 'Even mild dehydration can cause tiredness or difficulty focusing; plain clean water is healthier than sugary fizzy drinks.',
        Telugu: 'కొద్దిగా నీటి లోపం కూడా అలసట, ఏకాగ్రత లోపాన్ని కలిగిస్తుంది; చక్కెర పానీయాల కంటే శుభ్రమైన నీరే ఉత్తమం.',
        Hindi: 'हल्की पानी की कमी से भी थकान व एकाग्रता में कमी होती है; मीठे कोल्ड ड्रिंक्स से बेहतर सादा साफ पानी है।',
      },
      c9_10: {
        English: 'Intracellular and extracellular water serves as the biological solvent for metabolic reactions, thermoregulation, and renal osmoregulation.',
        Telugu: 'జీవ రసాయన చర్యలకు, ఉష్ణ నియంత్రణకు మరియు మూత్రపిండాల పనితీరుకు నీరు ప్రధాన ద్రావణిగా పనిచేస్తుంది.',
        Hindi: 'जल शरीर की सभी जैव-रासायनिक क्रियाओं, ताप-नियमन और परासरण संतुलन का प्रमुख माध्यम है।',
      },
    },
    dailyHabits: [
      { English: 'Sip clean, safe water regularly through the school day', Telugu: 'బడి సమయంలో తరచుగా శుభ్రమైన నీరు తాగండి', Hindi: 'स्कूल के दौरान नियमित साफ पानी पिएँ' },
      { English: 'Drink extra water after outdoor sports and in summer', Telugu: 'ఆటల తర్వాత మరియు వేసవిలో అదనపు నీరు తాగండి', Hindi: 'खेलने के बाद और गर्मी में थोड़ा अधिक पानी पिएँ' },
      { English: 'Choose plain water over sugary packaged sodas', Telugu: 'చక్కెర సోడాల బదులు శుభ్రమైన నీటిని ఎంచుకోండి', Hindi: 'मीठे सोडा के बजाय सादा साफ पानी चुनें' },
    ],
    scienceReason: {
      English: 'Every cell, blood vessel, and kidney filter relies on adequate water to function smoothly.',
      Telugu: 'ప్రతి కణం, రక్తనాళం మరియు మూత్రపిండం సక్రమంగా పనిచేయడానికి తగినంత నీరు అవసరం.',
      Hindi: 'हर कोशिका, रक्त वाहिका और गुर्दे के सुचारु कार्य के लिए पर्याप्त जल आवश्यक है।',
    },
    quizTip: {
      English: 'Clean plain water is the healthiest everyday drink for your body.',
      Telugu: 'శుభ్రమైన సాదా నీరే శరీరానికి అత్యంత ఆరోగ్యకరమైన పానీయం.',
      Hindi: 'सादा स्वच्छ पानी शरीर के लिए सबसे उत्तम दैनिक पेय है।',
    },
    meta: META,
  },
  {
    id: 'posture',
    title: { English: 'Healthy Posture', Telugu: 'సరైన శరీర భంగిమ', Hindi: 'सही शारीरिक मुद्रा' },
    summary: {
      English: 'Sitting tall, walking straight, and wearing a school bag on both shoulders keeps the spine comfortable.',
      Telugu: 'నిటారుగా కూర్చోవడం, నడవడం మరియు బ్యాగ్ రెండు భుజాలపై వేసుకోవడం వెన్నెముకను ఆరోగ్యంగా ఉంచుతుంది.',
      Hindi: 'सीधे बैठना, सीधा चलना और दोनों कंधों पर स्कूल बैग पहनना रीढ़ को स्वस्थ रखता है।',
    },
    explanation: {
      c1_2: {
        English: 'Sit tall like a healthy tree with your back straight and shoulders relaxed when reading or writing.',
        Telugu: 'చదివేటప్పుడు, రాసేటప్పుడు వీపు నిటారుగా ఉంచి భుజాలను ప్రశాంతంగా ఉంచండి.',
        Hindi: 'पढ़ते और लिखते समय पेड़ की तरह सीधे बैठें और कंधों को आरामदायक रखें।',
      },
      c3_4: {
        English: 'Keep both feet flat on the floor when sitting at a desk, and wear both straps of your backpack so weight stays even.',
        Telugu: 'డెస్క్ వద్ద రెండు పాదాలు నేలపై ఉంచి కూర్చోండి; బ్యాగ్ బరువు సమానంగా ఉండటానికి రెండు పట్టీలు వేసుకోండి.',
        Hindi: 'डेस्क पर दोनों पैर जमीन पर रखें और वजन बराबर बाँटने के लिए बैग के दोनों पट्टे पहनें।',
      },
      c5_6: {
        English: 'Holding books or screens slightly higher prevents bending the neck forward for long periods and lets the lungs expand fully.',
        Telugu: 'పుస్తకాలు లేదా స్క్రీన్ కంటి స్థాయికి దగ్గరగా ఉంచితే మెడ నొప్పి రాదు మరియు ఊపిరితిత్తులు పూర్తిగా విస్తరిస్తాయి.',
        Hindi: 'किताब या स्क्रीन आँखों के स्तर के करीब रखने से गर्दन पर तनाव नहीं पड़ता और साँस खुलकर आती है।',
      },
      c7_8: {
        English: 'Neutral spinal alignment reduces strain on intervertebral discs and back muscles while supporting alert breathing and stamina.',
        Telugu: 'సరైన వెన్నెముక అమరిక డిస్కులు మరియు వీపు కండరాలపై ఒత్తిడిని తగ్గిస్తుంది.',
        Hindi: 'संतुलित रीढ़ की स्थिति पीठ की मांसपेशियों और डिस्क पर दबाव कम करती है।',
      },
      c9_10: {
        English: 'Ergonomic posture preserves natural cervical, thoracic, and lumbar spinal curves, minimizing musculoskeletal fatigue during study.',
        Telugu: 'సరైన భంగిమ వెన్నెముక సహజ వంపులను కాపాడి చదువు సమయంలో కండర అలసటను తగ్గిస్తుంది.',
        Hindi: 'सही एर्गोनॉमिक मुद्रा रीढ़ के प्राकृतिक वक्रों की रक्षा कर अध्ययन के समय थकान कम करती है।',
      },
    },
    dailyHabits: [
      { English: 'Sit upright with shoulders relaxed and feet supported', Telugu: 'భుజాలు ప్రశాంతంగా, వీపు నిటారుగా కూర్చోండి', Hindi: 'कंधे ढीले और पीठ सीधी रखकर बैठें' },
      { English: 'Carry school bag using both shoulder straps evenly', Telugu: 'స్కూల్ బ్యాగ్ రెండు భుజాలపై సమానంగా వేసుకోండి', Hindi: 'स्कूल बैग हमेशा दोनों कंधों पर पहनें' },
      { English: 'Stand up and stretch briefly every 30–40 minutes of study', Telugu: 'ప్రతి 30–40 నిమిషాలకు లేచి కొద్దిగా స్ట్రెచ్ చేయండి', Hindi: 'पढ़ाई के हर 30–40 मिनट बाद खड़े होकर हल्की स्ट्रेचिंग करें' },
    ],
    scienceReason: {
      English: 'Aligned vertebrae distribute upper-body weight smoothly instead of straining neck and back muscles.',
      Telugu: 'సరైన క్రమంలో ఉన్న వెన్నుపూసలు శరీర బరువును సమానంగా పంచి కండరాల ఒత్తిడిని తగ్గిస్తాయి.',
      Hindi: 'सीधी रीढ़ शरीर के भार को समान बाँटती है जिससे गर्दन व पीठ की मांसपेशियों पर जोर नहीं पड़ता।',
    },
    quizTip: {
      English: 'Using both straps of a backpack prevents uneven pull on your spine.',
      Telugu: 'బ్యాగ్ రెండు పట్టీలు వేసుకోవడం వెన్నెముకపై అసమాన ఒత్తిడిని నివారిస్తుంది.',
      Hindi: 'बैकपैक के दोनों पट्टे पहनने से रीढ़ पर असमान खिंचाव नहीं पड़ता।',
    },
    meta: META,
  },
  {
    id: 'prevention',
    title: { English: 'Basic Disease Prevention', Telugu: 'వ్యాధుల నివారణ', Hindi: 'रोगों से बचाव' },
    summary: {
      English: 'Simple everyday habits—clean water, covering coughs, mosquito control, and school vaccinations—protect everyone.',
      Telugu: 'శుభ్రమైన నీరు, దగ్గినప్పుడు మోచేయి అడ్డుపెట్టడం, దోమల నివారణ మరియు టీకాలు అందరినీ రక్షిస్తాయి.',
      Hindi: 'साफ पानी, खाँसते समय कोहनी ढँकना, मच्छरों से बचाव और टीकाकरण सभी को सुरक्षित रखते हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Cover your mouth and nose with your bent elbow when you cough or sneeze so germs do not fly to friends.',
        Telugu: 'దగ్గినప్పుడు లేదా తుమ్మినప్పుడు మీ మడిచిన మోచేతిని అడ్డుపెడితే క్రిములు స్నేహితులకు వ్యాపించవు.',
        Hindi: 'खाँसते या छींकते समय अपनी मुड़ी कोहनी से मुँह ढँकें ताकि कीटाणु दूसरों तक न फैलें।',
      },
      c3_4: {
        English: 'Drink safe water, keep food covered from flies, and do not let stagnant water collect around home where mosquitoes breed.',
        Telugu: 'శుభ్రమైన నీరు తాగాలి, ఆహారంపై మూతలు ఉంచాలి, దోమలు పెరగకుండా ఇంటి చుట్టూ నీరు నిల్వ ఉండకుండా చూడాలి.',
        Hindi: 'साफ पानी पिएँ, भोजन ढँककर रखें और घर के पास पानी जमा न होने दें ताकि मच्छर न पनपें।',
      },
      c5_6: {
        English: 'Communicable illnesses spread through dirty hands, contaminated water, air droplets, or insect vectors—hygiene and clean surroundings break the chain.',
        Telugu: 'అంటువ్యాధులు మురికి చేతులు, కలుషిత నీరు, గాలి తుంపర్లు, దోమల ద్వారా వ్యాపిస్తాయి—పరిశుభ్రత ఈ గొలుసును తెంచుతుంది.',
        Hindi: 'संक्रामक रोग गंदे हाथ, दूषित पानी, हवा की बूंदों या मच्छरों से फैलते हैं—स्वच्छता इन्हें रोकती है।',
      },
      c7_8: {
        English: 'Our immune system fights pathogens using white blood cells, and standard childhood vaccines safely train immune memory in advance.',
        Telugu: 'తెల్ల రక్త కణాలు వ్యాధికారకాలతో పోరాడుతాయి; టీకాలు రోగనిరోధక వ్యవస్థకు ముందుగానే రక్షణ శిక్షణ ఇస్తాయి.',
        Hindi: 'श्वेत रक्त कोशिकाएँ रोगाणुओं से लड़ती हैं और टीकाकरण प्रतिरक्षा प्रणाली को पहले से तैयार करता है।',
      },
      c9_10: {
        English: 'Public health prevention combines sanitation, vector control, respiratory etiquette, balanced immunity, and immunization—always seek qualified medical care if unwell.',
        Telugu: 'పారిశుధ్యం, దోమల నియంత్రణ, టీకాలు మరియు అనారోగ్యం వచ్చినప్పుడు వైద్యుని సంప్రదించడం ప్రజారోగ్య రక్షణకు ఆధారం.',
        Hindi: 'स्वच्छता, मच्छर नियंत्रण, श्वसन शिष्टाचार और टीकाकरण रोग रोकथाम के स्तंभ हैं—अस्वस्थ होने पर डॉक्टर से मिलें।',
      },
    },
    dailyHabits: [
      { English: 'Cough or sneeze into a tissue or your bent elbow', Telugu: 'దగ్గినప్పుడు టిష్యూ లేదా మడిచిన మోచేతిని అడ్డుపెట్టండి', Hindi: 'खाँसते या छींकते समय रूमाल या मुड़ी कोहनी का प्रयोग करें' },
      { English: 'Keep drinking water and cooked food cleanly covered', Telugu: 'తాగునీరు మరియు ఆహారాన్ని ఎప్పుడూ మూతలతో శుభ్రంగా ఉంచండి', Hindi: 'पीने का पानी और पका भोजन हमेशा ढँककर रखें' },
      { English: 'Tell a parent or teacher right away when you feel unwell', Telugu: 'నలతగా అనిపిస్తే వెంటనే తల్లిదండ్రులు లేదా టీచర్‌కు చెప్పండి', Hindi: 'तबीयत ठीक न लगने पर तुरंत माता-पिता या शिक्षक को बताएँ' },
    ],
    scienceReason: {
      English: 'Stopping germs from traveling through droplets, water, or insects prevents illness before it starts.',
      Telugu: 'క్రిములు గాలి, నీరు లేదా కీటకాల ద్వారా వ్యాపించకుండా అడ్డుకోవడం వ్యాధులను ముందుగానే నివారిస్తుంది.',
      Hindi: 'कीटाणुओं के पानी, हवा या मच्छरों से फैलने को रोकना बीमारी से बचाव का सबसे सरल तरीका है।',
    },
    quizTip: {
      English: 'Covering coughs with your elbow protects both your hands and your classmates.',
      Telugu: 'దగ్గినప్పుడు మోచేయి అడ్డుపెట్టడం మీ చేతులను, స్నేహితులను సురక్షితంగా ఉంచుతుంది.',
      Hindi: 'खाँसते समय कोहनी का उपयोग आपके हाथों और सहपाठियों दोनों की सुरक्षा करता है।',
    },
    meta: META,
  },
];
