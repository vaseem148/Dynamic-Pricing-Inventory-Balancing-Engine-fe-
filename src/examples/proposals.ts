import type { Api } from '~/lib/api/client';
import { addDays, daysBetween, weekdayOf } from '~/lib/dates';
import { below, dice, round } from './dice';
import {
  categoryOf,
  FIRST_DAY,
  LADDER,
  nearest,
  margin,
  net,
  products,
  profitAt,
  rivalPrices,
  STAY,
  unitsAt,
  type Cell,
} from './shop';

type Rule = Api['RuleCheck']['code'];
type Driver = Api['Driver'];

export const USUAL_RULES: Api['Rules'] = {
  least_margin_percent: 8,
  largest_step_percent: 10,
  rest_days: 14,
  known_value_percent: 5,
  price_level_percent: 0,
  labels_per_night: 30,
  sure_percent: 80,
  allow_rises_with_permission: false,
  largest_markdown_percent: 60,
};

/** An id says the evening and the cell, so a page can be made again from its address alone. */
const EVENING = 10_000;
export const idOf = (dayNumber: number, cell: Cell) =>
  (dayNumber + 1) * EVENING + (cell.product.id - 1) * 4 + cell.cluster;
export const evening = (id: number) => Math.floor(id / EVENING) - 1;
export const placeOf = (id: number) => (id % EVENING) - 1;

const profit = (cell: Cell, price: number, reaction = cell.reaction.value) => profitAt(cell, price, reaction);

/** A category may not get dearer than its costs, so a cut leaves room for the others to rise, and a rise takes it. */
const ROOM = 0.12;
const roomOf = (cell: Cell, price: number) => Math.round(ROOM * (net(cell.price) - net(price)) * cell.units);

/** A price that everybody compares brings people through the door, and they buy other things too. */
const VISITS = 0.2;
const visitsOf = (cell: Cell, price: number) =>
  cell.product.known_value ? Math.round(VISITS * (net(cell.price) - net(price)) * cell.units) : 0;

/** What a price does for the rest of the shop. */
const besides = (cell: Cell, price: number) => roomOf(cell, price) + visitsOf(cell, price);

/** More profit per week than with today's price; the ends come from the ends of the reaction. */
function gainOf(cell: Cell, price: number): Api['FilsEstimate'] {
  const by = (reaction: number) =>
    profit(cell, price, reaction) - profit(cell, cell.price, reaction) + besides(cell, price);
  const ends = [by(cell.reaction.low), by(cell.reaction.high)];
  const value = by(cell.reaction.value);
  // Even a well-known reaction leaves the luck of a week.
  const luck = 0.012 * Math.abs(profit(cell, cell.price)) * Math.abs(price / cell.price - 1) * 10;
  return {
    value: Math.round(value),
    low: Math.round(Math.min(...ends, value) - luck),
    high: Math.round(Math.max(...ends, value) + luck),
  };
}

function sureOf(gain: Api['FilsEstimate']): number {
  const spread = (gain.high - gain.low) / 3.29;
  return spread === 0 ? 50 : round(Math.min(99, 100 * below(gain.value / spread)), 0);
}

const meanOfRivals = (cell: Cell) => {
  const rivals = rivalPrices(cell.product);
  return rivals.length ? rivals.reduce((sum, rival) => sum + rival.price_fils, 0) / rivals.length : undefined;
};

/** The first rule that does not allow this price. */
function stoppedBy(cell: Cell, price: number, rules: Api['Rules']): Rule | null {
  if (price > cell.price && cell.product.needs_permission && !rules.allow_rises_with_permission)
    return 'permission';
  if (100 * Math.abs(price / cell.price - 1) > rules.largest_step_percent) return 'largest_step';
  if (margin(price, cell.cost) < rules.least_margin_percent) return 'least_margin';
  const others = meanOfRivals(cell);
  if (others && price > cell.price && price > others * (1 + rules.known_value_percent / 100))
    return 'known_value';
  return null;
}

/** The ladder around today's price. Dear products have many steps; a page shows two dozen of them at most. */
function ladderAround(cell: Cell): number[] {
  const near = LADDER.filter((price) => Math.abs(price / cell.price - 1) <= 0.16);
  const every = Math.ceil(near.length / 24);
  const today = near.indexOf(cell.price);
  return near.filter((_, step) => (step - today) % every === 0);
}

type Choice = { price: number; decidedBy: Rule | null };

function choose(cell: Cell, rules: Api['Rules']): Choice {
  const ladder = ladderAround(cell);
  const worth = (price: number) => profit(cell, price) + besides(cell, price);
  const best = (prices: number[]) =>
    prices.reduce((top, price) => (worth(price) > worth(top) ? price : top), cell.price);
  const free = best(ladder);
  const price = best(ladder.filter((one) => stoppedBy(cell, one, rules) === null));
  return { price, decidedBy: free === price ? null : stoppedBy(cell, free, rules) };
}

