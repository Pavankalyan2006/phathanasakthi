// Space missions and astronauts. Only well-documented facts; for missions that may still be
// running, `status` says what was last known and `statusAsOf` when. No pictures are
// bundled: the app draws simple icons instead of using agency photographs.
import { L, SOURCES, type CheckQuestion, type Lesson, type Source, type Text } from './types';

export type Agency = 'ISRO' | 'NASA' | 'ESA' | 'Roscosmos/USSR' | 'NASA/ESA/CSA' | 'International';
export type MissionKind = 'first' | 'human' | 'station' | 'moon' | 'mars' | 'robotic' | 'telescope' | 'sun';

export interface Mission {
  id: string;
  name: string;
  agency: Agency;
  year: number;
  kind: MissionKind;
  emoji: string;
  india?: boolean;
  objective: Text;
  result: Text;
  status: Text;
  statusAsOf: string;
  source: Source;
}

const ENDED = (t: string, te: string, hi: string) => L(t, te, hi);

export const MISSIONS: Mission[] = [
  { id: 'sputnik1', name: 'Sputnik 1', agency: 'Roscosmos/USSR', year: 1957, kind: 'first', emoji: '📡', source: SOURCES.nasaMissions, statusAsOf: '1958',
    objective: L('First artificial satellite to orbit Earth.', 'భూమి చుట్టూ తిరిగిన మొదటి కృత్రిమ ఉపగ్రహం.', 'पृथ्वी की परिक्रमा करने वाला पहला कृत्रिम उपग्रह।'),
    result: L('Sent radio beeps for 21 days and started the Space Age.', '21 రోజులు రేడియో సంకేతాలు పంపి అంతరిక్ష యుగాన్ని మొదలుపెట్టింది.', '21 दिन रेडियो संकेत भेजे और अंतरिक्ष युग शुरू किया।'),
    status: ENDED('Ended: burned up in the atmosphere in January 1958.', 'ముగిసింది: జనవరి 1958లో వాతావరణంలో కాలిపోయింది.', 'समाप्त: जनवरी 1958 में वायुमंडल में जल गया।') },
  { id: 'vostok1', name: 'Vostok 1', agency: 'Roscosmos/USSR', year: 1961, kind: 'human', emoji: '👨‍🚀', source: SOURCES.nasaMissions, statusAsOf: '1961',
    objective: L('First human spaceflight.', 'మొదటి మానవ అంతరిక్ష ప్రయాణం.', 'पहली मानव अंतरिक्ष उड़ान।'),
    result: L('Yuri Gagarin orbited Earth once, in 108 minutes.', 'యూరి గగారిన్ 108 నిమిషాల్లో భూమి చుట్టూ ఒకసారి తిరిగాడు.', 'यूरी गागरिन ने 108 मिनट में पृथ्वी की एक परिक्रमा की।'),
    status: ENDED('Completed on 12 April 1961.', '12 ఏప్రిల్ 1961న పూర్తయింది.', '12 अप्रैल 1961 को पूरा हुआ।') },
  { id: 'apollo11', name: 'Apollo 11', agency: 'NASA', year: 1969, kind: 'moon', emoji: '🌕', source: SOURCES.nasaMissions, statusAsOf: '1969',
    objective: L('Land people on the Moon and bring them home safely.', 'చంద్రుడిపై మనుషులను దింపి సురక్షితంగా తిరిగి తీసుకురావడం.', 'चाँद पर इंसानों को उतारना और सुरक्षित वापस लाना।'),
    result: L('Neil Armstrong and Buzz Aldrin walked on the Moon on 20–21 July 1969 and brought back Moon rocks.', 'నీల్ ఆర్మ్‌స్ట్రాంగ్, బజ్ ఆల్డ్రిన్ 20–21 జూలై 1969న చంద్రుడిపై నడిచి, చంద్ర శిలలు తెచ్చారు.', 'नील आर्मस्ट्रांग और बज़ एल्ड्रिन 20–21 जुलाई 1969 को चाँद पर चले और चाँद की चट्टानें लाए।'),
    status: ENDED('Completed in July 1969.', 'జూలై 1969లో పూర్తయింది.', 'जुलाई 1969 में पूरा हुआ।') },
  { id: 'aryabhata', name: 'Aryabhata', agency: 'ISRO', year: 1975, kind: 'first', emoji: '🛰️', india: true, source: SOURCES.isro, statusAsOf: '1992',
    objective: L('India\'s first satellite, built to learn how to make satellites and do science in space.', 'ఉపగ్రహాలు తయారు చేయడం, అంతరిక్షంలో విజ్ఞాన శాస్త్రం నేర్చుకోవడానికి భారత మొదటి ఉపగ్రహం.', 'उपग्रह बनाना और अंतरिक्ष में विज्ञान सीखने के लिए भारत का पहला उपग्रह।'),
    result: L('Launched on a Soviet rocket on 19 April 1975; named after the ancient Indian astronomer.', '19 ఏప్రిల్ 1975న సోవియట్ రాకెట్‌పై ప్రయోగించారు; ప్రాచీన భారత ఖగోళశాస్త్రజ్ఞుడి పేరు.', '19 अप्रैल 1975 को सोवियत रॉकेट से छोड़ा गया; प्राचीन भारतीय खगोलशास्त्री के नाम पर।'),
    status: ENDED('Ended: re-entered the atmosphere in 1992.', 'ముగిసింది: 1992లో వాతావరణంలోకి తిరిగి వచ్చింది.', 'समाप्त: 1992 में वायुमंडल में लौट आया।') },
  { id: 'voyager', name: 'Voyager 1 & 2', agency: 'NASA', year: 1977, kind: 'robotic', emoji: '🚀', source: SOURCES.nasaMissions, statusAsOf: '2025',
    objective: L('Fly past the giant planets and travel on into interstellar space.', 'మహాగ్రహాల పక్కగా వెళ్లి నక్షత్రాంతర అంతరిక్షంలోకి ప్రయాణించడం.', 'विशाल ग्रहों के पास से गुज़रकर अंतरतारकीय अंतरिक्ष में जाना।'),
    result: L('Voyager 2 is still the only spacecraft to visit Uranus and Neptune. Both have left the Sun\'s bubble (heliosphere).', 'యురేనస్, నెప్ట్యూన్‌ను సందర్శించిన ఏకైక నౌక ఇప్పటికీ వాయేజర్ 2. రెండూ సూర్యుడి బుడగ (హీలియోస్ఫియర్) దాటాయి.', 'यूरेनस और नेपच्यून तक जाने वाला अकेला यान अब भी वॉयेजर 2 है। दोनों सूर्य के बुलबुले (हीलियोस्फ़ियर) से बाहर निकल चुके हैं।'),
    status: L('Still sending data, with some instruments switched off to save power (last checked 2025).', 'శక్తి ఆదా కోసం కొన్ని పరికరాలు ఆపి, ఇంకా సమాచారం పంపుతున్నాయి (2025లో చూసింది).', 'बिजली बचाने को कुछ उपकरण बंद करके अब भी डेटा भेज रहे हैं (2025 की जानकारी)।') },
  { id: 'rakesh', name: 'Soyuz T-11 (Rakesh Sharma)', agency: 'Roscosmos/USSR', year: 1984, kind: 'human', emoji: '🇮🇳', india: true, source: SOURCES.isro, statusAsOf: '1984',
    objective: L('Joint Indian–Soviet flight to the Salyut 7 space station.', 'సల్యూట్ 7 అంతరిక్ష కేంద్రానికి భారత–సోవియట్ సంయుక్త ప్రయాణం.', 'साल्युत 7 अंतरिक्ष स्टेशन तक भारत–सोवियत संयुक्त उड़ान।'),
    result: L('Rakesh Sharma became the first Indian in space and did experiments including yoga in weightlessness.', 'రాకేశ్ శర్మ అంతరిక్షంలోకి వెళ్లిన మొదటి భారతీయుడు; భారరహిత స్థితిలో యోగా సహా ప్రయోగాలు చేశాడు.', 'राकेश शर्मा अंतरिक्ष में जाने वाले पहले भारतीय बने और भारहीनता में योग सहित प्रयोग किए।'),
    status: ENDED('Completed in April 1984.', 'ఏప్రిల్ 1984లో పూర్తయింది.', 'अप्रैल 1984 में पूरा हुआ।') },
  { id: 'hubble', name: 'Hubble Space Telescope', agency: 'NASA/ESA/CSA', year: 1990, kind: 'telescope', emoji: '🔭', source: SOURCES.nasaMissions, statusAsOf: '2025',
    objective: L('A telescope above the blurring air to see the universe clearly.', 'అస్పష్టం చేసే గాలికి పైన ఉండి విశ్వాన్ని స్పష్టంగా చూసే దూరదర్శిని.', 'धुंधला करने वाली हवा के ऊपर से ब्रह्मांड को साफ़ देखने वाली दूरबीन।'),
    result: L('Helped measure the expansion rate and age of the universe and showed thousands of distant galaxies.', 'విశ్వ విస్తరణ రేటు, వయసు కొలవడంలో సహాయపడింది; వేలాది దూర గెలాక్సీలను చూపించింది.', 'ब्रह्मांड की फैलाव दर और उम्र मापने में मदद की और हज़ारों दूर की आकाशगंगाएँ दिखाईं।'),
    status: L('Operating (last checked 2025). Hubble is a NASA–ESA project.', 'పనిచేస్తోంది (2025లో చూసింది). హబుల్ NASA–ESA ప్రాజెక్ట్.', 'काम कर रही है (2025 की जानकारी)। हबल NASA–ESA परियोजना है।') },
  { id: 'iss', name: 'International Space Station', agency: 'International', year: 1998, kind: 'station', emoji: '🏠', source: SOURCES.nasaMissions, statusAsOf: '2025',
    objective: L('A home and laboratory in orbit, built by the USA, Russia, Europe, Japan and Canada.', 'అమెరికా, రష్యా, యూరప్, జపాన్, కెనడా నిర్మించిన కక్ష్యలోని ఇల్లు, ప్రయోగశాల.', 'अमेरिका, रूस, यूरोप, जापान और कनाडा द्वारा बना कक्षा में घर और प्रयोगशाला।'),
    result: L('People have lived on board without a break since November 2000. It circles Earth about every 90 minutes.', 'నవంబర్ 2000 నుంచి విరామం లేకుండా మనుషులు ఉంటున్నారు. సుమారు ప్రతి 90 నిమిషాలకు భూమి చుట్టూ తిరుగుతుంది.', 'नवंबर 2000 से लगातार लोग इसमें रह रहे हैं। यह लगभग हर 90 मिनट में पृथ्वी की परिक्रमा करता है।'),
    status: L('Crewed and operating (last checked 2025).', 'సిబ్బందితో పనిచేస్తోంది (2025లో చూసింది).', 'चालक दल के साथ काम कर रहा है (2025 की जानकारी)।') },
  { id: 'cassini', name: 'Cassini–Huygens', agency: 'NASA/ESA/CSA', year: 1997, kind: 'robotic', emoji: '🪐', source: SOURCES.nasaMissions, statusAsOf: '2017',
    objective: L('Study Saturn, its rings and moons; land the Huygens probe on Titan.', 'శని, వలయాలు, ఉపగ్రహాల అధ్యయనం; హ్యూజెన్స్‌ను టైటాన్‌పై దింపడం.', 'शनि, छल्लों और चाँदों का अध्ययन; ह्यूजेंस को टाइटन पर उतारना।'),
    result: L('Found jets of water ice from Enceladus; Huygens landed on Titan in 2005.', 'ఎన్సెలాడస్ నుంచి నీటి మంచు జెట్లు కనుగొంది; హ్యూజెన్స్ 2005లో టైటాన్‌పై దిగింది.', 'एन्सेलाडस से पानी-बर्फ़ की धाराएँ पाईं; ह्यूजेंस 2005 में टाइटन पर उतरा।'),
    status: ENDED('Ended on purpose by diving into Saturn in September 2017.', 'సెప్టెంబర్ 2017లో శనిలోకి దూకించి ఉద్దేశపూర్వకంగా ముగించారు.', 'सितंबर 2017 में जानबूझकर शनि में गिराकर समाप्त किया।') },
  { id: 'chandrayaan1', name: 'Chandrayaan-1', agency: 'ISRO', year: 2008, kind: 'moon', emoji: '🌙', india: true, source: SOURCES.isro, statusAsOf: '2009',
    objective: L('India\'s first mission to the Moon: map its surface and minerals.', 'చంద్రుడికి భారత మొదటి మిషన్: ఉపరితలం, ఖనిజాల పటం.', 'चाँद पर भारत का पहला मिशन: सतह और खनिजों का नक्शा।'),
    result: L('With NASA\'s instrument on board, found signs of water molecules on the Moon\'s surface.', 'దానిపై ఉన్న NASA పరికరంతో చంద్రుడి ఉపరితలంపై నీటి అణువుల ఆనవాళ్లు కనుగొంది.', 'उस पर लगे NASA उपकरण से चाँद की सतह पर पानी के अणुओं के संकेत मिले।'),
    status: ENDED('Ended: contact lost in August 2009.', 'ముగిసింది: ఆగస్టు 2009లో సంబంధం తెగింది.', 'समाप्त: अगस्त 2009 में संपर्क टूटा।') },
  { id: 'mom', name: 'Mars Orbiter Mission (Mangalyaan)', agency: 'ISRO', year: 2013, kind: 'mars', emoji: '🔴', india: true, source: SOURCES.isro, statusAsOf: '2022',
    objective: L('Show India could reach Mars orbit and study its atmosphere.', 'భారత్ అంగారక కక్ష్యకు చేరగలదని చూపడం, దాని వాతావరణ అధ్యయనం.', 'दिखाना कि भारत मंगल की कक्षा तक पहुँच सकता है और उसके वायुमंडल का अध्ययन।'),
    result: L('Reached Mars orbit in September 2014 on its first try — the first Asian nation to do so.', 'సెప్టెంబర్ 2014లో మొదటి ప్రయత్నంలోనే అంగారక కక్ష్యకు చేరింది — అలా చేసిన మొదటి ఆసియా దేశం.', 'सितंबर 2014 में पहले प्रयास में मंगल की कक्षा में पहुँचा — ऐसा करने वाला पहला एशियाई देश।'),
    status: ENDED('Ended: contact lost in 2022, after about 8 years in orbit.', 'ముగిసింది: సుమారు 8 ఏళ్ల తర్వాత 2022లో సంబంధం తెగింది.', 'समाप्त: लगभग 8 साल बाद 2022 में संपर्क टूटा।') },
  { id: 'perseverance', name: 'Perseverance rover', agency: 'NASA', year: 2020, kind: 'mars', emoji: '🤖', source: SOURCES.nasaMissions, statusAsOf: '2025',
    objective: L('Look for signs of ancient life in Jezero Crater on Mars and collect rock samples.', 'అంగారకుడి జెజెరో బిలంలో ప్రాచీన జీవ ఆనవాళ్ల కోసం వెతకడం, రాతి నమూనాల సేకరణ.', 'मंगल के जेज़ेरो गड्ढे में प्राचीन जीवन के संकेत खोजना और चट्टान के नमूने इकट्ठा करना।'),
    result: L('Collected rock cores; its helicopter Ingenuity made the first powered flight on another planet (2021).', 'రాతి నమూనాలు సేకరించింది; దాని హెలికాప్టర్ ఇంజెన్యూటీ మరో గ్రహంపై మొదటి శక్తిచాలిత ఎగరడం (2021).', 'चट्टान के नमूने इकट्ठे किए; इसके हेलीकॉप्टर इनजेन्युटी ने दूसरे ग्रह पर पहली संचालित उड़ान भरी (2021)।'),
    status: L('Rover operating (last checked 2025); no life has been confirmed.', 'రోవర్ పనిచేస్తోంది (2025లో చూసింది); జీవం నిర్ధారణ కాలేదు.', 'रोवर काम कर रहा है (2025 की जानकारी); जीवन पुष्ट नहीं हुआ।') },
  { id: 'jwst', name: 'James Webb Space Telescope', agency: 'NASA/ESA/CSA', year: 2021, kind: 'telescope', emoji: '🔭', source: SOURCES.nasaMissions, statusAsOf: '2025',
    objective: L('An infrared telescope to see the first galaxies and study exoplanet atmospheres.', 'తొలి గెలాక్సీలను చూడటానికి, బాహ్యగ్రహ వాతావరణాలను అధ్యయనం చేయడానికి పరారుణ దూరదర్శిని.', 'पहली आकाशगंगाएँ देखने और बाह्यग्रहों के वायुमंडल का अध्ययन करने वाली अवरक्त दूरबीन।'),
    result: L('Has seen galaxies from a few hundred million years after the Big Bang.', 'బిగ్ బ్యాంగ్ తర్వాత కొన్ని కోట్ల ఏళ్లకు చెందిన గెలాక్సీలను చూసింది.', 'बिग बैंग के कुछ करोड़ वर्ष बाद की आकाशगंगाएँ देखी हैं।'),
    status: L('Operating (last checked 2025).', 'పనిచేస్తోంది (2025లో చూసింది).', 'काम कर रही है (2025 की जानकारी)।') },
  { id: 'chandrayaan3', name: 'Chandrayaan-3', agency: 'ISRO', year: 2023, kind: 'moon', emoji: '🇮🇳', india: true, source: SOURCES.isro, statusAsOf: '2023',
    objective: L('Land softly near the Moon\'s south pole and drive a rover.', 'చంద్రుడి దక్షిణ ధ్రువం దగ్గర మెల్లగా దిగి రోవర్‌ను నడపడం.', 'चाँद के दक्षिणी ध्रुव के पास धीरे उतरना और रोवर चलाना।'),
    result: L('The Vikram lander touched down on 23 August 2023 — India became the first country to land near the lunar south pole. The Pragyan rover measured sulfur and other elements in the soil.', 'విక్రమ్ ల్యాండర్ 23 ఆగస్టు 2023న దిగింది — చంద్ర దక్షిణ ధ్రువం దగ్గర దిగిన మొదటి దేశం భారత్. ప్రజ్ఞాన్ రోవర్ మట్టిలో గంధకం, ఇతర మూలకాలను కొలిచింది.', 'विक्रम लैंडर 23 अगस्त 2023 को उतरा — भारत चाँद के दक्षिणी ध्रुव के पास उतरने वाला पहला देश बना। प्रज्ञान रोवर ने मिट्टी में गंधक और अन्य तत्व मापे।'),
    status: ENDED('Surface mission completed in September 2023; the lander and rover did not wake after the lunar night.', 'ఉపరితల మిషన్ సెప్టెంబర్ 2023లో పూర్తయింది; చంద్ర రాత్రి తర్వాత ల్యాండర్, రోవర్ మేల్కొనలేదు.', 'सतह मिशन सितंबर 2023 में पूरा; चाँद की रात के बाद लैंडर और रोवर नहीं जागे।') },
  { id: 'adityal1', name: 'Aditya-L1', agency: 'ISRO', year: 2023, kind: 'sun', emoji: '🌞', india: true, source: SOURCES.isro, statusAsOf: '2025',
    objective: L('India\'s first solar observatory, at the L1 point about 1.5 million km from Earth, to watch the Sun without interruption.', 'భూమి నుంచి సుమారు 15 లక్షల కి.మీ. దూరంలోని L1 బిందువు వద్ద, సూర్యుడిని ఆగకుండా చూసే భారత మొదటి సౌర వేధశాల.', 'पृथ्वी से लगभग 15 लाख किमी दूर L1 बिंदु पर, सूर्य को बिना रुकावट देखने वाली भारत की पहली सौर वेधशाला।'),
    result: L('Reached its orbit around L1 in January 2024 and studies the corona and solar wind.', 'జనవరి 2024లో L1 చుట్టూ కక్ష్యకు చేరి కరోనా, సౌర గాలిని అధ్యయనం చేస్తోంది.', 'जनवरी 2024 में L1 के चारों ओर कक्षा में पहुँचा और कोरोना व सौर हवा का अध्ययन करता है।'),
    status: L('Operating (last checked 2025).', 'పనిచేస్తోంది (2025లో చూసింది).', 'काम कर रहा है (2025 की जानकारी)।') },
  { id: 'artemis2', name: 'Artemis II', agency: 'NASA', year: 2026, kind: 'moon', emoji: '🚀', source: SOURCES.artemis2, statusAsOf: '2026-04',
    objective: L('First crewed flight around the Moon since 1972, testing the Orion spacecraft.', '1972 తర్వాత చంద్రుడి చుట్టూ మొదటి మానవ సహిత ప్రయాణం, ఒరాయన్ నౌక పరీక్ష.', '1972 के बाद चाँद के चारों ओर पहली मानवयुक्त उड़ान, ओरायन यान की जाँच।'),
    result: L('Launched on 1 April 2026 with Reid Wiseman, Victor Glover, Christina Koch and Jeremy Hansen for a planned 10-day lunar flyby.', 'రీడ్ వైజ్‌మన్, విక్టర్ గ్లోవర్, క్రిస్టినా కోచ్, జెరెమీ హాన్సెన్‌తో 1 ఏప్రిల్ 2026న 10 రోజుల చంద్ర ప్రయాణానికి ప్రయోగించారు.', 'रीड वाइज़मैन, विक्टर ग्लोवर, क्रिस्टीना कोच और जेरेमी हैनसेन के साथ 1 अप्रैल 2026 को 10 दिन की चाँद यात्रा के लिए छोड़ा गया।'),
    status: L('Launched April 2026 (from NASA\'s launch release; see NASA for the final mission report).', 'ఏప్రిల్ 2026లో ప్రయోగించారు (NASA ప్రయోగ ప్రకటన ఆధారంగా; తుది నివేదికకు NASA చూడు).', 'अप्रैल 2026 में छोड़ा गया (NASA की प्रक्षेपण घोषणा से; अंतिम रिपोर्ट के लिए NASA देखो)।') },
  { id: 'gaganyaan', name: 'Gaganyaan', agency: 'ISRO', year: 2027, kind: 'human', emoji: '🇮🇳', india: true, source: SOURCES.gaganyaan, statusAsOf: '2026-11',
    objective: L('India\'s human spaceflight programme: first uncrewed test flights, then astronauts (Gaganyatris) in orbit.', 'భారత మానవ అంతరిక్ష కార్యక్రమం: ముందు సిబ్బంది లేని పరీక్షలు, తర్వాత కక్ష్యలో వ్యోమగాములు (గగనయాత్రులు).', 'भारत का मानव अंतरिक्ष उड़ान कार्यक्रम: पहले बिना चालक दल की परीक्षण उड़ानें, फिर कक्षा में अंतरिक्ष यात्री (गगनयात्री)।'),
    result: L('Not flown yet. Its uncrewed test flight G1 will carry the half-humanoid robot Vyommitra.', 'ఇంకా ప్రయాణం జరగలేదు. సిబ్బంది లేని పరీక్ష G1లో వ్యోమమిత్ర అనే అర్ధ-మానవరూప రోబో ఉంటుంది.', 'अभी उड़ान नहीं हुई। बिना चालक दल की परीक्षण उड़ान G1 में अर्ध-मानवाकार रोबोट व्योममित्र जाएगा।'),
    status: L('Planned. Reports in November 2026 put the first uncrewed flight no earlier than early 2027 (the year shown is a target, not a launch).', 'ప్రణాళికలో ఉంది. నవంబర్ 2026 నివేదికల ప్రకారం మొదటి సిబ్బంది లేని ప్రయాణం 2027 ప్రారంభానికి ముందు కాదు (చూపిన సంవత్సరం లక్ష్యం, ప్రయోగం కాదు).', 'योजना में। नवंबर 2026 की रिपोर्टों के अनुसार पहली मानवरहित उड़ान 2027 की शुरुआत से पहले नहीं (दिखाया वर्ष लक्ष्य है, प्रक्षेपण नहीं)।') },
];

