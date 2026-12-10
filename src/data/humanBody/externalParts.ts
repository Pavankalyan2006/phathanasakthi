// 23 External Body Parts — NCERT/SCERT Classes 1–10 aligned, EN/TE/HI.

import { CONTENT_VERSION, type ContentMeta, type ExternalBodyPart } from './types';

const META: ContentMeta = {
  source: 'Written for this app to follow NCERT EVS & Science (Classes 1–10) and SCERT Telangana Science topics; not yet checked against the textbooks',
  reviewer: 'Not reviewed yet',
  reviewDate: '',
  version: CONTENT_VERSION,
  status: 'needs_review',
};

function makePart(
  id: string,
  meshId: string,
  regionGroup: ExternalBodyPart['regionGroup'],
  cameraView: ExternalBodyPart['cameraView'],
  name: ExternalBodyPart['name'],
  pronunciation: string,
  location: ExternalBodyPart['location'],
  functionSummary: ExternalBodyPart['functionSummary'],
  explanation: ExternalBodyPart['explanation'],
  example: ExternalBodyPart['example'],
  relatedParts: string[],
  checkQuestion: ExternalBodyPart['checkQuestion'],
  animationMode?: ExternalBodyPart['animationMode']
): ExternalBodyPart {
  return {
    id,
    meshId,
    name,
    pronunciation,
    regionGroup,
    cameraView,
    location,
    functionSummary,
    explanation,
    example,
    relatedParts,
    animationMode,
    checkQuestion,
    meta: META,
  };
}

