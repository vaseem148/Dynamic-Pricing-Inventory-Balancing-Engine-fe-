import type { Api } from '~/lib/api/client';
import { addDays, weekdayOf } from '~/lib/dates';
import { dice, round } from './dice';
import { pastPrices, stockDays } from './proposals';
import {
  at,
  categories,
  categoryOf,
  cellsOf,
  clusters,
  FIRST_DAY,
  margin,
  net,
  products,
  profitAt,
  rivalPrices,
  shareOf,
  STAY,
  stores,
  type Cell,
  type Product,
} from './shop';
import { calendarOn } from './trials';

/** The first page and the products. */

const RAMADAN_2027 = '2027-02-08';
/** From Monday to Sunday: the weekend begins on Friday evening. */
const WEEKDAY = [0.88, 0.86, 0.91, 0.98, 1.12, 1.2, 1.05];
const mean = (list: number[]) => list.reduce((sum, one) => sum + one, 0) / list.length;

/** What sells more or less in a week, by the calendar: Ramadan moves with the moon, summer does not. */
function season(category: string, day: string): number {
  const inside = (from: string, to: string) => day >= from && day <= to;
  const ramadan =
    inside('2025-02-24', '2025-03-29') ||
    inside('2026-02-12', '2026-03-19') ||
    inside('2027-02-02', '2027-03-09');
  const pull: Record<string, number> = {
    sweets: 1.6,
    drinks: 1.42,
    rice: 1.3,
    oil: 1.28,
    dairy: 1.22,
    cans: 1.2,
  };
  if (ramadan) return pull[category] ?? 1.03;
  if (day.slice(5) >= '06-15' && day.slice(5) <= '09-15') return category === 'drinks' ? 1.32 : 0.95;
  return 1;
}

/** One day of the whole chain with the old rule. */
function oldRuleDay(day: string): Api['DayFigures'] {
  const luck = dice(Number(day.replaceAll('-', '')));
  const factor = at(WEEKDAY, weekdayOf(day)) * (day >= RAMADAN_2027 ? 1.24 : day >= '2027-02-01' ? 1.13 : 1);
  const sales = Math.round(26_400_000 * factor * luck.between(0.965, 1.035));
  return {
    day,
    sales_fils: sales,
    profit_fils: Math.round(sales * luck.between(0.302, 0.322)),
    units: Math.round(sales / 1_395),
    visits: Math.round(sales / 11_300),
    wasted_fils: Math.round(505_000 * luck.between(0.75, 1.25)),
    empty_shelf_percent: round(luck.between(1.3, 3.1)),
  };
}

/** The same day with the decisions of the desk. The gain grows while more and more categories have been looked at. */
export function ourDay(dayNumber: number, approved: number): Api['DayFigures'] {
  const old = oldRuleDay(addDays(FIRST_DAY, dayNumber));
  if (dayNumber < 0) return old;
  const reach = Math.min(1, approved / 160) * 0.6 + Math.min(1, dayNumber / 14) * 0.4;
  const luck = dice(dayNumber, 91);
  return {
    ...old,
    sales_fils: Math.round(old.sales_fils * (1 + 0.02 * reach)),
    profit_fils: Math.round(old.profit_fils * (1 + 0.105 * reach + luck.normal(0, 0.006))),
    wasted_fils: Math.round(old.wasted_fils * (1 - 0.3 * reach)),
    empty_shelf_percent: round(old.empty_shelf_percent * (1 - 0.25 * reach)),
  };
}

type Day = { ours: Api['DayFigures']; old: number };

export function todayPage(
  dayNumber: number,
  days: readonly Day[],
  toDo: Api['ToDoItem'][],
  news: Api['NewsItem'][],
): Api['TodayPage'] {
  const today = addDays(FIRST_DAY, dayNumber);
  const figures = Array.from(
    { length: 28 },
    (_, back) => days[dayNumber - 28 + back]?.ours ?? ourDay(dayNumber - 28 + back, 0),
  );
  const gain = days.reduce((sum, day) => sum + day.ours.profit_fils - day.old, 0);
  const old = days.reduce((sum, day) => sum + day.old, 0);
  return {
    yesterday: figures.at(-1) as Api['DayFigures'],
    week_before: figures.at(-8) as Api['DayFigures'],
    last_days: figures,
    against_old_rule: {
      days: days.map((day) => ({
        day: day.ours.day,
        ours_fils: day.ours.profit_fils,
        old_rule_fils: day.old,
      })),
      gain_fils: gain,
      gain_percent: old ? round((100 * gain) / old) : 0,
    },
    to_do: toDo,
    events: calendarOn(today)
      .events.filter((event) => !event.past)
      .slice(0, 4)
      .map(({ code, name, starts, ends, depends_on_the_moon, effects }) => ({
        code,
        name,
        starts,
        ends,
        depends_on_the_moon,
        days_until: Math.round((Date.parse(starts) - Date.parse(today)) / 86_400_000),
        strongest_category_id: effects[0]?.category_id ?? 1,
        strongest_percent: effects[0]?.percent.value ?? 0,
      })),
    news,
  };
}

export const oldRuleProfit = (dayNumber: number) => oldRuleDay(addDays(FIRST_DAY, dayNumber)).profit_fils;

const own = (cells: readonly Cell[], product: Product) => cells.slice((product.id - 1) * 4, product.id * 4);

const twoYears = new Map<number, Api['ProductWeek'][]>();

/** Units of all stores in each week; week 0 begins 103 weeks before the first day. The same for every visit, so each product
 *  is worked out once. */
