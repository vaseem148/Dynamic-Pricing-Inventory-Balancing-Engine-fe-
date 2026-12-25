import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { Shell } from '~/components/frame/shell';
import type { Waiting } from '~/components/frame/pages';
import { useLocale } from '~/i18n';
import { changeRole, nextDay, setClock, signOut, startAgain } from '~/lib/api/actions';
import { catalogueQuery, productsQuery, todayQuery } from '~/lib/api/queries';
import { homeOf } from '~/lib/rights';
import { requireDesk, useMe } from '~/lib/session';
import { useStream } from '~/lib/stream';

/** Everything behind the sign-in: the frame, the clock and the live stream. The pages stand in `_desk/`. */
export const Route = createFileRoute('/_desk')({
  beforeLoad: ({ context }) => requireDesk(context.queryClient),
  loader: async ({ context }) => {
    const numbers = Promise.all([
      context.queryClient.prefetchQuery(catalogueQuery),
      context.queryClient.prefetchQuery(todayQuery),
    ]);
    // The first page comes with its numbers in the frame. After that nothing waits for them.
    if (import.meta.env.SSR) await numbers;
  },
  component: Desk,
});

/** The kinds of the first page's list, and the pages on which they are decided. */
const PAGE_OF = {
  proposals: 'prices',
  markdowns: 'fresh',
  lorries: 'stock',
  silent_labels: 'labels',
  experiments: 'experiments',
} as const;

function Desk() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const locale = useLocale();
  const me = useMe();
  useStream();
  const [searched, setSearched] = useState(false);
  const { data: catalogue } = useQuery(catalogueQuery);
  const { data: today } = useQuery(todayQuery);
  const { data: products } = useQuery({ ...productsQuery, enabled: searched });
  const play = useMutation(setClock(client));
  const next = useMutation(nextDay(client));
  const role = useMutation(changeRole(client));
  const again = useMutation(startAgain(client));
  const out = useMutation(signOut(client));

  // Every month has a pay day: beside the clock stands what a visitor should prepare for.
  const bigEvent = today?.events.find((one) => one.code !== 'pay_day');
  const waiting = useMemo(() => {
    const counts: Waiting = {};
    for (const item of today?.to_do ?? []) counts[PAGE_OF[item.kind]] = item.count;
    return counts;
  }, [today]);
  const findable = useMemo(
    () =>
      (products?.items ?? []).map((product) => ({
        id: product.id,
        name: product.name[locale],
        detail: `${product.brand} · ${product.size}`,
      })),
    [products, locale],
  );

  return (
    <Shell
      me={me}
      stores={catalogue?.stores ?? []}
      event={bigEvent ?? today?.events[0]}
      waiting={waiting}
      products={findable}
      onSearchOpen={() => {
        setSearched(true);
      }}
      onPlay={(playing) => {
        play.mutate({ playing });
      }}
      onNextDay={() => {
        next.mutate();
      }}
      onRole={(chosen, storeId) => {
        role.mutate(
          { role: chosen, store_id: storeId ?? null },
          {
            onSuccess: () => {
              if (chosen !== me.role) void navigate({ href: homeOf(chosen) });
            },
          },
        );
      }}
      onStartAgain={() => {
        again.mutate(undefined, { onSuccess: () => void navigate({ href: homeOf(me.role) }) });
      }}
      onSignOut={() => {
        out.mutate(undefined, { onSuccess: () => void navigate({ to: '/' }) });
      }}
    >
      <Outlet />
    </Shell>
  );
}
