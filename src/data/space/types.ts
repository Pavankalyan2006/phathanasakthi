// Space & Universe Explorer: shared types for the browser and the server.
// Numbers come from named sources (see `Source`); hand-written explanations are
// simplified for children and marked as needing review until a teacher and a
// native speaker have checked them.
import type { UiLang } from '../uiStrings';
import { L, tx, classNumOf, type Text } from '../geography/types';

export { L, tx, classNumOf };
export type { Text };
export type { UiLang };

export type SpaceBand = 'c1_2' | 'c3_4' | 'c5_6' | 'c7_8' | 'c9_10';
export const SPACE_BANDS: SpaceBand[] = ['c1_2', 'c3_4', 'c5_6', 'c7_8', 'c9_10'];
export const bandOf = (classNum: number): SpaceBand =>
  classNum <= 2 ? 'c1_2' : classNum <= 4 ? 'c3_4' : classNum <= 6 ? 'c5_6' : classNum <= 8 ? 'c7_8' : 'c9_10';
export const bandIndex = (b: SpaceBand) => SPACE_BANDS.indexOf(b);

/** Explanation per class band; a band without its own text uses the nearest band below (or above). */
export type BandedText = Partial<Record<SpaceBand, Text>>;
export function bandText(t: BandedText, band: SpaceBand): Text {
  const i = bandIndex(band);
  for (let k = i; k >= 0; k--) { const v = t[SPACE_BANDS[k]]; if (v) return v; }
  for (let k = i + 1; k < SPACE_BANDS.length; k++) { const v = t[SPACE_BANDS[k]]; if (v) return v; }
  return L('', '', '');
}

export interface Source { name: string; url: string; checked: string }

export const SOURCES = {
  nasaFacts: { name: 'NASA NSSDCA Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', checked: '2026-12' },
  nasaMoons: { name: 'NASA Space Place — How many moons does each planet have? (updated Apr 2025)', url: 'https://spaceplace.nasa.gov/how-many-moons', checked: '2026-12' },
  mpcMoons2026: { name: 'EarthSky report of 2026 Minor Planet Center moon announcements', url: 'https://earthsky.org/space/more-moons-for-jupiter-and-saturn-total-satellite-discoveries/', checked: '2026-12' },
  nasaSun: { name: 'NASA Science — Sun', url: 'https://science.nasa.gov/sun/', checked: '2026-12' },
  nasaMoon: { name: 'NASA Science — Earth\'s Moon', url: 'https://science.nasa.gov/moon/', checked: '2026-12' },
  nasaUniverse: { name: 'NASA Science — Universe', url: 'https://science.nasa.gov/universe/', checked: '2026-12' },
  isro: { name: 'ISRO — Missions', url: 'https://www.isro.gov.in/', checked: '2026-12' },
  nasaMissions: { name: 'NASA — Missions', url: 'https://www.nasa.gov/missions/', checked: '2026-12' },
  esa: { name: 'ESA — Space Science', url: 'https://www.esa.int/Science_Exploration/Space_Science', checked: '2026-12' },
  artemis2: { name: 'NASA — Artemis II launch release (1 Apr 2026)', url: 'https://www.nasa.gov/news-release/liftoff-nasa-launches-astronauts-on-historic-artemis-moon-mission/', checked: '2026-12' },
  gaganyaan: { name: 'Business Today — Gaganyaan G1 timing (23 Nov 2026)', url: 'https://www.businesstoday.in/science/story/when-will-indians-fly-to-space-isros-gaganyaan-mission-may-face-another-launch-delay-568958-2026-11-23', checked: '2026-12' },
} satisfies Record<string, Source>;

export type SectionId =
  | 'solar_system' | 'planets' | 'sun_stars' | 'moon_satellites' | 'earth_space'
  | 'galaxies' | 'cosmology' | 'missions' | 'astronauts' | 'quiz' | 'activities' | 'discoveries';
export const SECTION_IDS: SectionId[] = [
  'solar_system', 'planets', 'sun_stars', 'moon_satellites', 'earth_space', 'galaxies',
  'cosmology', 'missions', 'astronauts', 'quiz', 'activities', 'discoveries',
];
/** Sections that hold lessons (and a quiz topic of the same id). */
export type TopicId = 'solar_system' | 'planets' | 'sun_stars' | 'moon_satellites' | 'earth_space' | 'galaxies' | 'cosmology' | 'missions';
export const TOPIC_IDS: TopicId[] = ['solar_system', 'planets', 'sun_stars', 'moon_satellites', 'earth_space', 'galaxies', 'cosmology', 'missions'];

/** Is this an observed fact, a scientific model, an artist's view, or still uncertain? */
export type Certainty = 'observed' | 'model' | 'artistic' | 'uncertain';

export interface CheckQuestion { prompt: Text; options: Text[]; answer: number }

/** One lesson card. `check` is the question that completes the lesson (scored on the server). */
export interface Lesson {
  id: string;
  topic: TopicId;
  title: Text;
  emoji: string;
  minBand: SpaceBand;
  text: BandedText;
  facts?: Text[];
  certainty?: Certainty;
  certaintyNote?: Text;
  check: CheckQuestion;
  /** Which 3D / animated view goes with it (see components/space). */
  visual?: string;
  source?: Source;
}
