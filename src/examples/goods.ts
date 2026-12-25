import type { Api } from '~/lib/api/client';
import { addDays } from '~/lib/dates';
import { dice, round } from './dice';
import {
  at,
  categoryOf,
  FIRST_DAY,
  net,
  products,
  shareOf,
  stores,
  storesOf,
  type Cell,
  type Product,
} from './shop';

/** What goes off, what lies in the wrong store, and the labels on the shelves. */

const PERCENTS = [0, 10, 20, 25, 30, 40, 50, 60];
/** Throwing a pack away costs a little too. */
const BIN = 10;

type Batch = {
  product: Product;
  store: Api['Store'];
  price: number;
  units: number;
  daysLeft: number;
  normal: number;
};

/** What is expected to be sold on a day: a sticker pulls, an old pack is liked less. */
function soldOn(batch: Batch, left: number, daysLeft: number, percent: number): number {
  const wanted =
    batch.normal * 0.62 * (1 - percent / 100) ** -2.3 * Math.exp(-0.32 * Math.max(0, 4 - daysLeft));
  return left <= 0 ? 0 : left * (1 - Math.exp(-wanted / left));
}

const reduced = (price: number, percent: number) => Math.floor((price * (100 - percent)) / 500) * 5;

type Way = { percents: number[]; money: number; sold: number; left: number };

/** The best percentages from this day to the last one; they never go down again. */
function best(batch: Batch, left: number, daysLeft: number, from: number): Way {
  if (daysLeft === 0) return { percents: [], money: -BIN * left, sold: 0, left };
  return PERCENTS.filter((percent) => percent >= from)
    .map((percent) => follow(batch, left, daysLeft, percent))
    .reduce((top, way) => (way.money > top.money ? way : top));
}

function follow(batch: Batch, left: number, daysLeft: number, percent: number, then = best): Way {
  const sold = soldOn(batch, left, daysLeft, percent);
  const rest = then(batch, left - sold, daysLeft - 1, percent);
  return {
    percents: [percent, ...rest.percents],
    money: sold * net(reduced(batch.price, percent)) + rest.money,
    sold: sold + rest.sold,
    left: rest.left,
  };
}

const fixed =
  (rule: (daysLeft: number) => number) =>
  (batch: Batch, left: number, daysLeft: number): Way =>
    daysLeft === 0
      ? { percents: [], money: -BIN * left, sold: 0, left }
      : follow(batch, left, daysLeft, rule(daysLeft), fixed(rule));
/** The usual rule: 30 percent off on the last days, by the life of the goods. */
const usual = (life: number) =>
  fixed((daysLeft) => (daysLeft <= (life <= 5 ? 1 : life <= 8 ? 2 : 3) ? 30 : 0));
const nothing = fixed(() => 0);

function batchOf(cells: readonly Cell[], id: number): Batch | undefined {
  const place = id % 10_000;
  const product = products[Math.floor(place / 20)];
  const store = stores[place % 20];
  const cell = product && store && cells[(product.id - 1) * 4 + store.cluster_id - 1];
  if (!cell || product.life_days === 0) return undefined;
  const luck = dice(id, 11);
  const normal = (cell.units / 7) * shareOf(store);
  const daysLeft = Math.min(product.life_days - 1, luck.whole(1, 4));
  const units = Math.round(normal * daysLeft * luck.between(0.9, 1.9)) + 2;
  return { product, store, price: cell.price, units, daysLeft: Math.max(1, daysLeft), normal };
}

/** One in twenty of the fresh goods in each store has a pile that will not be sold in time. */
export function markdownsOf(dayNumber: number, cells: readonly Cell[]): Api['MarkdownRow'][] {
  const rows: Api['MarkdownRow'][] = [];
  for (const product of products) {
    if (product.life_days === 0) continue;
    for (const store of stores) {
      const id = (dayNumber + 1) * 10_000 + (product.id - 1) * 20 + store.id - 1;
      if (dice(id, 3).chance(0.05)) {
        const row = markdownRow(id, dayNumber, cells);
        if (row && row.gain_over_nothing_fils > 100) rows.push(row);
      }
    }
  }
  return rows.sort((a, b) => b.gain_over_nothing_fils - a.gain_over_nothing_fils);
}

