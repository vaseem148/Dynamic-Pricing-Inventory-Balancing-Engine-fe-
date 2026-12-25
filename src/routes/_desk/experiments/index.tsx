import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ExperimentsPage } from '~/components/experiments/list';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { experimentsQuery } from '~/lib/api/queries';
import { idInAddress } from '~/lib/search';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

/** `?plan=true` opens the planning, `?product=12` opens it for this product. */
export const Route = createFileRoute('/_desk/experiments/')({
  validateSearch: z.object({ plan: z.boolean().optional().catch(undefined), product: idInAddress }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(experimentsQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('experiments.title'),
  component: Experiments,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function Experiments() {
  const { plan, product } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ExperimentsPage
      planning={plan === true || product !== undefined}
      product={product}
      onPlanning={(open) =>
        void navigate({ search: open ? { plan: true } : {}, replace: true, resetScroll: false })
      }
    />
  );
}
