// Lessons that exist in one class only (unit tested in exercises.test.ts).
//
// Every class has 6 per module, 2 gentle, 2 middle and 2 harder ones (`level`
// is only how demanding the lesson is: the app shows no levels), each a short
// story or purpose that follows the class's focus for the year (classFocus.ts),
// built from moves the class's age band may do. They are episodes 1-2, 4-5 and
// 7-8 of the class's 10.
// Karate lessons open with the ready position and never involve contact; yoga
// lessons end with a rest or calm-breathing move where they can. No two
// lessons in the whole catalogue use the same moves in the same order.
// Their steps are the moves' own steps (the same wording children know from
// the single-move episodes). Telugu and Hindi need a native speaker's review.

import { ExerciseLevel, ExerciseModule, L, Text } from './types';

export interface ClassLesson {
  level: ExerciseLevel;
  /** Theme ids, in the order practised (3-4). */
  themes: string[];
  title: Text;
  intro: Text;
}

const S = (level: ExerciseLevel, themes: string[], title: [string, string, string], intro: [string, string, string]): ClassLesson => ({
  level,
  themes,
  title: L(...title),
  intro: L(...intro),
});
const B = 'beginner' as const;
const I = 'intermediate' as const;
const A = 'advanced' as const;

const YOGA: Record<number, ClassLesson[]> = {
  1: [
    S(B, ['mountain', 'tree', 'cobra', 'child'], ['Jungle Morning', 'అడవిలో ఉదయం', 'जंगल की सुबह'], [
      'Wake up in the jungle: stand tall, grow like a tree, stretch like a snake, then rest.',
      'అడవిలో మేల్కొందాం: నిటారుగా నిలబడి, చెట్టులా ఎదిగి, పాములా సాగి, తర్వాత విశ్రాంతి తీసుకుందాం.',
      'जंगल में जागो: सीधे खड़े हो, पेड़ की तरह बढ़ो, साँप की तरह खिंचो, फिर आराम करो।',
    ]),
    S(B, ['butterfly', 'catcow', 'balloon'], ['Butterfly Garden', 'సీతాకోకచిలుకల తోట', 'तितलियों का बाग़'], [
      'Flutter in a flower garden, stretch like a cat, then blow up a slow balloon.',
      'పూలతోటలో రెక్కలు ఆడించి, పిల్లిలా సాగి, నెమ్మదిగా బెలూన్ ఊదుదాం.',
      'फूलों के बाग़ में पंख फड़फड़ाओ, बिल्ली की तरह खिंचो, फिर धीरे से गुब्बारा फुलाओ।',
    ]),
    S(I, ['catcow', 'cobra', 'stork', 'child'], ['Farm Friends', 'పొలం నేస్తాలు', 'खेत के दोस्त'], [
      'Visit the farm: a cat, a snake and a stork, then a quiet rest.',
      'పొలానికి వెళ్దాం: పిల్లి, పాము, కొంగ, తర్వాత ప్రశాంత విశ్రాంతి.',
      'खेत की सैर: बिल्ली, साँप और सारस, फिर शांत आराम।',
    ]),
    S(I, ['stork', 'lunge', 'beebreath'], ['Walk by the Pond', 'చెరువు దగ్గర నడక', 'तालाब के किनारे'], [
      'Stand on one leg like a stork, take a long step over a puddle, then hum like a bee.',
      'కొంగలా ఒంటి కాలిపై నిలబడి, నీటి గుంటపై పెద్ద అడుగు వేసి, తేనెటీగలా ఝుంకరిద్దాం.',
      'सारस की तरह एक पैर पर खड़े हो, पानी के ऊपर लंबा क़दम रखो, फिर मधुमक्खी की तरह गुनगुनाओ।',
    ]),
    S(A, ['star', 'tree', 'cobra', 'corpse'], ['Animal Parade Show', 'జంతు ఊరేగింపు ప్రదర్శన', 'जानवरों की परेड का शो'], [
      'Show the animal shapes you learned, one after another, and finish with a long rest.',
      'నేర్చుకున్న జంతు ఆకారాలను ఒకదాని తర్వాత ఒకటి చూపించి, చివర్లో విశ్రాంతి తీసుకుందాం.',
      'सीखे हुए जानवरों के आकार एक-एक करके दिखाओ और आख़िर में लंबा आराम करो।',
    ]),
    S(A, ['butterfly', 'forwardbend', 'bellybreath'], ['Sleepy Zoo', 'నిద్రపోయే జూ', 'नींद में चिड़ियाघर'], [
      'The zoo is getting sleepy: flutter, fold forward gently and breathe into your belly.',
      'జూ నిద్రపోతోంది: రెక్కలు ఆడించి, మెల్లగా ముందుకు వంగి, పొట్టలోకి శ్వాస తీసుకుందాం.',
      'चिड़ियाघर को नींद आ रही है: पंख फड़फड़ाओ, धीरे से आगे झुको और पेट में साँस भरो।',
    ]),
  ],
  2: [
    S(B, ['mountain', 'armcircles', 'balloon'], ['Balloon Party', 'బెలూన్ల పండుగ', 'गुब्बारों की पार्टी'], [
      'Stand tall, draw big circles with your arms, then fill a balloon with slow breaths.',
      'నిటారుగా నిలబడి, చేతులతో పెద్ద వలయాలు గీసి, నెమ్మది శ్వాసలతో బెలూన్ నింపుదాం.',
      'सीधे खड़े हो, हाथों से बड़े गोले बनाओ, फिर धीमी साँसों से गुब्बारा भरो।',
    ]),
    S(B, ['butterfly', 'forwardbend', 'beebreath'], ['Buzzing Bees', 'ఝుంకరించే తేనెటీగలు', 'भिनभिनाती मधुमक्खियाँ'], [
      'Sit like a butterfly, fold forward to smell the flowers, then hum like a bee.',
      'సీతాకోకచిలుకలా కూర్చుని, పూల వాసన చూడటానికి ముందుకు వంగి, తేనెటీగలా ఝుంకరిద్దాం.',
      'तितली की तरह बैठो, फूल सूँघने आगे झुको, फिर मधुमक्खी की तरह गुनगुनाओ।',
    ]),
    S(I, ['sidebend', 'tree', 'bellybreath'], ['Wind and Trees', 'గాలి, చెట్లు', 'हवा और पेड़'], [
      'The wind blows: sway side to side, stand like a tree, then breathe slowly.',
      'గాలి వీస్తోంది: పక్కలకు ఊగి, చెట్టులా నిలబడి, నెమ్మదిగా శ్వాస తీసుకుందాం.',
      'हवा चल रही है: दाएँ-बाएँ झूमो, पेड़ की तरह खड़े हो, फिर धीरे साँस लो।',
    ]),
    S(I, ['star', 'chair', 'child'], ['Breath Count Walk', 'శ్వాసలు లెక్కించే నడక', 'साँसें गिनने की सैर'], [
      'Shine like a star, sit on a pretend chair and count your breaths in each shape.',
      'నక్షత్రంలా మెరిసి, ఊహా కుర్చీలో కూర్చుని, ప్రతి ఆకారంలో శ్వాసలు లెక్కిద్దాం.',
      'तारे की तरह चमको, काल्पनिक कुर्सी पर बैठो और हर आकार में साँसें गिनो।',
    ]),
    S(A, ['mountain', 'armcircles', 'catcow', 'balloon'], ['Morning Breath Routine', 'ఉదయపు శ్వాస దినచర్య', 'सुबह की साँस दिनचर्या'], [
      'A short morning routine where every move goes with a slow breath.',
      'ప్రతి కదలిక నెమ్మది శ్వాసతో సాగే చిన్న ఉదయపు దినచర్య.',
      'सुबह की छोटी दिनचर्या, जिसमें हर हरकत धीमी साँस के साथ होती है।',
    ]),
    S(A, ['catcow', 'child', 'beebreath'], ['Quiet Time', 'నిశ్శబ్ద సమయం', 'शांत समय'], [
      'Move your back slowly, curl up small and hum quietly until you feel calm.',
      'వెన్నును నెమ్మదిగా కదిలించి, చిన్నగా ముడుచుకుని, ప్రశాంతంగా అనిపించే వరకు ఝుంకరిద్దాం.',
      'पीठ को धीरे-धीरे हिलाओ, छोटे बनकर सिमटो और शांत लगने तक धीरे गुनगुनाओ।',
    ]),
  ],
  3: [
    S(B, ['mountain', 'tree', 'child'], ['Rock and Tree', 'రాయి, చెట్టు', 'चट्टान और पेड़'], [
      'Stand still as a rock, balance like a tree, then rest like a small stone.',
      'రాయిలా స్థిరంగా నిలబడి, చెట్టులా సమతుల్యంగా ఉండి, చిన్న రాయిలా విశ్రాంతి తీసుకుందాం.',
      'चट्टान की तरह स्थिर खड़े हो, पेड़ की तरह संतुलन बनाओ, फिर छोटे पत्थर की तरह आराम करो।',
    ]),
    S(B, ['star', 'stork', 'bellybreath'], ['Steady Star', 'స్థిరమైన నక్షత్రం', 'स्थिर तारा'], [
      'Make a wide star, try a stork balance, then breathe slowly into your belly.',
      'విశాలమైన నక్షత్రంలా నిలబడి, కొంగ సమతుల్యం ప్రయత్నించి, పొట్టలోకి నెమ్మదిగా శ్వాస తీసుకుందాం.',
      'चौड़ा तारा बनो, सारस वाला संतुलन आज़माओ, फिर पेट में धीरे साँस भरो।',
    ]),
    S(I, ['stork', 'tree', 'chair', 'child'], ['Balance Challenge', 'సమతుల్య సవాలు', 'संतुलन की चुनौती'], [
      'Three steady shapes in a row: can you stay still for the whole breath count?',
      'వరుసగా మూడు స్థిరమైన ఆకారాలు: శ్వాసల లెక్క అంతా కదలకుండా ఉండగలవా?',
      'एक के बाद एक तीन स्थिर आकार: क्या तुम पूरी साँस की गिनती तक स्थिर रह सकते हो?',
    ]),
    S(I, ['chair', 'lunge', 'balloon'], ['Strong Legs', 'బలమైన కాళ్లు', 'मज़बूत पैर'], [
      'Make your legs strong with a pretend chair and a long step, then breathe out slowly.',
      'ఊహా కుర్చీ, పెద్ద అడుగుతో కాళ్లను బలంగా చేసి, నెమ్మదిగా శ్వాస వదులుదాం.',
      'काल्पनिक कुर्सी और लंबे क़दम से पैरों को मज़बूत बनाओ, फिर धीरे साँस छोड़ो।',
    ]),
    S(A, ['mountain', 'stork', 'lunge', 'corpse'], ['Steady Journey', 'స్థిరమైన ప్రయాణం', 'स्थिर यात्रा'], [
      'A journey of steady shapes: stand, balance, step, and rest at the end.',
      'స్థిరమైన ఆకారాల ప్రయాణం: నిలబడి, సమతుల్యం చేసి, అడుగు వేసి, చివర్లో విశ్రాంతి.',
      'स्थिर आकारों की यात्रा: खड़े हो, संतुलन बनाओ, क़दम रखो और आख़िर में आराम करो।',
    ]),
    S(A, ['chair', 'tree', 'beebreath'], ['Calm and Strong', 'ప్రశాంతంగా, బలంగా', 'शांत और मज़बूत'], [
      'Feel strong in a chair shape, steady in a tree, then calm with a bee hum.',
      'కుర్చీ ఆకారంలో బలంగా, చెట్టులో స్థిరంగా, తేనెటీగ ఝుంకారంతో ప్రశాంతంగా ఉందాం.',
      'कुर्सी के आकार में मज़बूत, पेड़ में स्थिर, फिर मधुमक्खी की गुनगुन से शांत।',
    ]),
  ],
  4: [
    S(B, ['mountain', 'armcircles', 'forwardbend', 'corpse'], ['Head to Toes', 'తల నుంచి కాలి వేళ్ల వరకు', 'सिर से पैर तक'], [
      'Move from your head down to your toes and notice each part of your body.',
      'తల నుంచి కాలి వేళ్ల వరకు కదులుతూ శరీరంలోని ప్రతి భాగాన్ని గమనిద్దాం.',
      'सिर से पैर की उँगलियों तक चलो और शरीर के हर हिस्से को महसूस करो।',
    ]),
    S(B, ['catcow', 'cobra', 'child'], ['Back Check', 'వెన్ను పరిశీలన', 'पीठ की जाँच'], [
      'Round, lift and rest your back, and notice how your spine moves.',
      'వెన్నును గుండ్రంగా చేసి, ఎత్తి, విశ్రాంతి ఇచ్చి, వెన్నెముక ఎలా కదులుతుందో గమనిద్దాం.',
      'पीठ को गोल करो, उठाओ और आराम दो, और देखो रीढ़ कैसे चलती है।',
    ]),
    S(I, ['warrior2', 'triangle', 'bellybreath'], ['Legs at Work', 'పనిచేసే కాళ్లు', 'काम करते पैर'], [
      'Two wide standing poses: which leg muscles do you feel working?',
      'రెండు విశాలమైన నిలుచునే ఆసనాలు: ఏ కాలి కండరాలు పనిచేస్తున్నాయో తెలుస్తుందా?',
      'दो चौड़े खड़े आसन: पैर की कौन-सी मांसपेशियाँ काम कर रही हैं?',
    ]),
    S(I, ['plank', 'boat', 'child'], ['Core Check', 'మధ్య శరీర పరిశీలన', 'पेट की ताक़त की जाँच'], [
      'Find the muscles around your middle in a plank and a boat, then rest.',
      'ప్లాంక్, బోట్ ఆసనాల్లో మధ్య శరీర కండరాలను గుర్తించి, తర్వాత విశ్రాంతి తీసుకుందాం.',
      'प्लैंक और नाव आसन में पेट के आसपास की मांसपेशियाँ पहचानो, फिर आराम करो।',
    ]),
    S(A, ['mountain', 'warrior2', 'bridge', 'corpse'], ['Whole Body Map', 'మొత్తం శరీర పటం', 'पूरे शरीर का नक्शा'], [
      'Stand, step wide, lift your hips and rest: name the body parts each pose uses.',
      'నిలబడి, విశాలంగా అడుగు వేసి, తుంటిని ఎత్తి, విశ్రాంతి తీసుకుంటూ ప్రతి ఆసనంలో పనిచేసే భాగాలను చెప్పుదాం.',
      'खड़े हो, चौड़ा क़दम रखो, कूल्हे उठाओ और आराम करो: हर आसन में लगे हिस्सों के नाम बताओ।',
    ]),
    S(A, ['catcow', 'cobra', 'bridge', 'child'], ['Spine Story', 'వెన్నెముక కథ', 'रीढ़ की कहानी'], [
      'Your spine bends forward, back and up: follow its story move by move.',
      'వెన్నెముక ముందుకు, వెనక్కి, పైకి వంగుతుంది: కదలిక వెంట కదలికగా దాని కథ చూద్దాం.',
      'रीढ़ आगे, पीछे और ऊपर मुड़ती है: हर हरकत के साथ उसकी कहानी देखो।',
    ]),
  ],
  5: [
    S(B, ['mountain', 'armcircles', 'sidebend', 'bellybreath'], ['Desk Break', 'బల్ల దగ్గర విరామం', 'डेस्क ब्रेक'], [
      'A short break after sitting at your desk: stand tall, loosen your shoulders and stretch your sides.',
      'బల్ల దగ్గర కూర్చున్న తర్వాత చిన్న విరామం: నిటారుగా నిలబడి, భుజాలు వదులు చేసి, పక్కలను సాగదీద్దాం.',
      'डेस्क पर बैठने के बाद छोटा ब्रेक: सीधे खड़े हो, कंधे ढीले करो और बगलों को खींचो।',
    ]),
    S(B, ['mountain', 'catcow', 'cobra', 'balloon'], ['Tall Back', 'నిటారు వెన్ను', 'सीधी पीठ'], [
      'Wake up the muscles that keep your back tall when you sit and stand.',
      'కూర్చున్నప్పుడు, నిలబడినప్పుడు వెన్నును నిటారుగా ఉంచే కండరాలను మేల్కొలుపుదాం.',
      'बैठते और खड़े होते समय पीठ को सीधा रखने वाली मांसपेशियों को जगाओ।',
    ]),
    S(I, ['plank', 'cobra', 'child'], ['Strong Shoulders', 'బలమైన భుజాలు', 'मज़बूत कंधे'], [
      'Strong shoulders help you sit tall: a plank on the knees, a cobra, then rest.',
      'బలమైన భుజాలు నిటారుగా కూర్చోవడానికి సహాయపడతాయి: మోకాళ్లపై ప్లాంక్, కోబ్రా, తర్వాత విశ్రాంతి.',
      'मज़बूत कंधे सीधा बैठने में मदद करते हैं: घुटनों पर प्लैंक, कोबरा, फिर आराम।',
    ]),
    S(I, ['mountain', 'warrior2', 'tree', 'balloon'], ['Standing Tall', 'నిటారుగా నిలబడటం', 'सीधे खड़े रहना'], [
      'Three standing poses that teach your body what a tall, easy posture feels like.',
      'నిటారుగా, సులువుగా ఉండే భంగిమ ఎలా ఉంటుందో శరీరానికి నేర్పే మూడు నిలుచునే ఆసనాలు.',
      'तीन खड़े आसन जो शरीर को सिखाते हैं कि सीधी, आसान मुद्रा कैसी लगती है।',
    ]),
    S(A, ['mountain', 'chair', 'triangle', 'corpse'], ['School Day Posture Flow', 'బడి రోజు భంగిమ ప్రవాహం', 'स्कूल के दिन का मुद्रा प्रवाह'], [
      'A flow for a long school day: stand, sit back, open sideways, then rest.',
      'పొడవైన బడి రోజు కోసం ప్రవాహం: నిలబడి, వెనక్కి కూర్చుని, పక్కకు తెరిచి, విశ్రాంతి తీసుకుందాం.',
      'लंबे स्कूली दिन के लिए प्रवाह: खड़े हो, पीछे बैठो, बगल में खुलो, फिर आराम करो।',
    ]),
    S(A, ['cobra', 'bridge', 'child'], ['Open Chest', 'తెరిచిన ఛాతీ', 'खुली छाती'], [
      'After bending over books, open the front of your body gently, then rest.',
      'పుస్తకాలపై వంగిన తర్వాత, శరీరం ముందు భాగాన్ని మెల్లగా తెరిచి, విశ్రాంతి తీసుకుందాం.',
      'किताबों पर झुकने के बाद शरीर के आगे के हिस्से को धीरे से खोलो, फिर आराम करो।',
    ]),
  ],
  6: [
    S(B, ['mountain', 'tree', 'beebreath'], ['Before a Test', 'పరీక్షకు ముందు', 'परीक्षा से पहले'], [
      'Three calm minutes before a test: stand still, balance and hum slowly.',
      'పరీక్షకు ముందు మూడు ప్రశాంత నిమిషాలు: స్థిరంగా నిలబడి, సమతుల్యం చేసి, నెమ్మదిగా ఝుంకరిద్దాం.',
      'परीक्षा से पहले तीन शांत मिनट: स्थिर खड़े हो, संतुलन बनाओ और धीरे गुनगुनाओ।',
    ]),
    S(B, ['stork', 'tree', 'balloon'], ['Focus Point', 'ఏకాగ్రత బిందువు', 'ध्यान का बिंदु'], [
      'Look at one point on the wall while you balance; your mind becomes still too.',
      'సమతుల్యం చేస్తూ గోడపై ఒక బిందువును చూడండి; మనసు కూడా స్థిరపడుతుంది.',
      'संतुलन बनाते समय दीवार पर एक बिंदु को देखो; मन भी स्थिर हो जाता है।',
    ]),
    S(I, ['butterfly', 'sidebend', 'bellybreath'], ['Calm Mind', 'ప్రశాంత మనసు', 'शांत मन'], [
      'Slow, easy moves and belly breathing to settle a busy mind.',
      'ఆలోచనలతో నిండిన మనసును శాంతపరచడానికి నెమ్మదైన కదలికలు, పొట్ట శ్వాస.',
      'व्यस्त मन को शांत करने के लिए धीमी, आसान हरकतें और पेट से साँस।',
    ]),
    S(I, ['warrior2', 'triangle', 'child'], ['Steady Gaze', 'స్థిరమైన చూపు', 'स्थिर नज़र'], [
      'Keep your eyes soft and still in two strong poses, then rest.',
      'రెండు బలమైన ఆసనాల్లో చూపును మెత్తగా, స్థిరంగా ఉంచి, తర్వాత విశ్రాంతి తీసుకుందాం.',
      'दो मज़बूत आसनों में नज़र को नरम और स्थिर रखो, फिर आराम करो।',
    ]),
    S(A, ['mountain', 'tree', 'forwardbend', 'corpse'], ['Exam Calm Flow', 'పరీక్ష ప్రశాంత ప్రవాహం', 'परीक्षा शांति प्रवाह'], [
      'A flow to use in exam weeks: stand, balance, fold and rest.',
      'పరీక్షల వారాల్లో చేసే ప్రవాహం: నిలబడి, సమతుల్యం చేసి, ముందుకు వంగి, విశ్రాంతి తీసుకుందాం.',
      'परीक्षा के हफ़्तों में करने का प्रवाह: खड़े हो, संतुलन बनाओ, झुको और आराम करो।',
    ]),
    S(A, ['catcow', 'cobra', 'child', 'beebreath'], ['Evening Unwind', 'సాయంత్రం విశ్రాంతి', 'शाम का सुकून'], [
      'Let go of the day: move your back, rest small and hum yourself calm.',
      'రోజును వదిలేద్దాం: వెన్నును కదిలించి, ముడుచుకుని విశ్రాంతి తీసుకుని, ఝుంకారంతో ప్రశాంతమవుదాం.',
      'दिन को छोड़ दो: पीठ हिलाओ, सिमटकर आराम करो और गुनगुनाकर शांत हो जाओ।',
    ]),
  ],
  7: [
    S(B, ['armcircles', 'sidebend', 'catcow', 'child'], ['Gentle Wake-Up', 'మెల్లని మేలుకొలుపు', 'धीरे से जागना'], [
      'Warm up shoulders, sides and back gently before any deeper stretch.',
      'ఏ సాగదీతకైనా ముందు భుజాలు, పక్కలు, వెన్నును మెల్లగా వేడెక్కిద్దాం.',
      'किसी भी गहरे खिंचाव से पहले कंधों, बगलों और पीठ को धीरे से गरम करो।',
    ]),
    S(B, ['butterfly', 'lunge', 'bellybreath'], ['Hips and Legs', 'తుంటి, కాళ్లు', 'कूल्हे और पैर'], [
      'Open your hips and the front of your legs, only as far as feels comfortable.',
      'తుంటిని, కాళ్ల ముందు భాగాన్ని సౌకర్యంగా అనిపించేంత వరకే తెరుద్దాం.',
      'कूल्हों और पैरों के आगे के हिस्से को बस उतना खोलो जितना आरामदायक लगे।',
    ]),
    S(I, ['sidebend', 'triangle', 'child'], ['Side Body Stretch', 'పక్క శరీర సాగదీత', 'बगल का खिंचाव'], [
      'Lengthen each side of your body slowly, then rest.',
      'శరీరం ప్రతి పక్కను నెమ్మదిగా పొడవు చేసి, తర్వాత విశ్రాంతి తీసుకుందాం.',
      'शरीर की हर बगल को धीरे-धीरे लंबा करो, फिर आराम करो।',
    ]),
    S(I, ['cobra', 'bridge', 'forwardbend', 'child'], ['Back Bends with Care', 'జాగ్రత్తగా వెనక్కి వంగడం', 'सावधानी से पीछे झुकना'], [
      'Small, safe back bends: lift only a little, come down slowly, then fold forward to rest your back.',
      'చిన్న, సురక్షితమైన వెనక్కి వంగడాలు: కొంచెమే ఎత్తి, నెమ్మదిగా కిందికి వచ్చి, వెన్నుకు విశ్రాంతిగా ముందుకు వంగండి.',
      'छोटे, सुरक्षित पीछे झुकने वाले आसन: थोड़ा ही उठो, धीरे नीचे आओ, फिर पीठ को आराम देने आगे झुको।',
    ]),
    S(A, ['lunge', 'triangle', 'forwardbend', 'corpse'], ['Full Stretch Flow', 'పూర్తి సాగదీత ప్రవాహం', 'पूरा खिंचाव प्रवाह'], [
      'Legs, sides and back in one calm flow, each stretch stopped where it feels easy.',
      'కాళ్లు, పక్కలు, వెన్ను ఒకే ప్రశాంత ప్రవాహంలో; ప్రతి సాగదీతను సులువుగా అనిపించిన చోట ఆపుదాం.',
      'पैर, बगलें और पीठ एक शांत प्रवाह में; हर खिंचाव वहीं रोको जहाँ आसान लगे।',
    ]),
    S(A, ['butterfly', 'lunge', 'forwardbend', 'beebreath'], ['Soft and Easy', 'మెత్తగా, సులువుగా', 'नरम और आसान'], [
      'Easy stretches for hips and legs with no rush, and a humming breath to finish.',
      'తొందర లేకుండా తుంటి, కాళ్లకు సులువైన సాగదీతలు, చివర్లో ఝుంకార శ్వాస.',
      'बिना जल्दी के कूल्हों और पैरों के आसान खिंचाव, और आख़िर में गुनगुनाती साँस।',
    ]),
  ],
  8: [
    S(B, ['chair', 'warrior2', 'bellybreath'], ['Strong Start', 'బలమైన మొదలు', 'मज़बूत शुरुआत'], [
      'Two strong standing poses held steadily, then slow belly breathing.',
      'రెండు బలమైన నిలుచునే ఆసనాలను స్థిరంగా ఉంచి, తర్వాత నెమ్మదిగా పొట్ట శ్వాస.',
      'दो मज़बूत खड़े आसन स्थिरता से, फिर धीमी पेट की साँस।',
    ]),
    S(B, ['lunge', 'chair', 'child'], ['Leg Power', 'కాళ్ల బలం', 'पैरों की ताक़त'], [
      'Build leg strength with a low lunge and a chair, then rest.',
      'లో లంజ్, కుర్చీ ఆసనాలతో కాళ్ల బలం పెంచి, తర్వాత విశ్రాంతి తీసుకుందాం.',
      'लो लंज और कुर्सी आसन से पैरों की ताक़त बढ़ाओ, फिर आराम करो।',
    ]),
    S(I, ['plank', 'boat', 'lunge', 'child'], ['Core Builder', 'మధ్య శరీర బలం', 'पेट की ताक़त'], [
      'Plank, boat and lunge for a strong middle, with a rest at the end.',
      'బలమైన మధ్య శరీరం కోసం ప్లాంక్, బోట్, లంజ్; చివర్లో విశ్రాంతి.',
      'मज़बूत पेट के लिए प्लैंक, नाव और लंज, आख़िर में आराम।',
    ]),
    S(I, ['warrior2', 'chair', 'plank', 'child'], ['Hold Strong', 'బలంగా నిలుపు', 'मज़बूती से रुको'], [
      'Hold each pose for the full count with steady breathing, then rest.',
      'ప్రతి ఆసనాన్ని పూర్తి లెక్క వరకు స్థిరమైన శ్వాసతో ఉంచి, విశ్రాంతి తీసుకుందాం.',
      'हर आसन को पूरी गिनती तक स्थिर साँस के साथ रोको, फिर आराम करो।',
    ]),
    S(A, ['sunsal', 'warrior2', 'corpse'], ['Stamina Salute', 'ఓర్పు నమస్కారం', 'सहनशक्ति नमस्कार'], [
      'A sun salutation and a warrior pose for steady stamina, then a long rest.',
      'స్థిరమైన ఓర్పు కోసం సూర్య నమస్కారం, వారియర్ ఆసనం; తర్వాత దీర్ఘ విశ్రాంతి.',
      'स्थिर सहनशक्ति के लिए सूर्य नमस्कार और योद्धा आसन, फिर लंबा आराम।',
    ]),
    S(A, ['boat', 'bridge', 'corpse'], ['Power and Rest', 'బలం, విశ్రాంతి', 'ताक़त और आराम'], [
      'Strong front, strong back, then the rest your muscles have earned.',
      'బలమైన ముందు భాగం, బలమైన వెన్ను, తర్వాత కండరాలకు తగిన విశ్రాంతి.',
      'मज़बूत आगे का हिस्सा, मज़बूत पीठ, फिर मांसपेशियों का हक़ वाला आराम।',
    ]),
  ],
  9: [
    S(B, ['armcircles', 'sidebend', 'balloon'], ['Breathe and Reach', 'శ్వాసతో చాచు', 'साँस लो और फैलाओ'], [
      'Reach up as you breathe in and lower as you breathe out.',
      'శ్వాస లోపలికి తీసుకుంటూ పైకి చాచి, శ్వాస వదులుతూ కిందికి దించుదాం.',
      'साँस अंदर लेते हुए ऊपर फैलाओ और छोड़ते हुए नीचे लाओ।',
    ]),
    S(B, ['catcow', 'cobra', 'bellybreath'], ['Breath Wave', 'శ్వాస అల', 'साँस की लहर'], [
      'Let your back move like a wave, one movement for each breath.',
      'ప్రతి శ్వాసకు ఒక కదలికగా వెన్నును అలలా కదిలిద్దాం.',
      'हर साँस पर एक हरकत, पीठ को लहर की तरह चलाओ।',
    ]),
    S(I, ['lunge', 'warrior2', 'beebreath'], ['Moving Breath', 'కదిలే శ్వాస', 'चलती साँस'], [
      'Step into each pose on a breath out, and rise on a breath in.',
      'శ్వాస వదులుతూ ఆసనంలోకి అడుగు వేసి, శ్వాస తీసుకుంటూ పైకి లేద్దాం.',
      'साँस छोड़ते हुए आसन में क़दम रखो और साँस लेते हुए ऊपर उठो।',
    ]),
    S(I, ['mountain', 'forwardbend', 'chair', 'child'], ['Rise and Fold', 'లేచి, వంగు', 'उठो और झुको'], [
      'Rise with a breath in, fold or sit back with a breath out.',
      'శ్వాస తీసుకుంటూ లేచి, శ్వాస వదులుతూ వంగండి లేదా వెనక్కి కూర్చోండి.',
      'साँस लेते हुए उठो, साँस छोड़ते हुए झुको या पीछे बैठो।',
    ]),
    S(A, ['sunsal', 'triangle', 'corpse'], ['Breath-Linked Salute', 'శ్వాసతో నమస్కారం', 'साँस से जुड़ा नमस्कार'], [
      'A sun salutation where every movement has its own breath, then a triangle and rest.',
      'ప్రతి కదలికకు ఒక శ్వాస ఉండే సూర్య నమస్కారం, తర్వాత త్రికోణం, విశ్రాంతి.',
      'सूर्य नमस्कार जिसमें हर हरकत की अपनी साँस हो, फिर त्रिकोण और आराम।',
    ]),
    S(A, ['star', 'warrior2', 'tree', 'corpse'], ['Slow-Motion Flow', 'నెమ్మది కదలికల ప్రవాహం', 'धीमी गति का प्रवाह'], [
      'Move between poses as slowly as your breath, then rest completely.',
      'శ్వాసంత నెమ్మదిగా ఆసనాల మధ్య కదిలి, తర్వాత పూర్తిగా విశ్రాంతి తీసుకుందాం.',
      'साँस जितनी धीमी गति से आसनों के बीच चलो, फिर पूरा आराम करो।',
    ]),
  ],
  10: [
    S(B, ['armcircles', 'sidebend', 'catcow', 'balloon'], ['My Morning Routine', 'నా ఉదయపు దినచర్య', 'मेरी सुबह की दिनचर्या'], [
      'A routine you can do at home every morning in a few minutes.',
      'ప్రతి ఉదయం ఇంట్లో కొన్ని నిమిషాల్లో చేయగల దినచర్య.',
      'एक दिनचर्या जो तुम हर सुबह घर पर कुछ मिनटों में कर सकते हो।',
    ]),
    S(B, ['sidebend', 'forwardbend', 'bellybreath'], ['Study Break Routine', 'చదువు విరామ దినచర్య', 'पढ़ाई के ब्रेक की दिनचर्या'], [
      'A short routine for a break between study hours.',
      'చదువు గంటల మధ్య విరామానికి చిన్న దినచర్య.',
      'पढ़ाई के घंटों के बीच ब्रेक के लिए छोटी दिनचर्या।',
    ]),
    S(I, ['lunge', 'cobra', 'child'], ['After-School Reset', 'బడి తర్వాత రీసెట్', 'स्कूल के बाद रीसेट'], [
      'Undo a day of sitting: stretch your legs and back, then rest.',
      'రోజంతా కూర్చున్న ప్రభావం తగ్గించుకుందాం: కాళ్లు, వెన్ను సాగదీసి, విశ్రాంతి తీసుకుందాం.',
      'दिन भर बैठने का असर मिटाओ: पैर और पीठ खींचो, फिर आराम करो।',
    ]),
    S(I, ['chair', 'plank', 'boat', 'child'], ['My Strength Routine', 'నా బల దినచర్య', 'मेरी ताक़त की दिनचर्या'], [
      'Plan your own strength routine from three poses you know well.',
      'బాగా తెలిసిన మూడు ఆసనాలతో మీ సొంత బల దినచర్యను ప్లాన్ చేసుకుందాం.',
      'अच्छे से जाने हुए तीन आसनों से अपनी ताक़त की दिनचर्या बनाओ।',
    ]),
    S(A, ['sunsal', 'warrior2', 'tree', 'corpse'], ['Lead a Class Warm-Up', 'తరగతి వార్మ్-అప్ నడిపిద్దాం', 'कक्षा का वार्म-अप कराओ'], [
      'Practise leading this routine for your class, saying each step clearly.',
      'ప్రతి అడుగును స్పష్టంగా చెబుతూ ఈ దినచర్యను తరగతికి నడిపించడం సాధన చేద్దాం.',
      'हर क़दम साफ़ बोलते हुए इस दिनचर्या को कक्षा के लिए कराने का अभ्यास करो।',
    ]),
    S(A, ['butterfly', 'catcow', 'forwardbend', 'beebreath'], ['Bedtime Routine', 'నిద్రకు ముందు దినచర్య', 'सोने से पहले की दिनचर्या'], [
      'A quiet routine to help your body and mind get ready for sleep.',
      'శరీరం, మనసు నిద్రకు సిద్ధమయ్యేలా సహాయపడే ప్రశాంత దినచర్య.',
      'एक शांत दिनचर्या जो शरीर और मन को नींद के लिए तैयार करे।',
    ]),
  ],
};