export const AGENCIES: { id: Agency; name: Text }[] = [
  { id: 'ISRO', name: L('Indian Space Research Organisation (ISRO)', 'భారత అంతరిక్ష పరిశోధన సంస్థ (ఇస్రో)', 'भारतीय अंतरिक्ष अनुसंधान संगठन (इसरो)') },
  { id: 'NASA', name: L('NASA (USA)', 'NASA (అమెరికా)', 'NASA (अमेरिका)') },
  { id: 'ESA', name: L('European Space Agency (ESA)', 'యూరోపియన్ అంతరిక్ష సంస్థ (ESA)', 'यूरोपीय अंतरिक्ष एजेंसी (ESA)') },
  { id: 'Roscosmos/USSR', name: L('Soviet Union / Russia (Roscosmos)', 'సోవియట్ యూనియన్ / రష్యా (రోస్కాస్మోస్)', 'सोवियत संघ / रूस (रोस्कोस्मोस)') },
  { id: 'NASA/ESA/CSA', name: L('NASA with ESA and the Canadian Space Agency', 'ESA, కెనడా అంతరిక్ష సంస్థతో NASA', 'ESA और कनाडाई अंतरिक्ष एजेंसी के साथ NASA') },
  { id: 'International', name: L('Several countries together', 'అనేక దేశాలు కలిసి', 'कई देश मिलकर') },
];

