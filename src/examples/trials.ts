import type { Api } from '~/lib/api/client';
import { addDays } from '~/lib/dates';
import { dice, round } from './dice';
import { at, categories, cells, clusters, FIRST_DAY, margin, nearest, products, storesOf } from './shop';

/** Experiments, the laboratory, the truth and the calendar. */

type Row = Api['ExperimentRow'];

/** What an experiment is made of: the true difference per store and week, and how much a store week jumps by itself. */
export type Trial = { row: Row; effect: number; noise: number; promised: Api['FilsEstimate'] };

const estimate = (value: number, half: number) => ({
  value: Math.round(value),
  low: Math.round(value - half),
  high: Math.round(value + half),
});

/** The range that stays right however often one looks (normal mixture), after so many days with ten pairs of stores. */
const alwaysValid = (noise: number, day: number) => {
  const plan = 24;
  return noise * Math.sqrt(((day + plan) / day ** 2) * Math.log((day + plan) / (plan * 0.1 ** 2)));
};
const singleLook = (noise: number, day: number) => (1.645 * noise) / Math.sqrt(day);

export function pointsOf({ row, effect, noise }: Trial): Api['ExperimentPoint'][] {
  const luck = dice(row.id, 51);
  let sum = 0;
  return Array.from({ length: row.day }, (_, number) => {
    const day = number + 1;
    sum += luck.normal(0, noise * 0.8);
    const value = effect + sum / day;
    const wide = estimate(value, alwaysValid(noise, day));
    const narrow = estimate(value, singleLook(noise, day));
    return {
      day,
      effect_fils: wide.value,
      low_fils: wide.low,
      high_fils: wide.high,
      single_low_fils: narrow.low,
      single_high_fils: narrow.high,
    };
  });
}

export const HARM_LINE = -900;

/** The row as it reads after so many days, with the verdict that belongs to the range. */
export function readTrial(trial: Trial, day: number): Trial {
  const row = { ...trial.row, day };
  const last = pointsOf({ ...trial, row }).at(-1);
  row.effect = last ? { value: last.effect_fils, low: last.low_fils, high: last.high_fils } : null;
  row.verdict = !last
    ? 'too_early'
    : last.low_fils > 0
      ? 'b_better'
      : last.high_fils < 0
        ? 'a_better'
        : last.high_fils - last.low_fils < 1_100
          ? 'no_difference'
          : 'too_early';
  return { ...trial, row };
}

export function newTrial(id: number, product: number, bFils: number, starts: string, days: number): Trial {
  const cell = at(cells, (product - 1) * 4 + 1);
  const change = bFils / cell.price - 1;
  const promised = Math.round(cell.units * cell.price * change * (1.9 - cell.reaction.value * 0.45) * 0.2);
  return {
    row: {
      id,
      product_id: product,
      a_fils: cell.price,
      b_fils: bFils,
      starts,
      day: 0,
      days,
      state: 'planned',
      stopped_by: null,
      effect: null,
      verdict: 'too_early',
      adopted: null,
    },
    effect: promised * 0.9,
    noise: 1_900,
    promised: estimate(promised, Math.abs(promised) * 0.7 + 120),
  };
}

/** One is running when the visit begins; four are over, each with another end. */
export function firstTrials(): Trial[] {
  const past = (id: number, product: number, step: number, before: number, days: number, effect: number) => {
    const price = at(cells, (product - 1) * 4 + 1).price;
    const trial = newTrial(id, product, nearest(price * step), addDays(FIRST_DAY, -before), days);
    return {
      ...trial,
      effect,
      noise: 1_500,
      promised: estimate(effect * 1.15, Math.abs(effect) * 0.6 + 150),
    };
  };
  const running = readTrial(past(5, 27, 1.06, 12, 28, 1_450), 12);
  running.row.state = 'running';
  const better = readTrial(past(4, 211, 1.08, 74, 28, 1_900), 28);
  Object.assign(better.row, { state: 'finished', verdict: 'b_better', adopted: true });
  const same = readTrial({ ...past(3, 178, 0.96, 121, 42, 40), noise: 700 }, 42);
  Object.assign(same.row, { state: 'finished', verdict: 'no_difference', adopted: false });
  const harm = readTrial({ ...past(2, 66, 1.1, 160, 28, -3_900), noise: 1_300 }, 9);
  Object.assign(harm.row, { state: 'stopped', stopped_by: 'harm', verdict: 'a_better', adopted: false });
  const person = readTrial(past(1, 143, 0.93, 201, 28, 300), 16);
  Object.assign(person.row, { state: 'stopped', stopped_by: 'person', adopted: false });
  return [running, better, same, harm, person];
}

