// Continents, oceans and short notes on some countries. Areas of continents
// and oceans are rounded textbook figures (kind "educational_approximation"),
// not measurements; country numbers come from public/geo/countries.json.
import { ContinentId, Figure, L, OceanId, Text } from './types';

const approx = (value: number): Figure => ({ value, kind: 'educational_approximation', source: 'Rounded textbook figure' });

export interface ContinentInfo {
  id: ContinentId;
  name: Text;
  /** Natural Earth continent names that belong to it. */
  ne: string[];
  areaKm2: Figure;
  facts: Text[];
  lonLat: [number, number];
}

export const CONTINENTS: ContinentInfo[] = [
  { id: 'asia', name: L('Asia', 'ఆసియా', 'एशिया'), ne: ['Asia'], areaKm2: approx(44_600_000), lonLat: [90, 40],
    facts: [
      L('Asia is the largest continent and has the most people.', 'ఆసియా అతి పెద్ద ఖండం, ఎక్కువ మంది ప్రజలు ఇక్కడే ఉన్నారు.', 'एशिया सबसे बड़ा महाद्वीप है और यहाँ सबसे ज़्यादा लोग रहते हैं।'),
      L('Mount Everest (8,849 m), the highest mountain on Earth, is in Asia.', 'భూమిపై ఎత్తైన పర్వతం ఎవరెస్ట్ (8,849 మీ) ఆసియాలో ఉంది.', 'पृथ्वी का सबसे ऊँचा पर्वत एवरेस्ट (8,849 मी) एशिया में है।'),
      L('India is in Asia.', 'భారతదేశం ఆసియాలో ఉంది.', 'भारत एशिया में है।'),
    ] },
  { id: 'africa', name: L('Africa', 'ఆఫ్రికా', 'अफ़्रीका'), ne: ['Africa'], areaKm2: approx(30_400_000), lonLat: [20, 5],
    facts: [
      L('Africa is the second-largest continent.', 'ఆఫ్రికా రెండో అతి పెద్ద ఖండం.', 'अफ़्रीका दूसरा सबसे बड़ा महाद्वीप है।'),
      L('The Nile, one of the two longest rivers on Earth, flows through Africa.', 'భూమిపై అతి పొడవైన రెండు నదుల్లో ఒకటైన నైలు ఆఫ్రికాలో ప్రవహిస్తుంది.', 'पृथ्वी की दो सबसे लंबी नदियों में से एक, नील, अफ़्रीका में बहती है।'),
      L('The Sahara is the largest hot desert in the world.', 'సహారా ప్రపంచంలో అతి పెద్ద వేడి ఎడారి.', 'सहारा दुनिया का सबसे बड़ा गर्म रेगिस्तान है।'),
    ] },
  { id: 'north_america', name: L('North America', 'ఉత్తర అమెరికా', 'उत्तरी अमेरिका'), ne: ['North America'], areaKm2: approx(24_700_000), lonLat: [-100, 45],
    facts: [
      L('North America stretches from the Arctic to Central America.', 'ఉత్తర అమెరికా ఆర్కిటిక్ నుంచి మధ్య అమెరికా వరకు ఉంది.', 'उत्तरी अमेरिका आर्कटिक से मध्य अमेरिका तक फैला है।'),
      L('Greenland, the largest island in the world, is part of it.', 'ప్రపంచంలో అతి పెద్ద దీవి గ్రీన్‌ల్యాండ్ దీనిలో భాగం.', 'दुनिया का सबसे बड़ा द्वीप ग्रीनलैंड इसका भाग है।'),
    ] },
  { id: 'south_america', name: L('South America', 'దక్షిణ అమెరికా', 'दक्षिणी अमेरिका'), ne: ['South America'], areaKm2: approx(17_800_000), lonLat: [-60, -15],
    facts: [
      L('The Amazon rainforest is the largest rainforest in the world.', 'అమెజాన్ వర్షారణ్యం ప్రపంచంలో అతి పెద్ద వర్షారణ్యం.', 'अमेज़न वर्षावन दुनिया का सबसे बड़ा वर्षावन है।'),
      L('The Andes are the longest mountain range on land.', 'ఆండీస్ భూమిపై అతి పొడవైన పర్వత శ్రేణి.', 'एंडीज़ ज़मीन पर सबसे लंबी पर्वत श्रृंखला है।'),
    ] },
  { id: 'antarctica', name: L('Antarctica', 'అంటార్కిటికా', 'अंटार्कटिका'), ne: ['Antarctica'], areaKm2: approx(14_200_000), lonLat: [0, -82],
    facts: [
      L('Antarctica is the coldest continent and is covered by ice.', 'అంటార్కిటికా అతి చల్లని ఖండం, మంచుతో కప్పబడి ఉంటుంది.', 'अंटार्कटिका सबसे ठंडा महाद्वीप है और बर्फ़ से ढका है।'),
      L('No country owns it; scientists live there in research stations. India has Maitri and Bharati.', 'దీనిపై ఏ దేశానికీ హక్కు లేదు; శాస్త్రవేత్తలు పరిశోధన కేంద్రాల్లో ఉంటారు. భారతదేశానికి మైత్రి, భారతి ఉన్నాయి.', 'इस पर किसी देश का अधिकार नहीं; वैज्ञानिक शोध केंद्रों में रहते हैं। भारत के मैत्री और भारती केंद्र हैं।'),
    ] },
  { id: 'europe', name: L('Europe', 'ఐరోపా', 'यूरोप'), ne: ['Europe'], areaKm2: approx(10_200_000), lonLat: [15, 52],
    facts: [
      L('Europe and Asia are joined on one landmass, divided by the Ural Mountains.', 'ఐరోపా, ఆసియా ఒకే భూభాగంపై ఉన్నాయి; యూరల్ పర్వతాలు వాటిని వేరు చేస్తాయి.', 'यूरोप और एशिया एक ही भूभाग पर हैं; यूराल पर्वत इन्हें अलग करते हैं।'),
      L('Vatican City, the smallest country in the world, is in Europe.', 'ప్రపంచంలో అతి చిన్న దేశం వాటికన్ సిటీ ఐరోపాలో ఉంది.', 'दुनिया का सबसे छोटा देश वेटिकन सिटी यूरोप में है।'),
    ] },
  { id: 'oceania', name: L('Australia and Oceania', 'ఆస్ట్రేలియా, ఓషియానియా', 'ऑस्ट्रेलिया और ओशिनिया'), ne: ['Oceania'], areaKm2: approx(8_500_000), lonLat: [140, -25],
    facts: [
      L('It is the smallest continent: Australia and thousands of Pacific islands.', 'ఇది అతి చిన్న ఖండం: ఆస్ట్రేలియా, వేలాది పసిఫిక్ దీవులు.', 'यह सबसे छोटा महाद्वीप है: ऑस्ट्रेलिया और प्रशांत के हज़ारों द्वीप।'),
      L('The Great Barrier Reef is the largest coral reef system in the world.', 'గ్రేట్ బ్యారియర్ రీఫ్ ప్రపంచంలో అతి పెద్ద పగడపు దిబ్బల వ్యవస్థ.', 'ग्रेट बैरियर रीफ़ दुनिया की सबसे बड़ी मूँगा चट्टान प्रणाली है।'),
    ] },
];

