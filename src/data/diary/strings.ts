// Diary interface text in English, Telugu and Hindi. Content that teachers and
// children write is never translated. Telugu and Hindi need native-speaker review.
import type { UiLang } from '../uiStrings';

type Row = [en: string, te: string, hi: string];

const S = {
  // home card and page
  cardTitle: ['Diary', 'డైరీ', 'डायरी'],
  cardSay: ['Your school updates and learning journal', 'మీ పాఠశాల సమాచారం, నేర్చుకున్న విషయాల డైరీ', 'आपकी स्कूल की सूचनाएँ और सीखने की डायरी'],
  pageTitle: ['My Diary', 'నా డైరీ', 'मेरी डायरी'],
  pageSubtitle: [
    'Organize your school activities, remember important tasks, and reflect on your learning journey.',
    'పాఠశాల పనులను క్రమపరచుకోండి, ముఖ్యమైన పనులను గుర్తుంచుకోండి, మీ అభ్యాస ప్రయాణాన్ని ఆలోచించండి.',
    'स्कूल के कामों को व्यवस्थित करें, ज़रूरी काम याद रखें और अपनी सीखने की यात्रा पर सोचें।',
  ],
  back: ['Back', 'వెనక్కి', 'वापस'],
  tabSchool: ['School Diary', 'పాఠశాల డైరీ', 'स्कूल डायरी'],
  tabPersonal: ['My Learning Diary', 'నా అభ్యాస డైరీ', 'मेरी सीखने की डायरी'],
  classLabel: ['{grade} · Section {section}', '{grade} · సెక్షన్ {section}', '{grade} · सेक्शन {section}'],
  academicYear: ['Academic year {year}', 'విద్యా సంవత్సరం {year}', 'शैक्षणिक वर्ष {year}'],
  loading: ['Loading…', 'లోడ్ అవుతోంది…', 'लोड हो रहा है…'],
  retry: ['Try again', 'మళ్ళీ ప్రయత్నించండి', 'फिर से कोशिश करें'],
  loadError: ['Could not load your diary. Check the internet and try again.', 'మీ డైరీని తెరవలేకపోయాం. ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.', 'आपकी डायरी नहीं खुल पाई। इंटरनेट देखकर फिर से कोशिश करें।'],
  newBadge: ['{n} new', '{n} కొత్తవి', '{n} नए'],

  // overview
  ovToday: ["Today's school updates", 'ఈ రోజు పాఠశాల సమాచారం', 'आज की स्कूल सूचनाएँ'],
  ovPending: ['Pending homework', 'మిగిలి ఉన్న హోంవర్క్', 'बाकी होमवर्क'],
  ovDeadlines: ['Due in the next 7 days', 'వచ్చే 7 రోజుల్లో గడువు', 'अगले 7 दिनों में जमा करना'],
  ovExams: ['Upcoming exams', 'రాబోయే పరీక్షలు', 'आने वाली परीक्षाएँ'],
  ovEvents: ['Upcoming events', 'రాబోయే కార్యక్రమాలు', 'आने वाले कार्यक्रम'],
  ovJournal: ['My diary entries', 'నా డైరీ రాతలు', 'मेरी डायरी की बातें'],
  ovGoals: ['Active goals', 'కొనసాగుతున్న లక్ష్యాలు', 'चल रहे लक्ष्य'],
  ovStreak: ['Days in a row', 'వరుస రోజులు', 'लगातार दिन'],
  upcoming: ['Coming up', 'రాబోయేవి', 'आगे क्या है'],
  recent: ['Recent entries', 'ఇటీవలి నమోదులు', 'हाल की बातें'],
  quickActions: ['Quick actions', 'త్వరిత పనులు', 'जल्दी के काम'],
  nothingUpcoming: ['Nothing due soon.', 'త్వరలో గడువు ఉన్న పని లేదు.', 'जल्दी जमा करने को कुछ नहीं है।'],

  // categories
  cat_all: ['All', 'అన్నీ', 'सभी'],
  cat_homework: ['Homework', 'హోంవర్క్', 'होमवर्क'],
  cat_classwork: ['Classwork', 'తరగతి పని', 'कक्षा कार्य'],
  cat_assignment: ['Assignment', 'అసైన్‌మెంట్', 'असाइनमेंट'],
  cat_project: ['Project', 'ప్రాజెక్ట్', 'प्रोजेक्ट'],
  cat_reading: ['Reading task', 'చదువు పని', 'पढ़ने का काम'],
  cat_announcement: ['Announcement', 'ప్రకటన', 'घोषणा'],
  cat_exam: ['Examination', 'పరీక్ష', 'परीक्षा'],
  cat_event: ['Event', 'కార్యక్రమం', 'कार्यक्रम'],
  cat_holiday: ['Holiday', 'సెలవు', 'छुट्टी'],
  cat_notice: ['Important notice', 'ముఖ్య సూచన', 'ज़रूरी सूचना'],

  // task statuses
  st_info: ['For your information', 'మీ సమాచారం కోసం', 'आपकी जानकारी के लिए'],
  st_pending: ['To do', 'చేయాలి', 'करना है'],
  st_in_progress: ['Started', 'మొదలుపెట్టారు', 'शुरू किया'],
  st_submitted: ['Submitted', 'సమర్పించారు', 'जमा किया'],
  st_late: ['Submitted late', 'ఆలస్యంగా సమర్పించారు', 'देर से जमा किया'],
  st_returned: ['Returned for correction', 'సరిదిద్దడానికి తిరిగి ఇచ్చారు', 'सुधार के लिए लौटाया'],
  st_resubmitted: ['Sent again', 'మళ్ళీ పంపారు', 'दोबारा भेजा'],
  st_completed: ['Completed', 'పూర్తయింది', 'पूरा हुआ'],
  st_overdue: ['Past the due date', 'గడువు దాటింది', 'समय सीमा निकल गई'],
  cancelled: ['Cancelled', 'రద్దు చేయబడింది', 'रद्द'],
  edited: ['Updated by the teacher', 'ఉపాధ్యాయులు మార్చారు', 'शिक्षक ने बदला'],
  selfMarked: ['You marked this done (not checked by the teacher)', 'మీరే పూర్తయిందని గుర్తించారు (ఉపాధ్యాయులు చూడలేదు)', 'आपने खुद पूरा चिह्नित किया (शिक्षक ने नहीं जाँचा)'],

  // feed
  search: ['Search', 'వెతకండి', 'खोजें'],
  searchSchool: ['Search school diary…', 'పాఠశాల డైరీలో వెతకండి…', 'स्कूल डायरी में खोजें…'],
  from: ['From', 'నుండి', 'से'],
  to: ['To', 'వరకు', 'तक'],
  clear: ['Clear', 'తీసివేయండి', 'हटाएँ'],
  noSchoolEntries: ['No school diary entries yet.', 'ఇంకా పాఠశాల డైరీ నమోదులు లేవు.', 'अभी स्कूल डायरी में कुछ नहीं है।'],
  noMatches: ['Nothing matches these filters.', 'ఈ ఎంపికలకు సరిపోయేవి లేవు.', 'इन चुनावों से कुछ नहीं मिला।'],
  loadMore: ['Show more', 'మరిన్ని చూపించు', 'और दिखाएँ'],
  publishedOn: ['Given on {date}', '{date}న ఇచ్చారు', '{date} को दिया'],
  dueOn: ['Due {date}', 'గడువు {date}', 'जमा करें {date}'],
  onDate: ['On {date}', '{date}న', '{date} को'],
  byTeacher: ['From {name}', '{name} నుండి', '{name} से'],
  attachment: ['Attachment', 'జత చేసిన ఫైల్', 'संलग्न फ़ाइल'],
  attachments: ['Attachments', 'జత చేసిన ఫైళ్లు', 'संलग्न फ़ाइलें'],
  open: ['Open', 'తెరవండి', 'खोलें'],
  download: ['Download', 'డౌన్‌లోడ్', 'डाउनलोड'],
  close: ['Close', 'మూసివేయండి', 'बंद करें'],
  instructions: ['Instructions', 'సూచనలు', 'निर्देश'],
  subject: ['Subject', 'సబ్జెక్టు', 'विषय'],
  venue: ['Place', 'స్థలం', 'स्थान'],
  time: ['Time', 'సమయం', 'समय'],

  // acknowledgement and self-tick
  ackNeeded: ['Please tell your teacher you have read this.', 'మీరు చదివారని ఉపాధ్యాయులకు తెలియజేయండి.', 'शिक्षक को बताएँ कि आपने यह पढ़ लिया।'],
  ackButton: ['I have read this', 'నేను ఇది చదివాను', 'मैंने यह पढ़ लिया'],
  acknowledged: ['You told your teacher you read this', 'మీరు చదివారని ఉపాధ్యాయులకు తెలిపారు', 'आपने शिक्षक को बता दिया कि आपने पढ़ लिया'],
  markDone: ['Mark as done', 'పూర్తయిందని గుర్తించండి', 'पूरा हुआ चिह्नित करें'],
  markNotDone: ['Not done yet', 'ఇంకా పూర్తి కాలేదు', 'अभी पूरा नहीं'],

  // submission
  yourWork: ['Your work', 'మీ పని', 'आपका काम'],
  writeAnswer: ['Write your answer here', 'మీ జవాబు ఇక్కడ రాయండి', 'अपना उत्तर यहाँ लिखें'],
  addFile: ['Add a photo or PDF', 'ఫోటో లేదా PDF జోడించండి', 'फ़ोटो या PDF जोड़ें'],
  fileRules: ['PDF, JPG, PNG or WebP, up to 2 MB each, at most 3 files. Photos are made smaller before sending.', 'PDF, JPG, PNG లేదా WebP, ఒక్కొక్కటి 2 MB వరకు, గరిష్టంగా 3 ఫైళ్లు. ఫోటోలను పంపే ముందు చిన్నవి చేస్తాం.', 'PDF, JPG, PNG या WebP, हर एक 2 MB तक, ज़्यादा से ज़्यादा 3 फ़ाइलें। फ़ोटो भेजने से पहले छोटी की जाती हैं।'],
  remove: ['Remove', 'తీసివేయండి', 'हटाएँ'],
  saveDraft: ['Save draft', 'డ్రాఫ్ట్ సేవ్ చేయండి', 'ड्राफ़्ट सहेजें'],
  submit: ['Submit', 'సమర్పించండి', 'जमा करें'],
  resubmit: ['Send again', 'మళ్ళీ పంపండి', 'दोबारा भेजें'],
  sending: ['Sending… {pct}%', 'పంపుతోంది… {pct}%', 'भेज रहे हैं… {pct}%'],
  sent: ['Your work reached your teacher.', 'మీ పని ఉపాధ్యాయులకు చేరింది.', 'आपका काम शिक्षक तक पहुँच गया।'],
  draftSaved: ['Draft saved.', 'డ్రాఫ్ట్ సేవ్ అయింది.', 'ड्राफ़्ट सहेजा गया।'],
  sendFailed: ['Not sent. Your writing is still here — try again.', 'పంపలేదు. మీరు రాసింది ఇక్కడే ఉంది — మళ్ళీ ప్రయత్నించండి.', 'नहीं भेजा गया। आपका लिखा यहीं है — फिर से कोशिश करें।'],
  submittedAt: ['Sent {date}', '{date}న పంపారు', '{date} को भेजा'],
  version: ['Try {n}', 'ప్రయత్నం {n}', 'प्रयास {n}'],
  history: ['Earlier tries', 'మునుపటి ప్రయత్నాలు', 'पिछले प्रयास'],
  feedback: ["Teacher's feedback", 'ఉపాధ్యాయుల అభిప్రాయం', 'शिक्षक की प्रतिक्रिया'],
  noSubmissionNeeded: ['Nothing to send for this one.', 'దీనికి ఏమీ పంపనవసరం లేదు.', 'इसके लिए कुछ भेजना नहीं है।'],
  lateAllowed: ['The due date has passed. You can still send it; it will be marked late.', 'గడువు దాటింది. ఇంకా పంపవచ్చు; ఆలస్యంగా అని గుర్తిస్తారు.', 'समय सीमा निकल गई। अभी भी भेज सकते हैं; इसे देर से माना जाएगा।'],

  // errors (validation codes from rules.ts)
  errTitle: ['Write a title (at least 3 letters).', 'శీర్షిక రాయండి (కనీసం 3 అక్షరాలు).', 'शीर्षक लिखें (कम से कम 3 अक्षर)।'],
  errTooLong: ['This is too long.', 'ఇది చాలా పొడవుగా ఉంది.', 'यह बहुत लंबा है।'],
  errDescription: ['Write a description.', 'వివరణ రాయండి.', 'विवरण लिखें।'],
  errCategory: ['Choose a type.', 'రకాన్ని ఎంచుకోండి.', 'प्रकार चुनें।'],
  errGrade: ['Choose a class.', 'తరగతిని ఎంచుకోండి.', 'कक्षा चुनें।'],
  errSection: ['Choose a section.', 'సెక్షన్ ఎంచుకోండి.', 'सेक्शन चुनें।'],
  errDate: ['Choose a valid date.', 'సరైన తేదీ ఎంచుకోండి.', 'सही तारीख चुनें।'],
  errTime: ['Choose a valid time.', 'సరైన సమయం ఎంచుకోండి.', 'सही समय चुनें।'],
  errDueBeforePublish: ['The due date cannot be before the day it is given.', 'ఇచ్చిన రోజు కంటే ముందు గడువు ఉండకూడదు.', 'जमा करने की तारीख देने के दिन से पहले नहीं हो सकती।'],
  errEventDate: ['Choose the day it happens.', 'అది జరిగే రోజు ఎంచుకోండి.', 'वह दिन चुनें जब यह होगा।'],
  errEndBeforeStart: ['The end time must be after the start time.', 'ముగింపు సమయం ప్రారంభం తర్వాత ఉండాలి.', 'खत्म होने का समय शुरू होने के बाद होना चाहिए।'],
  errSubmissionNotTask: ['Only homework and similar tasks can ask for work.', 'హోంవర్క్ లాంటి పనులకే సమర్పణ అడగవచ్చు.', 'केवल होमवर्क जैसे कामों में ही काम माँगा जा सकता है।'],
  errClosed: ['This task is closed.', 'ఈ పని మూసివేయబడింది.', 'यह काम बंद है।'],
  errNoSubmission: ['This task does not take work.', 'ఈ పనికి సమర్పణ లేదు.', 'इस काम में कुछ जमा नहीं करना है।'],
  errAlreadyReviewed: ['Your teacher has already checked this.', 'ఉపాధ్యాయులు ఇప్పటికే దీనిని చూశారు.', 'शिक्षक ने इसे पहले ही जाँच लिया है।'],
  errNoResubmit: ['This task can be sent only once.', 'ఈ పనిని ఒక్కసారే పంపవచ్చు.', 'यह काम केवल एक बार भेजा जा सकता है।'],
  errPastDeadline: ['The due date has passed and late work is not accepted.', 'గడువు దాటింది, ఆలస్యమైన పనిని తీసుకోరు.', 'समय सीमा निकल गई है और देर से काम नहीं लिया जाता।'],
  errNeedText: ['Write your answer.', 'మీ జవాబు రాయండి.', 'अपना उत्तर लिखें।'],
  errNeedFile: ['Add a photo or PDF.', 'ఫోటో లేదా PDF జోడించండి.', 'फ़ोटो या PDF जोड़ें।'],
  errNeedTextOrFile: ['Write an answer or add a file.', 'జవాబు రాయండి లేదా ఫైల్ జోడించండి.', 'उत्तर लिखें या फ़ाइल जोड़ें।'],
  errTooManyFiles: ['At most 3 files.', 'గరిష్టంగా 3 ఫైళ్లు.', 'ज़्यादा से ज़्यादा 3 फ़ाइलें।'],
  errFileType: ['Only PDF, JPG, PNG or WebP files.', 'PDF, JPG, PNG లేదా WebP ఫైళ్లు మాత్రమే.', 'केवल PDF, JPG, PNG या WebP फ़ाइलें।'],
  errFileSize: ['A file is bigger than 2 MB.', 'ఒక ఫైల్ 2 MB కంటే పెద్దది.', 'एक फ़ाइल 2 MB से बड़ी है।'],
  errFutureDay: ['Choose today or an earlier day.', 'ఈ రోజు లేదా అంతకు ముందు రోజు ఎంచుకోండి.', 'आज या पहले का दिन चुनें।'],
  errEmptyEntry: ['Write something before saving.', 'సేవ్ చేసే ముందు ఏదైనా రాయండి.', 'सहेजने से पहले कुछ लिखें।'],
  errTargetBeforeStart: ['The target date cannot be before the start.', 'లక్ష్య తేదీ ప్రారంభానికి ముందు ఉండకూడదు.', 'लक्ष्य की तारीख शुरुआत से पहले नहीं हो सकती।'],
  errNumber: ['Write a number above 0.', '0 కంటే పెద్ద సంఖ్య రాయండి.', '0 से बड़ी संख्या लिखें।'],
  errServer: ['Something went wrong. Please try again.', 'ఏదో పొరపాటు జరిగింది. మళ్ళీ ప్రయత్నించండి.', 'कुछ गड़बड़ हुई। फिर से कोशिश करें।'],
  errSession: ['Please sign in again.', 'దయచేసి మళ్ళీ సైన్ ఇన్ చేయండి.', 'कृपया फिर से साइन इन करें।'],
  errNotFound: ['This entry is not available.', 'ఈ నమోదు అందుబాటులో లేదు.', 'यह उपलब्ध नहीं है।'],
  errOffline: ['No internet connection. Your writing is still here; try again when you are online.', 'ఇంటర్నెట్ లేదు. మీ రాత ఇక్కడే ఉంది; ఆన్‌లైన్‌లో ఉన్నప్పుడు మళ్ళీ ప్రయత్నించండి.', 'इंटरनेट नहीं है। आपका लिखा यहीं है; ऑनलाइन होने पर फिर से कोशिश करें।'],
  errValidation: ['Please check the marked fields.', 'గుర్తించిన వివరాలను సరిచూడండి.', 'चिह्नित जगहों को जाँचें।'],
  uploading: ['Uploading…', 'అప్‌లోడ్ అవుతోంది…', 'अपलोड हो रहा है…'],
  newFeedback: ['New feedback from your teacher', 'ఉపాధ్యాయుల నుండి కొత్త సూచన', 'शिक्षक की नई टिप्पणी'],

  // personal diary
  privateNote: ['Only you can see your learning diary. Teachers cannot read it.', 'మీ అభ్యాస డైరీ మీకు మాత్రమే కనిపిస్తుంది. ఉపాధ్యాయులు చదవలేరు.', 'आपकी सीखने की डायरी केवल आप देख सकते हैं। शिक्षक इसे नहीं पढ़ सकते।'],
  writeToday: ["Write today's entry", 'ఈ రోజు డైరీ రాయండి', 'आज की डायरी लिखें'],
  editToday: ["Continue today's entry", 'ఈ రోజు డైరీ కొనసాగించండి', 'आज की डायरी आगे लिखें'],
  previousEntries: ['Previous entries', 'మునుపటి రాతలు', 'पिछली बातें'],
  newGoal: ['New learning goal', 'కొత్త అభ్యాస లక్ష్యం', 'नया सीखने का लक्ष्य'],
  openCalendar: ['My calendar', 'నా క్యాలెండర్', 'मेरा कैलेंडर'],
  searchDiary: ['Search my diary…', 'నా డైరీలో వెతకండి…', 'मेरी डायरी में खोजें…'],
  todayEntry: ["Today's entry", 'ఈ రోజు రాత', 'आज की बात'],
  notWrittenToday: ['You have not written today yet.', 'మీరు ఈ రోజు ఇంకా రాయలేదు.', 'आपने आज अभी नहीं लिखा।'],
  noJournal: ['Your diary is empty. Write about what you learned today!', 'మీ డైరీ ఖాళీగా ఉంది. ఈ రోజు నేర్చుకున్నది రాయండి!', 'आपकी डायरी खाली है। आज जो सीखा उसके बारे में लिखें!'],
  entryDate: ['Date', 'తేదీ', 'तारीख'],
  f_learned: ['What did I learn today?', 'ఈ రోజు నేను ఏమి నేర్చుకున్నాను?', 'आज मैंने क्या सीखा?'],
  f_understood: ['What did I understand well?', 'నాకు ఏది బాగా అర్థమైంది?', 'मुझे क्या अच्छी तरह समझ आया?'],
  f_difficult: ['What was difficult?', 'ఏది కష్టంగా అనిపించింది?', 'क्या मुश्किल लगा?'],
  f_improve: ['What do I want to improve?', 'నేను దేనిని మెరుగుపరచుకోవాలనుకుంటున్నాను?', 'मैं क्या बेहतर करना चाहता/चाहती हूँ?'],
  f_tomorrow: ['What will I learn tomorrow?', 'రేపు నేను ఏమి నేర్చుకుంటాను?', 'कल मैं क्या सीखूँगा/सीखूँगी?'],
  f_achievements: ['My achievements', 'నా విజయాలు', 'मेरी उपलब्धियाँ'],
  f_notes: ['Other notes', 'ఇతర గమనికలు', 'और बातें'],
  reflectPrompts: ['Think about it (you can skip these)', 'ఆలోచించండి (వీటిని వదిలేయవచ్చు)', 'सोचें (इन्हें छोड़ भी सकते हैं)'],
  feelingOptional: ['How did today feel? (optional)', 'ఈ రోజు ఎలా అనిపించింది? (ఐచ్ఛికం)', 'आज कैसा लगा? (चाहें तो)'],
  fe_happy: ['Happy', 'సంతోషం', 'खुश'],
  fe_proud: ['Proud', 'గర్వం', 'गर्व'],
  fe_okay: ['Okay', 'పర్వాలేదు', 'ठीक'],
  fe_tired: ['Tired', 'అలసట', 'थका हुआ'],
  fe_confused: ['Confused', 'అయోమయం', 'उलझन'],
  skipFeeling: ['Skip', 'వదిలేయండి', 'छोड़ें'],
  saveEntry: ['Save entry', 'డైరీ సేవ్ చేయండి', 'डायरी सहेजें'],
  saving: ['Saving…', 'సేవ్ అవుతోంది…', 'सहेज रहे हैं…'],
  saved: ['Saved', 'సేవ్ అయింది', 'सहेजा गया'],
  saveFailed: ['Not saved. Your writing is still here — try again.', 'సేవ్ కాలేదు. మీరు రాసింది ఇక్కడే ఉంది — మళ్ళీ ప్రయత్నించండి.', 'नहीं सहेजा गया। आपका लिखा यहीं है — फिर से कोशिश करें।'],
  edit: ['Edit', 'మార్చండి', 'बदलें'],
  delete: ['Delete', 'తొలగించండి', 'मिटाएँ'],
  confirmDelete: ['Delete this diary entry? This cannot be undone.', 'ఈ డైరీ రాతను తొలగించాలా? తిరిగి తీసుకురాలేం.', 'यह डायरी की बात मिटाएँ? इसे वापस नहीं ला सकते।'],
  unsavedWarning: ['You have writing that is not saved. Leave anyway?', 'సేవ్ చేయని రాత ఉంది. అయినా వెళ్ళాలా?', 'आपका लिखा सहेजा नहीं गया है। फिर भी जाएँ?'],
  cancel: ['Cancel', 'రద్దు', 'रद्द करें'],
  draft: ['Draft', 'డ్రాఫ్ట్', 'ड्राफ़्ट'],
  filterSubject: ['All subjects', 'అన్ని సబ్జెక్టులు', 'सभी विषय'],
  timeline: ['Timeline', 'కాలక్రమం', 'समयरेखा'],
  calendar: ['Calendar', 'క్యాలెండర్', 'कैलेंडर'],
  list: ['List', 'జాబితా', 'सूची'],

  // goals
  goals: ['Learning goals', 'అభ్యాస లక్ష్యాలు', 'सीखने के लक्ष्य'],
  goalTitle: ['Goal', 'లక్ష్యం', 'लक्ष्य'],
  goalDescription: ['What is it about?', 'ఇది దేని గురించి?', 'यह किस बारे में है?'],
  goalCategory: ['Kind of goal', 'లక్ష్య రకం', 'लक्ष्य का प्रकार'],
  goalStart: ['Start', 'ప్రారంభం', 'शुरुआत'],
  goalTarget: ['Target date', 'లక్ష్య తేదీ', 'लक्ष्य की तारीख'],
  goalTargetValue: ['How many? (optional)', 'ఎన్ని? (ఐచ్ఛికం)', 'कितने? (चाहें तो)'],
  goalUnit: ['Of what? (e.g. problems, pages)', 'ఏవి? (ఉదా: లెక్కలు, పేజీలు)', 'किसके? (जैसे सवाल, पन्ने)'],
  goalProgress: ['Progress', 'పురోగతి', 'प्रगति'],
  goalNotes: ['Notes', 'గమనికలు', 'नोट्स'],
  saveGoal: ['Save goal', 'లక్ష్యం సేవ్ చేయండి', 'लक्ष्य सहेजें'],
  updateProgress: ['Update progress', 'పురోగతి మార్చండి', 'प्रगति बदलें'],
  completeGoal: ['Mark complete', 'పూర్తయిందని గుర్తించండి', 'पूरा चिह्नित करें'],
  pauseGoal: ['Pause', 'ఆపండి', 'रोकें'],
  resumeGoal: ['Continue', 'కొనసాగించండి', 'जारी रखें'],
  archiveGoal: ['Archive', 'ఆర్కైవ్', 'संग्रह में रखें'],
  reachedTarget: ['You reached your target! Mark the goal complete when you are ready.', 'మీ లక్ష్యాన్ని చేరుకున్నారు! సిద్ధంగా ఉన్నప్పుడు పూర్తయిందని గుర్తించండి.', 'आप लक्ष्य तक पहुँच गए! तैयार हों तो लक्ष्य को पूरा चिह्नित करें।'],
  noGoals: ['No goals yet. Set one small goal for this week!', 'ఇంకా లక్ష్యాలు లేవు. ఈ వారం కోసం ఒక చిన్న లక్ష్యం పెట్టుకోండి!', 'अभी कोई लक्ष्य नहीं। इस हफ़्ते के लिए एक छोटा लक्ष्य रखें!'],
  activeGoals: ['Active', 'కొనసాగుతున్నవి', 'चल रहे'],
  completedGoals: ['Completed', 'పూర్తయినవి', 'पूरे हुए'],
  overdueGoal: ['Past target date', 'లక్ష్య తేదీ దాటింది', 'लक्ष्य की तारीख निकल गई'],
  gc_daily: ['Daily', 'రోజువారీ', 'रोज़ का'],
  gc_weekly: ['Weekly', 'వారపు', 'हफ़्ते का'],
  gc_monthly: ['Monthly', 'నెలవారీ', 'महीने का'],
  gc_subject: ['Subject', 'సబ్జెక్టు', 'विषय'],
  gc_reading: ['Reading', 'చదవడం', 'पढ़ना'],
  gc_practice: ['Practice', 'సాధన', 'अभ्यास'],
  gc_revision: ['Revision', 'పునశ్చరణ', 'दोहराना'],
  gc_skill: ['New skill', 'కొత్త నైపుణ్యం', 'नया कौशल'],
  gc_exam: ['Exam preparation', 'పరీక్ష తయారీ', 'परीक्षा की तैयारी'],
  gc_project: ['Project', 'ప్రాజెక్ట్', 'प्रोजेक्ट'],
  gs_not_started: ['Not started', 'ప్రారంభం కాలేదు', 'शुरू नहीं हुआ'],
  gs_in_progress: ['In progress', 'జరుగుతోంది', 'चल रहा है'],
  gs_completed: ['Completed', 'పూర్తయింది', 'पूरा हुआ'],
  gs_paused: ['Paused', 'ఆపారు', 'रुका हुआ'],
  gs_archived: ['Archived', 'ఆర్కైవ్ చేశారు', 'संग्रह में'],

  // calendar
  k_school: ['School diary', 'పాఠశాల డైరీ', 'स्कूल डायरी'],
  k_homework: ['Homework', 'హోంవర్క్', 'होमवर्क'],
  k_exam: ['Exams', 'పరీక్షలు', 'परीक्षाएँ'],
  k_event: ['Events', 'కార్యక్రమాలు', 'कार्यक्रम'],
  k_holiday: ['Holidays', 'సెలవులు', 'छुट्टियाँ'],
  k_journal: ['My learning diary', 'నా అభ్యాస డైరీ', 'मेरी सीखने की डायरी'],
  k_goal: ['Learning goals', 'అభ్యాస లక్ష్యాలు', 'सीखने के लक्ष्य'],
  prevMonth: ['Previous month', 'గత నెల', 'पिछला महीना'],
  nextMonth: ['Next month', 'తర్వాత నెల', 'अगला महीना'],
  today: ['Today', 'ఈ రోజు', 'आज'],
  month: ['Month', 'నెల', 'महीना'],
  week: ['Week', 'వారం', 'हफ़्ता'],
  day: ['Day', 'రోజు', 'दिन'],
  nothingThisDay: ['Nothing on this day.', 'ఈ రోజు ఏమీ లేదు.', 'इस दिन कुछ नहीं है।'],
} satisfies Record<string, Row>;