const KARATE: Record<number, ClassLesson[]> = {
  1: [
    S(B, ['ready', 'stance', 'punch', 'focusbreath'], ['Listen for the Signal', 'సైగ కోసం విను', 'इशारे को सुनो'], [
      'Wait in ready position, move only when your teacher says "Go", and stop on "Stop".',
      'రెడీ స్థితిలో వేచి ఉండి, ఉపాధ్యాయులు "మొదలు" అన్నప్పుడే కదిలి, "ఆపు" అన్నప్పుడు ఆగుదాం.',
      'तैयार मुद्रा में इंतज़ार करो, शिक्षक के "शुरू" कहने पर ही चलो और "रुको" पर रुक जाओ।',
    ]),
    S(B, ['ready', 'horsestance', 'crane', 'focusbreath'], ['Freeze Like a Statue', 'విగ్రహంలా ఆగు', 'मूर्ति की तरह रुको'], [
      'Hold a wide stance and a one-leg balance as still as a statue.',
      'విశాలమైన నిలకడ, ఒంటి కాలి సమతుల్యాన్ని విగ్రహంలా కదలకుండా ఉంచుదాం.',
      'चौड़ा स्टांस और एक पैर का संतुलन मूर्ति की तरह स्थिर रखो।',
    ]),
    S(I, ['ready', 'upperblock', 'lowerblock', 'focusbreath'], ['Teacher Says Blocks', 'ఉపాధ్యాయులు చెప్పే బ్లాక్‌లు', 'शिक्षक कहें ब्लॉक'], [
      'Listen carefully: do the block your teacher names, slowly and in the air.',
      'జాగ్రత్తగా విని, ఉపాధ్యాయులు చెప్పిన బ్లాక్‌ను గాలిలో నెమ్మదిగా చేద్దాం.',
      'ध्यान से सुनो: शिक्षक जो ब्लॉक कहें, वही हवा में धीरे से करो।',
    ]),
    S(I, ['ready', 'footwork', 'punch', 'stopwalk'], ['Bow, Step, Punch', 'నమస్కారం, అడుగు, పంచ్', 'झुको, क़दम, पंच'], [
      'Bow, step forward, punch the air, and finish by stepping back calmly.',
      'నమస్కరించి, ముందుకు అడుగు వేసి, గాలిలో పంచ్ చేసి, ప్రశాంతంగా వెనక్కి అడుగు వేద్దాం.',
      'झुककर अभिवादन करो, आगे क़दम रखो, हवा में पंच करो और शांति से पीछे हटो।',
    ]),
    S(A, ['ready', 'middleblock', 'reversepunch', 'focusbreath'], ['Respect Routine Show', 'గౌరవ దినచర్య ప్రదర్శన', 'सम्मान दिनचर्या का शो'], [
      'Show your class a short routine with a bow at the start and the end.',
      'మొదట్లో, చివర్లో నమస్కారంతో చిన్న దినచర్యను తరగతికి చూపిద్దాం.',
      'शुरू और आख़िर में अभिवादन के साथ कक्षा को छोटी दिनचर्या दिखाओ।',
    ]),
    S(A, ['ready', 'frontstance', 'doublepunch', 'stopwalk'], ['Quiet Strength', 'నిశ్శబ్ద బలం', 'शांत ताक़त'], [
      'Strong, quiet moves in the air, then the most important skill: walking away.',
      'గాలిలో బలమైన, నిశ్శబ్ద కదలికలు, తర్వాత అతి ముఖ్యమైన నైపుణ్యం: దూరంగా వెళ్లడం.',
      'हवा में मज़बूत, शांत चालें, फिर सबसे ज़रूरी हुनर: दूर चले जाना।',
    ]),
  ],
  2: [
    S(B, ['ready', 'footwork', 'stance', 'focusbreath'], ['My Bubble', 'నా బుడగ', 'मेरा बुलबुला'], [
      'Imagine a bubble around you: move inside it without touching anyone else\'s.',
      'మీ చుట్టూ ఒక బుడగ ఉందని ఊహించండి: ఇతరుల బుడగను తాకకుండా దాని లోపలే కదలండి.',
      'सोचो तुम्हारे चारों ओर एक बुलबुला है: किसी और के बुलबुले को छुए बिना उसके अंदर चलो।',
    ]),
    S(B, ['ready', 'upperblock', 'middleblock', 'stopwalk'], ['Space Check Blocks', 'స్థల పరిశీలన బ్లాక్‌లు', 'जगह जाँच ब्लॉक'], [
      'Check your space first, then block slowly in the air.',
      'ముందు మీ స్థలాన్ని చూసుకుని, తర్వాత గాలిలో నెమ్మదిగా బ్లాక్ చేయండి.',
      'पहले अपनी जगह देखो, फिर हवा में धीरे से ब्लॉक करो।',
    ]),
    S(I, ['ready', 'footwork', 'frontstance', 'focusbreath'], ['Safe Steps', 'సురక్షిత అడుగులు', 'सुरक्षित क़दम'], [
      'Step forward and back without leaving your safe space.',
      'మీ సురక్షిత స్థలం దాటకుండా ముందుకు, వెనక్కి అడుగులు వేయండి.',
      'अपनी सुरक्षित जगह छोड़े बिना आगे और पीछे क़दम रखो।',
    ]),
    S(I, ['ready', 'crane', 'frontkick', 'focusbreath'], ['Kick in My Space', 'నా స్థలంలో కిక్', 'अपनी जगह में किक'], [
      'Balance, then a low kick into the empty air in front of you.',
      'సమతుల్యం చేసి, మీ ముందున్న ఖాళీ గాలిలోకి తక్కువ ఎత్తు కిక్ చేయండి.',
      'संतुलन बनाओ, फिर सामने की ख़ाली हवा में नीची किक करो।',
    ]),
    S(A, ['ready', 'stance', 'steppunch', 'stopwalk'], ['Bubble Routine', 'బుడగ దినచర్య', 'बुलबुला दिनचर्या'], [
      'A routine that moves forward and back, always inside your own space.',
      'ఎల్లప్పుడూ మీ స్థలం లోపలే ముందుకు, వెనక్కి సాగే దినచర్య.',
      'एक दिनचर्या जो आगे-पीछे चलती है, हमेशा अपनी जगह के अंदर।',
    ]),
    S(A, ['ready', 'horsestance', 'doublepunch', 'focusbreath'], ['Calm Space', 'ప్రశాంత స్థలం', 'शांत जगह'], [
      'Strong punches in the air from a wide stance, then calm breathing.',
      'విశాలమైన నిలకడ నుంచి గాలిలో బలమైన పంచ్‌లు, తర్వాత ప్రశాంత శ్వాస.',
      'चौड़े स्टांस से हवा में मज़बूत पंच, फिर शांत साँस।',
    ]),
  ],
  3: [
    S(B, ['ready', 'stance', 'frontstance', 'horsestance'], ['Stance Ladder', 'నిలకడల నిచ్చెన', 'स्टांस की सीढ़ी'], [
      'Climb a ladder of stances: each one a little wider and stronger.',
      'నిలకడల నిచ్చెన ఎక్కుదాం: ఒక్కోటి కొంచెం విశాలంగా, బలంగా.',
      'स्टांस की सीढ़ी चढ़ो: हर एक थोड़ा चौड़ा और मज़बूत।',
    ]),
    S(B, ['ready', 'crane', 'stance', 'focusbreath'], ['Crane on the Riverbank', 'నది ఒడ్డున కొంగ', 'नदी किनारे सारस'], [
      'Balance like a crane by the river, then land softly in your stance.',
      'నది ఒడ్డున కొంగలా సమతుల్యం చేసి, మెల్లగా నిలకడలోకి దిగుదాం.',
      'नदी किनारे सारस की तरह संतुलन बनाओ, फिर धीरे से स्टांस में आओ।',
    ]),
    S(I, ['ready', 'horsestance', 'punch', 'focusbreath'], ['Strong Stance Punches', 'బలమైన నిలకడ పంచ్‌లు', 'मज़बूत स्टांस पंच'], [
      'Keep your feet still in horse stance while your arms punch the air.',
      'చేతులు గాలిలో పంచ్ చేస్తుండగా హార్స్ స్టాన్స్‌లో పాదాలను కదలకుండా ఉంచండి.',
      'हाथ हवा में पंच करें, पर हॉर्स स्टांस में पैर स्थिर रखो।',
    ]),
    S(I, ['ready', 'footwork', 'crane', 'stopwalk'], ['Step and Balance', 'అడుగు, సమతుల్యం', 'क़दम और संतुलन'], [
      'Step, stop, balance on one leg, and step back.',
      'అడుగు వేసి, ఆగి, ఒంటి కాలిపై సమతుల్యం చేసి, వెనక్కి అడుగు వేయండి.',
      'क़दम रखो, रुको, एक पैर पर संतुलन बनाओ और पीछे हटो।',
    ]),
    S(A, ['ready', 'frontstance', 'reversepunch', 'focusbreath'], ['Stance Routine Show', 'నిలకడ దినచర్య ప్రదర్శన', 'स्टांस दिनचर्या का शो'], [
      'Show a strong front stance with a reverse punch, feet steady the whole time.',
      'పాదాలు మొత్తం సమయం స్థిరంగా ఉండేలా, రివర్స్ పంచ్‌తో బలమైన ఫ్రంట్ స్టాన్స్ చూపిద్దాం.',
      'पूरे समय पैर स्थिर रखते हुए रिवर्स पंच के साथ मज़बूत फ़्रंट स्टांस दिखाओ।',
    ]),
    S(A, ['ready', 'horsestance', 'lowerblock', 'combos'], ['Rooted Like a Tree', 'చెట్టులా పాతుకుపోయి', 'पेड़ की तरह जमे हुए'], [
      'Stay rooted in a wide stance while you block and combine moves in the air.',
      'గాలిలో బ్లాక్ చేస్తూ, కదలికలు కలుపుతూ విశాలమైన నిలకడలో పాతుకుపోయి ఉండండి.',
      'हवा में ब्लॉक और चालें जोड़ते हुए चौड़े स्टांस में जमे रहो।',
    ]),
  ],
  4: [
    S(B, ['ready', 'horsestance', 'punch', 'stopwalk'], ['Slow-Motion Punches', 'నెమ్మది పంచ్‌లు', 'धीमी गति के पंच'], [
      'Punch the air in slow motion from a steady stance and check that your fist and arm are straight.',
      'గాలిలో నెమ్మదిగా పంచ్ చేసి, పిడికిలి, చేయి నిటారుగా ఉన్నాయో చూసుకోండి.',
      'हवा में धीमी गति से पंच करो और देखो कि मुट्ठी और हाथ सीधे हैं।',
    ]),
    S(B, ['ready', 'upperblock', 'middleblock', 'lowerblock'], ['Three Blocks', 'మూడు బ్లాక్‌లు', 'तीन ब्लॉक'], [
      'Upper, middle and lower blocks, each one slow, clean and finished.',
      'పై, మధ్య, కింది బ్లాక్‌లు; ఒక్కొక్కటి నెమ్మదిగా, చక్కగా, పూర్తిగా.',
      'ऊपरी, बीच और निचला ब्लॉक; हर एक धीमा, साफ़ और पूरा।',
    ]),
    S(I, ['ready', 'backstance', 'reversepunch', 'focusbreath'], ['Mirror Practice', 'అద్దం సాధన', 'आईने के सामने अभ्यास'], [
      'Practise as if in front of a mirror: is every part of the move correct?',
      'అద్దం ముందు ఉన్నట్టు సాధన చేయండి: కదలికలోని ప్రతి భాగం సరిగ్గా ఉందా?',
      'ऐसे अभ्यास करो जैसे आईने के सामने हो: क्या चाल का हर हिस्सा सही है?',
    ]),
    S(I, ['ready', 'horseblock', 'doublepunch', 'stopwalk'], ['Clean Horse Stance', 'చక్కని హార్స్ స్టాన్స్', 'साफ़ हॉर्स स्टांस'], [
      'Block and punch from horse stance with a straight back and steady knees.',
      'నిటారు వెన్ను, స్థిరమైన మోకాళ్లతో హార్స్ స్టాన్స్ నుంచి బ్లాక్, పంచ్ చేయండి.',
      'सीधी पीठ और स्थिर घुटनों के साथ हॉर्स स्टांस से ब्लॉक और पंच करो।',
    ]),
    S(A, ['ready', 'backstance', 'steppunch', 'focusbreath'], ['Clean Basics Routine', 'చక్కని ప్రాథమికాల దినచర్య', 'साफ़ बुनियादी दिनचर्या'], [
      'A routine where every move is finished before the next one starts.',
      'తదుపరి కదలిక మొదలయ్యే ముందే ప్రతి కదలిక పూర్తయ్యే దినచర్య.',
      'एक दिनचर्या जिसमें अगली चाल से पहले हर चाल पूरी होती है।',
    ]),
    S(A, ['ready', 'openhandblock', 'combos', 'focusbreath'], ['Open-Hand Control', 'తెరిచిన చేతి నియంత్రణ', 'खुले हाथ का नियंत्रण'], [
      'An open-hand block and a short combination, slow and exact.',
      'తెరిచిన చేతి బ్లాక్, చిన్న కలయిక; నెమ్మదిగా, ఖచ్చితంగా.',
      'खुले हाथ का ब्लॉक और छोटा संयोजन, धीमा और सटीक।',
    ]),
  ],
  5: [
    S(B, ['ready', 'footwork', 'punch', 'focusbreath'], ['Step and Punch', 'అడుగు, పంచ్', 'क़दम और पंच'], [
      'Step forward and punch the air at the same moment.',
      'ముందుకు అడుగు వేస్తూనే అదే క్షణంలో గాలిలో పంచ్ చేయండి.',
      'आगे क़दम रखते हुए उसी पल हवा में पंच करो।',
    ]),
    S(B, ['ready', 'stance', 'frontkick', 'stopwalk'], ['Kick and Guard', 'కిక్, రక్షణ', 'किक और गार्ड'], [
      'Kick low into the air while your hands stay up in guard.',
      'చేతులు రక్షణ స్థితిలో పైనే ఉండగా గాలిలో తక్కువ ఎత్తు కిక్ చేయండి.',
      'हाथ गार्ड में ऊपर रखते हुए हवा में नीची किक करो।',
    ]),
    S(I, ['ready', 'footwork', 'middleblock', 'focusbreath'], ['Moving Blocks', 'కదిలే బ్లాక్‌లు', 'चलते ब्लॉक'], [
      'Block in the air as you step, so your arms and feet arrive together.',
      'అడుగు వేస్తూ గాలిలో బ్లాక్ చేయండి; చేతులు, పాదాలు కలిసి చేరాలి.',
      'क़दम रखते हुए हवा में ब्लॉक करो, ताकि हाथ और पैर साथ पहुँचें।',
    ]),
    S(I, ['ready', 'steppunch', 'frontstance', 'focusbreath'], ['Step-Punch Rhythm', 'అడుగు-పంచ్ లయ', 'क़दम-पंच की लय'], [
      'Find a steady rhythm: step and punch, step and punch.',
      'స్థిరమైన లయను కనుగొందాం: అడుగు, పంచ్; అడుగు, పంచ్.',
      'एक स्थिर लय पकड़ो: क़दम और पंच, क़दम और पंच।',
    ]),
    S(A, ['ready', 'backstance', 'reversepunch', 'footwork'], ['Coordination Routine Show', 'సమన్వయ దినచర్య ప్రదర్శన', 'तालमेल दिनचर्या का शो'], [
      'Show a routine that moves your hands and feet together from start to finish.',
      'మొదటి నుంచి చివరి వరకు చేతులు, పాదాలు కలిసి కదిలే దినచర్యను చూపిద్దాం.',
      'शुरू से आख़िर तक हाथ और पैर साथ चलाने वाली दिनचर्या दिखाओ।',
    ]),
    S(A, ['ready', 'horseblock', 'doublepunch', 'combos'], ['Horse Stance Combination', 'హార్స్ స్టాన్స్ కలయిక', 'हॉर्स स्टांस संयोजन'], [
      'Block, double punch and combine, all from one steady stance.',
      'ఒకే స్థిరమైన నిలకడ నుంచి బ్లాక్, డబుల్ పంచ్, కలయిక.',
      'एक ही स्थिर स्टांस से ब्लॉक, डबल पंच और संयोजन।',
    ]),
  ],
  6: [
    S(B, ['ready', 'stance', 'middleblock', 'focusbreath'], ['Eyes on One Point', 'ఒకే బిందువుపై చూపు', 'एक बिंदु पर नज़र'], [
      'Keep your eyes on one point in front of you through every move.',
      'ప్రతి కదలికలో మీ ముందున్న ఒకే బిందువుపై చూపు ఉంచండి.',
      'हर चाल में सामने के एक बिंदु पर नज़र रखो।',
    ]),
    S(B, ['ready', 'crane', 'frontkick', 'stopwalk'], ['Focus Kicks', 'ఏకాగ్రత కిక్‌లు', 'ध्यान वाली किक'], [
      'Balance, focus, then one careful kick into the air.',
      'సమతుల్యం, ఏకాగ్రత, తర్వాత గాలిలో ఒక జాగ్రత్త కిక్.',
      'संतुलन, ध्यान, फिर हवा में एक सावधान किक।',
    ]),
    S(I, ['ready', 'upperblock', 'reversepunch', 'focusbreath'], ['One Move at a Time', 'ఒక్కసారి ఒక్క కదలిక', 'एक बार में एक चाल'], [
      'Finish one move completely before your mind goes to the next.',
      'మనసు తదుపరి కదలికకు వెళ్లే ముందు ఒక కదలికను పూర్తిగా ముగించండి.',
      'मन के अगली चाल पर जाने से पहले एक चाल पूरी करो।',
    ]),
    S(I, ['ready', 'horsestance', 'doublepunch', 'stopwalk'], ['Strong Breath Punches', 'బలమైన శ్వాస పంచ్‌లు', 'मज़बूत साँस वाले पंच'], [
      'Breathe out sharply with each punch in the air, then step back calmly.',
      'గాలిలో ప్రతి పంచ్‌తో గట్టిగా శ్వాస వదిలి, తర్వాత ప్రశాంతంగా వెనక్కి అడుగు వేయండి.',
      'हवा में हर पंच के साथ ज़ोर से साँस छोड़ो, फिर शांति से पीछे हटो।',
    ]),
    S(A, ['ready', 'steppunch', 'backstance', 'combos'], ['Focus Routine Show', 'ఏకాగ్రత దినచర్య ప్రదర్శన', 'ध्यान दिनचर्या का शो'], [
      'A routine done with full focus, from the first bow to the last.',
      'మొదటి నమస్కారం నుంచి చివరి వరకు పూర్తి ఏకాగ్రతతో చేసే దినచర్య.',
      'पहले अभिवादन से आख़िरी तक पूरे ध्यान से की गई दिनचर्या।',
    ]),
    S(A, ['ready', 'openhandblock', 'frontstance', 'focusbreath'], ['Calm Focus Finish', 'ప్రశాంత ఏకాగ్రత ముగింపు', 'शांत ध्यान का समापन'], [
      'Finish your practice with careful moves and slow, focused breathing.',
      'జాగ్రత్తైన కదలికలు, నెమ్మదైన ఏకాగ్ర శ్వాసతో సాధన ముగిద్దాం.',
      'सावधान चालों और धीमी, ध्यान भरी साँस से अभ्यास पूरा करो।',
    ]),
  ],
  7: [
    S(B, ['ready', 'punch', 'stance', 'stopwalk'], ['Stop on the Count', 'లెక్కకు ఆగు', 'गिनती पर रुको'], [
      'Move on the count and stop exactly when the count stops.',
      'లెక్కతో కదిలి, లెక్క ఆగగానే ఖచ్చితంగా ఆగండి.',
      'गिनती पर चलो और गिनती रुकते ही ठीक से रुक जाओ।',
    ]),
    S(B, ['ready', 'footwork', 'stopwalk', 'focusbreath'], ['Walk Away Practice', 'దూరంగా వెళ్లే సాధన', 'दूर जाने का अभ्यास'], [
      'Practise the strongest karate skill: stepping back, walking away and telling a trusted adult.',
      'అత్యంత బలమైన కరాటే నైపుణ్యం సాధన చేద్దాం: వెనక్కి తగ్గడం, దూరంగా వెళ్లడం, నమ్మకమైన పెద్దవారికి చెప్పడం.',
      'कराटे का सबसे मज़बूत हुनर सीखो: पीछे हटना, दूर जाना और किसी भरोसेमंद बड़े को बताना।',
    ]),
    S(I, ['ready', 'horseblock', 'lowerblock', 'focusbreath'], ['Controlled Blocks', 'నియంత్రిత బ్లాక్‌లు', 'नियंत्रित ब्लॉक'], [
      'Every block stops exactly where it should, with no wild swings.',
      'ప్రతి బ్లాక్ ఎక్కడ ఆగాలో అక్కడే ఆగుతుంది; అదుపు తప్పిన ఊపులు లేవు.',
      'हर ब्लॉक ठीक वहीं रुकता है जहाँ रुकना चाहिए, कोई बेक़ाबू झूल नहीं।',
    ]),
    S(I, ['ready', 'frontkick', 'horsestance', 'focusbreath'], ['Freeze and Breathe', 'ఆగి, శ్వాస తీసుకో', 'रुको और साँस लो'], [
      'Kick into the air, freeze in a strong horse stance, and breathe until you are calm.',
      'గాలిలో కిక్ చేసి, బలమైన గుర్రపు నిలకడలో ఆగి, ప్రశాంతమయ్యే వరకు శ్వాస తీసుకోండి.',
      'हवा में किक करो, मज़बूत घोड़ा मुद्रा में रुक जाओ और शांत होने तक साँस लो।',
    ]),
    S(A, ['ready', 'reversepunch', 'backstance', 'stopwalk'], ['Self-Control Routine', 'స్వీయ నియంత్రణ దినచర్య', 'आत्म-नियंत्रण दिनचर्या'], [
      'A routine with a pause after every move, and walking away to finish.',
      'ప్రతి కదలిక తర్వాత విరామం, చివర్లో దూరంగా వెళ్లడంతో దినచర్య.',
      'हर चाल के बाद ठहराव और आख़िर में दूर जाने वाली दिनचर्या।',
    ]),
    S(A, ['ready', 'combos', 'openhandblock', 'stopwalk'], ['Calm and Ready', 'ప్రశాంతంగా, సిద్ధంగా', 'शांत और तैयार'], [
      'Stay calm inside while your moves stay sharp and controlled.',
      'కదలికలు పదునుగా, నియంత్రణలో ఉండగా లోపల ప్రశాంతంగా ఉండండి.',
      'चालें तेज़ और नियंत्रित रहें, पर मन शांत रहे।',
    ]),
  ],
  8: [
    S(B, ['ready', 'frontstance', 'punch', 'stopwalk'], ['Speed Ladder Punches', 'వేగ నిచ్చెన పంచ్‌లు', 'गति की सीढ़ी वाले पंच'], [
      'Punch the air slowly, then a little faster, keeping every punch controlled.',
      'గాలిలో ముందు నెమ్మదిగా, తర్వాత కొంచెం వేగంగా పంచ్ చేయండి; ప్రతి పంచ్ నియంత్రణలో ఉండాలి.',
      'हवा में पहले धीरे, फिर थोड़ा तेज़ पंच करो, हर पंच नियंत्रित रहे।',
    ]),
    S(B, ['ready', 'footwork', 'frontstance', 'stopwalk'], ['Quick Feet', 'చురుకైన పాదాలు', 'फुर्तीले पैर'], [
      'Light, quick steps that always land in a balanced stance.',
      'ఎల్లప్పుడూ సమతుల్యమైన నిలకడలో దిగే తేలికైన, చురుకైన అడుగులు.',
      'हल्के, फुर्तीले क़दम जो हमेशा संतुलित स्टांस में आएँ।',
    ]),
    S(I, ['ready', 'crane', 'sidekick', 'focusbreath'], ['Side Kick Control', 'సైడ్ కిక్ నియంత్రణ', 'साइड किक नियंत्रण'], [
      'A low side kick into the air, chambered and returned under control.',
      'గాలిలో తక్కువ ఎత్తు సైడ్ కిక్; నియంత్రణతో మడిచి, తిరిగి తీసుకురండి.',
      'हवा में नीची साइड किक, नियंत्रण से मोड़ो और वापस लाओ।',
    ]),
    S(I, ['ready', 'footwork', 'doublepunch', 'focusbreath'], ['Double Punch Speed', 'డబుల్ పంచ్ వేగం', 'डबल पंच की गति'], [
      'Two quick punches in the air, then a full stop and a calm breath.',
      'గాలిలో రెండు వేగమైన పంచ్‌లు, తర్వాత పూర్తి ఆగడం, ప్రశాంత శ్వాస.',
      'हवा में दो तेज़ पंच, फिर पूरा ठहराव और शांत साँस।',
    ]),
    S(A, ['ready', 'steppunch', 'openhandblock', 'combos'], ['Controlled Speed Show', 'నియంత్రిత వేగ ప్రదర్శన', 'नियंत्रित गति का शो'], [
      'Show a routine at a good speed, with every move still stopping exactly.',
      'ప్రతి కదలిక ఖచ్చితంగా ఆగుతూనే మంచి వేగంతో దినచర్యను చూపిద్దాం.',
      'अच्छी गति से दिनचर्या दिखाओ, पर हर चाल ठीक से रुके।',
    ]),
    S(A, ['ready', 'reversepunch', 'steppunch', 'focusbreath'], ['Fast and Calm', 'వేగంగా, ప్రశాంతంగా', 'तेज़ और शांत'], [
      'Quick hands, calm breathing: speed never means losing control.',
      'వేగమైన చేతులు, ప్రశాంత శ్వాస: వేగం అంటే నియంత్రణ కోల్పోవడం కాదు.',
      'तेज़ हाथ, शांत साँस: गति का मतलब नियंत्रण खोना नहीं।',
    ]),
  ],
  9: [
    S(B, ['ready', 'frontstance', 'punch', 'focusbreath'], ['Target in the Air', 'గాలిలో లక్ష్యం', 'हवा में निशाना'], [
      'Pick an empty spot in the air at chest height and finish every punch exactly there.',
      'ఛాతీ ఎత్తులో గాలిలో ఒక ఖాళీ చోటును ఎంచుకుని, ప్రతి పంచ్‌ను ఖచ్చితంగా అక్కడే ముగించండి.',
      'छाती की ऊँचाई पर हवा में एक ख़ाली जगह चुनो और हर पंच ठीक वहीं ख़त्म करो।',
    ]),
    S(B, ['ready', 'upperblock', 'lowerblock', 'stopwalk'], ['Blocks on the Beat', 'లయకు బ్లాక్‌లు', 'ताल पर ब्लॉक'], [
      'Block exactly on each count, not before and not after.',
      'ప్రతి లెక్కకు సరిగ్గా బ్లాక్ చేయండి; ముందు కాదు, తర్వాత కాదు.',
      'हर गिनती पर ठीक समय पर ब्लॉक करो, न पहले न बाद में।',
    ]),
    S(I, ['ready', 'crane', 'frontkick', 'sidekick'], ['Timing the Kicks', 'కిక్‌ల సమయం', 'किक का समय'], [
      'Two kicks into the air, each finished at the right moment and returned.',
      'గాలిలో రెండు కిక్‌లు; ఒక్కొక్కటి సరైన క్షణంలో ముగించి, తిరిగి తీసుకురండి.',
      'हवा में दो किक, हर एक सही पल पर पूरी करो और वापस लाओ।',
    ]),
    S(I, ['ready', 'horseblock', 'reversepunch', 'focusbreath'], ['Precise Horse Stance', 'ఖచ్చితమైన హార్స్ స్టాన్స్', 'सटीक हॉर्स स्टांस'], [
      'Exact angles: knees over toes, block at the right height, punch to the centre.',
      'ఖచ్చితమైన కోణాలు: మోకాళ్లు కాలి వేళ్లపైన, సరైన ఎత్తులో బ్లాక్, మధ్యకు పంచ్.',
      'सटीक कोण: घुटने पंजों के ऊपर, सही ऊँचाई पर ब्लॉक, बीच में पंच।',
    ]),
    S(A, ['ready', 'backstance', 'openhandblock', 'steppunch'], ['Timing Routine Show', 'సమయ దినచర్య ప్రదర్శన', 'समय दिनचर्या का शो'], [
      'Show a routine where every move lands exactly on its count.',
      'ప్రతి కదలిక సరిగ్గా దాని లెక్కకు చేరే దినచర్యను చూపిద్దాం.',
      'ऐसी दिनचर्या दिखाओ जिसमें हर चाल ठीक अपनी गिनती पर आए।',
    ]),
    S(A, ['ready', 'combos', 'doublepunch', 'focusbreath'], ['Exact Finish', 'ఖచ్చితమైన ముగింపు', 'सटीक समापन'], [
      'A combination that ends in a perfectly still, balanced finish.',
      'పూర్తిగా స్థిరమైన, సమతుల్య ముగింపుతో ముగిసే కలయిక.',
      'एक संयोजन जो पूरी तरह स्थिर, संतुलित समापन पर ख़त्म हो।',
    ]),
  ],
  10: [
    S(B, ['ready', 'stance', 'footwork', 'stopwalk'], ['Lead the Bow and Warm-Up', 'నమస్కారం, వార్మ్-అప్ నడిపిద్దాం', 'अभिवादन और वार्म-अप कराओ'], [
      'Practise leading the opening bow and a short warm-up for a group.',
      'ఒక బృందానికి ప్రారంభ నమస్కారం, చిన్న వార్మ్-అప్ నడిపించడం సాధన చేద్దాం.',
      'समूह के लिए शुरुआती अभिवादन और छोटा वार्म-अप कराने का अभ्यास करो।',
    ]),
    S(B, ['ready', 'punch', 'middleblock', 'stopwalk'], ['Count for the Group', 'బృందానికి లెక్క చెప్పు', 'समूह के लिए गिनो'], [
      'Call a clear, steady count so everyone moves together and safely.',
      'అందరూ కలిసి, సురక్షితంగా కదిలేలా స్పష్టమైన, స్థిరమైన లెక్క చెప్పండి.',
      'साफ़ और स्थिर गिनती बोलो ताकि सब साथ और सुरक्षित चलें।',
    ]),
    S(I, ['ready', 'frontstance', 'reversepunch', 'stopwalk'], ['Teach the Front Stance', 'ఫ్రంట్ స్టాన్స్ నేర్పు', 'फ़्रंट स्टांस सिखाओ'], [
      'Show the front stance step by step and say what to check.',
      'ఫ్రంట్ స్టాన్స్‌ను అడుగు అడుగుగా చూపించి, ఏమి చూసుకోవాలో చెప్పండి.',
      'फ़्रंट स्टांस क़दम-दर-क़दम दिखाओ और बताओ क्या जाँचना है।',
    ]),
    S(I, ['ready', 'horseblock', 'sidekick', 'stopwalk'], ['Safety Captain', 'భద్రతా నాయకుడు', 'सुरक्षा कप्तान'], [
      'Lead a practice and check that everyone has space and moves under control.',
      'సాధనను నడిపిస్తూ అందరికీ స్థలం ఉందో, నియంత్రణతో కదులుతున్నారో చూడండి.',
      'अभ्यास कराओ और देखो कि सबके पास जगह है और सब नियंत्रण से चल रहे हैं।',
    ]),
    S(A, ['ready', 'sidekick', 'openhandblock', 'combos'], ['Lead the Routine Show', 'దినచర్య ప్రదర్శన నడిపిద్దాం', 'दिनचर्या शो कराओ'], [
      'Lead your group through a routine, counting and correcting kindly.',
      'లెక్క చెబుతూ, దయగా సరిదిద్దుతూ మీ బృందాన్ని దినచర్యలో నడిపించండి.',
      'गिनती बोलते और प्यार से सुधारते हुए अपने समूह को दिनचर्या कराओ।',
    ]),
    S(A, ['ready', 'doublepunch', 'frontstance', 'focusbreath'], ['Closing Ceremony', 'ముగింపు వేడుక', 'समापन समारोह'], [
      'End the year with a calm routine and a respectful closing bow.',
      'ప్రశాంత దినచర్య, గౌరవపూర్వక ముగింపు నమస్కారంతో సంవత్సరాన్ని ముగిద్దాం.',
      'शांत दिनचर्या और सम्मान भरे समापन अभिवादन के साथ साल पूरा करो।',
    ]),
  ],
};

const LESSONS: Record<ExerciseModule, Record<number, ClassLesson[]>> = { yoga: YOGA, karate: KARATE };

/** The lessons only this class has, in a module. */
export const classLessons = (module: ExerciseModule, classNum: number): ClassLesson[] => LESSONS[module][classNum] || [];
