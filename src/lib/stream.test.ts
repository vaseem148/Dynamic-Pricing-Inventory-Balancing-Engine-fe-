import { QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, type Api } from '~/lib/api/client';
import { meQuery } from '~/lib/api/queries';
import { openStream, take, waitBefore } from './stream';

class Source extends EventTarget {
  static all: Source[] = [];
  closed = false;
  constructor(readonly url: string) {
    super();
    Source.all.push(this);
  }
  close() {
    this.closed = true;
  }
}

const turnPage = (name: 'pagehide' | 'pageshow') =>
  window.dispatchEvent(new PageTransitionEvent(name, { persisted: true }));

afterEach(() => {
  Source.all = [];
  vi.unstubAllGlobals();
});

describe('the live stream', () => {
  it('waits longer after each failure, and never longer than about half a minute', () => {
    const waits = [0, 1, 2, 3, 4, 5, 20].map((attempt) => waitBefore(attempt, 0.5));
    expect(waits).toEqual([1_000, 2_000, 4_000, 8_000, 16_000, 30_000, 30_000]);
  });

  it('sets the clock of the session and makes the named pages stale, no others', () => {
    const client = new QueryClient();
    const clock = { day: '2027-01-19', day_number: 1 } as Api['Clock'];
    client.setQueryData(meQuery.queryKey, {
      role: 'viewer',
      clock: { ...clock, day_number: 0 },
    } as Api['Me']);
    client.setQueryData(['proposals', 'list', 'open'], { items: [] });
    client.setQueryData(['products', 'list'], { items: [] });
    take({ event: 'clock', clock }, client);
    take({ event: 'changed', topics: ['proposals'] }, client);
    expect(client.getQueryData(meQuery.queryKey)?.clock.day_number).toBe(1);
    expect(client.getQueryState(['proposals', 'list', 'open'])?.isInvalidated).toBe(true);
    expect(client.getQueryState(['products', 'list'])?.isInvalidated).toBe(false);
  });

  it('shows how far a run of the laboratory is, and asks for the result at the end', () => {
    const client = new QueryClient();
    const runs = [
      { id: 7, state: 'waiting', percent: 0 },
      { id: 8, state: 'waiting', percent: 0 },
    ];
    client.setQueryData(['lab', 'page'], { runs } as Api['LabPage']);
    take({ event: 'lab', lab_run_id: 7, lab_percent: 40 }, client);
    expect(client.getQueryData<Api['LabPage']>(['lab', 'page'])?.runs.map((run) => run.percent)).toEqual([
      40, 0,
    ]);
    expect(client.getQueryState(['lab', 'page'])?.isInvalidated).toBe(false);
    take({ event: 'lab', lab_run_id: 7, lab_percent: 100 }, client);
    expect(client.getQueryState(['lab', 'page'])?.isInvalidated).toBe(true);
  });

  it('lets go of its connection when the page is left, and has exactly one again after the way back', async () => {
    vi.stubGlobal('EventSource', Source);
    let tickets = 0;
    vi.spyOn(api, 'POST').mockImplementation((() => {
      tickets += 1;
      const data = { url: `http://api/stream?ticket=${String(tickets)}`, expires_in_seconds: 30 };
      return Promise.resolve({ data, response: Response.json(data) });
    }) as unknown as typeof api.POST);
    const open = () => Source.all.filter((one) => !one.closed).map((one) => one.url.at(-1));
    const close = openStream(new QueryClient());
    await vi.waitFor(() => {
      expect(open()).toEqual(['1']);
    });
    turnPage('pagehide');
    expect(open()).toEqual([]);

    // Back, away and back again before the ticket is there: only the last one counts.
    turnPage('pageshow');
    turnPage('pagehide');
    turnPage('pageshow');
    await vi.waitFor(() => {
      expect(open()).toEqual(['3']);
    });
    close();
    turnPage('pageshow');
    await Promise.resolve();
    expect([open(), tickets]).toEqual([[], 3]);
  });
});
