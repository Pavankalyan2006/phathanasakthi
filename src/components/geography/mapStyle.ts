// Colours shared by the globe, the flat maps and the quiz maps.
const CONTINENT_COLOURS: Record<string, string> = {
  Asia: '#f6c453',
  Africa: '#f59e6b',
  Europe: '#8fd19e',
  'North America': '#7cc8e8',
  'South America': '#c4a7f5',
  Oceania: '#f49ac1',
  Antarctica: '#e8eef5',
  'Seven seas (open ocean)': '#d6d3d1',
};
export const continentColour = (c: string) => CONTINENT_COLOURS[c] || '#d6d3d1';

export const REGION_COLOURS: Record<string, string> = {
  north: '#fbbf24',
  south: '#34d399',
  east: '#60a5fa',
  west: '#fb923c',
  central: '#a78bfa',
  north_east: '#f472b6',
  islands: '#22d3ee',
};

/** Sequential colours for population density (people per km²). */
export function densityColour(d: number): string {
  const stops: [number, string][] = [[0, '#fef3c7'], [100, '#fde68a'], [250, '#fcd34d'], [400, '#fb923c'], [700, '#f97316'], [1000, '#dc2626'], [3000, '#7f1d1d']];
  let c = stops[0][1];
  for (const [v, col] of stops) if (d >= v) c = col;
  return c;
}
export const DENSITY_LEGEND: [string, string][] = [['< 100', '#fef3c7'], ['100+', '#fde68a'], ['250+', '#fcd34d'], ['400+', '#fb923c'], ['700+', '#f97316'], ['1000+', '#dc2626'], ['3000+', '#7f1d1d']];
