import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { decideLorries, decideMarkdowns } from './actions';
import type { Api } from './client';

const send = vi.fn<(request: Request) => Promise<Response>>();
vi.mock('./send', () => ({ send: (request: Request) => send(request) }));

/** A server that does what is asked, except for the ids that it does not know. */
const server = (most: number, unknown: readonly number[]) => async (request: Request) => {
  const { ids } = (await request.json()) as { ids: number[] };
  expect(ids.length).toBeLessThanOrEqual(most);
  const results = ids.map((id) => ({ id, problem: unknown.includes(id) ? 'not_found' : null }));
  const refused = results.filter((one) => one.problem).length;
  return Response.json({ results, refused, done: ids.length - refused });
};
const ids = (count: number) => Array.from({ length: count }, (_, at) => at + 1);

describe('a decision about more than the server takes at once', () => {
  it('goes in parts and comes back as one answer', async () => {
    const client = new QueryClient();
    send.mockImplementation(server(500, [3, 1100]));
    const plans = new MutationObserver(client, decideMarkdowns(client));
    const said: Api['Outcomes'] = await plans.mutate({ ids: ids(1201), decision: 'approve' });
    expect(send).toHaveBeenCalledTimes(3);
    expect(said).toMatchObject({ done: 1199, refused: 2 });
    expect(said.results.map((one) => one.id)).toEqual(ids(1201));

    send.mockClear();
    send.mockImplementation(server(100, []));
    const lorries = new MutationObserver(client, decideLorries(client));
    expect(await lorries.mutate({ ids: ids(100), decision: 'approve' })).toMatchObject({ done: 100 });
    expect(send).toHaveBeenCalledTimes(1);
  });
});