export interface OceanInfo {
  id: OceanId;
  name: Text;
  /** Natural Earth marine polygon names. */
  ne: string[];
  areaKm2: Figure;
  facts: Text[];
  lonLat: [number, number];
}

export const OCEANS: OceanInfo[] = [
  { id: 'pacific', name: L('Pacific Ocean', 'పసిఫిక్ మహాసముద్రం', 'प्रशांत महासागर'), ne: ['North Pacific Ocean', 'South Pacific Ocean'], areaKm2: approx(165_000_000), lonLat: [-150, 0],
    facts: [
      L('It is the largest and deepest ocean.', 'ఇది అతి పెద్ద, అతి లోతైన మహాసముద్రం.', 'यह सबसे बड़ा और सबसे गहरा महासागर है।'),
      L('The Mariana Trench, the deepest place on Earth (about 11 km), is in it.', 'భూమిపై అతి లోతైన ప్రదేశం మరియానా కందకం (సుమారు 11 కి.మీ) ఇందులో ఉంది.', 'पृथ्वी की सबसे गहरी जगह मारियाना खाई (लगभग 11 किमी) इसमें है।'),
    ] },
  { id: 'atlantic', name: L('Atlantic Ocean', 'అట్లాంటిక్ మహాసముద్రం', 'अटलांटिक महासागर'), ne: ['North Atlantic Ocean', 'South Atlantic Ocean'], areaKm2: approx(106_000_000), lonLat: [-30, 10],
    facts: [
      L('It is the second-largest ocean, between the Americas and Europe and Africa.', 'ఇది రెండో అతి పెద్ద మహాసముద్రం, అమెరికాలు మరియు ఐరోపా, ఆఫ్రికాల మధ్య ఉంది.', 'यह दूसरा सबसे बड़ा महासागर है, अमेरिका और यूरोप-अफ़्रीका के बीच।'),
    ] },
  { id: 'indian', name: L('Indian Ocean', 'హిందూ మహాసముద్రం', 'हिंद महासागर'), ne: ['Indian Ocean'], areaKm2: approx(70_500_000), lonLat: [80, -20],
    facts: [
      L('It is the third-largest ocean and the only one named after a country: India.', 'ఇది మూడో అతి పెద్ద మహాసముద్రం; ఒక దేశం పేరు (భారతదేశం) మీద ఉన్న ఏకైక మహాసముద్రం.', 'यह तीसरा सबसे बड़ा महासागर है और अकेला महासागर जिसका नाम एक देश (भारत) पर है।'),
      L('The Arabian Sea and the Bay of Bengal are parts of it.', 'అరేబియా సముద్రం, బంగాళాఖాతం దీనిలో భాగాలు.', 'अरब सागर और बंगाल की खाड़ी इसके भाग हैं।'),
    ] },
  { id: 'southern', name: L('Southern Ocean', 'దక్షిణ మహాసముద్రం', 'दक्षिणी महासागर'), ne: ['Southern Ocean'], areaKm2: approx(22_000_000), lonLat: [60, -62],
    facts: [
      L('It flows all the way around Antarctica.', 'ఇది అంటార్కిటికా చుట్టూ ప్రవహిస్తుంది.', 'यह पूरे अंटार्कटिका के चारों ओर बहता है।'),
    ] },
  { id: 'arctic', name: L('Arctic Ocean', 'ఆర్కిటిక్ మహాసముద్రం', 'आर्कटिक महासागर'), ne: ['Arctic Ocean'], areaKm2: approx(14_000_000), lonLat: [0, 85],
    facts: [
      L('It is the smallest and shallowest ocean, around the North Pole.', 'ఇది ఉత్తర ధ్రువం చుట్టూ ఉన్న అతి చిన్న, తక్కువ లోతైన మహాసముద్రం.', 'यह उत्तरी ध्रुव के चारों ओर सबसे छोटा और सबसे उथला महासागर है।'),
      L('Much of it is covered by sea ice in winter.', 'శీతాకాలంలో దానిలో చాలా భాగం సముద్రపు మంచుతో కప్పబడి ఉంటుంది.', 'सर्दियों में इसका बड़ा भाग समुद्री बर्फ़ से ढका रहता है।'),
    ] },
];

