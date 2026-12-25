import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { FreshPage } from '~/components/fresh/page';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { markdownsQuery } from '~/lib/api/queries';
import { idInAddress } from '~/lib/search';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/fresh')({
  validateSearch: z.object({ plan: idInAddress, store: idInAddress, category: idInAddress }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(markdownsQuery()), loadShop(queryClient)]).then(() => undefined),
  head: titled('fresh.title'),
  component: Fresh,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function Fresh() {
  const navigate = Route.useNavigate();
  return (
    <FreshPage
      search={Route.useSearch()}
      onSearch={(search) => void navigate({ search, replace: true, resetScroll: false })}
    />
  );
}
