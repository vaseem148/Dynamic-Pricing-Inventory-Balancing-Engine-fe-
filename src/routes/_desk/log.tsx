import { createFileRoute } from '@tanstack/react-router';
import { LogPage } from '~/components/log/page';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { logQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/log')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureInfiniteQueryData(logQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('log.title'),
  component: LogPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
