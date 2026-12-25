import { describe, expect, it } from 'vitest';
import type { Api } from '~/lib/api/client';
import { bandsOf } from './weeks';

const week = (event: Api['ProductWeek']['event']): Api['ProductWeek'] => ({
  starts: '2026-01-05',
  units: 10,
  price_fils: 500,
  cost_fils: 300,
  offer: false,
  event: event ?? null,
});

describe('the events behind the weeks', () => {
  it('are one band as long as they go on, and a new one when they come again', () => {
    const weeks = [null, 'ramadan', 'ramadan', 'eid_al_fitr', null, 'ramadan'] as const;
    expect(bandsOf(weeks.map((event) => week(event)))).toEqual([
      { event: 'ramadan', from: 1, to: 2 },
      { event: 'eid_al_fitr', from: 3, to: 3 },
      { event: 'ramadan', from: 5, to: 5 },
    ]);
  });
});
