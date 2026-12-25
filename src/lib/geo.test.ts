import { describe, expect, it } from 'vitest';
import { along, arc, boundsOf } from './geo';

const marina = { latitude: 25.0805, longitude: 55.1403 };
const reem = { latitude: 24.499, longitude: 54.407 };

describe('the curve of a lorry', () => {
  it('begins and ends at the stores', () => {
    const line = arc(marina, reem);
    expect(line[0]).toEqual([marina.longitude, marina.latitude]);
    expect(line.at(-1)).toEqual([reem.longitude, reem.latitude]);
  });

  it('bends to the right, so the way back is another line', () => {
    const there = along(arc(marina, reem), 0.5);
    const back = along(arc(reem, marina), 0.5);
    expect(Math.hypot(there[0] - back[0], there[1] - back[1])).toBeGreaterThan(0.1);
    // Going north, right is east.
    const north = along(arc({ latitude: 24, longitude: 55 }, { latitude: 25, longitude: 55 }), 0.5);
    expect(north[0]).toBeGreaterThan(55);
    expect(north[1]).toBeCloseTo(24.5, 6);
  });

  it('is walked from one end to the other and never beyond', () => {
    const line = arc(marina, reem);
    expect(along(line, -1)).toEqual(line[0]);
    expect(along(line, 0)).toEqual(line[0]);
    expect(along(line, 1)).toEqual(line.at(-1));
    expect(along(line, 2)).toEqual(line.at(-1));
    const quarter = along(line, 0.25);
    expect(quarter[1]).toBeLessThan(marina.latitude);
    expect(quarter[1]).toBeGreaterThan(reem.latitude);
  });
});

describe('the corners of everything', () => {
  it('hold every point', () => {
    expect(boundsOf([[55, 25], [54, 24.5], [54.5, 25.4]])).toEqual([[54, 24.5], [55, 25.4]]); // prettier-ignore
  });
});