export const stockDays = (cell: Cell) => {
  const { life_days: life } = cell.product;
  const luck = dice(cell.product.id, 31);
  return round(life ? luck.between(0.8, Math.min(4, life * 0.7)) : luck.between(3, 19));
};

const RAMADAN_GOODS = new Set(['sweets', 'drinks', 'dairy', 'rice', 'oil', 'cans']);

function driversOf(cell: Cell, price: number): Driver[] {
  const up = price > cell.price;
  const drivers: (Driver & { weight: number })[] = [];
  const add = (weight: number, driver: Driver) => drivers.push({ ...driver, weight });
  if (Math.abs(cell.costChange) >= 1.5 && cell.costChange > 0 === up)
    add(3 * Math.abs(cell.costChange), {
      code: up ? 'cost_up' : 'cost_down',
      value: Math.abs(cell.costChange),
    });
  const others = meanOfRivals(cell);
  if (others) {
    const apart = round(100 * (others / cell.price - 1));
    if (Math.abs(apart) >= 1.5 && apart > 0 === up)
      add(2.2 * Math.abs(apart), { code: up ? 'rivals_higher' : 'rivals_lower', value: Math.abs(apart) });
  }
  // Compared with most products: 3.3 percent fewer packs for one percent more.
  const loyal = 3.3 - cell.reaction.value;
  if (loyal > 0 === up)
    add(4 + 8 * Math.abs(loyal), {
      code: up ? 'loyal_buyers' : 'careful_buyers',
      value: cell.reaction.value,
    });
  const thin = margin(cell.price, cell.cost);
  if (up && thin < 32) add(38 - thin, { code: 'margin_thin', value: thin });
  const days = stockDays(cell);
  if (!up && days > 14) add(days / 2.5, { code: 'stock_high', value: days });
  if (!up && cell.product.known_value) add(9, { code: 'brings_customers', value: 5 });
  if (up && RAMADAN_GOODS.has(categoryOf(cell.product).key))
    add(5, { code: 'event_near', value: 21, event: 'ramadan' });
  if (!drivers.length) add(1, { code: up ? 'loyal_buyers' : 'careful_buyers', value: cell.reaction.value });
  return drivers
    .sort((a, b) => b.weight - a.weight)
    .map(({ code, value, event }) => ({ code, value, ...(event ? { event } : {}) }));
}

export function proposalRow(cell: Cell, dayNumber: number, { price, decidedBy }: Choice): Api['ProposalRow'] {
  const gain = gainOf(cell, price);
  const [driver] = driversOf(cell, price);
  if (!driver) throw new Error('Every price has a reason');
  return {
    id: idOf(dayNumber, cell),
    product_id: cell.product.id,
    category_id: categoryOf(cell.product).id,
    cluster_id: cell.cluster,
    now_fils: cell.price,
    new_fils: price,
    change_percent: round(100 * (price / cell.price - 1)),
    margin_now_percent: margin(cell.price, cell.cost),
    margin_new_percent: margin(price, cell.cost),
    gain,
    sure_percent: sureOf(gain),
    driver,
    decided_by_rule: decidedBy,
    state: 'open',
    starts: addDays(FIRST_DAY, dayNumber + 1),
    suggested_by: null,
    decided_by: null,
    decided_at: null,
  };
}

/** What the night before this day proposed: the categories that are looked at tomorrow, the most valuable first. */
export function proposalsOf(
  dayNumber: number,
  rules: Api['Rules'],
  cells: readonly Cell[],
): Api['ProposalRow'][] {
  const weekday = weekdayOf(addDays(FIRST_DAY, dayNumber + 1));
  return cells
    .filter((cell) => categoryOf(cell.product).review_weekday === weekday)
    .map((cell) => ({ cell, choice: choose(cell, rules) }))
    .filter(({ cell, choice }) => choice.price !== cell.price)
    .map(({ cell, choice }) => proposalRow(cell, dayNumber, choice))
    .filter((row) => row.gain.value >= 300 && row.sure_percent >= rules.sure_percent)
    .sort((a, b) => b.gain.value - a.gain.value);
}

/** Two years of prices of one cell: some offers, some small steps with the costs, some tries. */
export function pastPrices(cell: Cell): Api['PastPrice'][] {
  const luck = dice(cell.product.id, cell.cluster, 5);
  const past: Api['PastPrice'][] = [];
  let before = -luck.whole(18, 60);
  let price = cell.price;
  while (before > -720) {
    past.unshift({
      starts: addDays(FIRST_DAY, before),
      price_fils: price,
      units_per_week: round(unitsAt(cell, price, cell.truth) * luck.between(0.92, 1.08)),
    });
    price = nearest(cell.price * (1 + before / 9000) * Math.exp(luck.normal(0, 0.012)));
    before -= luck.whole(28, 110);
  }
  return past.filter((one, step) => one.price_fils !== past[step - 1]?.price_fils);
}

