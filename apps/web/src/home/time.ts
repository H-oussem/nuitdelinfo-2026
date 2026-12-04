// Pure geometry for the home page's « montre qui s'efface ». 2026 sits at the
// top of the dial, 2006 at -135°, 2046 at +135°.
import { TIMELINE_END, TIMELINE_START, TODAY_YEAR } from '../data/museum';

export const DEGREES_PER_YEAR = 6.75;

export function watchAngle(year: number): number {
  return (year - TODAY_YEAR) * DEGREES_PER_YEAR;
}

/** Position on a circle of `radius` % around the centre of a square box. */
export function polar(year: number, radius: number): { left: number; top: number } {
  const a = (watchAngle(year) * Math.PI) / 180;
  return {
    left: Math.round((50 + radius * Math.sin(a)) * 100) / 100,
    top: Math.round((50 - radius * Math.cos(a)) * 100) / 100,
  };
}

/** Future marks fade the further they are from today, but stay visible. */
export function futureOpacity(year: number, perYear: number, floor: number): number {
  if (year <= TODAY_YEAR) return 1;
  return Math.max(floor, 1 - (year - TODAY_YEAR) * perYear);
}

export function timelineYears(): number[] {
  const years: number[] = [];
  for (let y = TIMELINE_START; y <= TIMELINE_END; y += 1) years.push(y);
  return years;
}

/** « 2020 » for a single year, « 2006 → 2046 » for a span. */
export function periodLabel(years: readonly number[]): string {
  if (years.length === 0) return '';
  const from = Math.min(...years);
  const to = Math.max(...years);
  return from === to ? `${from}` : `${from} → ${to}`;
}

/** The command the curl leaf copies. */
export function curlCommand(origin: string): string {
  return `curl -s ${origin}`;
}