function markdownRow(id: number, dayNumber: number, cells: readonly Cell[]) {
  const batch = batchOf(cells, id);
  if (!batch) return undefined;
  const { product, store, units, daysLeft, price } = batch;
  const plan = best(batch, units, daysLeft, 0);
  const today = addDays(FIRST_DAY, dayNumber);
  // What it would take if four in ten of the buyers did not come.
  const slow = best({ ...batch, normal: batch.normal * 0.6 }, units, daysLeft, plan.percents[0] ?? 0);
  let left = units;
  const steps = plan.percents.map((percent, day) => {
    const sold = soldOn(batch, left, daysLeft - day, percent);
    left -= sold;
    return {
      day: addDays(today, day),
      percent_off: percent,
      price_fils: percent ? reduced(price, percent) : price,
      sold: round(sold),
      left: round(left),
    };
  });
  const row: Api['MarkdownRow'] = {
    id,
    store_id: store.id,
    product_id: product.id,
    units,
    last_day: addDays(today, daysLeft - 1),
    days_left: daysLeft,
    price_fils: price,
    steps,
    money_fils: Math.round(plan.money),
    gain_over_nothing_fils: Math.round(plan.money - nothing(batch, units, daysLeft).money),
    gain_over_usual_fils: Math.round(plan.money - usual(product.life_days)(batch, units, daysLeft).money),
    at_most_percent: Math.max(...plan.percents, ...slow.percents),
    state: 'open',
    decided_by: null,
  };
  return row;
}

export function markdownPage(row: Api['MarkdownRow'], cells: readonly Cell[]): Api['MarkdownPage'] {
  const batch = batchOf(cells, row.id);
  if (!batch) throw new Error('A markdown without its pile');
  const { units, daysLeft, product } = batch;
  const way = (code: 'plan' | 'usual' | 'nothing', result: Way) => ({
    code,
    money_fils: Math.round(result.money),
    sold: round(result.sold),
    thrown_away: round(result.left),
  });
  const plan = best(batch, units, daysLeft, 0);
  // What is over at the end is a count of rare events.
  const mean = plan.left;
  const chances: Api['Chance'][] = [];
  let chance = Math.exp(-mean);
  for (let left = 0; left <= Math.min(units, 8); left += 1) {
    if (chance >= 0.005) chances.push({ left, percent: round(100 * chance) });
    chance *= mean / (left + 1);
  }
  return {
    markdown: row,
    ways: [
      way('plan', plan),
      way('usual', usual(product.life_days)(batch, units, daysLeft)),
      way('nothing', nothing(batch, units, daysLeft)),
    ],
    today: PERCENTS.map((percent) => ({
      percent_off: percent,
      price_fils: percent ? reduced(batch.price, percent) : batch.price,
      sold_today: round(soldOn(batch, units, daysLeft, percent)),
      money_fils: Math.round(follow(batch, units, daysLeft, percent).money),
    })),
    left_at_the_end: chances,
    sold_per_day_normally: round(batch.normal),
    moving_instead_fils: dice(row.id, 4).chance(0.6) ? Math.round(plan.money * 0.8) : null,
  };
}

/** By road: the straight line times 1.3. */
export function kilometres(from: Api['Store'], to: Api['Store']): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const half =
    Math.sin(radians(to.latitude - from.latitude) / 2) ** 2 +
    Math.cos(radians(from.latitude)) *
      Math.cos(radians(to.latitude)) *
      Math.sin(radians(to.longitude - from.longitude) / 2) ** 2;
  return round(1.3 * 2 * 6371 * Math.asin(Math.sqrt(half)));
}

