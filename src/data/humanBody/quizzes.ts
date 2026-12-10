// 6 Category Quiz Banks — 72 hand-written questions plus class-band questions made from the content
// (quizGenerated.ts); 10 questions per attempt — EN/TE/HI, Classes 1–10.
// Supports mcq, identify, match, label (drag/tap), and true_false question types.

import {
  bandOf,
  BODY_BANDS,
  type AnatomyLayer,
  type BodyBand,
  type LocalizedText,
  type QuizQuestion,
  type QuizQuestionKind,
  type SectionId,
} from './types';
import { describeQuestions, hashString, modelQuestions, seededShuffle } from './quizGenerated';

function q(
  id: string,
  category: SectionId,
  kind: QuizQuestionKind,
  minBand: BodyBand,
  prompt: LocalizedText,
  options: LocalizedText[],
  correctIndex: number,
  explanation: LocalizedText,
  extra?: { targetPartId?: string; targetLayer?: AnatomyLayer; visualDescription?: LocalizedText }
): QuizQuestion {
  return {
    id,
    category,
    kind,
    minBand,
    prompt,
    options,
    correctIndex,
    explanation,
    ...extra,
  };
}

const TF_OPTIONS: LocalizedText[] = [
  { English: 'True', Telugu: 'సత్యం', Hindi: 'सही' },
  { English: 'False', Telugu: 'అసత్యం', Hindi: 'गलत' },
];

