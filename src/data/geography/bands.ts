// What each class band learns: lessons, words, and which facts a panel shows.
import { GeoBand, L, Text } from './types';

export type CountryField =
  | 'flag' | 'continent' | 'capital' | 'neighbours' | 'oceans' | 'languages' | 'currency'
  | 'population' | 'area' | 'density' | 'rivers' | 'mountains' | 'landmarks' | 'climate' | 'facts' | 'landlocked' | 'subregion';
export type StateField =
  | 'capital' | 'kind' | 'region' | 'neighbours' | 'languages' | 'cities' | 'rivers' | 'features'
  | 'places' | 'culture' | 'history' | 'economy' | 'population' | 'area' | 'density' | 'coastal' | 'formed' | 'facts';

export interface Lesson {
  id: string;
  map: 'world' | 'india';
  title: Text;
  body: Text;
  /** What to try on the map after reading. */
  tryIt: Text;
}

export interface BandInfo {
  id: GeoBand;
  label: Text;
  focus: Text;
  objectives: Text[];
  vocabulary: { word: Text; meaning: Text }[];
  countryFields: CountryField[];
  stateFields: StateField[];
  lessons: Lesson[];
}

const W = (word: Text, meaning: Text) => ({ word, meaning });

export const BAND_INFO: Record<GeoBand, BandInfo> = {
  c1_2: {
    id: 'c1_2', label: L('Class 1–2', 'తరగతి 1–2', 'कक्षा 1–2'),
    focus: L('Continents, oceans, India, and states with their capitals', 'ఖండాలు, మహాసముద్రాలు, భారతదేశం, రాష్ట్రాలు, వాటి రాజధానులు', 'महाद्वीप, महासागर, भारत, और राज्य व उनकी राजधानियाँ'),
    objectives: [
      L('I can point to land and water on the globe.', 'గ్లోబ్‌పై భూమిని, నీటిని చూపగలను.', 'मैं ग्लोब पर ज़मीन और पानी दिखा सकता/सकती हूँ।'),
      L('I can name the seven continents and five oceans.', 'ఏడు ఖండాలు, ఐదు మహాసముద్రాల పేర్లు చెప్పగలను.', 'मैं सात महाद्वीपों और पाँच महासागरों के नाम बता सकता/सकती हूँ।'),
      L('I can find India and my state on the map.', 'పటంలో భారతదేశాన్ని, నా రాష్ట్రాన్ని కనుగొనగలను.', 'मैं नक्शे पर भारत और अपना राज्य ढूँढ सकता/सकती हूँ।'),
    ],
    vocabulary: [
      W(L('Globe', 'గ్లోబ్', 'ग्लोब'), L('A round model of the Earth.', 'భూమి యొక్క గుండ్రని నమూనా.', 'पृथ्वी का गोल मॉडल।')),
      W(L('Map', 'పటం', 'नक्शा'), L('A flat drawing of a place.', 'ఒక ప్రదేశం యొక్క చదునైన బొమ్మ.', 'किसी जगह का सपाट चित्र।')),
      W(L('Continent', 'ఖండం', 'महाद्वीप'), L('A very big piece of land.', 'చాలా పెద్ద భూభాగం.', 'ज़मीन का बहुत बड़ा टुकड़ा।')),
      W(L('Ocean', 'మహాసముద్రం', 'महासागर'), L('A very big body of salt water.', 'చాలా పెద్ద ఉప్పు నీటి భాగం.', 'खारे पानी का बहुत बड़ा भाग।')),
      W(L('Capital', 'రాజధాని', 'राजधानी'), L('The city where the government works.', 'ప్రభుత్వం పనిచేసే నగరం.', 'वह शहर जहाँ सरकार काम करती है।')),
    ],
    countryFields: ['flag', 'continent', 'capital', 'oceans'],
    stateFields: ['capital', 'kind', 'region', 'places', 'culture'],
    lessons: [
      { id: 'w12-land-water', map: 'world', title: L('Land and water', 'భూమి, నీరు', 'ज़मीन और पानी'),
        body: L('Most of the Earth is covered by water. The big pieces of land are continents and the big bodies of water are oceans.', 'భూమిలో ఎక్కువ భాగం నీటితో కప్పబడి ఉంది. పెద్ద భూభాగాలు ఖండాలు, పెద్ద నీటి భాగాలు మహాసముద్రాలు.', 'पृथ्वी का ज़्यादातर भाग पानी से ढका है। ज़मीन के बड़े टुकड़े महाद्वीप हैं और पानी के बड़े भाग महासागर।'),
        tryIt: L('Spin the globe and tap the blue water to find an ocean.', 'గ్లోబ్‌ను తిప్పి, మహాసముద్రం కోసం నీలి నీటిని తాకు.', 'ग्लोब घुमाओ और महासागर ढूँढने के लिए नीले पानी को छुओ।') },
      { id: 'w12-continents', map: 'world', title: L('Seven continents', 'ఏడు ఖండాలు', 'सात महाद्वीप'),
        body: L('Asia, Africa, North America, South America, Antarctica, Europe and Australia. We live in Asia.', 'ఆసియా, ఆఫ్రికా, ఉత్తర అమెరికా, దక్షిణ అమెరికా, అంటార్కిటికా, ఐరోపా, ఆస్ట్రేలియా. మనం ఆసియాలో ఉన్నాం.', 'एशिया, अफ़्रीका, उत्तरी अमेरिका, दक्षिणी अमेरिका, अंटार्कटिका, यूरोप और ऑस्ट्रेलिया। हम एशिया में रहते हैं।'),
        tryIt: L('Tap a continent button to see it on the globe.', 'గ్లోబ్‌పై చూడటానికి ఒక ఖండం బటన్‌ను తాకు.', 'ग्लोब पर देखने के लिए किसी महाद्वीप का बटन छुओ।') },
      { id: 'i12-india', map: 'india', title: L('Our country, India', 'మన దేశం, భారతదేశం', 'हमारा देश, भारत'),
        body: L('India has 28 states and 8 union territories. Each state has a capital city.', 'భారతదేశంలో 28 రాష్ట్రాలు, 8 కేంద్రపాలిత ప్రాంతాలు ఉన్నాయి. ప్రతి రాష్ట్రానికి ఒక రాజధాని నగరం ఉంది.', 'भारत में 28 राज्य और 8 केंद्र शासित प्रदेश हैं। हर राज्य की एक राजधानी है।'),
        tryIt: L('Find your own state on the map and tap it.', 'పటంలో నీ రాష్ట్రాన్ని కనుగొని తాకు.', 'नक्शे पर अपना राज्य ढूँढो और छुओ।') },
    ],
  },
  c3_4: {
    id: 'c3_4', label: L('Class 3–4', 'తరగతి 3–4', 'कक्षा 3–4'),
    focus: L('Countries, flags, capitals, directions, landmarks, states and capitals', 'దేశాలు, జెండాలు, రాజధానులు, దిక్కులు, ప్రసిద్ధ ప్రదేశాలు, రాష్ట్రాలు', 'देश, झंडे, राजधानियाँ, दिशाएँ, प्रसिद्ध स्थल, राज्य और राजधानियाँ'),
    objectives: [
      L('I can match countries with their flags and capitals.', 'దేశాలను వాటి జెండాలు, రాజధానులతో జతపరచగలను.', 'मैं देशों को उनके झंडों और राजधानियों से मिला सकता/सकती हूँ।'),
      L('I can use north, south, east and west on a map.', 'పటంలో ఉత్తరం, దక్షిణం, తూర్పు, పడమర వాడగలను.', 'मैं नक्शे पर उत्तर, दक्षिण, पूर्व और पश्चिम का उपयोग कर सकता/सकती हूँ।'),
      L('I can name the states around my state.', 'నా రాష్ట్రం చుట్టూ ఉన్న రాష్ట్రాల పేర్లు చెప్పగలను.', 'मैं अपने राज्य के आसपास के राज्यों के नाम बता सकता/सकती हूँ।'),
    ],
    vocabulary: [
      W(L('Country', 'దేశం', 'देश'), L('A land with its own government and flag.', 'సొంత ప్రభుత్వం, జెండా ఉన్న భూభాగం.', 'अपनी सरकार और झंडे वाला भूभाग।')),
      W(L('Border', 'సరిహద్దు', 'सीमा'), L('The line where one place ends and another begins.', 'ఒక ప్రదేశం ముగిసి మరొకటి మొదలయ్యే రేఖ.', 'वह रेखा जहाँ एक जगह ख़त्म और दूसरी शुरू होती है।')),
      W(L('Direction', 'దిక్కు', 'दिशा'), L('North, south, east or west.', 'ఉత్తరం, దక్షిణం, తూర్పు లేదా పడమర.', 'उत्तर, दक्षिण, पूर्व या पश्चिम।')),
      W(L('Landmark', 'ప్రసిద్ధ ప్రదేశం', 'प्रसिद्ध स्थल'), L('A famous building or place.', 'ప్రసిద్ధ భవనం లేదా ప్రదేశం.', 'कोई प्रसिद्ध इमारत या जगह।')),
      W(L('Neighbour', 'పొరుగు', 'पड़ोसी'), L('A place that shares a border.', 'సరిహద్దు పంచుకునే ప్రదేశం.', 'सीमा साझा करने वाली जगह।')),
    ],
    countryFields: ['flag', 'continent', 'capital', 'neighbours', 'oceans', 'landmarks', 'languages'],
    stateFields: ['capital', 'kind', 'region', 'neighbours', 'languages', 'places', 'culture', 'coastal'],
    lessons: [
      { id: 'w34-flags', map: 'world', title: L('Countries and flags', 'దేశాలు, జెండాలు', 'देश और झंडे'),
        body: L('Every country has a flag and a capital city. India\'s neighbours are Pakistan, China, Nepal, Bhutan, Bangladesh and Myanmar; Sri Lanka and the Maldives are across the sea.', 'ప్రతి దేశానికి ఒక జెండా, ఒక రాజధాని ఉంటాయి. భారతదేశ పొరుగు దేశాలు పాకిస్తాన్, చైనా, నేపాల్, భూటాన్, బంగ్లాదేశ్, మయన్మార్; శ్రీలంక, మాల్దీవులు సముద్రం అవతల ఉన్నాయి.', 'हर देश का एक झंडा और एक राजधानी होती है। भारत के पड़ोसी पाकिस्तान, चीन, नेपाल, भूटान, बांग्लादेश और म्यांमार हैं; श्रीलंका और मालदीव समुद्र के पार हैं।'),
        tryIt: L('Tap India, then tap each neighbour and look at its flag.', 'భారతదేశాన్ని తాకి, ఆపై ప్రతి పొరుగు దేశాన్ని తాకి దాని జెండా చూడు.', 'भारत को छुओ, फिर हर पड़ोसी देश को छुओ और उसका झंडा देखो।') },
      { id: 'w34-directions', map: 'world', title: L('Directions on a map', 'పటంలో దిక్కులు', 'नक्शे पर दिशाएँ'),
        body: L('On most maps north is at the top, south at the bottom, east to the right and west to the left.', 'చాలా పటాల్లో పైన ఉత్తరం, కింద దక్షిణం, కుడివైపు తూర్పు, ఎడమవైపు పడమర ఉంటాయి.', 'ज़्यादातर नक्शों में ऊपर उत्तर, नीचे दक्षिण, दाईं ओर पूर्व और बाईं ओर पश्चिम होता है।'),
        tryIt: L('Open the flat map. Which country is east of India?', 'చదునైన పటం తెరువు. భారతదేశానికి తూర్పున ఏ దేశం ఉంది?', 'सपाट नक्शा खोलो। भारत के पूर्व में कौन सा देश है?') },
      { id: 'i34-neighbours', map: 'india', title: L('States and their neighbours', 'రాష్ట్రాలు, వాటి పొరుగు రాష్ట్రాలు', 'राज्य और उनके पड़ोसी'),
        body: L('States that share a border are neighbours. Telangana touches Maharashtra, Chhattisgarh, Andhra Pradesh and Karnataka.', 'సరిహద్దు పంచుకునే రాష్ట్రాలు పొరుగు రాష్ట్రాలు. తెలంగాణ మహారాష్ట్ర, ఛత్తీస్‌గఢ్, ఆంధ్రప్రదేశ్, కర్ణాటకలను తాకుతుంది.', 'जो राज्य सीमा साझा करते हैं वे पड़ोसी हैं। तेलंगाना महाराष्ट्र, छत्तीसगढ़, आंध्र प्रदेश और कर्नाटक से लगता है।'),
        tryIt: L('Tap a state and look at "Neighbours".', 'ఒక రాష్ట్రాన్ని తాకి "పొరుగు ప్రాంతాలు" చూడు.', 'किसी राज्य को छुओ और "पड़ोसी" देखो।') },
    ],
  },
  c5_6: {
    id: 'c5_6', label: L('Class 5–6', 'తరగతి 5–6', 'कक्षा 5–6'),
    focus: L('Physical and political maps, rivers, mountains, cities, neighbours, climate', 'భౌతిక, రాజకీయ పటాలు, నదులు, పర్వతాలు, నగరాలు, పొరుగు దేశాలు, వాతావరణం', 'भौतिक और राजनीतिक नक्शे, नदियाँ, पर्वत, शहर, पड़ोसी, जलवायु'),
    objectives: [
      L('I can tell a physical map from a political map.', 'భౌతిక పటానికి, రాజకీయ పటానికి తేడా చెప్పగలను.', 'मैं भौतिक और राजनीतिक नक्शे में अंतर बता सकता/सकती हूँ।'),
      L('I can trace major rivers and mountain ranges of India and the world.', 'భారతదేశ, ప్రపంచ ప్రధాన నదులు, పర్వత శ్రేణులను గుర్తించగలను.', 'मैं भारत और दुनिया की बड़ी नदियाँ और पर्वत श्रृंखलाएँ पहचान सकता/सकती हूँ।'),
      L('I can use latitude and longitude to find a place.', 'అక్షాంశం, రేఖాంశంతో ఒక ప్రదేశాన్ని కనుగొనగలను.', 'मैं अक्षांश और देशांतर से कोई जगह ढूँढ सकता/सकती हूँ।'),
    ],
    vocabulary: [
      W(L('Latitude', 'అక్షాంశం', 'अक्षांश'), L('Lines that run east–west; they tell how far north or south a place is.', 'తూర్పు–పడమర రేఖలు; ఒక ప్రదేశం ఎంత ఉత్తరం లేదా దక్షిణంలో ఉందో చెబుతాయి.', 'पूर्व-पश्चिम रेखाएँ; बताती हैं कि जगह कितनी उत्तर या दक्षिण में है।')),
      W(L('Longitude', 'రేఖాంశం', 'देशांतर'), L('Lines from pole to pole; they tell how far east or west a place is.', 'ధ్రువం నుంచి ధ్రువానికి రేఖలు; ఒక ప్రదేశం ఎంత తూర్పు లేదా పడమరలో ఉందో చెబుతాయి.', 'ध्रुव से ध्रुव तक रेखाएँ; बताती हैं कि जगह कितनी पूर्व या पश्चिम में है।')),
      W(L('Physical map', 'భౌతిక పటం', 'भौतिक नक्शा'), L('Shows mountains, rivers, plains and deserts.', 'పర్వతాలు, నదులు, మైదానాలు, ఎడారులను చూపుతుంది.', 'पर्वत, नदियाँ, मैदान और रेगिस्तान दिखाता है।')),
      W(L('Political map', 'రాజకీయ పటం', 'राजनीतिक नक्शा'), L('Shows countries, states, borders and cities.', 'దేశాలు, రాష్ట్రాలు, సరిహద్దులు, నగరాలను చూపుతుంది.', 'देश, राज्य, सीमाएँ और शहर दिखाता है।')),
      W(L('Climate', 'వాతావరణం', 'जलवायु'), L('The usual weather of a place over many years.', 'చాలా సంవత్సరాల పాటు ఒక ప్రదేశంలో ఉండే సాధారణ వాతావరణం.', 'किसी जगह का कई सालों का सामान्य मौसम।')),
      W(L('Plateau', 'పీఠభూమి', 'पठार'), L('High, mostly flat land.', 'ఎత్తైన, ఎక్కువగా చదునైన భూమి.', 'ऊँची, ज़्यादातर समतल ज़मीन।')),
    ],
    countryFields: ['flag', 'continent', 'subregion', 'capital', 'neighbours', 'oceans', 'languages', 'currency', 'rivers', 'mountains', 'landmarks', 'climate', 'landlocked'],
    stateFields: ['capital', 'kind', 'region', 'neighbours', 'languages', 'cities', 'rivers', 'features', 'places', 'culture', 'coastal'],
    lessons: [
      { id: 'w56-latlon', map: 'world', title: L('Latitude and longitude', 'అక్షాంశం, రేఖాంశం', 'अक्षांश और देशांतर'),
        body: L('The equator (0°) divides the Earth into north and south. The prime meridian (0°) passes through Greenwich. India lies north of the equator, between about 8°N and 37°N.', 'భూమధ్యరేఖ (0°) భూమిని ఉత్తర, దక్షిణ భాగాలుగా విభజిస్తుంది. ప్రధాన రేఖాంశం (0°) గ్రీన్‌విచ్ గుండా వెళ్తుంది. భారతదేశం భూమధ్యరేఖకు ఉత్తరాన, సుమారు 8°ఉ నుంచి 37°ఉ మధ్య ఉంది.', 'भूमध्य रेखा (0°) पृथ्वी को उत्तर और दक्षिण में बाँटती है। प्रधान मध्याह्न रेखा (0°) ग्रीनविच से गुज़रती है। भारत भूमध्य रेखा के उत्तर में, लगभग 8° उ से 37° उ के बीच है।'),
        tryIt: L('Turn on the grid on the globe and find the equator.', 'గ్లోబ్‌పై గ్రిడ్ ఆన్ చేసి భూమధ్యరేఖను కనుగొను.', 'ग्लोब पर ग्रिड चालू करो और भूमध्य रेखा ढूँढो।') },
      { id: 'i56-physical', map: 'india', title: L('Rivers and mountains of India', 'భారతదేశ నదులు, పర్వతాలు', 'भारत की नदियाँ और पर्वत'),
        body: L('The Himalayas are in the north. The Ganga and Brahmaputra flow across the northern plains. The Godavari, Krishna and Kaveri flow east to the Bay of Bengal; the Narmada and Tapi flow west to the Arabian Sea.', 'ఉత్తరాన హిమాలయాలు ఉన్నాయి. గంగ, బ్రహ్మపుత్ర ఉత్తర మైదానాల గుండా ప్రవహిస్తాయి. గోదావరి, కృష్ణ, కావేరి తూర్పుగా బంగాళాఖాతంలోకి; నర్మద, తాపి పడమరగా అరేబియా సముద్రంలోకి ప్రవహిస్తాయి.', 'उत्तर में हिमालय है। गंगा और ब्रह्मपुत्र उत्तरी मैदानों में बहती हैं। गोदावरी, कृष्णा और कावेरी पूर्व की ओर बंगाल की खाड़ी में; नर्मदा और ताप्ती पश्चिम की ओर अरब सागर में बहती हैं।'),
        tryIt: L('Turn on "Rivers" and "Mountains" on the India map.', 'భారత పటంలో "నదులు", "పర్వతాలు" ఆన్ చేయి.', 'भारत के नक्शे पर "नदियाँ" और "पर्वत" चालू करो।') },
    ],
  },
  c7_8: {
    id: 'c7_8', label: L('Class 7–8', 'తరగతి 7–8', 'कक्षा 7–8'),
    focus: L('Population and area, resources, climate zones, India\'s geography, comparisons', 'జనాభా, విస్తీర్ణం, వనరులు, వాతావరణ మండలాలు, భారత భూగోళం, పోలికలు', 'जनसंख्या और क्षेत्रफल, संसाधन, जलवायु क्षेत्र, भारत का भूगोल, तुलना'),
    objectives: [
      L('I can read and compare population and area figures and say where each number comes from.', 'జనాభా, విస్తీర్ణం సంఖ్యలను చదివి పోల్చగలను; ప్రతి సంఖ్య ఎక్కడి నుంచి వచ్చిందో చెప్పగలను.', 'मैं जनसंख्या और क्षेत्रफल के आँकड़े पढ़कर तुलना कर सकता/सकती हूँ और बता सकता/सकती हूँ कि हर आँकड़ा कहाँ से आया।'),
      L('I can link a state\'s resources and crops to its land and climate.', 'ఒక రాష్ట్ర వనరులు, పంటలను దాని భూమి, వాతావరణంతో జోడించగలను.', 'मैं किसी राज्य के संसाधनों और फ़सलों को उसकी ज़मीन और जलवायु से जोड़ सकता/सकती हूँ।'),
      L('I can compare two countries or two states.', 'రెండు దేశాలను లేదా రెండు రాష్ట్రాలను పోల్చగలను.', 'मैं दो देशों या दो राज्यों की तुलना कर सकता/सकती हूँ।'),
    ],
    vocabulary: [
      W(L('Population', 'జనాభా', 'जनसंख्या'), L('The number of people living in a place.', 'ఒక ప్రదేశంలో నివసించే ప్రజల సంఖ్య.', 'किसी जगह रहने वाले लोगों की संख्या।')),
      W(L('Census', 'జనగణన', 'जनगणना'), L('An official count of every person, done by the government (India: every 10 years; the last was in 2011).', 'ప్రభుత్వం చేసే ప్రతి వ్యక్తి అధికారిక గణన (భారతదేశంలో ప్రతి 10 ఏళ్లకు; చివరిది 2011లో).', 'सरकार द्वारा हर व्यक्ति की आधिकारिक गिनती (भारत में हर 10 साल; पिछली 2011 में)।')),
      W(L('Estimate', 'అంచనా', 'अनुमान'), L('A careful calculation, not a full count.', 'జాగ్రత్తగా చేసిన లెక్క, పూర్తి గణన కాదు.', 'सावधानी से की गई गणना, पूरी गिनती नहीं।')),
      W(L('Population density', 'జనసాంద్రత', 'जनसंख्या घनत्व'), L('People per square kilometre.', 'ప్రతి చదరపు కిలోమీటరుకు ప్రజలు.', 'प्रति वर्ग किलोमीटर लोग।')),
      W(L('Resource', 'వనరు', 'संसाधन'), L('Something useful from nature, like water, soil, coal or forests.', 'ప్రకృతి నుంచి లభించే ఉపయోగకరమైనది: నీరు, నేల, బొగ్గు, అడవులు.', 'प्रकृति से मिलने वाली उपयोगी चीज़: पानी, मिट्टी, कोयला, जंगल।')),
    ],
    countryFields: ['flag', 'continent', 'subregion', 'capital', 'neighbours', 'oceans', 'languages', 'currency', 'population', 'area', 'density', 'rivers', 'mountains', 'landmarks', 'climate', 'landlocked', 'facts'],
    stateFields: ['capital', 'kind', 'region', 'neighbours', 'languages', 'cities', 'rivers', 'features', 'places', 'culture', 'history', 'economy', 'population', 'area', 'density', 'coastal', 'formed'],
    lessons: [
      { id: 'w78-population', map: 'world', title: L('Counting people', 'ప్రజలను లెక్కించడం', 'लोगों की गिनती'),
        body: L('Country populations here are World Bank mid-year estimates. India\'s state populations are from the 2011 Census, the last full count. An estimate and a census are different kinds of numbers.', 'ఇక్కడి దేశాల జనాభా ప్రపంచ బ్యాంక్ మధ్య-సంవత్సర అంచనాలు. భారత రాష్ట్రాల జనాభా చివరి పూర్తి గణన అయిన 2011 జనగణన నుంచి. అంచనా, జనగణన వేర్వేరు రకాల సంఖ్యలు.', 'यहाँ देशों की जनसंख्या विश्व बैंक के मध्य-वर्ष अनुमान हैं। भारत के राज्यों की जनसंख्या 2011 की जनगणना से है, जो पिछली पूरी गिनती थी। अनुमान और जनगणना अलग तरह के आँकड़े हैं।'),
        tryIt: L('Compare India and China with "Compare".', '"పోల్చు"తో భారతదేశం, చైనాలను పోల్చు.', '"तुलना करो" से भारत और चीन की तुलना करो।') },
      { id: 'i78-resources', map: 'india', title: L('Resources of the states', 'రాష్ట్రాల వనరులు', 'राज्यों के संसाधन'),
        body: L('Jharkhand, Odisha and Chhattisgarh are rich in minerals on the Chota Nagpur and nearby plateaus. Punjab and Haryana grow wheat on fertile plains. Kerala and Karnataka grow spices and coffee on the Western Ghats.', 'జార్ఖండ్, ఒడిశా, ఛత్తీస్‌గఢ్ చోటా నాగ్‌పూర్, సమీప పీఠభూముల ఖనిజాలతో సమృద్ధిగా ఉన్నాయి. పంజాబ్, హర్యానా సారవంతమైన మైదానాల్లో గోధుమ పండిస్తాయి. కేరళ, కర్ణాటక పశ్చిమ కనుమలపై సుగంధ ద్రవ్యాలు, కాఫీ పండిస్తాయి.', 'झारखंड, ओडिशा और छत्तीसगढ़ छोटा नागपुर और आसपास के पठारों पर खनिजों से भरपूर हैं। पंजाब और हरियाणा उपजाऊ मैदानों में गेहूँ उगाते हैं। केरल और कर्नाटक पश्चिमी घाट पर मसाले और कॉफ़ी उगाते हैं।'),
        tryIt: L('Compare two states\' population and area.', 'రెండు రాష్ట్రాల జనాభా, విస్తీర్ణం పోల్చు.', 'दो राज्यों की जनसंख्या और क्षेत्रफल की तुलना करो।') },
    ],
  },
  c9_10: {
    id: 'c9_10', label: L('Class 9–10', 'తరగతి 9–10', 'कक्षा 9–10'),
    focus: L('Physical, demographic, economic and environmental geography; map interpretation; comparative analysis', 'భౌతిక, జనాభా, ఆర్థిక, పర్యావరణ భూగోళం; పటాల వివరణ; తులనాత్మక విశ్లేషణ', 'भौतिक, जनसांख्यिकीय, आर्थिक और पर्यावरणीय भूगोल; नक्शे की व्याख्या; तुलनात्मक विश्लेषण'),
    objectives: [
      L('I can interpret a map using its projection, scale and grid.', 'పటాన్ని దాని ప్రక్షేపం, స్కేలు, గ్రిడ్‌తో వివరించగలను.', 'मैं नक्शे को उसके प्रक्षेपण, पैमाने और ग्रिड से समझा सकता/सकती हूँ।'),
      L('I can compare population density and explain why it differs.', 'జనసాంద్రతను పోల్చి అది ఎందుకు మారుతుందో వివరించగలను.', 'मैं जनसंख्या घनत्व की तुलना करके बता सकता/सकती हूँ कि यह अलग क्यों है।'),
      L('I can connect landforms, rivers and climate to the economy and environment.', 'భూస్వరూపాలు, నదులు, వాతావరణాన్ని ఆర్థిక వ్యవస్థ, పర్యావరణంతో అనుసంధానించగలను.', 'मैं भू-आकृतियों, नदियों और जलवायु को अर्थव्यवस्था और पर्यावरण से जोड़ सकता/सकती हूँ।'),
    ],
    vocabulary: [
      W(L('Map projection', 'పట ప్రక్షేపం', 'मानचित्र प्रक्षेपण'), L('A way of drawing the round Earth on flat paper; every projection stretches something.', 'గుండ్రని భూమిని చదునైన కాగితంపై గీసే పద్ధతి; ప్రతి ప్రక్షేపం ఏదో ఒకదాన్ని సాగదీస్తుంది.', 'गोल पृथ्वी को सपाट काग़ज़ पर बनाने का तरीक़ा; हर प्रक्षेपण कुछ न कुछ खींचता है।')),
      W(L('Demography', 'జనాభా శాస్త్రం', 'जनसांख्यिकी'), L('The study of population: size, growth and where people live.', 'జనాభా అధ్యయనం: పరిమాణం, వృద్ధి, ప్రజలు ఎక్కడ నివసిస్తారు.', 'जनसंख्या का अध्ययन: आकार, वृद्धि और लोग कहाँ रहते हैं।')),
      W(L('Drainage basin', 'పరీవాహక ప్రాంతం', 'अपवाह बेसिन'), L('The land drained by a river and its tributaries.', 'ఒక నది, దాని ఉపనదులు నీరు తీసుకెళ్లే భూభాగం.', 'किसी नदी और उसकी सहायक नदियों द्वारा अपवाहित भूमि।')),
      W(L('Sustainable development', 'సుస్థిర అభివృద్ధి', 'सतत विकास'), L('Meeting today\'s needs without harming the future.', 'భవిష్యత్తుకు హాని చేయకుండా నేటి అవసరాలు తీర్చడం.', 'भविष्य को नुक़सान पहुँचाए बिना आज की ज़रूरतें पूरी करना।')),
      W(L('Monsoon', 'రుతుపవనాలు', 'मानसून'), L('Seasonal winds that bring most of India\'s rain.', 'భారతదేశానికి ఎక్కువ వర్షం తెచ్చే కాలానుగుణ గాలులు.', 'मौसमी हवाएँ जो भारत की ज़्यादातर बारिश लाती हैं।')),
    ],
    countryFields: ['flag', 'continent', 'subregion', 'capital', 'neighbours', 'oceans', 'languages', 'currency', 'population', 'area', 'density', 'rivers', 'mountains', 'landmarks', 'climate', 'landlocked', 'facts'],
    stateFields: ['capital', 'kind', 'region', 'neighbours', 'languages', 'cities', 'rivers', 'features', 'places', 'culture', 'history', 'economy', 'population', 'area', 'density', 'coastal', 'formed', 'facts'],
    lessons: [
      { id: 'w910-projection', map: 'world', title: L('Globe or flat map?', 'గ్లోబా లేదా చదునైన పటమా?', 'ग्लोब या सपाट नक्शा?'),
        body: L('The flat map here uses the Natural Earth projection, which keeps shapes and sizes in balance. Compare Greenland and India on the globe and on the flat map: the globe shows true size.', 'ఇక్కడి చదునైన పటం నేచురల్ ఎర్త్ ప్రక్షేపాన్ని వాడుతుంది, ఇది ఆకారాలు, పరిమాణాలను సమతుల్యంగా ఉంచుతుంది. గ్రీన్‌ల్యాండ్, భారతదేశాన్ని గ్లోబ్‌పై, చదునైన పటంపై పోల్చు: గ్లోబ్ నిజమైన పరిమాణాన్ని చూపుతుంది.', 'यहाँ का सपाट नक्शा नेचुरल अर्थ प्रक्षेपण का उपयोग करता है, जो आकार और माप में संतुलन रखता है। ग्लोब और सपाट नक्शे पर ग्रीनलैंड और भारत की तुलना करो: ग्लोब असली आकार दिखाता है।'),
        tryIt: L('Switch between 3D and 2D with Greenland selected.', 'గ్రీన్‌ల్యాండ్ ఎంచుకుని 3D, 2D మధ్య మార్చు.', 'ग्रीनलैंड चुनकर 3D और 2D के बीच बदलो।') },
      { id: 'i910-density', map: 'india', title: L('Where people live', 'ప్రజలు ఎక్కడ నివసిస్తారు', 'लोग कहाँ रहते हैं'),
        body: L('Population density is people ÷ area. The fertile Ganga plain and big cities are crowded; mountains, deserts and forests have few people. Bihar and West Bengal were among the densest states in 2011; Arunachal Pradesh was the least dense.', 'జనసాంద్రత = ప్రజలు ÷ విస్తీర్ణం. సారవంతమైన గంగా మైదానం, పెద్ద నగరాలు రద్దీగా ఉంటాయి; పర్వతాలు, ఎడారులు, అడవుల్లో తక్కువ మంది ఉంటారు. 2011లో బీహార్, పశ్చిమ బెంగాల్ అత్యధిక సాంద్రత గల రాష్ట్రాల్లో ఉన్నాయి; అరుణాచల్ ప్రదేశ్ అత్యల్పం.', 'जनसंख्या घनत्व = लोग ÷ क्षेत्रफल। उपजाऊ गंगा मैदान और बड़े शहर भीड़ वाले हैं; पहाड़ों, रेगिस्तानों और जंगलों में कम लोग हैं। 2011 में बिहार और पश्चिम बंगाल सबसे घने राज्यों में थे; अरुणाचल प्रदेश सबसे कम।'),
        tryIt: L('Turn on "Density" colouring on the India map.', 'భారత పటంలో "సాంద్రత" రంగులు ఆన్ చేయి.', 'भारत के नक्शे पर "घनत्व" रंग चालू करो।') },
    ],
  },
};
