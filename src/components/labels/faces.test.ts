import { describe, expect, it } from 'vitest';
import type { Api } from '~/lib/api/client';
import { belongs, byUrgency, reducedPrice } from './faces';

const label = (more: Partial<Api['ShelfLabel']>): Api['ShelfLabel'] => ({
  product_id: 1,
  state: 'right',
  shows_fils: 725,
  should_show_fils: 725,
  till_fils: 725,
  tries: 1,
  since: '2027-02-01',
  markdown_percent: 0,
  ...more,
});

describe('reducedPrice', () => {
  it('goes down to the next five fils, never up', () => {
    expect(reducedPrice(725, 30)).toBe(505);
    expect(reducedPrice(1000, 50)).toBe(500);
    expect(reducedPrice(995, 10)).toBe(895);
  });
});

describe('the labels somebody wants to see', () => {
  const today = '2027-02-01';
  it('needs a person: silent or still on the way', () => {
    expect(belongs(label({ state: 'silent' }), 'needs', today)).toBe(true);
    expect(belongs(label({ state: 'waiting' }), 'needs', today)).toBe(true);
    expect(belongs(label({}), 'needs', today)).toBe(false);
  });
  it('is new only when it shows the price of this morning', () => {
    expect(belongs(label({}), 'new', today)).toBe(true);
    expect(belongs(label({ since: '2027-01-31' }), 'new', today)).toBe(false);
    expect(belongs(label({ state: 'silent' }), 'new', today)).toBe(false);
  });
  it('puts the silent ones first, then by product', () => {
    const shelf = [
      label({ product_id: 3 }),
      label({ product_id: 9, state: 'silent' }),
      label({ product_id: 1 }),
      label({ product_id: 5, state: 'waiting' }),
      label({ product_id: 4, state: 'silent' }),
    ];
    expect(shelf.sort(byUrgency).map((one) => one.product_id)).toEqual([4, 9, 5, 1, 3]);
  });
});
