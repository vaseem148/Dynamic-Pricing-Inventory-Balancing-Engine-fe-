import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api, type Api } from '~/lib/api/client';
import { kindOf, unwrap } from '~/lib/api/problem';
import { meQuery, type Topic } from '~/lib/api/queries';

/** What the stream sends: `StreamEvent` of the contract. (OpenAPI only describes requests and answers, so it is written
 *  down here a second time.) */
export type StreamEvent = {
  event: 'clock' | 'changed' | 'lab';
  clock?: Api['Clock'] | null;
  topics?: Topic[] | null;
  lab_run_id?: number | null;
  lab_percent?: number | null;
};

const FIRST_WAIT_MS = 1_000;
const LONGEST_WAIT_MS = 30_000;

/** One second, two, four ... and never more than thirty, each a little different so that a server that comes back is not
 *  asked by everybody at once. */
export const waitBefore = (attempt: number, dice = Math.random()): number =>
  Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** attempt) * (0.75 + dice / 2);

/** What an event means for what is on the page. */
export function take(event: StreamEvent, client: QueryClient): void {
  if (event.event === 'clock' && event.clock) {
    const clock = event.clock;
    client.setQueryData(meQuery.queryKey, (me) => (me ? { ...me, clock } : me));
  }
  if (event.event === 'changed') {
    for (const topic of event.topics ?? []) void client.invalidateQueries({ queryKey: [topic] });
  }
  if (event.event === 'lab' && event.lab_run_id != null) {
    const { lab_run_id: run, lab_percent: percent } = event;
    client.setQueryData<Api['LabPage']>(['lab', 'page'], (page) =>
      page
        ? {
            ...page,
            runs: page.runs.map((one) =>
              one.id === run && percent != null && percent < 100
                ? { ...one, state: 'running', percent }
                : one,
            ),
          }
        : page,
    );
    if (percent === 100) void client.invalidateQueries({ queryKey: ['lab'] });
  }
}

/** Holds the live stream open until the returned function is called. The address with its ticket works once, so every new
 *  connection asks for a new one. Whatever happened while it was cut off is not sent again: after a gap everything that is
 *  on the page is asked for once more. */
export function openStream(client: QueryClient): () => void {
  let source: EventSource | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let wasOpen = false;
  let call = 0; // whoever comes back with a ticket and finds another number here is too late

  const hangUp = () => {
    call += 1;
    clearTimeout(timer);
    source?.close();
    source = undefined;
  };

  const later = () => {
    hangUp();
    timer = setTimeout(() => void connect(), waitBefore(attempt));
    attempt += 1;
  };

  const connect = async () => {
    const mine = (call += 1);
    try {
      const { url } = await unwrap(api.POST('/api/v1/stream/ticket'));
      if (mine !== call) return;
      source = new EventSource(url);
      source.addEventListener('open', () => {
        attempt = 0;
        if (wasOpen) void client.invalidateQueries();
        wasOpen = true;
      });
      for (const name of ['clock', 'changed', 'lab'] as const) {
        source.addEventListener(name, (message: MessageEvent<string>) => {
          take({ ...(JSON.parse(message.data) as StreamEvent), event: name }, client);
        });
      }
      source.addEventListener('error', later);
    } catch (error) {
      // The visit is over: the next question of a page will say so. Asking for tickets for ever helps nobody.
      if (mine === call && kindOf(error) !== 'not_signed_in') later();
    }
  };

  // A browser keeps a page that was left for the way back, and its connections with it. After six of them it opens no other
  // one to the same address, and the next page waits for ever. So the stream ends when the page is left.
  const comeBack = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    attempt = 0;
    void connect();
  };
  window.addEventListener('pagehide', hangUp);
  window.addEventListener('pageshow', comeBack);

  void connect();
  return () => {
    window.removeEventListener('pagehide', hangUp);
    window.removeEventListener('pageshow', comeBack);
    hangUp();
  };
}

/** Mounted once, in the frame around all pages. */
export function useStream(): void {
  const client = useQueryClient();
  useEffect(() => openStream(client), [client]);
}
