import { createFileRoute, notFound } from '@tanstack/react-router';
import { ExperimentPage } from '~/components/experiments/one';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { experimentQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/experiments/$id')({
  loader: async ({ context: { queryClient }, params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id < 1) throw notFound();
    await Promise.all([queryClient.ensureQueryData(experimentQuery(id)), loadShop(queryClient)]);
  },
  head: titled('experiments.title'),
  component: One,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function One() {
  return <ExperimentPage id={Number(Route.useParams().id)} />;
}
