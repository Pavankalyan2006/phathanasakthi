// Skeleton, Major Bones, Muscle Groups & Joints — Classes 1–10, EN/TE/HI.

import { CONTENT_VERSION, type ContentMeta, type SkeletonMuscleItem } from './types';

const META: ContentMeta = {
  source: 'Written for this app to follow NCERT Science (Classes 5–10) and SCERT Telangana Science topics; not yet checked against the textbooks',
  reviewer: 'Not reviewed yet',
  reviewDate: '',
  version: CONTENT_VERSION,
  status: 'needs_review',
};

export const SKELETON_MUSCLE_ITEMS: SkeletonMuscleItem[] = [
  {
    id: 'skeleton_overview',
    meshId: 'skel_spine',
    kind: 'bone',
    name: { English: 'Human Skeleton', Telugu: 'మానవ అస్థిపంజరం', Hindi: 'मानव कंकाल' },
    pronunciation: 'skel-ih-tun',
    layer: 'skeleton',
    location: {
      English: 'Forms the strong inner framework throughout the entire body.',
      Telugu: 'శరీరం అంతటా బలమైన అంతర్గత చట్రాన్ని ఏర్పరుస్తుంది.',
      Hindi: 'पूरे शरीर के भीतर मजबूत ढाँचा बनाता है।',
    },
    role: {
      English: 'Gives shape and support, protects soft organs, stores calcium, and lets muscles create movement.',
      Telugu: 'ఆకారాన్ని, మద్దతును ఇస్తుంది, మెత్తని అవయవాలను రక్షిస్తుంది మరియు కండరాలతో కలిసి కదలికను ఇస్తుంది.',
      Hindi: 'शरीर को आकार व सहारा देता है, कोमल अंगों की रक्षा करता है और मांसपेशियों के साथ गति कराता है।',
    },
    explanation: {
      c1_2: {
        English: 'Bones are the hard parts inside your body that help you stand straight instead of flopping like a cloth doll.',
        Telugu: 'ఎముకలు మీ శరీరం లోపలి గట్టి భాగాలు. ఇవి మిమ్మల్ని నిటారుగా నిలబెడతాయి.',
        Hindi: 'हड्डियाँ शरीर के अंदर के कठोर भाग हैं जो हमें सीधा खड़ा रखती हैं।',
      },
      c3_4: {
        English: 'All the bones joined together form the skeleton. Milk, leafy greens, and sunlight help growing bones stay strong.',
        Telugu: 'అన్ని ఎముకలు కలిసి అస్థిపంజరాన్ని ఏర్పరుస్తాయి. పాలు, ఆకుకూరలు, ఎండ ఎముకలను బలంగా ఉంచుతాయి.',
        Hindi: 'सभी हड्डियाँ मिलकर कंकाल बनाती हैं। दूध, हरी सब्जियाँ और धूप हड्डियों को मजबूत रखती हैं।',
      },
      c5_6: {
        English: 'An adult human skeleton has 206 bones connected at joints; babies start with around 300 softer bones that fuse as they grow.',
        Telugu: 'పెద్దవారి అస్థిపంజరంలో 206 ఎముకలు ఉంటాయి; పిల్లలు పెరిగేకొద్దీ కొన్ని చిన్న ఎముకలు కలిసిపోతాయి.',
        Hindi: 'वयस्क मानव कंकाल में 206 हड्डियाँ होती हैं; बच्चों में लगभग 300 हड्डियाँ होती हैं जो बढ़ते हुए जुड़ती हैं।',
      },
      c7_8: {
        English: 'The skeleton divides into the axial skeleton (skull, spine, ribs) for protection and the appendicular skeleton (limbs and girdles) for motion.',
        Telugu: 'అస్థిపంజరం అక్షీయ (పుర్రె, వెన్నెముక, పక్కటెముకలు) మరియు ఉపాంగ (చేతులు, కాళ్లు) భాగాలుగా విభజించబడుతుంది.',
        Hindi: 'कंकाल अक्षीय (खोपड़ी, रीढ़, पसलियाँ) और उपांगीय (हाथ-पैर) भागों में बँटा होता है।',
      },
      c9_10: {
        English: 'Living osseous tissue undergoes continuous remodeling, stores calcium/phosphate, and houses red bone marrow responsible for hematopoiesis (blood cell formation).',
        Telugu: 'ఎముక కణజాలం కాల్షియం నిల్వ చేస్తూ ఎర్ర ఎముక మజ్జలో రక్త కణాలను ఉత్పత్తి చేస్తుంది.',
        Hindi: 'जीवित अस्थि ऊतक कैल्शियम संचित करता है और लाल अस्थि मज्जा में रक्त कोशिकाओं का निर्माण करता है।',
      },
    },
    movementConnection: {
      English: 'Muscles pull on bones across joints—bones cannot move on their own without muscle contraction.',
      Telugu: 'కండరాలు కీళ్ల వద్ద ఎముకలను లాగుతాయి—కండరాలు లేకుండా ఎముకలు స్వయంగా కదలలేవు.',
      Hindi: 'मांसपेशियाँ जोड़ों पर हड्डियों को खींचती हैं—मांसपेशियों के बिना हड्डियाँ स्वयं नहीं हिल सकतीं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'skull',
    meshId: 'skel_skull',
    kind: 'bone',
    name: { English: 'Skull', Telugu: 'పుర్రె (కపాలం)', Hindi: 'खोपड़ी (कपाल)' },
    pronunciation: 'skuhl',
    layer: 'skeleton',
    location: {
      English: 'Inside the head, forming the cranium and facial structure.',
      Telugu: 'తల లోపల కపాలం మరియు ముఖ ఆకారాన్ని ఏర్పరుస్తుంది.',
      Hindi: 'सिर के भीतर कपाल और चेहरे का ढाँचा बनाती है।',
    },
    role: {
      English: 'Forms a natural hard helmet that protects the brain and supports the eyes and jaw.',
      Telugu: 'మెదడును రక్షించే సహజ హెల్మెట్‌లా పనిచేసి కళ్ళు, దవడలకు మద్దతు ఇస్తుంది.',
      Hindi: 'मस्तिष्क के लिए प्राकृतिक हेलमेट की तरह रक्षा करती है और आँखों व जबड़े को सहारा देती है।',
    },
    explanation: {
      c1_2: {
        English: 'The skull is the hard bone inside your head that keeps your soft brain safe.',
        Telugu: 'పుర్రె మీ తల లోపలి గట్టి ఎముక; ఇది మీ మెదడును సురక్షితంగా ఉంచుతుంది.',
        Hindi: 'खोपड़ी सिर की कठोर हड्डी है जो आपके कोमल मस्तिष्क को सुरक्षित रखती है।',
      },
      c3_4: {
        English: 'The skull has openings for your eyes, nose, and mouth. Only the lower jawbone moves so you can chew and talk.',
        Telugu: 'పుర్రెలో కళ్ళు, ముక్కు, నోటి కోసం ఖాళీలు ఉంటాయి. తినడానికి, మాట్లాడటానికి కింది దవడ మాత్రమే కదులుతుంది.',
        Hindi: 'खोपड़ी में आँख, नाक और मुँह के लिए स्थान होते हैं। चबाने व बोलने के लिए केवल निचला जबड़ा हिलता है।',
      },
      c5_6: {
        English: 'Twenty-two bones lock together tightly with fixed joints (sutures) to make the skull strong, except the movable mandible (lower jaw).',
        Telugu: '22 ఎముకలు కదలని కీళ్లతో గట్టిగా కలిసి పుర్రెను నిర్మిస్తాయి; కింది దవడ (మాండిబుల్) మాత్రమే కదులుతుంది.',
        Hindi: '22 हड्डियाँ अचल जोड़ों से जुड़कर मजबूत खोपड़ी बनाती हैं, केवल निचला जबड़ा (मैंडिबल) गतिशील होता है।',
      },
      c7_8: {
        English: 'Cranial bones enclose the brain while facial bones form protective orbits for the eyes and anchor teeth in the maxilla and mandible.',
        Telugu: 'కపాల ఎముకలు మెదడును, ముఖ ఎముకలు కళ్ళను మరియు దంతాలను సురక్షితంగా ఉంచుతాయి.',
        Hindi: 'कपाल की हड्डियाँ मस्तिष्क को और चेहरे की हड्डियाँ आँखों व दाँतों को सुरक्षा प्रदान करती हैं।',
      },
      c9_10: {
        English: 'Eight cranial and fourteen facial bones unite along fibrous sutures, with the temporomandibular joint enabling mastication and articulation.',
        Telugu: 'ఎనిమిది కపాల, పద్నాలుగు ముఖ ఎముకలు దృఢంగా కలిసి టెంపోరోమాండిబులార్ కీలుతో నమలడానికి తోడ్పడతాయి.',
        Hindi: 'आठ कपाल व चौदह चेहरे की हड्डियाँ तंतुमय सीवनों से जुड़ी हैं और टेम्पोरोमैंडिबुलर जोड़ चबाने में सहायक है।',
      },
    },
    movementConnection: {
      English: 'Jaw muscles pull the hinged lower jawbone upward and downward when chewing food.',
      Telugu: 'దవడ కండరాలు కింది దవడ ఎముకను పైకి కిందికి లాగి ఆహారం నమలడానికి సహాయపడతాయి.',
      Hindi: 'जबड़े की मांसपेशियाँ निचले जबड़े को ऊपर-नीचे खींचकर भोजन चबाती हैं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'spine',
    meshId: 'skel_spine',
    kind: 'bone',
    name: { English: 'Spine (Backbone)', Telugu: 'వెన్నెముక', Hindi: 'रीढ़ की हड्डी' },
    pronunciation: 'spyn',
    layer: 'skeleton',
    location: {
      English: 'Runs down the center of the back from the base of the skull to the pelvis.',
      Telugu: 'పుర్రె అడుగు నుండి కటి వరకు వీపు మధ్యలో ఉంటుంది.',
      Hindi: 'खोपड़ी के आधार से कूल्हों तक पीठ के मध्य में स्थित।',
    },
    role: {
      English: 'Supports the head and upper body, lets you bend and twist, and shields the spinal cord.',
      Telugu: 'తలను, పై శరీరాన్ని మోసి వంగడానికి సహాయపడుతుంది మరియు వెన్నుపామును రక్షిస్తుంది.',
      Hindi: 'सिर व ऊपरी शरीर को सहारा देती है, झुकने-मुड़ने देती है और मेरुरज्जु की रक्षा करती है।',
    },
    explanation: {
      c1_2: {
        English: 'Your backbone is made of many small stacked bones so you can bend forward to tie your shoes.',
        Telugu: 'మీ వెన్నెముక అనేక చిన్న ఎముకల వరుసతో తయారైంది కాబట్టి మీరు సులభంగా వంగగలరు.',
        Hindi: 'आपकी रीढ़ कई छोटी हड्डियों से बनी है जिससे आप आसानी से आगे झुक सकते हैं।',
      },
      c3_4: {
        English: 'Because the spine is made of 33 small bones instead of one stiff stick, your back can curve smoothly.',
        Telugu: 'వెన్నెముక ఒకే గట్టి కర్రలా కాకుండా 33 చిన్న పూసలతో ఉండటం వల్ల వీపు సులభంగా వంగుతుంది.',
        Hindi: 'एक सीधी छड़ी के बजाय 33 छोटी हड्डियों से बनी होने के कारण रीढ़ लचीली होती है।',
      },
      c5_6: {
        English: 'Each small bone is called a vertebra. Soft cushions (discs) sit between vertebrae to absorb shock when you jump.',
        Telugu: 'ప్రతి చిన్న ఎముకను వెన్నుపూస అంటారు. వాటి మధ్య ఉన్న మెత్తని డిస్కులు కుదుపులను తగ్గిస్తాయి.',
        Hindi: 'प्रत्येक छोटी हड्डी कशेरुका कहलाती है। इनके बीच की कोमल डिस्क कूदने के झटके सहती हैं।',
      },
      c7_8: {
        English: 'Vertebrae stack to create a hollow neural canal housing the delicate spinal cord that carries messages between brain and body.',
        Telugu: 'వెన్నుపూసల మధ్య ఖాళీ నాళంలో మెదడుకు, శరీరానికి మధ్య సందేశాలు మోసే వెన్నుపాము సురక్షితంగా ఉంటుంది.',
        Hindi: 'कशेरुकाओं के भीतर बनी नली में कोमल मेरुरज्जु सुरक्षित रहती है जो मस्तिष्क और शरीर को जोड़ती है।',
      },
      c9_10: {
        English: 'Organized into cervical, thoracic, lumbar, sacral, and coccygeal regions, the S-shaped vertebral column balances axial stability with segmental mobility.',
        Telugu: 'గ్రీవ, ఉరః, కటి, త్రిక భాగాలుగా విభజించబడిన S-ఆకారపు వెన్నెముక స్థిరత్వాన్ని, కదలికను సమతుల్యం చేస్తుంది.',
        Hindi: 'ग्रीवा, वक्षीय, कटि और त्रिक खंडों में बँटा S-आकार का कशेरुक दंड स्थिरता व लचीलेपन में संतुलन रखता है।',
      },
    },
    movementConnection: {
      English: 'Back and abdominal muscles pull across vertebrae to bend, straighten, and rotate the torso.',
      Telugu: 'వీపు మరియు ఉదర కండరాలు వెన్నుపూసలను లాగి మొండెం వంగడానికి, తిరగడానికి సహాయపడతాయి.',
      Hindi: 'पीठ व पेट की मांसपेशियाँ कशेरुकाओं को खींचकर धड़ को झुकाती और घुमाती हैं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'rib_cage',
    meshId: 'skel_ribs',
    kind: 'bone',
    name: { English: 'Rib Cage', Telugu: 'పక్కటెముకల బోను', Hindi: 'पसली पिंजर' },
    pronunciation: 'rib kayj',
    layer: 'skeleton',
    location: {
      English: 'Curves around the chest from the spine in back to the breastbone in front.',
      Telugu: 'వెనుక వెన్నెముక నుండి ముందు రొమ్ము ఎముక వరకు ఛాతీ చుట్టూ వంపుగా ఉంటుంది.',
      Hindi: 'पीछे रीढ़ से सामने उरोस्थि तक छाती के चारों ओर घुमावदार ढाँचा।',
    },
    role: {
      English: 'Protects the heart and lungs and expands gently during breathing.',
      Telugu: 'గుండె మరియు ఊపిరితిత్తులను రక్షిస్తూ శ్వాస తీసుకునేటప్పుడు విస్తరిస్తుంది.',
      Hindi: 'हृदय और फेफड़ों की रक्षा करता है तथा साँस लेते समय फैलता है।',
    },
    explanation: {
      c1_2: {
        English: 'Feel the curved bones on the sides of your chest—that is your rib cage protecting your heart and lungs.',
        Telugu: 'మీ ఛాతీ పక్కన తగిలే వంపు ఎముకలే పక్కటెముకలు; ఇవి గుండెను, ఊపిరితిత్తులను కాపాడుతాయి.',
        Hindi: 'अपनी छाती के किनारे मुड़ी हड्डियाँ महसूस करें—यही पसली पिंजर हृदय व फेफड़ों की रक्षा करता है।',
      },
      c3_4: {
        English: 'The rib cage is a strong yet flexible basket of 12 pairs of curved bones that moves outward every time you breathe in.',
        Telugu: 'పక్కటెముకల బోను 12 జతల వంపు ఎముకలతో ఉండి మీరు గాలి పీల్చినప్పుడల్లా కొద్దిగా విస్తరిస్తుంది.',
        Hindi: 'पसली पिंजर 12 जोड़ी मुड़ी हड्डियों का लचीला ढाँचा है जो हर साँस पर बाहर फैलता है।',
      },
      c5_6: {
        English: 'Ten pairs connect to the breastbone (sternum) directly or via flexible cartilage, while the lowest two pairs are floating ribs.',
        Telugu: 'మొదటి 10 జతలు రొమ్ము ఎముకతో కలుస్తాయి; కింది రెండు జతలు తేలియాడే పక్కటెముకలు.',
        Hindi: 'दस जोड़ी पसलियाँ उरोस्थि से जुड़ती हैं जबकि निचली दो जोड़ी तैरती पसलियाँ (फ्लोटिंग रिब्स) हैं।',
      },
      c7_8: {
        English: 'Intercostal muscles between adjacent ribs lift the rib cage upward and outward during inhalation to enlarge thoracic volume.',
        Telugu: 'పక్కటెముకల మధ్య ఉండే కండరాలు ఉచ్ఛ్వాస సమయంలో బోనును పైకి, బయటకు ఎత్తి ఊపిరితిత్తులకు స్థలం ఇస్తాయి.',
        Hindi: 'पसलियों के बीच की इंटरकोस्टल मांसपेशियाँ अंतःश्वसन के दौरान पिंजर को उठाकर वक्षीय स्थान बढ़ाती हैं।',
      },
      c9_10: {
        English: 'Costovertebral articulations and costal hyaline cartilage provide elastic compliance essential for ventilatory mechanics and cardiopulmonary protection.',
        Telugu: 'కాస్టోవెర్టిబ్రల్ కీళ్ళు మరియు మృదులాస్థి శ్వాసక్రియ యాంత్రికతకు అవసరమైన సాగే గుణాన్ని ఇస్తాయి.',
        Hindi: 'पसली-कशेरुक जोड़ और उपास्थि श्वसन यांत्रिकी के लिए आवश्यक लचीलापन व अंग सुरक्षा प्रदान करते हैं।',
      },
    },
    movementConnection: {
      English: 'Rib muscles contract to lift the rib cage upward when inhaling and relax when exhaling.',
      Telugu: 'పక్కటెముకల కండరాలు సంకోచించి శ్వాస తీసుకునేటప్పుడు ఛాతీని పైకి ఎత్తుతాయి.',
      Hindi: 'पसली मांसपेशियाँ सिकुड़कर साँस लेने पर पसली पिंजर को ऊपर उठाती हैं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'pelvis',
    meshId: 'skel_pelvis',
    kind: 'bone',
    name: { English: 'Pelvis (Hip Bones)', Telugu: 'కటి వలయం (తుంటి ఎముకలు)', Hindi: 'श्रोणि (कूल्हे की हड्डियाँ)' },
    pronunciation: 'pel-vis',
    layer: 'skeleton',
    location: {
      English: 'Bowl-shaped ring of bones at the base of the spine, connecting the trunk to both legs.',
      Telugu: 'వెన్నెముక అడుగున గిన్నె ఆకారంలో ఉండి మొండేన్ని రెండు కాళ్లతో కలుపుతుంది.',
      Hindi: 'रीढ़ के निचले सिरे पर कटोरे जैसा हड्डियों का घेरा जो धड़ को दोनों टाँगों से जोड़ता है।',
    },
    role: {
      English: 'Supports the upper body when sitting and standing, protects lower organs, and anchors leg bones.',
      Telugu: 'కూర్చున్నప్పుడు, నిలబడినప్పుడు పై శరీరాన్ని మోస్తుంది, కింది అవయవాలను రక్షిస్తుంది మరియు కాళ్లను కలుపుతుంది.',
      Hindi: 'बैठने व खड़े होने पर ऊपरी शरीर को संभालती है, निचले अंगों की रक्षा करती है और टाँगों को जोड़ती है।',
    },
    explanation: {
      c1_2: {
        English: 'Your hip bones sit at the bottom of your tummy and join your legs to your body.',
        Telugu: 'మీ తుంటి ఎముకలు పొట్ట కింద ఉండి కాళ్లను శరీరంతో కలుపుతాయి.',
        Hindi: 'कूल्हे की हड्डियाँ पेट के नीचे होती हैं और टाँगों को शरीर से जोड़ती हैं।',
      },
      c3_4: {
        English: 'The pelvis holds your weight when you sit on a bench and forms deep sockets where your thigh bones fit securely.',
        Telugu: 'మీరు కూర్చున్నప్పుడు బరువును మోసేది కటి వలయం; ఇక్కడే తొడ ఎముకలు గట్టిగా అమరుతాయి.',
        Hindi: 'बैठते समय श्रोणि आपका भार संभालती है और इसी के गड्ढों में जाँघ की हड्डियाँ जुड़ती हैं।',
      },
      c5_6: {
        English: 'The pelvic girdle connects the lower spine to the femurs through strong ball-and-socket hip joints while shielding the bladder.',
        Telugu: 'కటి వలయం బలమైన బంతి-గిన్నె కీళ్ల ద్వారా తొడ ఎముకలను కలిపి మూత్రాశయాన్ని రక్షిస్తుంది.',
        Hindi: 'श्रोणि मेखला मजबूत बॉल-एंड-सॉकेट जोड़ों से जाँघों को जोड़ती है और मूत्राशय की रक्षा करती है।',
      },
      c7_8: {
        English: 'Broad pelvic surfaces provide attachment areas for powerful gluteal, abdominal, and thigh muscles needed for running.',
        Telugu: 'విశాలమైన కటి ఎముక ఉపరితలాలు పరిగెత్తడానికి అవసరమైన బలమైన కండరాలకు ఆధారాన్ని ఇస్తాయి.',
        Hindi: 'श्रोणि की चौड़ी सतह दौड़ने के लिए आवश्यक मजबूत कूल्हे, पेट व जाँघ की मांसपेशियों को जोड़ती है।',
      },
      c9_10: {
        English: 'The ilium, ischium, and pubis fuse around the acetabulum, transferring axial skeletal loads symmetrically to the lower extremities.',
        Telugu: 'ఇలియం, ఇస్కియం, ప్యూబిస్ ఎముకలు కలిసి పై శరీర భారాన్ని రెండు కాళ్లకు సమానంగా పంచుతాయి.',
        Hindi: 'इलियम, इश्चियम और प्यूबिस जुड़कर ऊपरी शरीर के भार को दोनों पैरों में संतुलित वितरित करती हैं।',
      },
    },
    movementConnection: {
      English: 'Hip muscles pivot the thigh bone inside the pelvic socket for walking, running, and kicking.',
      Telugu: 'తుంటి కండరాలు కటి గుంటలో తొడ ఎముకను తిప్పి నడకకు, పరుగుకు సహాయపడతాయి.',
      Hindi: 'कूल्हे की मांसपेशियाँ श्रोणि के गड्ढे में जाँघ की हड्डी घुमाकर चलने व दौड़ने में मदद करती हैं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'arm_bones',
    meshId: 'skel_arms',
    kind: 'bone',
    name: { English: 'Arm & Hand Bones', Telugu: 'చేయి మరియు అరచేతి ఎముకలు', Hindi: 'बाँह और हाथ की हड्डियाँ' },
    pronunciation: 'ahrm bohnz',
    layer: 'skeleton',
    location: {
      English: 'Run from the shoulder down through the upper arm, forearm, wrist, and fingers.',
      Telugu: 'భుజం నుండి పైచేయి, ముంజేయి, మణికట్టు మరియు వేళ్ల వరకు ఉంటాయి.',
      Hindi: 'कंधे से ऊपरी बाँह, अग्रबाहु, कलाई और उंगलियों तक फैली होती हैं।',
    },
    role: {
      English: 'Form flexible levers for reaching, lifting, throwing, and detailed hand skills.',
      Telugu: 'వస్తువులు అందుకోవడం, ఎత్తడం, విసరడం మరియు రాయడం వంటి పనులకు లివర్లుగా పనిచేస్తాయి.',
      Hindi: 'वस्तुएँ उठाने, फेंकने और लिखने जैसे सूक्ष्म कार्यों के लिए लचीले उत्तोलक बनाती हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Long bones in your arms and tiny bones in your fingers help you wave, write, and catch a ball.',
        Telugu: 'చేతులలోని పొడవైన ఎముకలు, వేళ్లలోని చిన్న ఎముకలు రాయడానికి, బంతి పట్టుకోవడానికి సహాయపడతాయి.',
        Hindi: 'बाँहों की लंबी और उंगलियों की छोटी हड्डियाँ लिखने और गेंद पकड़ने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Your upper arm has 1 big bone, and your forearm has 2 bones side by side so you can twist your palm up and down.',
        Telugu: 'పైచేతిలో 1 పెద్ద ఎముక, ముంజేతిలో 2 ఎముకలు ఉండటం వల్ల అరచేతిని సులభంగా తిప్పగలము.',
        Hindi: 'ऊपरी बाँह में 1 बड़ी और निचली बाँह में 2 हड्डियाँ होती हैं जिनसे हथेली आसानी से घूमती है।',
      },
      c5_6: {
        English: 'The humerus (upper arm), radius and ulna (forearm), plus 27 hand bones give each arm 30 bones total.',
        Telugu: 'హ్యూమరస్, రేడియస్, అల్నా మరియు 27 చేతి ఎముకలు కలిపి ప్రతి చేతిలో 30 ఎముకలు ఉంటాయి.',
        Hindi: 'ह्यूमरस, रेडियस, उल्ना और 27 हाथ की हड्डियाँ मिलाकर हर बाँह में कुल 30 हड्डियाँ होती हैं।',
      },
      c7_8: {
        English: 'The radius rotates over the ulna during palm rotation while the humerus transmits force from shoulder to elbow.',
        Telugu: 'అరచేయి తిప్పేటప్పుడు రేడియస్ ఎముక అల్నాపై తిరుగుతుంది; హ్యూమరస్ భుజం నుండి మోచేతికి బలాన్ని అందిస్తుంది.',
        Hindi: 'हथेली घुमाते समय रेडियस हड्डी उल्ना के ऊपर घूमती है और ह्यूमरस कंधे से कोहनी तक बल पहुँचाती है।',
      },
      c9_10: {
        English: 'Appendicular upper-limb osteology prioritizes mobility and prehension, linking the scapula-humerus complex to precision phalangeal mechanics.',
        Telugu: 'పై అవయవాల ఎముకల అమరిక గరిష్ట కదలిక మరియు ఖచ్చితమైన పట్టు కోసం రూపొందించబడింది.',
        Hindi: 'ऊपरी अंगों की अस्थि संरचना अधिकतम गतिशीलता और सूक्ष्म पकड़ के लिए अनुकूलित है।',
      },
    },
    movementConnection: {
      English: 'Biceps pulls the forearm bones upward at the elbow; triceps pulls them straight again.',
      Telugu: 'బైసెప్స్ ముంజేతి ఎముకలను పైకి లాగి మడుస్తుంది; ట్రైసెప్స్ తిరిగి చాచుతుంది.',
      Hindi: 'बाइसेप्स अग्रबाहु को ऊपर खींचकर मोड़ती है और ट्राइसेप्स वापस सीधा करती है।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'leg_bones',
    meshId: 'skel_legs',
    kind: 'bone',
    name: { English: 'Leg & Foot Bones', Telugu: 'కాలు మరియు పాద ఎముకలు', Hindi: 'टाँग और पैर की हड्डियाँ' },
    pronunciation: 'leg bohnz',
    layer: 'skeleton',
    location: {
      English: 'Extend from the hip socket through the thigh, kneecap, shin, ankle, and toes.',
      Telugu: 'తుంటి కీలు నుండి తొడ, మోకాలి చిప్ప, పిక్క, చీలమండ మరియు కాలి వేళ్ల వరకు ఉంటాయి.',
      Hindi: 'कूल्हे के जोड़ से जाँघ, पटेला, पिंडली, टखने और पैर की उंगलियों तक।',
    },
    role: {
      English: 'Carry full body weight and act as strong pillars and springs for walking and jumping.',
      Telugu: 'శరీర బరువు మొత్తాన్ని మోస్తూ నడకకు, దూకడానికి బలమైన స్తంభాలుగా పనిచేస్తాయి.',
      Hindi: 'पूरे शरीर का भार संभालती हैं और चलने व कूदने के लिए मजबूत आधार बनाती हैं।',
    },
    explanation: {
      c1_2: {
        English: 'The thickest, strongest bones in your body are in your legs so they can carry you all day.',
        Telugu: 'మీ శరీరంలో అత్యంత బలమైన ఎముకలు కాళ్లలో ఉంటాయి; ఇవి రోజంతా మిమ్మల్ని మోస్తాయి.',
        Hindi: 'शरीर की सबसे मजबूत हड्डियाँ टाँगों में होती हैं जो दिन भर आपका भार संभालती हैं।',
      },
      c3_4: {
        English: 'The thigh bone (femur) is the longest bone in your body, and two lower-leg bones join it to the ankle and foot.',
        Telugu: 'తొడ ఎముక (ఫీమర్) శరీరంలోనే అతి పొడవైనది; కింది రెండు ఎముకలు దానిని పాదంతో కలుపుతాయి.',
        Hindi: 'जाँघ की हड्डी (फीमर) शरीर की सबसे लंबी हड्डी है और निचली दो हड्डियाँ इसे पैर से जोड़ती हैं।',
      },
      c5_6: {
        English: 'Each leg has 30 bones: femur, patella (kneecap), tibia (shinbone), fibula, and 26 foot bones forming a springy arch.',
        Telugu: 'ప్రతి కాలులో 30 ఎముకలు ఉంటాయి: ఫీమర్, పటెల్లా, టిబియా, ఫిబులా మరియు 26 పాద ఎముకలు.',
        Hindi: 'प्रत्येक टाँग में 30 हड्डियाँ होती हैं: फीमर, पटेला, टिबिया, फिबुला और 26 पैर की हड्डियाँ।',
      },
      c7_8: {
        English: 'The sturdy tibia bears most lower-leg weight while the slender fibula stabilizes the ankle joint on its outer side.',
        Telugu: 'బలమైన టిబియా ఎక్కువ బరువును మోస్తుంది; సన్నని ఫిబులా చీలమండకు పక్క మద్దతు ఇస్తుంది.',
        Hindi: 'मजबूत टिबिया अधिकांश भार संभालती है जबकि पतली फिबुला टखने को बाहरी स्थिरता देती है।',
      },
      c9_10: {
        English: 'Thick cortical bone walls and trabecular stress lines in the femur and tibia resist compressive and bending forces during bipedal locomotion.',
        Telugu: 'ఫీమర్, టిబియా ఎముకల మందపాటి గోడలు నడక, పరుగులో వచ్చే ఒత్తిడిని సమర్థవంతంగా తట్టుకుంటాయి.',
        Hindi: 'फीमर और टिबिया की घनी अस्थि संरचना द्विपाद गति में संपीड़न व झुकाव बल को सहन करती है।',
      },
    },
    movementConnection: {
      English: 'Thigh and calf muscles pull on leg bones across hip, knee, and ankle joints with every step.',
      Telugu: 'తొడ మరియు పిక్క కండరాలు ప్రతి అడుగులో తుంటి, మోకాలు, చీలమండ కీళ్ల వద్ద ఎముకలను లాగుతాయి.',
      Hindi: 'जाँघ और पिंडली की मांसपेशियाँ हर कदम पर कूल्हे, घुटने व टखने पर हड्डियों को खींचती हैं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
  {
    id: 'biceps_triceps',
    meshId: 'mus_arms',
    kind: 'muscle',
    name: { English: 'Arm Muscles (Biceps & Triceps)', Telugu: 'చేతి కండరాలు (బైసెప్స్, ట్రైసెప్స్)', Hindi: 'बाँह की मांसपेशियाँ (बाइसेप्स व ट्राइसेप्स)' },
    pronunciation: 'by-seps / try-seps',
    layer: 'muscular',
    location: {
      English: 'Front (biceps) and back (triceps) of the upper arm.',
      Telugu: 'పైచేతి ముందు భాగంలో బైసెప్స్, వెనుక భాగంలో ట్రైసెప్స్ ఉంటాయి.',
      Hindi: 'ऊपरी बाँह के आगे (बाइसेप्स) और पीछे (ट्राइसेप्स) स्थित।',
    },
    role: {
      English: 'Work as a team to bend and straighten the elbow and lift objects.',
      Telugu: 'జతగా పనిచేసి మోచేతిని మడవడానికి, చాచడానికి మరియు వస్తువులు ఎత్తడానికి సహాయపడతాయి.',
      Hindi: 'जोड़ी में काम कर कोहनी को मोड़ने, सीधा करने और वस्तुएँ उठाने में मदद करती हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Bend your arm and feel the soft bump on top—that muscle gets shorter and rounder to pull your forearm up!',
        Telugu: 'చేయి మడిచి పైన తాకి చూడండి—ఆ కండరం చిన్నదై మీ ముంజేతిని పైకి లాగుతుంది!',
        Hindi: 'बाँह मोड़कर ऊपर छुएँ—वह मांसपेशी छोटी और उभरी होकर आपकी बाँह ऊपर खींचती है!',
      },
      c3_4: {
        English: 'Muscles can only pull, never push! So they work in pairs: biceps pulls the arm bent, and triceps pulls it straight.',
        Telugu: 'కండరాలు లాగగలవు కానీ నెట్టలేవు! అందుకే జతలుగా పనిచేస్తాయి: బైసెప్స్ మడుస్తుంది, ట్రైసెప్స్ చాచుతుంది.',
        Hindi: 'मांसपेशियाँ केवल खींच सकती हैं, धकेल नहीं सकतीं! बाइसेप्स मोड़ती है और ट्राइसेप्स सीधी करती है।',
      },
      c5_6: {
        English: 'Skeletal muscles attach to bones via tough cords called tendons. When biceps contracts, triceps relaxes, and vice versa.',
        Telugu: 'కండరాలు టెండన్ల ద్వారా ఎముకలకు అతుక్కుంటాయి. బైసెప్స్ సంకోచించినప్పుడు ట్రైసెప్స్ విశ్రాంతి తీసుకుంటుంది.',
        Hindi: 'मांसपेशियाँ कंडराओं (टेंडन) से हड्डियों से जुड़ती हैं। जब बाइसेप्स सिकुड़ती है तो ट्राइसेप्स शिथिल रहती है।',
      },
      c7_8: {
        English: 'Voluntary striated muscle fibers respond to motor nerve impulses from the brain to control exact lifting force.',
        Telugu: 'స్వచ్ఛంద చారల కండర తంతువులు మెదడు ఆదేశాల ప్రకారం ఖచ్చితమైన బలాన్ని ఉత్పత్తి చేస్తాయి.',
        Hindi: 'ऐच्छिक रेखित मांसपेशी तंतु मस्तिष्क के संकेतों पर सटीक बल उत्पन्न करते हैं।',
      },
      c9_10: {
        English: 'Antagonistic flexor-extensor pairing operates through actin-myosin cross-bridge sliding inside sarcomeres powered by ATP.',
        Telugu: 'యాక్టిన్-మయోసిన్ తంతువుల జారుడు ప్రక్రియ ATP శక్తితో కండర సంకోచాన్ని నిర్వహిస్తుంది.',
        Hindi: 'सार्कोमियर में एटीपी ऊर्जा से एक्टिन-मायोसिन तंतुओं के फिसलने से विपरीत मांसपेशी जोड़ी कार्य करती है।',
      },
    },
    movementConnection: {
      English: 'Try the relaxed vs. contracted movement slider below to watch the biceps shorten and pull the forearm bone.',
      Telugu: 'బైసెప్స్ సంకోచించి ముంజేతిని ఎలా లాగుతుందో చూడటానికి కింది కదలిక నమూనాను ప్రయత్నించండి.',
      Hindi: 'नीचे दिए गति नियंत्रण से देखें कि बाइसेप्स सिकुड़कर अग्रबाहु को कैसे खींचती है।',
    },
    animationMode: 'muscle',
    meta: META,
  },
  {
    id: 'quadriceps_hamstrings',
    meshId: 'mus_legs',
    kind: 'muscle',
    name: { English: 'Leg Muscles (Thigh & Calf)', Telugu: 'కాలి కండరాలు (తొడ, పిక్క)', Hindi: 'टाँग की मांसपेशियाँ (जाँघ व पिंडली)' },
    pronunciation: 'kwod-ri-seps',
    layer: 'muscular',
    location: {
      English: 'Front and back of the thighs and back of the lower legs.',
      Telugu: 'తొడ ముందు-వెనుక భాగాలలో మరియు కింది కాలు వెనుక (పిక్క) ఉంటాయి.',
      Hindi: 'जाँघ के आगे-पीछे और निचली टाँग के पीछे (पिंडली) में स्थित।',
    },
    role: {
      English: 'Provide power for standing up, walking, running, cycling, and jumping.',
      Telugu: 'నిలబడటం, నడవడం, పరిగెత్తడం, సైకిల్ తొక్కడం మరియు దూకడానికి శక్తినిస్తాయి.',
      Hindi: 'खड़े होने, चलने, दौड़ने, साइकिल चलाने और कूदने की मुख्य शक्ति देती हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Big muscles in your legs help you run fast, climb stairs, and jump high.',
        Telugu: 'మీ కాళ్లలోని పెద్ద కండరాలు వేగంగా పరిగెత్తడానికి, మెట్లు ఎక్కడానికి, ఎత్తుగా దూకడానికి సహాయపడతాయి.',
        Hindi: 'टाँगों की बड़ी मांसपेशियाँ तेज दौड़ने, सीढ़ियाँ चढ़ने और ऊँचा कूदने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Front thigh muscles straighten your knee, while back thigh muscles bend it. Stretching before sports keeps them comfortable.',
        Telugu: 'తొడ ముందు కండరాలు మోకాలిని చాచుతాయి, వెనుక కండరాలు మడుస్తాయి. ఆటలకు ముందు వార్మప్ చేయడం మంచిది.',
        Hindi: 'जाँघ की आगे की मांसपेशियाँ घुटना सीधा करती हैं और पीछे की मोड़ती हैं। खेल से पहले वार्मअप लाभदायक है।',
      },
      c5_6: {
        English: 'Quadriceps (front thigh), hamstrings (back thigh), and calf muscles work together across knee and ankle joints.',
        Telugu: 'క్వాడ్రిసెప్స్, హామ్‌స్ట్రింగ్స్ మరియు పిక్క కండరాలు మోకాలు, చీలమండ కీళ్ల వద్ద కలిసి పనిచేస్తాయి.',
        Hindi: 'क्वाड्रिसेप्स, हैमस्ट्रिंग और पिंडली की मांसपेशियाँ घुटने व टखने पर मिलकर काम करती हैं।',
      },
      c7_8: {
        English: 'Because leg muscles are large, they consume significant oxygen and glucose during aerobic exercise, strengthening heart and lungs too.',
        Telugu: 'కాలి కండరాలు పెద్దవి కాబట్టి వ్యాయామంలో ఎక్కువ ఆక్సిజన్ ఉపయోగించి గుండె, ఊపిరితిత్తులను కూడా బలపరుస్తాయి.',
        Hindi: 'बड़ी होने के कारण ये मांसपेशियाँ व्यायाम में अधिक ऑक्सीजन उपयोग कर हृदय व फेफड़ों को भी मजबूत बनाती हैं।',
      },
      c9_10: {
        English: 'Coordinated recruitment of slow-twitch endurance fibers and fast-twitch power fibers enables both sustained walking and explosive sprinting.',
        Telugu: 'సహన మరియు వేగ కండర తంతువుల సమన్వయం సుదీర్ఘ నడక మరియు వేగవంతమైన పరుగు రెండింటినీ సాధ్యం చేస్తుంది.',
        Hindi: 'धीमी व तेज संकुचन वाली मांसपेशी तंतुओं का समन्वय लंबी चाल और तेज दौड़ दोनों संभव बनाता है।',
      },
    },
    movementConnection: {
      English: 'Quadriceps pulls the shin forward to straighten the knee; hamstrings pull it back to bend.',
      Telugu: 'క్వాడ్రిసెప్స్ కాలిని ముందుకు చాచుతుంది; హామ్‌స్ట్రింగ్స్ వెనుకకు మడుస్తాయి.',
      Hindi: 'क्वाड्रिसेप्स पैर को आगे सीधा करती हैं और हैमस्ट्रिंग पीछे मोड़ती हैं।',
    },
    animationMode: 'muscle',
    meta: META,
  },
  {
    id: 'core_muscles',
    meshId: 'mus_torso',
    kind: 'muscle',
    name: { English: 'Chest, Back & Abdominal Muscles', Telugu: 'ఛాతీ, వీపు మరియు ఉదర కండరాలు', Hindi: 'छाती, पीठ और पेट की मांसपेशियाँ' },
    pronunciation: 'kor muhs-uhlz',
    layer: 'muscular',
    location: {
      English: 'Wrap around the front, sides, and back of the torso.',
      Telugu: 'మొండెం ముందు, పక్కలు మరియు వెనుక భాగాలను కప్పి ఉంటాయి.',
      Hindi: 'धड़ के आगे, किनारों और पीछे की ओर लिपटी होती हैं।',
    },
    role: {
      English: 'Hold your spine upright, protect belly organs, and power twisting and breathing.',
      Telugu: 'వెన్నెముకను నిటారుగా ఉంచి, ఉదర అవయవాలను రక్షిస్తూ శ్వాసక్రియకు తోడ్పడతాయి.',
      Hindi: 'रीढ़ को सीधा रखती हैं, पेट के अंगों की रक्षा करती हैं और साँस व मुड़ने में मदद करती हैं।',
    },
    explanation: {
      c1_2: {
        English: 'Muscles in your chest, belly, and back help you sit tall at your desk and breathe deeply.',
        Telugu: 'ఛాతీ, పొట్ట, వీపు కండరాలు నిటారుగా కూర్చోవడానికి మరియు లోతుగా శ్వాస తీసుకోవడానికి సహాయపడతాయి.',
        Hindi: 'छाती, पेट और पीठ की मांसपेशियाँ सीधे बैठने और गहरी साँस लेने में मदद करती हैं।',
      },
      c3_4: {
        English: 'Core muscles act like a strong natural belt around your middle, keeping your body balanced when you run or reach.',
        Telugu: 'మధ్యభాగ కండరాలు సహజ బెల్ట్‌లా పనిచేసి పరిగెత్తేటప్పుడు సమతుల్యతను కాపాడుతాయి.',
        Hindi: 'कोर मांसपेशियाँ कमर के चारों ओर प्राकृतिक बेल्ट की तरह संतुलन बनाए रखती हैं।',
      },
      c5_6: {
        English: 'Pectorals move the arms across the chest, abdominal muscles bend the trunk, and back muscles pull you upright.',
        Telugu: 'ఛాతీ కండరాలు చేతులను కదిలిస్తాయి, ఉదర కండరాలు ముందుకు వంచుతాయి, వీపు కండరాలు నిటారుగా నిలబెడతాయి.',
        Hindi: 'छाती की मांसपेशियाँ भुजाएँ हिलाती हैं, पेट की मांसपेशियाँ झुकाती हैं और पीठ की मांसपेशियाँ सीधा रखती हैं।',
      },
      c7_8: {
        English: 'The dome-shaped diaphragm below the lungs is a vital involuntary-plus-voluntary sheet muscle driving every breath.',
        Telugu: 'ఊపిరితిత్తుల కింద ఉండే డయాఫ్రామ్ ప్రతి శ్వాసను నడిపించే ముఖ్యమైన కండర పొర.',
        Hindi: 'फेफड़ों के नीचे स्थित डायाफ्राम हर साँस को संचालित करने वाली प्रमुख मांसपेशी है।',
      },
      c9_10: {
        English: 'Deep core stabilizers (transversus abdominis, erector spinae, diaphragm) coordinate intra-abdominal pressure and spinal alignment during dynamic motion.',
        Telugu: 'లోతైన కోర్ కండరాలు కదలికల సమయంలో వెన్నెముక స్థిరత్వాన్ని మరియు భంగిమను కాపాడుతాయి.',
        Hindi: 'गहरी कोर मांसपेशियाँ गतिशील अवस्था में रीढ़ के संरेखण और स्थिरता को नियंत्रित करती हैं।',
      },
    },
    movementConnection: {
      English: 'Core muscles stabilize the spine and pelvis so your arms and legs can move with strength.',
      Telugu: 'కోర్ కండరాలు వెన్నెముకను స్థిరంగా ఉంచడం వల్ల చేతులు, కాళ్లు బలంగా కదలగలవు.',
      Hindi: 'कोर मांसपेशियाँ रीढ़ को स्थिर रखती हैं जिससे हाथ-पैर शक्ति से हिल सकें।',
    },
    animationMode: 'muscle',
    meta: META,
  },
  {
    id: 'joints_overview',
    meshId: 'skel_joints',
    kind: 'joint',
    name: { English: 'Joints (Hinge, Ball-and-Socket, Pivot & Fixed)', Telugu: 'కీళ్ళు (రకాలు)', Hindi: 'जोड़ (संधियाँ व प्रकार)' },
    pronunciation: 'joynts',
    layer: 'skeleton',
    location: {
      English: 'Wherever two or more bones meet—such as shoulders, elbows, neck, hips, knees, and skull.',
      Telugu: 'భుజాలు, మోచేతులు, మెడ, తుంటి, మోకాళ్లు వంటి రెండు లేదా ఎక్కువ ఎముకలు కలిసే ప్రదేశాలలో ఉంటాయి.',
      Hindi: 'कंधे, कोहनी, गर्दन, कूल्हे, घुटने और खोपड़ी जैसे स्थान जहाँ दो या अधिक हड्डियाँ मिलती हैं।',
    },
    role: {
      English: 'Connect bones and determine which directions each part of the body can move.',
      Telugu: 'ఎముకలను కలిపి ప్రతి శరీర భాగం ఏ దిశలో కదలాలో నిర్ణయిస్తాయి.',
      Hindi: 'हड्डियों को जोड़ती हैं और तय करती हैं कि शरीर का कौन-सा भाग किस दिशा में मुड़ेगा।',
    },
    explanation: {
      c1_2: {
        English: 'Joints are the bending spots between bones—like your knees, elbows, fingers, and shoulders!',
        Telugu: 'కీళ్ళు అంటే ఎముకలు వంగే ప్రదేశాలు—మోకాళ్లు, మోచేతులు, వేళ్లు, భుజాలు!',
        Hindi: 'जोड़ हड्डियों के बीच मुड़ने के स्थान हैं—जैसे घुटने, कोहनियाँ, उंगलियाँ और कंधे!',
      },
      c3_4: {
        English: 'Different joints move in different ways: elbows and knees bend like hinges, while shoulders and hips spin in circles.',
        Telugu: 'వివిధ కీళ్ళు వేర్వేరు విధాలుగా కదులుతాయి: మోచేతులు తలుపు కీలులా, భుజాలు వృత్తాకారంలో తిరుగుతాయి.',
        Hindi: 'अलग-अलग जोड़ अलग तरह से चलते हैं: कोहनी व घुटने कब्जे की तरह और कंधे व कूल्हे गोल घूमते हैं।',
      },
      c5_6: {
        English: 'Four key joint types: Hinge (elbow, knee), Ball-and-Socket (shoulder, hip), Pivot (neck), and Fixed (skull sutures).',
        Telugu: 'నాలుగు ముఖ్య కీళ్ళు: మడత బందు (మోచేయి), బంతి-గిన్నె (భుజం), బొంగరపు కీలు (మెడ), కదలని కీలు (పుర్రె).',
        Hindi: 'चार मुख्य जोड़: कब्जेदार (कोहनी), बॉल-एंड-सॉकेट (कंधा), धुराग्र (गर्दन), और अचल जोड़ (खोपड़ी)।',
      },
      c7_8: {
        English: 'Smooth cartilage caps bone ends, ligaments hold bones together, and synovial fluid lubricates movable joints to prevent wear.',
        Telugu: 'మృదులాస్థి ఎముకల చివరలను కప్పుతుంది, లిగమెంట్లు వాటిని పట్టి ఉంచుతాయి, సైనోవియల్ ద్రవం రాపిడిని తగ్గిస్తుంది.',
        Hindi: 'उपास्थि हड्डियों के सिरों की रक्षा करती है, स्नायुबंधन जोड़ बाँधते हैं और साइनोवियल द्रव घर्षण घटाता है।',
      },
      c9_10: {
        English: 'Structural classification distinguishes fibrous (synarthroses), cartilaginous (amphiarthroses), and synovial (diarthroses) joints according to tissue and range of motion.',
        Telugu: 'కణజాలం మరియు కదలిక ఆధారంగా కీళ్ళను తంతుయుత, మృదులాస్థి మరియు సైనోవియల్ కీళ్ళుగా వర్గీకరిస్తారు.',
        Hindi: 'संरचना व गति के आधार पर जोड़ों को तंतुमय, उपास्थिमय और साइनोवियल संधियों में वर्गीकृत किया जाता है।',
      },
    },
    movementConnection: {
      English: 'A joint is the pivot point (fulcrum) where muscles pull bones to create smooth movement.',
      Telugu: 'కండరాలు ఎముకలను లాగి కదలికను సృష్టించే ఆధార బిందువు కీలు.',
      Hindi: 'जोड़ वह धुरी (आलंब) है जहाँ मांसपेशियाँ हड्डियों को खींचकर सहज गति बनाती हैं।',
    },
    animationMode: 'skeleton',
    meta: META,
  },
];