export interface Astronaut { id: string; name: string; country: Text; year: number; emoji: string; india?: boolean; about: Text }

export const ASTRONAUTS: Astronaut[] = [
  { id: 'gagarin', name: 'Yuri Gagarin', year: 1961, emoji: '🧑‍🚀', country: L('Soviet Union', 'సోవియట్ యూనియన్', 'सोवियत संघ'),
    about: L('First human in space (Vostok 1, 12 April 1961).', 'అంతరిక్షంలోకి వెళ్లిన మొదటి మనిషి (వోస్టోక్ 1, 12 ఏప్రిల్ 1961).', 'अंतरिक्ष में जाने वाले पहले इंसान (वोस्तोक 1, 12 अप्रैल 1961)।') },
  { id: 'tereshkova', name: 'Valentina Tereshkova', year: 1963, emoji: '👩‍🚀', country: L('Soviet Union', 'సోవియట్ యూనియన్', 'सोवियत संघ'),
    about: L('First woman in space (Vostok 6, June 1963).', 'అంతరిక్షంలోకి వెళ్లిన మొదటి మహిళ (వోస్టోక్ 6, జూన్ 1963).', 'अंतरिक्ष में जाने वाली पहली महिला (वोस्तोक 6, जून 1963)।') },
  { id: 'armstrong', name: 'Neil Armstrong', year: 1969, emoji: '🧑‍🚀', country: L('USA', 'అమెరికా', 'अमेरिका'),
    about: L('First person to walk on the Moon (Apollo 11, 1969).', 'చంద్రుడిపై నడిచిన మొదటి వ్యక్తి (అపోలో 11, 1969).', 'चाँद पर चलने वाले पहले व्यक्ति (अपोलो 11, 1969)।') },
  { id: 'rakesh', name: 'Rakesh Sharma', year: 1984, emoji: '🇮🇳', india: true, country: L('India', 'భారత్', 'भारत'),
    about: L('First Indian in space (1984). Asked how India looked from space, he answered "Saare Jahan Se Achha".', 'అంతరిక్షంలోకి వెళ్లిన మొదటి భారతీయుడు (1984). అంతరిక్షం నుంచి భారత్ ఎలా ఉందని అడిగితే "సారే జహాఁ సే అచ్ఛా" అన్నాడు.', 'अंतरिक्ष में जाने वाले पहले भारतीय (1984)। अंतरिक्ष से भारत कैसा दिखता है पूछने पर बोले "सारे जहाँ से अच्छा"।') },
  { id: 'kalpana', name: 'Kalpana Chawla', year: 1997, emoji: '🇮🇳', india: true, country: L('India-born, USA', 'భారతంలో పుట్టి, అమెరికా', 'भारत में जन्मीं, अमेरिका'),
    about: L('First woman of Indian origin in space (1997). She died with her crewmates when Space Shuttle Columbia broke apart in 2003.', 'అంతరిక్షంలోకి వెళ్లిన భారత సంతతి మొదటి మహిళ (1997). 2003లో కొలంబియా షటిల్ ప్రమాదంలో సహచరులతో పాటు మరణించారు.', 'अंतरिक्ष जाने वाली भारतीय मूल की पहली महिला (1997)। 2003 में कोलंबिया शटल हादसे में साथियों के साथ उनका निधन हुआ।') },
  { id: 'sunita', name: 'Sunita Williams', year: 2006, emoji: '👩‍🚀', country: L('USA (Indian heritage)', 'అమెరికా (భారత మూలాలు)', 'अमेरिका (भारतीय मूल)'),
    about: L('NASA astronaut with several long stays on the ISS and many spacewalks.', 'ISSలో అనేకసార్లు ఎక్కువ కాలం ఉండి, ఎన్నో అంతరిక్ష నడకలు చేసిన NASA వ్యోమగామి.', 'ISS पर कई लंबे प्रवास और अनेक अंतरिक्ष चहलकदमी करने वाली NASA अंतरिक्ष यात्री।') },
  { id: 'shukla', name: 'Shubhanshu Shukla', year: 2025, emoji: '🇮🇳', india: true, country: L('India', 'భారత్', 'भारत'),
    about: L('Indian Air Force pilot and Gaganyaan astronaut-designate; flew to the ISS on the Axiom-4 mission in 2025, the first Indian on the station.', 'భారత వాయుసేన పైలట్, గగనయాన్ వ్యోమగామి; 2025లో ఆక్సియమ్-4 మిషన్‌లో ISSకి వెళ్లిన మొదటి భారతీయుడు.', 'भारतीय वायुसेना पायलट और गगनयान के लिए चुने अंतरिक्ष यात्री; 2025 में एक्सियम-4 मिशन से ISS जाने वाले पहले भारतीय।') },
  { id: 'koch', name: 'Christina Koch', year: 2019, emoji: '👩‍🚀', country: L('USA', 'అమెరికా', 'अमेरिका'),
    about: L('Holds the record for the longest single spaceflight by a woman (328 days, 2019–2020); a crew member of Artemis II (2026).', 'మహిళ చేసిన అతి పొడవైన ఒకే అంతరిక్ష ప్రయాణం (328 రోజులు, 2019–2020) రికార్డు; ఆర్టెమిస్ II (2026) సిబ్బంది.', 'किसी महिला की सबसे लंबी एकल अंतरिक्ष उड़ान (328 दिन, 2019–2020) का रिकॉर्ड; आर्टेमिस II (2026) दल की सदस्य।') },
];