export const continentOfNe = (ne: string): ContinentInfo | undefined => CONTINENTS.find((c) => c.ne.includes(ne));
export const oceanOfNe = (ne: string): OceanInfo | undefined => OCEANS.find((o) => o.ne.some((n) => n.toLowerCase() === ne.toLowerCase()));

/** Countries a band works with (Natural Earth ids). Class 5+ use every sovereign country. */
export const COUNTRY_POOLS: Record<'c1_2' | 'c3_4', string[]> = {
  c1_2: ['IND', 'CHN', 'PAK', 'NPL', 'BTN', 'BGD', 'LKA', 'MMR', 'USA', 'GBR', 'RUS', 'AUS', 'JPN', 'BRA', 'EGY', 'FRA', 'CAN', 'ZAF'],
  c3_4: ['IND', 'CHN', 'PAK', 'NPL', 'BTN', 'BGD', 'LKA', 'MMR', 'MDV', 'AFG', 'USA', 'GBR', 'RUS', 'AUS', 'JPN', 'BRA', 'EGY', 'FRA', 'CAN', 'ZAF',
    'IDN', 'SAU', 'ARE', 'DEU', 'ITA', 'ESP', 'MEX', 'ARG', 'KEN', 'NGA', 'NZL', 'KOR', 'THA', 'SGP', 'MYS', 'IRN', 'TUR', 'GRC', 'CHL', 'PER'],
};

