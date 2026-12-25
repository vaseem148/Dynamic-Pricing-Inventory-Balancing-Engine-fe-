import { describe, expect, it } from 'vitest';
import { byMorning, canGoBack, type Change } from './days';

const change = (id: number, starts: string, over: Partial<Change> = {}): Change => ({
  id,
  product_id: 7,
  cluster_id: 1,
  old_fils: 500,
  new_fils: 550,
  starts,
  state: 'on_shelf',
  source: 'proposal',
  labels: 5,
  labels_right: 5,
  labels_silent: 0,
  by: 'Omar Siddiqui',
  reason: null,
  note: null,
  gain_so_far: null,
  ...over,
});

describe('the changes', () => {
  it('stand under their morning, the latest first', () => {
    const days = byMorning([change(1, '2027-01-30'), change(3, '2027-02-02'), change(2, '2027-01-30')]);
    expect(days.map(({ day, changes }) => [day, changes.map(({ id }) => id)])).toEqual([
      ['2027-02-02', [3]],
      ['2027-01-30', [2, 1]],
    ]);
  });

  it('can go back only from the newest price of a place', () => {
    const list = [
      change(1, '2027-01-20'),
      change(2, '2027-01-28'),
      change(3, '2027-01-28', { cluster_id: 2 }),
      change(4, '2027-01-29', { product_id: 8, source: 'experiment' }),
    ];
    expect([...canGoBack(list)].sort()).toEqual([2, 3]);
  });

  it('can go back again from the price before when the newest one was taken back', () => {
    const list = [change(1, '2027-01-20'), change(2, '2027-02-02', { state: 'taken_back' })];
    expect([...canGoBack(list)]).toEqual([1]);
  });
});
