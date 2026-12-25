import { describe, expect, it } from 'vitest';
import {
  bars,
  clearSince,
  dateOf,
  dayNumber,
  domainOf,
  dots,
  falseAlarms,
  funnelDomain,
  type FunnelPoint,
  holds,
  lanes,
  monthStarts,
  nearest,
  readable,
  stairPath,
  stairs,
} from './geometry';

const point = (day: number, effect: number, wide: number, single = wide / 2): FunnelPoint => ({
  day,
  effect_fils: effect,
  low_fils: effect - wide,
  high_fils: effect + wide,
  single_low_fils: effect - single,
  single_high_fils: effect + single,
});

describe('an axis', () => {
  it('shows everything, always zero, and never an empty range', () => {
    expect(domainOf([10, 40])[0]).toBe(0);
    expect(domainOf([10, 40])[1]).toBeGreaterThan(40);
    expect(domainOf([-10, -4])).toEqual([expect.closeTo(-10.6), 0]);
    for (const values of [[], [0, 0]]) {
      const [low, high] = domainOf(values);
      expect(high).toBeGreaterThan(low);
    }
  });
});

describe('the funnel of an experiment', () => {
  it('does not let the first days flatten the rest', () => {
    const points = [900, 500, 300, 200, 120, 90, 70, 60].map((wide, at) => point(at + 1, 40, wide));
    const [low, high] = funnelDomain(points, [-50]);
    expect(high).toBeLessThan(200);
    expect(high).toBeGreaterThan(160);
    expect(low).toBeLessThanOrEqual(-80);
  });

  it('still shows the line of harm when the range is far from it', () => {
    expect(funnelDomain([point(1, 10, 5)], [-400])[0]).toBeLessThan(-400);
    expect(funnelDomain([], [-400])[0]).toBeLessThan(-400);
  });

  it('is clear from the day on which the range leaves zero for good, not on the first lucky day', () => {
    expect(
      clearSince([point(1, 10, 20), point(2, 30, 20), point(3, 10, 20), point(4, 30, 20), point(5, 28, 10)]),
    ).toBe(4);
    expect(clearSince([point(1, -30, 20)])).toBe(1);
    expect(clearSince([point(1, 30, 20), point(2, 5, 20)])).toBeNull();
    expect(clearSince([])).toBeNull();
  });

  it('finds the days on which a single look would have been a false alarm', () => {
    expect(falseAlarms([point(1, 10, 20), point(2, 15, 20, 10), point(3, 30, 20, 10)])).toEqual([2]);
  });
});

describe('truth against guess', () => {
  const guess = (value: number, low: number, high: number, truth: number) => ({
    guess: { value, low, high },
    truth,
  });

  it('counts the ends of a range as inside', () => {
    expect([guess(2, 1, 3, 1), guess(2, 1, 3, 3), guess(2, 1, 3, 3.01)].map(holds)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('draws one path for all points', () => {
    const same = (value: number) => value * 10;
    const points = [guess(2, 1, 3, 2.5), guess(4, 3, 5, 4)];
    expect(bars(points, same, same)).toBe('M25.0 10.0V30.0M40.0 30.0V50.0');
    expect(dots(points, same, same)).toBe('M25.0 20.0h0M40.0 40.0h0');
  });

  it('finds the nearest point, and none when the pointer is far away', () => {
    const points = [{ x: 0, y: 0 }, { x: 30, y: 0 }]; // prettier-ignore
    const self = (at: { x: number; y: number }) => at;
    expect(nearest(points, { x: 20, y: 0 }, self)).toBe(points[1]);
    expect(nearest(points, { x: 5, y: 5 }, self)).toBe(points[0]);
    expect(nearest(points, { x: 100, y: 0 }, self)).toBeNull();
  });
});

describe('the calendar', () => {
  const event = (starts: string, ends: string) => ({ starts, ends });

  it('counts days without time zones', () => {
    expect(dayNumber('2027-03-01') - dayNumber('2027-02-28')).toBe(1);
    expect(dateOf(dayNumber('2028-02-29'))).toBe('2028-02-29');
  });

  it('never lays two events on each other', () => {
    const events = [
      event('2027-02-25', '2027-03-02'),
      event('2027-02-08', '2027-03-09'),
      event('2027-03-10', '2027-03-12'),
      event('2027-03-09', '2027-03-09'),
      event('2027-07-01', '2027-08-29'),
    ];
    const placed = lanes(events);
    for (const a of placed) {
      for (const b of placed) {
        if (a === b || a.lane !== b.lane) continue;
        expect(a.thing.ends < b.thing.starts || b.thing.ends < a.thing.starts).toBe(true);
      }
    }
    // Ramadan first, the pay day inside it below, and Eid is back in the first row.
    expect(placed.map(({ lane }) => lane)).toEqual([0, 1, 1, 0, 0]);
  });

  it('gives a short event the room that its name needs', () => {
    const placed = lanes([event('2027-03-10', '2027-03-12'), event('2027-03-14', '2027-03-16')], () => 20);
    expect(placed.map(({ lane }) => lane)).toEqual([0, 1]);
  });

  it('names every month that begins in the picture', () => {
    expect(monthStarts('2026-11-18', '2027-02-01')).toEqual(['2026-12-01', '2027-01-01', '2027-02-01']);
    expect(monthStarts('2027-02-01', '2027-02-20')).toEqual(['2027-02-01']);
    expect(monthStarts('2027-02-02', '2027-02-20')).toEqual([]);
  });
});

describe('the staircase', () => {
  const steps = [
    { percent_off: 0, price_fils: 1000, sold: 2, left: 6 },
    { percent_off: 20, price_fils: 800, sold: 3.5, left: 2.5 },
    { percent_off: 40, price_fils: 600, sold: 2.1, left: 0.4 },
  ];
  const boxes = stairs(
    8,
    steps,
    (at) => ({ x: at * 50, width: 40 }),
    (fils) => 100 - fils / 10,
  );

  it('opens each day with what was left the evening before', () => {
    expect(boxes.map((box) => box.opened)).toEqual([8, 6, 2.5]);
  });

  it('goes down where the price falls and ends with the last day', () => {
    expect(stairPath(boxes, 0)).toBe('M0.0 0.0V0.0H50.0V20.0H100.0V40.0H140.0');
    expect(stairPath([], 0)).toBe('');
  });
});

describe('readable', () => {
  it('turns only text with Arabic letters, which would begin with its number at the wrong end', () => {
    expect(readable('AED 60')).toBe('AED 60');
    expect(readable('60 \u062f\u0631\u0647\u0645')).toBe('\u2067\u200f60 \u062f\u0631\u0647\u0645\u2069');
  });
});
