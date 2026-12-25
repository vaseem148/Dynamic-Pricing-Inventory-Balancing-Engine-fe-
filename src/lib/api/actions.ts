import { mutationOptions, type QueryClient } from '@tanstack/react-query';
import { noteDesk } from '~/lib/desk-note';
import { api, type Api } from './client';
import { unwrap } from './problem';
import { meQuery, type Topic } from './queries';

/** Everything a visitor can do, as mutation options: `useMutation(decideProposals(queryClient))`.
 *  Each one names the topics that it changes. The live stream names them too, but it may be asleep or cut off, and whoever
 *  pressed the button should not wait for it. */

type Client = QueryClient;

const stale = (client: Client, ...topics: Topic[]) =>
  Promise.all(topics.map((topic) => client.invalidateQueries({ queryKey: [topic] })));

/** The server takes so many ids at once (`ids` of the three questions below). "Approve all" on a full morning goes in parts,
 *  and their answers are put together as if it had been one. */
async function inParts<Body extends { ids: number[] }>(
  most: number,
  body: Body,
  send: (part: Body) => Promise<Api['Outcomes']>,
): Promise<Api['Outcomes']> {
  const all: Api['Outcomes'] = { results: [], done: 0, refused: 0 };
  for (let at = 0; at < body.ids.length; at += most) {
    const part = await send({ ...body, ids: body.ids.slice(at, at + most) });
    all.results.push(...part.results);
    all.done += part.done;
    all.refused += part.refused;
  }
  return all;
}

const setMe = (client: Client, me: Api['Me'] | null) => {
  client.setQueryData(meQuery.queryKey, me);
  noteDesk(me !== null);
};

const setClockIn = (client: Client, clock: Api['Clock']) => {
  client.setQueryData(meQuery.queryKey, (me) => (me ? { ...me, clock } : me));
};

export const signIn = (client: Client) =>
  mutationOptions({
    mutationKey: ['signIn'],
    mutationFn: (body: Api['SignIn']) => unwrap(api.POST('/api/v1/session', { body })),
    onSuccess: (me) => {
      // Another desk: nothing that was loaded before belongs to it.
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== 'session' });
      setMe(client, me);
    },
  });

export const changeRole = (client: Client) =>
  mutationOptions({
    mutationKey: ['changeRole'],
    mutationFn: (body: Api['SignIn']) => unwrap(api.PUT('/api/v1/session', { body })),
    onSuccess: (me) => {
      setMe(client, me);
      // A store manager sees one store only, so the same questions have other answers now.
      return stale(client, 'markdowns', 'labels', 'balance', 'rules');
    },
  });

export const signOut = (client: Client) =>
  mutationOptions({
    mutationKey: ['signOut'],
    mutationFn: () => unwrap(api.DELETE('/api/v1/session')),
    onSuccess: () => {
      client.clear();
      setMe(client, null);
    },
  });

export const startAgain = (client: Client) =>
  mutationOptions({
    mutationKey: ['startAgain'],
    mutationFn: () => unwrap(api.POST('/api/v1/session/fresh')),
    onSuccess: (me) => {
      setMe(client, me);
      return client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'session' });
    },
  });

export const setClock = (client: Client) =>
  mutationOptions({
    mutationKey: ['clock'],
    mutationFn: (body: Api['SetClock']) => unwrap(api.PUT('/api/v1/clock', { body })),
    onSuccess: (clock) => {
      setClockIn(client, clock);
    },
  });

export const nextDay = (client: Client) =>
  mutationOptions({
    mutationKey: ['clock'],
    mutationFn: () => unwrap(api.POST('/api/v1/clock/next')),
    onSuccess: (clock) => {
      setClockIn(client, clock);
    },
  });

export const decideProposals = (client: Client) =>
  mutationOptions({
    mutationKey: ['decideProposals'],
    mutationFn: (body: Api['DecideProposals']) => unwrap(api.POST('/api/v1/proposals/decide', { body })),
    onSettled: () => stale(client, 'proposals', 'changes', 'today', 'products', 'log'),
  });

export const suggestPrice = (client: Client) =>
  mutationOptions({
    mutationKey: ['suggestPrice'],
    mutationFn: ({ proposal, ...body }: Api['SuggestPrice'] & { proposal: number }) =>
      unwrap(
        api.PUT('/api/v1/proposals/{proposal_id}/price', {
          params: { path: { proposal_id: proposal } },
          body,
        }),
      ),
    onSettled: () => stale(client, 'proposals', 'today', 'log'),
  });

export const takeBack = (client: Client) =>
  mutationOptions({
    mutationKey: ['takeBack'],
    mutationFn: ({ change, ...body }: Api['TakeBack'] & { change: number }) =>
      unwrap(
        api.POST('/api/v1/changes/{change_id}/take-back', { params: { path: { change_id: change } }, body }),
      ),
    onSettled: () => stale(client, 'changes', 'proposals', 'products', 'labels', 'today', 'log'),
  });

export const mendLabels = (client: Client) =>
  mutationOptions({
    mutationKey: ['mendLabels'],
    mutationFn: ({ store, ...body }: Api['MendLabels'] & { store: number }) =>
      unwrap(api.POST('/api/v1/labels/{store_id}/mend', { params: { path: { store_id: store } }, body })),
    onSettled: () => stale(client, 'labels', 'changes', 'today', 'log'),
  });

export const decideMarkdowns = (client: Client) =>
  mutationOptions({
    mutationKey: ['decideMarkdowns'],
    mutationFn: (all: Api['DecideMarkdowns']) =>
      inParts(500, all, (body) => unwrap(api.POST('/api/v1/markdowns/decide', { body }))),
    onSettled: () => stale(client, 'markdowns', 'today', 'labels', 'log'),
  });

export const decideLorries = (client: Client) =>
  mutationOptions({
    mutationKey: ['decideLorries'],
    mutationFn: (all: Api['DecideLorries']) =>
      inParts(100, all, (body) => unwrap(api.POST('/api/v1/balance/decide', { body }))),
    onSettled: () => stale(client, 'balance', 'today', 'log'),
  });

export const startExperiment = (client: Client) =>
  mutationOptions({
    mutationKey: ['startExperiment'],
    mutationFn: (body: Api['PlanExperiment']) => unwrap(api.POST('/api/v1/experiments', { body })),
    onSettled: () => stale(client, 'experiments', 'today', 'log'),
  });

export const stopExperiment = (client: Client) =>
  mutationOptions({
    mutationKey: ['stopExperiment'],
    mutationFn: ({ experiment, ...body }: Api['StopExperiment'] & { experiment: number }) =>
      unwrap(
        api.POST('/api/v1/experiments/{experiment_id}/stop', {
          params: { path: { experiment_id: experiment } },
          body,
        }),
      ),
    onSettled: () => stale(client, 'experiments', 'changes', 'today', 'log'),
  });

export const startLabRun = (client: Client) =>
  mutationOptions({
    mutationKey: ['startLabRun'],
    mutationFn: (body: Api['StartLabRun']) => unwrap(api.POST('/api/v1/lab/runs', { body })),
    onSettled: () => stale(client, 'lab', 'log'),
  });

export const changeRules = (client: Client) =>
  mutationOptions({
    mutationKey: ['changeRules'],
    mutationFn: (body: Api['Rules']) => unwrap(api.PUT('/api/v1/rules', { body })),
    onSettled: () => stale(client, 'rules', 'log'),
  });