/** Two stores of a cluster beside each other, one with each price. */
export const pairs: Api['StorePair'][] = clusters.flatMap((cluster) => {
  const own = storesOf(cluster.id).sort((a, b) => a.households - b.households);
  return [0, 2].flatMap((first) => {
    const [a, b] = [own[first], own[first + 1]];
    return a && b ? [{ a_store_id: a.id, b_store_id: b.id }] : [];
  });
});

export function trialPage(trial: Trial): Api['ExperimentPage'] {
  const cell = at(cells, (trial.row.product_id - 1) * 4 + 1);
  const units = -100 * (1 - (trial.row.b_fils / trial.row.a_fils) ** -cell.truth);
  const half = trial.row.day ? 34 / Math.sqrt(trial.row.day) : 0;
  return {
    experiment: trial.row,
    points: pointsOf(trial),
    pairs,
    units_percent: trial.row.day
      ? { value: round(units), low: round(units - half), high: round(units + half) }
      : null,
    noise_removed_percent: 41,
    harm_line_fils: HARM_LINE,
    promised: trial.promised,
  };
}

export function planOf(ask: Api['PlanExperiment']): Api['ExperimentPlan'] {
  const days = ask.days ?? 28;
  const trial = newTrial(0, ask.product_id, ask.b_fils, FIRST_DAY, days);
  const clear = Array.from({ length: days }, (_, day) => day + 1).find(
    (day) => alwaysValid(trial.noise, day) < Math.abs(trial.promised.value),
  );
  return {
    pairs,
    a_fils: trial.row.a_fils,
    promised: trial.promised,
    visible_after_days: clear ?? null,
    smallest_visible_fils: Math.round(alwaysValid(trial.noise, days)),
  };
}

type Strategy = Api['StrategyResult'];
const STRATEGIES: Record<
  Strategy['code'],
  { profit: number; sales: number; visits: number; waste: number; empty: number; level: number }
> = {
  never_change: { profit: -7.9, sales: 1.1, visits: 0.6, waste: 4.0, empty: 2.5, level: -2.8 },
  cost_plus: { profit: 0, sales: 0, visits: 0, waste: 4.1, empty: 2.2, level: 0 },
  follow_cheapest: { profit: -11.4, sales: 6.3, visits: 2.7, waste: 3.8, empty: 3.6, level: -5.1 },
  thaman: { profit: 9.6, sales: 2.4, visits: 0.9, waste: 2.7, empty: 1.8, level: -0.2 },
};

export function labResult(
  codes: readonly Strategy['code'][],
  weeks: number,
  markets: number,
  seed: number,
): Api['LabResult'] {
  const width = 2.4 / Math.sqrt(markets) + 0.4;
  return {
    weeks,
    markets,
    strategies: codes.map((code, place): Strategy => {
      const { profit, sales, visits, waste, empty, level } = STRATEGIES[code];
      const luck = dice(seed, place, 61);
      const base = code === 'cost_plus';
      const range = (value: number, half: number) => ({
        value: round(value),
        low: round(value - (base ? 0 : half)),
        high: round(value + (base ? 0 : half)),
      });
      return {
        code,
        profit_percent: range(profit + (base ? 0 : luck.normal(0, 0.4)), width),
        sales_percent: range(sales, width * 0.6),
        visits_percent: range(visits, width * 0.3),
        wasted_percent: { value: waste, low: round(waste - 0.3), high: round(waste + 0.3) },
        empty_shelf_percent: { value: empty, low: round(empty - 0.4), high: round(empty + 0.4) },
        price_level_percent: range(level, 0.5),
        weeks: Array.from({ length: weeks }, (_, week) => ({
          starts: addDays(FIRST_DAY, 7 * week),
          // It takes some weeks until all categories have been looked at.
          profit_percent: base ? 0 : round(profit * Math.min(1, (week + 1) / 7) + luck.normal(0, 0.9)),
        })),
      };
    }),
  };
}