export interface CountryNote {
  rivers: string[];
  mountains: string[];
  landmarks: string[];
  climate: string;
  facts: string[];
}

/** Short reviewed notes for some countries (English). Others show dataset facts only. */
export const COUNTRY_NOTES: Record<string, CountryNote> = {
  IND: { rivers: ['Ganga', 'Brahmaputra', 'Godavari', 'Krishna', 'Narmada'], mountains: ['Himalayas', 'Western Ghats', 'Aravalli'], landmarks: ['Taj Mahal', 'Red Fort', 'Qutub Minar', 'Charminar'], climate: 'Mostly tropical monsoon: hot summers, a rainy season (June–September) and mild winters; cold in the Himalayas.', facts: ['India is the seventh-largest country by area.', 'India has 28 states and 8 union territories.'] },
  CHN: { rivers: ['Yangtze', 'Yellow River (Huang He)'], mountains: ['Himalayas', 'Kunlun', 'Tian Shan'], landmarks: ['Great Wall of China', 'Forbidden City'], climate: 'Very varied: cold and dry in the north-west, monsoon in the south-east.', facts: ['The Yangtze is the longest river in Asia.'] },
  PAK: { rivers: ['Indus', 'Jhelum', 'Chenab'], mountains: ['Karakoram', 'Hindu Kush'], landmarks: ['Badshahi Mosque, Lahore', 'Mohenjo-daro (Harappan city)'], climate: 'Mostly dry; hot plains and cold mountains.', facts: ['The ancient city of Mohenjo-daro is on the Indus.'] },
  NPL: { rivers: ['Koshi', 'Gandaki', 'Karnali'], mountains: ['Himalayas (Mount Everest)'], landmarks: ['Lumbini, birthplace of the Buddha', 'Kathmandu Valley'], climate: 'From warm plains (Terai) to icy mountains.', facts: ['Eight of the ten highest mountains in the world are in Nepal or on its borders.'] },
  BTN: { rivers: ['Manas', 'Wang Chhu'], mountains: ['Himalayas'], landmarks: ['Paro Taktsang (Tiger\'s Nest)'], climate: 'Warm in the south, cold in the high north.', facts: ['Bhutan measures its progress with "Gross National Happiness".'] },
  BGD: { rivers: ['Padma (Ganga)', 'Jamuna (Brahmaputra)', 'Meghna'], mountains: ['Chittagong Hill Tracts'], landmarks: ['Sundarbans (shared with India)'], climate: 'Tropical monsoon with heavy rain.', facts: ['Most of Bangladesh is a huge river delta.'] },
  LKA: { rivers: ['Mahaweli'], mountains: ['Central Highlands', 'Adam\'s Peak'], landmarks: ['Sigiriya rock fortress', 'Temple of the Tooth, Kandy'], climate: 'Tropical, with two monsoons.', facts: ['Sri Lanka is an island south of India across the Palk Strait.'] },
  MMR: { rivers: ['Irrawaddy', 'Salween'], mountains: ['Arakan Yoma', 'Chin Hills'], landmarks: ['Shwedagon Pagoda', 'Bagan temples'], climate: 'Tropical monsoon.', facts: ['Myanmar shares a land border with four Indian states.'] },
  MDV: { rivers: [], mountains: [], landmarks: ['Coral atolls'], climate: 'Tropical and warm all year.', facts: ['The Maldives is the lowest-lying country in the world.'] },
  AFG: { rivers: ['Amu Darya', 'Helmand', 'Kabul'], mountains: ['Hindu Kush'], landmarks: ['Band-e-Amir lakes'], climate: 'Dry, with cold winters and hot summers.', facts: ['Afghanistan is landlocked.'] },
  USA: { rivers: ['Mississippi', 'Missouri', 'Colorado'], mountains: ['Rocky Mountains', 'Appalachians'], landmarks: ['Statue of Liberty', 'Grand Canyon'], climate: 'Very varied, from Arctic Alaska to tropical Hawaii.', facts: ['It has 50 states.'] },
  RUS: { rivers: ['Volga', 'Ob', 'Yenisei', 'Lena'], mountains: ['Ural Mountains', 'Caucasus'], landmarks: ['Red Square and the Kremlin, Moscow', 'Lake Baikal'], climate: 'Mostly cold, with long winters.', facts: ['Russia is the largest country in the world and lies in both Europe and Asia.', 'Lake Baikal is the deepest lake in the world.'] },
  BRA: { rivers: ['Amazon', 'Paraná', 'São Francisco'], mountains: ['Brazilian Highlands'], landmarks: ['Christ the Redeemer, Rio de Janeiro', 'Iguazu Falls (shared with Argentina)'], climate: 'Mostly tropical.', facts: ['Most of the Amazon rainforest is in Brazil.'] },
  AUS: { rivers: ['Murray', 'Darling'], mountains: ['Great Dividing Range'], landmarks: ['Sydney Opera House', 'Uluru', 'Great Barrier Reef'], climate: 'Mostly dry; tropical in the north.', facts: ['Australia is both a country and a continent.'] },
  EGY: { rivers: ['Nile'], mountains: ['Sinai mountains'], landmarks: ['Pyramids of Giza', 'Sphinx'], climate: 'Hot desert; very little rain.', facts: ['Almost all Egyptians live close to the Nile.'] },
  JPN: { rivers: ['Shinano'], mountains: ['Japanese Alps', 'Mount Fuji'], landmarks: ['Mount Fuji', 'Temples of Kyoto'], climate: 'Four seasons; cold north, warm south.', facts: ['Japan is made of four main islands and thousands of small ones.'] },
  GBR: { rivers: ['Thames', 'Severn'], mountains: ['Scottish Highlands', 'Pennines'], landmarks: ['Big Ben', 'Stonehenge'], climate: 'Mild and rainy.', facts: ['It is made up of England, Scotland, Wales and Northern Ireland.'] },
  FRA: { rivers: ['Seine', 'Loire', 'Rhône'], mountains: ['Alps', 'Pyrenees'], landmarks: ['Eiffel Tower', 'Louvre'], climate: 'Mild; colder in the mountains.', facts: ['Mont Blanc in the Alps is the highest mountain in western Europe.'] },
  CAN: { rivers: ['St Lawrence', 'Mackenzie'], mountains: ['Rocky Mountains'], landmarks: ['Niagara Falls (shared with the USA)', 'Banff National Park'], climate: 'Cold winters; mild summers in the south.', facts: ['Canada is the second-largest country by area.', 'It has the longest coastline in the world.'] },
  ZAF: { rivers: ['Orange', 'Limpopo'], mountains: ['Drakensberg', 'Table Mountain'], landmarks: ['Table Mountain', 'Kruger National Park'], climate: 'Mostly mild and sunny.', facts: ['South Africa has three capital cities: Pretoria, Cape Town and Bloemfontein.'] },
  SAU: { rivers: [], mountains: ['Hejaz', 'Asir'], landmarks: ['Mecca', 'Medina'], climate: 'Hot desert.', facts: ['Saudi Arabia has no permanent rivers.'] },
  IDN: { rivers: ['Kapuas', 'Mahakam'], mountains: ['Volcanoes such as Merapi'], landmarks: ['Borobudur', 'Komodo National Park'], climate: 'Tropical, hot and wet.', facts: ['Indonesia has more than 17,000 islands.'] },
  DEU: { rivers: ['Rhine', 'Danube', 'Elbe'], mountains: ['Alps (Zugspitze)', 'Black Forest'], landmarks: ['Brandenburg Gate', 'Neuschwanstein Castle'], climate: 'Mild, with cold winters.', facts: ['The Danube starts in Germany\'s Black Forest.'] },
  KEN: { rivers: ['Tana'], mountains: ['Mount Kenya', 'Great Rift Valley'], landmarks: ['Maasai Mara'], climate: 'Tropical; cooler in the highlands.', facts: ['The equator passes through Kenya.'] },
};
