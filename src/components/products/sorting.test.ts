import { describe, expect, it } from 'vitest';
import { chosen, type Product, type Wanted } from './sorting';

const product = (id: number, en: string, ar: string, over: Partial<Product> = {}): Product => ({
  id,
  name: { en, ar },
  brand: 'Sahra',
  size: '1 L',
  unit_price: 'L',
  units_per_pack: 1,
  group_id: 1,
  category_id: 1,
  known_value: false,
  needs_permission: false,
  prices_fils: [500, 500, 500, 500],
  cost_fils: 300,
  margin_percent: 30,
  units_last_week: 100,
  change_percent: 0,
  reaction: { value: 3, low: 2, high: 4 },
  stock_days: 5,
  weeks: [],
  proposal_ids: [],
  ...over,
});
const list = [
  product(1, 'Fresh milk', 'حليب طازج', { units_last_week: 900 }),
  product(2, 'White khubz', 'خبز أبيض', { category_id: 2, units_last_week: 400 }),
  product(3, 'Laban', 'لبن', { brand: 'Marj', units_last_week: 900 }),
];
const ids = (wanted: Partial<Wanted>) =>
  chosen(list, { words: '', category: undefined, sort: 'units', way: 'desc', ...wanted }, 'en').map(
    ({ id }) => id,
  );

describe('the list of the products', () => {
  it('has the largest on top, and equal ones by their name', () => {
    expect(ids({})).toEqual([1, 3, 2]);
    expect(ids({ way: 'asc' })).toEqual([2, 1, 3]);
    expect(ids({ sort: 'name', way: 'asc' })).toEqual([1, 3, 2]);
  });

  it('finds words of both languages and brands, in one category or in all', () => {
    expect(ids({ words: ' KHUBZ' })).toEqual([2]);
    expect(ids({ words: 'حليب' })).toEqual([1]);
    expect(ids({ words: 'marj' })).toEqual([3]);
    expect(ids({ words: 'marj', category: 2 })).toEqual([]);
  });
});
