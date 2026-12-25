import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { StockPage } from '~/components/stock/page';
import { balanceQuery } from '~/lib/api/queries';
import { idInAddress } from '~/lib/search';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/stock')({
  validateSearch: z.object({ lorry: idInAddress, store: idInAddress }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(balanceQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('stock.title'),
  component: Stock,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function Stock() {
  const navigate = Route.useNavigate();
  return (
    <StockPage
      search={Route.useSearch()}
      onSearch={(search) => void navigate({ search, replace: true, resetScroll: false })}
    />
  );
}
