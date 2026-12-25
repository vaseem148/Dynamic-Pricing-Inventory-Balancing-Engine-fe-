import { createFileRoute } from '@tanstack/react-router';
import { TruthPage } from '~/components/truth/page';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { truthQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/truth')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(truthQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('truth.title'),
  component: TruthPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
