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

/** The command the curl leaf copies. */
export function curlCommand(origin: string): string {
  return `curl -s ${origin}`;
}

/** Position of a year on the 2006 → 2046 line, 0 → 1. */
export function yearToPct(year: number): number {
  return (year - 2006) / 40;
}

export interface ChipPlacement {
  up: boolean;
  /** CSS translateX so a label near an edge stays inside the line. */
  anchor: '0' | '-50%' | '-100%';
}

/**
 * Labels on one room line, years sorted ascending: each label takes about
 * 30 % of the line, so a label goes above or below the line to avoid the
 * previous one (Nour's design, « Tous les fils »).
 */
export function placeChips(years: readonly number[]): ChipPlacement[] {
  const width = 0.3;
  const last = { up: -9, down: -9 };
  return years.map((year) => {
    const p = yearToPct(year);
    const extent = p < 0.12 ? [p, p + width] : p > 0.88 ? [p - width, p] : [p - width / 2, p + width / 2];
    const start = extent[0] ?? p;
    const end = extent[1] ?? p;
    const up = start >= last.up || (start < last.down ? last.up <= last.down : false);
    last[up ? 'up' : 'down'] = end;
    return { up, anchor: p < 0.12 ? '0' : p > 0.88 ? '-100%' : '-50%' };
  });
}
