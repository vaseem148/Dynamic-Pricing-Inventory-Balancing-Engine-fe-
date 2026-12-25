import { fireEvent, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Api } from '~/lib/api/client';
import { get, sent, visit } from '~/test-desk';
import { StockPage, type StockSearch } from './page';

vi.mock('~/lib/api/send', async () => ({ send: (await import('~/test-desk')).send }));
// A computer that cannot draw a map.
vi.mock('./map-view', () => ({ StockMapView: { open: () => Promise.reject(new Error('no WebGL')) } }));

function Stock() {
  const [search, setSearch] = useState<StockSearch>({});
  return <StockPage search={search} onSearch={setSearch} />;
}
const balance = () => get<Api['BalancePage']>('/balance');

describe('stock between the stores', () => {
  it('is complete without a map: every store in a list, and why there is no map', async () => {
    await visit(<Stock />);
    expect(await screen.findByText(/^The map could not be loaded/)).toBeVisible();
    const table = screen.getByRole('table', { name: 'What each store has too much and too little of' });
    expect(within(table).getAllByRole('button')).toHaveLength((await balance()).stores.length);
  });

  it('shows what is on a lorry, sends it, and calls it back', async () => {
    await visit(<Stock />);
    const [lorry] = await screen.findAllByRole('button', { expanded: false });
    fireEvent.click(lorry ?? document.body);
    expect(await screen.findByRole('table', { name: 'On it' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Send it' }));
    expect(await screen.findByText('1 lorry leaves tonight.')).toBeVisible();

    const { ids, decision } = sent()[0]?.body as Api['DecideLorries'];
    expect(decision).toBe('approve');
    const stateOf = async () => (await balance()).lorries.find((one) => one.id === ids[0])?.state;
    expect(await stateOf()).toBe('approved');

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('1 lorry is open again.')).toBeVisible();
    expect(await stateOf()).toBe('open');
  });

  it('can be looked at but not decided by a viewer', async () => {
    await visit(<Stock />, { role: 'viewer' });
    const [lorry] = await screen.findAllByRole('button', { expanded: false });
    fireEvent.click(lorry ?? document.body);
    expect(await screen.findByRole('table', { name: 'On it' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Send/ })).toBeNull();
  });
});
