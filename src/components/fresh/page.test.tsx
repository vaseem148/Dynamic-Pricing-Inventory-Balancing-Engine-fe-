import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Api } from '~/lib/api/client';
import { get, sent, visit } from '~/test-desk';
import { FreshPage, type FreshSearch, waitingFirst, whenOf } from './page';

vi.mock('~/lib/api/send', async () => ({ send: (await import('~/test-desk')).send }));
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: string }) => <a>{children}</a>,
}));

function Fresh({ first = {} }: { first?: FreshSearch }) {
  const [search, setSearch] = useState(first);
  return <FreshPage search={search} onSearch={setSearch} />;
}
const plans = () => get<Api['MarkdownList']>('/markdowns');

describe('goods that go off soon', () => {
  it('are sorted by the days that are left, and a day that is over counts as today', () => {
    expect(whenOf('2027-02-01', '2027-02-01')).toBe('today');
    expect(whenOf('2027-01-31', '2027-02-01')).toBe('today');
    expect(whenOf('2027-02-02', '2027-02-01')).toBe('tomorrow');
    expect(whenOf('2027-03-01', '2027-02-27')).toBe('later');
  });

  it('show first what still waits, and keep the order of the server inside', () => {
    const rows = [
      { id: 1, state: 'approved' },
      { id: 2, state: 'open' },
      { id: 3, state: 'over' },
      { id: 4, state: 'open' },
    ];
    expect(waitingFirst(rows).map((row) => row.id)).toEqual([2, 4, 1, 3]);
  });

  it('are decided together, only the ticked ones, and one click takes the decision back', async () => {
    await visit(<Fresh />);
    const boxes = await screen.findAllByRole('checkbox', { name: /^Choose .* in / });
    fireEvent.click(boxes[0] ?? document.body);
    fireEvent.click(boxes[1] ?? document.body);
    expect(await screen.findByText('2 plans chosen')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(await screen.findByText(/^2 plans approved/)).toBeVisible();

    const [approval] = sent();
    const { ids, decision } = approval?.body as Api['DecideMarkdowns'];
    expect(decision).toBe('approve');
    expect(ids).toHaveLength(2);
    const stateOf = async () =>
      (await plans()).items.filter((row) => ids.includes(row.id)).map((row) => row.state);
    expect(await stateOf()).toEqual(['approved', 'approved']);

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('2 plans are open again.')).toBeVisible();
    expect(sent()[1]?.body).toEqual({ ids, decision: 'reopen' });
    expect(await stateOf()).toEqual(['open', 'open']);
  });

  it('say what a yes allows where that is more than the plan shows', async () => {
    await visit(<Fresh />);
    const { items } = await plans();
    const planned = (row: Api['MarkdownRow']) => Math.max(...row.steps.map((step) => step.percent_off));
    const wider = items.find((row) => row.at_most_percent > planned(row));
    const equal = items.find((row) => row.at_most_percent === planned(row));
    const limit = /^If fewer are sold than expected, more comes off: (\d+)% at most/;

    cleanup();
    await visit(<Fresh first={{ plan: wider?.id }} />);
    const line = await within(await screen.findByRole('dialog')).findByText(limit);
    expect(limit.exec(line.textContent)?.[1]).toBe(String(wider?.at_most_percent));

    cleanup();
    await visit(<Fresh first={{ plan: equal?.id }} />);
    const sheet = within(await screen.findByRole('dialog'));
    expect(await sheet.findByText(/^These packs should bring/)).toBeVisible();
    expect(sheet.queryByText(limit)).toBeNull();
  });

  it('ask once more before everything is approved', async () => {
    await visit(<Fresh />);
    const { open, items } = await plans();
    fireEvent.click(await screen.findByRole('button', { name: `Approve all ${String(open)} plans` }));
    const question = await screen.findByRole('dialog');
    expect(sent()).toEqual([]);
    fireEvent.click(within(question).getByRole('button', { name: 'Approve' }));
    await waitFor(() => {
      expect(sent()).toHaveLength(1);
    });
    const { ids } = sent()[0]?.body as Api['DecideMarkdowns'];
    const waiting = items.filter((row) => row.state === 'open').map((row) => row.id);
    expect(ids.toSorted((a, b) => a - b)).toEqual(waiting.toSorted((a, b) => a - b));
  });

  it('are only the own ones for the manager of a store, who decides them alone', async () => {
    await visit(<Fresh />, { role: 'store', store: 3 });
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Goes off soon in Dubai Creek Harbour',
    );
    expect(screen.queryByRole('combobox', { name: 'Store' })).toBeNull();
    const { items } = await plans();
    expect(new Set(items.map((row) => row.store_id))).toEqual(new Set([3]));
    expect(screen.getAllByRole('checkbox', { name: /^Choose .* in / }).length).toBeGreaterThan(0);
  });

  it('can be looked at but not decided by a viewer', async () => {
    await visit(<Fresh />, { role: 'viewer' });
    expect(await screen.findByRole('heading', { level: 1 })).toBeVisible();
    expect(screen.queryAllByRole('checkbox')).toEqual([]);
    expect(screen.queryByRole('button', { name: /^Approve/ })).toBeNull();
  });
});
