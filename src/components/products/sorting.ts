import type { Api } from '~/lib/api/client';

export type Product = Api['ProductRow'];

export const SORTS = ['name', 'price', 'margin', 'units', 'change', 'reaction', 'stock'] as const;
export type Sort = (typeof SORTS)[number];
export type Way = 'asc' | 'desc';

/** What a click on the head of a column brings first: names from A on, everything else with the largest on top. */
export const firstWay = (sort: Sort): Way => (sort === 'name' ? 'asc' : 'desc');

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const VALUES: Record<Exclude<Sort, 'name'>, (product: Product) => number> = {
  price: (product) => mean(product.prices_fils),
  margin: (product) => product.margin_percent,
  units: (product) => product.units_last_week,
  change: (product) => product.change_percent,
  reaction: (product) => product.reaction.value,
  stock: (product) => product.stock_days,
};

export type Wanted = { words: string; category: number | undefined; sort: Sort; way: Way };

/** The products that fit, in the wanted order; equal ones by their name. */
export function chosen(
  products: readonly Product[],
  { words, category, sort, way }: Wanted,
  locale: 'en' | 'ar',
): Product[] {
  const letters = words.trim().toLowerCase();
  const byName = (a: Product, b: Product) => a.name[locale].localeCompare(b.name[locale], locale);
  const turn = way === 'asc' ? 1 : -1;
  return products
    .filter((product) => category === undefined || product.category_id === category)
    .filter(
      (product) =>
        !letters ||
        `${product.name.en} ${product.name.ar} ${product.brand} ${product.size}`
          .toLowerCase()
          .includes(letters),
    )
    .sort((a, b) => {
      if (sort === 'name') return turn * byName(a, b);
      return turn * (VALUES[sort](a) - VALUES[sort](b)) || byName(a, b);
    });
}
