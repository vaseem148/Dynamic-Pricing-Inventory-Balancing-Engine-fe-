import { describe, expect, it } from 'vitest';
import { around, LADDER } from './ladder';

describe('the ladder of prices', () => {
  it('goes up without a step twice', () => {
    expect(LADDER.every((price, at) => at === 0 || price > (LADDER[at - 1] ?? 0))).toBe(true);
    expect([LADDER[0], LADDER.at(-1)]).toEqual([50, 19_999]);
  });

  it('offers what is near and leaves out the price of today', () => {
    expect(around(1295, 5)).toEqual([1250, 1275, 1299, 1300, 1350]);
    expect(around(100, 15)).toEqual([85, 90, 95, 105, 110, 115]);
    expect(around(1, 10)).toEqual([]);
  });
});
