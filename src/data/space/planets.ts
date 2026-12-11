// The eight planets. Numbers: NASA NSSDCA Planetary Fact Sheet (distance from the Sun
// = mean orbital distance; temperature = mean temperature, for the giant planets at the
// level where the pressure equals Earth's air pressure). Moon counts: NASA Space Place
// (April 2025); new moons of Jupiter and Saturn were announced in 2026, see `moonsNote`.
import { L, SOURCES, type BandedText, type Text } from './types';

export type PlanetId = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
export const PLANET_ORDER: PlanetId[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

export interface PlanetLook {
  /** Base colours for the procedural texture (an artist's view, not a photograph). */
  colors: string[];
  /** Gas giants are drawn with bands; rocky planets with spots. */
  style: 'rocky' | 'banded' | 'earth' | 'ice';
  rings?: { inner: number; outer: number; color: string; opacity: number };
}

export interface Planet {
  id: PlanetId;
  order: number;
  name: Text;
  emoji: string;
  kind: Text;
  distanceMkm: number;
  diameterKm: number;
  /** Time to spin once (sidereal rotation), hours; negative = spins backwards. */
  rotationHours: number;
  orbitDays: number;
  meanTempC: number;
  tiltDeg: number;
  moons: number;
  moonsNote?: Text;
  surface: Text;
  atmosphere: Text;
  facts: Text[];
  text: BandedText;
  look: PlanetLook;
  /** What on the 3D model is real and what is drawn for learning. */
  observed: Text;
}

const ROCKY = L('Rocky planet', 'రాతి గ్రహం', 'चट्टानी ग्रह');
const GAS = L('Gas giant', 'వాయు మహాగ్రహం', 'गैस दानव');
const ICE = L('Ice giant', 'మంచు మహాగ్రహం', 'बर्फ़ीला दानव');
const GIANT_SURFACE = L(
  'No solid surface to stand on: gas gets thicker and hotter deeper down.',
  'నిలబడటానికి గట్టి నేల లేదు: లోపలికి వెళ్లే కొద్దీ వాయువు దట్టంగా, వేడిగా అవుతుంది.',
  'खड़े होने के लिए ठोस सतह नहीं: नीचे जाने पर गैस घनी और गर्म होती जाती है।'
);

export const PLANETS: Planet[] = [
  {
    id: 'mercury', order: 1, emoji: '⚫', kind: ROCKY,
    name: L('Mercury', 'బుధుడు', 'बुध'),
    distanceMkm: 57.9, diameterKm: 4879, rotationHours: 1407.6, orbitDays: 88.0, meanTempC: 167, tiltDeg: 0.03, moons: 0,
    surface: L('Grey rock covered with craters, like our Moon.', 'చంద్రుడిలాగే బిలాలతో నిండిన బూడిద రంగు రాయి.', 'हमारे चाँद जैसी गड्ढों से भरी भूरी चट्टान।'),
    atmosphere: L('Almost none — only a very thin layer of gas (an exosphere).', 'దాదాపు లేదు — చాలా పలుచని వాయు పొర మాత్రమే.', 'लगभग नहीं — बहुत पतली गैस की परत ही है।'),
    facts: [
      L('Mercury is the smallest planet and the closest to the Sun.', 'బుధుడు అతి చిన్న గ్రహం, సూర్యుడికి అతి దగ్గరగా ఉంటాడు.', 'बुध सबसे छोटा ग्रह है और सूर्य के सबसे पास है।'),
      L('A year on Mercury is only 88 Earth days.', 'బుధుడిపై ఒక సంవత్సరం కేవలం 88 భూమి రోజులు.', 'बुध पर एक साल सिर्फ़ 88 पृथ्वी दिनों का होता है।'),
      L('Days are very hot and nights very cold, because there is almost no air to hold heat.', 'వేడిని పట్టే గాలి లేనందున పగలు చాలా వేడి, రాత్రి చాలా చలి.', 'गर्मी रोकने को हवा नहीं, इसलिए दिन बहुत गर्म और रातें बहुत ठंडी।'),
    ],
    text: {
      c1_2: L('Mercury is a small grey planet. It is the closest planet to the Sun.', 'బుధుడు ఒక చిన్న బూడిద రంగు గ్రహం. ఇది సూర్యుడికి అతి దగ్గర గ్రహం.', 'बुध एक छोटा भूरा ग्रह है। यह सूर्य के सबसे पास का ग्रह है।'),
      c5_6: L('Mercury is the innermost planet. It goes round the Sun fastest, in 88 days, but spins very slowly. With almost no atmosphere, its temperature swings from about 430 °C by day to about −180 °C at night.', 'బుధుడు లోపలి గ్రహం. 88 రోజుల్లో సూర్యుడి చుట్టూ వేగంగా తిరుగుతాడు, కానీ తన చుట్టూ చాలా నెమ్మదిగా తిరుగుతాడు. వాతావరణం లేనందున పగలు సుమారు 430 °C, రాత్రి సుమారు −180 °C.', 'बुध सबसे भीतरी ग्रह है। यह 88 दिनों में सूर्य की परिक्रमा करता है, पर अपनी धुरी पर बहुत धीरे घूमता है। वायुमंडल न होने से दिन में लगभग 430 °C और रात में लगभग −180 °C होता है।'),
      c9_10: L('Mercury has a large iron core (about 85% of its radius) and a weak magnetic field. Its orbit is the most eccentric of the planets, and its slow rotation is locked in a 3:2 resonance with its orbit — it spins three times for every two trips round the Sun.', 'బుధుడికి పెద్ద ఇనుప కేంద్రం (వ్యాసార్ధంలో సుమారు 85%) మరియు బలహీన అయస్కాంత క్షేత్రం ఉన్నాయి. దాని కక్ష్య ఎక్కువ దీర్ఘవృత్తాకారం; సూర్యుని చుట్టూ రెండు సార్లు తిరిగే సమయంలో తన చుట్టూ మూడు సార్లు తిరుగుతుంది (3:2 అనునాదం).', 'बुध का लोहे का कोर बहुत बड़ा है (त्रिज्या का लगभग 85%) और चुंबकीय क्षेत्र कमज़ोर। इसकी कक्षा सबसे अधिक दीर्घवृत्ताकार है; सूर्य की हर दो परिक्रमाओं में यह तीन बार घूमता है (3:2 अनुनाद)।'),
    },
    look: { colors: ['#9a948c', '#6f6a64', '#b9b3aa'], style: 'rocky' },
    observed: L('Craters and grey colour are seen in spacecraft pictures (MESSENGER); the texture here is drawn by the app.', 'బిలాలు, బూడిద రంగు అంతరిక్ష నౌక చిత్రాల్లో కనిపించాయి; ఇక్కడి ఆకృతి యాప్ గీసింది.', 'गड्ढे और भूरा रंग अंतरिक्ष यान की तस्वीरों में दिखे हैं; यहाँ की बनावट ऐप ने बनाई है।'),
  },
  {
    id: 'venus', order: 2, emoji: '🟡', kind: ROCKY,
    name: L('Venus', 'శుక్రుడు', 'शुक्र'),
    distanceMkm: 108.2, diameterKm: 12104, rotationHours: -5832.5, orbitDays: 224.7, meanTempC: 464, tiltDeg: 177.4, moons: 0,
    surface: L('Hot volcanic plains and mountains, hidden under clouds.', 'మేఘాల కింద దాగిన వేడి అగ్నిపర్వత మైదానాలు, పర్వతాలు.', 'बादलों के नीचे छिपे गर्म ज्वालामुखी मैदान और पहाड़।'),
    atmosphere: L('Very thick carbon dioxide with clouds of sulfuric acid.', 'సల్ఫ్యూరిక్ ఆమ్ల మేఘాలతో చాలా దట్టమైన కార్బన్ డయాక్సైడ్.', 'सल्फ़्यूरिक अम्ल के बादलों वाली बहुत घनी कार्बन डाइऑक्साइड।'),
    facts: [
      L('Venus is the hottest planet, even though Mercury is closer to the Sun.', 'బుధుడు దగ్గరగా ఉన్నా, శుక్రుడే అత్యంత వేడి గ్రహం.', 'बुध पास होते हुए भी शुक्र सबसे गर्म ग्रह है।'),
      L('Venus spins backwards compared with most planets.', 'చాలా గ్రహాలతో పోలిస్తే శుక్రుడు వ్యతిరేక దిశలో తిరుగుతుంది.', 'ज़्यादातर ग्रहों की तुलना में शुक्र उल्टी दिशा में घूमता है।'),
      L('It is the brightest planet in our night sky, often seen near sunrise or sunset.', 'రాత్రి ఆకాశంలో అత్యంత ప్రకాశవంతమైన గ్రహం, తరచుగా సూర్యోదయం/సూర్యాస్తమయం దగ్గర కనిపిస్తుంది.', 'रात के आकाश में सबसे चमकीला ग्रह, अक्सर सूर्योदय या सूर्यास्त के पास दिखता है।'),
    ],
    text: {
      c1_2: L('Venus is very bright in the sky. It is the hottest planet.', 'శుక్రుడు ఆకాశంలో చాలా ప్రకాశంగా కనిపిస్తుంది. ఇది అత్యంత వేడి గ్రహం.', 'शुक्र आकाश में बहुत चमकता है। यह सबसे गर्म ग्रह है।'),
      c5_6: L('Venus is almost the same size as Earth, but its thick carbon dioxide air traps heat. This is a runaway greenhouse effect, which makes it hotter than Mercury.', 'శుక్రుడు దాదాపు భూమి పరిమాణంలో ఉంటుంది, కానీ దట్టమైన కార్బన్ డయాక్సైడ్ గాలి వేడిని బంధిస్తుంది. ఈ అదుపు తప్పిన హరితగృహ ప్రభావం వల్ల బుధుడి కంటే వేడిగా ఉంటుంది.', 'शुक्र लगभग पृथ्वी जितना बड़ा है, पर उसकी घनी कार्बन डाइऑक्साइड हवा गर्मी रोक लेती है। इस बेकाबू ग्रीनहाउस प्रभाव से यह बुध से भी गर्म है।'),
      c9_10: L('Pressure at Venus\'s surface is about 92 times Earth\'s. Its day (243 Earth days to spin once) is longer than its year (225 days), and it rotates retrograde. Radar from orbiters like Magellan mapped volcanoes beneath the clouds.', 'శుక్రుడి ఉపరితల పీడనం భూమి కంటే సుమారు 92 రెట్లు. తన చుట్టూ తిరగడానికి 243 రోజులు, సూర్యుని చుట్టూ 225 రోజులు — రోజు సంవత్సరం కంటే పొడవు; తిరుగుడు వ్యతిరేక దిశ. మాగెలాన్ రాడార్ మేఘాల కింద అగ్నిపర్వతాలను చిత్రించింది.', 'शुक्र की सतह पर दबाव पृथ्वी से लगभग 92 गुना है। इसका दिन (243 पृथ्वी दिन) इसके साल (225 दिन) से लंबा है और घूर्णन उल्टा है। मैगलन यान के रडार ने बादलों के नीचे ज्वालामुखियों का नक्शा बनाया।'),
    },
    look: { colors: ['#e8cf96', '#d9b26b', '#f1e0b6'], style: 'banded' },
    observed: L('We see only the cloud tops in visible light; the surface is known from radar maps.', 'కంటికి మేఘాల పైభాగమే కనిపిస్తుంది; ఉపరితలం రాడార్ పటాల ద్వారా తెలిసింది.', 'आँख से केवल बादलों का ऊपरी भाग दिखता है; सतह रडार नक्शों से जानी गई है।'),
  },
  {
    id: 'earth', order: 3, emoji: '🌍', kind: ROCKY,
    name: L('Earth', 'భూమి', 'पृथ्वी'),
    distanceMkm: 149.6, diameterKm: 12756, rotationHours: 23.9, orbitDays: 365.2, meanTempC: 15, tiltDeg: 23.4, moons: 1,
    surface: L('Oceans cover about 71% of the surface; the rest is land.', 'ఉపరితలంలో సుమారు 71% సముద్రాలు; మిగిలినది భూమి.', 'सतह का लगभग 71% भाग महासागर है; बाकी ज़मीन।'),
    atmosphere: L('Mostly nitrogen (78%) and oxygen (21%).', 'ఎక్కువగా నైట్రోజన్ (78%), ఆక్సిజన్ (21%).', 'ज़्यादातर नाइट्रोजन (78%) और ऑक्सीजन (21%)।'),
    facts: [
      L('Earth is the only planet known to have life.', 'జీవం ఉన్నట్లు తెలిసిన ఏకైక గ్రహం భూమి.', 'पृथ्वी अकेला ग्रह है जहाँ जीवन ज्ञात है।'),
      L('Earth has liquid water on its surface.', 'భూమి ఉపరితలంపై ద్రవ నీరు ఉంది.', 'पृथ्वी की सतह पर तरल पानी है।'),
      L('Earth\'s tilt of 23.4° gives us seasons.', 'భూమి 23.4° వంపు వల్ల ఋతువులు వస్తాయి.', 'पृथ्वी के 23.4° झुकाव से ऋतुएँ बनती हैं।'),
    ],
    text: {
      c1_2: L('Earth is our home. It has air, water, plants and animals.', 'భూమి మన ఇల్లు. ఇక్కడ గాలి, నీరు, మొక్కలు, జంతువులు ఉన్నాయి.', 'पृथ्वी हमारा घर है। यहाँ हवा, पानी, पेड़-पौधे और जानवर हैं।'),
      c5_6: L('Earth spins once a day, which gives day and night, and goes round the Sun once a year. Its air protects us and keeps temperatures right for liquid water.', 'భూమి రోజుకు ఒకసారి తన చుట్టూ తిరుగుతుంది — పగలు, రాత్రి వస్తాయి — మరియు సంవత్సరానికి ఒకసారి సూర్యుడి చుట్టూ తిరుగుతుంది. గాలి మనల్ని రక్షించి, నీరు ద్రవంగా ఉండేలా ఉష్ణోగ్రతను ఉంచుతుంది.', 'पृथ्वी दिन में एक बार घूमती है जिससे दिन-रात होते हैं, और साल में एक बार सूर्य की परिक्रमा करती है। हवा हमें बचाती है और तापमान को तरल पानी के लायक रखती है।'),
      c9_10: L('Earth is the densest planet. Its molten iron outer core makes a magnetic field that deflects much of the solar wind, and plate tectonics recycles its crust. Its average distance from the Sun defines 1 astronomical unit (AU).', 'భూమి అత్యంత సాంద్రత గల గ్రహం. కరిగిన ఇనుప బయటి కేంద్రం అయస్కాంత క్షేత్రాన్ని సృష్టించి సౌర గాలిని మళ్లిస్తుంది; ఫలకాల కదలిక పైపొరను మారుస్తుంది. సూర్యుడి నుంచి సగటు దూరమే 1 ఖగోళ ప్రమాణం (AU).', 'पृथ्वी सबसे घना ग्रह है। पिघला लोहे का बाहरी कोर चुंबकीय क्षेत्र बनाता है जो सौर हवा को मोड़ता है, और प्लेट विवर्तनिकी पपड़ी को बदलती रहती है। सूर्य से इसकी औसत दूरी 1 खगोलीय इकाई (AU) है।'),
    },
    look: { colors: ['#2b6cb0', '#2f855a', '#c6a96b', '#ffffff'], style: 'earth' },
    observed: L('Continents and clouds are painted by the app to look like photos from space; they are simplified.', 'ఖండాలు, మేఘాలు అంతరిక్ష ఫోటోల్లా కనిపించేలా యాప్ గీసింది; ఇవి సరళీకృతం.', 'महाद्वीप और बादल अंतरिक्ष की तस्वीरों जैसे ऐप ने बनाए हैं; ये सरलीकृत हैं।'),
  },
  {
    id: 'mars', order: 4, emoji: '🔴', kind: ROCKY,
    name: L('Mars', 'అంగారకుడు', 'मंगल'),
    distanceMkm: 228.0, diameterKm: 6792, rotationHours: 24.6, orbitDays: 687.0, meanTempC: -65, tiltDeg: 25.2, moons: 2,
    surface: L('Red dusty rocks, huge volcanoes, canyons and ice at the poles.', 'ఎర్రటి దుమ్ము రాళ్లు, పెద్ద అగ్నిపర్వతాలు, లోయలు, ధ్రువాల వద్ద మంచు.', 'लाल धूल भरी चट्टानें, विशाल ज्वालामुखी, घाटियाँ और ध्रुवों पर बर्फ़।'),
    atmosphere: L('Thin carbon dioxide — far too thin to breathe.', 'పలుచని కార్బన్ డయాక్సైడ్ — శ్వాసకు సరిపోదు.', 'पतली कार्बन डाइऑक्साइड — साँस लेने लायक नहीं।'),
    facts: [
      L('Mars looks red because of iron oxide (rust) in its dust.', 'దుమ్ములోని ఐరన్ ఆక్సైడ్ (తుప్పు) వల్ల అంగారకుడు ఎర్రగా కనిపిస్తాడు.', 'धूल में आयरन ऑक्साइड (जंग) के कारण मंगल लाल दिखता है।'),
      L('Olympus Mons on Mars is the tallest known volcano in the solar system.', 'అంగారకుడిపై ఒలింపస్ మోన్స్ సౌరకుటుంబంలో అతి ఎత్తైన అగ్నిపర్వతం.', 'मंगल का ओलंपस मॉन्स सौरमंडल का सबसे ऊँचा ज्ञात ज्वालामुखी है।'),
      L('Mars has two small moons, Phobos and Deimos.', 'అంగారకుడికి ఫోబోస్, డీమోస్ అనే రెండు చిన్న ఉపగ్రహాలు.', 'मंगल के दो छोटे चाँद हैं, फ़ोबोस और डीमोस।'),
    ],
    text: {
      c1_2: L('Mars is the red planet. It is cold and dusty.', 'అంగారకుడు ఎర్ర గ్రహం. ఇది చల్లగా, దుమ్ముగా ఉంటుంది.', 'मंगल लाल ग्रह है। यह ठंडा और धूल भरा है।'),
      c5_6: L('A day on Mars is a little longer than ours, and it has seasons because it is tilted like Earth. Rovers have found signs that water once flowed there.', 'అంగారకుడిపై రోజు మనదానికంటే కొంచెం పొడవు; భూమిలా వంగి ఉండటంవల్ల ఋతువులు ఉంటాయి. ఒకప్పుడు అక్కడ నీరు ప్రవహించిన ఆనవాళ్లను రోవర్లు కనుగొన్నాయి.', 'मंगल का दिन हमारे दिन से थोड़ा लंबा है, और पृथ्वी जैसे झुकाव से वहाँ ऋतुएँ होती हैं। रोवरों को वहाँ कभी पानी बहने के संकेत मिले हैं।'),
      c9_10: L('Mars has lost most of its early atmosphere. Orbiters, including India\'s Mars Orbiter Mission (2013–2022), and rovers such as Curiosity and Perseverance study its climate history and whether it ever had microbial life — that question is still open.', 'అంగారకుడు తన తొలి వాతావరణంలో చాలా భాగం కోల్పోయాడు. భారత మార్స్ ఆర్బిటర్ మిషన్ (2013–2022) సహా కక్ష్యా నౌకలు, క్యూరియాసిటీ, పర్సివియరెన్స్ రోవర్లు దాని వాతావరణ చరిత్రను, ఎప్పుడైనా సూక్ష్మజీవులు ఉన్నాయా అనేది అధ్యయనం చేస్తున్నాయి — ఆ ప్రశ్నకు జవాబు ఇంకా తెలియదు.', 'मंगल ने अपना शुरुआती वायुमंडल ज़्यादातर खो दिया है। भारत के मंगलयान (2013–2022) सहित परिक्रमा यान और क्यूरियोसिटी, पर्सिवियरेंस रोवर इसके जलवायु इतिहास और कभी सूक्ष्म जीवन होने की संभावना की जाँच करते हैं — यह प्रश्न अभी खुला है।'),
    },
    look: { colors: ['#c1440e', '#8b3a1a', '#e07b4a', '#f2f2f2'], style: 'rocky' },
    observed: L('Red colour, polar caps and dark areas are observed; the exact pattern here is drawn.', 'ఎర్ర రంగు, ధ్రువ మంచు, ముదురు ప్రాంతాలు గమనించబడ్డాయి; ఇక్కడి నమూనా గీసినది.', 'लाल रंग, ध्रुवीय बर्फ़ और गहरे हिस्से देखे गए हैं; यहाँ का पैटर्न बनाया गया है।'),
  },
  {
    id: 'jupiter', order: 5, emoji: '🟠', kind: GAS,
    name: L('Jupiter', 'బృహస్పతి', 'बृहस्पति'),
    distanceMkm: 778.5, diameterKm: 142984, rotationHours: 9.9, orbitDays: 4331, meanTempC: -110, tiltDeg: 3.1, moons: 95,
    moonsNote: L('NASA count (April 2025). Reports of 2026 announcements give more (about 115); counts change as new moons are confirmed.', 'NASA లెక్క (ఏప్రిల్ 2025). 2026 ప్రకటనల ప్రకారం ఇంకా ఎక్కువ (సుమారు 115); కొత్త ఉపగ్రహాలు నిర్ధారణ అయినప్పుడు లెక్క మారుతుంది.', 'NASA गिनती (अप्रैल 2025)। 2026 की घोषणाओं के अनुसार और अधिक (लगभग 115); नए चाँद पक्के होने पर गिनती बदलती है।'),
    surface: GIANT_SURFACE,
    atmosphere: L('Mostly hydrogen and helium, with colourful cloud bands.', 'ఎక్కువగా హైడ్రోజన్, హీలియం; రంగుల మేఘ పట్టీలు.', 'ज़्यादातर हाइड्रोजन और हीलियम, रंगीन बादल पट्टियों के साथ।'),
    facts: [
      L('Jupiter is the biggest planet — more than 1,300 Earths could fit inside.', 'బృహస్పతి అతిపెద్ద గ్రహం — దీనిలో 1,300 కంటే ఎక్కువ భూములు పడతాయి.', 'बृहस्पति सबसे बड़ा ग्रह है — इसमें 1,300 से ज़्यादा पृथ्वियाँ समा सकती हैं।'),
      L('The Great Red Spot is a giant storm bigger than Earth.', 'గ్రేట్ రెడ్ స్పాట్ భూమి కంటే పెద్ద తుఫాను.', 'ग्रेट रेड स्पॉट पृथ्वी से बड़ा एक विशाल तूफ़ान है।'),
      L('Jupiter spins fastest of all planets: a day is under 10 hours.', 'అన్ని గ్రహాల కంటే వేగంగా తిరుగుతుంది: రోజు 10 గంటల కంటే తక్కువ.', 'बृहस्पति सबसे तेज़ घूमता है: इसका दिन 10 घंटे से कम है।'),
    ],
    text: {
      c1_2: L('Jupiter is the biggest planet. It has stripes and a big red spot.', 'బృహస్పతి అతిపెద్ద గ్రహం. దానిపై చారలు, పెద్ద ఎర్ర మచ్చ ఉన్నాయి.', 'बृहस्पति सबसे बड़ा ग्रह है। उस पर धारियाँ और एक बड़ा लाल धब्बा है।'),
      c5_6: L('Jupiter is a gas giant made mostly of hydrogen and helium. Its four largest moons — Io, Europa, Ganymede and Callisto — were seen by Galileo in 1610.', 'బృహస్పతి ఎక్కువగా హైడ్రోజన్, హీలియంతో ఉన్న వాయు మహాగ్రహం. దాని నాలుగు పెద్ద ఉపగ్రహాలు — అయో, యూరోపా, గానిమీడ్, కాలిస్టో — 1610లో గెలీలియో చూశాడు.', 'बृहस्पति ज़्यादातर हाइड्रोजन और हीलियम से बना गैस दानव है। इसके चार बड़े चाँद — आयो, यूरोपा, गैनिमीड और कैलिस्टो — 1610 में गैलीलियो ने देखे।'),
      c9_10: L('Jupiter\'s mass is more than twice that of all other planets combined. Its strong gravity shaped the asteroid belt, and Europa may hide a liquid-water ocean under its ice — a main target of missions such as Europa Clipper and ESA\'s JUICE.', 'బృహస్పతి ద్రవ్యరాశి మిగతా గ్రహాలన్నీ కలిపిన దానికి రెండింతల కంటే ఎక్కువ. దాని గురుత్వం గ్రహశకల పట్టీని రూపొందించింది; యూరోపా మంచు కింద ద్రవ నీటి సముద్రం ఉండవచ్చు — యూరోపా క్లిప్పర్, ESA JUICE లక్ష్యం.', 'बृहस्पति का द्रव्यमान बाकी सभी ग्रहों के कुल से दोगुने से ज़्यादा है। इसके गुरुत्व ने क्षुद्रग्रह पट्टी को आकार दिया, और यूरोपा की बर्फ़ के नीचे तरल पानी का महासागर हो सकता है — यूरोपा क्लिपर और ESA JUICE इसके लक्ष्य हैं।'),
    },
    look: { colors: ['#d8b48a', '#b07d4f', '#efe0c8', '#c26b3c'], style: 'banded' },
    observed: L('Bands and the Great Red Spot are observed; their exact shapes here are drawn and simplified.', 'పట్టీలు, గ్రేట్ రెడ్ స్పాట్ గమనించినవే; ఇక్కడి ఆకారాలు సరళీకృతంగా గీసినవి.', 'पट्टियाँ और ग्रेट रेड स्पॉट देखे गए हैं; यहाँ के आकार सरल करके बनाए गए हैं।'),
  },
  {
    id: 'saturn', order: 6, emoji: '🪐', kind: GAS,
    name: L('Saturn', 'శని', 'शनि'),
    distanceMkm: 1432.0, diameterKm: 120536, rotationHours: 10.7, orbitDays: 10747, meanTempC: -140, tiltDeg: 26.7, moons: 274,
    moonsNote: L('NASA count (April 2025). Reports of 2026 announcements give more (about 292); counts change as new moons are confirmed.', 'NASA లెక్క (ఏప్రిల్ 2025). 2026 ప్రకటనల ప్రకారం ఇంకా ఎక్కువ (సుమారు 292); కొత్తవి నిర్ధారణ అయినప్పుడు లెక్క మారుతుంది.', 'NASA गिनती (अप्रैल 2025)। 2026 की घोषणाओं के अनुसार और अधिक (लगभग 292); नए पक्के होने पर गिनती बदलती है।'),
    surface: GIANT_SURFACE,
    atmosphere: L('Mostly hydrogen and helium, with pale yellow bands.', 'ఎక్కువగా హైడ్రోజన్, హీలియం; లేత పసుపు పట్టీలు.', 'ज़्यादातर हाइड्रोजन और हीलियम, हल्की पीली पट्टियाँ।'),
    facts: [
      L('Saturn\'s rings are made of countless pieces of ice and rock.', 'శని వలయాలు లెక్కలేనన్ని మంచు, రాతి ముక్కలతో ఏర్పడ్డాయి.', 'शनि के छल्ले अनगिनत बर्फ़ और चट्टान के टुकड़ों से बने हैं।'),
      L('Saturn is less dense than water.', 'శని నీటి కంటే తక్కువ సాంద్రత కలది.', 'शनि का घनत्व पानी से कम है।'),
      L('Its moon Titan has a thick atmosphere and lakes of liquid methane.', 'దాని ఉపగ్రహం టైటాన్‌కు దట్టమైన వాతావరణం, ద్రవ మీథేన్ సరస్సులు ఉన్నాయి.', 'इसके चाँद टाइटन पर घना वायुमंडल और तरल मीथेन की झीलें हैं।'),
    ],
    text: {
      c1_2: L('Saturn has beautiful rings around it.', 'శని చుట్టూ అందమైన వలయాలు ఉన్నాయి.', 'शनि के चारों ओर सुंदर छल्ले हैं।'),
      c5_6: L('Saturn is the second-biggest planet. Its bright rings are wide but very thin, made of ice and rock pieces from dust-sized to house-sized.', 'శని రెండో అతిపెద్ద గ్రహం. దాని ప్రకాశవంతమైన వలయాలు వెడల్పుగా కానీ చాలా పలుచగా ఉంటాయి; దుమ్ము నుంచి ఇంత పెద్ద ముక్కల వరకు మంచు, రాళ్లు.', 'शनि दूसरा सबसे बड़ा ग्रह है। इसके चमकीले छल्ले चौड़े पर बहुत पतले हैं, धूल से लेकर घर जितने बड़े बर्फ़-चट्टान के टुकड़ों से बने।'),
      c9_10: L('The Cassini spacecraft (2004–2017) found water-ice jets from the moon Enceladus, pointing to an ocean below its crust. How old the rings are is still debated by scientists.', 'కాసిని నౌక (2004–2017) ఎన్సెలాడస్ ఉపగ్రహం నుండి నీటి మంచు జెట్లను కనుగొంది — పైపొర కింద సముద్రం ఉందని సూచన. వలయాల వయసుపై శాస్త్రవేత్తల్లో ఇంకా చర్చ ఉంది.', 'कैसिनी यान (2004–2017) ने चाँद एन्सेलाडस से पानी-बर्फ़ की धाराएँ पाईं, जो सतह के नीचे महासागर का संकेत हैं। छल्लों की उम्र पर वैज्ञानिकों में अभी बहस है।'),
    },
    look: { colors: ['#e3cf9e', '#c9a96e', '#f1e6c8'], style: 'banded', rings: { inner: 1.25, outer: 2.25, color: '#d8c49a', opacity: 0.75 } },
    observed: L('The rings and bands are observed; ring widths here are to scale with the planet, the texture is drawn.', 'వలయాలు, పట్టీలు గమనించినవే; వలయ వెడల్పు గ్రహానికి తగిన స్కేల్‌లో, ఆకృతి గీసినది.', 'छल्ले और पट्टियाँ देखी गई हैं; छल्लों की चौड़ाई ग्रह के अनुपात में है, बनावट बनाई गई है।'),
  },
  {
    id: 'uranus', order: 7, emoji: '🔵', kind: ICE,
    name: L('Uranus', 'యురేనస్', 'अरुण (यूरेनस)'),
    distanceMkm: 2867.0, diameterKm: 51118, rotationHours: -17.2, orbitDays: 30589, meanTempC: -195, tiltDeg: 97.8, moons: 28,
    surface: GIANT_SURFACE,
    atmosphere: L('Hydrogen, helium and methane — methane makes it blue-green.', 'హైడ్రోజన్, హీలియం, మీథేన్ — మీథేన్ వల్ల నీలి-ఆకుపచ్చ రంగు.', 'हाइड्रोजन, हीलियम और मीथेन — मीथेन से नीला-हरा रंग।'),
    facts: [
      L('Uranus spins on its side, tilted about 98°.', 'యురేనస్ సుమారు 98° వంగి, పక్కకు ఒరిగి తిరుగుతుంది.', 'यूरेनस लगभग 98° झुककर करवट के बल घूमता है।'),
      L('It was the first planet found with a telescope (William Herschel, 1781).', 'దూరదర్శినితో కనుగొన్న మొదటి గ్రహం (విలియం హెర్షెల్, 1781).', 'दूरबीन से खोजा गया पहला ग्रह (विलियम हर्शेल, 1781)।'),
      L('It has faint dark rings.', 'దానికి మసక చీకటి వలయాలు ఉన్నాయి.', 'इसके धुंधले गहरे छल्ले हैं।'),
    ],
    text: {
      c1_2: L('Uranus is a blue-green planet that rolls on its side.', 'యురేనస్ పక్కకు ఒరిగి తిరిగే నీలి-ఆకుపచ్చ గ్రహం.', 'यूरेनस नीला-हरा ग्रह है जो करवट के बल घूमता है।'),
      c5_6: L('Uranus is an ice giant: below its air is a thick mix of water, ammonia and methane ices. Its tilt means each pole gets about 42 years of sunlight, then 42 years of darkness.', 'యురేనస్ మంచు మహాగ్రహం: గాలి కింద నీరు, అమ్మోనియా, మీథేన్ మంచుల దట్టమైన మిశ్రమం. వంపు వల్ల ప్రతి ధ్రువానికి సుమారు 42 ఏళ్లు వెలుగు, తర్వాత 42 ఏళ్లు చీకటి.', 'यूरेनस बर्फ़ीला दानव है: हवा के नीचे पानी, अमोनिया और मीथेन बर्फ़ का घना मिश्रण है। झुकाव के कारण हर ध्रुव पर लगभग 42 साल रोशनी, फिर 42 साल अंधेरा रहता है।'),
      c9_10: L('Only one spacecraft, Voyager 2 (1986), has visited Uranus. Why it is tilted so far is not known for sure; a giant collision long ago is one leading idea.', 'ఒక్క వాయేజర్ 2 (1986) మాత్రమే యురేనస్‌ను సందర్శించింది. ఇంత ఎందుకు వంగిందో ఖచ్చితంగా తెలియదు; చాలా కాలం క్రితం పెద్ద ఢీకొనడం ఒక ప్రధాన ఆలోచన.', 'केवल वॉयेजर 2 (1986) यूरेनस तक गया है। यह इतना क्यों झुका है, पक्का पता नहीं; बहुत पहले एक बड़ी टक्कर एक प्रमुख विचार है।'),
    },
    look: { colors: ['#9fd8de', '#7cc4cc', '#c3ecef'], style: 'ice', rings: { inner: 1.6, outer: 2.0, color: '#7a8a90', opacity: 0.35 } },
    observed: L('Its smooth blue-green colour is observed; the faint rings are drawn brighter so you can see them.', 'దాని నునుపైన నీలి-ఆకుపచ్చ రంగు గమనించినదే; మసక వలయాలను కనిపించేలా ప్రకాశంగా గీశాం.', 'इसका चिकना नीला-हरा रंग देखा गया है; धुंधले छल्लों को दिखाने के लिए चमकीला बनाया है।'),
  },
  {
    id: 'neptune', order: 8, emoji: '🔷', kind: ICE,
    name: L('Neptune', 'నెప్ట్యూన్', 'वरुण (नेपच्यून)'),
    distanceMkm: 4515.0, diameterKm: 49528, rotationHours: 16.1, orbitDays: 59800, meanTempC: -200, tiltDeg: 28.3, moons: 16,
    surface: GIANT_SURFACE,
    atmosphere: L('Hydrogen, helium and methane, with the fastest winds measured on any planet.', 'హైడ్రోజన్, హీలియం, మీథేన్; ఏ గ్రహం మీదైనా కొలిచిన వేగవంతమైన గాలులు.', 'हाइड्रोजन, हीलियम और मीथेन; किसी भी ग्रह पर मापी गई सबसे तेज़ हवाएँ।'),
    facts: [
      L('Neptune is the farthest planet from the Sun.', 'నెప్ట్యూన్ సూర్యుడికి అతి దూరమైన గ్రహం.', 'नेपच्यून सूर्य से सबसे दूर का ग्रह है।'),
      L('It was found in 1846 by using maths before anyone saw it.', '1846లో ఎవరూ చూడకముందే గణితంతో కనుగొన్నారు.', '1846 में किसी के देखने से पहले गणित से खोजा गया।'),
      L('One trip round the Sun takes about 165 Earth years.', 'సూర్యుడి చుట్టూ ఒకసారి తిరగడానికి సుమారు 165 భూ సంవత్సరాలు.', 'सूर्य की एक परिक्रमा में लगभग 165 पृथ्वी वर्ष लगते हैं।'),
    ],
    text: {
      c1_2: L('Neptune is a deep blue planet, very far and very cold.', 'నెప్ట్యూన్ ముదురు నీలి గ్రహం, చాలా దూరంగా, చాలా చల్లగా ఉంటుంది.', 'नेपच्यून गहरा नीला ग्रह है, बहुत दूर और बहुत ठंडा।'),
      c5_6: L('Neptune is an ice giant like Uranus. Its winds can blow faster than 2,000 km/h. Its largest moon, Triton, goes round it backwards.', 'నెప్ట్యూన్ యురేనస్‌లాగే మంచు మహాగ్రహం. గాలులు గంటకు 2,000 కి.మీ. కంటే వేగంగా వీస్తాయి. అతిపెద్ద ఉపగ్రహం ట్రైటాన్ వ్యతిరేక దిశలో తిరుగుతుంది.', 'नेपच्यून यूरेनस जैसा बर्फ़ीला दानव है। इसकी हवाएँ 2,000 किमी/घंटा से तेज़ चल सकती हैं। इसका सबसे बड़ा चाँद ट्राइटन उल्टी दिशा में घूमता है।'),
      c9_10: L('Small changes in Uranus\'s orbit led Urbain Le Verrier and John Couch Adams to predict Neptune; Johann Galle then found it. Triton\'s backward orbit suggests it was captured from the Kuiper Belt.', 'యురేనస్ కక్ష్యలో చిన్న మార్పుల ఆధారంగా లె వెరియర్, ఆడమ్స్ నెప్ట్యూన్‌ను ఊహించారు; తర్వాత గాల్ దాన్ని కనుగొన్నాడు. ట్రైటాన్ వ్యతిరేక కక్ష్య అది కైపర్ పట్టీ నుంచి పట్టుబడిందని సూచిస్తుంది.', 'यूरेनस की कक्षा के छोटे बदलावों से ले वेरिए और एडम्स ने नेपच्यून का अनुमान लगाया; फिर गाले ने इसे खोजा। ट्राइटन की उल्टी कक्षा बताती है कि यह कुइपर पट्टी से पकड़ा गया था।'),
    },
    look: { colors: ['#3f63d8', '#2b48b0', '#6d8ef0'], style: 'ice' },
    observed: L('Its blue colour and dark storms were seen by Voyager 2 and telescopes; the texture is drawn.', 'దాని నీలి రంగు, చీకటి తుఫానులు వాయేజర్ 2, దూరదర్శినులు చూశాయి; ఆకృతి గీసినది.', 'इसका नीला रंग और गहरे तूफ़ान वॉयेजर 2 और दूरबीनों ने देखे; बनावट बनाई गई है।'),
  },
];

export const PLANET_SOURCE = SOURCES.nasaFacts;
export const MOON_SOURCE = SOURCES.nasaMoons;
export const planetById = (id: string) => PLANETS.find((p) => p.id === id);

/** A day on the planet in a child-friendly unit. */
export function rotationLabel(hours: number): { value: number; unit: 'hours' | 'days'; backwards: boolean } {
  const h = Math.abs(hours);
  return h > 72 ? { value: Math.round((h / 24) * 10) / 10, unit: 'days', backwards: hours < 0 } : { value: Math.round(h * 10) / 10, unit: 'hours', backwards: hours < 0 };
}
export function orbitLabel(days: number): { value: number; unit: 'days' | 'years' } {
  return days > 800 ? { value: Math.round((days / 365.25) * 10) / 10, unit: 'years' } : { value: Math.round(days * 10) / 10, unit: 'days' };
}
/** Distance in astronomical units (Earth = 1). */
export const toAU = (mkm: number) => Math.round((mkm / 149.6) * 100) / 100;
