// Class-wise Space curriculum. The default plan per class band says which topics are
// "for your class" and what children should learn; a school can change the recommended
// topics and assign lessons per class (stored in Firestore spaceCurriculum/{school}_{grade}).
// Nothing is locked: older or curious children can open every topic.
import { ALL_LESSONS } from './lessons';
import { MISSION_LESSONS } from './missions';
import { bandIndex, L, TOPIC_IDS, type Lesson, type SpaceBand, type Text, type TopicId } from './types';

export interface BandPlan {
  band: SpaceBand;
  label: Text;
  topics: TopicId[];
  objectives: Text[];
  words: Text[];
}

export const BAND_PLANS: BandPlan[] = [
  { band: 'c1_2', label: L('Class 1–2', 'తరగతి 1–2', 'कक्षा 1–2'), topics: ['solar_system', 'planets', 'sun_stars', 'moon_satellites', 'earth_space'],
    objectives: [
      L('Know that the Sun is a star that gives light and heat.', 'సూర్యుడు వెలుగు, వేడి ఇచ్చే నక్షత్రమని తెలుసుకోవడం.', 'जानना कि सूर्य रोशनी और गर्मी देने वाला तारा है।'),
      L('Say why we have day and night.', 'పగలు, రాత్రి ఎందుకో చెప్పడం.', 'बताना कि दिन और रात क्यों होते हैं।'),
      L('Recognise Earth, the Moon and a few planets.', 'భూమి, చంద్రుడు, కొన్ని గ్రహాలను గుర్తించడం.', 'पृथ्वी, चाँद और कुछ ग्रहों को पहचानना।'),
    ],
    words: [L('Sun', 'సూర్యుడు', 'सूर्य'), L('Moon', 'చంద్రుడు', 'चाँद'), L('star', 'నక్షత్రం', 'तारा'), L('planet', 'గ్రహం', 'ग्रह')] },
  { band: 'c3_4', label: L('Class 3–4', 'తరగతి 3–4', 'कक्षा 3–4'), topics: ['solar_system', 'planets', 'moon_satellites', 'earth_space', 'missions'],
    objectives: [
      L('Name the 8 planets in order.', '8 గ్రహాలను క్రమంలో చెప్పడం.', '8 ग्रहों के नाम क्रम से बताना।'),
      L('Explain the phases of the Moon.', 'చంద్ర కళలను వివరించడం.', 'चाँद की कलाएँ समझाना।'),
      L('Tell natural from artificial satellites.', 'సహజ, కృత్రిమ ఉపగ్రహాల తేడా చెప్పడం.', 'प्राकृतिक और कृत्रिम उपग्रह का अंतर बताना।'),
    ],
    words: [L('orbit', 'కక్ష్య', 'कक्षा'), L('satellite', 'ఉపగ్రహం', 'उपग्रह'), L('phase', 'కళ', 'कला'), L('comet', 'తోకచుక్క', 'धूमकेतु')] },
  { band: 'c5_6', label: L('Class 5–6', 'తరగతి 5–6', 'कक्षा 5–6'), topics: ['solar_system', 'planets', 'sun_stars', 'earth_space', 'moon_satellites', 'missions'],
    objectives: [
      L('Compare the inner and outer planets.', 'లోపలి, బయటి గ్రహాలను పోల్చడం.', 'भीतरी और बाहरी ग्रहों की तुलना करना।'),
      L('Explain how gravity keeps planets in orbit.', 'గురుత్వం గ్రహాలను కక్ష్యలో ఎలా ఉంచుతుందో వివరించడం.', 'समझाना कि गुरुत्व ग्रहों को कक्षा में कैसे रखता है।'),
      L('Find constellations and explain seasons.', 'నక్షత్ర రాశులను గుర్తించడం, ఋతువులను వివరించడం.', 'तारामंडल पहचानना और ऋतुएँ समझाना।'),
    ],
    words: [L('gravity', 'గురుత్వం', 'गुरुत्व'), L('constellation', 'నక్షత్ర రాశి', 'तारामंडल'), L('atmosphere', 'వాతావరణం', 'वायुमंडल'), L('axis', 'అక్షం', 'धुरी')] },
  { band: 'c7_8', label: L('Class 7–8', 'తరగతి 7–8', 'कक्षा 7–8'), topics: ['sun_stars', 'galaxies', 'planets', 'moon_satellites', 'missions', 'cosmology'],
    objectives: [
      L('Describe the life cycle of stars.', 'నక్షత్రాల జీవిత చక్రాన్ని వివరించడం.', 'तारों का जीवन चक्र बताना।'),
      L('Know the kinds of galaxies.', 'గెలాక్సీల రకాలు తెలుసుకోవడం.', 'आकाशगंगाओं के प्रकार जानना।'),
      L('Explain solar activity and its effect on satellites.', 'సౌర చర్య, ఉపగ్రహాలపై దాని ప్రభావాన్ని వివరించడం.', 'सौर गतिविधि और उपग्रहों पर उसका असर समझाना।'),
    ],
    words: [L('nebula', 'నీహారిక', 'नीहारिका'), L('galaxy', 'గెలాక్సీ', 'आकाशगंगा'), L('light-year', 'కాంతి సంవత్సరం', 'प्रकाश-वर्ष'), L('solar flare', 'సౌర జ్వాల', 'सौर ज्वाला')] },
  { band: 'c9_10', label: L('Class 9–10', 'తరగతి 9–10', 'कक्षा 9–10'), topics: ['cosmology', 'galaxies', 'sun_stars', 'solar_system', 'missions'],
    objectives: [
      L('Use the law of gravitation to explain orbits.', 'కక్ష్యలను వివరించడానికి గురుత్వాకర్షణ నియమం వాడడం.', 'कक्षाएँ समझाने के लिए गुरुत्वाकर्षण नियम का उपयोग।'),
      L('Explain stellar evolution, black holes and event horizons.', 'నక్షత్ర పరిణామం, కృష్ణబిలాలు, ఈవెంట్ హొరైజన్లను వివరించడం.', 'तारकीय विकास, कृष्ण विवर और घटना क्षितिज समझाना।'),
      L('Describe the evidence for the Big Bang model and what is still unknown.', 'బిగ్ బ్యాంగ్ నమూనాకు రుజువులు, ఇంకా తెలియనివి వివరించడం.', 'बिग बैंग मॉडल के प्रमाण और जो अभी अज्ञात है, बताना।'),
    ],
    words: [L('event horizon', 'ఈవెంట్ హొరైజన్', 'घटना क्षितिज'), L('redshift', 'రెడ్‌షిఫ్ట్', 'रेडशिफ़्ट'), L('dark matter', 'డార్క్ మ్యాటర్', 'डार्क मैटर'), L('orbital velocity', 'కక్ష్య వేగం', 'कक्षीय वेग')] },
];

export const planFor = (band: SpaceBand) => BAND_PLANS.find((p) => p.band === band)!;

export const LESSONS: Lesson[] = [...ALL_LESSONS, ...MISSION_LESSONS];
export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsForTopic = (topic: TopicId) => LESSONS.filter((l) => l.topic === topic);
/** Written for this band or an earlier one (shown first); others are still open, marked "challenge". */
export const isForBand = (lesson: Lesson, band: SpaceBand) => bandIndex(lesson.minBand) <= bandIndex(band);

export interface ClassSpaceConfig { topics: TopicId[]; assigned: string[] }

/** Clean a teacher's config: known topics/lessons only, no duplicates, at most 40 assigned. */
export function cleanConfig(input: any, band: SpaceBand): ClassSpaceConfig {
  const topics = Array.isArray(input?.topics) ? [...new Set(input.topics.map(String))].filter((t): t is TopicId => (TOPIC_IDS as string[]).includes(t as string)) : planFor(band).topics;
  const assigned = Array.isArray(input?.assigned) ? [...new Set(input.assigned.map(String))].filter((id) => !!lessonById(id as string)).slice(0, 40) as string[] : [];
  return { topics: topics.length ? topics : planFor(band).topics, assigned };
}
