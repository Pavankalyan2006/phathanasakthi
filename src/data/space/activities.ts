// Numbers behind the Space activities. Surface gravity: NASA NSSDCA Planetary Fact Sheet
// (m/s², at the cloud tops for the giant planets). Orbit periods use Kepler's third law.
import { PLANETS } from './planets';

export const GRAVITY: Record<string, number> = { mercury: 3.7, venus: 8.9, earth: 9.8, moon: 1.6, mars: 3.7, jupiter: 23.1, saturn: 9.0, uranus: 8.7, neptune: 11.0 };
export const LIGHT_KM_S = 299_792.458;
export const EARTH_RADIUS_KM = 6371;
export const EARTH_GM = 398_600.4418; // km³/s²

/** What a scale would show on another world for a weight of `kg` on Earth. */
export const weightOn = (body: string, kg: number) => Math.round((kg * (GRAVITY[body] ?? 9.8)) / 9.8 * 10) / 10;

/** Minutes for light from the Sun to reach each planet (mean distance). */
export const lightMinutes = (distanceMkm: number) => (distanceMkm * 1e6) / LIGHT_KM_S / 60;
export const LIGHT_TABLE = PLANETS.map((p) => ({ id: p.id, minutes: Math.round(lightMinutes(p.distanceMkm) * 10) / 10 }));

/** Period (minutes) of a circular orbit `heightKm` above Earth's surface. */
export function orbitMinutes(heightKm: number): number {
  const r = EARTH_RADIUS_KM + heightKm;
  return (2 * Math.PI * Math.sqrt((r * r * r) / EARTH_GM)) / 60;
}
/** Orbital speed (km/s) at that height. */
export const orbitSpeed = (heightKm: number) => Math.sqrt(EARTH_GM / (EARTH_RADIUS_KM + heightKm));

/** Fraction of the Moon's face that is lit on day `d` (0 = new moon) of a 29.53-day cycle. */
export const SYNODIC_DAYS = 29.53;
export const litFraction = (day: number) => (1 - Math.cos((2 * Math.PI * day) / SYNODIC_DAYS)) / 2;
/** Phase index 0-7 used by MOON_PHASES for a day of the cycle. */
export const phaseIndex = (day: number) => Math.round((((day % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS) / SYNODIC_DAYS * 8) % 8;

/** Sun's height at noon (degrees) at latitude `lat` on month 0-11 (simplified, mid-month). */
export function noonSunAltitude(lat: number, month: number): number {
  const day = month * 30.4 + 15;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  return Math.round(90 - Math.abs(lat - decl));
}
