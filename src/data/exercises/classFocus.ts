// A focus for each class's year of Yoga and of Karate (unit tested in
// exercises.test.ts). The moves themselves repeat between classes, as in any
// physical-education syllabus, at a size and count that grows with the class;
// the focus is what makes each class's 50 episodes its own course: it names
// the year's goal, is part of every episode title (one tag per level), adds a
// sentence to every introduction and a "Class goal" to every objective list.
// The focuses build on each other: Yoga goes from playful animal shapes
// (Class 1) through breath, balance, body awareness and posture to leading a
// routine of one's own (Class 10); Karate from bowing and listening through
// safe space, stances, clean basics and self-control to leading a group.
// Telugu and Hindi need a native speaker's review, like the rest of the module.

import { ExerciseLevel, ExerciseModule, L, Text } from './types';

export interface ClassFocus {
  /** The year's focus, e.g. "Animal Friends". */
  name: Text;
  /** Added to each episode title, one per level. */
  tags: Record<ExerciseLevel, Text>;
  /** One sentence added to every introduction. */
  intro: Text;
  /** The class goal added to every episode's objectives. */
  goal: Text;
}

const F = (name: Text, beginner: Text, intermediate: Text, advanced: Text, intro: Text, goal: Text): ClassFocus => ({
  name,
  tags: { beginner, intermediate, advanced },
  intro,
  goal,
});

