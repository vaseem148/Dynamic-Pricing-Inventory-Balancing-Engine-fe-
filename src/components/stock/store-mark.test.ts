import { describe, expect, it } from 'vitest';
import { marksOf } from './store-mark';

const stores = (rows: readonly (readonly [too_much: number, short: number])[]) =>
  rows.map(([too_much, short], at) => ({ store_id: at + 1, too_much, short }));

describe('the mark of a store on the map', () => {
  it('tells who stands out, not that every store has sixty products too much', () => {
    // As on the first morning of a visit.
    const marks = marksOf(
      stores([
        [60, 8],
        [62, 6],
        [71, 5],
        [76, 4],
        [63, 2],
        [69, 1],
        [60, 9],
        [58, 14],
        [61, 12],
      ]),
    );
    expect(marks.get(4)).toBe('too_much');
    expect(marks.get(8)).toBe('short');
    expect(marks.get(9)).toBe('short');
    expect(marks.get(2)).toBe('fine');
  });

  it('stays quiet when all are alike, and for a chain without stores', () => {
    const alike = marksOf(
      stores([
        [60, 7],
        [60, 7],
        [61, 7],
      ]),
    );
    expect(new Set(alike.values())).toEqual(new Set(['fine']));
    expect(marksOf([]).size).toBe(0);
  });
});