export const EXTERNAL_BODY_PARTS: ExternalBodyPart[] = [
  makePart(
    'head',
    'ext_head',
    'head',
    'front',
    { English: 'Head', Telugu: 'తల', Hindi: 'सिर' },
    'hed',
    {
      English: 'At the very top of your body, supported by the neck.',
      Telugu: 'మెడపై, శరీరానికి అత్యంత పైభాగంలో ఉంటుంది.',
      Hindi: 'गर्दन के ऊपर, शरीर के सबसे ऊपरी भाग में स्थित है।',
    },
    {
      English: 'Holds the brain and our main sense organs: eyes, ears, nose, and mouth.',
      Telugu: 'మెదడును మరియు కళ్ళు, చెవులు, ముక్కు, నోరు వంటి ఇంద్రియాలను కలిగి ఉంటుంది.',
      Hindi: 'मस्तिष्क और आँख, कान, नाक व मुँह जैसे मुख्य इंद्रिय अंगों को धारण करता है।',
    },
    {
      c1_2: {
        English: 'Your head sits on top of your neck. It holds your face, eyes, ears, nose, and mouth.',
        Telugu: 'మీ తల మీ మెడపై ఉంటుంది. ఇందులో ముఖం, కళ్ళు, చెవులు, ముక్కు, నోరు ఉంటాయి.',
        Hindi: 'आपका सिर गर्दन के ऊपर होता है। इसमें चेहरा, आँखें, कान, नाक और मुँह होते हैं।',
      },
      c3_4: {
        English: 'The head protects the brain inside hard skull bones and holds the organs used to see, hear, smell, and speak.',
        Telugu: 'తల లోపలి గట్టి పుర్రె ఎముకలు మెదడును కాపాడుతాయి. చూడటానికి, వినడానికి, మాట్లాడటానికి సహాయపడే అవయవాలు ఇక్కడే ఉంటాయి.',
        Hindi: 'सिर की कठोर खोपड़ी मस्तिष्क की रक्षा करती है और देखने, सुनने, सूँघने व बोलने के अंग यहीं होते हैं।',
      },
      c5_6: {
        English: 'The head houses the cranium (braincase) and facial bones, connecting sensory organs directly to the brain through short nerves.',
        Telugu: 'తలలో కపాలం మరియు ముఖ ఎముకలు ఉంటాయి. ఇంద్రియ అవయవాలు నేరుగా మెదడుతో చిన్న నాడుల ద్వారా కలుస్తాయి.',
        Hindi: 'सिर में कपाल और चेहरे की हड्डियाँ होती हैं, जो संवेदी अंगों को छोटी तंत्रिकाओं से मस्तिष्क से जोड़ती हैं।',
      },
      c7_8: {
        English: 'The head integrates visual, auditory, olfactory, and gustatory receptors close to the central nervous system for rapid processing.',
        Telugu: 'దృష్టి, వినికిడి, వాసన మరియు రుచి గ్రాహకాలు కేంద్ర నాడీ వ్యవస్థకు దగ్గరగా ఉండి వేగంగా స్పందించడానికి తల సహాయపడుతుంది.',
        Hindi: 'सिर दृष्टि, श्रवण, गंध और स्वाद ग्राही अंगों को केंद्रीय तंत्रिका तंत्र के पास रखकर तेज प्रतिक्रिया सुनिश्चित करता है।',
      },
      c9_10: {
        English: 'Cranial bones form a rigid protective vault around the encephalon while cranial nerves transmit sensory and motor signals across the head and neck.',
        Telugu: 'కపాల ఎముకలు మెదడుకు దృఢమైన రక్షణ కవచాన్ని ఏర్పరుస్తాయి; కపాల నాడులు తల, మెడ అంతటా సంకేతాలను ప్రసారం చేస్తాయి.',
        Hindi: 'कपाल की अस्थियाँ मस्तिष्क को सुरक्षित रखती हैं और कपाल तंत्रिकाएँ सिर व गर्दन में संवेदी व प्रेरक संकेत ले जाती हैं।',
      },
    },
    {
      English: 'Nodding your head to say yes or wearing a helmet to protect your head while cycling.',
      Telugu: 'అవునని తల ఊపడం లేదా సైకిల్ తొక్కేటప్పుడు హెల్మెట్ పెట్టుకోవడం.',
      Hindi: 'हाँ कहने के लिए सिर हिलाना या साइकिल चलाते समय हेलमेट पहनना।',
    },
    ['hair', 'eyes', 'ears', 'nose', 'mouth', 'neck'],
    {
      prompt: {
        English: 'Which important internal organ is protected inside the head?',
        Telugu: 'తల లోపల ఏ ముఖ్యమైన అంతర్గత అవయవం రక్షించబడుతుంది?',
        Hindi: 'सिर के अंदर कौन-सा महत्वपूर्ण आंतरिक अंग सुरक्षित रहता है?',
      },
      options: [
        { English: 'Brain', Telugu: 'మెదడు', Hindi: 'मस्तिष्क' },
        { English: 'Stomach', Telugu: 'కడుపు', Hindi: 'पेट' },
        { English: 'Knee', Telugu: 'మోకాలు', Hindi: 'घुटना' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The skull inside the head forms a hard shield that protects the soft brain.',
        Telugu: 'తల లోపలి పుర్రె మెదడును రక్షించే గట్టి కవచంలా పనిచేస్తుంది.',
        Hindi: 'सिर के अंदर की खोपड़ी कोमल मस्तिष्क की रक्षा करती है।',
      },
    }
  ),

  makePart(
    'hair',
    'ext_hair',
    'head',
    'front',
    { English: 'Hair', Telugu: 'జుట్టు', Hindi: 'बाल' },
    'hair',
    {
      English: 'Grows on the scalp at the top and back of the head.',
      Telugu: 'తల పైభాగంలో మరియు వెనుక భాగంలో పెరుగుతుంది.',
      Hindi: 'सिर के ऊपरी और पिछले हिस्से की त्वचा (स्कैल्प) पर उगते हैं।',
    },
    {
      English: 'Protects the scalp from sunlight and helps keep the head warm.',
      Telugu: 'ఎండ నుండి తల చర్మాన్ని కాపాడుతుంది మరియు వెచ్చగా ఉంచుతుంది.',
      Hindi: 'सिर की त्वचा को धूप से बचाते हैं और सिर को गर्म रखने में मदद करते हैं।',
    },
    {
      c1_2: {
        English: 'Hair grows on top of your head. It helps protect your head from hot sun and cool air.',
        Telugu: 'జుట్టు తలపై పెరుగుతుంది. ఇది ఎండ మరియు చలి గాలి నుండి తలను కాపాడుతుంది.',
        Hindi: 'बाल सिर के ऊपर उगते हैं। वे सिर को तेज धूप और ठंडी हवा से बचाते हैं।',
      },
      c3_4: {
        English: 'Hair protects the scalp from sunburn and light bumps, and eyelashes keep dust out of our eyes.',
        Telugu: 'జుట్టు తల చర్మాన్ని ఎండ నుండి కాపాడుతుంది; కనురెప్పలు దుమ్ము కళ్ళలోకి రాకుండా అడ్డుకుంటాయి.',
        Hindi: 'बाल सिर को धूप से बचाते हैं और पलकें आँखों में धूल जाने से रोकती हैं।',
      },
      c5_6: {
        English: 'Hair is made of a strong protein called keratin and grows from tiny roots called follicles under the skin.',
        Telugu: 'జుట్టు కెరాటిన్ అనే బలమైన ప్రోటీన్‌తో తయారవుతుంది మరియు చర్మం కింద ఉండే ఫాలికల్స్ నుండి పెరుగుతుంది.',
        Hindi: 'बाल केराटिन नामक प्रोटीन से बने होते हैं और त्वचा के नीचे स्थित हेयर फॉलिकल्स से बढ़ते हैं।',
      },
      c7_8: {
        English: 'Hair follicles receive nutrients from tiny blood vessels in the dermis, while sebaceous glands add natural oil to prevent dryness.',
        Telugu: 'చర్మం లోపలి రక్తనాళాల నుండి జుట్టు మూలాలకు పోషకాలు అందుతాయి; తైల గ్రంథులు జుట్టు పొడిబారకుండా కాపాడుతాయి.',
        Hindi: 'त्वचा की छोटी रक्त वाहिकाएँ बालों की जड़ों को पोषण देती हैं और तैल ग्रंथियाँ प्राकृतिक नमी बनाए रखती हैं।',
      },
      c9_10: {
        English: 'Hair is an epidermal keratinized appendage that contributes to thermoregulation, UV shielding, and tactile sensitivity around follicles.',
        Telugu: 'జుట్టు కెరాటినైజ్డ్ బాహ్యచర్మ నిర్మాణం; ఇది ఉష్ణోగ్రత నియంత్రణ మరియు UV కిరణాల నుండి రక్షణకు తోడ్పడుతుంది.',
        Hindi: 'बाल केराटिनयुक्त एपिडर्मल संरचना हैं जो ताप-नियमन, यूवी सुरक्षा और स्पर्श संवेदनशीलता में सहायक हैं।',
      },
    },
    {
      English: 'Combing and washing hair regularly keeps the scalp clean and healthy.',
      Telugu: 'క్రమంగా జుట్టు దువ్వుకోవడం, శుభ్రంగా కడుక్కోవడం తల ఆరోగ్యానికి మంచిది.',
      Hindi: 'नियमित कंघी करना और बाल धोना सिर की त्वचा को साफ रखता है।',
    },
    ['head', 'skin'],
    {
      prompt: {
        English: 'What protein makes up human hair?',
        Telugu: 'మానవ జుట్టు ఏ ప్రోటీన్‌తో తయారవుతుంది?',
        Hindi: 'मानव बाल किस प्रोटीन से बने होते हैं?',
      },
      options: [
        { English: 'Keratin', Telugu: 'కెరాటిన్', Hindi: 'केराटिन' },
        { English: 'Calcium', Telugu: 'కాల్షియం', Hindi: 'कैल्शियम' },
        { English: 'Starch', Telugu: 'పిండిపదార్థం', Hindi: 'स्टार्च' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Hair and nails are made mostly of a tough natural protein called keratin.',
        Telugu: 'జుట్టు మరియు గోళ్లు ఎక్కువగా కెరాటిన్ అనే బలమైన ప్రోటీన్‌తో తయారవుతాయి.',
        Hindi: 'बाल और नाखून मुख्य रूप से केराटिन नामक मजबूत प्रोटीन से बनते हैं।',
      },
    }
  ),

  makePart(
    'eyes',
    'ext_eyes',
    'head',
    'front',
    { English: 'Eyes', Telugu: 'కళ్ళు', Hindi: 'आँखें' },
    'eyez',
    {
      English: 'Two organs set safely inside bony eye sockets on the front of the face.',
      Telugu: 'ముఖం ముందు భాగంలో ఎముకల గుంటలలో సురక్షితంగా ఉండే రెండు అవయవాలు.',
      Hindi: 'चेहरे के सामने हड्डी के गड्ढों (नेत्र कोटर) में सुरक्षित दो अंग।',
    },
    {
      English: 'Sense light, colors, shapes, and movement so we can see the world.',
      Telugu: 'కాంతి, రంగులు, ఆకారాలు మరియు కదలికలను గుర్తించి ప్రపంచాన్ని చూపిస్తాయి.',
      Hindi: 'प्रकाश, रंग, आकार और गति को पहचानकर हमें दुनिया दिखाती हैं।',
    },
    {
      c1_2: {
        English: 'We have two eyes on our face. They help us see books, friends, colors, and where we walk.',
        Telugu: 'మన ముఖంపై రెండు కళ్ళు ఉన్నాయి. ఇవి పుస్తకాలు, రంగులు, స్నేహితులను చూడటానికి సహాయపడతాయి.',
        Hindi: 'हमारे चेहरे पर दो आँखें हैं। ये हमें किताबें, रंग, दोस्त और रास्ता देखने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Eyes take in light through the dark pupil in the center. Eyelids blink to keep eyes moist and clean.',
        Telugu: 'కంటి మధ్యలోని నల్లని పాప ద్వారా కాంతి లోపలికి వెళ్తుంది. కనురెప్పలు ఆర్పడం వల్ల కళ్ళు తేమగా, శుభ్రంగా ఉంటాయి.',
        Hindi: 'आँखों की पुतली से प्रकाश अंदर जाता है। पलकें झपकने से आँखें नम और साफ रहती हैं।',
      },
      c5_6: {
        English: 'Light enters through the cornea and lens, forming an image on the retina at the back of the eye. The optic nerve carries this signal to the brain.',
        Telugu: 'కాంతి కార్నియా మరియు లెన్స్ ద్వారా రెటీనాపై ప్రతిబింబాన్ని ఏర్పరుస్తుంది. దృక్ నాడి ఆ సంకేతాన్ని మెదడుకు పంపుతుంది.',
        Hindi: 'प्रकाश कॉर्निया और लेंस से गुजरकर रेटिना पर छवि बनाता है। दृक तंत्रिका यह संकेत मस्तिष्क तक पहुँचाती है।',
      },
      c7_8: {
        English: 'The iris adjusts the pupil size for bright or dim light, while the flexible crystalline lens changes shape to focus on near and far objects.',
        Telugu: 'ఐరిస్ వెలుతురుకు తగ్గట్టుగా పాప పరిమాణాన్ని మారుస్తుంది; లెన్స్ దగ్గరి, దూరపు వస్తువులపై దృష్టి పెడుతుంది.',
        Hindi: 'आइरिस रोशनी के अनुसार पुतली का आकार बदलता है और लेंस पास व दूर की वस्तुओं पर फोकस करता है।',
      },
      c9_10: {
        English: 'Photoreceptors in the retina—rods for low-light vision and cones for color—convert light energy into nerve impulses via the optic nerve to the visual cortex.',
        Telugu: 'రెటీనాలోని రాడ్స్ (తక్కువ కాంతి) మరియు కోన్స్ (రంగులు) కాంతిని నాడీ సంకేతాలుగా మార్చి మెదడులోని దృశ్య కేంద్రానికి పంపుతాయి.',
        Hindi: 'रेटिना की शलाकाएँ (कम रोशनी) और शंकु (रंग) प्रकाश ऊर्जा को तंत्रिका आवेगों में बदलकर मस्तिष्क को भेजते हैं।',
      },
    },
    {
      English: 'Reading your textbook in good light and taking short breaks from screens.',
      Telugu: 'మంచి వెలుతురులో పాఠ్యపుస్తకం చదవడం మరియు స్క్రీన్ చూసేటప్పుడు చిన్న విరామాలు తీసుకోవడం.',
      Hindi: 'अच्छी रोशनी में पुस्तक पढ़ना और स्क्रीन से बीच-बीच में आँखों को आराम देना।',
    },
    ['head', 'ears', 'nose'],
    {
      prompt: {
        English: 'Which part at the back of the eye receives the focused light image?',
        Telugu: 'కంటి వెనుక భాగంలో కాంతి ప్రతిబింబం ఏర్పడే భాగం ఏది?',
        Hindi: 'आँख के पिछले हिस्से में प्रकाश की छवि कहाँ बनती है?',
      },
      options: [
        { English: 'Retina', Telugu: 'రెటీనా', Hindi: 'रेटिना' },
        { English: 'Elbow', Telugu: 'మోచేయి', Hindi: 'कोहनी' },
        { English: 'Ankle', Telugu: 'చీలమండ', Hindi: 'टखना' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The retina acts like a light-sensitive screen at the back of the eye.',
        Telugu: 'రెటీనా కంటి వెనుక భాగంలో కాంతిని గ్రహించే తెరలా పనిచేస్తుంది.',
        Hindi: 'रेटिना आँख के पीछे प्रकाश-संवेदनशील पर्दे की तरह काम करता है।',
      },
    },
    'nervous'
  ),

  makePart(
    'ears',
    'ext_ears',
    'head',
    'left',
    { English: 'Ears', Telugu: 'చెవులు', Hindi: 'कान' },
    'eerz',
    {
      English: 'One on each side of the head.',
      Telugu: 'తలకు ఇరువైపులా ఒకటి చొప్పున ఉంటాయి.',
      Hindi: 'सिर के दोनों ओर एक-एक स्थित होते हैं।',
    },
    {
      English: 'Catch sound waves for hearing and help keep our body balanced.',
      Telugu: 'ధ్వని తరంగాలను గ్రహించి వినడానికి మరియు శరీర సమతుల్యతను కాపాడటానికి సహాయపడతాయి.',
      Hindi: 'ध्वनि तरंगों को सुनने और शरीर का संतुलन बनाए रखने में मदद करते हैं।',
    },
    {
      c1_2: {
        English: 'We have two ears on the sides of our head. They help us hear voices, music, and school bells.',
        Telugu: 'మన తలకు ఇరువైపులా రెండు చెవులు ఉన్నాయి. ఇవి మాటలు, సంగీతం, బడి గంట వినడానికి సహాయపడతాయి.',
        Hindi: 'हमारे सिर के दोनों ओर दो कान हैं। वे आवाजें, संगीत और स्कूल की घंटी सुनने में मदद करते हैं।',
      },
      c3_4: {
        English: 'The outer ear catches sounds and guides them into the ear canal. Never put sharp objects inside the ear.',
        Telugu: 'బయటి చెవి శబ్దాలను సేకరించి లోపలికి పంపుతుంది. చెవిలో పదునైన వస్తువులు ఎప్పుడూ పెట్టకూడదు.',
        Hindi: 'बाहरी कान ध्वनि पकड़कर अंदर भेजता है। कान में कभी नुकीली चीज़ नहीं डालनी चाहिए।',
      },
      c5_6: {
        English: 'Sound waves vibrate the thin eardrum and three tiny bones in the middle ear, sending signals to the inner ear and brain.',
        Telugu: 'ధ్వని తరంగాలు కర్ణభేరిని మరియు మధ్య చెవిలోని మూడు చిన్న ఎముకలను కంపింపజేసి మెదడుకు సంకేతాలు పంపుతాయి.',
        Hindi: 'ध्वनि तरंगें कान के पर्दे और मध्य कान की तीन सूक्ष्म हड्डियों को कंपित कर मस्तिष्क को संकेत भेजती हैं।',
      },
      c7_8: {
        English: 'The spiral cochlea converts fluid vibrations into nerve impulses for hearing, while semicircular canals sense head motion for balance.',
        Telugu: 'కాక్లియా ద్రవ కంపనాలను నాడీ సంకేతాలుగా మారుస్తుంది; అర్ధవృత్తాకార నాళాలు సమతుల్యతను నియంత్రిస్తాయి.',
        Hindi: 'कर्णावर्त (कोक्लिया) कंपन को तंत्रिका संकेतों में बदलता है और अर्धवृत्ताकार नलिकाएँ संतुलन बनाती हैं।',
      },
      c9_10: {
        English: 'Mechanical sound energy is amplified by the ossicles (malleus, incus, stapes) and transduced by hair cells in the organ of Corti via the vestibulocochlear nerve.',
        Telugu: 'మధ్య చెవి ఎముకలు శబ్ద శక్తిని పెంచి, కాక్లియాలోని కేశ కణాల ద్వారా శ్రవణ నాడికి సంకేతాలు అందిస్తాయి.',
        Hindi: 'अस्थिकाएँ (मैलियस, इंकस, स्टेपीज़) ध्वनि कंपन बढ़ाती हैं और कोक्लिया की रोम कोशिकाएँ उन्हें तंत्रिका आवेग में बदलती हैं।',
      },
    },
    {
      English: 'Hearing a teacher explain a lesson or staying steady while riding a bicycle.',
      Telugu: 'టీచర్ చెప్పే పాఠం వినడం లేదా సైకిల్ తొక్కేటప్పుడు సమతుల్యంగా ఉండటం.',
      Hindi: 'शिक्षक का पाठ सुनना या साइकिल चलाते समय संतुलन बनाए रखना।',
    },
    ['head', 'eyes'],
    {
      prompt: {
        English: 'Besides hearing, what else does the inner ear help our body do?',
        Telugu: 'వినడంతో పాటు లోపలి చెవి మన శరీరానికి ఇంకా ఏమి సహాయం చేస్తుంది?',
        Hindi: 'सुनने के अलावा भीतरी कान हमारे शरीर की और क्या मदद करता है?',
      },
      options: [
        { English: 'Keep balance', Telugu: 'సమతుల్యత కాపాడటం', Hindi: 'संतुलन बनाए रखना' },
        { English: 'Digest food', Telugu: 'ఆహారం జీర్ణం చేయడం', Hindi: 'भोजन पचाना' },
        { English: 'Pump blood', Telugu: 'రక్తం పంప్ చేయడం', Hindi: 'रक्त पंप करना' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Fluid-filled loops inside the inner ear tell the brain which way our head moves so we stay balanced.',
        Telugu: 'లోపలి చెవిలోని ద్రవ నాళాలు మన తల కదలికను మెదడుకు తెలిపి సమతుల్యతను కాపాడుతాయి.',
        Hindi: 'भीतरी कान की नलिकाएँ मस्तिष्क को सिर की स्थिति बताती हैं जिससे संतुलन बना रहता है।',
      },
    }
  ),

  makePart(
    'nose',
    'ext_nose',
    'head',
    'front',
    { English: 'Nose', Telugu: 'ముక్కు', Hindi: 'नाक' },
    'nohz',
    {
      English: 'In the center of the face, between the eyes and above the mouth.',
      Telugu: 'ముఖం మధ్యలో, కళ్ళ మధ్య మరియు నోటికి పైన ఉంటుంది.',
      Hindi: 'चेहरे के बीच में, आँखों के मध्य और मुँह के ऊपर स्थित है।',
    },
    {
      English: 'Brings air into the lungs for breathing and detects smells around us.',
      Telugu: 'శ్వాస కోసం గాలిని లోపలికి తీసుకుంటుంది మరియు పరిసరాల వాసనలను గుర్తిస్తుంది.',
      Hindi: 'साँस लेने के लिए हवा अंदर लाती है और आसपास की गंध पहचानती है।',
    },
    {
      c1_2: {
        English: 'Your nose helps you breathe in fresh air and smell flowers, rain, and tasty food.',
        Telugu: 'మీ ముక్కు స్వచ్ఛమైన గాలి పీల్చడానికి మరియు పూలు, ఆహారం వాసన చూడటానికి సహాయపడుతుంది.',
        Hindi: 'आपकी नाक ताज़ी हवा में साँस लेने और फूलों व भोजन की खुशबू सूँघने में मदद करती है।',
      },
      c3_4: {
        English: 'Tiny hairs and moisture inside the nose trap dust before air travels down toward the lungs.',
        Telugu: 'ముక్కు లోపలి చిన్న వెంట్రుకలు మరియు తేమ దుమ్మును ఆపి శుభ్రమైన గాలిని ఊపిరితిత్తులకు పంపుతాయి.',
        Hindi: 'नाक के अंदर के छोटे बाल और नमी धूल को रोककर साफ हवा फेफड़ों तक भेजते हैं।',
      },
      c5_6: {
        English: 'The nasal cavity warms, moistens, and filters inhaled air while olfactory sensors at its top detect scent molecules.',
        Telugu: 'నాసికా కుహరం గాలిని వెచ్చగా, శుభ్రంగా చేస్తుంది; పైభాగంలోని ఘ్రాణ గ్రాహకాలు వాసనలను గుర్తిస్తాయి.',
        Hindi: 'नासा गुहा साँस की हवा को गर्म, नम और साफ करती है, जबकि ऊपरी हिस्से में गंध ग्राही होते हैं।',
      },
      c7_8: {
        English: 'Mucus and ciliated epithelial cells sweep trapped particles out of the airway, and olfactory neurons send smell data directly to the brain.',
        Telugu: 'శ్లేష్మం మరియు సీలియా దుమ్మును తొలగిస్తాయి; ఘ్రాణ నాడులు వాసన సమాచారాన్ని మెదడుకు చేరవేస్తాయి.',
        Hindi: 'श्लेष्मा और रोमयुक्त कोशिकाएँ धूल बाहर निकालती हैं और घ्राण तंत्रिकाएँ गंध का संकेत मस्तिष्क को भेजती हैं।',
      },
      c9_10: {
        English: 'The nasal passages condition inspired air through vascularized mucosa and enable chemoreception via the olfactory epithelium and olfactory bulb.',
        Telugu: 'నాసికా మార్గం పీల్చిన గాలిని శుద్ధి చేసి, ఘ్రాణ ఉపకళ ద్వారా రసాయన సంకేతాలను మెదడుకు పంపుతుంది.',
        Hindi: 'नासा मार्ग श्वसित वायु को अनुकूलित करता है और घ्राण उपकला द्वारा रासायनिक गंध संवेदन करता है।',
      },
    },
    {
      English: 'Smelling warm food cooking or noticing smoke early to stay safe.',
      Telugu: 'వంట వాసన గుర్తించడం లేదా పొగ వాసన పసిగట్టి జాగ్రత్తపడటం.',
      Hindi: 'पकते भोजन की खुशबू पहचानना या धुएँ की गंध से सतर्क होना।',
    },
    ['head', 'mouth'],
    {
      prompt: {
        English: 'How do tiny hairs inside the nose help when we breathe?',
        Telugu: 'మనం శ్వాస తీసుకునేటప్పుడు ముక్కు లోపలి చిన్న వెంట్రుకలు ఎలా సహాయపడతాయి?',
        Hindi: 'साँस लेते समय नाक के अंदर के छोटे बाल कैसे मदद करते हैं?',
      },
      options: [
        { English: 'They trap dust and dirt', Telugu: 'దుమ్ము మరియు మలినాలను ఆపుతాయి', Hindi: 'वे धूल और गंदगी को रोकते हैं' },
        { English: 'They chew food', Telugu: 'ఆహారం నములుతాయి', Hindi: 'वे भोजन चबाते हैं' },
        { English: 'They pump blood', Telugu: 'రక్తం పంప్ చేస్తాయి', Hindi: 'वे रक्त पंप करते हैं' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Nasal hairs and mucus filter dust from air before it reaches the lungs.',
        Telugu: 'ముక్కులోని వెంట్రుకలు మరియు తేమ గాలిలోని దుమ్మును వడపోస్తాయి.',
        Hindi: 'नाक के बाल और नमी हवा की धूल को फेफड़ों तक जाने से पहले छान लेते हैं।',
      },
    },
    'breathing'
  ),

  makePart(
    'mouth',
    'ext_mouth',
    'head',
    'front',
    { English: 'Mouth', Telugu: 'నోరు', Hindi: 'मुँह' },
    'mowth',
    {
      English: 'On the lower front of the face, below the nose.',
      Telugu: 'ముఖం కింది భాగంలో, ముక్కుకు కింద ఉంటుంది.',
      Hindi: 'चेहरे के निचले हिस्से में, नाक के नीचे स्थित है।',
    },
    {
      English: 'Used for eating, tasting, drinking, smiling, and speaking clearly.',
      Telugu: 'తినడానికి, రుచి చూడటానికి, తాగడానికి, నవ్వడానికి మరియు మాట్లాడటానికి ఉపయోగపడుతుంది.',
      Hindi: 'खाने, स्वाद लेने, पीने, मुस्कुराने और स्पष्ट बोलने के काम आता है।',
    },
    {
      c1_2: {
        English: 'Your mouth has lips, teeth, and a tongue. It helps you eat food, drink water, smile, and talk.',
        Telugu: 'మీ నోటిలో పెదవులు, దంతాలు, నాలుక ఉంటాయి. ఇది తినడానికి, నీరు తాగడానికి, మాట్లాడటానికి సహాయపడుతుంది.',
        Hindi: 'आपके मुँह में होंठ, दाँत और जीभ होते हैं। यह खाने, पानी पीने, मुस्कुराने और बोलने में मदद करता है।',
      },
      c3_4: {
        English: 'Digestion starts in the mouth! Teeth break food into small bits and saliva makes it soft to swallow.',
        Telugu: 'జీర్ణక్రియ నోటిలోనే మొదలవుతుంది! దంతాలు ఆహారాన్ని నములుతాయి, లాలాజలం దానిని మెత్తగా చేస్తుంది.',
        Hindi: 'पाचन मुँह में ही शुरू होता है! दाँत भोजन को छोटे टुकड़ों में तोड़ते हैं और लार उसे नरम बनाती है।',
      },
      c5_6: {
        English: 'The oral cavity combines teeth, tongue, and salivary glands to chew food, detect tastes, and shape spoken sounds.',
        Telugu: 'నోటి కుహరంలో దంతాలు, నాలుక, లాలాజల గ్రంథులు కలిసి ఆహారాన్ని నమిలి, రుచిని గుర్తించి, మాటలను స్పష్టంగా చేస్తాయి.',
        Hindi: 'मुख गुहा में दाँत, जीभ और लार ग्रंथियाँ मिलकर भोजन चबाने, स्वाद पहचानने और ध्वनि बनाने में मदद करती हैं।',
      },
      c7_8: {
        English: 'Salivary amylase in the mouth begins chemical breakdown of starch into simpler sugars while the tongue rolls food into a bolus.',
        Telugu: 'లాలాజలంలోని అమైలేజ్ పిండిపదార్థాల రసాయన జీర్ణక్రియను ప్రారంభిస్తుంది; నాలుక ఆహారాన్ని మింగడానికి వీలుగా చేస్తుంది.',
        Hindi: 'लार में मौजूद एमाइलेज स्टार्च का रासायनिक पाचन शुरू करता है और जीभ भोजन को निगलने योग्य बनाती है।',
      },
      c9_10: {
        English: 'The buccal cavity initiates both mechanical mastication and enzymatic digestion (salivary amylase) while acting as an articulating chamber for speech.',
        Telugu: 'ముఖ కుహరం యాంత్రిక మరియు ఎంజైమ్ జీర్ణక్రియను ప్రారంభించడంతో పాటు భాషణ ధ్వనులను రూపొందిస్తుంది.',
        Hindi: 'मुख गुहा यांत्रिक चर्वण व एंजाइमी पाचन प्रारंभ करती है और वाणी उच्चारण के कक्ष का कार्य करती है।',
      },
    },
    {
      English: 'Chewing an apple thoroughly and reading a poem aloud in class.',
      Telugu: 'ఆపిల్ బాగా నమిలి తినడం మరియు తరగతిలో పద్యం చదవడం.',
      Hindi: 'सेब को अच्छी तरह चबाकर खाना और कक्षा में कविता सुनाना।',
    },
    ['teeth', 'head', 'nose'],
    {
      prompt: {
        English: 'Where does the digestion of food first begin?',
        Telugu: 'ఆహారం జీర్ణం కావడం మొదట ఎక్కడ ప్రారంభమవుతుంది?',
        Hindi: 'भोजन का पाचन सबसे पहले कहाँ शुरू होता है?',
      },
      options: [
        { English: 'In the mouth', Telugu: 'నోటిలో', Hindi: 'मुँह में' },
        { English: 'In the feet', Telugu: 'పాదాలలో', Hindi: 'पैरों में' },
        { English: 'In the ears', Telugu: 'చెవులలో', Hindi: 'कानों में' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Teeth chew food and saliva starts breaking down starch right inside the mouth.',
        Telugu: 'దంతాలు ఆహారాన్ని నమలడం మరియు లాలాజలం కలవడంతో నోటిలోనే జీర్ణక్రియ మొదలవుతుంది.',
        Hindi: 'मुँह में दाँत भोजन चबाते हैं और लार स्टार्च को तोड़ना शुरू करती है।',
      },
    },
    'digestion'
  ),

  makePart(
    'teeth',
    'ext_teeth',
    'head',
    'front',
    { English: 'Teeth', Telugu: 'దంతాలు', Hindi: 'दाँत' },
    'teeth',
    {
      English: 'Arranged in upper and lower rows inside the mouth.',
      Telugu: 'నోటి లోపల పై మరియు కింది దవడలలో వరుసగా ఉంటాయి.',
      Hindi: 'मुँह के अंदर ऊपरी और निचले जबड़े में कतार में स्थित होते हैं।',
    },
    {
      English: 'Bite, tear, and grind food into small pieces and help us pronounce words.',
      Telugu: 'ఆహారాన్ని కొరకడానికి, చీల్చడానికి, మెత్తగా నమలడానికి మరియు స్పష్టంగా మాట్లాడటానికి సహాయపడతాయి.',
      Hindi: 'भोजन को काटने, चीरने और पीसने तथा शब्दों का सही उच्चारण करने में मदद करते हैं।',
    },
    {
      c1_2: {
        English: 'Teeth are white and hard. They help us bite and chew food so our tummy can use it easily.',
        Telugu: 'దంతాలు తెల్లగా, గట్టిగా ఉంటాయి. ఇవి ఆహారాన్ని కొరికి నమలడానికి సహాయపడతాయి.',
        Hindi: 'दाँत सफेद और मजबूत होते हैं। वे भोजन काटने और चबाने में मदद करते हैं।',
      },
      c3_4: {
        English: 'Children first have 20 milk teeth, which are later replaced by up to 32 permanent teeth. Brushing twice a day protects them.',
        Telugu: 'పిల్లలకు మొదట 20 పాల దంతాలు వస్తాయి, తరువాత 32 శాశ్వత దంతాలు పెరుగుతాయి. రోజుకు రెండుసార్లు బ్రష్ చేయడం ముఖ్యం.',
        Hindi: 'बच्चों में पहले 20 दूध के दाँत होते हैं, बाद में 32 स्थायी दाँत आते हैं। दिन में दो बार ब्रश करना जरूरी है।',
      },
      c5_6: {
        English: 'Humans have four tooth types: incisors (cutting), canines (tearing), premolars and molars (crushing and grinding).',
        Telugu: 'మానవులకు 4 రకాల దంతాలు ఉంటాయి: కుంతకాలు (కొరకడం), రదనికలు (చీల్చడం), అగ్రచర్వణకాలు, చర్వణకాలు (నమలడం).',
        Hindi: 'मानव में 4 प्रकार के दाँत होते हैं: कृंतक (काटना), रदनक (चीरना), अग्रचर्वणक और चर्वणक (पीसना)।',
      },
      c7_8: {
        English: 'Each tooth is coated in enamel—the hardest substance in the human body—over dentin and a living pulp cavity with nerves and blood vessels.',
        Telugu: 'ప్రతి దంతం పైన శరీరంలోనే అత్యంత గట్టి పదార్థమైన ఎనామెల్ పొర, కింద డెంటిన్ మరియు లోపల నాడులు ఉంటాయి.',
        Hindi: 'हर दाँत पर शरीर का सबसे कठोर पदार्थ इनेमल होता है, जिसके नीचे डेंटिन और जीवित पल्प होता है।',
      },
      c9_10: {
        English: 'Heterodont dentition supports omnivorous mechanical digestion; acids produced by oral bacteria metabolizing sugars demineralize enamel unless removed by hygiene.',
        Telugu: 'విభిన్న దంతాల అమరిక ఆహారాన్ని చిన్న కణాలుగా మారుస్తుంది; బ్యాక్టీరియా ఉత్పత్తి చేసే ఆమ్లాల నుండి బ్రషింగ్ ఎనామెల్‌ను కాపాడుతుంది.',
        Hindi: 'विभिन्न प्रकार के दाँत यांत्रिक पाचन में सहायक हैं; नियमित सफाई से मुख जीवाणुओं द्वारा बने अम्ल से इनेमल सुरक्षित रहता है।',
      },
    },
    {
      English: 'Using front incisors to bite a guava and back molars to grind roti.',
      Telugu: 'ముందు దంతాలతో జామకాయ కొరకడం మరియు వెనుక దంతాలతో రొట్టె నమలడం.',
      Hindi: 'आगे के दाँतों से अमरूद काटना और पीछे के दाँतों से रोटी चबाना।',
    },
    ['mouth', 'head'],
    {
      prompt: {
        English: 'What is the hard outer protective layer of a tooth called?',
        Telugu: 'దంతం బయటి గట్టి రక్షణ పొరను ఏమంటారు?',
        Hindi: 'दाँत की कठोर बाहरी सुरक्षा परत को क्या कहते हैं?',
      },
      options: [
        { English: 'Enamel', Telugu: 'ఎనామెల్', Hindi: 'इनेमल' },
        { English: 'Cartilage', Telugu: 'మృదులాస్థి', Hindi: 'उपास्थि' },
        { English: 'Muscle', Telugu: 'కండరం', Hindi: 'मांसपेशी' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Tooth enamel is the hardest tissue in the human body and shields teeth from wear.',
        Telugu: 'ఎనామెల్ మానవ శరీరంలోనే అత్యంత గట్టి కణజాలం మరియు దంతాలను రక్షిస్తుంది.',
        Hindi: 'इनेमल मानव शरीर का सबसे कठोर ऊतक है जो दाँतों की रक्षा करता है।',
      },
    }
  ),

  makePart(
    'neck',
    'ext_neck',
    'head',
    'front',
    { English: 'Neck', Telugu: 'మెడ', Hindi: 'गर्दन' },
    'nek',
    {
      English: 'Connects the head to the shoulders and chest.',
      Telugu: 'తలను భుజాలు మరియు ఛాతీతో కలుపుతుంది.',
      Hindi: 'सिर को कंधों और छाती से जोड़ती है।',
    },
    {
      English: 'Supports the head, lets it turn smoothly, and carries air, food, blood, and nerves.',
      Telugu: 'తలను మోస్తుంది, సులభంగా తిప్పడానికి సహాయపడుతుంది మరియు గాలి, ఆహారం, రక్త మార్గాలను కలిగి ఉంటుంది.',
      Hindi: 'सिर को सहारा देती है, उसे घुमाने में मदद करती है और हवा, भोजन व नसों का मार्ग बनाती है।',
    },
    {
      c1_2: {
        English: 'Your neck joins your head to your body. It helps you look left, right, up, and down.',
        Telugu: 'మీ మెడ తలను శరీరంతో కలుపుతుంది. ఎడమ, కుడి, పైకి, కిందికి చూడటానికి సహాయపడుతుంది.',
        Hindi: 'आपकी गर्दन सिर को शरीर से जोड़ती है। इससे आप दाएँ, बाएँ, ऊपर और नीचे देख सकते हैं।',
      },
      c3_4: {
        English: 'Inside the neck are the windpipe for air, the food pipe for food, and the top part of the backbone.',
        Telugu: 'మెడ లోపల గాలి కోసం శ్వాసనాళం, ఆహారం కోసం అన్నవాహిక మరియు వెన్నెముక పైభాగం ఉంటాయి.',
        Hindi: 'गर्दन के अंदर हवा के लिए श्वास नली, भोजन के लिए भोजन नली और रीढ़ का ऊपरी हिस्सा होता है।',
      },
      c5_6: {
        English: 'Seven cervical vertebrae and a pivot joint allow wide head movement while protecting the spinal cord passing through.',
        Telugu: 'ఏడు గ్రీవ వెన్నుపూసలు మరియు కీలు తలను సులభంగా తిప్పుతూ లోపలి వెన్నుపామును రక్షిస్తాయి.',
        Hindi: 'सात ग्रीवा कशेरुकाएँ और धुराग्र जोड़ सिर को घुमाने देते हैं और भीतर की मेरुरज्जु की रक्षा करते हैं।',
      },
      c7_8: {
        English: 'The neck houses the larynx (voice box), trachea, esophagus, carotid arteries, and thyroid gland within a compact flexible corridor.',
        Telugu: 'మెడలో స్వరపేటిక, శ్వాసనాళం, అన్నవాహిక, ప్రధాన రక్తనాళాలు మరియు థైరాయిడ్ గ్రంథి సురక్షితంగా అమరి ఉంటాయి.',
        Hindi: 'गर्दन में स्वरयंत्र, श्वास नली, ग्रासनली, प्रमुख रक्त वाहिकाएँ और थायरॉयड ग्रंथि स्थित होती हैं।',
      },
      c9_10: {
        English: 'Cervical vertebrae (C1–C7) support cranial weight and articulate via the atlanto-axial pivot joint while safeguarding major neurovascular conduits.',
        Telugu: 'C1–C7 గ్రీవ వెన్నుపూసలు తల బరువును మోస్తూ ప్రధాన నాడీ, రక్త మార్గాలకు రక్షణ కల్పిస్తాయి.',
        Hindi: 'ग्रीवा कशेरुकाएँ (C1–C7) सिर के भार को संभालती हैं और प्रमुख तंत्रिका व रक्त मार्गों की सुरक्षा करती हैं।',
      },
    },
    {
      English: 'Looking both left and right before crossing a road.',
      Telugu: 'రోడ్డు దాటే ముందు ఎడమ మరియు కుడి వైపు చూడటం.',
      Hindi: 'सड़क पार करने से पहले दाएँ और बाएँ देखना।',
    },
    ['head', 'shoulders', 'chest'],
    {
      prompt: {
        English: 'Which two vital tubes pass through the inside of the neck?',
        Telugu: 'మెడ లోపలి నుండి వెళ్లే రెండు ముఖ్యమైన నాళాలు ఏవి?',
        Hindi: 'गर्दन के अंदर से कौन-सी दो महत्वपूर्ण नलियाँ गुजरती हैं?',
      },
      options: [
        { English: 'Windpipe and food pipe', Telugu: 'శ్వాసనాళం మరియు అన్నవాహిక', Hindi: 'श्वास नली और भोजन नली' },
        { English: 'Kneecap and shinbone', Telugu: 'మోకాలి చిప్ప మరియు కాలి ఎముక', Hindi: 'घुटने और पिंडली की हड्डी' },
        { English: 'Fingers and toes', Telugu: 'చేతి వేళ్లు మరియు కాలి వేళ్లు', Hindi: 'उंगलियाँ और पैर के अंगूठे' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The trachea carries air to the lungs and the esophagus carries food to the stomach.',
        Telugu: 'శ్వాసనాళం గాలిని ఊపిరితిత్తులకు, అన్నవాహిక ఆహారాన్ని కడుపుకు చేరవేస్తాయి.',
        Hindi: 'श्वास नली हवा को फेफड़ों तक और ग्रासनली भोजन को पेट तक ले जाती है।',
      },
    }
  ),

  makePart(
    'shoulders',
    'ext_shoulders',
    'arms',
    'front',
    { English: 'Shoulders', Telugu: 'భుజాలు', Hindi: 'कंधे' },
    'shohl-derz',
    {
      English: 'On the upper left and right edges of the torso, joining the arms to the body.',
      Telugu: 'మొండెం పైభాగంలో ఇరువైపులా, చేతులను శరీరంతో కలిపే ప్రదేశంలో ఉంటాయి.',
      Hindi: 'धड़ के ऊपरी दाएँ और बाएँ सिरों पर, जहाँ भुजाएँ शरीर से जुड़ती हैं।',
    },
    {
      English: 'Allow the arms to swing, lift, reach overhead, and carry school bags safely.',
      Telugu: 'చేతులను పైకి ఎత్తడానికి, తిప్పడానికి మరియు బరువులు మోయడానికి సహాయపడతాయి.',
      Hindi: 'भुजाओं को ऊपर उठाने, घुमाने और संतुलन से बैग उठाने में मदद करते हैं।',
    },
    {
      c1_2: {
        English: 'Your two shoulders connect your arms to your body so you can wave and raise your hands.',
        Telugu: 'మీ రెండు భుజాలు చేతులను శరీరంతో కలుపుతాయి. అందువల్ల చేతులు పైకి ఎత్తగలము.',
        Hindi: 'आपके दोनों कंधे भुजाओं को शरीर से जोड़ते हैं जिससे आप हाथ उठा और हिला सकते हैं।',
      },
      c3_4: {
        English: 'Shoulders can move in almost a full circle! Carry your school bag on both shoulders to keep your back comfortable.',
        Telugu: 'భుజాలు దాదాపు పూర్తి వృత్తాకారంలో కదులుతాయి! వీపు ఆరోగ్యంగా ఉండటానికి బ్యాగ్‌ను రెండు భుజాలపై వేసుకోవాలి.',
        Hindi: 'कंधे लगभग पूरे गोल घूम सकते हैं! पीठ सुरक्षित रखने के लिए स्कूल बैग दोनों कंधों पर पहनें।',
      },
      c5_6: {
        English: 'The shoulder uses a ball-and-socket joint formed by the collarbone, shoulder blade, and upper arm bone for wide movement.',
        Telugu: 'భుజంలో బంతి-గిన్నె కీలు ఉంటుంది; ఇది చేతిని అన్ని దిశల్లో తిప్పడానికి సహాయపడుతుంది.',
        Hindi: 'कंधे में कंदुक-खल्लिका (बॉल-एंड-सॉकेट) जोड़ होता है जो भुजा को हर दिशा में घूमने देता है।',
      },
      c7_8: {
        English: 'The pectoral girdle (clavicle and scapula) anchors the humerus while deltoid and rotator cuff muscles stabilize high-range motion.',
        Telugu: 'క్లావికిల్, స్కాపులా ఎముకలు మరియు డెల్టాయిడ్ కండరాలు భుజం కీలును స్థిరంగా ఉంచుతూ విస్తృత కదలికనిస్తాయి.',
        Hindi: 'हँसुली और कंधे की हड्डी (स्कैपुला) डेल्टॉइड मांसपेशियों के साथ भुजा की व्यापक गति को स्थिर रखती हैं।',
      },
      c9_10: {
        English: 'The glenohumeral ball-and-socket articulation trades joint depth for tri-axial mobility, stabilized dynamically by rotator cuff musculature.',
        Telugu: 'గ్లెనోహ్యూమరల్ బంతి-గిన్నె కీలు మూడు అక్షాలలో విస్తృత కదలికను ఇస్తుంది మరియు రొటేటర్ కఫ్ కండరాలతో బలంగా ఉంటుంది.',
        Hindi: 'ग्लेनोह्यूमरल जोड़ तीनों अक्षों में अधिकतम गतिशीलता प्रदान करता है और रोटेटर कफ मांसपेशियों से स्थिर रहता है।',
      },
    },
    {
      English: 'Raising your hand to answer a question or bowling a cricket ball.',
      Telugu: 'తరగతిలో జవాబు చెప్పడానికి చేయి ఎత్తడం లేదా బంతి విసరడం.',
      Hindi: 'कक्षा में उत्तर देने के लिए हाथ उठाना या गेंद फेंकना।',
    },
    ['neck', 'arms', 'chest', 'back'],
    {
      prompt: {
        English: 'Which type of joint gives the shoulder its wide circular movement?',
        Telugu: 'భుజానికి అన్ని వైపులా తిరిగే కదలికను ఇచ్చే కీలు ఏది?',
        Hindi: 'कंधे को चारों ओर घूमने की क्षमता कौन-सा जोड़ देता है?',
      },
      options: [
        { English: 'Ball-and-socket joint', Telugu: 'బంతి-గిన్నె కీలు', Hindi: 'बॉल-एंड-सॉकेट जोड़' },
        { English: 'Fixed joint', Telugu: 'కదలని కీలు', Hindi: 'अचल जोड़' },
        { English: 'Tooth socket', Telugu: 'దంత గుంట', Hindi: 'दाँत की जड़' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The rounded head of the upper arm bone fits into the shoulder socket like a ball in a cup.',
        Telugu: 'పైచేతి ఎముక గుండ్రని చివర భుజం గుంటలో బంతిలా అమరి అన్ని వైపులా తిరుగుతుంది.',
        Hindi: 'ऊपरी बाँह की गोल हड्डी कंधे के गड्ढे में बॉल की तरह फिट होकर चारों ओर घूमती है।',
      },
    },
    'skeleton'
  ),

  makePart(
    'arms',
    'ext_arms',
    'arms',
    'front',
    { English: 'Arms', Telugu: 'చేతులు (బాహువులు)', Hindi: 'भुजाएँ (बाँहें)' },
    'ahrmz',
    {
      English: 'Extend from the shoulders down to the wrists on both sides of the body.',
      Telugu: 'శరీరానికి ఇరువైపులా భుజాల నుండి మణికట్టు వరకు ఉంటాయి.',
      Hindi: 'शरीर के दोनों ओर कंधों से कलाई तक फैली होती हैं।',
    },
    {
      English: 'Reach, lift, carry, push, pull, and help us balance when we walk or run.',
      Telugu: 'వస్తువులను అందుకోవడం, ఎత్తడం, లాగడం మరియు నడిచేటప్పుడు సమతుల్యతకు సహాయపడతాయి.',
      Hindi: 'वस्तुएँ उठाने, पकड़ने, खींचने और दौड़ते समय संतुलन बनाने में मदद करती हैं।',
    },
    {
      c1_2: {
        English: 'You have two arms—one on the left and one on the right. They help you hug, lift books, and play.',
        Telugu: 'మీకు ఎడమ మరియు కుడి రెండు చేతులు ఉన్నాయి. ఇవి పుస్తకాలు పట్టుకోవడానికి, ఆడుకోవడానికి సహాయపడతాయి.',
        Hindi: 'आपकी दो भुजाएँ हैं—एक बाईं और एक दाईं। वे किताबें उठाने और खेलने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Each arm has an upper arm and a forearm connected at the elbow. Muscles inside the arm pull bones so you can lift things.',
        Telugu: 'ప్రతి చేతికి మోచేతి వద్ద కలిసే పైభాగం, కిందిభాగం ఉంటాయి. లోపలి కండరాలు ఎముకలను లాగి కదలికనిస్తాయి.',
        Hindi: 'हर बाँह में ऊपरी और निचला हिस्सा कोहनी पर जुड़ा होता है। भीतर की मांसपेशियाँ हड्डियों को हिलाती हैं।',
      },
      c5_6: {
        English: 'The humerus in the upper arm and radius and ulna in the forearm work with biceps and triceps muscles like levers.',
        Telugu: 'పైచేతిలోని హ్యూమరస్, ముంజేతిలోని రేడియస్, అల్నా ఎముకలు బైసెప్స్, ట్రైసెప్స్ కండరాలతో కలిసి పనిచేస్తాయి.',
        Hindi: 'ऊपरी बाँह की ह्यूमरस और अग्रबाहु की रेडियस व उल्ना हड्डियाँ बाइसेप्स व ट्राइसेप्स के साथ उत्तोलक की तरह काम करती हैं।',
      },
      c7_8: {
        English: 'Antagonistic muscle pairs in the arm alternate contraction and relaxation: biceps flexes the elbow while triceps extends it.',
        Telugu: 'చేతిలోని విరుద్ధ కండర జతలు ఒకటి సంకోచిస్తే మరొకటి విశ్రాంతి తీసుకుంటూ మోచేతిని మడవడానికి, చాచడానికి సహాయపడతాయి.',
        Hindi: 'बाँह की विपरीत मांसपेशी जोड़ी (बाइसेप्स और ट्राइसेप्स) बारी-बारी से सिकुड़कर कोहनी को मोड़ती और सीधी करती है।',
      },
      c9_10: {
        English: 'Upper-limb biomechanics operate primarily as third-class levers, optimizing speed and range of hand placement via coordinated neuromuscular firing.',
        Telugu: 'చేతి ఎముకలు మరియు కండరాలు మూడవ శ్రేణి లివర్‌లా పనిచేస్తూ వేగవంతమైన, ఖచ్చితమైన కదలికలను అందిస్తాయి.',
        Hindi: 'ऊपरी अंग तृतीय श्रेणी के उत्तोलक के रूप में कार्य करते हैं, जिससे हाथ की गति और सटीकता बढ़ती है।',
      },
    },
    {
      English: 'Lifting a water bottle to drink or swinging your arms while running.',
      Telugu: 'నీళ్ళ బాటిల్ ఎత్తి తాగడం లేదా పరిగెత్తేటప్పుడు చేతులు ఊపడం.',
      Hindi: 'पानी की बोतल उठाना या दौड़ते समय बाँहें हिलाना।',
    },
    ['shoulders', 'elbows', 'wrists', 'hands'],
    {
      prompt: {
        English: 'Which pair of muscles works together to bend and straighten the arm?',
        Telugu: 'చేతిని మడవడానికి మరియు చాచడానికి కలిసి పనిచేసే కండరాల జత ఏది?',
        Hindi: 'बाँह को मोड़ने और सीधा करने के लिए कौन-सी दो मांसपेशियाँ मिलकर काम करती हैं?',
      },
      options: [
        { English: 'Biceps and triceps', Telugu: 'బైసెప్స్ మరియు ట్రైసెప్స్', Hindi: 'बाइसेप्स और ट्राइसेप्स' },
        { English: 'Lungs and liver', Telugu: 'ఊపిరితిత్తులు మరియు కాలేయం', Hindi: 'फेफड़े और यकृत' },
        { English: 'Teeth and tongue', Telugu: 'దంతాలు మరియు నాలుక', Hindi: 'दाँत और जीभ' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Biceps contracts to bend the arm, and triceps contracts to straighten it again.',
        Telugu: 'చేయి మడవడానికి బైసెప్స్, తిరిగి చాచడానికి ట్రైసెప్స్ సంకోచిస్తాయి.',
        Hindi: 'बाइसेप्स सिकुड़कर बाँह मोड़ती है और ट्राइसेप्स सिकुड़कर उसे सीधा करती है।',
      },
    },
    'muscle'
  ),

  makePart(
    'elbows',
    'ext_elbows',
    'arms',
    'left',
    { English: 'Elbows', Telugu: 'మోచేతులు', Hindi: 'कोहनियाँ' },
    'el-bohz',
    {
      English: 'In the middle of each arm, between the upper arm and forearm.',
      Telugu: 'ప్రతి చేతి మధ్యలో, పైచేయి మరియు ముంజేయి కలిసే చోట ఉంటాయి.',
      Hindi: 'हर बाँह के मध्य में, ऊपरी बाँह और अग्रबाहु के बीच स्थित होती हैं।',
    },
    {
      English: 'Bend and straighten the arm like a door hinge.',
      Telugu: 'తలుపు కీలులా చేతిని మడవడానికి మరియు చాచడానికి సహాయపడతాయి.',
      Hindi: 'दरवाज़े के कब्जे की तरह बाँह को मोड़ने और सीधा करने में मदद करती हैं।',
    },
    {
      c1_2: {
        English: 'Your elbow lets your arm bend so your hand can reach your mouth, face, and shoulders.',
        Telugu: 'మీ మోచేయి చేతిని మడవడానికి సహాయపడుతుంది, అందువల్ల చేయి ముఖం, నోటి దగ్గరకు వెళ్తుంది.',
        Hindi: 'आपकी कोहनी बाँह को मोड़ती है ताकि आपका हाथ चेहरे और मुँह तक पहुँच सके।',
      },
      c3_4: {
        English: 'The elbow works like a door hinge—it bends forward cleanly and stops from bending backward.',
        Telugu: 'మోచేయి తలుపు కీలులా పనిచేస్తుంది—ముందుకు మడుస్తుంది కానీ వెనుకకు మడవదు.',
        Hindi: 'कोहनी दरवाज़े के कब्जे की तरह एक दिशा में मुड़ती है और पीछे की ओर नहीं मुड़ती।',
      },
      c5_6: {
        English: 'Three arm bones—humerus, radius, and ulna—meet at the elbow hinge joint, cushioned by smooth cartilage.',
        Telugu: 'హ్యూమరస్, రేడియస్, అల్నా అనే మూడు ఎముకలు మోచేతి కీలు వద్ద కలిసి మృదులాస్థితో రక్షించబడతాయి.',
        Hindi: 'ह्यूमरस, रेडियस और उल्ना तीनों हड्डियाँ कोहनी के कब्जेदार जोड़ पर मिलती हैं।',
      },
      c7_8: {
        English: 'Synovial fluid inside the elbow capsule reduces friction during flexion, extension, and forearm rotation.',
        Telugu: 'మోచేతి కీలులోని సైనోవియల్ ద్రవం కదలికల సమయంలో రాపిడిని తగ్గిస్తుంది.',
        Hindi: 'कोहनी के जोड़ में मौजूद साइनोवियल द्रव मुड़ने व घूमने के दौरान घर्षण कम करता है।',
      },
      c9_10: {
        English: 'The humeroulnar hinge joint enables uniaxial flexion/extension while the proximal radioulnar pivot permits pronation and supination of the forearm.',
        Telugu: 'హ్యూమరోఅల్నార్ కీలు మడత కదలికను, రేడియోఅల్నార్ కీలు ముంజేయి తిరిగే కదలికను అందిస్తాయి.',
        Hindi: 'ह्यूमरोअल्नर जोड़ मोड़ने-सीधा करने तथा रेडियोलर्नर जोड़ अग्रबाहु के घूर्णन (प्रोनेशन/सुपाइनेशन) में सक्षम बनाता है।',
      },
    },
    {
      English: 'Bending your elbow to bring a spoon of food to your mouth.',
      Telugu: 'చెంచాతో ఆహారం నోటి దగ్గరకు తీసుకోవడానికి మోచేయి మడవడం.',
      Hindi: 'चम्मच से भोजन मुँह तक लाने के लिए कोहनी मोड़ना।',
    },
    ['arms', 'wrists', 'shoulders'],
    {
      prompt: {
        English: 'What everyday object moves most like your elbow joint?',
        Telugu: 'మీ మోచేతి కీలు ఏ రోజువారీ వస్తువులా కదులుతుంది?',
        Hindi: 'आपकी कोहनी का जोड़ किस रोज़मर्रा की चीज़ की तरह काम करता है?',
      },
      options: [
        { English: 'A door hinge', Telugu: 'తలుపు కీలు (హింజ్)', Hindi: 'दरवाज़े का कब्जा' },
        { English: 'A spinning top', Telugu: 'బొంగరం', Hindi: 'लट्टू' },
        { English: 'A flat brick', Telugu: 'ఇటుక', Hindi: 'ईंट' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The elbow is a hinge joint that swings open and closed in one main plane.',
        Telugu: 'మోచేయి ఒక దిశలో తెరుచుకుని మూసుకునే కీలులా పనిచేస్తుంది.',
        Hindi: 'कोहनी एक कब्जेदार जोड़ है जो मुख्य रूप से एक ही तल में मुड़ता-खुलता है।',
      },
    },
    'skeleton'
  ),

  makePart(
    'wrists',
    'ext_wrists',
    'arms',
    'front',
    { English: 'Wrists', Telugu: 'మణికట్లు', Hindi: 'कलाइयाँ' },
    'rists',
    {
      English: 'Between the end of the forearm and the base of the hand.',
      Telugu: 'ముంజేయి చివర మరియు అరచేతి మొదలు మధ్య ఉంటాయి.',
      Hindi: 'अग्रबाहु के अंत और हाथ के आधार के बीच स्थित होती हैं।',
    },
    {
      English: 'Let the hand tilt up, down, and side to side for writing and holding tools.',
      Telugu: 'రాయడానికి, వస్తువులు పట్టుకోవడానికి చేతిని పైకి, కిందికి, పక్కలకు తిప్పడానికి సహాయపడతాయి.',
      Hindi: 'लिखने और वस्तुएँ पकड़ने के लिए हाथ को ऊपर-नीचे और दाएँ-बाएँ मोड़ने देती हैं।',
    },
    {
      c1_2: {
        English: 'Your wrist connects your hand to your arm so you can wave goodbye and turn doorknobs.',
        Telugu: 'మీ మణికట్టు చేతిని బాహువుతో కలుపుతుంది. అందువల్ల చేయి ఊపడం, డోర్ హ్యాండిల్ తిప్పడం సాధ్యమవుతుంది.',
        Hindi: 'आपकी कलाई हाथ को बाँह से जोड़ती है जिससे आप हाथ हिला और दरवाज़ा खोल सकते हैं।',
      },
      c3_4: {
        English: 'Eight tiny wrist bones glide gently against one another so your hand can move smoothly while drawing or writing.',
        Telugu: 'మణికట్టులోని ఎనిమిది చిన్న ఎముకలు ఒకదానిపై ఒకటి జారుతూ చేతిని సున్నితంగా కదిలిస్తాయి.',
        Hindi: 'कलाई की आठ छोटी हड्डियाँ एक-दूसरे पर फिसलकर लिखने व चित्र बनाने में लचीलापन देती हैं।',
      },
      c5_6: {
        English: 'Carpal bones form a flexible gliding joint while tendons from forearm muscles pass through the wrist to move every finger.',
        Telugu: 'కార్పల్ ఎముకలు జారుడు కీలును ఏర్పరుస్తాయి; ముంజేతి కండరాల టెండన్లు మణికట్టు గుండా వేళ్లను కదిలిస్తాయి.',
        Hindi: 'कार्पल हड्डियाँ फिसलने वाला जोड़ बनाती हैं और अग्रबाहु की कंडराएँ कलाई से होकर उंगलियों को हिलाती हैं।',
      },
      c7_8: {
        English: 'Ligaments bind the eight carpals tightly while the radiocarpal joint allows flexion, extension, and radial/ulnar deviation.',
        Telugu: 'లిగమెంట్లు 8 కార్పల్ ఎముకలను పట్టి ఉంచుతాయి; రేడియోకార్పల్ కీలు చేతిని అన్ని వైపులా వంచడానికి సహాయపడుతుంది.',
        Hindi: 'स्नायुबंधन आठ कार्पल हड्डियों को जोड़े रखते हैं और हाथ को चारों दिशाओं में झुकने की सुविधा देते हैं।',
      },
      c9_10: {
        English: 'The wrist comprises a condyloid radiocarpal joint and intercarpal gliding articulations, forming the carpal tunnel that transmits flexor tendons and the median nerve.',
        Telugu: 'మణికట్టులో కార్పల్ టన్నెల్ ద్వారా ఫ్లెక్సర్ టెండన్లు మరియు మీడియన్ నాడి అరచేతికి చేరుతాయి.',
        Hindi: 'कलाई का कार्पल टनल फ्लेक्सर कंडराओं और मीडियन तंत्रिका को हाथ तक सुरक्षित पहुँचाता है।',
      },
    },
    {
      English: 'Turning your wrist while writing neatly or spinning a skipping rope.',
      Telugu: 'అందంగా రాసేటప్పుడు లేదా స్కిప్పింగ్ రోప్ తిప్పేటప్పుడు మణికట్టు కదిలించడం.',
      Hindi: 'साफ लिखावट करते समय या रस्सी कूदते समय कलाई घुमाना।',
    },
    ['arms', 'elbows', 'hands', 'fingers'],
    {
      prompt: {
        English: 'How many small carpal bones sit inside each human wrist?',
        Telugu: 'ప్రతి మణికట్టులో ఎన్ని చిన్న కార్పల్ ఎముకలు ఉంటాయి?',
        Hindi: 'प्रत्येक कलाई में कितनी छोटी कार्पल हड्डियाँ होती हैं?',
      },
      options: [
        { English: '8 small bones', Telugu: '8 చిన్న ఎముకలు', Hindi: '8 छोटी हड्डियाँ' },
        { English: '1 single bone', Telugu: '1 పెద్ద ఎముక', Hindi: '1 बड़ी हड्डी' },
        { English: '50 bones', Telugu: '50 ఎముకలు', Hindi: '50 हड्डियाँ' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Eight compact carpal bones give the wrist both strength and smooth flexibility.',
        Telugu: 'ఎనిమిది చిన్న కార్పల్ ఎముకలు మణికట్టుకు బలం మరియు వంపు గుణాన్ని ఇస్తాయి.',
        Hindi: 'आठ छोटी कार्पल हड्डियाँ कलाई को मजबूती और लचीलापन दोनों देती हैं।',
      },
    }
  ),

  makePart(
    'hands',
    'ext_hands',
    'arms',
    'front',
    { English: 'Hands', Telugu: 'అరచేతులు', Hindi: 'हाथ' },
    'handz',
    {
      English: 'At the ends of both arms, connected to the wrists.',
      Telugu: 'రెండు చేతుల చివర, మణికట్లకు అనుసంధానమై ఉంటాయి.',
      Hindi: 'दोनों भुजाओं के अंत में, कलाइयों से जुड़े होते हैं।',
    },
    {
      English: 'Grasp objects, write, draw, build, eat, and feel textures.',
      Telugu: 'వస్తువులు పట్టుకోవడం, రాయడం, గీయడం, తినడం మరియు స్పర్శ తెలుసుకోవడానికి ఉపయోగపడతాయి.',
      Hindi: 'वस्तुएँ पकड़ने, लिखने, चित्र बनाने, खाने और स्पर्श महसूस करने के काम आते हैं।',
    },
    {
      c1_2: {
        English: 'You have two hands—left and right. Each hand has a palm and five fingers to hold pencils and toys.',
        Telugu: 'మీకు ఎడమ, కుడి రెండు చేతులు ఉన్నాయి. ప్రతి చేతికి అరచేయి మరియు ఐదు వేళ్లు ఉంటాయి.',
        Hindi: 'आपके दो हाथ हैं। हर हाथ में एक हथेली और पाँच उंगलियाँ होती हैं।',
      },
      c3_4: {
        English: 'Hands are packed with touch sensors and small bones so we can hold a heavy book or pick up a tiny seed.',
        Telugu: 'చేతులలో అనేక స్పర్శ గ్రాహకాలు, చిన్న ఎముకలు ఉండటం వల్ల పెద్ద పుస్తకాన్ని లేదా చిన్న విత్తనాన్ని పట్టుకోగలము.',
        Hindi: 'हाथों में कई स्पर्श ग्राही और छोटी हड्डियाँ होती हैं जिनसे हम भारी किताब या छोटा दाना पकड़ सकते हैं।',
      },
      c5_6: {
        English: 'Each hand contains 27 bones across the wrist, palm (metacarpals), and fingers (phalanges), giving remarkable precision.',
        Telugu: 'ప్రతి చేతిలో మణికట్టు, అరచేయి మరియు వేళ్లలో కలిపి 27 ఎముకలు ఉంటాయి.',
        Hindi: 'प्रत्येक हाथ में कलाई, हथेली और उंगलियों को मिलाकर कुल 27 हड्डियाँ होती हैं।',
      },
      c7_8: {
        English: 'The opposable thumb lets human hands perform both a strong power grip and a delicate precision pinch.',
        Telugu: 'బొటనవేలు ఇతర వేళ్లకు ఎదురుగా తిరగగలగడం వల్ల బలమైన పట్టు మరియు సున్నితమైన పనులు రెండూ సాధ్యమవుతాయి.',
        Hindi: 'विपरीत दिशा में मुड़ने वाला अंगूठा मजबूत पकड़ और सूक्ष्म कार्य दोनों करने में सक्षम बनाता है।',
      },
      c9_10: {
        English: 'Dense mechanoreceptors in palmar skin combined with intrinsic and extrinsic hand musculature provide fine motor dexterity controlled by a large cortical area.',
        Telugu: 'అరచేతి చర్మంలోని స్పర్శ గ్రాహకాలు మరియు కండరాలు మెదడులోని పెద్ద నియంత్రణ కేంద్రంతో కలిసి ఖచ్చితమైన పనులు చేస్తాయి.',
        Hindi: 'हथेली की संवेदी कोशिकाएँ और मांसपेशियाँ मस्तिष्क के बड़े प्रेरक क्षेत्र के नियंत्रण में सूक्ष्म कौशल प्रदान करती हैं।',
      },
    },
    {
      English: 'Washing hands with soap before meals and tying shoelaces.',
      Telugu: 'భోజనానికి ముందు సబ్బుతో చేతులు కడుక్కోవడం మరియు షూ లేసులు కట్టుకోవడం.',
      Hindi: 'भोजन से पहले साबुन से हाथ धोना और जूते के फीते बाँधना।',
    },
    ['wrists', 'fingers', 'skin'],
    {
      prompt: {
        English: 'How many bones are in one human hand (including the wrist)?',
        Telugu: 'మణికట్టుతో కలిపి ఒక మానవ చేతిలో ఎన్ని ఎముకలు ఉంటాయి?',
        Hindi: 'कलाई सहित एक मानव हाथ में कुल कितनी हड्डियाँ होती हैं?',
      },
      options: [
        { English: '27 bones', Telugu: '27 ఎముకలు', Hindi: '27 हड्डियाँ' },
        { English: '4 bones', Telugu: '4 ఎముకలు', Hindi: '4 हड्डियाँ' },
        { English: '100 bones', Telugu: '100 ఎముకలు', Hindi: '100 हड्डियाँ' },
      ],
      correctIndex: 0,
      explanation: {
        English: '8 wrist bones + 5 palm bones + 14 finger bones = 27 bones in each hand.',
        Telugu: '8 మణికట్టు + 5 అరచేతి + 14 వేళ్ల ఎముకలు = మొత్తం 27 ఎముకలు.',
        Hindi: '8 कलाई + 5 हथेली + 14 उंगली की हड्डियाँ = कुल 27 हड्डियाँ।',
      },
    }
  ),

  makePart(
    'fingers',
    'ext_fingers',
    'arms',
    'front',
    { English: 'Fingers', Telugu: 'చేతి వేళ్లు', Hindi: 'उंगलियाँ' },
    'fing-gerz',
    {
      English: 'Five digits extending from the palm of each hand (four fingers and one thumb).',
      Telugu: 'ప్రతి అరచేతి నుండి విస్తరించే ఐదు వేళ్లు (నాలుగు వేళ్లు మరియు ఒక బొటనవేలు).',
      Hindi: 'प्रत्येक हथेली के सिरे पर पाँच अंगुलियाँ (चार उंगलियाँ और एक अंगूठा)।',
    },
    {
      English: 'Perform delicate tasks like writing, buttoning shirts, counting, and feeling fine textures.',
      Telugu: 'రాయడం, బటన్లు పెట్టుకోవడం, లెక్కించడం మరియు సున్నితమైన స్పర్శ తెలుసుకోవడానికి సహాయపడతాయి.',
      Hindi: 'लिखना, बटन लगाना, गिनती करना और बारीक सतह महसूस करना संभव बनाती हैं।',
    },
    {
      c1_2: {
        English: 'You have 10 fingers in all—5 on each hand. Your thumb helps your fingers hold a pencil tightly.',
        Telugu: 'మొత్తం 10 వేళ్లు ఉంటాయి—ఒక్కో చేతికి 5. పెన్సిల్ గట్టిగా పట్టుకోవడానికి బొటనవేలు సహాయపడుతుంది.',
        Hindi: 'आपके कुल 10 उंगलियाँ हैं—हर हाथ में 5। अंगूठा पेंसिल पकड़ने में मदद करता है।',
      },
      c3_4: {
        English: 'Fingertips have unique swirly ridges called fingerprints, and nails protect the soft tips of each finger.',
        Telugu: 'వేలికొనలపై ప్రత్యేకమైన వేలిముద్రలు ఉంటాయి; గోళ్లు సున్నితమైన వేలికొనలను కాపాడుతాయి.',
        Hindi: 'उंगलियों के सिरों पर अनोखे फिंगरप्रिंट होते हैं और नाखून कोमल सिरों की रक्षा करते हैं।',
      },
      c5_6: {
        English: 'Each finger has three small bones (phalanges), while the thumb has two, moved by long tendons like puppet strings from the forearm.',
        Telugu: 'ప్రతి వేలిలో మూడు చిన్న ఎముకలు, బొటనవేలిలో రెండు ఎముకలు ఉంటాయి. ముంజేతి టెండన్లు వీటిని కదిలిస్తాయి.',
        Hindi: 'हर उंगली में तीन और अंगूठे में दो हड्डियाँ (फैलेंजेस) होती हैं जिन्हें अग्रबाहु की कंडराएँ चलाती हैं।',
      },
      c7_8: {
        English: 'Fingertips contain some of the highest concentrations of touch nerve endings in the body, enabling Braille reading and fine craft.',
        Telugu: 'వేలికొనలలో శరీరంలోనే అత్యధిక స్పర్శ నాడీ చివరలు ఉంటాయి, ఇవి బ్రెయిలీ చదవడానికి కూడా తోడ్పడతాయి.',
        Hindi: 'उंगलियों के सिरों पर सर्वाधिक स्पर्श तंत्रिकाएँ होती हैं, जिससे ब्रेल पढ़ना और सूक्ष्म कार्य संभव होते हैं।',
      },
      c9_10: {
        English: 'Phalangeal hinge joints and saddle-joint thumb opposition work with Meissner corpuscles to deliver high-resolution tactile feedback.',
        Telugu: 'వేళ్ల కీళ్ళు మరియు మైస్నర్ గ్రాహకాలు అద్భుతమైన స్పర్శ జ్ఞానాన్ని, సూక్ష్మ కదలికలను అందిస్తాయి.',
        Hindi: 'फैलेंजियल जोड़ और मीस्नर कॉर्पसल्स उच्च-स्तरीय स्पर्श संवेदन व सटीक पकड़ प्रदान करते हैं।',
      },
    },
    {
      English: 'Holding chalk, typing on a keyboard, or playing a musical instrument.',
      Telugu: 'సుద్దముక్క పట్టుకోవడం, కీబోర్డ్ టైప్ చేయడం లేదా సంగీత వాయిద్యం వాయించడం.',
      Hindi: 'चॉक पकड़ना, कीबोर्ड टाइप करना या वाद्ययंत्र बजाना।',
    },
    ['hands', 'wrists', 'skin'],
    {
      prompt: {
        English: 'What protects the soft tips of our fingers?',
        Telugu: 'మన వేళ్ల సున్నితమైన కొనలను ఏమి రక్షిస్తాయి?',
        Hindi: 'हमारी उंगलियों के कोमल सिरों की रक्षा कौन करता है?',
      },
      options: [
        { English: 'Fingernails', Telugu: 'గోళ్లు', Hindi: 'नाखून' },
        { English: 'Ribs', Telugu: 'పక్కటెముకలు', Hindi: 'पसलियाँ' },
        { English: 'Eyelashes', Telugu: 'కనురెప్పలు', Hindi: 'पलकें' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Hard keratin fingernails shield fingertips and help us pick up tiny objects.',
        Telugu: 'గట్టి కెరాటిన్ గోళ్లు వేలికొనలను కాపాడుతాయి మరియు చిన్న వస్తువులు తీయడానికి సహాయపడతాయి.',
        Hindi: 'कठोर केराटिन के नाखून उंगलियों के सिरों की रक्षा करते हैं।',
      },
    }
  ),

  makePart(
    'chest',
    'ext_chest',
    'torso',
    'front',
    { English: 'Chest', Telugu: 'ఛాతీ', Hindi: 'छाती (वक्ष)' },
    'chest',
    {
      English: 'Upper front part of the torso, between the neck and the abdomen.',
      Telugu: 'మొండెం పైభాగంలో, మెడకు మరియు కడుపుకు మధ్య ఉంటుంది.',
      Hindi: 'धड़ का ऊपरी सामने वाला भाग, गर्दन और पेट के बीच स्थित।',
    },
    {
      English: 'Encloses and protects the heart and lungs inside the bony rib cage.',
      Telugu: 'పక్కటెముకల బోను లోపల గుండె మరియు ఊపిరితిత్తులను సురక్షితంగా కాపాడుతుంది.',
      Hindi: 'पसली पिंजर के अंदर हृदय और फेफड़ों को सुरक्षित रखती है।',
    },
    {
      c1_2: {
        English: 'Your chest rises and falls gently every time you breathe in and out. Your heart beats inside it.',
        Telugu: 'మీరు శ్వాస తీసుకున్న ప్రతిసారీ మీ ఛాతీ పైకి కిందికి కదులుతుంది. దీని లోపల మీ గుండె కొట్టుకుంటుంది.',
        Hindi: 'हर साँस के साथ आपकी छाती धीरे से उठती और बैठती है। इसके अंदर आपका हृदय धड़कता है।',
      },
      c3_4: {
        English: 'Behind the chest skin is the rib cage—a curved cage of bones that shields your heart and lungs.',
        Telugu: 'ఛాతీ లోపల ఉన్న పక్కటెముకల బోను గుండె మరియు ఊపిరితిత్తులను దెబ్బల నుండి కాపాడుతుంది.',
        Hindi: 'छाती के अंदर पसलियों का पिंजर होता है जो हृदय और फेफड़ों की रक्षा करता है।',
      },
      c5_6: {
        English: 'The thoracic cavity inside the chest expands as rib muscles and the diaphragm move, drawing fresh oxygen into the lungs.',
        Telugu: 'ఛాతీ లోపలి ఉరఃకుహరం పక్కటెముకల కండరాలు మరియు డయాఫ్రామ్ సహాయంతో విస్తరించి గాలిని లోపలికి తీసుకుంటుంది.',
        Hindi: 'पसलियों की मांसपेशियाँ और डायाफ्राम छाती की गुहा को फैलाते हैं जिससे फेफड़ों में ताज़ी हवा भरती है।',
      },
      c7_8: {
        English: 'The sternum, 12 pairs of ribs, intercostal muscles, and diaphragm form a dynamic pump around the cardiopulmonary organs.',
        Telugu: 'స్టెర్నమ్, 12 జతల పక్కటెముకలు, ఇంటర్‌కోస్టల్ కండరాలు మరియు డయాఫ్రామ్ శ్వాసక్రియకు తోడ్పడతాయి.',
        Hindi: 'उरोस्थि, 12 जोड़ी पसलियाँ और डायाफ्राम हृदय व फेफड़ों की सुरक्षा और श्वसन क्रिया में सहायक हैं।',
      },
      c9_10: {
        English: 'Thoracic volume changes create negative intrathoracic pressure for inspiration while the bony thoracic cage protects the heart, lungs, and great vessels.',
        Telugu: 'ఉరఃకుహర పరిమాణం మారడం వల్ల వాయు పీడన వ్యత్యాసం ఏర్పడి శ్వాసక్రియ జరుగుతుంది.',
        Hindi: 'वक्षीय आयतन के परिवर्तन से ऋणात्मक दाब बनता है जिससे अंतःश्वसन होता है और अस्थि पिंजर प्रमुख अंगों की रक्षा करता है।',
      },
    },
    {
      English: 'Placing a hand over your chest after running to feel your breathing and heartbeat.',
      Telugu: 'పరిగెత్తిన తర్వాత ఛాతీపై చేయి ఉంచి గుండె చప్పుడు మరియు శ్వాసను గమనించడం.',
      Hindi: 'दौड़ने के बाद छाती पर हाथ रखकर धड़कन और साँस महसूस करना।',
    },
    ['shoulders', 'abdomen', 'back'],
    {
      prompt: {
        English: 'Which two major organs sit safely inside the chest?',
        Telugu: 'ఛాతీ లోపల సురక్షితంగా ఉండే రెండు ప్రధాన అవయవాలు ఏవి?',
        Hindi: 'छाती के अंदर कौन-से दो प्रमुख अंग सुरक्षित रहते हैं?',
      },
      options: [
        { English: 'Heart and lungs', Telugu: 'గుండె మరియు ఊపిరితిత్తులు', Hindi: 'हृदय और फेफड़े' },
        { English: 'Brain and ears', Telugu: 'మెదడు మరియు చెవులు', Hindi: 'मस्तिष्क और कान' },
        { English: 'Knees and ankles', Telugu: 'మోకాళ్లు మరియు చీలమండలు', Hindi: 'घुटने और टखने' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The rib cage inside the chest protects both the pumping heart and the breathing lungs.',
        Telugu: 'ఛాతీలోని పక్కటెముకల బోను గుండె మరియు ఊపిరితిత్తులు రెండింటినీ రక్షిస్తుంది.',
        Hindi: 'छाती का पसली पिंजर हृदय और फेफड़ों दोनों की रक्षा करता है।',
      },
    },
    'breathing'
  ),

  makePart(
    'abdomen',
    'ext_abdomen',
    'torso',
    'front',
    { English: 'Abdomen', Telugu: 'ఉదరం (పొట్ట)', Hindi: 'पेट (उदर)' },
    'ab-duh-men',
    {
      English: 'Lower front part of the torso, below the chest and above the hips.',
      Telugu: 'మొండెం కింది ముందు భాగం, ఛాతీకి కింద మరియు తుంటికి పైన ఉంటుంది.',
      Hindi: 'धड़ का निचला सामने वाला भाग, छाती के नीचे और कूल्हों के ऊपर।',
    },
    {
      English: 'Holds the digestive organs—stomach, liver, pancreas, intestines—and supports upright posture.',
      Telugu: 'కడుపు, కాలేయం, క్లోమం, ప్రేగులు వంటి జీర్ణ అవయవాలను కలిగి ఉండి శరీర భంగిమకు మద్దతు ఇస్తుంది.',
      Hindi: 'पेट, यकृत, अग्न्याशय और आँतों जैसे पाचन अंगों को समाहित करता है और मुद्रा को सहारा देता है।',
    },
    {
      c1_2: {
        English: 'Your abdomen (belly) sits below your chest. Inside it, your stomach turns food into energy for play.',
        Telugu: 'మీ పొట్ట ఛాతీకి కింద ఉంటుంది. దీని లోపల ఆహారం శక్తిగా మారుతుంది.',
        Hindi: 'आपका पेट छाती के नीचे होता है। इसके अंदर भोजन से शरीर को ऊर्जा मिलती है।',
      },
      c3_4: {
        English: 'Strong belly muscles protect the stomach, liver, and intestines without hard ribs in front, allowing your torso to bend easily.',
        Telugu: 'ముందు పక్కటెముకలు లేకపోయినా బలమైన ఉదర కండరాలు జీర్ణ అవయవాలను కాపాడుతూ నడుము వంచడానికి వీలు కల్పిస్తాయి.',
        Hindi: 'पेट की मजबूत मांसपेशियाँ पाचन अंगों की रक्षा करती हैं और शरीर को आसानी से झुकने देती हैं।',
      },
      c5_6: {
        English: 'The abdominal cavity houses key digestive and excretory organs including the stomach, liver, intestines, and kidneys toward the back.',
        Telugu: 'ఉదర కుహరంలో కడుపు, కాలేయం, చిన్న-పెద్ద ప్రేగులు మరియు వెనుక భాగంలో మూత్రపిండాలు ఉంటాయి.',
        Hindi: 'उदर गुहा में आमाशय, यकृत, छोटी व बड़ी आँत और पीछे की ओर गुर्दे स्थित होते हैं।',
      },
      c7_8: {
        English: 'Layered abdominal muscles stabilize the spine, assist forced breathing, and safeguard visceral organs during movement.',
        Telugu: 'పొరలుగా ఉండే ఉదర కండరాలు వెన్నెముకకు బలం ఇచ్చి అంతర్గత అవయవాలను కాపాడుతాయి.',
        Hindi: 'उदर की परतदार मांसपेशियाँ रीढ़ को स्थिर रखती हैं और आंतरिक अंगों को सुरक्षा देती हैं।',
      },
      c9_10: {
        English: 'Separated from the thorax by the diaphragm, the abdominopelvic cavity contains the gastrointestinal tract, hepatobiliary organs, and renal system lined by the peritoneum.',
        Telugu: 'డయాఫ్రామ్ ద్వారా ఉరఃకుహరం నుండి వేరై ఉండే ఉదర కుహరంలో జీర్ణ మరియు విసర్జన వ్యవస్థలు ఉంటాయి.',
        Hindi: 'डायाफ्राम द्वारा वक्ष से अलग उदर गुहा में पाचन, यकृत और उत्सर्जन अंग पेरिटोनियम झिल्ली से सुरक्षित रहते हैं।',
      },
    },
    {
      English: 'Feeling your belly expand softly during deep belly breathing in yoga.',
      Telugu: 'యోగాలో లోతైన శ్వాస తీసుకునేటప్పుడు పొట్ట నెమ్మదిగా ఉబ్బడాన్ని గమనించడం.',
      Hindi: 'योग में गहरी साँस लेते समय पेट का धीरे से फूलना महसूस करना।',
    },
    ['chest', 'back', 'legs'],
    {
      prompt: {
        English: 'Which body system has most of its organs inside the abdomen?',
        Telugu: 'ఏ శరీర వ్యవస్థలోని ఎక్కువ అవయవాలు ఉదరం లోపల ఉంటాయి?',
        Hindi: 'किस शरीर तंत्र के अधिकांश अंग उदर (पेट) के भीतर होते हैं?',
      },
      options: [
        { English: 'Digestive system', Telugu: 'జీర్ణ వ్యవస్థ', Hindi: 'पाचन तंत्र' },
        { English: 'Sense of sight', Telugu: 'దృష్టి ఇంద్రియం', Hindi: 'दृष्टि इंद्रिय' },
        { English: 'Hearing system', Telugu: 'వినికిడి వ్యవస్థ', Hindi: 'श्रवण तंत्र' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The stomach, liver, pancreas, and intestines are all located inside the abdomen.',
        Telugu: 'కడుపు, కాలేయం, క్లోమం మరియు ప్రేగులన్నీ ఉదరం లోపలే ఉంటాయి.',
        Hindi: 'आमाशय, यकृत, अग्न्याशय और आँतें सभी उदर के अंदर स्थित होती हैं।',
      },
    },
    'digestion'
  ),

  makePart(
    'back',
    'ext_back',
    'torso',
    'back',
    { English: 'Back', Telugu: 'వీపు', Hindi: 'पीठ' },
    'bak',
    {
      English: 'Rear side of the torso, stretching from the base of the neck down to the hips.',
      Telugu: 'మొండెం వెనుక భాగం, మెడ కింది నుండి తుంటి వరకు విస్తరించి ఉంటుంది.',
      Hindi: 'धड़ का पिछला भाग, गर्दन के नीचे से कूल्हों तक फैला हुआ।',
    },
    {
      English: 'Houses the spine and strong back muscles that keep us standing tall and bending safely.',
      Telugu: 'వెన్నెముక మరియు బలమైన వీపు కండరాలను కలిగి ఉండి నిటారుగా నిలబడటానికి, వంగడానికి సహాయపడుతుంది.',
      Hindi: 'रीढ़ और मजबूत पीठ की मांसपेशियों को धारण करती है जो हमें सीधा खड़ा रखती हैं।',
    },
    {
      c1_2: {
        English: 'Your back is behind your chest and belly. Sitting straight keeps your back happy and strong.',
        Telugu: 'మీ వీపు ఛాతీ మరియు పొట్ట వెనుక ఉంటుంది. నిటారుగా కూర్చోవడం వీపును బలంగా ఉంచుతుంది.',
        Hindi: 'आपकी पीठ छाती और पेट के पीछे होती है। सीधे बैठने से पीठ मजबूत और स्वस्थ रहती है।',
      },
      c3_4: {
        English: 'Run a finger gently down the middle of your back to feel the bumpy spine bones that hold your body upright.',
        Telugu: 'మీ వీపు మధ్యలో తాకితే శరీరాన్ని నిటారుగా నిలబెట్టే వెన్నెముక పూసలు తగులుతాయి.',
        Hindi: 'अपनी पीठ के बीच में हाथ फेरकर आप रीढ़ की छोटी हड्डियों को महसूस कर सकते हैं।',
      },
      c5_6: {
        English: 'The backbone (vertebral column) runs down the center of the back, shielding the spinal cord while allowing twisting and bending.',
        Telugu: 'వీపు మధ్యలో ఉండే వెన్నెముక లోపలి వెన్నుపామును రక్షిస్తూ శరీరం వంగడానికి, తిరగడానికి సహాయపడుతుంది.',
        Hindi: 'पीठ के मध्य में रीढ़ की हड्डी मेरुरज्जु की रक्षा करती है और झुकने व मुड़ने में मदद करती है।',
      },
      c7_8: {
        English: 'Back muscles such as the trapezius and latissimus dorsi support the shoulders and spine; good posture prevents strain.',
        Telugu: 'ట్రాపీజియస్, లాటిసిమస్ డోర్సీ వంటి వీపు కండరాలు భుజాలకు, వెన్నెముకకు బలాన్ని ఇస్తాయి.',
        Hindi: 'पीठ की ट्रैपीज़ियस और लैटिसिमस डॉर्सी मांसपेशियाँ कंधों और रीढ़ को सहारा देती हैं।',
      },
      c9_10: {
        English: 'The dorsal trunk combines the S-curved vertebral column, intervertebral discs, and erector spinae musculature to distribute axial loads efficiently.',
        Telugu: 'S-ఆకారపు వెన్నెముక, డిస్కులు మరియు వీపు కండరాలు శరీర బరువును సమంగా పంచుతాయి.',
        Hindi: 'S-आकार की कशेरुक दंड, अंतरकशेरुकी डिस्क और पृष्ठ मांसपेशियाँ शरीर के भार को संतुलित करती हैं।',
      },
    },
    {
      English: 'Sitting upright on a classroom bench with both feet flat on the floor.',
      Telugu: 'తరగతిలో రెండు పాదాలు నేలపై ఉంచి వీపు నిటారుగా కూర్చోవడం.',
      Hindi: 'कक्षा में दोनों पैर फर्श पर रखकर सीधी पीठ के साथ बैठना।',
    },
    ['shoulders', 'chest', 'abdomen'],
    {
      prompt: {
        English: 'What important column of bones runs down the center of your back?',
        Telugu: 'మీ వీపు మధ్యలో పైనుండి కిందికి ఉండే ముఖ్యమైన ఎముకల వరుస ఏది?',
        Hindi: 'आपकी पीठ के बीचों-बीच कौन-सी महत्वपूर्ण हड्डियों की श्रृंखला होती है?',
      },
      options: [
        { English: 'Spine (backbone)', Telugu: 'వెన్నెముక', Hindi: 'रीढ़ की हड्डी' },
        { English: 'Jawbone', Telugu: 'దవడ ఎముక', Hindi: 'जबड़े की हड्डी' },
        { English: 'Finger bones', Telugu: 'వేళ్ల ఎముకలు', Hindi: 'उंगली की हड्डियाँ' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The spine supports your upper body and protects the delicate spinal cord inside it.',
        Telugu: 'వెన్నెముక పై శరీరాన్ని మోస్తుంది మరియు లోపలి వెన్నుపామును రక్షిస్తుంది.',
        Hindi: 'रीढ़ ऊपरी शरीर को सहारा देती है और भीतर की मेरुरज्जु की रक्षा करती है।',
      },
    },
    'skeleton'
  ),

  makePart(
    'legs',
    'ext_legs',
    'legs',
    'front',
    { English: 'Legs', Telugu: 'కాళ్లు', Hindi: 'टाँगें (पैर)' },
    'legz',
    {
      English: 'Lower limbs extending from the hips down to the ankles.',
      Telugu: 'తుంటి నుండి చీలమండ వరకు విస్తరించి ఉండే కింది అవయవాలు.',
      Hindi: 'कूल्हों से लेकर टखनों तक फैले निचले अंग।',
    },
    {
      English: 'Carry body weight and power standing, walking, running, jumping, and climbing.',
      Telugu: 'శరీర బరువును మోస్తూ నిలబడటం, నడవడం, పరిగెత్తడం, దూకడానికి శక్తినిస్తాయి.',
      Hindi: 'शरीर का भार संभालती हैं और चलने, दौड़ने, कूदने व चढ़ने में शक्ति देती हैं।',
    },
    {
      c1_2: {
        English: 'Your two strong legs help you stand tall, walk to school, run in the playground, and jump.',
        Telugu: 'మీ రెండు బలమైన కాళ్లు నిలబడటానికి, బడికి నడవడానికి, ఆడుకోవడానికి సహాయపడతాయి.',
        Hindi: 'आपकी दो मजबूत टाँगें खड़े होने, स्कूल चलने, दौड़ने और कूदने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Each leg has a thigh on top and a lower leg below the knee. The thigh contains the longest bone in your body.',
        Telugu: 'ప్రతి కాలుకు తొడ మరియు మోకాలి కింది భాగం ఉంటాయి. తొడలో శరీరంలోనే అతి పొడవైన ఎముక ఉంటుంది.',
        Hindi: 'हर टाँग में जाँघ और घुटने के नीचे का हिस्सा होता है। जाँघ में शरीर की सबसे लंबी हड्डी होती है।',
      },
      c5_6: {
        English: 'The femur (thigh bone), tibia, and fibula work with powerful thigh and calf muscles to carry your whole body smoothly.',
        Telugu: 'ఫీమర్ (తొడ ఎముక), టిబియా మరియు ఫిబులా ఎముకలు తొడ, పిక్క కండరాలతో కలిసి శరీరాన్ని నడిపిస్తాయి.',
        Hindi: 'फीमर (जाँघ की हड्डी), टिबिया और फिबुला जाँघ व पिंडली की मांसपेशियों के साथ शरीर को गति देती हैं।',
      },
      c7_8: {
        English: 'Quadriceps and hamstrings act as opposite muscle groups across the hip and knee to generate force for sprinting and climbing stairs.',
        Telugu: 'క్వాడ్రిసెప్స్ మరియు హామ్‌స్ట్రింగ్స్ కండరాలు కలిసి పరిగెత్తడానికి, మెట్లు ఎక్కడానికి అవసరమైన శక్తిని ఉత్పత్తి చేస్తాయి.',
        Hindi: 'क्वाड्रिसेप्स और हैमस्ट्रिंग मांसपेशियाँ मिलकर दौड़ने और सीढ़ियाँ चढ़ने की शक्ति उत्पन्न करती हैं।',
      },
      c9_10: {
        English: 'Lower-limb bones and large antigravity muscles provide bipedal locomotion, shock absorption, and venous return assistance through the skeletal muscle pump.',
        Telugu: 'కాలి ఎముకలు మరియు కండరాలు రెండు కాళ్ల నడకకు, కుదుపులను తట్టుకోవడానికి మరియు రక్తప్రసరణకు తోడ్పడతాయి.',
        Hindi: 'निचले अंगों की हड्डियाँ और मांसपेशियाँ द्विपाद गति, आघात अवशोषण और शिरापरक रक्त प्रवाह में सहायक होती हैं।',
      },
    },
    {
      English: 'Walking to class, climbing stairs, or kicking a football.',
      Telugu: 'తరగతికి నడవడం, మెట్లు ఎక్కడం లేదా ఫుట్‌బాల్ తన్నడం.',
      Hindi: 'कक्षा तक चलना, सीढ़ियाँ चढ़ना या फुटबॉल किक करना।',
    },
    ['knees', 'ankles', 'feet'],
    {
      prompt: {
        English: 'Which bone in the upper leg is the longest and strongest bone in the human body?',
        Telugu: 'మానవ శరీరంలో అతి పొడవైన మరియు బలమైన తొడ ఎముక పేరు ఏమిటి?',
        Hindi: 'मानव शरीर की सबसे लंबी और मजबूत जाँघ की हड्डी का नाम क्या है?',
      },
      options: [
        { English: 'Femur (thigh bone)', Telugu: 'ఫీమర్ (తొడ ఎముక)', Hindi: 'फीमर (जाँघ की हड्डी)' },
        { English: 'Wrist bone', Telugu: 'మణికట్టు ఎముక', Hindi: 'कलाई की हड्डी' },
        { English: 'Rib bone', Telugu: 'పక్కటెముక', Hindi: 'पसली की हड्डी' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The femur runs from the hip to the knee and supports the body during standing and jumping.',
        Telugu: 'ఫీమర్ తుంటి నుండి మోకాలు వరకు ఉండి నిలబడేటప్పుడు, దూకేటప్పుడు బరువును మోస్తుంది.',
        Hindi: 'फीमर कूल्हे से घुटने तक होती है और शरीर का पूरा भार सहती है।',
      },
    },
    'muscle'
  ),

  makePart(
    'knees',
    'ext_knees',
    'legs',
    'front',
    { English: 'Knees', Telugu: 'మోకాళ్లు', Hindi: 'घुटने' },
    'neez',
    {
      English: 'In the middle of each leg, between the thigh and the lower leg.',
      Telugu: 'ప్రతి కాలు మధ్యలో, తొడ మరియు కింది కాలు కలిసే చోట ఉంటాయి.',
      Hindi: 'प्रत्येक टाँग के मध्य में, जाँघ और निचली टाँग के बीच स्थित होते हैं।',
    },
    {
      English: 'Bend the legs smoothly for walking, sitting, squatting, and jumping.',
      Telugu: 'నడవడానికి, కూర్చోవడానికి మరియు దూకడానికి కాళ్లను సులభంగా మడవడానికి సహాయపడతాయి.',
      Hindi: 'चलने, बैठने, उकड़ू बैठने और कूदने के लिए टाँगों को सुगमता से मोड़ते हैं।',
    },
    {
      c1_2: {
        English: 'Your knees let your legs bend so you can sit on a chair, climb steps, and run.',
        Telugu: 'మీ మోకాళ్లు కాళ్లను మడవడానికి సహాయపడతాయి. అందువల్ల కుర్చీలో కూర్చోవడం, మెట్లు ఎక్కడం సాధ్యమవుతుంది.',
        Hindi: 'आपके घुटने टाँगों को मोड़ने में मदद करते हैं ताकि आप बैठ सकें, सीढ़ियाँ चढ़ सकें और दौड़ सकें।',
      },
      c3_4: {
        English: 'A small shield-shaped bone called the kneecap sits in front of the knee to protect this large hinge joint.',
        Telugu: 'మోకాలి ముందు భాగంలో మోకాలి చిప్ప (పటెల్లా) అనే చిన్న ఎముక ఈ పెద్ద కీలును రక్షిస్తుంది.',
        Hindi: 'घुटने के सामने पटेला (घुटने की कटोरी) नामक हड्डी इस बड़े कब्जेदार जोड़ की रक्षा करती है।',
      },
      c5_6: {
        English: 'The knee is the largest joint in the human body, cushioned by cartilage and held strong by crisscrossing ligaments.',
        Telugu: 'మోకాలు శరీరంలోనే అతి పెద్ద కీలు; ఇది మృదులాస్థి మరియు బలమైన లిగమెంట్లతో రక్షించబడుతుంది.',
        Hindi: 'घुटना शरीर का सबसे बड़ा जोड़ है, जिसे उपास्थि और मजबूत स्नायुबंधन सहारा देते हैं।',
      },
      c7_8: {
        English: 'The patella increases leverage for the quadriceps tendon while menisci absorb impact when you run or land from a jump.',
        Telugu: 'పటెల్లా తొడ కండరం బలాన్ని పెంచుతుంది; మెనిస్కస్ కణజాలం దూకినప్పుడు వచ్చే కుదుపును తగ్గిస్తుంది.',
        Hindi: 'पटेला जाँघ की मांसपेशी का बल बढ़ाता है और मेनिस्कस कूदने-दौड़ने के झटके को सहता है।',
      },
      c9_10: {
        English: 'The tibiofemoral modified hinge joint combines fibrocartilaginous menisci, cruciate/collateral ligaments, and synovial lubrication to endure multi-bodyweight forces.',
        Telugu: 'టిబియోఫీమోరల్ కీలు మెనిస్కస్, క్రూసియేట్ లిగమెంట్లు మరియు సైనోవియల్ ద్రవంతో అధిక భారాన్ని తట్టుకుంటుంది.',
        Hindi: 'टिबियोफीमोरल जोड़ मेनिस्कस, क्रूसिएट लिगामेंट और साइनोवियल द्रव की मदद से भारी भार सहन करता है।',
      },
    },
    {
      English: 'Bending your knees gently when landing from a jump to protect your joints.',
      Telugu: 'దూకిన తర్వాత నేలపై దిగేటప్పుడు మోకాళ్లు కొద్దిగా వంచడం.',
      Hindi: 'कूदने के बाद उतरते समय घुटनों को हल्का मोड़कर झटका कम करना।',
    },
    ['legs', 'ankles', 'feet'],
    {
      prompt: {
        English: 'What is the small protective bone at the front of the knee called?',
        Telugu: 'మోకాలి ముందు భాగంలో ఉండే చిన్న రక్షణ ఎముకను ఏమంటారు?',
        Hindi: 'घुटने के सामने की छोटी सुरक्षात्मक हड्डी को क्या कहते हैं?',
      },
      options: [
        { English: 'Kneecap (patella)', Telugu: 'మోకాలి చిప్ప (పటెల్లా)', Hindi: 'पटेला (घुटने की कटोरी)' },
        { English: 'Skull', Telugu: 'పుర్రె', Hindi: 'खोपड़ी' },
        { English: 'Collarbone', Telugu: 'కాలర్‌బోన్', Hindi: 'हँसुली' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The kneecap (patella) protects the front of the knee joint and helps thigh muscles straighten the leg.',
        Telugu: 'పటెల్లా మోకాలి కీలును కాపాడుతుంది మరియు కాలును చాచడానికి సహాయపడుతుంది.',
        Hindi: 'पटेला घुटने के जोड़ की रक्षा करता है और टाँग को सीधा करने में मदद करता है।',
      },
    },
    'skeleton'
  ),

  makePart(
    'ankles',
    'ext_ankles',
    'legs',
    'front',
    { English: 'Ankles', Telugu: 'చీలమండలు', Hindi: 'टखने' },
    'ang-kuhlz',
    {
      English: 'Where the bottom of each lower leg meets the foot.',
      Telugu: 'కింది కాలు మరియు పాదం కలిసే ప్రదేశంలో ఉంటాయి.',
      Hindi: 'जहाँ निचली टाँग और पैर आपस में मिलते हैं।',
    },
    {
      English: 'Point, flex, and adjust the foot on flat or uneven ground while supporting full body weight.',
      Telugu: 'శరీర బరువును మోస్తూ సమతల మరియు ఎత్తుపల్లాల నేలపై పాదాన్ని సులభంగా కదిలించడానికి సహాయపడతాయి.',
      Hindi: 'शरीर का भार संभालते हुए समतल और ऊबड़-खाबड़ जमीन पर पैर को संतुलित रखते हैं।',
    },
    {
      c1_2: {
        English: 'Your ankles join your feet to your legs so your feet can point down and tilt up when you walk.',
        Telugu: 'మీ చీలమండలు పాదాలను కాళ్లతో కలుపుతాయి, అందువల్ల నడిచేటప్పుడు పాదాలు సులభంగా కదులుతాయి.',
        Hindi: 'आपके टखने पैरों को टाँगों से जोड़ते हैं जिससे चलते समय पैर आसानी से मुड़ते हैं।',
      },
      c3_4: {
        English: 'Strong bands called ligaments wrap around the ankle to keep it steady when you run and change direction.',
        Telugu: 'చీలమండ చుట్టూ ఉండే బలమైన లిగమెంట్లు పరిగెత్తేటప్పుడు మరియు మలుపు తిరిగేటప్పుడు స్థిరత్వాన్ని ఇస్తాయి.',
        Hindi: 'टखने के चारों ओर मजबूत स्नायुबंधन होते हैं जो दौड़ते समय स्थिरता बनाए रखते हैं।',
      },
      c5_6: {
        English: 'The ankle joint connects the shin bones (tibia and fibula) to the talus bone of the foot, working with the Achilles tendon.',
        Telugu: 'చీలమండ కీలు టిబియా, ఫిబులా ఎముకలను పాదంలోని టాలస్ ఎముకతో కలుపుతుంది.',
        Hindi: 'टखने का जोड़ टिबिया और फिबुला को पैर की टैलस हड्डी से जोड़ता है और एचिलीज़ कंडरा के साथ काम करता है।',
      },
      c7_8: {
        English: 'Dorsiflexion and plantarflexion at the ankle allow heel-to-toe rolling during walking and strong push-off during jumping.',
        Telugu: 'చీలమండ కదలిక నడకలో మడమ నుండి వేళ్ల వరకు సులభంగా అడుగు వేయడానికి మరియు దూకడానికి శక్తినిస్తుంది.',
        Hindi: 'टखने का लचीलापन चलते समय एड़ी से पंजे की सहज गति और कूदने में मजबूत धक्का देता है।',
      },
      c9_10: {
        English: 'The talocrural hinge joint and subtalar joint transmit full ground-reaction forces while adapting foot orientation to terrain.',
        Telugu: 'టాలోక్రూరల్ కీలు భూమి నుండి వచ్చే ఒత్తిడిని తట్టుకుంటూ నేల ఆకారానికి అనుగుణంగా పాదాన్ని సర్దుబాటు చేస్తుంది.',
        Hindi: 'टैलोक्रूरल और सबटैलर जोड़ भूमि प्रतिक्रिया बल को सहन करते हुए पैर को सतह के अनुसार ढालते हैं।',
      },
    },
    {
      English: 'Rising up on your tiptoes to reach a book on a higher shelf.',
      Telugu: 'పై అరలోని పుస్తకం అందుకోవడానికి కాలి వేళ్లపై నిలబడటం.',
      Hindi: 'ऊँची शेल्फ से किताब लेने के लिए पंजों पर खड़ा होना।',
    },
    ['legs', 'knees', 'feet'],
    {
      prompt: {
        English: 'What strong tendon connects the calf muscle to the heel behind the ankle?',
        Telugu: 'పిక్క కండరాన్ని మడమతో కలిపే బలమైన టెండన్ పేరు ఏమిటి?',
        Hindi: 'पिंडली की मांसपेशी को एड़ी से जोड़ने वाली मजबूत कंडरा कौन-सी है?',
      },
      options: [
        { English: 'Achilles tendon', Telugu: 'అకిలెస్ టెండన్', Hindi: 'एचिलीज़ कंडरा' },
        { English: 'Optic nerve', Telugu: 'దృక్ నాడి', Hindi: 'दृक तंत्रिका' },
        { English: 'Windpipe', Telugu: 'శ్వాసనాళం', Hindi: 'श्वास नली' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The Achilles tendon is the strongest tendon in the body and powers walking and jumping.',
        Telugu: 'అకిలెస్ టెండన్ శరీరంలోనే అత్యంత బలమైన టెండన్; ఇది నడకకు, దూకడానికి శక్తినిస్తుంది.',
        Hindi: 'एचिलीज़ कंडरा शरीर की सबसे मजबूत कंडरा है जो चलने व कूदने में शक्ति देती है।',
      },
    }
  ),

  makePart(
    'feet',
    'ext_feet',
    'legs',
    'front',
    { English: 'Feet', Telugu: 'పాదాలు', Hindi: 'पैर (पाँव)' },
    'feet',
    {
      English: 'At the very bottom of the legs, resting on the ground.',
      Telugu: 'కాళ్ల అడుగు భాగంలో, నేలపై ఆని ఉంటాయి.',
      Hindi: 'टाँगों के सबसे निचले भाग में, जमीन पर टिके होते हैं।',
    },
    {
      English: 'Form a stable, springy base that balances our entire body and cushions every step.',
      Telugu: 'మొత్తం శరీరానికి స్థిరమైన ఆధారాన్ని ఇచ్చి ప్రతి అడుగులో కుదుపులను తగ్గిస్తాయి.',
      Hindi: 'पूरे शरीर को स्थिर व लचीला आधार देते हैं और हर कदम के झटके को कम करते हैं।',
    },
    {
      c1_2: {
        English: 'Your two feet hold you up when you stand and carry you everywhere you walk and play.',
        Telugu: 'మీ రెండు పాదాలు నిలబడటానికి మరియు మీరు వెళ్లే ప్రతి చోటికి నడవడానికి సహాయపడతాయి.',
        Hindi: 'आपके दोनों पैर आपको खड़ा रखते हैं और हर जगह चलने व खेलने में मदद करते हैं।',
      },
      c3_4: {
        English: 'The gentle arch under each foot works like a built-in spring that makes walking and running softer.',
        Telugu: 'పాదం కింద ఉండే వంపు స్ప్రింగ్‌లా పనిచేసి నడకను, పరుగును సులభం చేస్తుంది.',
        Hindi: 'पैर के तलवे का मेहराब (आर्च) स्प्रिंग की तरह काम करता है जिससे चलना व दौड़ना आसान होता है।',
      },
      c5_6: {
        English: 'Each foot has 26 bones arranged in arches, plus dozens of joints, tendons, and muscles for balance and shock absorption.',
        Telugu: 'ప్రతి పాదంలో 26 ఎముకలు వంపులుగా అమరి సమతుల్యతను, బలాన్ని ఇస్తాయి.',
        Hindi: 'प्रत्येक पैर में 26 हड्डियाँ मेहराब के रूप में व्यवस्थित होती हैं जो संतुलन और झटका सहने में मदद करती हैं।',
      },
      c7_8: {
        English: 'Together, both feet hold 52 bones—about one-quarter of all bones in the human skeleton—distributing weight across heel and forefoot.',
        Telugu: 'రెండు పాదాలలో కలిపి 52 ఎముకలు ఉంటాయి—మొత్తం అస్థిపంజరంలోని నాలుగో వంతు ఎముకలు ఇక్కడే ఉంటాయి.',
        Hindi: 'दोनों पैरों में मिलाकर 52 हड्डियाँ होती हैं—पूरे मानव कंकाल की लगभग एक-चौथाई हड्डियाँ।',
      },
      c9_10: {
        English: 'Longitudinal and transverse pedal arches store and release elastic strain energy during gait, supported by the plantar fascia and intrinsic foot muscles.',
        Telugu: 'పాదంలోని వంపులు మరియు ప్లాంటార్ ఫాసియా నడకలో స్థితిస్థాపక శక్తిని నిల్వ చేసి విడుదల చేస్తాయి.',
        Hindi: 'पैर के अनुदैर्ध्य और अनुप्रस्थ मेहराब चाल के दौरान ऊर्जा संचित कर मुक्त करते हैं।',
      },
    },
    {
      English: 'Standing steadily on one foot during a balance exercise or wearing clean, well-fitting shoes.',
      Telugu: 'సమతుల్య వ్యాయామంలో ఒంటికాలిపై నిలబడటం లేదా శుభ్రమైన, సరిపోయే బూట్లు వేసుకోవడం.',
      Hindi: 'संतुलन अभ्यास में एक पैर पर खड़ा होना या साफ व आरामदायक जूते पहनना।',
    },
    ['ankles', 'toes', 'legs'],
    {
      prompt: {
        English: 'How does the arch under the foot help when we walk or run?',
        Telugu: 'నడిచేటప్పుడు లేదా పరిగెత్తేటప్పుడు పాదం కింద ఉండే వంపు ఎలా సహాయపడుతుంది?',
        Hindi: 'चलते या दौड़ते समय पैर का मेहराब (आर्च) कैसे मदद करता है?',
      },
      options: [
        { English: 'Acts like a spring to absorb shock', Telugu: 'స్ప్రింగ్‌లా పనిచేసి కుదుపును తగ్గిస్తుంది', Hindi: 'स्प्रिंग की तरह झटका कम करता है' },
        { English: 'Helps us hear sounds', Telugu: 'శబ్దాలు వినడానికి సహాయపడుతుంది', Hindi: 'आवाज सुनने में मदद करता है' },
        { English: 'Digests food', Telugu: 'ఆహారం జీర్ణం చేస్తుంది', Hindi: 'भोजन पचाता है' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The foot arch flexes like a natural spring, cushioning impact and helping propel each step.',
        Telugu: 'పాదం వంపు సహజ స్ప్రింగ్‌లా వంగి ప్రతి అడుగులో ఒత్తిడిని తగ్గిస్తుంది.',
        Hindi: 'पैर का मेहराब प्राकृतिक स्प्रिंग की तरह हर कदम का झटका कम करता है।',
      },
    }
  ),

  makePart(
    'toes',
    'ext_toes',
    'legs',
    'front',
    { English: 'Toes', Telugu: 'కాలి వేళ్లు', Hindi: 'पैर की उंगलियाँ' },
    'tohz',
    {
      English: 'Five digits at the front edge of each foot.',
      Telugu: 'ప్రతి పాదం ముందు భాగంలో ఉండే ఐదు వేళ్లు.',
      Hindi: 'प्रत्येक पैर के अगले सिरे पर पाँच अंगुलियाँ।',
    },
    {
      English: 'Help grip the ground, keep balance, and push off smoothly with each step.',
      Telugu: 'నేలపై పట్టును ఇచ్చి సమతుల్యతను కాపాడుతూ ప్రతి అడుగు ముందుకు వేయడానికి సహాయపడతాయి.',
      Hindi: 'जमीन पर पकड़ बनाने, संतुलन रखने और हर कदम आगे बढ़ाने में मदद करती हैं।',
    },
    {
      c1_2: {
        English: 'You have 10 toes—5 on each foot. Your toes help you stay steady when you stand, walk, and run.',
        Telugu: 'మీకు మొత్తం 10 కాలి వేళ్లు ఉన్నాయి—ఒక్కో పాదానికి 5. ఇవి నిలబడటానికి, పరిగెత్తడానికి స్థిరత్వాన్ని ఇస్తాయి.',
        Hindi: 'आपके कुल 10 पैर की उंगलियाँ हैं—हर पैर में 5। वे खड़े रहने और दौड़ने में संतुलन बनाती हैं।',
      },
      c3_4: {
        English: 'The big toe takes the largest push when you step forward, and toenails protect the ends of all ten toes.',
        Telugu: 'ముందుకు అడుగు వేసేటప్పుడు కాలి బొటనవేలు ఎక్కువ బలాన్ని ఇస్తుంది; గోళ్లు వేలికొనలను కాపాడుతాయి.',
        Hindi: 'आगे कदम बढ़ाते समय पैर का अंगूठा सबसे अधिक बल देता है और नाखून उंगलियों की रक्षा करते हैं।',
      },
      c5_6: {
        English: 'Like fingers, toes are made of phalange bones—two in the big toe and three in each smaller toe—providing fine balance adjustments.',
        Telugu: 'కాలి బొటనవేలిలో రెండు ఎముకలు, మిగతా నాలుగు వేళ్లలో మూడేసి ఎముకలు ఉంటాయి.',
        Hindi: 'पैर के अंगूठे में दो और बाकी उंगलियों में तीन-तीन हड्डियाँ (फैलेंजेस) होती हैं।',
      },
      c7_8: {
        English: 'During the toe-off phase of walking and running, the hallux (big toe) transfers forward propulsion efficiently.',
        Telugu: 'నడక మరియు పరుగు చివరి దశలో కాలి బొటనవేలు శరీరాన్ని ముందుకు నెట్టడానికి సహాయపడుతుంది.',
        Hindi: 'चलने व दौड़ने के अंतिम चरण में पैर का अंगूठा शरीर को आगे धकेलने में प्रमुख भूमिका निभाता है।',
      },
      c9_10: {
        English: 'The hallux and lesser digits stabilize the center of pressure during stance and amplify push-off torque through the windlass mechanism of the plantar fascia.',
        Telugu: 'కాలి వేళ్లు పాద ఒత్తిడి కేంద్రాన్ని స్థిరంగా ఉంచి నడక వేగాన్ని పెంచుతాయి.',
        Hindi: 'पैर की उंगलियाँ दाब केंद्र को स्थिर करती हैं और विंडलास तंत्र द्वारा आगे बढ़ने का बल बढ़ाती हैं।',
      },
    },
    {
      English: 'Pushing off from your toes as you start a short sprint on the playground.',
      Telugu: 'ఆటస్థలంలో పరుగు ప్రారంభించేటప్పుడు కాలి వేళ్లతో ముందుకు నెట్టడం.',
      Hindi: 'खेल के मैदान में दौड़ शुरू करते समय पंजों व उंगलियों से आगे धक्का देना।',
    },
    ['feet', 'ankles', 'skin'],
    {
      prompt: {
        English: 'Which toe does the most work when pushing off the ground during walking?',
        Telugu: 'నడిచేటప్పుడు ముందుకు అడుగు వేయడానికి ఏ కాలి వేలు ఎక్కువ పనిచేస్తుంది?',
        Hindi: 'चलते समय आगे बढ़ने में पैर की कौन-सी उंगली सबसे अधिक काम करती है?',
      },
      options: [
        { English: 'The big toe', Telugu: 'కాలి బొటనవేలు', Hindi: 'पैर का अंगूठा' },
        { English: 'The smallest toe', Telugu: 'చిటికెన వేలు', Hindi: 'सबसे छोटी उंगली' },
        { English: 'None of them', Telugu: 'ఏదీ కాదు', Hindi: 'कोई नहीं' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'The big toe carries a large share of body weight during push-off and keeps your stride balanced.',
        Telugu: 'కాలి బొటనవేలు అడుగు వేసేటప్పుడు శరీర బరువును మోసి సమతుల్యతను ఇస్తుంది.',
        Hindi: 'पैर का अंगूठा कदम आगे बढ़ाते समय सबसे बड़ा भार संभालकर संतुलन बनाए रखता है।',
      },
    }
  ),

  makePart(
    'skin',
    'ext_skin',
    'surface',
    'front',
    { English: 'Skin', Telugu: 'చర్మం', Hindi: 'त्वचा' },
    'skin',
    {
      English: 'Covers the entire outside of the body from head to toes.',
      Telugu: 'తల నుండి కాలి వేళ్ల వరకు శరీరం మొత్తాన్ని కప్పి ఉంటుంది.',
      Hindi: 'सिर से पैर की उंगलियों तक पूरे शरीर के बाहरी भाग को ढँकती है।',
    },
    {
      English: 'Protects against germs, lets us feel touch and temperature, and cools the body with sweat.',
      Telugu: 'క్రిముల నుండి రక్షిస్తుంది, స్పర్శ మరియు ఉష్ణోగ్రతను తెలియజేస్తుంది, చెమట ద్వారా శరీరాన్ని చల్లబరుస్తుంది.',
      Hindi: 'कीटाणुओं से रक्षा करती है, स्पर्श व तापमान महसूस कराती है और पसीने से शरीर ठंडा रखती है।',
    },
    {
      c1_2: {
        English: 'Skin is like a soft blanket covering your whole body. It lets you feel warm water, cool breeze, and soft cotton.',
        Telugu: 'చర్మం మీ శరీరం మొత్తాన్ని కప్పే మెత్తని కవచం. ఇది వేడి, చలి మరియు మెత్తని స్పర్శను తెలియజేస్తుంది.',
        Hindi: 'त्वचा पूरे शरीर को ढँकने वाला कोमल आवरण है। इससे हम गर्मी, ठंडक और कोमलता महसूस करते हैं।',
      },
      c3_4: {
        English: 'Skin is our largest organ! It keeps germs outside our body and makes sweat on hot days to cool us down.',
        Telugu: 'చర్మం మన శరీరంలోనే అతి పెద్ద అవయవం! ఇది క్రిములను లోపలికి రానివ్వదు మరియు ఎండలో చెమటతో శరీరాన్ని చల్లబరుస్తుంది.',
        Hindi: 'त्वचा हमारे शरीर का सबसे बड़ा अंग है! यह कीटाणुओं को रोकती है और गर्मी में पसीने से शरीर ठंडा करती है।',
      },
      c5_6: {
        English: 'Skin has layers: the outer epidermis acts as a waterproof shield, while the dermis below contains nerve endings, sweat glands, and tiny blood vessels.',
        Telugu: 'చర్మానికి పొరలు ఉంటాయి: పై ఎపిడెర్మిస్ రక్షణ కవచంగా, కింది డెర్మిస్ నాడులు, స్వేద గ్రంథులతో పనిచేస్తుంది.',
        Hindi: 'त्वचा की बाहरी परत एपिडर्मिस जलरोधी ढाल बनाती है और नीचे डर्मिस में तंत्रिकाएँ, पसीने की ग्रंथियाँ व रक्त वाहिकाएँ होती हैं।',
      },
      c7_8: {
        English: 'Melanin pigment in skin helps guard against ultraviolet sunlight, while sweat evaporation and blood vessel widening regulate body temperature.',
        Telugu: 'చర్మంలోని మెలనిన్ సూర్యకిరణాల నుండి కాపాడుతుంది; చెమట మరియు రక్తనాళాలు శరీర ఉష్ణోగ్రతను నియంత్రిస్తాయి.',
        Hindi: 'त्वचा का मेलानिन सूर्य की यूवी किरणों से रक्षा करता है और पसीने का वाष्पीकरण शरीर का तापमान नियंत्रित करता है।',
      },
      c9_10: {
        English: 'The integumentary barrier maintains homeostasis through thermoregulation, vitamin D synthesis, innate immune defense, and dense sensory mechanoreceptors.',
        Telugu: 'చర్మ వ్యవస్థ ఉష్ణ నియంత్రణ, విటమిన్-డి తయారీ, రోగనిరోధక రక్షణ మరియు స్పర్శ గ్రాహకాల ద్వారా సమతుల్యతను కాపాడుతుంది.',
        Hindi: 'त्वचा तंत्र ताप-नियमन, विटामिन डी संश्लेषण, प्रतिरक्षा सुरक्षा और संवेदी ग्राही तंत्र द्वारा समस्थापन बनाए रखता है।',
      },
    },
    {
      English: 'Sweating on a warm afternoon to stay cool, or feeling a soft feather brush your hand.',
      Telugu: 'వేడి మధ్యాహ్నం చెమట ద్వారా చల్లబడటం లేదా మెత్తని ఈక స్పర్శను అనుభవించడం.',
      Hindi: 'गर्मी में पसीने से शरीर ठंडा होना या कोमल पंख का स्पर्श महसूस करना।',
    },
    ['hands', 'fingers', 'hair'],
    {
      prompt: {
        English: 'Which organ is the largest organ of the human body?',
        Telugu: 'మానవ శరీరంలో అతి పెద్ద అవయవం ఏది?',
        Hindi: 'मानव शरीर का सबसे बड़ा अंग कौन-सा है?',
      },
      options: [
        { English: 'Skin', Telugu: 'చర్మం', Hindi: 'त्वचा' },
        { English: 'Ear', Telugu: 'చెవి', Hindi: 'कान' },
        { English: 'Tooth', Telugu: 'దంతం', Hindi: 'दाँत' },
      ],
      correctIndex: 0,
      explanation: {
        English: 'Because skin wraps our entire body, it is the largest organ by area and weight.',
        Telugu: 'చర్మం శరీరం మొత్తాన్ని కప్పి ఉంటుంది కాబట్టి ఇదే అతి పెద్ద అవయవం.',
        Hindi: 'त्वचा पूरे शरीर को ढँकती है, इसलिए यह क्षेत्रफल और भार में सबसे बड़ा अंग है।',
      },
    }
  ),
];

export function getExternalPart(id: string): ExternalBodyPart | undefined {
  return EXTERNAL_BODY_PARTS.find((p) => p.id === id);
}
