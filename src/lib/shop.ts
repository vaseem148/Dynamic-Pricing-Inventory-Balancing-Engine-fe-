import { type QueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useLocale } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { catalogueQuery, productsQuery } from '~/lib/api/queries';

type Product = Api['ProductRow'];

/** The names behind the ids of the API, in the language of the page. An id that is not known (it should not happen) gives
 *  an empty name and never breaks a page. */
export type Shop = {
  catalogue: Api['Catalogue'];
  products: readonly Product[];
  productOf: (id: number) => Product | undefined;
  /** `White khubz` */
  product: (id: number) => string;
  /** `Furnaya, 6 pieces` */
  detail: (id: number) => string;
  store: (id: number) => string;
  cluster: (id: number) => string;
  category: (id: number) => string;
  categoryOf: (product: number) => number;
};

export function useShop(): Shop {
  const locale = useLocale();
  const { data: catalogue } = useSuspenseQuery(catalogueQuery);
  const { data: list } = useSuspenseQuery(productsQuery);
  return useMemo(() => {
    const products = new Map(list.items.map((product) => [product.id, product]));
    const names = (things: readonly { id: number; name: Api['Words'] }[]) =>
      new Map(things.map((thing) => [thing.id, thing.name[locale]]));
    const stores = names(catalogue.stores);
    const clusters = names(catalogue.clusters);
    const categories = names(catalogue.categories);
    return {
      catalogue,
      products: list.items,
      productOf: (id) => products.get(id),
      product: (id) => products.get(id)?.name[locale] ?? '',
      detail: (id) => {
        const product = products.get(id);
        return product ? `${product.brand}, ${product.size}` : '';
      },
      store: (id) => stores.get(id) ?? '',
      cluster: (id) => clusters.get(id) ?? '',
      category: (id) => categories.get(id) ?? '',
      categoryOf: (id) => products.get(id)?.category_id ?? 0,
    };
  }, [catalogue, list, locale]);
}

/** For the loader of a page that uses `useShop`. */
export const loadShop = (client: QueryClient) =>
  Promise.all([client.ensureQueryData(catalogueQuery), client.ensureQueryData(productsQuery)]);
