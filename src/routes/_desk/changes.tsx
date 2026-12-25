import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ChangesPage } from '~/components/changes/page';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { changesQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/changes')({
  validateSearch: z.object({
    state: z.enum(['planned', 'on_shelf', 'taken_back']).optional().catch(undefined),
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(changesQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('changes.title'),
  component: Changes,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function Changes() {
  const { state } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ChangesPage
      view={state ?? 'all'}
      onView={(view) => {
        void navigate({ search: view === 'all' ? {} : { state: view }, replace: true });
      }}
    />
  );
}