export const ALL_STRATEGIES = Object.keys(STRATEGIES) as Strategy['code'][];

const EVENT_EFFECTS: Partial<Record<Api['CalendarEvent']['code'], Record<string, number>>> = {
  ramadan: {
    sweets: 61,
    drinks: 44,
    rice: 31,
    oil: 29,
    dairy: 24,
    cans: 22,
    meat: 17,
    tea: 12,
    home: 4,
    family: -3,
    produce: 9,
    bread: -6,
  },
  eid_al_fitr: { sweets: 118, meat: 38, drinks: 27, tea: 22, bread: 14, family: 11 },
  eid_al_adha: { meat: 96, rice: 34, sweets: 29, drinks: 21, oil: 12 },
  shopping_festival: { sweets: 9, drinks: 8, home: 7, family: 6 },
  summer_surprises: { drinks: 12, family: 9, home: 8, sweets: 5 },
  white_friday: { home: 42, family: 37, sweets: 14, tea: 9 },
  back_to_school: { family: 48, bread: 19, dairy: 12, sweets: 11 },
  national_day: { sweets: 21, drinks: 18, meat: 15, bread: 9 },
  pay_day: { rice: 13, oil: 12, home: 12, family: 11, meat: 9 },
  heat: { drinks: 38, produce: 11, home: 9, bread: -5, meat: -7, sweets: -9 },
};

const NAMES: Record<Api['CalendarEvent']['code'], Api['Words']> = {
  ramadan: { en: 'Ramadan', ar: 'رمضان' },
  eid_al_fitr: { en: 'Eid Al Fitr', ar: 'عيد الفطر' },
  eid_al_adha: { en: 'Eid Al Adha', ar: 'عيد الأضحى' },
  shopping_festival: { en: 'Dubai Shopping Festival', ar: 'مهرجان دبي للتسوق' },
  summer_surprises: { en: 'Dubai Summer Surprises', ar: 'مفاجآت صيف دبي' },
  white_friday: { en: 'White Friday', ar: 'الجمعة البيضاء' },
  back_to_school: { en: 'Back to school', ar: 'العودة إلى المدارس' },
  national_day: { en: 'National Day (Eid Al Etihad)', ar: 'اليوم الوطني (عيد الاتحاد)' },
  pay_day: { en: 'Pay day', ar: 'أيام الرواتب' },
  heat: { en: 'Summer heat', ar: 'حر الصيف' },
};

/** The true dates. Those that depend on the moon are the expected ones. */
const DATES: [Api['CalendarEvent']['code'], string, string][] = [
  ['ramadan', '2025-03-01', '2025-03-29'],
  ['eid_al_fitr', '2025-03-30', '2025-04-01'],
  ['eid_al_adha', '2025-06-05', '2025-06-08'],
  ['heat', '2025-06-15', '2025-09-15'],
  ['summer_surprises', '2025-06-27', '2025-08-31'],
  ['back_to_school', '2025-08-11', '2025-08-31'],
  ['white_friday', '2025-11-24', '2025-11-30'],
  ['national_day', '2025-12-01', '2025-12-03'],
  ['shopping_festival', '2025-12-05', '2026-01-11'],
  ['ramadan', '2026-02-18', '2026-03-19'],
  ['eid_al_fitr', '2026-03-20', '2026-03-22'],
  ['eid_al_adha', '2026-05-26', '2026-05-29'],
  ['heat', '2026-06-15', '2026-09-15'],
  ['summer_surprises', '2026-07-02', '2026-08-30'],
  ['back_to_school', '2026-08-10', '2026-08-30'],
  ['white_friday', '2026-11-23', '2026-11-29'],
  ['national_day', '2026-12-01', '2026-12-03'],
  ['shopping_festival', '2026-12-04', '2027-01-17'],
  ['pay_day', '2027-01-25', '2027-02-02'],
  ['ramadan', '2027-02-08', '2027-03-09'],
  ['pay_day', '2027-02-25', '2027-03-02'],
  ['eid_al_fitr', '2027-03-10', '2027-03-12'],
  ['eid_al_adha', '2027-05-16', '2027-05-19'],
  ['heat', '2027-06-15', '2027-09-15'],
  ['summer_surprises', '2027-07-01', '2027-08-29'],
];