export function proposalPage(
  row: Api['ProposalRow'],
  cell: Cell,
  rules: Api['Rules'],
  note: string | null,
): Api['ProposalPage'] {
  const { low, value, high } = cell.reaction;
  const units = (price: number, reaction: number) => round(unitsAt(cell, price, reaction));
  const rivals = rivalPrices(cell.product);
  const others = meanOfRivals(cell);
  const past = pastPrices(cell);
  const neighbours = products.filter(
    (one) => one.group_id === cell.product.group_id && one.id !== cell.product.id,
  );
  const moved = unitsAt(cell, cell.price, value) - unitsAt(cell, row.new_fils, value);
  const step = Math.abs(row.change_percent);
  const check = (code: Rule, limit: number, own: number): Api['RuleCheck'] => ({
    code,
    limit,
    value: round(own),
    kept: true,
    decided: row.decided_by_rule === code,
  });
  const lastChange = past.at(-1)?.starts;
  /** The gain if people really are like this end of the range. */
  const gainWith = (reaction: number) =>
    Math.round(profit(cell, row.new_fils, reaction) - profit(cell, cell.price, reaction)) +
    besides(cell, row.new_fils);
  const drivers = driversOf(cell, row.new_fils);
  return {
    proposal: row,
    options: ladderAround(cell).map((price) => {
      const stopped = stoppedBy(cell, price, rules);
      const ends = [profit(cell, price, low), profit(cell, price, high), profit(cell, price)];
      return {
        price_fils: price,
        units: units(price, value),
        units_low: round(0.94 * Math.min(units(price, low), units(price, high))),
        units_high: round(1.06 * Math.max(units(price, low), units(price, high))),
        profit: {
          value: Math.round(profit(cell, price)),
          low: Math.round(0.96 * Math.min(...ends)),
          high: Math.round(1.04 * Math.max(...ends)),
        },
        room_fils: roomOf(cell, price),
        visits_fils: visitsOf(cell, price),
        gain: gainOf(cell, price),
        sure_percent: price === cell.price ? 0 : sureOf(gainOf(cell, price)),
        allowed: stopped === null,
        stopped_by: stopped,
      };
    }),
    reaction: cell.reaction,
    learned_from_weeks: 103,
    learned_from_prices: new Set(past.map((one) => one.price_fils)).size,
    drivers,
    rules: [
      check('least_margin', rules.least_margin_percent, row.margin_new_percent),
      check('largest_step', rules.largest_step_percent, step),
      check('rest_days', rules.rest_days, lastChange ? daysBetween(lastChange, row.starts) : 180),
      ...(others ? [check('known_value', rules.known_value_percent, 100 * (row.new_fils / others - 1))] : []),
      ...(cell.product.needs_permission ? [check('permission', 0, Math.max(0, row.change_percent))] : []),
      check('labels_per_night', rules.labels_per_night, 12 + (row.product_id % 14)),
    ],
    neighbours: neighbours.map((one, place) => {
      const share = (STAY * moved * (place === 0 ? 1.6 : 1)) / (neighbours.length + 0.6);
      return {
        product_id: one.id,
        units_per_week: round(share),
        profit_fils: Math.round(share * cell.neighbourMargin),
      };
    }),
    rivals,
    stock_days: stockDays(cell),
    event: drivers.some((driver) => driver.code === 'event_near') ? 'ramadan' : null,
    if_wrong: { value: row.gain.value, low: gainWith(high), high: gainWith(low) },
    past,
    note,
  };
}

/** Another price of the ladder in place of the computed one, or the rule that does not allow it. */
export function repriced(
  row: Api['ProposalRow'],
  cell: Cell,
  price: number,
  rules: Api['Rules'],
): Api['ProposalRow'] | Rule | 'not_on_the_ladder' {
  if (!LADDER.includes(price)) return 'not_on_the_ladder';
  return stoppedBy(cell, price, rules) ?? proposalRow(cell, evening(row.id), { price, decidedBy: null });
}

/** What a changed price has earned since it is on the shelf: the truth of the example market, with the luck of the days. */
export function gainSoFar(cell: Cell, from: number, to: number, days: number): Api['FilsEstimate'] {
  const weekly = profitAt(cell, to, cell.truth) - profitAt(cell, from, cell.truth);
  const value = Math.round((weekly * days) / 7);
  const spread = Math.round(0.02 * profitAt(cell, from, cell.truth) * Math.sqrt(days / 7));
  return { value, low: value - spread, high: value + spread };
}
