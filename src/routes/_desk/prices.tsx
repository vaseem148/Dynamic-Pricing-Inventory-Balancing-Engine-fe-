import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { PricesPage } from '~/components/prices/page';
import { DRIVERS } from '~/components/prices/queue';
import { proposalsQuery } from '~/lib/api/queries';
import { idInAddress } from '~/lib/search';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

/** The list of the proposals, and in its outlet the one that is open: beside it on a laptop, alone on a phone. */
export const Route = createFileRoute('/_desk/prices')({
  validateSearch: z.object({
    category: idInAddress,
    cluster: idInAddress,
    reason: z.enum(DRIVERS).optional().catch(undefined),
    sort: z.enum(['change', 'sure', 'name']).optional().catch(undefined),
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(proposalsQuery()), loadShop(queryClient)]).then(() => undefined),
  head: titled('prices.title'),
  component: PricesPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
