import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Api } from '~/lib/api/client';
import type { StreamEvent } from '~/lib/stream';
import { answer } from '.';
import { cellsOf, margin, products } from './shop';

let cookie = '';
async function ask<Body>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ status: number; body: Body }> {
  const response = await answer(
    new Request(`http://localhost/api/v1${path}`, {
      method,
      headers: { cookie, 'content-type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }),
  );
  cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
  const text = await response.text();
  return { status: response.status, body: (text ? JSON.parse(text) : undefined) as Body };
}
const get = async <Body>(path: string) => (await ask<Body>('GET', path)).body;
const as = (role: Api['Me']['role']) => ask<Api['Me']>('POST', '/session', { role });

beforeEach(async () => {
  cookie = '';
  await as('manager');
});

describe('the example market', () => {
  it('looks like a shop: 300 products, margins between a tenth and two thirds, no price below its cost', () => {
    expect(products).toHaveLength(300);
    for (const product of products) {
      for (const cell of cellsOf(product.id)) {
        expect(margin(cell.price, cell.cost)).toBeGreaterThan(5);
        expect(margin(cell.price, cell.cost)).toBeLessThan(66);
      }
    }
  });

  it('gives the same proposals to everybody', async () => {
    const first = await get<Api['ProposalList']>('/proposals');
    await as('viewer');
    expect(await get('/proposals')).toEqual(first);
    expect(first.items.length).toBeGreaterThan(20);
  });

  it('has the top of the curve where the proposal is, unless a rule stopped it', async () => {
    const { items } = await get<Api['ProposalList']>('/proposals');
    for (const row of items.slice(0, 12)) {
      const { options, proposal } = await get<Api['ProposalPage']>(`/proposals/${String(row.id)}`);
      const allowed = options.filter((option) => option.allowed);
      const best = allowed.reduce((top, one) => (one.gain.value > top.gain.value ? one : top));
      expect(best.price_fils).toBe(proposal.new_fils);
      expect(best.gain).toEqual(proposal.gain);
      const now = options.find((option) => option.price_fils === proposal.now_fils);
      expect(now?.gain.value).toBe(0);
      // As on the server: more profit than today, what a cut leaves for the other prices, and the people it brings.
      const own = best.profit.value - (now?.profit.value ?? 0) + best.room_fils + best.visits_fils;
      expect(Math.abs(best.gain.value - own)).toBeLessThanOrEqual(2);
    }
  });
});

describe('a visit', () => {
  it('needs a desk', async () => {
    cookie = '';
    expect((await ask('GET', '/session')).status).toBe(401);
    expect((await ask('GET', '/today')).status).toBe(401);
  });

  it('answers every page', async () => {
    const one = async (list: string, detail: string) => {
      const { items } = await get<{ items: { id: number }[] }>(list);
      return `${detail}/${String(items[0]?.id)}`;
    };
    const paths = [
      ...['/session', '/today', '/catalogue', '/calendar', '/changes', '/labels', '/labels/3', '/balance'],
      ...['/lab', '/truth', '/rules', '/log', '/products/1', '/products/300'],
      await one('/proposals', '/proposals'),
      await one('/markdowns', '/markdowns'),
      await one('/experiments', '/experiments'),
    ];
    for (const path of paths) expect((await ask('GET', path)).status, path).toBe(200);
    expect((await ask('GET', '/products/301')).status).toBe(404);
  });

  it('remembers a decision, and a decided proposal is decided', async () => {
    const { items } = await get<Api['ProposalList']>('/proposals');
    const [first, second] = items;
    const ids = [first?.id, second?.id];
    const yes = await ask<Api['Outcomes']>('POST', '/proposals/decide', { ids, decision: 'approve' });
    expect(yes.body.done).toBe(2);
    expect((await get<Api['ProposalList']>('/proposals')).items).toHaveLength(items.length - 2);
    const again = await ask<Api['Outcomes']>('POST', '/proposals/decide', { ids, decision: 'reject' });
    expect(again.body.results.map((one) => one.problem)).toEqual(['already_decided', 'already_decided']);
    const planned = async () =>
      (await get<Api['PriceChangeList']>('/changes')).items.filter((one) => one.state === 'planned');
    expect(await planned()).toHaveLength(2);
    await ask('POST', `/changes/${String(first?.id)}/take-back`, {});
    expect((await get<Api['ProposalList']>('/proposals')).items).toHaveLength(items.length - 1);
    // Undo: the other yes, and the one that is open already, both in one request.
    const undone = await ask<Api['Outcomes']>('POST', '/proposals/decide', { ids, decision: 'reopen' });
    expect(undone.body.done).toBe(2);
    expect((await get<Api['ProposalList']>('/proposals')).items).toHaveLength(items.length);
    expect(await planned()).toHaveLength(0);
  });

  it('begins one week before Ramadan, with two weeks of work behind it', async () => {
    const { clock } = await get<Api['Me']>('/session');
    expect([clock.day, clock.day_number]).toEqual(['2027-02-01', 14]);
    const today = await get<Api['TodayPage']>('/today');
    expect(today.against_old_rule.days).toHaveLength(14);
    expect(today.events).toContainEqual(expect.objectContaining({ code: 'ramadan', days_until: 7 }));
    expect((await get<Api['PriceChangeList']>('/changes')).items.length).toBeGreaterThan(100);
  });

  it('lets a viewer look but not decide', async () => {
    await as('viewer');
    const answered = await ask<Api['ProblemDocument']>('POST', '/proposals/decide', {
      ids: [1],
      decision: 'approve',
    });
    expect([answered.status, answered.body.code]).toEqual([403, 'not_allowed']);
  });

  it('puts an approved price on the shelf in the night, and tells the stream', async () => {
    const { items } = await get<Api['ProposalList']>('/proposals');
    const row = items[0];
    await ask('POST', '/proposals/decide', { ids: [row?.id], decision: 'approve' });
    const over = new AbortController();
    const live = await answer(
      new Request('http://localhost/api/v1/stream', { headers: { cookie }, signal: over.signal }),
    );
    vi.useFakeTimers();
    await ask('POST', '/clock/next');
    expect(
      (await ask('POST', '/proposals/decide', { ids: [items[1]?.id], decision: 'approve' })).status,
    ).toBe(409);
    vi.advanceTimersByTime(2_000);
    vi.useRealTimers();
    over.abort();
    const events = [...(await live.text()).matchAll(/data: (.*)/g)].map(
      (one) => JSON.parse(String(one[1])) as StreamEvent,
    );
    expect(events.at(-1)?.clock?.day).toBe('2027-02-02');
    expect(events.some((event) => event.topics?.includes('changes'))).toBe(true);
    const changes = await get<Api['PriceChangeList']>('/changes');
    expect(changes.items[0]).toMatchObject({ state: 'on_shelf', new_fils: row?.new_fils });
    const { product } = await get<Api['ProductPage']>(`/products/${String(row?.product_id)}`);
    expect(product.prices_fils[(row?.cluster_id ?? 0) - 1]).toBe(row?.new_fils);
    expect((await get<Api['TodayPage']>('/today')).against_old_rule.days).toHaveLength(15);
  });
});