const YOGA: ClassFocus[] = [
  F(
    L('Animal Friends', 'జంతు నేస్తాలు', 'जानवर दोस्त'),
    L('Animal Friends', 'జంతు నేస్తాలు', 'जानवर दोस्त'),
    L('Animal Adventures', 'జంతు సాహసాలు', 'जानवरों का सफ़र'),
    L('Animal Parade', 'జంతు ఊరేగింపు', 'जानवरों की परेड'),
    L('This year we move like animals and have fun with our bodies.', 'ఈ సంవత్సరం మనం జంతువుల్లా కదులుతూ సరదాగా నేర్చుకుంటాం.', 'इस साल हम जानवरों की तरह चलेंगे और मज़े से सीखेंगे।'),
    L('I can copy an animal shape and breathe slowly.', 'నేను ఒక జంతువు ఆకారాన్ని చేసి నెమ్మదిగా శ్వాస తీసుకోగలను.', 'मैं किसी जानवर का आकार बनाकर धीरे साँस ले सकता/सकती हूँ।'),
  ),
  F(
    L('Breathing Buddies', 'శ్వాస నేస్తాలు', 'साँस के साथी'),
    L('Breath Buddies', 'శ్వాస నేస్తాలు', 'साँस के साथी'),
    L('Count the Breaths', 'శ్వాసలు లెక్కిద్దాం', 'साँसें गिनो'),
    L('Breath Story', 'శ్వాస కథ', 'साँस की कहानी'),
    L('This year we learn to breathe slowly while we move.', 'ఈ సంవత్సరం కదులుతూనే నెమ్మదిగా శ్వాస తీసుకోవడం నేర్చుకుంటాం.', 'इस साल हम हिलते-डुलते हुए धीरे साँस लेना सीखेंगे।'),
    L('I can count my slow breaths during a pose.', 'ఆసనంలో ఉన్నప్పుడు నా నెమ్మది శ్వాసలను లెక్కించగలను.', 'मैं आसन में अपनी धीमी साँसें गिन सकता/सकती हूँ।'),
  ),
  F(
    L('Strong and Steady', 'బలంగా, స్థిరంగా', 'मज़बूत और स्थिर'),
    L('Steady Start', 'స్థిరమైన మొదలు', 'स्थिर शुरुआत'),
    L('Steady Balance', 'స్థిరమైన సమతుల్యం', 'स्थिर संतुलन'),
    L('Steady Flow', 'స్థిరమైన ప్రవాహం', 'स्थिर प्रवाह'),
    L('This year we practise balance and staying still like a rock.', 'ఈ సంవత్సరం సమతుల్యం, రాయిలా స్థిరంగా ఉండటం సాధన చేస్తాం.', 'इस साल हम संतुलन और चट्टान की तरह स्थिर रहना सीखेंगे।'),
    L('I can stay steady in a pose for my breath count.', 'నా శ్వాసల లెక్క పూర్తయ్యే వరకు ఆసనంలో స్థిరంగా ఉండగలను.', 'मैं अपनी साँसों की गिनती तक आसन में स्थिर रह सकता/सकती हूँ।'),
  ),
  F(
    L('Body Awareness', 'శరీర అవగాహన', 'शरीर की पहचान'),
    L('Notice My Body', 'నా శరీరాన్ని గమనిద్దాం', 'अपने शरीर को देखो'),
    L('Body Check', 'శరీర పరిశీలన', 'शरीर की जाँच'),
    L('Body Map', 'శరీర పటం', 'शरीर का नक्शा'),
    L('This year we notice which parts of the body are working in each pose.', 'ఈ సంవత్సరం ప్రతి ఆసనంలో శరీరంలోని ఏ భాగాలు పనిచేస్తున్నాయో గమనిస్తాం.', 'इस साल हम देखेंगे कि हर आसन में शरीर के कौन-से हिस्से काम कर रहे हैं।'),
    L('I can name the body parts a pose uses.', 'ఒక ఆసనం ఉపయోగించే శరీర భాగాల పేర్లు చెప్పగలను.', 'मैं बता सकता/सकती हूँ कि आसन में शरीर के कौन-से हिस्से लगते हैं।'),
  ),
  F(
    L('Posture Power', 'చక్కని భంగిమ', 'सही मुद्रा'),
    L('Tall Posture', 'నిటారు భంగిమ', 'सीधी मुद्रा'),
    L('Posture Check', 'భంగిమ పరిశీలన', 'मुद्रा की जाँच'),
    L('Posture Flow', 'భంగిమ ప్రవాహం', 'मुद्रा प्रवाह'),
    L('This year we build a tall, comfortable posture for sitting and standing at school.', 'ఈ సంవత్సరం బడిలో కూర్చోవడానికి, నిలబడటానికి నిటారుగా, సౌకర్యంగా ఉండే భంగిమ నేర్చుకుంటాం.', 'इस साल हम स्कूल में बैठने और खड़े होने के लिए सीधी, आरामदायक मुद्रा बनाएँगे।'),
    L('I can sit and stand tall without straining.', 'ఒత్తిడి లేకుండా నిటారుగా కూర్చోగలను, నిలబడగలను.', 'मैं बिना ज़ोर लगाए सीधा बैठ और खड़ा हो सकता/सकती हूँ।'),
  ),
  F(
    L('Focus and Calm', 'ఏకాగ్రత, ప్రశాంతత', 'ध्यान और शांति'),
    L('Calm Start', 'ప్రశాంతమైన మొదలు', 'शांत शुरुआत'),
    L('Calm Focus', 'ప్రశాంత ఏకాగ్రత', 'शांत ध्यान'),
    L('Calm Flow', 'ప్రశాంత ప్రవాహం', 'शांत प्रवाह'),
    L('This year we use slow breathing to feel calm and focus better.', 'ఈ సంవత్సరం నెమ్మది శ్వాసతో ప్రశాంతంగా ఉండి, బాగా ఏకాగ్రత పెట్టడం నేర్చుకుంటాం.', 'इस साल हम धीमी साँस से शांत रहना और बेहतर ध्यान लगाना सीखेंगे।'),
    L('I can use slow breathing to calm down.', 'నెమ్మది శ్వాసతో నన్ను నేను ప్రశాంతపరచుకోగలను.', 'मैं धीमी साँस से खुद को शांत कर सकता/सकती हूँ।'),
  ),
  F(
    L('Flexibility with Care', 'జాగ్రత్తగా సాగదీత', 'सावधानी से लचीलापन'),
    L('Gentle Stretch', 'మెల్లని సాగదీత', 'हल्का खिंचाव'),
    L('Careful Stretch', 'జాగ్రత్తైన సాగదీత', 'सावधान खिंचाव'),
    L('Stretch Flow', 'సాగదీత ప్రవాహం', 'खिंचाव प्रवाह'),
    L('This year we stretch gently, only as far as feels comfortable.', 'ఈ సంవత్సరం సౌకర్యంగా అనిపించేంత వరకే మెల్లగా సాగదీస్తాం.', 'इस साल हम धीरे से, बस उतना ही खिंचाव करेंगे जितना आरामदायक लगे।'),
    L('I can stop a stretch where it feels comfortable.', 'సౌకర్యంగా అనిపించిన చోట సాగదీతను ఆపగలను.', 'मैं खिंचाव को वहीं रोक सकता/सकती हूँ जहाँ आराम लगे।'),
  ),
  F(
    L('Strength and Stamina', 'బలం, ఓర్పు', 'ताक़त और सहनशक्ति'),
    L('Strong Base', 'బలమైన పునాది', 'मज़बूत नींव'),
    L('Steady Strength', 'స్థిరమైన బలం', 'स्थिर ताक़त'),
    L('Stamina Flow', 'ఓర్పు ప్రవాహం', 'सहनशक्ति प्रवाह'),
    L('This year we hold poses a little longer and build steady strength.', 'ఈ సంవత్సరం ఆసనాల్లో కొంచెం ఎక్కువసేపు ఉండి స్థిరమైన బలం పెంచుకుంటాం.', 'इस साल हम आसनों में थोड़ी देर ज़्यादा रुककर स्थिर ताक़त बनाएँगे।'),
    L('I can hold a pose steadily for the full count.', 'పూర్తి లెక్క వరకు ఆసనాన్ని స్థిరంగా ఉంచగలను.', 'मैं पूरी गिनती तक आसन को स्थिर रख सकता/सकती हूँ।'),
  ),
  F(
    L('Breath and Movement', 'శ్వాస, కదలిక', 'साँस और गति'),
    L('Breath Leads', 'శ్వాస ముందు', 'साँस आगे'),
    L('Move with Breath', 'శ్వాసతో కదలిక', 'साँस के साथ चलो'),
    L('Breath-Linked Flow', 'శ్వాసతో కలిసిన ప్రవాహం', 'साँस से जुड़ा प्रवाह'),
    L('This year we link each movement to a breath in or a breath out.', 'ఈ సంవత్సరం ప్రతి కదలికను శ్వాస లోపలికి లేదా బయటికి తీసుకోవడంతో జతచేస్తాం.', 'इस साल हम हर हरकत को साँस अंदर या बाहर लेने से जोड़ेंगे।'),
    L('I can match each movement to a breath.', 'ప్రతి కదలికను ఒక శ్వాసతో జతచేయగలను.', 'मैं हर हरकत को एक साँस से मिला सकता/सकती हूँ।'),
  ),
  F(
    L('My Lifelong Routine', 'నా జీవితకాల దినచర్య', 'मेरी जीवन भर की दिनचर्या'),
    L('Routine Basics', 'దినచర్య మొదలు', 'दिनचर्या की बुनियाद'),
    L('Build My Routine', 'నా దినచర్య తయారీ', 'अपनी दिनचर्या बनाओ'),
    L('Lead My Routine', 'నా దినచర్య నడిపిద్దాం', 'अपनी दिनचर्या चलाओ'),
    L('This year we learn to plan and lead a short yoga routine of our own.', 'ఈ సంవత్సరం మన సొంత చిన్న యోగా దినచర్యను ప్లాన్ చేసి నడిపించడం నేర్చుకుంటాం.', 'इस साल हम अपनी छोटी योग दिनचर्या बनाना और चलाना सीखेंगे।'),
    L('I can choose safe poses for a short routine.', 'చిన్న దినచర్య కోసం సురక్షితమైన ఆసనాలు ఎంచుకోగలను.', 'मैं छोटी दिनचर्या के लिए सुरक्षित आसन चुन सकता/सकती हूँ।'),
  ),
];