/** One lesson per mission: the check asks which agency (or which year) it belongs to. */
const AGENCY_OPTIONS: Agency[] = ['ISRO', 'NASA', 'Roscosmos/USSR', 'NASA/ESA/CSA', 'International'];
const agencyName = (a: Agency) => AGENCIES.find((x) => x.id === a)!.name;
export const MISSION_LESSONS: Lesson[] = MISSIONS.map((m, i): Lesson => {
  const wrong = AGENCY_OPTIONS.filter((a) => a !== m.agency);
  const opts = [m.agency, wrong[i % wrong.length], wrong[(i + 2) % wrong.length]];
  const rot = i % 3;
  const order = [...opts.slice(rot), ...opts.slice(0, rot)];
  const check: CheckQuestion = {
    prompt: L(`Who ran the mission "${m.name}"?`, `"${m.name}" మిషన్ ఎవరిది?`, `"${m.name}" मिशन किसका था?`),
    options: order.map(agencyName),
    answer: order.indexOf(m.agency),
  };
  return {
    id: `mission_${m.id}`, topic: 'missions', emoji: m.emoji, minBand: m.kind === 'first' || m.kind === 'moon' || m.india ? 'c3_4' : 'c5_6',
    title: L(m.name, m.name, m.name), text: { c1_2: m.objective, c5_6: L(`${m.objective.English} ${m.result.English}`, `${m.objective.Telugu} ${m.result.Telugu}`, `${m.objective.Hindi} ${m.result.Hindi}`) },
    check, source: m.source, visual: `mission:${m.kind}`,
  };
});
