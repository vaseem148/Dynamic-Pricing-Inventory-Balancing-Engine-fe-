import type { Api } from '~/lib/api/client';
import data from './catalogue.json';
import { dice, round } from './dice';

/** The numbers behind the examples: one small market in which prices, sales and profit belong together, so that a curve on a
 *  page has its top where the sentence beside it says. Much simpler than the market of the API, and made in milliseconds. */

export type Product = Omit<(typeof data.products)[number], never>;
export const CHAIN = { en: 'Tamra Markets', ar: 'أسواق تمرة' };
export const RIVALS = [
  { id: 1, name: 'Sidra Hyper' },
  { id: 2, name: 'Noor Basket' },
  { id: 3, name: 'Wadi Fresh' },
];
export const { clusters, categories, groups, products } = data;
export const stores = data.stores as Omit<Api['Store'], never>[];
export const FIRST_DAY = '2027-01-18';
export const LAST_DAY_NUMBER = 59;
const VAT = 1.05;

export const productOf = (id: number) => at(products, id);
export const groupOf = (product: Product) => at(groups, product.group_id);
export const categoryOf = (product: Product) => at(categories, groupOf(product).category_id);
export const storesOf = (cluster: number) => stores.filter((store) => store.cluster_id === cluster);

/** Ids are the number of the row, beginning with one. */
export function at<One>(list: readonly One[], id: number): One {
  const one = list[id - 1];
  if (one === undefined) throw new Error(`There is no ${String(id)} in a list of ${String(list.length)}`);
  return one;
}

const ENDINGS_SMALL = [0, 25, 50, 75, 95, 99];
const ENDINGS = [0, 50, 75, 95, 99];
const steps = (from: number, to: number, endings: number[]) =>
  Array.from({ length: to - from }, (_, one) => endings.map((end) => 100 * (from + one) + end)).flat();
/** The prices that may stand on a label. */
export const LADDER = [
  ...Array.from({ length: 50 }, (_, one) => 50 + 5 * one),
  ...steps(3, 10, ENDINGS_SMALL),
  ...steps(10, 200, ENDINGS),
];
export const nearest = (fils: number) =>
  LADDER.reduce((best, price) => (Math.abs(price - fils) < Math.abs(best - fils) ? price : best));

/** How strongly buyers react to the price, by category: percent fewer sold when it costs one percent more. */
const REACTION = [2.8, 3.0, 3.5, 3.3, 3.7, 4.0, 3.4, 3.9, 3.2, 3.1, 3.5, 3.3];
/** The same by cluster, added. People in the towers look at a price less than people in the busy streets. */
const CLUSTER = [-0.35, -0.15, 0.2, 0.3];
/** Of the buyers who leave a product, so many take another one of its group. */
export const STAY = 0.34;

/** One product in one cluster of stores, on the evening before the first day. */
export type Cell = {
  product: Product;
  cluster: number;
  price: number;
  cost: number;
  /** Percent, in the last eight weeks. */
  costChange: number;
  truth: number;
  reaction: Api['Estimate'];
  /** Sold per week at that price. */
  units: number;
  /** What a pack of a neighbour leaves in the till, without VAT and cost. */
  neighbourMargin: number;
};

export const net = (price: number) => price / VAT;
export const margin = (price: number, cost: number) => round((100 * (net(price) - cost)) / net(price));

type Curve = Pick<Cell, 'price' | 'cost' | 'units' | 'neighbourMargin'>;
export const unitsAt = (cell: Curve, price: number, reaction: number) =>
  cell.units * (price / cell.price) ** -reaction;
/** Profit per week of the product, and of its neighbours for the buyers that move over to them or back. */
export const profitAt = (cell: Curve, price: number, reaction: number) => {
  const units = unitsAt(cell, price, reaction);
  return units * (net(price) - cell.cost) + STAY * (cell.units - units) * cell.neighbourMargin;
};

function makeCell(product: Product, cluster: number): Cell {
  const luck = dice(product.id, cluster);
  const ofProduct = dice(product.id);
  const category = categoryOf(product);
  const usual = at(REACTION, category.id) + at(CLUSTER, cluster) - 0.3 * product.tier;
  const truth = Math.max(
    2.3,
    usual + (product.known_value ? 0.35 : 0) + ofProduct.normal(0, 0.3) + luck.normal(0, 0.15),
  );
  const spread = luck.between(0.16, 0.34);
  const guess = Math.max(2.1, truth + luck.normal(0, spread));
  // Most costs stand still; one in four has moved, and the old price has not followed yet.
  const costChange = ofProduct.chance(0.27) ? round(ofProduct.normal(1.2, 4.5)) : 0;
  const cost = Math.round(product.cost_fils * (1 + costChange / 100));
  const size = 1.15 - 0.25 * Math.log10(product.cost_fils / 300);
  const units =
    95 *
    size *
    Math.exp(ofProduct.normal(-0.15, 0.5) + luck.normal(0, 0.2)) *
    (product.known_value ? 1.8 : 1) *
    (product.tier === 1 ? 0.55 : 1);
  const neighbourMargin = product.cost_fils * 0.5;
  // The old price was right for the old cost, give or take what a person does not see.
  const before = { price: product.cost_fils * 1.5, cost: product.cost_fils, units, neighbourMargin };
  const top = (guess * product.cost_fils + guess * STAY * neighbourMargin) / (guess - 1);
  const price = nearest(net(top) * VAT * VAT * Math.exp(luck.normal(product.known_value ? -0.03 : 0, 0.055)));
  return {
    product,
    cluster,
    price,
    cost,
    costChange,
    truth: round(truth, 2),
    reaction: {
      value: round(guess, 2),
      low: round(guess - 1.645 * spread, 2),
      high: round(guess + 1.645 * spread, 2),
    },
    units: Math.max(6, before.units),
    neighbourMargin,
  };
}

/** 300 products times 4 clusters, the clusters of a product side by side. */
export const cells: readonly Cell[] = products.flatMap((product) =>
  clusters.map((cluster) => makeCell(product, cluster.id)),
);
export const cellOf = (product: number, cluster: number): Cell => at(cells, (product - 1) * 4 + cluster);
export const cellsOf = (product: number): Cell[] => clusters.map((cluster) => cellOf(product, cluster.id));

/** What the other shops ask. Only the products that everybody knows are compared. */
export function rivalPrices(product: Product): { rival_id: number; price_fils: number }[] {
  if (!product.known_value) return [];
  const luck = dice(product.id, 77);
  const mean = cellsOf(product.id).reduce((sum, cell) => sum + cell.price, 0) / clusters.length;
  const level = luck.normal(0.01, 0.045);
  return RIVALS.map((rival) => ({
    rival_id: rival.id,
    price_fils: nearest(mean * Math.exp(level + luck.normal(0, 0.03))),
  }));
}

export const households = stores.reduce((sum, store) => sum + store.households, 0);
/** The part of a cluster's sales that one store of it makes. */
export function shareOf(store: Api['Store']): number {
  const all = storesOf(store.cluster_id).reduce((sum, one) => sum + one.households, 0);
  return store.households / all;
}
