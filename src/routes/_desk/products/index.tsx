import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { ProductsPage } from '~/components/products/page';
import { SORTS } from '~/components/products/sorting';
import { idInAddress } from '~/lib/search';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/products/')({
  validateSearch: z.object({
    category: idInAddress,
    sort: z.enum(SORTS).optional().catch(undefined),
    way: z.enum(['asc', 'desc']).optional().catch(undefined),
  }),
  loader: ({ context: { queryClient } }) => loadShop(queryClient).then(() => undefined),
  head: titled('products.title'),
  component: Products,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function Products() {
  const navigate = Route.useNavigate();
  return (
    <ProductsPage
      search={Route.useSearch()}
      onSearch={(search) => {
        void navigate({ search, replace: true, resetScroll: false });
      }}
    />
  );
}
