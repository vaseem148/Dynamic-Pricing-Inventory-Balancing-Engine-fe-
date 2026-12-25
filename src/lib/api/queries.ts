import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { api, type Api } from './client';
import { ApiProblem, unwrap, worthAnotherTry } from './problem';

/** Every question to the API as query options, for loaders (`ensureQueryData`) and components (`useSuspenseQuery`).
 *  The first word of a key is the topic under which the live stream says "changed", so one line there makes all of it
 *  stale. */
export type Topic =
  | 'today'
  | 'products'
  | 'proposals'
  | 'changes'
  | 'labels'
  | 'markdowns'
  | 'balance'
  | 'experiments'
  | 'lab'
  | 'rules'
  | 'log';

const retry = (failures: number, error: Error) => failures < 2 && worthAnotherTry(error);

/** Who is here, or null when nobody has signed in: for the pages this is an ordinary answer, not an error. */
export const meQuery = queryOptions({
  queryKey: ['session'],
  queryFn: async ({ signal }) => {
    try {
      return await unwrap(api.GET('/api/v1/session', { signal }));
    } catch (error) {
      if (error instanceof ApiProblem && error.status === 401) return null;
      throw error;
    }
  },
  retry,
  staleTime: 60_000,
});

/** Stores, clusters, categories and groups: the same during the whole visit. */
export const catalogueQuery = queryOptions({
  queryKey: ['catalogue'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/catalogue', { signal })),
  retry,
  staleTime: Infinity,
});

export const todayQuery = queryOptions({
  queryKey: ['today'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/today', { signal })),
  retry,
});

export const proposalsQuery = (state: Api['ProposalRow']['state'] = 'open') =>
  queryOptions({
    queryKey: ['proposals', 'list', state],
    queryFn: ({ signal }) => unwrap(api.GET('/api/v1/proposals', { params: { query: { state } }, signal })),
    retry,
  });

export const proposalQuery = (proposal: number) =>
  queryOptions({
    queryKey: ['proposals', 'one', proposal],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/api/v1/proposals/{proposal_id}', { params: { path: { proposal_id: proposal } }, signal }),
      ),
    retry,
  });

export const changesQuery = queryOptions({
  queryKey: ['changes'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/changes', { signal })),
  retry,
});

export const productsQuery = queryOptions({
  queryKey: ['products', 'list'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/products', { signal })),
  retry,
});

export const productQuery = (product: number) =>
  queryOptions({
    queryKey: ['products', 'one', product],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/v1/products/{product_id}', { params: { path: { product_id: product } }, signal })),
    retry,
  });

export const calendarQuery = queryOptions({
  queryKey: ['today', 'calendar'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/calendar', { signal })),
  retry,
});

export const labelsQuery = queryOptions({
  queryKey: ['labels', 'all'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/labels', { signal })),
  retry,
});

export const storeLabelsQuery = (store: number) =>
  queryOptions({
    queryKey: ['labels', 'store', store],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/v1/labels/{store_id}', { params: { path: { store_id: store } }, signal })),
    retry,
  });

export const markdownsQuery = (store?: number) =>
  queryOptions({
    queryKey: ['markdowns', 'list', store ?? 'all'],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/v1/markdowns', { params: { query: store ? { store_id: store } : {} }, signal })),
    retry,
  });

export const markdownQuery = (markdown: number) =>
  queryOptions({
    queryKey: ['markdowns', 'one', markdown],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/api/v1/markdowns/{markdown_id}', { params: { path: { markdown_id: markdown } }, signal }),
      ),
    retry,
  });

export const balanceQuery = queryOptions({
  queryKey: ['balance'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/balance', { signal })),
  retry,
});

export const experimentsQuery = queryOptions({
  queryKey: ['experiments', 'list'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/experiments', { signal })),
  retry,
});

export const experimentQuery = (experiment: number) =>
  queryOptions({
    queryKey: ['experiments', 'one', experiment],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/api/v1/experiments/{experiment_id}', {
          params: { path: { experiment_id: experiment } },
          signal,
        }),
      ),
    retry,
  });

/** Changes nothing on the server, so it is a question although it is sent as a POST. */
export const experimentPlanQuery = (plan: Api['PlanExperiment']) =>
  queryOptions({
    queryKey: ['experiments', 'plan', plan],
    queryFn: ({ signal }) => unwrap(api.POST('/api/v1/experiments/plan', { body: plan, signal })),
    retry,
  });

export const labQuery = queryOptions({
  queryKey: ['lab', 'page'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/lab', { signal })),
  retry,
});

export const labRunQuery = (run: number) =>
  queryOptions({
    queryKey: ['lab', 'run', run],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/v1/lab/runs/{run_id}', { params: { path: { run_id: run } }, signal })),
    retry,
  });

export const truthQuery = queryOptions({
  queryKey: ['truth'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/truth', { signal })),
  retry,
  staleTime: Infinity,
});

export const rulesQuery = queryOptions({
  queryKey: ['rules'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/rules', { signal })),
  retry,
});

/** Who did what, page by page. */
export const logQuery = infiniteQueryOptions({
  queryKey: ['log'],
  queryFn: ({ pageParam, signal }) =>
    unwrap(api.GET('/api/v1/log', { params: { query: pageParam ? { after: pageParam } : {} }, signal })),
  initialPageParam: null as string | null,
  getNextPageParam: (last) => last.next,
  retry,
});
