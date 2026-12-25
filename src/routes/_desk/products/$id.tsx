import { createFileRoute, notFound } from '@tanstack/react-router';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { ProductOne } from '~/components/products/one';
import { productQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/products/$id')({
  loader: async ({ context: { queryClient }, params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id < 1) throw notFound();
    await Promise.all([queryClient.ensureQueryData(productQuery(id)), loadShop(queryClient)]);
  },
  head: titled('products.title'),
  component: One,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});

function One() {
  return <ProductOne id={Number(Route.useParams().id)} />;
}