export function balanceOf(dayNumber: number, cells: readonly Cell[]): Api['BalancePage'] {
  const luck = dice(dayNumber, 21);
  const tomorrow = addDays(FIRST_DAY, dayNumber + 1);
  const order = [...stores].sort((a, b) => dice(dayNumber, a.id, 8).next() - dice(dayNumber, b.id, 8).next());
  const full = order.slice(0, 7);
  const needy = order.slice(7, 17);
  const lorries = full.slice(0, 6).map((from, number): Api['Lorry'] => {
    // The nearest store that is short of something.
    const to = needy.reduce((near, one) => (kilometres(from, one) < kilometres(from, near) ? one : near));
    needy.splice(needy.indexOf(to), 1);
    const lines = Array.from({ length: luck.whole(4, 9) }, (_, line) => {
      const product = at(products, 1 + ((luck.whole(0, 299) + 31 * line) % 300));
      const cell = at(cells, (product.id - 1) * 4 + to.cluster_id);
      const crates = luck.whole(1, 3);
      const units = crates * product.per_crate;
      return {
        product_id: product.id,
        units,
        crates,
        gain_fils: Math.round(units * (net(cell.price) - cell.cost * 0.45)),
      };
    });
    const way = kilometres(from, to);
    const cost = Math.round(4_500 + 220 * way);
    return {
      id: (dayNumber + 1) * 100 + number + 1,
      from_store_id: from.id,
      to_store_id: to.id,
      kilometres: way,
      crates: lines.reduce((sum, line) => sum + line.crates, 0),
      crates_max: 40,
      cost_fils: cost,
      gain_fils: lines.reduce((sum, line) => sum + line.gain_fils, 0) - cost,
      lines,
      leaves: tomorrow,
      state: 'open',
      decided_by: null,
    };
  });
  const paying = lorries.filter((lorry) => lorry.gain_fils > 0);
  const cases = Array.from({ length: 26 }, (): Api['StockCase'] => {
    const product = luck.pick(products);
    const store = luck.pick(full);
    const cell = at(cells, (product.id - 1) * 4 + store.cluster_id);
    const units = product.per_crate * luck.whole(1, 3);
    const worth = units * net(cell.price);
    const target = luck.chance(0.8) ? luck.pick(order.slice(7, 17)) : null;
    const move = target && Math.round(worth * luck.between(0.55, 0.95) - 400);
    const markDown = Math.round(worth * luck.between(0.5, 0.8));
    const wait = Math.round(worth * (product.life_days ? luck.between(0.1, 0.6) : luck.between(0.6, 0.9)));
    const most = Math.max(move ?? 0, markDown, wait);
    return {
      product_id: product.id,
      store_id: store.id,
      units,
      move_to_store_id: target?.id ?? null,
      move_fils: move,
      mark_down_fils: markDown,
      wait_fils: wait,
      choice: most === move ? 'move' : most === markDown ? 'mark_down' : 'wait',
    };
  });
  const total = (pick: (lorry: Api['Lorry']) => number) => paying.reduce((sum, one) => sum + pick(one), 0);
  return {
    day: addDays(FIRST_DAY, dayNumber),
    stores: stores.map((store) => {
      const own = dice(dayNumber, store.id, 22);
      const much = full.includes(store) ? own.whole(9, 22) : own.whole(0, 5);
      const short = order.slice(7, 17).includes(store) ? own.whole(8, 19) : own.whole(0, 5);
      return { store_id: store.id, too_much: much, short, worth_fils: 420 * much + 910 * short };
    }),
    lorries: paying,
    cases,
    gain_fils: total((one) => one.gain_fils),
    cost_fils: total((one) => one.cost_fils),
    units: total((one) => one.lines.reduce((sum, line) => sum + line.units, 0)),
    kilometres: round(total((one) => one.kilometres)),
    empty_shelf_percent: 1.7,
    empty_shelf_without_percent: 2.6,
  };
}

/** The electronic labels of one store. One in a hundred did not answer and still shows an old price. */
export function shelfOf(
  store: Api['Store'],
  dayNumber: number,
  cells: readonly Cell[],
  mended: ReadonlySet<string>,
  markdowns: readonly Api['MarkdownRow'][],
): Api['StoreShelf'] {
  const labels = products.map((product): Api['ShelfLabel'] => {
    const cell = at(cells, (product.id - 1) * 4 + store.cluster_id);
    const luck = dice(product.id, store.id, 41);
    const silent = luck.chance(0.011) && !mended.has(`${String(store.id)}/${String(product.id)}`);
    const waiting = !silent && luck.chance(0.004);
    const old = Math.round((cell.price * (luck.chance(0.5) ? 0.94 : 1.06)) / 5) * 5;
    const sticker = markdowns.find(
      (one) => one.store_id === store.id && one.product_id === product.id && one.state === 'approved',
    );
    const shows = silent || waiting ? old : cell.price;
    return {
      product_id: product.id,
      state: silent ? 'silent' : waiting ? 'waiting' : 'right',
      shows_fils: shows,
      should_show_fils: cell.price,
      till_fils: Math.min(shows, cell.price),
      markdown_percent: sticker?.steps[0]?.percent_off ?? 0,
      tries: silent ? 3 : waiting ? luck.whole(1, 2) : 1,
      since: addDays(FIRST_DAY, dayNumber - (silent || waiting ? 0 : luck.whole(1, 60))),
    };
  });
  const count = (state: Api['ShelfLabel']['state']) => labels.filter((one) => one.state === state).length;
  return {
    store: {
      store_id: store.id,
      labels: labels.length,
      right: count('right'),
      waiting: count('waiting'),
      silent: count('silent'),
    },
    labels,
  };
}

/** How many labels of a cluster belong to one price: one in every store. */
export const labelsOf = (cluster: number) => storesOf(cluster).length;
export const isFresh = (product: Product) => categoryOf(product).fresh;