export type DiaryKey = keyof typeof S;
const COL: Record<UiLang, 0 | 1 | 2> = { English: 0, Telugu: 1, Hindi: 2 };

export function ds(lang: UiLang, key: DiaryKey | string, vars?: Record<string, string | number>): string {
  const row = (S as Record<string, Row>)[key];
  let text = row ? row[COL[lang] ?? 0] || row[0] : String(key);
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
  return text;
}
export const DIARY_STRING_KEYS = Object.keys(S) as DiaryKey[];
export const diaryStringRow = (key: DiaryKey): Row => (S as Record<string, Row>)[key];

const LOCALE: Record<UiLang, string> = { English: 'en-IN', Telugu: 'te-IN', Hindi: 'hi-IN' };
/** "12 Dec 2026" in the child's language. */
export function formatDay(day: string, lang: UiLang, withWeekday = false): string {
  const d = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', ...(withWeekday ? { weekday: 'short' } : {}) });
}
export const formatMonth = (year: number, month: number, lang: UiLang) =>
  new Date(Date.UTC(year, month - 1, 15)).toLocaleDateString(LOCALE[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const weekdayNames = (lang: UiLang) =>
  Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i, 12)).toLocaleDateString(LOCALE[lang], { weekday: 'short', timeZone: 'UTC' }));
/** An ISO instant as day + time in India. */
export function formatInstant(iso: string, lang: UiLang): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(LOCALE[lang], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
}
/** "2026-27": the June–May academic year a day falls in. */
export function academicYearOf(day: string): string {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const start = m >= 6 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}
