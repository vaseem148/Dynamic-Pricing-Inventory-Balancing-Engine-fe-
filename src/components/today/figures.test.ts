import { describe, expect, it } from 'vitest';
import type { Api } from '~/lib/api/client';
import { addedUp, changeOf, newsByMorning } from './figures';

describe('the difference to the old rule', () => {
  it('adds up day by day, also when a day was worse', () => {
    const days = addedUp([
      { day: '2027-01-18', ours_fils: 500, old_rule_fils: 400 },
      { day: '2027-01-19', ours_fils: 300, old_rule_fils: 350 },
      { day: '2027-01-20', ours_fils: 700, old_rule_fils: 400 },
    ]);
    expect(days.map((day) => [day.more, day.soFar])).toEqual([
      [100, 100],
      [-50, 50],
      [300, 350],
    ]);
  });

  it('knows no change from nothing', () => {
    expect(changeOf(110, 100)).toBeCloseTo(10);
    expect(changeOf(5, 0)).toBeNull();
  });
});

describe('the news', () => {
  const item = (id: number, code: Api['NewsItem']['code'], day: string): Api['NewsItem'] => ({
    id,
    code,
    day,
    count: null,
    percent: null,
    fils: null,
    product_id: null,
    category_id: null,
    store_id: null,
    rival_id: null,
    experiment_id: null,
    event: null,
  });

  it('put the closed day and the new morning together, as one night brings them', () => {
    const mornings = newsByMorning([
      item(6, 'proposals_ready', '2027-02-01'),
      item(5, 'prices_live', '2027-02-01'),
      item(4, 'day_closed', '2027-01-31'),
      item(3, 'waste', '2027-01-31'),
      item(2, 'prices_live', '2027-01-31'),
      item(1, 'day_closed', '2027-01-30'),
    ]);
    expect(mornings.map(({ morning, items }) => [morning, items.map(({ id }) => id)])).toEqual([
      ['2027-02-01', [6, 5, 4, 3]],
      ['2027-01-31', [2, 1]],
    ]);
  });
});
