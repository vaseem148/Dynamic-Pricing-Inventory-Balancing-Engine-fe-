import { createFileRoute } from '@tanstack/react-router';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { TodayPage } from '~/components/today/page';
import { todayQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/today')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(todayQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('today.pageTitle'),
  component: TodayPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