export const QUIZ_BANKS: Record<SectionId, QuizQuestion[]> = {
  external: [
    q(
      'ext_q1',
      'external',
      'identify',
      'c1_2',
      {
        English: 'Identify the highlighted body part at the top of the body that holds our brain and sense organs.',
        Telugu: 'మెదడు మరియు ఇంద్రియ అవయవాలను కలిగి ఉండే శరీర పైభాగాన్ని గుర్తించండి.',
        Hindi: 'शरीर के सबसे ऊपरी भाग की पहचान करें जिसमें मस्तिष्क और इंद्रियाँ होती हैं।',
      },
      [
        { English: 'Head', Telugu: 'తల', Hindi: 'सिर' },
        { English: 'Knee', Telugu: 'మోకాలు', Hindi: 'घुटना' },
        { English: 'Ankle', Telugu: 'చీలమండ', Hindi: 'टखना' },
        { English: 'Elbow', Telugu: 'మోచేయి', Hindi: 'कोहनी' },
      ],
      0,
      {
        English: 'The head sits on the neck and holds the brain, eyes, ears, nose, and mouth.',
        Telugu: 'తల మెడపై ఉండి మెదడు, కళ్ళు, చెవులు, ముక్కు, నోటిని కలిగి ఉంటుంది.',
        Hindi: 'सिर गर्दन के ऊपर होता है और मस्तिष्क, आँख, कान, नाक व मुँह को धारण करता है।',
      },
      {
        targetPartId: 'head',
        targetLayer: 'external',
        visualDescription: {
          English: 'Highlighted region: top of the body above the neck.',
          Telugu: 'గుర్తించిన భాగం: మెడకు పైన శరీరం అగ్రభాగం.',
          Hindi: 'चिह्नित भाग: गर्दन के ऊपर शरीर का शीर्ष भाग।',
        },
      }
    ),
    q(
      'ext_q2',
      'external',
      'mcq',
      'c1_2',
      {
        English: 'Which external body part covers our entire body and lets us feel warm and cool?',
        Telugu: 'మన శరీరం మొత్తాన్ని కప్పి ఉండి వేడి, చలిని తెలియజేసే బాహ్య అవయవం ఏది?',
        Hindi: 'कौन-सा बाहरी अंग पूरे शरीर को ढँकता है और गर्मी-ठंडक महसूस कराता है?',
      },
      [
        { English: 'Skin', Telugu: 'చర్మం', Hindi: 'त्वचा' },
        { English: 'Hair', Telugu: 'జుట్టు', Hindi: 'बाल' },
        { English: 'Teeth', Telugu: 'దంతాలు', Hindi: 'दाँत' },
        { English: 'Neck', Telugu: 'మెడ', Hindi: 'गर्दन' },
      ],
      0,
      {
        English: 'Skin is the largest organ; it protects our body and senses touch and temperature.',
        Telugu: 'చర్మం శరీరంలో అతి పెద్ద అవయవం; ఇది మనల్ని రక్షిస్తూ స్పర్శ, ఉష్ణోగ్రతను తెలియజేస్తుంది.',
        Hindi: 'त्वचा शरीर का सबसे बड़ा अंग है जो सुरक्षा के साथ स्पर्श और तापमान का अनुभव कराती है।',
      }
    ),
    q(
      'ext_q3',
      'external',
      'match',
      'c1_2',
      {
        English: 'Match the body part to its main job: Which part bends in the middle of each arm?',
        Telugu: 'సరైన జతను ఎంచుకోండి: ప్రతి చేతి మధ్యలో వంగే భాగం ఏది?',
        Hindi: 'सही मिलान चुनें: हर बाँह के बीच में मुड़ने वाला भाग कौन-सा है?',
      },
      [
        { English: 'Elbow', Telugu: 'మోచేయి', Hindi: 'कोहनी' },
        { English: 'Ankle', Telugu: 'చీలమండ', Hindi: 'टखना' },
        { English: 'Shoulder', Telugu: 'భుజం', Hindi: 'कंधा' },
        { English: 'Chest', Telugu: 'ఛాతీ', Hindi: 'छाती' },
      ],
      0,
      {
        English: 'The elbow joins the upper arm and forearm like a hinge so you can bend your arm.',
        Telugu: 'మోచేయి పైచేయి, ముంజేయిని కలిపి చేతిని మడవడానికి సహాయపడుతుంది.',
        Hindi: 'कोहनी ऊपरी बाँह और अग्रबाहु को जोड़कर बाँह मोड़ने में मदद करती है।',
      }
    ),
    q(
      'ext_q4',
      'external',
      'label',
      'c1_2',
      {
        English: 'Place the right label on the lower front torso below the chest where digestive organs sit:',
        Telugu: 'ఛాతీకి కింద జీర్ణ అవయవాలు ఉండే ముందు భాగానికి సరైన లేబుల్ ఎంచుకోండి:',
        Hindi: 'छाती के नीचे पाचन अंगों वाले सामने के भाग के लिए सही लेबल चुनें:',
      },
      [
        { English: 'Abdomen', Telugu: 'ఉదరం (పొట్ట)', Hindi: 'उदर (पेट)' },
        { English: 'Back', Telugu: 'వీపు', Hindi: 'पीठ' },
        { English: 'Neck', Telugu: 'మెడ', Hindi: 'गर्दन' },
        { English: 'Wrist', Telugu: 'మణికట్టు', Hindi: 'कलाई' },
      ],
      0,
      {
        English: 'The abdomen sits below the chest and houses the stomach, liver, and intestines.',
        Telugu: 'ఉదరం ఛాతీకి కింద ఉండి కడుపు, కాలేయం, ప్రేగులను కలిగి ఉంటుంది.',
        Hindi: 'उदर छाती के नीचे होता है और आमाशय, यकृत व आँतों को धारण करता है।',
      },
      { targetPartId: 'abdomen', targetLayer: 'external' }
    ),
    q(
      'ext_q5',
      'external',
      'true_false',
      'c1_2',
      {
        English: 'True or False: Tiny hairs and moisture inside the nose help trap dust before air reaches the lungs.',
        Telugu: 'సత్యమా అసత్యమా: ముక్కు లోపలి చిన్న వెంట్రుకలు, తేమ గాలిలోని దుమ్మును ఆపుతాయి.',
        Hindi: 'सही या गलत: नाक के अंदर के छोटे बाल और नमी हवा की धूल को फेफड़ों तक जाने से रोकते हैं।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! The nose filters, warms, and moistens air on its way to the lungs.',
        Telugu: 'సత్యం! ముక్కు గాలిని శుభ్రపరచి, వెచ్చగా చేసి ఊపిరితిత్తులకు పంపుతుంది.',
        Hindi: 'सही! नाक हवा को छानकर, गर्म और नम बनाकर फेफड़ों तक भेजती है।',
      }
    ),
    q(
      'ext_q6',
      'external',
      'mcq',
      'c1_2',
      {
        English: 'Which body part connects your head to your shoulders and lets you look left and right?',
        Telugu: 'తలను భుజాలతో కలిపి ఎడమ, కుడి వైపు చూడటానికి సహాయపడే భాగం ఏది?',
        Hindi: 'कौन-सा भाग सिर को कंधों से जोड़ता है और दाएँ-बाएँ देखने में मदद करता है?',
      },
      [
        { English: 'Neck', Telugu: 'మెడ', Hindi: 'गर्दन' },
        { English: 'Wrist', Telugu: 'మణికట్టు', Hindi: 'कलाई' },
        { English: 'Ankle', Telugu: 'చీలమండ', Hindi: 'टखना' },
        { English: 'Knee', Telugu: 'మోకాలు', Hindi: 'घुटना' },
      ],
      0,
      {
        English: 'The neck supports the head and carries the windpipe, food pipe, and top of the spine.',
        Telugu: 'మెడ తలకు ఆధారంగా నిలిచి శ్వాసనాళం, అన్నవాహికను కలిగి ఉంటుంది.',
        Hindi: 'गर्दन सिर को सहारा देती है और श्वास नली व भोजन नली को मार्ग देती है।',
      }
    ),
    q(
      'ext_q7',
      'external',
      'identify',
      'c3_4',
      {
        English: 'Identify this joint connecting the lower leg to the foot so we can walk smoothly on uneven ground.',
        Telugu: 'కింది కాలును పాదంతో కలిపి సులభంగా నడవడానికి సహాయపడే కీలును గుర్తించండి.',
        Hindi: 'निचली टाँग को पैर से जोड़ने वाले इस जोड़ को पहचानें जो चलने में मदद करता है।',
      },
      [
        { English: 'Ankle', Telugu: 'చీలమండ', Hindi: 'टखना' },
        { English: 'Shoulder', Telugu: 'భుజం', Hindi: 'कंधा' },
        { English: 'Wrist', Telugu: 'మణికట్టు', Hindi: 'कलाई' },
        { English: 'Chest', Telugu: 'ఛాతీ', Hindi: 'छाती' },
      ],
      0,
      {
        English: 'The ankle connects the lower leg to the foot and supports full body weight.',
        Telugu: 'చీలమండ కింది కాలును పాదంతో కలిపి శరీర బరువును మోస్తుంది.',
        Hindi: 'टखना निचली टाँग को पैर से जोड़कर पूरा भार संभालता है।',
      },
      { targetPartId: 'ankles', targetLayer: 'external' }
    ),
    q(
      'ext_q8',
      'external',
      'mcq',
      'c3_4',
      {
        English: 'Which hard outer coating protects our teeth when we bite and chew food?',
        Telugu: 'ఆహారం కొరికి నమిలేటప్పుడు మన దంతాలను రక్షించే గట్టి బయటి పొర ఏది?',
        Hindi: 'भोजन काटते और चबाते समय दाँतों की रक्षा करने वाली कठोर बाहरी परत कौन-सी है?',
      },
      [
        { English: 'Enamel', Telugu: 'ఎనామెల్', Hindi: 'इनेमल' },
        { English: 'Cartilage', Telugu: 'మృదులాస్థి', Hindi: 'उपास्थि' },
        { English: 'Plasma', Telugu: 'ప్లాస్మా', Hindi: 'प्लाज़्मा' },
        { English: 'Tendon', Telugu: 'టెండన్', Hindi: 'कंडरा' },
      ],
      0,
      {
        English: 'Enamel is the hardest natural substance in the human body and shields teeth.',
        Telugu: 'ఎనామెల్ మానవ శరీరంలో అత్యంత గట్టి పదార్థం; ఇది దంతాలను కాపాడుతుంది.',
        Hindi: 'इनेमल मानव शरीर का सबसे कठोर पदार्थ है जो दाँतों की सुरक्षा करता है।',
      }
    ),
    q(
      'ext_q9',
      'external',
      'match',
      'c3_4',
      {
        English: 'Which external region encloses and protects the heart and lungs behind the rib cage?',
        Telugu: 'పక్కటెముకల బోను లోపల గుండె మరియు ఊపిరితిత్తులను రక్షించే బాహ్య భాగం ఏది?',
        Hindi: 'कौन-सा बाहरी क्षेत्र पसली पिंजर के भीतर हृदय और फेफड़ों की रक्षा करता है?',
      },
      [
        { English: 'Chest', Telugu: 'ఛాతీ', Hindi: 'छाती' },
        { English: 'Feet', Telugu: 'పాదాలు', Hindi: 'पैर' },
        { English: 'Fingers', Telugu: 'చేతి వేళ్లు', Hindi: 'उंगलियाँ' },
        { English: 'Hair', Telugu: 'జుట్టు', Hindi: 'बाल' },
      ],
      0,
      {
        English: 'The chest houses the rib cage, lungs, and heart.',
        Telugu: 'ఛాతీ లోపల పక్కటెముకలు, ఊపిరితిత్తులు మరియు గుండె సురక్షితంగా ఉంటాయి.',
        Hindi: 'छाती के अंदर पसली पिंजर, फेफड़े और हृदय सुरक्षित रहते हैं।',
      }
    ),
    q(
      'ext_q10',
      'external',
      'true_false',
      'c1_2',
      {
        English: 'True or False: Besides hearing sounds, the inner ear also helps our body keep balance.',
        Telugu: 'సత్యమా అసత్యమా: శబ్దాలు వినడంతో పాటు లోపలి చెవి మన శరీర సమతుల్యతను కూడా కాపాడుతుంది.',
        Hindi: 'सही या गलत: सुनने के साथ-साथ भीतरी कान हमारे शरीर का संतुलन बनाए रखने में भी मदद करता है।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! Fluid-filled semicircular canals in the inner ear sense head motion for balance.',
        Telugu: 'సత్యం! లోపలి చెవిలోని ద్రవ నాళాలు శరీర సమతుల్యతను నియంత్రిస్తాయి.',
        Hindi: 'सही! भीतरी कान की अर्धवृत्ताकार नलिकाएँ शरीर का संतुलन बनाए रखती हैं।',
      }
    ),
    q(
      'ext_q11',
      'external',
      'mcq',
      'c5_6',
      {
        English: 'Why is the human thumb called "opposable"?',
        Telugu: 'మానవ బొటనవేలు ప్రత్యేకమైన పట్టును ఎందుకు ఇవ్వగలదు?',
        Hindi: 'मानव अंगूठे की विपरीत मुड़ने की क्षमता (ऑपोज़ेबल थंब) क्यों उपयोगी है?',
      },
      [
        { English: 'It can touch the tips of the other four fingers for a precise grip', Telugu: 'ఇది మిగిలిన నాలుగు వేళ్లను తాకి ఖచ్చితమైన పట్టును ఇస్తుంది', Hindi: 'यह बाकी चारों उंगलियों को छूकर सटीक पकड़ बना सकता है' },
        { English: 'It has ten bones inside it', Telugu: 'ఇందులో పది ఎముకలు ఉంటాయి', Hindi: 'इसमें दस हड्डियाँ होती हैं' },
        { English: 'It cannot bend at all', Telugu: 'ఇది అసలు వంగదు', Hindi: 'यह बिल्कुल नहीं मुड़ता' },
        { English: 'It sits on the heel', Telugu: 'ఇది మడమపై ఉంటుంది', Hindi: 'यह एड़ी पर होता है' },
      ],
      0,
      {
        English: 'An opposable thumb lets us hold pencils, tie knots, and pick up tiny objects smoothly.',
        Telugu: 'బొటనవేలు ఇతర వేళ్లకు ఎదురుగా తిరగగలగడం వల్ల పెన్సిల్ పట్టుకోవడం, సూక్ష్మ పనులు చేయడం సాధ్యమవుతుంది.',
        Hindi: 'विपरीत मुड़ने वाला अंगूठा पेंसिल पकड़ने और बारीक काम करने में सहायता करता है।',
      }
    ),
    q(
      'ext_q12',
      'external',
      'mcq',
      'c7_8',
      {
        English: 'Which pigment in human skin helps shield cells from ultraviolet (UV) sunlight?',
        Telugu: 'సూర్యుని UV కిరణాల నుండి చర్మ కణాలను కాపాడే వర్ణద్రవ్యం ఏది?',
        Hindi: 'मानव त्वचा का कौन-सा वर्णक सूर्य की पराबैंगनी (UV) किरणों से रक्षा करता है?',
      },
      [
        { English: 'Melanin', Telugu: 'మెలనిన్', Hindi: 'मेलानिन' },
        { English: 'Bile', Telugu: 'పైత్యరసం', Hindi: 'पित्त' },
        { English: 'Saliva', Telugu: 'లాలాజలం', Hindi: 'लार' },
        { English: 'Pepsin', Telugu: 'పెప్సిన్', Hindi: 'पेप्सिन' },
      ],
      0,
      {
        English: 'Melanin in the epidermis absorbs UV radiation and protects underlying skin cells.',
        Telugu: 'చర్మంలోని మెలనిన్ UV కిరణాలను గ్రహించి లోపలి కణాలను రక్షిస్తుంది.',
        Hindi: 'त्वचा में मौजूद मेलानिन यूवी किरणों को अवशोषित कर कोशिकाओं की रक्षा करता है।',
      }
    ),
  ],

  organs: [
    q(
      'org_q1',
      'organs',
      'identify',
      'c1_2',
      {
        English: 'Identify the chest organ that beats day and night to pump blood all around the body.',
        Telugu: 'రాత్రింబవళ్లు కొట్టుకుంటూ శరీరం అంతటా రక్తాన్ని పంప్ చేసే ఛాతీ అవయవాన్ని గుర్తించండి.',
        Hindi: 'छाती के उस अंग को पहचानें जो दिन-रात धड़ककर पूरे शरीर में रक्त पंप करता है।',
      },
      [
        { English: 'Heart', Telugu: 'గుండె', Hindi: 'हृदय' },
        { English: 'Stomach', Telugu: 'కడుపు', Hindi: 'आमाशय' },
        { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
        { English: 'Liver', Telugu: 'కాలేయం', Hindi: 'यकृत' },
      ],
      0,
      {
        English: 'The muscular heart sits slightly left of center in the chest and pumps blood through arteries and veins.',
        Telugu: 'గుండె ఛాతీ మధ్యలో కొద్దిగా ఎడమవైపు ఉండి రక్తాన్ని నిరంతరం పంప్ చేస్తుంది.',
        Hindi: 'हृदय छाती में हल्का बाईं ओर स्थित है और पूरे शरीर में रक्त पंप करता है।',
      },
      { targetPartId: 'heart', targetLayer: 'circulatory' }
    ),
    q(
      'org_q2',
      'organs',
      'identify',
      'c1_2',
      {
        English: 'Which internal organ inside the skull controls thinking, memory, senses, and movement?',
        Telugu: 'పుర్రె లోపల ఉండి ఆలోచన, జ్ఞాపకశక్తి, ఇంద్రియాలు, కదలికలను నియంత్రించే అవయవం ఏది?',
        Hindi: 'खोपड़ी के भीतर कौन-सा अंग सोचने, स्मृति, इंद्रियों और गति को नियंत्रित करता है?',
      },
      [
        { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
        { English: 'Lungs', Telugu: 'ఊపిరితిత్తులు', Hindi: 'फेफड़े' },
        { English: 'Kidneys', Telugu: 'మూత్రపిండాలు', Hindi: 'गुर्दे' },
        { English: 'Pancreas', Telugu: 'క్లోమం', Hindi: 'अग्न्याशय' },
      ],
      0,
      {
        English: 'The brain is the control center of the nervous system, protected by the skull.',
        Telugu: 'మెదడు నాడీ వ్యవస్థ ప్రధాన కేంద్రం; ఇది పుర్రె లోపల సురక్షితంగా ఉంటుంది.',
        Hindi: 'मस्तिष्क तंत्रिका तंत्र का नियंत्रण केंद्र है और खोपड़ी के भीतर सुरक्षित रहता है।',
      },
      { targetPartId: 'brain', targetLayer: 'nervous' }
    ),
    q(
      'org_q3',
      'organs',
      'mcq',
      'c1_2',
      {
        English: 'Which pair of spongy organs inside the rib cage brings oxygen into our blood when we breathe in?',
        Telugu: 'మనం గాలి పీల్చినప్పుడు రక్తంలోకి ఆక్సిజన్‌ను తెచ్చే రెండు మెత్తని అవయవాలు ఏవి?',
        Hindi: 'पसली पिंजर के अंदर कौन-से दो स्पंजी अंग साँस लेने पर रक्त में ऑक्सीजन पहुँचाते हैं?',
      },
      [
        { English: 'Lungs', Telugu: 'ఊపిరితిత్తులు', Hindi: 'फेफड़े' },
        { English: 'Kidneys', Telugu: 'మూత్రపిండాలు', Hindi: 'गुर्दे' },
        { English: 'Intestines', Telugu: 'ప్రేగులు', Hindi: 'आँतें' },
        { English: 'Ears', Telugu: 'చెవులు', Hindi: 'कान' },
      ],
      0,
      {
        English: 'Our two lungs absorb oxygen from air and breathe out carbon dioxide.',
        Telugu: 'రెండు ఊపిరితిత్తులు గాలి నుండి ఆక్సిజన్ గ్రహించి కార్బన్ డైఆక్సైడ్ బయటకు పంపుతాయి.',
        Hindi: 'दोनों फेफड़े हवा से ऑक्सीजन लेते हैं और कार्बन डाइऑक्साइड बाहर छोड़ते हैं।',
      }
    ),
    q(
      'org_q4',
      'organs',
      'match',
      'c1_2',
      {
        English: 'Match organ to job: Which J-shaped pouch mixes chewed food with digestive juices?',
        Telugu: 'సరైన అవయవాన్ని జతచేయండి: నమిలిన ఆహారాన్ని జీర్ణ రసాలతో కలిపే J-ఆకారపు సంచి ఏది?',
        Hindi: 'अंग का कार्य से मिलान करें: चबाए भोजन को पाचक रसों से मिलाने वाली J-आकार की थैली कौन-सी है?',
      },
      [
        { English: 'Stomach', Telugu: 'జీర్ణాశయం (కడుపు)', Hindi: 'आमाशय (पेट)' },
        { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
        { English: 'Heart', Telugu: 'గుండె', Hindi: 'हृदय' },
        { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
      ],
      0,
      {
        English: 'The muscular stomach churns food with gastric juices before sending it to the small intestine.',
        Telugu: 'జీర్ణాశయం ఆహారాన్ని జఠర రసాలతో బాగా కలిపి చిన్న ప్రేగులోకి పంపుతుంది.',
        Hindi: 'आमाशय भोजन को जठर रस से मिलाकर छोटी आँत में भेजता है।',
      }
    ),
    q(
      'org_q5',
      'organs',
      'label',
      'c3_4',
      {
        English: 'Select the correct label for the two bean-shaped organs near the lower back that filter waste from blood:',
        Telugu: 'నడుము వెనుక భాగంలో ఉండి రక్తంలోని వ్యర్థాలను వడపోసే చిక్కుడు గింజ ఆకారపు అవయవాలకు లేబుల్ ఎంచుకోండి:',
        Hindi: 'पीठ के निचले हिस्से में सेम के आकार के रक्त छानने वाले अंगों के लिए सही लेबल चुनें:',
      },
      [
        { English: 'Kidneys', Telugu: 'మూత్రపిండాలు', Hindi: 'गुर्दे (वृक्क)' },
        { English: 'Lungs', Telugu: 'ఊపిరితిత్తులు', Hindi: 'फेफड़े' },
        { English: 'Pancreas', Telugu: 'క్లోమం', Hindi: 'अग्न्याशय' },
        { English: 'Liver', Telugu: 'కాలేయం', Hindi: 'यकृत' },
      ],
      0,
      {
        English: 'Two bean-shaped kidneys filter waste and excess water from blood to produce urine.',
        Telugu: 'రెండు మూత్రపిండాలు రక్తాన్ని వడపోసి మూత్రాన్ని తయారుచేస్తాయి.',
        Hindi: 'दोनों गुर्दे रक्त से अपशिष्ट और अतिरिक्त पानी छानकर मूत्र बनाते हैं।',
      },
      { targetPartId: 'kidneys', targetLayer: 'organs' }
    ),
    q(
      'org_q6',
      'organs',
      'mcq',
      'c3_4',
      {
        English: 'Which is the largest internal organ in the human body, making bile and cleaning the blood?',
        Telugu: 'పైత్యరసం తయారుచేసి రక్తాన్ని శుద్ధి చేసే శరీరంలోని అతి పెద్ద అంతర్గత అవయవం ఏది?',
        Hindi: 'मानव शरीर का सबसे बड़ा आंतरिक अंग कौन-सा है जो पित्त बनाता और रक्त शुद्ध करता है?',
      },
      [
        { English: 'Liver', Telugu: 'కాలేయం', Hindi: 'यकृत (लिवर)' },
        { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
        { English: 'Pancreas', Telugu: 'క్లోమం', Hindi: 'अग्न्याशय' },
        { English: 'Heart', Telugu: 'గుండె', Hindi: 'हृदय' },
      ],
      0,
      {
        English: 'The liver sits on the upper right side of the abdomen and performs hundreds of metabolic jobs.',
        Telugu: 'కాలేయం ఉదరం పై కుడివైపు ఉండే అతి పెద్ద అంతర్గత అవయవం.',
        Hindi: 'यकृत पेट के ऊपरी दाएँ भाग में स्थित सबसे बड़ा आंतरिक अंग है।',
      }
    ),
    q(
      'org_q7',
      'organs',
      'mcq',
      'c3_4',
      {
        English: 'Where are most digested nutrients absorbed into the bloodstream?',
        Telugu: 'జీర్ణమైన పోషకాలలో ఎక్కువ భాగం ఎక్కడ రక్తంలోకి శోషించబడతాయి?',
        Hindi: 'पचे हुए भोजन के अधिकांश पोषक तत्व रक्त में कहाँ अवशोषित होते हैं?',
      },
      [
        { English: 'Small intestine', Telugu: 'చిన్న ప్రేగు', Hindi: 'छोटी आँत' },
        { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
        { English: 'Windpipe', Telugu: 'శ్వాసనాళం', Hindi: 'श्वास नली' },
        { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
      ],
      0,
      {
        English: 'Tiny finger-like villi inside the small intestine absorb nutrients into blood capillaries.',
        Telugu: 'చిన్న ప్రేగులోని విల్లై పోషకాలను రక్తంలోకి శోషిస్తాయి.',
        Hindi: 'छोटी आँत में मौजूद विलाई पोषक तत्वों को रक्त में अवशोषित करते हैं।',
      }
    ),
    q(
      'org_q8',
      'organs',
      'true_false',
      'c1_2',
      {
        English: 'True or False: The urinary bladder stores urine made by the kidneys until it is ready to leave the body.',
        Telugu: 'సత్యమా అసత్యమా: మూత్రపిండాలు తయారుచేసిన మూత్రాన్ని మూత్రాశయం సురక్షితంగా నిల్వ చేస్తుంది.',
        Hindi: 'सही या गलत: मूत्राशय गुर्दों द्वारा बनाए गए मूत्र को शरीर से बाहर निकलने तक सुरक्षित रखता है।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! The bladder stretches gently as urine arrives from the kidneys through the ureters.',
        Telugu: 'సత్యం! మూత్రనాళాల ద్వారా వచ్చే మూత్రాన్ని మూత్రాశయం నిల్వ చేస్తుంది.',
        Hindi: 'सही! मूत्रवाहिनियों से आए मूत्र को मूत्राशय संग्रहित रखता है।',
      }
    ),
    q(
      'org_q9',
      'organs',
      'mcq',
      'c5_6',
      {
        English: 'Which organ tucked behind the stomach makes digestive enzymes AND the hormone insulin?',
        Telugu: 'కడుపు వెనుక ఉండి జీర్ణ ఎంజైమ్‌లు మరియు ఇన్సులిన్ హార్మోన్‌ను తయారుచేసే అవయవం ఏది?',
        Hindi: 'आमाशय के पीछे स्थित कौन-सा अंग पाचक एंजाइम और इंसुलिन हार्मोन दोनों बनाता है?',
      },
      [
        { English: 'Pancreas', Telugu: 'క్లోమం', Hindi: 'अग्न्याशय' },
        { English: 'Large intestine', Telugu: 'పెద్ద ప్రేగు', Hindi: 'बड़ी आँत' },
        { English: 'Lungs', Telugu: 'ఊపిరితిత్తులు', Hindi: 'फेफड़े' },
        { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
      ],
      0,
      {
        English: 'The pancreas sends digestive enzymes to the small intestine and releases insulin to balance blood sugar.',
        Telugu: 'క్లోమం చిన్న ప్రేగుకు జీర్ణ ఎంజైమ్‌లను, రక్తంలోకి ఇన్సులిన్‌ను అందిస్తుంది.',
        Hindi: 'अग्न्याशय छोटी आँत के लिए एंजाइम और रक्त शर्करा संतुलन के लिए इंसुलिन बनाता है।',
      }
    ),
    q(
      'org_q10',
      'organs',
      'mcq',
      'c3_4',
      {
        English: 'What is the main function of the large intestine?',
        Telugu: 'పెద్ద ప్రేగు యొక్క ప్రధాన పని ఏమిటి?',
        Hindi: 'बड़ी आँत का मुख्य कार्य क्या है?',
      },
      [
        { English: 'Absorbing remaining water and minerals before solid waste leaves', Telugu: 'మిగిలిన నీరు, ఖనిజాలను శోషించి వ్యర్థాలను బయటకు పంపడం', Hindi: 'बचे पानी व खनिजों को सोखना और ठोस अपशिष्ट बाहर निकालना' },
        { English: 'Pumping oxygen to the brain', Telugu: 'మెదడుకు ఆక్సిజన్ పంప్ చేయడం', Hindi: 'मस्तिष्क को ऑक्सीजन पंप करना' },
        { English: 'Storing urine from kidneys', Telugu: 'మూత్రాన్ని నిల్వ చేయడం', Hindi: 'मूत्र संग्रहित करना' },
        { English: 'Listening to sounds', Telugu: 'శబ్దాలు వినడం', Hindi: 'ध्वनि सुनना' },
      ],
      0,
      {
        English: 'The large intestine reclaims water and salts so the body stays hydrated.',
        Telugu: 'పెద్ద ప్రేగు నీటిని మరియు ఖనిజాలను తిరిగి శోషిస్తుంది.',
        Hindi: 'बड़ी आँत पानी और खनिजों को वापस अवशोषित कर शरीर को हाइड्रेट रखती है।',
      }
    ),
    q(
      'org_q11',
      'organs',
      'mcq',
      'c7_8',
      {
        English: 'Why is the left lung slightly smaller than the right lung?',
        Telugu: 'ఎడమ ఊపిరితిత్తి కుడి ఊపిరితిత్తి కంటే కొద్దిగా చిన్నదిగా ఎందుకు ఉంటుంది?',
        Hindi: 'बायाँ फेफड़ा दाएँ फेफड़े की तुलना में थोड़ा छोटा क्यों होता है?',
      },
      [
        { English: 'To leave space for the heart tilted slightly toward the left', Telugu: 'ఎడమవైపు కొద్దిగా వాలి ఉన్న గుండెకు స్థలం కల్పించడానికి', Hindi: 'हल्के बाईं ओर झुके हृदय के लिए स्थान देने हेतु' },
        { English: 'Because the left lung does not breathe', Telugu: 'ఎడమ ఊపిరితిత్తి శ్వాస తీసుకోదు కాబట్టి', Hindi: 'क्योंकि बायाँ फेफड़ा काम नहीं करता' },
        { English: 'To hold the liver', Telugu: 'కాలేయాన్ని ఉంచడానికి', Hindi: 'यकृत के लिए स्थान देने हेतु' },
        { English: 'To hold the stomach', Telugu: 'కడుపును ఉంచడానికి', Hindi: 'पेट के लिए स्थान देने हेतु' },
      ],
      0,
      {
        English: 'The cardiac notch in the left lung provides comfortable room for the heart.',
        Telugu: 'ఎడమ ఊపిరితిత్తిలోని ఖాళీ గుండె సౌకర్యవంతంగా అమరడానికి వీలు కల్పిస్తుంది.',
        Hindi: 'बाएँ फेफड़े में हल्का खाँचा हृदय को आरामदायक स्थान देता है।',
      }
    ),
    q(
      'org_q12',
      'organs',
      'mcq',
      'c9_10',
      {
        English: 'Which microscopic filtering structures inside the kidneys carry out ultrafiltration and selective reabsorption?',
        Telugu: 'మూత్రపిండాలలో అల్ట్రాఫిల్ట్రేషన్ మరియు పునఃశోషణ నిర్వహించే సూక్ష్మ నిర్మాణాలు ఏవి?',
        Hindi: 'गुर्दों के अंदर कौन-सी सूक्ष्म संरचनाएँ निस्यंदन और पुनः अवशोषण करती हैं?',
      },
      [
        { English: 'Nephrons', Telugu: 'నెఫ్రాన్లు', Hindi: 'नेफ्रॉन' },
        { English: 'Alveoli', Telugu: 'అల్వియోలి', Hindi: 'एल्वियोली' },
        { English: 'Villi', Telugu: 'విల్లై', Hindi: 'रसांकुर' },
        { English: 'Sarcomeres', Telugu: 'సార్కోమియర్లు', Hindi: 'सार्कोमियर' },
      ],
      0,
      {
        English: 'Each kidney contains roughly one million nephrons regulating fluid balance and excreting urea.',
        Telugu: 'ప్రతి మూత్రపిండంలో దాదాపు పది లక్షల నెఫ్రాన్లు రక్తాన్ని శుద్ధి చేస్తాయి.',
        Hindi: 'प्रत्येक गुर्दे में लगभग दस लाख नेफ्रॉन होते हैं जो रक्त शुद्ध करते हैं।',
      }
    ),
  ],

  skeleton: [
    q(
      'skl_q1',
      'skeleton',
      'identify',
      'c1_2',
      {
        English: 'Identify the hard bone helmet inside your head that protects the brain.',
        Telugu: 'మీ తల లోపల మెదడును రక్షించే గట్టి ఎముక కవచాన్ని గుర్తించండి.',
        Hindi: 'सिर के भीतर मस्तिष्क की रक्षा करने वाली कठोर हड्डी की पहचान करें।',
      },
      [
        { English: 'Skull', Telugu: 'పుర్రె', Hindi: 'खोपड़ी' },
        { English: 'Pelvis', Telugu: 'కటి ఎముక', Hindi: 'श्रोणि' },
        { English: 'Femur', Telugu: 'తొడ ఎముక', Hindi: 'फीमर' },
        { English: 'Rib cage', Telugu: 'పక్కటెముకల బోను', Hindi: 'पसली पिंजर' },
      ],
      0,
      {
        English: 'The skull forms a strong protective case around the brain.',
        Telugu: 'పుర్రె మెదడు చుట్టూ బలమైన రక్షణ కవచాన్ని ఏర్పరుస్తుంది.',
        Hindi: 'खोपड़ी मस्तिष्क के चारों ओर मजबूत सुरक्षा कवच बनाती है।',
      },
      { targetPartId: 'skull', targetLayer: 'skeleton' }
    ),
    q(
      'skl_q2',
      'skeleton',
      'mcq',
      'c3_4',
      {
        English: 'How many bones are in an adult human skeleton?',
        Telugu: 'పెద్దవారి మానవ అస్థిపంజరంలో ఎన్ని ఎముకలు ఉంటాయి?',
        Hindi: 'वयस्क मानव कंकाल में कुल कितनी हड्डियाँ होती हैं?',
      },
      [
        { English: '206 bones', Telugu: '206 ఎముకలు', Hindi: '206 हड्डियाँ' },
        { English: '50 bones', Telugu: '50 ఎముకలు', Hindi: '50 हड्डियाँ' },
        { English: '500 bones', Telugu: '500 ఎముకలు', Hindi: '500 हड्डियाँ' },
        { English: '12 bones', Telugu: '12 ఎముకలు', Hindi: '12 हड्डियाँ' },
      ],
      0,
      {
        English: 'An adult human skeleton has 206 bones giving support, protection, and movement.',
        Telugu: 'పెద్దవారి అస్థిపంజరంలో 206 ఎముకలు ఉంటాయి.',
        Hindi: 'वयस्क मानव कंकाल में 206 हड्डियाँ होती हैं।',
      }
    ),
    q(
      'skl_q3',
      'skeleton',
      'match',
      'c1_2',
      {
        English: 'Which curved cage of bones in your chest shields the heart and lungs?',
        Telugu: 'ఛాతీలో గుండె మరియు ఊపిరితిత్తులను కాపాడే వంపు ఎముకల బోను ఏది?',
        Hindi: 'छाती में हृदय और फेफड़ों की रक्षा करने वाला घुमावदार हड्डी का पिंजर कौन-सा है?',
      },
      [
        { English: 'Rib cage', Telugu: 'పక్కటెముకల బోను', Hindi: 'पसली पिंजर' },
        { English: 'Skull', Telugu: 'పుర్రె', Hindi: 'खोपड़ी' },
        { English: 'Wrist bones', Telugu: 'మణికట్టు ఎముకలు', Hindi: 'कलाई की हड्डियाँ' },
        { English: 'Toes', Telugu: 'కాలి వేళ్లు', Hindi: 'पैर की उंगलियाँ' },
      ],
      0,
      {
        English: 'Twelve pairs of curved ribs surround and protect the heart and lungs.',
        Telugu: '12 జతల పక్కటెముకలు గుండె మరియు ఊపిరితిత్తులను రక్షిస్తాయి.',
        Hindi: '12 जोड़ी पसलियाँ हृदय और फेफड़ों को चारों ओर से सुरक्षित रखती हैं।',
      }
    ),
    q(
      'skl_q4',
      'skeleton',
      'label',
      'c3_4',
      {
        English: 'Place the correct label on the 33-bone column running down the center of the back:',
        Telugu: 'వీపు మధ్యలో ఉండే 33 చిన్న పూసల వరుసకు సరైన లేబుల్ ఎంచుకోండి:',
        Hindi: 'पीठ के मध्य में 33 छोटी हड्डियों की श्रृंखला के लिए सही लेबल चुनें:',
      },
      [
        { English: 'Spine (Backbone)', Telugu: 'వెన్నెముక', Hindi: 'रीढ़ की हड्डी' },
        { English: 'Pelvis', Telugu: 'కటి వలయం', Hindi: 'श्रोणि' },
        { English: 'Kneecap', Telugu: 'మోకాలి చిప్ప', Hindi: 'पटेला' },
        { English: 'Biceps', Telugu: 'బైసెప్స్', Hindi: 'बाइसेप्स' },
      ],
      0,
      {
        English: 'The spine (vertebral column) supports your back and protects the spinal cord.',
        Telugu: 'వెన్నెముక వీపుకు ఆధారాన్ని ఇచ్చి వెన్నుపామును రక్షిస్తుంది.',
        Hindi: 'रीढ़ की हड्डी पीठ को सहारा देती है और मेरुरज्जु की रक्षा करती है।',
      },
      { targetPartId: 'spine', targetLayer: 'skeleton' }
    ),
    q(
      'skl_q5',
      'skeleton',
      'true_false',
      'c1_2',
      {
        English: 'True or False: Muscles work by pulling on bones—they never push bones.',
        Telugu: 'సత్యమా అసత్యమా: కండరాలు ఎముకలను లాగడం ద్వారా పనిచేస్తాయి—అవి నెట్టలేవు.',
        Hindi: 'सही या गलत: मांसपेशियाँ हड्डियों को केवल खींचकर गति कराती हैं, धकेल नहीं सकतीं।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! Because muscles only pull, they work in opposite pairs like biceps and triceps.',
        Telugu: 'సత్యం! కండరాలు లాగగలవు మాత్రమే కాబట్టి జతలుగా పనిచేస్తాయి.',
        Hindi: 'सही! इसीलिए मांसपेशियाँ बाइसेप्स व ट्राइसेप्स जैसी विपरीत जोड़ियों में काम करती हैं।',
      }
    ),
    q(
      'skl_q6',
      'skeleton',
      'mcq',
      'c3_4',
      {
        English: 'Which bone in the thigh is the longest and strongest bone in the human body?',
        Telugu: 'మానవ శరీరంలో అతి పొడవైన మరియు బలమైన తొడ ఎముక ఏది?',
        Hindi: 'मानव शरीर की सबसे लंबी और मजबूत हड्डी कौन-सी है?',
      },
      [
        { English: 'Femur', Telugu: 'ఫీమర్ (తొడ ఎముక)', Hindi: 'फीमर (जाँघ की हड्डी)' },
        { English: 'Ear bone', Telugu: 'చెవి ఎముక', Hindi: 'कान की हड्डी' },
        { English: 'Finger bone', Telugu: 'వేలి ఎముక', Hindi: 'उंगली की हड्डी' },
        { English: 'Rib', Telugu: 'పక్కటెముక', Hindi: 'पसली' },
      ],
      0,
      {
        English: 'The femur runs from the hip joint to the knee and bears body weight.',
        Telugu: 'ఫీమర్ తుంటి నుండి మోకాలు వరకు ఉండి శరీర బరువును మోస్తుంది.',
        Hindi: 'फीमर कूल्हे से घुटने तक होती है और शरीर का भार संभालती है।',
      }
    ),
    q(
      'skl_q7',
      'skeleton',
      'mcq',
      'c3_4',
      {
        English: 'What type of joint is found in both the shoulder and the hip allowing circular movement?',
        Telugu: 'భుజం మరియు తుంటిలో అన్ని వైపులా తిరిగే కదలికను ఇచ్చే కీలు ఏది?',
        Hindi: 'कंधे और कूल्हे में चारों ओर घूमने वाला कौन-सा जोड़ पाया जाता है?',
      },
      [
        { English: 'Ball-and-socket joint', Telugu: 'బంతి-గిన్నె కీలు', Hindi: 'बॉल-एंड-सॉकेट जोड़' },
        { English: 'Fixed joint', Telugu: 'కదలని కీలు', Hindi: 'अचल जोड़' },
        { English: 'Hinge joint', Telugu: 'మడత బందు కీలు', Hindi: 'कब्जेदार जोड़' },
        { English: 'Pivot joint', Telugu: 'బొంగరపు కీలు', Hindi: 'धुराग्र जोड़' },
      ],
      0,
      {
        English: 'Ball-and-socket joints in shoulders and hips allow the widest range of movement.',
        Telugu: 'బంతి-గిన్నె కీళ్ళు భుజం, తుంటిలో విస్తృత కదలికను ఇస్తాయి.',
        Hindi: 'बॉल-एंड-सॉकेट जोड़ कंधों और कूल्हों को सर्वाधिक गतिशीलता देते हैं।',
      }
    ),
    q(
      'skl_q8',
      'skeleton',
      'mcq',
      'c5_6',
      {
        English: 'What tough, cord-like tissue connects a skeletal muscle to a bone?',
        Telugu: 'కండరాన్ని ఎముకతో కలిపే బలమైన తంతువును ఏమంటారు?',
        Hindi: 'मांसपेशी को हड्डी से जोड़ने वाले मजबूत ऊतक को क्या कहते हैं?',
      },
      [
        { English: 'Tendon', Telugu: 'టెండన్ (స్నాయువు)', Hindi: 'कंडरा (टेंडन)' },
        { English: 'Enamel', Telugu: 'ఎనామెల్', Hindi: 'इनेमल' },
        { English: 'Saliva', Telugu: 'లాలాజలం', Hindi: 'लार' },
        { English: 'Villi', Telugu: 'విల్లై', Hindi: 'रसांकुर' },
      ],
      0,
      {
        English: 'Tendons attach muscles to bones, while ligaments connect bone to bone across joints.',
        Telugu: 'టెండన్లు కండరాలను ఎముకలకు, లిగమెంట్లు ఎముకలను ఎముకలకు కలుపుతాయి.',
        Hindi: 'कंडराएँ मांसपेशी को हड्डी से जोड़ती हैं, जबकि स्नायुबंधन हड्डी को हड्डी से जोड़ते हैं।',
      }
    ),
    q(
      'skl_q9',
      'skeleton',
      'mcq',
      'c5_6',
      {
        English: 'When you bend your elbow to lift a book, what happens to your biceps and triceps?',
        Telugu: 'పుస్తకం ఎత్తడానికి మోచేయి మడిచినప్పుడు బైసెప్స్ మరియు ట్రైసెప్స్ ఏమి చేస్తాయి?',
        Hindi: 'किताब उठाने के लिए कोहनी मोड़ते समय बाइसेप्स और ट्राइसेप्स में क्या होता है?',
      },
      [
        { English: 'Biceps contracts and triceps relaxes', Telugu: 'బైసెప్స్ సంకోచిస్తుంది, ట్రైసెప్స్ విశ్రాంతి తీసుకుంటుంది', Hindi: 'बाइसेप्स सिकुड़ती है और ट्राइसेप्स शिथिल होती है' },
        { English: 'Both disappear', Telugu: 'రెండూ అదృశ్యమవుతాయి', Hindi: 'दोनों काम करना बंद करती हैं' },
        { English: 'Triceps contracts and biceps lengthens', Telugu: 'ట్రైసెప్స్ సంకోచిస్తుంది, బైసెప్స్ సాగుతుంది', Hindi: 'ट्राइसेप्स सिकुड़ती है और बाइसेप्स खिंचती है' },
        { English: 'Bones pull the muscles', Telugu: 'ఎముకలు కండరాలను లాగుతాయి', Hindi: 'हड्डियाँ मांसपेशियों को खींचती हैं' },
      ],
      0,
      {
        English: 'Biceps shortens to flex the arm while its partner triceps relaxes smoothly.',
        Telugu: 'బైసెప్స్ సంకోచించి చేతిని మడుస్తుంది, ఆ సమయంలో ట్రైసెప్స్ విశ్రాంతి తీసుకుంటుంది.',
        Hindi: 'बाइसेप्स सिकुड़कर बाँह मोड़ती है जबकि ट्राइसेप्स शिथिल रहती है।',
      }
    ),
    q(
      'skl_q10',
      'skeleton',
      'mcq',
      'c3_4',
      {
        English: 'Which bowl-shaped ring of bones supports your upper body when you sit and anchors both legs?',
        Telugu: 'కూర్చున్నప్పుడు పై శరీరాన్ని మోసి రెండు కాళ్లను కలిపే గిన్నె ఆకారపు ఎముక భాగం ఏది?',
        Hindi: 'बैठते समय ऊपरी शरीर को सहारा देने और दोनों टाँगों को जोड़ने वाला कटोरे जैसा अस्थि भाग कौन-सा है?',
      },
      [
        { English: 'Pelvis', Telugu: 'కటి వలయం (పెల్విస్)', Hindi: 'श्रोणि (पेल्विस)' },
        { English: 'Skull', Telugu: 'పుర్రె', Hindi: 'खोपड़ी' },
        { English: 'Sternum', Telugu: 'రొమ్ము ఎముక', Hindi: 'उरोस्थि' },
        { English: 'Patella', Telugu: 'మోకాలి చిప్ప', Hindi: 'पटेला' },
      ],
      0,
      {
        English: 'The pelvis connects the spine to the legs and protects lower abdominal organs.',
        Telugu: 'కటి వలయం వెన్నెముకను కాళ్లతో కలిపి కింది అవయవాలను రక్షిస్తుంది.',
        Hindi: 'श्रोणि रीढ़ को टाँगों से जोड़ती है और निचले अंगों की रक्षा करती है।',
      }
    ),
    q(
      'skl_q11',
      'skeleton',
      'mcq',
      'c7_8',
      {
        English: 'Which tissue inside long bones manufactures red and white blood cells?',
        Telugu: 'పొడవైన ఎముకల లోపల ఎర్ర, తెల్ల రక్త కణాలను తయారుచేసే కణజాలం ఏది?',
        Hindi: 'लंबी हड्डियों के भीतर लाल और श्वेत रक्त कोशिकाएँ बनाने वाला ऊतक कौन-सा है?',
      },
      [
        { English: 'Bone marrow', Telugu: 'ఎముక మజ్జ', Hindi: 'अस्थि मज्जा (बोन मैरो)' },
        { English: 'Keratin', Telugu: 'కెరాటిన్', Hindi: 'केराटिन' },
        { English: 'Mucus', Telugu: 'శ్లేష్మం', Hindi: 'श्लेष्मा' },
        { English: 'Bile', Telugu: 'పైత్యరసం', Hindi: 'पित्त' },
      ],
      0,
      {
        English: 'Red bone marrow inside spongy bone produces fresh blood cells throughout life.',
        Telugu: 'ఎర్ర ఎముక మజ్జ జీవితాంతం కొత్త రక్త కణాలను ఉత్పత్తి చేస్తుంది.',
        Hindi: 'लाल अस्थि मज्जा जीवन भर नई रक्त कोशिकाएँ बनाती है।',
      }
    ),
    q(
      'skl_q12',
      'skeleton',
      'mcq',
      'c7_8',
      {
        English: 'Which type of muscle is found ONLY in the heart and beats tirelessly without conscious thought?',
        Telugu: 'కేవలం గుండెలో మాత్రమే ఉండి విశ్రాంతి లేకుండా పనిచేసే కండరం ఏది?',
        Hindi: 'कौन-सी मांसपेशी केवल हृदय में पाई जाती है और बिना थके स्वतः धड़कती है?',
      },
      [
        { English: 'Cardiac muscle', Telugu: 'హృదయ కండరం', Hindi: 'हृदय मांसपेशी (कार्डियक)' },
        { English: 'Biceps muscle', Telugu: 'బైసెప్స్ కండరం', Hindi: 'बाइसेप्स मांसपेशी' },
        { English: 'Calf muscle', Telugu: 'పిక్క కండరం', Hindi: 'पिंडली की मांसपेशी' },
        { English: 'Jaw muscle', Telugu: 'దవడ కండరం', Hindi: 'जबड़े की मांसपेशी' },
      ],
      0,
      {
        English: 'Cardiac muscle is involuntary, branched, and specialized for continuous rhythmic pumping.',
        Telugu: 'హృదయ కండరం అసంకల్పితంగా నిరంతరం లయబద్ధంగా పనిచేస్తుంది.',
        Hindi: 'हृदय मांसपेशी अनैच्छिक होती है और जीवन भर लयबद्ध धड़कती है।',
      }
    ),
  ],

  systems: [
    q(
      'sys_q1',
      'systems',
      'mcq',
      'c1_2',
      {
        English: 'Which body system carries oxygen and nutrients through blood vessels to every part of the body?',
        Telugu: 'రక్తనాళాల ద్వారా శరీరంలోని ప్రతి భాగానికి ఆక్సిజన్, పోషకాలను చేరవేసే వ్యవస్థ ఏది?',
        Hindi: 'कौन-सा तंत्र रक्त वाहिकाओं से पूरे शरीर में ऑक्सीजन और पोषक तत्व पहुँचाता है?',
      },
      [
        { English: 'Circulatory system', Telugu: 'రక్తప్రసరణ వ్యవస్థ', Hindi: 'परिसंचरण तंत्र' },
        { English: 'Skeletal system', Telugu: 'అస్థిపంజర వ్యవస్థ', Hindi: 'कंकाल तंत्र' },
        { English: 'Urinary system', Telugu: 'మూత్ర వ్యవస్థ', Hindi: 'मूत्र तंत्र' },
        { English: 'Digestive system', Telugu: 'జీర్ణ వ్యవస్థ', Hindi: 'पाचन तंत्र' },
      ],
      0,
      {
        English: 'The heart, blood, and blood vessels form the circulatory system.',
        Telugu: 'గుండె, రక్తం మరియు రక్తనాళాలు కలిసి రక్తప్రసరణ వ్యవస్థను ఏర్పరుస్తాయి.',
        Hindi: 'हृदय, रक्त और रक्त वाहिकाएँ मिलकर परिसंचरण तंत्र बनाती हैं।',
      }
    ),
    q(
      'sys_q2',
      'systems',
      'match',
      'c1_2',
      {
        English: 'Match the organs to their system: Nose, windpipe (trachea), and lungs belong to which system?',
        Telugu: 'ముక్కు, శ్వాసనాళం మరియు ఊపిరితిత్తులు ఏ శరీర వ్యవస్థకు చెందినవి?',
        Hindi: 'नाक, श्वास नली और फेफड़े किस शरीर तंत्र के अंग हैं?',
      },
      [
        { English: 'Respiratory system', Telugu: 'శ్వాసకోశ వ్యవస్థ', Hindi: 'श्वसन तंत्र' },
        { English: 'Digestive system', Telugu: 'జీర్ణ వ్యవస్థ', Hindi: 'पाचन तंत्र' },
        { English: 'Skeletal system', Telugu: 'అస్థిపంజర వ్యవస్థ', Hindi: 'कंकाल तंत्र' },
        { English: 'Urinary system', Telugu: 'మూత్ర వ్యవస్థ', Hindi: 'मूत्र तंत्र' },
      ],
      0,
      {
        English: 'The respiratory system brings in oxygen and removes carbon dioxide.',
        Telugu: 'శ్వాసకోశ వ్యవస్థ ఆక్సిజన్‌ను లోపలికి తీసుకుని కార్బన్ డైఆక్సైడ్ బయటకు పంపుతుంది.',
        Hindi: 'श्वसन तंत्र ऑक्सीजन अंदर लाता है और कार्बन डाइऑक्साइड बाहर निकालता है।',
      }
    ),
    q(
      'sys_q3',
      'systems',
      'identify',
      'c1_2',
      {
        English: 'Identify the system shown here that includes the brain, spinal cord, and branching nerves.',
        Telugu: 'మెదడు, వెన్నుపాము మరియు నాడులను కలిగి ఉండే వ్యవస్థను గుర్తించండి.',
        Hindi: 'मस्तिष्क, मेरुरज्जु और तंत्रिकाओं वाले इस तंत्र की पहचान करें।',
      },
      [
        { English: 'Nervous system', Telugu: 'నాడీ వ్యవస్థ', Hindi: 'तंत्रिका तंत्र' },
        { English: 'Digestive system', Telugu: 'జీర్ణ వ్యవస్థ', Hindi: 'पाचन तंत्र' },
        { English: 'Muscular system', Telugu: 'కండర వ్యవస్థ', Hindi: 'मांसपेशीय तंत्र' },
        { English: 'Urinary system', Telugu: 'మూత్ర వ్యవస్థ', Hindi: 'मूत्र तंत्र' },
      ],
      0,
      {
        English: 'The nervous system sends rapid signals between sense organs, brain, and muscles.',
        Telugu: 'నాడీ వ్యవస్థ ఇంద్రియాలు, మెదడు మరియు కండరాల మధ్య వేగంగా సంకేతాలను ప్రసారం చేస్తుంది.',
        Hindi: 'तंत्रिका तंत्र इंद्रियों, मस्तिष्क और मांसपेशियों के बीच तेज संकेत भेजता है।',
      },
      { targetPartId: 'brain', targetLayer: 'nervous' }
    ),
    q(
      'sys_q4',
      'systems',
      'mcq',
      'c3_4',
      {
        English: 'Which sequence shows the correct path of food through the digestive system?',
        Telugu: 'జీర్ణ వ్యవస్థలో ఆహారం ప్రయాణించే సరైన క్రమం ఏది?',
        Hindi: 'पाचन तंत्र में भोजन के जाने का सही क्रम कौन-सा है?',
      },
      [
        { English: 'Mouth → Esophagus → Stomach → Small Intestine → Large Intestine', Telugu: 'నోరు → అన్నవాహిక → కడుపు → చిన్న ప్రేగు → పెద్ద ప్రేగు', Hindi: 'मुँह → ग्रासनली → आमाशय → छोटी आँत → बड़ी आँत' },
        { English: 'Stomach → Mouth → Lungs → Kidneys', Telugu: 'కడుపు → నోరు → ఊపిరితిత్తులు → మూత్రపిండాలు', Hindi: 'आमाशय → मुँह → फेफड़े → गुर्दे' },
        { English: 'Large Intestine → Stomach → Mouth', Telugu: 'పెద్ద ప్రేగు → కడుపు → నోరు', Hindi: 'बड़ी आँत → आमाशय → मुँह' },
        { English: 'Nose → Windpipe → Small Intestine', Telugu: 'ముక్కు → శ్వాసనాళం → చిన్న ప్రేగు', Hindi: 'नाक → श्वास नली → छोटी आँत' },
      ],
      0,
      {
        English: 'Digestion starts in the mouth and moves sequentially through esophagus, stomach, small intestine, and large intestine.',
        Telugu: 'జీర్ణక్రియ నోటిలో మొదలై అన్నవాహిక, కడుపు, చిన్న ప్రేగు, పెద్ద ప్రేగుల గుండా కొనసాగుతుంది.',
        Hindi: 'पाचन मुँह से शुरू होकर ग्रासनली, आमाशय, छोटी आँत और बड़ी आँत से गुजरता है।',
      }
    ),
    q(
      'sys_q5',
      'systems',
      'label',
      'c3_4',
      {
        English: 'Which system filters liquid waste from the blood using the kidneys and stores urine in the bladder?',
        Telugu: 'మూత్రపిండాలతో రక్తాన్ని వడపోసి మూత్రాశయంలో నిల్వ చేసే వ్యవస్థ ఏది?',
        Hindi: 'गुर्दों से रक्त छानने और मूत्राशय में मूत्र संग्रहित करने वाला तंत्र कौन-सा है?',
      },
      [
        { English: 'Urinary system', Telugu: 'మూత్ర (విసర్జన) వ్యవస్థ', Hindi: 'मूत्र तंत्र' },
        { English: 'Respiratory system', Telugu: 'శ్వాసకోశ వ్యవస్థ', Hindi: 'श्वसन तंत्र' },
        { English: 'Skeletal system', Telugu: 'అస్థిపంజర వ్యవస్థ', Hindi: 'कंकाल तंत्र' },
        { English: 'Muscular system', Telugu: 'కండర వ్యవస్థ', Hindi: 'मांसपेशीय तंत्र' },
      ],
      0,
      {
        English: 'The urinary system removes liquid waste like urea and balances body water.',
        Telugu: 'మూత్ర వ్యవస్థ వ్యర్థాలను తొలగించి శరీర నీటిని సమతుల్యం చేస్తుంది.',
        Hindi: 'मूत्र तंत्र अपशिष्ट निकालता है और शरीर का जल संतुलन बनाए रखता है।',
      },
      { targetPartId: 'kidneys', targetLayer: 'organs' }
    ),
    q(
      'sys_q6',
      'systems',
      'true_false',
      'c1_2',
      {
        English: 'True or False: The skeletal system and muscular system must work together to let you walk or raise your hand.',
        Telugu: 'సత్యమా అసత్యమా: నడవడానికి లేదా చేయి ఎత్తడానికి అస్థిపంజర మరియు కండర వ్యవస్థలు కలిసి పనిచేయాలి.',
        Hindi: 'सही या गलत: चलने या हाथ उठाने के लिए कंकाल तंत्र और मांसपेशीय तंत्र को साथ काम करना पड़ता है।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! Bones provide the rigid framework and muscles contract to pull them across joints.',
        Telugu: 'సత్యం! ఎముకలు చట్రాన్ని ఇస్తే కండరాలు వాటిని లాగి కదలికను సృష్టిస్తాయి.',
        Hindi: 'सही! हड्डियाँ ढाँचा बनाती हैं और मांसपेशियाँ उन्हें खींचकर गति कराती हैं।',
      }
    ),
    q(
      'sys_q7',
      'systems',
      'mcq',
      'c5_6',
      {
        English: 'How do the respiratory and circulatory systems partner together?',
        Telugu: 'శ్వాసకోశ మరియు రక్తప్రసరణ వ్యవస్థలు ఎలా కలిసి పనిచేస్తాయి?',
        Hindi: 'श्वसन तंत्र और परिसंचरण तंत्र एक साथ कैसे काम करते हैं?',
      },
      [
        { English: 'Lungs pass oxygen into blood, and blood carries it to every cell', Telugu: 'ఊపిరితిత్తులు రక్తంలోకి ఆక్సిజన్ ఇస్తాయి, రక్తం దానిని ప్రతి కణానికి చేరవేస్తుంది', Hindi: 'फेफड़े रक्त में ऑक्सीजन मिलाते हैं और रक्त उसे हर कोशिका तक पहुँचाता है' },
        { English: 'Lungs digest food into the stomach', Telugu: 'ఊపిరితిత్తులు ఆహారాన్ని జీర్ణం చేస్తాయి', Hindi: 'फेफड़े भोजन पचाते हैं' },
        { English: 'Heart breathes air through the nose', Telugu: 'గుండె ముక్కు ద్వారా శ్వాస తీసుకుంటుంది', Hindi: 'हृदय नाक से हवा खींचता है' },
        { English: 'They never interact', Telugu: 'అవి ఎప్పుడూ కలిసి పనిచేయవు', Hindi: 'वे आपस में नहीं जुड़ते' },
      ],
      0,
      {
        English: 'Oxygen enters blood in the lungs and the heart pumps that oxygen-rich blood everywhere.',
        Telugu: 'ఊపిరితిత్తులలో రక్తం ఆక్సిజన్ గ్రహించగా గుండె దానిని శరీరం అంతటా పంపుతుంది.',
        Hindi: 'फेफड़ों में रक्त ऑक्सीजन ग्रहण करता है और हृदय उसे पूरे शरीर में भेजता है।',
      }
    ),
    q(
      'sys_q8',
      'systems',
      'mcq',
      'c5_6',
      {
        English: 'In the circulatory system, what is the difference between arteries and veins?',
        Telugu: 'రక్తప్రసరణ వ్యవస్థలో ధమనులు మరియు సిరల మధ్య తేడా ఏమిటి?',
        Hindi: 'परिसंचरण तंत्र में धमनियों और शिराओं में क्या अंतर है?',
      },
      [
        { English: 'Arteries carry blood away from the heart; veins carry blood back to the heart', Telugu: 'ధమనులు గుండె నుండి బయటకు, సిరలు తిరిగి గుండెకు రక్తాన్ని చేరవేస్తాయి', Hindi: 'धमनियाँ हृदय से बाहर और शिराएँ हृदय की ओर रक्त ले जाती हैं' },
        { English: 'Veins carry air and arteries carry food', Telugu: 'సిరలు గాలిని, ధమనులు ఆహారాన్ని మోస్తాయి', Hindi: 'शिराएँ हवा और धमनियाँ भोजन ले जाती हैं' },
        { English: 'Arteries are bones and veins are muscles', Telugu: 'ధమనులు ఎముకలు, సిరలు కండరాలు', Hindi: 'धमनियाँ हड्डियाँ और शिराएँ मांसपेशियाँ हैं' },
        { English: 'There is no difference', Telugu: 'తేడా ఏమీ లేదు', Hindi: 'कोई अंतर नहीं है' },
      ],
      0,
      {
        English: 'Arteries carry blood away from the heart under higher pressure; veins return blood to the heart.',
        Telugu: 'ధమనులు గుండె నుండి బయటకు, సిరలు తిరిగి గుండెకు రక్తాన్ని తెస్తాయి.',
        Hindi: 'धमनियाँ हृदय से रक्त बाहर ले जाती हैं और शिराएँ उसे वापस हृदय तक लाती हैं।',
      }
    ),
    q(
      'sys_q9',
      'systems',
      'mcq',
      'c5_6',
      {
        English: 'Which dome-shaped muscle beneath the lungs moves down and up to power breathing?',
        Telugu: 'ఊపిరితిత్తుల కింద ఉండి శ్వాసక్రియను నడిపించే కండరం ఏది?',
        Hindi: 'फेफड़ों के नीचे स्थित कौन-सी गुंबद जैसी मांसपेशी साँस चलाने में मदद करती है?',
      },
      [
        { English: 'Diaphragm', Telugu: 'డయాఫ్రామ్', Hindi: 'डायाफ्राम' },
        { English: 'Biceps', Telugu: 'బైసెప్స్', Hindi: 'बाइसेप्स' },
        { English: 'Tongue', Telugu: 'నాలుక', Hindi: 'जीभ' },
        { English: 'Calf muscle', Telugu: 'పిక్క కండరం', Hindi: 'पिंडली मांसपेशी' },
      ],
      0,
      {
        English: 'When the diaphragm contracts downward, chest volume expands and air enters the lungs.',
        Telugu: 'డయాఫ్రామ్ కిందికి సంకోచించినప్పుడు గాలి ఊపిరితిత్తులలోకి ప్రవేశిస్తుంది.',
        Hindi: 'डायाफ्राम के नीचे खिंचने पर हवा फेफड़ों में भरती है।',
      }
    ),
    q(
      'sys_q10',
      'systems',
      'mcq',
      'c3_4',
      {
        English: 'Which blood cells help protect the body by fighting harmful germs?',
        Telugu: 'హానికరమైన క్రిములతో పోరాడి శరీరాన్ని రక్షించే రక్త కణాలు ఏవి?',
        Hindi: 'हानिकारक कीटाणुओं से लड़कर शरीर की रक्षा कौन-सी रक्त कोशिकाएँ करती हैं?',
      },
      [
        { English: 'White blood cells', Telugu: 'తెల్ల రక్త కణాలు', Hindi: 'श्वेत रक्त कोशिकाएँ' },
        { English: 'Tooth cells', Telugu: 'దంత కణాలు', Hindi: 'दाँत की कोशिकाएँ' },
        { English: 'Hair cells', Telugu: 'వెంట్రుక కణాలు', Hindi: 'बालों की कोशिकाएँ' },
        { English: 'Nail cells', Telugu: 'గోటి కణాలు', Hindi: 'नाखून की कोशिकाएँ' },
      ],
      0,
      {
        English: 'White blood cells patrol the bloodstream and defend the body against infections.',
        Telugu: 'తెల్ల రక్త కణాలు వ్యాధికారకాల నుండి శరీరాన్ని రక్షిస్తాయి.',
        Hindi: 'श्वेत रक्त कोशिकाएँ संक्रमण और रोगाणुओं से शरीर की रक्षा करती हैं।',
      }
    ),
    q(
      'sys_q11',
      'systems',
      'mcq',
      'c7_8',
      {
        English: 'What is a reflex action in the nervous system?',
        Telugu: 'నాడీ వ్యవస్థలో ప్రతీకార చర్య (రిఫ్లెక్స్) అంటే ఏమిటి?',
        Hindi: 'तंत्रिका तंत्र में प्रतिवर्ती क्रिया (रिफ्लेक्स एक्शन) क्या है?',
      },
      [
        { English: 'A rapid automatic response (like pulling back from heat) routed through the spinal cord', Telugu: 'వెన్నుపాము ద్వారా వేగంగా జరిగే ఆటోమేటిక్ రక్షణ స్పందన', Hindi: 'मेरुरज्जु से होने वाली तेज स्वतः सुरक्षा प्रतिक्रिया (जैसे गर्म चीज़ से हाथ हटाना)' },
        { English: 'Sleeping for 10 hours', Telugu: '10 గంటలు నిద్రపోవడం', Hindi: '10 घंटे सोना' },
        { English: 'Chewing food slowly', Telugu: 'ఆహారాన్ని నెమ్మదిగా నమలడం', Hindi: 'धीरे भोजन चबाना' },
        { English: 'Growing taller', Telugu: 'ఎత్తుగా పెరగడం', Hindi: 'लंबा बढ़ना' },
      ],
      0,
      {
        English: 'Reflex arcs bypass slow conscious thinking so your body reacts immediately to prevent injury.',
        Telugu: 'ప్రతీకార చర్యలు మెదడు ఆలోచనకు ముందే వెన్నుపాము ద్వారా తక్షణమే స్పందించి ప్రమాదాన్ని తప్పిస్తాయి.',
        Hindi: 'प्रतिवर्ती क्रिया मेरुरज्जु द्वारा तुरंत प्रतिक्रिया देकर शरीर को चोट से बचाती है।',
      }
    ),
    q(
      'sys_q12',
      'systems',
      'mcq',
      'c9_10',
      {
        English: 'Why is human blood circulation called "double circulation"?',
        Telugu: 'మానవ రక్తప్రసరణను "ద్వంద్వ రక్తప్రసరణ" అని ఎందుకు అంటారు?',
        Hindi: 'मानव रक्त परिसंचरण को "दोहरा परिसंचरण" क्यों कहा जाता है?',
      },
      [
        { English: 'Blood passes through the heart twice in one complete circuit: pulmonary loop and systemic loop', Telugu: 'ఒక పూర్తి వలయంలో రక్తం గుండె గుండా రెండుసార్లు (ఊపిరితిత్తులు మరియు శరీర మార్గాలలో) ప్రవహిస్తుంది', Hindi: 'एक पूर्ण चक्र में रक्त हृदय से दो बार (फुफ्फुसीय और दैहिक परिपथ) गुजरता है' },
        { English: 'Humans have two hearts', Telugu: 'మానవులకు రెండు గుండెలు ఉంటాయి', Hindi: 'मानव में दो हृदय होते हैं' },
        { English: 'Blood flows backward twice a day', Telugu: 'రక్తం రోజుకు రెండుసార్లు వెనక్కి ప్రవహిస్తుంది', Hindi: 'रक्त दिन में दो बार उल्टा बहता है' },
        { English: 'Only arteries exist', Telugu: 'కేవలం ధమనులు మాత్రమే ఉంటాయి', Hindi: 'केवल धमनियाँ होती हैं' },
      ],
      0,
      {
        English: 'Double circulation keeps oxygenated and deoxygenated blood completely separate for high energy efficiency.',
        Telugu: 'ద్వంద్వ రక్తప్రసరణ శుద్ధ మరియు అశుద్ధ రక్తాన్ని వేరుగా ఉంచి అధిక శక్తిని అందిస్తుంది.',
        Hindi: 'दोहरा परिसंचरण शुद्ध व अशुद्ध रक्त को अलग रखकर उच्च ऊर्जा दक्षता देता है।',
      }
    ),
  ],

  senses: [
    q(
      'sns_q1',
      'senses',
      'match',
      'c1_2',
      {
        English: 'Which sense organ lets us see colors, letters in a book, and traffic lights?',
        Telugu: 'రంగులు, పుస్తకంలోని అక్షరాలు మరియు ట్రాఫిక్ లైట్లను చూడటానికి ఏ ఇంద్రియం సహాయపడుతుంది?',
        Hindi: 'कौन-सा इंद्रिय अंग हमें रंग, किताब के अक्षर और ट्रैफिक लाइट दिखाता है?',
      },
      [
        { English: 'Eyes (Sight)', Telugu: 'కళ్ళు (చూపు)', Hindi: 'आँखें (दृष्टि)' },
        { English: 'Nose (Smell)', Telugu: 'ముక్కు (వాసన)', Hindi: 'नाक (गंध)' },
        { English: 'Tongue (Taste)', Telugu: 'నాలుక (రుచి)', Hindi: 'जीभ (स्वाद)' },
        { English: 'Ears (Hearing)', Telugu: 'చెవులు (వినికిడి)', Hindi: 'कान (श्रवण)' },
      ],
      0,
      {
        English: 'Our eyes detect light and send visual pictures to the brain.',
        Telugu: 'మన కళ్ళు కాంతిని గ్రహించి దృశ్యాలను మెదడుకు పంపుతాయి.',
        Hindi: 'आँखें प्रकाश को ग्रहण कर मस्तिष्क को चित्र भेजती हैं।',
      }
    ),
    q(
      'sns_q2',
      'senses',
      'identify',
      'c1_2',
      {
        English: 'Identify the sense organ on the sides of the head that catches sound waves.',
        Telugu: 'తలకు ఇరువైపులా ఉండి శబ్ద తరంగాలను గ్రహించే ఇంద్రియ అవయవాన్ని గుర్తించండి.',
        Hindi: 'सिर के दोनों ओर ध्वनि तरंगों को सुनने वाले इंद्रिय अंग की पहचान करें।',
      },
      [
        { English: 'Ears', Telugu: 'చెవులు', Hindi: 'कान' },
        { English: 'Nose', Telugu: 'ముక్కు', Hindi: 'नाक' },
        { English: 'Hands', Telugu: 'చేతులు', Hindi: 'हाथ' },
        { English: 'Feet', Telugu: 'పాదాలు', Hindi: 'पैर' },
      ],
      0,
      {
        English: 'Our two ears collect sound vibrations and also help with balance.',
        Telugu: 'మన రెండు చెవులు శబ్ద కంపనాలను గ్రహిస్తాయి మరియు సమతుల్యతకు తోడ్పడతాయి.',
        Hindi: 'हमारे दोनों कान ध्वनि कंपन सुनते हैं और संतुलन बनाने में मदद करते हैं।',
      },
      { targetPartId: 'ears', targetLayer: 'external' }
    ),
    q(
      'sns_q3',
      'senses',
      'mcq',
      'c1_2',
      {
        English: 'Which sense organ has tiny taste buds for sweet, sour, salty, bitter, and savory flavors?',
        Telugu: 'తీపి, పులుపు, ఉప్పు, చేదు రుచులను గుర్తించే రుచి మొగ్గలు ఏ అవయవంపై ఉంటాయి?',
        Hindi: 'मीठा, खट्टा, नमकीन, कड़वा और उमामी स्वाद पहचानने वाली स्वाद कलिकाएँ कहाँ होती हैं?',
      },
      [
        { English: 'Tongue', Telugu: 'నాలుక', Hindi: 'जीभ' },
        { English: 'Knee', Telugu: 'మోకాలు', Hindi: 'घुटना' },
        { English: 'Elbow', Telugu: 'మోచేయి', Hindi: 'कोहनी' },
        { English: 'Hair', Telugu: 'జుట్టు', Hindi: 'बाल' },
      ],
      0,
      {
        English: 'Taste buds on the tongue work with saliva and smell to help us enjoy safe foods.',
        Telugu: 'నాలుకపై ఉండే రుచి మొగ్గలు ఆహార రుచులను మెదడుకు తెలియజేస్తాయి.',
        Hindi: 'जीभ की स्वाद कलिकाएँ लार व गंध के साथ मिलकर स्वाद पहचानती हैं।',
      }
    ),
    q(
      'sns_q4',
      'senses',
      'label',
      'c1_2',
      {
        English: 'Choose the correct sense organ for feeling soft cotton, cool water, or warm sunshine:',
        Telugu: 'మెత్తని దూది, చల్లని నీరు లేదా వెచ్చని ఎండను అనుభవించే ఇంద్రియ అవయవాన్ని ఎంచుకోండి:',
        Hindi: 'कोमल रुई, ठंडे पानी या गुनगुनी धूप को महसूस करने वाले इंद्रिय अंग का लेबल चुनें:',
      },
      [
        { English: 'Skin (Touch)', Telugu: 'చర్మం (స్పర్శ)', Hindi: 'त्वचा (स्पर्श)' },
        { English: 'Teeth', Telugu: 'దంతాలు', Hindi: 'दाँत' },
        { English: 'Ears', Telugu: 'చెవులు', Hindi: 'कान' },
        { English: 'Skull', Telugu: 'పుర్రె', Hindi: 'खोपड़ी' },
      ],
      0,
      {
        English: 'Skin covers our whole body with touch and temperature sensors.',
        Telugu: 'చర్మం అంతటా ఉండే స్పర్శ గ్రాహకాలు వేడి, చలి, మెత్తదనాన్ని తెలియజేస్తాయి.',
        Hindi: 'त्वचा पूरे शरीर में स्पर्श और तापमान महसूस करने के ग्राही रखती है।',
      },
      { targetPartId: 'skin', targetLayer: 'external' }
    ),
    q(
      'sns_q5',
      'senses',
      'mcq',
      'c1_2',
      {
        English: 'Which sense warns you quickly if food is spoiled or if there is smoke in a room?',
        Telugu: 'ఆహారం పాడైపోయినా లేదా గదిలో పొగ ఉన్నా త్వరగా హెచ్చరించే ఇంద్రియం ఏది?',
        Hindi: 'भोजन खराब होने या कमरे में धुआँ होने पर कौन-सी इंद्रिय तुरंत चेतावनी देती है?',
      },
      [
        { English: 'Smell (Nose)', Telugu: 'వాసన (ముక్కు)', Hindi: 'गंध (नाक)' },
        { English: 'Taste', Telugu: 'రుచి', Hindi: 'स्वाद' },
        { English: 'Hearing', Telugu: 'వినికిడి', Hindi: 'श्रवण' },
        { English: 'Balance', Telugu: 'సమతుల్యత', Hindi: 'संतुलन' },
      ],
      0,
      {
        English: 'Olfactory receptors inside the nose detect warning odors like smoke and spoiled food.',
        Telugu: 'ముక్కులోని వాసన గ్రాహకాలు పొగ, పాడైన ఆహారం వాసనను త్వరగా గుర్తిస్తాయి.',
        Hindi: 'नाक के घ्राण ग्राही धुएँ और खराब भोजन की गंध को तुरंत पहचान लेते हैं।',
      }
    ),
    q(
      'sns_q6',
      'senses',
      'true_false',
      'c1_2',
      {
        English: 'True or False: You should NEVER taste unknown liquids or medicines to find out what they are.',
        Telugu: 'సత్యమా అసత్యమా: తెలియని ద్రవాలు లేదా మందులు ఏమిటో తెలుసుకోవడానికి ఎప్పుడూ రుచి చూడకూడదు.',
        Hindi: 'सही या गलत: किसी अनजान तरल या दवाई को पहचानने के लिए उसे कभी चखना नहीं चाहिए।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! Always stay safe and only eat or drink items given by a trusted parent or guardian.',
        Telugu: 'సత్యం! పెద్దలు ఇచ్చిన సురక్షితమైన ఆహారాన్ని మాత్రమే తినాలి.',
        Hindi: 'सही! हमेशा केवल भरोसेमंद बड़े द्वारा दिया गया सुरक्षित भोजन या पानी ही लें।',
      }
    ),
    q(
      'sns_q7',
      'senses',
      'mcq',
      'c3_4',
      {
        English: 'Which organ receives signals from all five sense organs and makes sense of them?',
        Telugu: 'ఐదు ఇంద్రియాల నుండి వచ్చే సందేశాలన్నింటినీ స్వీకరించి అర్థం చేసుకునే అవయవం ఏది?',
        Hindi: 'पाँचों इंद्रियों से आने वाले सभी संदेशों को कौन-सा अंग समझता है?',
      },
      [
        { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
        { English: 'Stomach', Telugu: 'కడుపు', Hindi: 'आमाशय' },
        { English: 'Bladder', Telugu: 'మూత్రాశయం', Hindi: 'मूत्राशय' },
        { English: 'Liver', Telugu: 'కాలేయం', Hindi: 'यकृत' },
      ],
      0,
      {
        English: 'Sensory nerves deliver sight, hearing, smell, taste, and touch messages to the brain.',
        Telugu: 'జ్ఞాన నాడులు ఐదు ఇంద్రియాల సమాచారాన్ని మెదడుకు చేరవేస్తాయి.',
        Hindi: 'संवेदी तंत्रिकाएँ पाँचों इंद्रियों के संदेश मस्तिष्क को पहुँचाती हैं।',
      }
    ),
    q(
      'sns_q8',
      'senses',
      'mcq',
      'c3_4',
      {
        English: 'Why does food often seem less tasty when your nose is blocked with a cold?',
        Telugu: 'జలుబుతో ముక్కు మూసుకుపోయినప్పుడు ఆహారం రుచి తక్కువగా ఎందుకు అనిపిస్తుంది?',
        Hindi: 'जुकाम में नाक बंद होने पर भोजन का स्वाद कम क्यों लगता है?',
      },
      [
        { English: 'Smell and taste work closely together to create flavor', Telugu: 'వాసన మరియు రుచి కలిసి పూర్తి రుచిని ఇస్తాయి', Hindi: 'गंध और स्वाद मिलकर भोजन का पूरा स्वाद बनाते हैं' },
        { English: 'The tongue turns off', Telugu: 'నాలుక పనిచేయదు', Hindi: 'जीभ काम बंद कर देती है' },
        { English: 'Ears stop hearing', Telugu: 'చెవులు వినిపించవు', Hindi: 'कान सुनना बंद कर देते हैं' },
        { English: 'Skin gets dry', Telugu: 'చర్మం పొడిబారుతుంది', Hindi: 'त्वचा सूख जाती है' },
      ],
      0,
      {
        English: 'Food aromas travel up to smell receptors in the nose, enriching our sense of flavor.',
        Telugu: 'ఆహార సువాసన ముక్కులోని వాసన గ్రాహకాలకు చేరి రుచిని మరింత స్పష్టంగా చేస్తుంది.',
        Hindi: 'भोजन की सुगंध नाक के गंध ग्राही तक पहुँचकर स्वाद को पूर्ण बनाती है।',
      }
    ),
    q(
      'sns_q9',
      'senses',
      'mcq',
      'c5_6',
      {
        English: 'Which part of the eye adjusts the pupil size when moving from sunlight into a dim room?',
        Telugu: 'ఎండ నుండి చీకటి గదిలోకి వెళ్లినప్పుడు కంటి పాప పరిమాణాన్ని మార్చే భాగం ఏది?',
        Hindi: 'धूप से कम रोशनी वाले कमरे में जाने पर आँख की पुतली का आकार कौन बदलता है?',
      },
      [
        { English: 'Iris', Telugu: 'ఐరిస్', Hindi: 'आइरिस (परितारिका)' },
        { English: 'Eardrum', Telugu: 'కర్ణభేరి', Hindi: 'कान का पर्दा' },
        { English: 'Taste bud', Telugu: 'రుచి మొగ్గ', Hindi: 'स्वाद कलिका' },
        { English: 'Rib', Telugu: 'పక్కటెముక', Hindi: 'पसली' },
      ],
      0,
      {
        English: 'The colored iris widens the pupil in dim light and narrows it in bright light.',
        Telugu: 'ఐరిస్ తక్కువ కాంతిలో పాపను పెద్దదిగా, ఎక్కువ కాంతిలో చిన్నదిగా చేస్తుంది.',
        Hindi: 'आइरिस कम रोशनी में पुतली को बड़ा और तेज रोशनी में छोटा करता है।',
      }
    ),
    q(
      'sns_q10',
      'senses',
      'mcq',
      'c5_6',
      {
        English: 'Which spiral fluid-filled structure in the inner ear changes sound vibrations into nerve impulses?',
        Telugu: 'లోపలి చెవిలో ధ్వని కంపనాలను నాడీ సంకేతాలుగా మార్చే సర్పిలాకార భాగం ఏది?',
        Hindi: 'भीतरी कान की कौन-सी कुंडलीनुमा संरचना ध्वनि कंपन को तंत्रिका संकेतों में बदलती है?',
      },
      [
        { English: 'Cochlea', Telugu: 'కాక్లియా', Hindi: 'कर्णावर्त (कोक्लिया)' },
        { English: 'Retina', Telugu: 'రెటీనా', Hindi: 'रेटिना' },
        { English: 'Alveoli', Telugu: 'అల్వియోలి', Hindi: 'एल्वियोली' },
        { English: 'Villi', Telugu: 'విల్లై', Hindi: 'रसांकुर' },
      ],
      0,
      {
        English: 'The cochlea contains sensory hair cells that transmit sound information along the auditory nerve.',
        Telugu: 'కాక్లియాలోని సూక్ష్మ కేశ కణాలు శబ్ద సమాచారాన్ని శ్రవణ నాడి ద్వారా మెదడుకు పంపుతాయి.',
        Hindi: 'कोक्लिया की संवेदी कोशिकाएँ ध्वनि संकेतों को श्रवण तंत्रिका से मस्तिष्क तक भेजती हैं।',
      }
    ),
    q(
      'sns_q11',
      'senses',
      'mcq',
      'c3_4',
      {
        English: 'Which habit protects your ears and keeps hearing healthy for life?',
        Telugu: 'జీవితాంతం మీ వినికిడిని ఆరోగ్యంగా ఉంచే మంచి అలవాటు ఏది?',
        Hindi: 'जीवन भर अपनी सुनने की शक्ति को सुरक्षित रखने की सही आदत कौन-सी है?',
      },
      [
        { English: 'Keep headphone volume moderate and never insert sharp objects into ears', Telugu: 'హెడ్‌ఫోన్ శబ్దం తక్కువగా ఉంచి చెవులలో పదునైన వస్తువులు పెట్టకుండా ఉండటం', Hindi: 'हेडफोन की आवाज़ कम रखना और कान में कभी नुकीली चीज़ न डालना' },
        { English: 'Listen at maximum loud volume all day', Telugu: 'రోజంతా గరిష్ట శబ్దంతో వినడం', Hindi: 'दिन भर तेज आवाज़ में सुनना' },
        { English: 'Clean inside the ear with a pencil', Telugu: 'పెన్సిల్‌తో చెవి శుభ్రం చేయడం', Hindi: 'पेंसिल से कान साफ करना' },
        { English: 'Ignore ear discomfort', Telugu: 'చెవి నొప్పిని పట్టించుకోకపోవడం', Hindi: 'कान की परेशानी अनदेखी करना' },
      ],
      0,
      {
        English: 'Gentle volume and keeping objects out of the ear canal protect the delicate eardrum and cochlea.',
        Telugu: 'తక్కువ శబ్దం మరియు చెవిలో వస్తువులు పెట్టకుండా ఉండటం కర్ణభేరిని సురక్షితంగా ఉంచుతాయి.',
        Hindi: 'संतुलित आवाज़ और कान में कोई वस्तु न डालना कान के पर्दे व कोक्लिया की रक्षा करता है।',
      }
    ),
    q(
      'sns_q12',
      'senses',
      'mcq',
      'c7_8',
      {
        English: 'Which specialized retinal cells help us see bright colors during the daytime?',
        Telugu: 'పగటిపూట ప్రకాశవంతమైన రంగులను చూడటానికి సహాయపడే రెటీనా కణాలు ఏవి?',
        Hindi: 'दिन के उजाले में रंग देखने में कौन-सी रेटिना कोशिकाएँ मदद करती हैं?',
      },
      [
        { English: 'Cone cells', Telugu: 'కోన్ కణాలు (శంకు కణాలు)', Hindi: 'शंकु कोशिकाएँ (कोन्स)' },
        { English: 'Red blood cells', Telugu: 'ఎర్ర రక్త కణాలు', Hindi: 'लाल रक्त कोशिकाएँ' },
        { English: 'Bone cells', Telugu: 'ఎముక కణాలు', Hindi: 'अस्थि कोशिकाएँ' },
        { English: 'Platelets', Telugu: 'ప్లేట్‌లెట్లు', Hindi: 'प्लेटलेट्स' },
      ],
      0,
      {
        English: 'Cones detect colors in bright light, while rods detect shapes and movement in dim light.',
        Telugu: 'కోన్ కణాలు రంగులను, రాడ్ కణాలు తక్కువ వెలుతురులో ఆకారాలను గుర్తిస్తాయి.',
        Hindi: 'शंकु कोशिकाएँ रंग पहचानती हैं जबकि शलाकाएँ कम रोशनी में देखने में मदद करती हैं।',
      }
    ),
  ],

  health: [
    q(
      'hlt_q1',
      'health',
      'mcq',
      'c1_2',
      {
        English: 'For at least how long should you wash your hands with soap and clean water to remove germs?',
        Telugu: 'క్రిములు తొలగిపోవడానికి కనీసం ఎంతసేపు సబ్బు, నీటితో చేతులు కడుక్కోవాలి?',
        Hindi: 'कीटाणु दूर करने के लिए साबुन और पानी से कम से कम कितनी देर हाथ धोना चाहिए?',
      },
      [
        { English: '20 seconds', Telugu: '20 సెకన్లు', Hindi: '20 सेकंड' },
        { English: '2 seconds', Telugu: '2 సెకన్లు', Hindi: '2 सेकंड' },
        { English: '1 second', Telugu: '1 సెకను', Hindi: '1 सेकंड' },
        { English: 'Only once a week', Telugu: 'వారానికి ఒకసారి మాత్రమే', Hindi: 'सप्ताह में केवल एक बार' },
      ],
      0,
      {
        English: 'Scrubbing palms, backs, fingers, and thumbs with soap for 20 seconds washes germs away effectively.',
        Telugu: '20 సెకన్ల పాటు సబ్బుతో చేతుల అన్ని భాగాలను రుద్ది కడుక్కోవడం క్రిములను తొలగిస్తుంది.',
        Hindi: '20 सेकंड तक साबुन से हाथ के हर हिस्से को धोना कीटाणुओं को प्रभावी ढंग से हटाता है।',
      }
    ),
    q(
      'hlt_q2',
      'health',
      'mcq',
      'c1_2',
      {
        English: 'How often should you brush your teeth to keep tooth enamel and gums healthy?',
        Telugu: 'దంతాలు మరియు చిగుళ్లు ఆరోగ్యంగా ఉండటానికి రోజుకు ఎన్నిసార్లు బ్రష్ చేయాలి?',
        Hindi: 'दाँतों और मसूड़ों को स्वस्थ रखने के लिए दिन में कितनी बार ब्रश करना चाहिए?',
      },
      [
        { English: 'Twice a day (morning and before bed)', Telugu: 'రోజుకు రెండుసార్లు (ఉదయం, రాత్రి)', Hindi: 'दिन में दो बार (सुबह और सोने से पहले)' },
        { English: 'Once a week', Telugu: 'వారానికి ఒకసారి', Hindi: 'सप्ताह में एक बार' },
        { English: 'Only on holidays', Telugu: 'సెలవుల్లో మాత్రమే', Hindi: 'केवल छुट्टियों में' },
        { English: 'Never', Telugu: 'ఎప్పుడూ కాదు', Hindi: 'कभी नहीं' },
      ],
      0,
      {
        English: 'Brushing twice daily for 2 minutes removes food bits and plaque that cause cavities.',
        Telugu: 'రోజుకు రెండుసార్లు 2 నిమిషాలు బ్రష్ చేయడం దంత క్షయాన్ని నివారిస్తుంది.',
        Hindi: 'दिन में दो बार 2 मिनट ब्रश करने से प्लाक और कैविटी से बचाव होता है।',
      }
    ),
    q(
      'hlt_q3',
      'health',
      'true_false',
      'c1_2',
      {
        English: 'True or False: Covering your mouth and nose with your bent elbow when you cough or sneeze helps stop germs from spreading.',
        Telugu: 'సత్యమా అసత్యమా: దగ్గినప్పుడు లేదా తుమ్మినప్పుడు మడిచిన మోచేయి అడ్డుపెట్టడం క్రిముల వ్యాప్తిని ఆపుతుంది.',
        Hindi: 'सही या गलत: खाँसते या छींकते समय मुड़ी कोहनी से मुँह ढँकना कीटाणुओं को फैलने से रोकता है।',
      },
      TF_OPTIONS,
      0,
      {
        English: 'True! Coughing into your elbow or a tissue keeps your hands clean and protects classmates.',
        Telugu: 'సత్యం! మోచేయి లేదా టిష్యూ వాడటం వల్ల చేతులు శుభ్రంగా ఉండి స్నేహితులు సురక్షితంగా ఉంటారు.',
        Hindi: 'सही! कोहनी या रूमाल के उपयोग से हाथ साफ रहते हैं और सहपाठी सुरक्षित रहते हैं।',
      }
    ),
    q(
      'hlt_q4',
      'health',
      'match',
      'c1_2',
      {
        English: 'Which choice makes a balanced school meal?',
        Telugu: 'సమతుల్య భోజనానికి సరైన ఎంపిక ఏది?',
        Hindi: 'संतुलित विद्यालयी भोजन का सही विकल्प कौन-सा है?',
      },
      [
        { English: 'Grains (rice/roti), protein (dal/eggs/nuts), vegetables, and fresh fruit', Telugu: 'అన్నం/రొట్టె, పప్పు/ప్రోటీన్, కూరగాయలు మరియు తాజా పండ్లు', Hindi: 'रोटी-चावल, दाल/प्रोटीन, हरी सब्जियाँ और ताज़ा फल' },
        { English: 'Only sugary candy and soda', Telugu: 'కేవలం చాక్లెట్లు మరియు సోడా', Hindi: 'केवल मिठाई और कोल्ड ड्रिंक' },
        { English: 'Only fried chips', Telugu: 'కేవలం చిప్స్ మాత్రమే', Hindi: 'केवल तले हुए चिप्स' },
        { English: 'Skipping meals all day', Telugu: 'రోజంతా భోజనం మానేయడం', Hindi: 'पूरे दिन भोजन न करना' },
      ],
      0,
      {
        English: 'A balanced plate gives carbohydrates for energy, proteins for growth, and vitamins/minerals for protection.',
        Telugu: 'సమతుల్య ఆహారం శక్తిని, పెరుగుదలను మరియు వ్యాధి నిరోధక శక్తిని ఇస్తుంది.',
        Hindi: 'संतुलित भोजन ऊर्जा, वृद्धि और रोगों से सुरक्षा तीनों प्रदान करता है।',
      }
    ),
    q(
      'hlt_q5',
      'health',
      'mcq',
      'c1_2',
      {
        English: 'Why is restful sleep every night so important for students?',
        Telugu: 'విద్యార్థులకు ప్రతి రాత్రి మంచి నిద్ర ఎందుకు చాలా ముఖ్యం?',
        Hindi: 'विद्यार्थियों के लिए हर रात पर्याप्त नींद क्यों आवश्यक है?',
      },
      [
        { English: 'The brain organizes new learning in memory and the body grows and repairs itself', Telugu: 'మెదడు చదివిన పాఠాలను భద్రపరుస్తుంది మరియు శరీరం పెరిగి మరమ్మతు చేసుకుంటుంది', Hindi: 'मस्तिष्क सीखे पाठ स्मृति में सहेजता है और शरीर की वृद्धि व मरम्मत होती है' },
        { English: 'Sleep makes bones soft', Telugu: 'నిద్ర ఎముకలను మెత్తగా చేస్తుంది', Hindi: 'नींद हड्डियों को कमजोर करती है' },
        { English: 'Sleep stops digestion forever', Telugu: 'నిద్ర జీర్ణక్రియను పూర్తిగా ఆపుతుంది', Hindi: 'नींद पाचन रोक देती है' },
        { English: 'Students do not need sleep', Telugu: 'విద్యార్థులకు నిద్ర అవసరం లేదు', Hindi: 'विद्यार्थियों को नींद की जरूरत नहीं' },
      ],
      0,
      {
        English: 'Quality sleep (about 9–11 hrs for younger students, 8–10 hrs for teens) boosts memory, mood, and growth.',
        Telugu: 'మంచి నిద్ర జ్ఞాపకశక్తిని, ఆరోగ్యాన్ని మరియు పెరుగుదలను పెంచుతుంది.',
        Hindi: 'अच्छी नींद स्मरण शक्ति, मनोदशा और शारीरिक विकास को मजबूत करती है।',
      }
    ),
    q(
      'hlt_q6',
      'health',
      'mcq',
      'c1_2',
      {
        English: 'How should you carry a school backpack to protect your spine and shoulders?',
        Telugu: 'వెన్నెముక మరియు భుజాలను కాపాడుకోవడానికి స్కూల్ బ్యాగ్ ఎలా వేసుకోవాలి?',
        Hindi: 'रीढ़ और कंधों की सुरक्षा के लिए स्कूल बैग कैसे पहनना चाहिए?',
      },
      [
        { English: 'Wear both shoulder straps evenly with your back straight', Telugu: 'రెండు భుజాల పట్టీలు సమానంగా వేసుకుని నిటారుగా నడవాలి', Hindi: 'दोनों कंधों पर पट्टे बराबर पहनकर सीधे चलना चाहिए' },
        { English: 'Hang a heavy bag on one shoulder only', Telugu: 'బరువైన బ్యాగ్ ఒకే భుజంపై వేసుకోవాలి', Hindi: 'भारी बैग केवल एक कंधे पर लटकाना चाहिए' },
        { English: 'Balance it on your head while running', Telugu: 'పరిగెత్తుతూ తలపై పెట్టుకోవాలి', Hindi: 'दौड़ते समय सिर पर रखना चाहिए' },
        { English: 'Hunch forward tightly', Telugu: 'ముందుకు బాగా వంగి నడవాలి', Hindi: 'आगे झुककर चलना चाहिए' },
      ],
      0,
      {
        English: 'Using both straps spreads the weight symmetrically and prevents back or neck strain.',
        Telugu: 'రెండు పట్టీలు వాడటం వల్ల బరువు సమానంగా పంచబడి వీపు నొప్పి రాకుండా ఉంటుంది.',
        Hindi: 'दोनों पट्टों का उपयोग भार को बराबर बाँटता है और पीठ को सुरक्षित रखता है।',
      }
    ),
    q(
      'hlt_q7',
      'health',
      'mcq',
      'c3_4',
      {
        English: 'Which everyday drink is the healthiest choice to keep your blood, kidneys, and skin hydrated?',
        Telugu: 'రక్తం, మూత్రపిండాలు మరియు చర్మం ఆరోగ్యంగా ఉండటానికి అత్యంత ఉత్తమ పానీయం ఏది?',
        Hindi: 'रक्त, गुर्दों और त्वचा को हाइड्रेट रखने के लिए सबसे स्वस्थ दैनिक पेय कौन-सा है?',
      },
      [
        { English: 'Clean, safe plain water', Telugu: 'శుభ్రమైన సాదా తాగునీరు', Hindi: 'स्वच्छ और सुरक्षित सादा पानी' },
        { English: 'Sugary fizzy soda all day', Telugu: 'చక్కెర సోడా', Hindi: 'मीठा सोडा' },
        { English: 'Salty seawater', Telugu: 'ఉప్పు సముద్రపు నీరు', Hindi: 'खारा समुद्री पानी' },
        { English: 'Artificial syrups', Telugu: 'కృత్రిమ సిరప్‌లు', Hindi: 'कृत्रिम मीठा शरबत' },
      ],
      0,
      {
        English: 'Plain safe drinking water hydrates every organ without excess added sugar.',
        Telugu: 'శుభ్రమైన నీరు అదనపు చక్కెర లేకుండా శరీరంలోని ప్రతి అవయవాన్ని ఆరోగ్యంగా ఉంచుతుంది.',
        Hindi: 'सादा स्वच्छ पानी बिना अतिरिक्त शर्करा के हर अंग को स्वस्थ रखता है।',
      }
    ),
    q(
      'hlt_q8',
      'health',
      'mcq',
      'c3_4',
      {
        English: 'How does about 60 minutes of daily active play or exercise benefit the body?',
        Telugu: 'రోజూ సుమారు 60 నిమిషాల చురుకైన ఆటలు లేదా వ్యాయామం శరీరానికి ఎలా మేలు చేస్తుంది?',
        Hindi: 'प्रतिदिन लगभग 60 मिनट के सक्रिय खेल या व्यायाम से शरीर को क्या लाभ होता है?',
      },
      [
        { English: 'Strengthens heart, lungs, bones, and muscles while boosting focus', Telugu: 'గుండె, ఊపిరితిత్తులు, ఎముకలు, కండరాలను బలపరిచి ఏకాగ్రతను పెంచుతుంది', Hindi: 'हृदय, फेफड़े, हड्डियाँ व मांसपेशियाँ मजबूत करता है और एकाग्रता बढ़ाता है' },
        { English: 'Weakens the heart', Telugu: 'గుండెను బలహీనపరుస్తుంది', Hindi: 'हृदय को कमजोर करता है' },
        { English: 'Stops lungs from breathing', Telugu: 'ఊపిరితిత్తులను ఆపుతుంది', Hindi: 'फेफड़ों को रोकता है' },
        { English: 'Makes muscles disappear', Telugu: 'కండరాలను తగ్గిస్తుంది', Hindi: 'मांसपेशियाँ खत्म करता है' },
      ],
      0,
      {
        English: 'Regular play strengthens the cardiopulmonary and musculoskeletal systems and lifts mood.',
        Telugu: 'క్రమమైన ఆటలు గుండె, ఊపిరితిత్తులు, ఎముకలు మరియు మానసిక ఉత్సాహాన్ని పెంచుతాయి.',
        Hindi: 'नियमित व्यायाम हृदय, फेफड़ों, हड्डियों और मानसिक उत्साह को बढ़ाता है।',
      }
    ),
    q(
      'hlt_q9',
      'health',
      'label',
      'c3_4',
      {
        English: 'Select the prevention habit that stops mosquitoes from breeding near homes and schools:',
        Telugu: 'ఇళ్లు, పాఠశాలల దగ్గర దోమలు పెరగకుండా ఆపే సరైన అలవాటును ఎంచుకోండి:',
        Hindi: 'घरों और विद्यालयों के पास मच्छरों को पनपने से रोकने की सही आदत चुनें:',
      },
      [
        { English: 'Do not allow stagnant water to collect in open containers or puddles', Telugu: 'తెరిచి ఉన్న పాత్రలలో లేదా గుంటలలో నీరు నిల్వ ఉండకుండా చూడటం', Hindi: 'खुले बर्तनों या गड्ढों में गंदा पानी जमा न होने देना' },
        { English: 'Leave buckets of open water outside all month', Telugu: 'నెలంతా బయట నీటి బకెట్లు తెరిచి ఉంచడం', Hindi: 'बाहर खुले पानी की बाल्टियाँ छोड़ देना' },
        { English: 'Leave food uncovered', Telugu: 'ఆహారంపై మూత పెట్టకపోవడం', Hindi: 'भोजन खुला छोड़ देना' },
        { English: 'Skip handwashing', Telugu: 'చేతులు కడుక్కోకపోవడం', Hindi: 'हाथ न धोना' },
      ],
      0,
      {
        English: 'Mosquitoes lay eggs in still water—keeping surroundings clean and dry prevents vector-borne diseases.',
        Telugu: 'నిల్వ నీటిలో దోమలు గుడ్లు పెడతాయి—పరిసరాలు పొడిగా, శుభ్రంగా ఉంచడం వ్యాధులను నివారిస్తుంది.',
        Hindi: 'मच्छर रुके हुए पानी में प्रजनन करते हैं—परिवेश साफ व सूखा रखने से बीमारियाँ रुकती हैं।',
      }
    ),
    q(
      'hlt_q10',
      'health',
      'mcq',
      'c5_6',
      {
        English: 'Why does washing hands with SOAP work much better than rinsing with plain water alone?',
        Telugu: 'కేవలం నీటితో కడగడం కంటే సబ్బుతో చేతులు కడుక్కోవడం ఎందుకు మెరుగ్గా పనిచేస్తుంది?',
        Hindi: 'केवल पानी की तुलना में साबुन से हाथ धोना कहीं अधिक प्रभावी क्यों होता है?',
      },
      [
        { English: 'Soap breaks down oily films holding invisible germs so water can rinse them away', Telugu: 'సబ్బు క్రిములను అంటిపెట్టి ఉంచే జిడ్డు పొరను విడగొట్టి నీటితో కడిగివేస్తుంది', Hindi: 'साबुन कीटाणुओं की तैलीय परत को तोड़ देता है जिससे वे पानी के साथ बह जाते हैं' },
        { English: 'Soap only adds fragrance and does not clean', Telugu: 'సబ్బు కేవలం వాసన మాత్రమే ఇస్తుంది', Hindi: 'साबुन केवल खुशबू देता है' },
        { English: 'Plain water never touches skin', Telugu: 'నీరు చర్మాన్ని తాకదు', Hindi: 'पानी त्वचा को नहीं छूता' },
        { English: 'Soap turns skin into metal', Telugu: 'సబ్బు చర్మాన్ని లోహంగా మారుస్తుంది', Hindi: 'साबुन त्वचा को कठोर बना देता है' },
      ],
      0,
      {
        English: 'Soap molecules lift oils, dirt, and microbes off skin surfaces cleanly.',
        Telugu: 'సబ్బు అణువులు జిడ్డు, దుమ్ము మరియు సూక్ష్మజీవులను చర్మం నుండి పూర్తిగా తొలగిస్తాయి.',
        Hindi: 'साबुन के अणु तेल, गंदगी और सूक्ष्मजीवों को त्वचा से पूरी तरह हटा देते हैं।',
      }
    ),
    q(
      'hlt_q11',
      'health',
      'mcq',
      'c5_6',
      {
        English: 'Which nutrient group is mainly responsible for building and repairing muscles and body tissues?',
        Telugu: 'కండరాలు మరియు శరీర కణజాలాల నిర్మాణం, మరమ్మతుకు ప్రధానంగా తోడ్పడే పోషకం ఏది?',
        Hindi: 'मांसपेशियों और शरीर के ऊतकों के निर्माण व मरम्मत के लिए मुख्य पोषक तत्व कौन-सा है?',
      },
      [
        { English: 'Proteins (dal, legumes, milk, eggs, nuts)', Telugu: 'ప్రోటీన్లు (పప్పులు, పాలు, గుడ్లు, గింజలు)', Hindi: 'प्रोटीन (दाल, दूध, अंडे, मेवे)' },
        { English: 'Pure sugar only', Telugu: 'కేవలం చక్కెర', Hindi: 'केवल चीनी' },
        { English: 'Plastic', Telugu: 'ప్లాస్టిక్', Hindi: 'प्लास्टिक' },
        { English: 'Air only', Telugu: 'కేవలం గాలి', Hindi: 'केवल हवा' },
      ],
      0,
      {
        English: 'Proteins supply amino acids needed to grow strong muscles, skin, and enzymes.',
        Telugu: 'ప్రోటీన్లు కండరాలు, కణజాలాల పెరుగుదలకు అవసరమైన అమైనో ఆమ్లాలను అందిస్తాయి.',
        Hindi: 'प्रोटीन मांसपेशियों और ऊतकों की वृद्धि हेतु आवश्यक अमीनो अम्ल देते हैं।',
      }
    ),
    q(
      'hlt_q12',
      'health',
      'mcq',
      'c7_8',
      {
        English: 'If a student feels feverish or unwell, what is the safest step to take?',
        Telugu: 'విద్యార్థికి జ్వరం లేదా నలతగా అనిపిస్తే తీసుకోవాల్సిన అత్యంత సురక్షితమైన చర్య ఏమిటి?',
        Hindi: 'यदि किसी विद्यार्थी को बुखार या अस्वस्थता महसूस हो, तो सबसे सुरक्षित कदम क्या है?',
      },
      [
        { English: 'Tell a parent, guardian, or teacher right away and consult a qualified doctor', Telugu: 'వెంటనే తల్లిదండ్రులు లేదా టీచర్‌కు చెప్పి అర్హత గల డాక్టర్‌ను సంప్రదించాలి', Hindi: 'तुरंत माता-पिता या शिक्षक को बताएँ और योग्य डॉक्टर से परामर्श लें' },
        { English: 'Take random leftover medicine alone', Telugu: 'సొంతంగా తెలియని మందులు వేసుకోవాలి', Hindi: 'बिना पूछे कोई भी दवाई खा लें' },
        { English: 'Hide it and never tell anyone', Telugu: 'ఎవరికీ చెప్పకుండా దాచిపెట్టాలి', Hindi: 'किसी को न बताएँ' },
        { English: 'Stop drinking water', Telugu: 'నీరు తాగడం ఆపేయాలి', Hindi: 'पानी पीना बंद कर दें' },
      ],
      0,
      {
        English: 'Health apps educate us on healthy habits, but only a qualified doctor should diagnose or prescribe treatment.',
        Telugu: 'ఆరోగ్య యాప్‌లు విద్యా సమాచారం మాత్రమే ఇస్తాయి; చికిత్స కోసం ఎప్పుడూ అర్హత గల వైద్యుని సంప్రదించాలి.',
        Hindi: 'शैक्षिक ऐप केवल जागरूकता देते हैं; निदान और उपचार हमेशा योग्य डॉक्टर द्वारा ही होना चाहिए।',
      }
    ),
  ],
};

function bandRank(band: BodyBand): number {
  return BODY_BANDS.indexOf(band);
}

export const QUIZ_LENGTH = 10;
const HANDWRITTEN_PER_QUIZ = 4;
const MODEL_PER_QUIZ = 2;

const generatedCache = new Map<string, QuizQuestion[]>();
function cached(key: string, make: () => QuizQuestion[]): QuizQuestion[] {
  let hit = generatedCache.get(key);
  if (!hit) {
    hit = make();
    generatedCache.set(key, hit);
  }
  return hit;
}

/** Content-made questions for one class band (see quizGenerated.ts). */
export function bandQuestions(category: SectionId, band: BodyBand): QuizQuestion[] {
  return cached(`describe:${category}:${band}`, () => describeQuestions(category, band));
}

export function modelQuestionsFor(category: SectionId): QuizQuestion[] {
  return cached(`model:${category}`, () => modelQuestions(category));
}

/**
 * Builds a 10-question quiz for the child's class.
 * - Hand-written questions only from the child's band or the band just below (never above it).
 * - Up to 2 "which part is glowing on the model" questions (body parts, organs, bones/muscles).
 * - The rest are written from this band's own explanations, so Class 1 and Class 10 get different questions.
 * `attempt` changes the selection and order on every retake; the server rebuilds the same quiz from it.
 */
export function buildQuizFor(
  category: SectionId,
  classNum: number | null | undefined,
  attempt = 0
): QuizQuestion[] {
  const band = bandOf(classNum);
  const rank = bandRank(band);
  const seed = hashString(`${category}:${classNum ?? 0}:${attempt}`);
  const bank = QUIZ_BANKS[category] || [];

  const ownHand = bank.filter((item) => bandRank(item.minBand) === rank);
  const belowHand = bank.filter((item) => bandRank(item.minBand) === rank - 1);
  const olderBank = bank.filter((item) => bandRank(item.minBand) < rank - 1);
  const ownBand = bandQuestions(category, band);
  const lowerBand = rank > 0 ? bandQuestions(category, BODY_BANDS[rank - 1]) : [];
  const models = modelQuestionsFor(category);

  const picked: QuizQuestion[] = [];
  const used = new Set<string>();
  const take = (list: QuizQuestion[], max: number, salt: string) => {
    for (const item of seededShuffle(list, hashString(`${seed}:${salt}`))) {
      if (picked.length >= QUIZ_LENGTH || max <= 0) break;
      if (used.has(item.id)) continue;
      picked.push(item);
      used.add(item.id);
      max -= 1;
    }
  };

  take(ownHand, HANDWRITTEN_PER_QUIZ - 1, 'hand');
  take(belowHand, 1, 'hand-below');
  take(models, MODEL_PER_QUIZ, 'model');
  take(ownBand, QUIZ_LENGTH, 'own');
  // Only if a band runs short: more of its own hand-written questions, the band below, more model
  // questions, then older hand-written ones.
  take(ownHand, QUIZ_LENGTH, 'hand-more');
  take(lowerBand, QUIZ_LENGTH, 'lower');
  take(belowHand, QUIZ_LENGTH, 'hand-below-more');
  take(models, QUIZ_LENGTH, 'model-more');
  take(olderBank, QUIZ_LENGTH, 'older');

  return seededShuffle(picked, hashString(`${seed}:order`));
}

export interface QuizScoreResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  details: Array<{
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }>;
}

export function scoreHumanBodyQuiz(
  questions: QuizQuestion[],
  answers: Record<string, number>
): QuizScoreResult {
  let score = 0;
  const details = questions.map((item) => {
    const selected = typeof answers[item.id] === 'number' ? answers[item.id] : null;
    const isCorrect = selected === item.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: item.id,
      selectedIndex: selected,
      correctIndex: item.correctIndex,
      isCorrect,
    };
  });
  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  return {
    score,
    total,
    percentage,
    passed: score >= 6,
    details,
  };
}