function weeksOf(product: Product): Api['ProductWeek'][] {
  const weeks = twoYears.get(product.id) ?? makeWeeks(product);
  twoYears.set(product.id, weeks);
  return weeks;
}

function makeWeeks(product: Product): Api['ProductWeek'][] {
  const luck = dice(product.id, 13);
  const start = addDays(FIRST_DAY, -7 * 103);
  const category = categoryOf(product).key;
  const base = cellsOf(product.id);
  const pasts = base.map(pastPrices);
  const drift = luck.between(-0.12, 0.16);
  const events = calendarOn(FIRST_DAY).events;
  return Array.from({ length: 103 }, (_, week) => {
    const starts = addDays(start, 7 * week);
    const offer = luck.chance(0.06);
    const prices = base.map((cell, place) => {
      const price = pasts[place]?.findLast((one) => one.starts <= starts)?.price_fils ?? cell.price;
      return offer ? Math.round((price * 0.85) / 5) * 5 : price;
    });
    const units = base.reduce(
      (sum, cell, place) => sum + cell.units * ((prices[place] ?? cell.price) / cell.price) ** -cell.truth,
      0,
    );
    const event = events.find((one) => one.starts <= addDays(starts, 6) && one.ends >= starts)?.code;
    return {
      starts,
      units: Math.round(
        units *
          season(category, addDays(starts, 3)) *
          (1 + (drift * (week - 103)) / 103) *
          luck.between(0.93, 1.07),
      ),
      price_fils: Math.round(mean(prices)),
      cost_fils: Math.round(product.cost_fils * (0.94 + (0.06 * week) / 103)),
      offer,
      event: event ?? null,
    };
  });
}

export function productRow(product: Product, cells: readonly Cell[], proposals: number[]): Api['ProductRow'] {
  const { group_id, id, name, brand, size, unit_price, units_per_pack } = product;
  const prices = own(cells, product);
  const weeks = weeksOf(product).slice(-12);
  const units = weeks.map((week) => week.units);
  const reaction = (end: 'value' | 'low' | 'high') =>
    round(mean(prices.map((cell) => cell.reaction[end])), 2);
  return {
    id,
    name,
    brand,
    size,
    unit_price,
    units_per_pack,
    group_id,
    category_id: categoryOf(product).id,
    known_value: product.known_value,
    needs_permission: product.needs_permission,
    prices_fils: prices.map((cell) => cell.price),
    cost_fils: prices[0]?.cost ?? product.cost_fils,
    margin_percent: round(mean(prices.map((cell) => margin(cell.price, cell.cost)))),
    units_last_week: units.at(-1) ?? 0,
    change_percent: round(100 * (mean(units.slice(-4)) / mean(units.slice(-8, -4)) - 1)),
    reaction: { value: reaction('value'), low: reaction('low'), high: reaction('high') },
    stock_days: prices[0] ? stockDays(prices[0]) : 0,
    weeks: units,
    proposal_ids: proposals,
  };
}

export function productPage(
  product: Product,
  cells: readonly Cell[],
  proposals: number[],
  labels: (store: number) => Api['ShelfLabel']['state'],
): Api['ProductPage'] {
  const prices = own(cells, product);
  const neighbours = products.filter((one) => one.group_id === product.group_id && one.id !== product.id);
  const parts = neighbours.map((one) => dice(product.id, one.id).between(0.5, 1.5));
  const whole = parts.reduce((sum, part) => sum + part, 0);
  return {
    product: productRow(product, cells, proposals),
    clusters: prices.map((cell) => ({
      cluster_id: cell.cluster,
      price_fils: cell.price,
      reaction: cell.reaction,
      units_last_week: Math.round(cell.units),
      profit_last_week_fils: Math.round(profitAt(cell, cell.price, cell.truth)),
      price_since: pastPrices(cell).at(-1)?.starts ?? FIRST_DAY,
    })),
    weeks: weeksOf(product),
    stores: stores.map((store) => {
      const cell = at(prices, store.cluster_id);
      const luck = dice(product.id, store.id, 17);
      const daily = (cell.units / 7) * shareOf(store);
      const days = luck.chance(0.03) ? 0 : round(stockDays(cell) * luck.between(0.25, 2.1));
      const long = product.life_days || 30;
      return {
        store_id: store.id,
        units: Math.round(daily * days),
        days,
        state: days === 0 ? 'sold_out' : days < 1.2 ? 'short' : days > long * 0.75 ? 'too_much' : 'fine',
        label: labels(store.id),
      };
    }),
    rivals: rivalPrices(product).map((rival) => ({ ...rival, seen: addDays(FIRST_DAY, -rival.rival_id) })),
    neighbours: neighbours.map((one, place) => ({
      product_id: one.id,
      price_fils: Math.round(mean(own(cells, one).map((cell) => cell.price))),
      takes_percent: round((100 * STAY * (parts[place] ?? 0)) / whole),
    })),
    leave_percent: round(100 * (1 - STAY)),
  };
}

export const catalogueOf = (
  chain: Api['Words'],
  rivals: Api['Rival'][],
  groups: Api['Group'][],
): Api['Catalogue'] => ({
  chain,
  clusters: clusters.map((cluster) => ({
    ...cluster,
    store_ids: stores.filter((store) => store.cluster_id === cluster.id).map((store) => store.id),
  })),
  stores,
  categories,
  groups: groups.map(({ id, category_id, name }) => ({ id, category_id, name })),
  rivals,
});

export const profitOfPrice = (cell: Cell) => net(cell.price) - cell.cost;