export function calendarOn(today: string): Api['CalendarPage'] {
  return {
    today,
    last_day: addDays(FIRST_DAY, 59),
    events: DATES.map(([code, starts, ends]) => ({
      code,
      name: NAMES[code],
      starts,
      ends,
      depends_on_the_moon: ['ramadan', 'eid_al_fitr', 'eid_al_adha'].includes(code),
      past: ends < today,
      effects: categories
        .flatMap((category) => {
          const percent = EVENT_EFFECTS[code]?.[category.key];
          const half = percent === undefined ? 0 : 2 + Math.abs(percent) * 0.14;
          return percent === undefined
            ? []
            : [
                {
                  category_id: category.id,
                  percent: { value: percent, low: round(percent - half), high: round(percent + half) },
                },
              ];
        })
        .sort((a, b) => Math.abs(b.percent.value) - Math.abs(a.percent.value)),
    })),
  };
}

const mean = (list: number[]) => list.reduce((sum, one) => sum + one, 0) / list.length;

/** Every guess beside the truth of the example market. */
export function truthPage(): Api['TruthPage'] {
  const points = cells.map((cell) => ({
    product_id: cell.product.id,
    cluster_id: cell.cluster,
    guess: cell.reaction,
    truth: cell.truth,
  }));
  const grade = (some: typeof points) => ({
    bias: round(mean(some.map((one) => one.guess.value - one.truth)), 2),
    typical_error: round(Math.sqrt(mean(some.map((one) => (one.guess.value - one.truth) ** 2))), 2),
    covered_percent: round(
      100 * mean(some.map((one) => Number(one.guess.low <= one.truth && one.truth <= one.guess.high))),
    ),
  });
  const luck = dice(71);
  return {
    points,
    ...grade(points),
    simple_way: { bias: -1.86, typical_error: 2.05, covered_percent: 6.4 },
    categories: categories.map((category) => ({
      category_id: category.id,
      ...grade(
        points.filter(
          (_, place) =>
            at(cells, place + 1).product.group_id > 5 * (category.id - 1) &&
            at(cells, place + 1).product.group_id <= 5 * category.id,
        ),
      ),
    })),
    events: (Object.keys(EVENT_EFFECTS) as Api['CalendarEvent']['code'][]).flatMap((event) =>
      categories.flatMap((category) => {
        const guess = EVENT_EFFECTS[event]?.[category.key];
        if (guess === undefined) return [];
        const half = 2 + Math.abs(guess) * 0.14;
        return [
          {
            event,
            category_id: category.id,
            guess: { value: guess, low: round(guess - half), high: round(guess + half) },
            truth: round(guess + luck.normal(0, half / 1.645)),
          },
        ];
      }),
    ),
    other_markets: [7, 8, 9, 11, 12].map((market) => ({
      market,
      bias: round(luck.normal(-0.01, 0.03), 2),
      typical_error: round(luck.between(0.18, 0.25), 2),
      covered_percent: round(luck.between(86.5, 92.5)),
    })),
    sales_error_percent: 14.2,
  };
}

export const marginOf = (price: number, cost: number) => margin(price, cost);
export const productIds = products.map((product) => product.id);