const KARATE: ClassFocus[] = [
  F(
    L('Respect and Listening', 'గౌరవం, వినడం', 'सम्मान और सुनना'),
    L('Bow and Listen', 'నమస్కరించి విను', 'झुको और सुनो'),
    L('Listen and Move', 'విని కదులు', 'सुनो और चलो'),
    L('Respect Routine', 'గౌరవ దినచర్య', 'सम्मान की दिनचर्या'),
    L('This year we learn to bow, listen to the teacher and move only when asked.', 'ఈ సంవత్సరం నమస్కరించడం, ఉపాధ్యాయుల మాట వినడం, చెప్పినప్పుడే కదలడం నేర్చుకుంటాం.', 'इस साल हम झुककर अभिवादन करना, शिक्षक की बात सुनना और कहने पर ही चलना सीखेंगे।'),
    L("I can bow and wait for the teacher's signal.", 'నమస్కరించి ఉపాధ్యాయుల సైగ కోసం వేచి ఉండగలను.', 'मैं झुककर शिक्षक के इशारे का इंतज़ार कर सकता/सकती हूँ।'),
  ),
  F(
    L('Safe Space', 'సురక్షిత స్థలం', 'सुरक्षित जगह'),
    L('My Safe Space', 'నా సురక్షిత స్థలం', 'मेरी सुरक्षित जगह'),
    L('Space and Control', 'స్థలం, నియంత్రణ', 'जगह और नियंत्रण'),
    L('Safe Space Routine', 'సురక్షిత స్థల దినచర్య', 'सुरक्षित जगह की दिनचर्या'),
    L('This year we keep a safe space around us and move with control.', 'ఈ సంవత్సరం మన చుట్టూ సురక్షిత స్థలం ఉంచుకుని నియంత్రణతో కదులుతాం.', 'इस साल हम अपने चारों ओर सुरक्षित जगह रखेंगे और नियंत्रण से चलेंगे।'),
    L("I can keep an arm's length of space from others.", 'ఇతరుల నుంచి ఒక చేయి దూరం ఉంచగలను.', 'मैं दूसरों से एक हाथ की दूरी रख सकता/सकती हूँ।'),
  ),
  F(
    L('Balance and Stances', 'సమతుల్యం, నిలకడలు', 'संतुलन और स्टांस'),
    L('Stance Start', 'నిలకడ మొదలు', 'स्टांस की शुरुआत'),
    L('Stance Strength', 'నిలకడ బలం', 'स्टांस की ताक़त'),
    L('Stance Routine', 'నిలకడ దినచర్య', 'स्टांस की दिनचर्या'),
    L('This year we build strong, balanced stances.', 'ఈ సంవత్సరం బలమైన, సమతుల్యమైన నిలకడలు నేర్చుకుంటాం.', 'इस साल हम मज़बूत और संतुलित स्टांस बनाएँगे।'),
    L('I can hold a stance with steady feet.', 'స్థిరమైన పాదాలతో నిలకడను ఉంచగలను.', 'मैं स्थिर पैरों के साथ स्टांस में रह सकता/सकती हूँ।'),
  ),
  F(
    L('Clean Basics', 'చక్కని ప్రాథమికాలు', 'साफ़ बुनियादी चालें'),
    L('Clean Start', 'చక్కని మొదలు', 'साफ़ शुरुआत'),
    L('Clean Technique', 'చక్కని పద్ధతి', 'साफ़ तकनीक'),
    L('Clean Routine', 'చక్కని దినచర్య', 'साफ़ दिनचर्या'),
    L('This year we make each punch and block slow, clean and correct.', 'ఈ సంవత్సరం ప్రతి పంచ్, బ్లాక్‌ను నెమ్మదిగా, చక్కగా, సరిగ్గా చేస్తాం.', 'इस साल हम हर पंच और ब्लॉक को धीमा, साफ़ और सही बनाएँगे।'),
    L('I can do a basic move slowly and correctly.', 'ఒక ప్రాథమిక కదలికను నెమ్మదిగా, సరిగ్గా చేయగలను.', 'मैं एक बुनियादी चाल धीरे और सही कर सकता/सकती हूँ।'),
  ),
  F(
    L('Hands and Feet Together', 'చేతులు, పాదాలు కలిసి', 'हाथ और पैर साथ'),
    L('Coordination Start', 'సమన్వయ మొదలు', 'तालमेल की शुरुआत'),
    L('Hands and Feet', 'చేతులు, పాదాలు', 'हाथ और पैर'),
    L('Coordination Routine', 'సమన్వయ దినచర్య', 'तालमेल की दिनचर्या'),
    L('This year we move our hands and feet together.', 'ఈ సంవత్సరం చేతులు, పాదాలను కలిసి కదిలిస్తాం.', 'इस साल हम हाथ और पैर एक साथ चलाएँगे।'),
    L('I can step and move my arms at the same time.', 'అడుగు వేస్తూనే చేతులు కదిలించగలను.', 'मैं क़दम बढ़ाते हुए साथ में हाथ चला सकता/सकती हूँ।'),
  ),
  F(
    L('Focus and Spirit', 'ఏకాగ్రత, ఉత్సాహం', 'ध्यान और जोश'),
    L('Focus Start', 'ఏకాగ్రత మొదలు', 'ध्यान की शुरुआत'),
    L('Focused Moves', 'ఏకాగ్రమైన కదలికలు', 'ध्यान से चालें'),
    L('Focus Routine', 'ఏకాగ్రత దినచర్య', 'ध्यान की दिनचर्या'),
    L('This year we keep our eyes and mind on one move at a time.', 'ఈ సంవత్సరం ఒక్కోసారి ఒకే కదలికపై కళ్లు, మనసు ఉంచుతాం.', 'इस साल हम एक समय में एक ही चाल पर आँखें और मन लगाएँगे।'),
    L('I can keep my focus through a whole sequence.', 'మొత్తం క్రమం అంతా ఏకాగ్రతతో ఉండగలను.', 'मैं पूरे क्रम में ध्यान बनाए रख सकता/सकती हूँ।'),
  ),
  F(
    L('Self-Control', 'స్వీయ నియంత్రణ', 'आत्म-नियंत्रण'),
    L('Control Start', 'నియంత్రణ మొదలు', 'नियंत्रण की शुरुआत'),
    L('Calm Control', 'ప్రశాంత నియంత్రణ', 'शांत नियंत्रण'),
    L('Control Routine', 'నియంత్రణ దినచర్య', 'नियंत्रण की दिनचर्या'),
    L('This year we practise staying calm, stopping on time and walking away from trouble.', 'ఈ సంవత్సరం ప్రశాంతంగా ఉండటం, సమయానికి ఆగడం, గొడవ నుంచి దూరంగా వెళ్లడం సాధన చేస్తాం.', 'इस साल हम शांत रहना, समय पर रुकना और झगड़े से दूर चले जाना सीखेंगे।'),
    L('I can stop a move exactly when asked.', 'చెప్పిన వెంటనే కదలికను ఆపగలను.', 'मैं कहते ही चाल को ठीक समय पर रोक सकता/सकती हूँ।'),
  ),
  F(
    L('Speed with Control', 'నియంత్రణతో వేగం', 'नियंत्रण के साथ गति'),
    L('Control First', 'ముందు నియంత్రణ', 'पहले नियंत्रण'),
    L('Speed and Control', 'వేగం, నియంత్రణ', 'गति और नियंत्रण'),
    L('Controlled Speed Routine', 'నియంత్రిత వేగ దినచర్య', 'नियंत्रित गति की दिनचर्या'),
    L('This year we add a little speed while keeping every move controlled.', 'ఈ సంవత్సరం ప్రతి కదలికను నియంత్రణలో ఉంచుతూ కొంచెం వేగం పెంచుతాం.', 'इस साल हम हर चाल पर नियंत्रण रखते हुए थोड़ी गति बढ़ाएँगे।'),
    L('I can speed up a move without losing control.', 'నియంత్రణ కోల్పోకుండా కదలిక వేగం పెంచగలను.', 'मैं नियंत्रण खोए बिना चाल की गति बढ़ा सकता/सकती हूँ।'),
  ),
  F(
    L('Precision and Timing', 'ఖచ్చితత్వం, సమయం', 'सटीकता और समय'),
    L('Precise Start', 'ఖచ్చితమైన మొదలు', 'सटीक शुरुआत'),
    L('Precise Timing', 'ఖచ్చితమైన సమయం', 'सटीक समय'),
    L('Timing Routine', 'సమయ దినచర్య', 'समय की दिनचर्या'),
    L('This year we aim every move at the right place, at the right moment.', 'ఈ సంవత్సరం ప్రతి కదలికను సరైన చోటికి, సరైన క్షణంలో చేస్తాం.', 'इस साल हम हर चाल सही जगह पर, सही पल में करेंगे।'),
    L('I can finish a move at the right place and time.', 'కదలికను సరైన చోట, సరైన సమయంలో ముగించగలను.', 'मैं चाल को सही जगह और सही समय पर पूरा कर सकता/सकती हूँ।'),
  ),
  F(
    L('Leading Others', 'ఇతరులను నడిపించడం', 'दूसरों का नेतृत्व'),
    L('Lead the Basics', 'ప్రాథమికాలు నడిపిద్దాం', 'बुनियादी चालें सिखाओ'),
    L('Lead and Correct', 'నడిపించి సరిదిద్దు', 'सिखाओ और सुधारो'),
    L('Lead the Routine', 'దినచర్య నడిపిద్దాం', 'दिनचर्या चलाओ'),
    L('This year we learn to lead a short warm-up and help classmates practise safely.', 'ఈ సంవత్సరం చిన్న వార్మ్-అప్ నడిపించడం, తోటి విద్యార్థులు సురక్షితంగా సాధన చేసేలా సహాయం చేయడం నేర్చుకుంటాం.', 'इस साल हम छोटा वार्म-अप कराना और साथियों को सुरक्षित अभ्यास में मदद करना सीखेंगे।'),
    L('I can lead a short, safe practice for my group.', 'నా బృందానికి చిన్న, సురక్షితమైన సాధన నడిపించగలను.', 'मैं अपने समूह के लिए छोटा, सुरक्षित अभ्यास करा सकता/सकती हूँ।'),
  ),
];

const FOCUS: Record<ExerciseModule, ClassFocus[]> = { yoga: YOGA, karate: KARATE };

/** The focus of a class's year in a module (Class 1-10). */
export const classFocus = (module: ExerciseModule, classNum: number): ClassFocus =>
  FOCUS[module][Math.min(10, Math.max(1, classNum)) - 1];
