import { describe, expect, it } from 'vitest';
import {
  curlCommand,
  placeChips,
  yearToPct,
  futureOpacity,
  polar,
  timelineYears,
  watchAngle,
} from './time';

describe('home watch geometry', () => {
  it('puts 2026 at the top, 2006 and 2046 at ±135°', () => {
    expect(watchAngle(2026)).toBe(0);
    expect(watchAngle(2006)).toBe(-135);
    expect(watchAngle(2046)).toBe(135);
  });

  it('places today straight above the centre', () => {
    expect(polar(2026, 40)).toEqual({ left: 50, top: 10 });
  });

  it('fades only the future, never below the floor', () => {
    expect(futureOpacity(2015, 0.045, 0.14)).toBe(1);
    expect(futureOpacity(2026, 0.045, 0.14)).toBe(1);
    expect(futureOpacity(2030, 0.045, 0.14)).toBeCloseTo(0.82);
    expect(futureOpacity(2046, 0.045, 0.14)).toBe(0.14);
  });

  it('covers 2006 to 2046, 41 years', () => {
    const years = timelineYears();
    expect(years).toHaveLength(41);
    expect(years[0]).toBe(2006);
    expect(years.at(-1)).toBe(2046);
  });
});

describe('curlCommand', () => {
  it('builds the command for the current site', () => {
    expect(curlCommand('https://example.test')).toBe('curl -s https://example.test');
  });
});

describe('threads timeline', () => {
  it('places 2006 at 0, 2026 at the middle and 2046 at the end', () => {
    expect(yearToPct(2006)).toBe(0);
    expect(yearToPct(2026)).toBe(0.5);
    expect(yearToPct(2046)).toBe(1);
  });

  it('alternates labels that would overlap and anchors them at the edges', () => {
    const placed = placeChips([2006, 2017, 2026, 2034, 2046]);
    expect(placed.map((c) => c.up)).toEqual([true, false, true, false, true]);
    expect(placed[0]?.anchor).toBe('0');
    expect(placed[2]?.anchor).toBe('-50%');
    expect(placed[4]?.anchor).toBe('-100%');
  });

  it('keeps a lone label above the line', () => {
    expect(placeChips([2020])).toEqual([{ up: true, anchor: '-50%' }]);
  });
});
