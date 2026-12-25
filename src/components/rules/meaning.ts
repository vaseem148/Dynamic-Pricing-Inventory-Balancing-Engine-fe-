import type { Api } from '~/lib/api/client';

export type Rules = Api['Rules'];
export type RuleField = keyof Rules;
/** The fields with a number; the last one is a yes or no. */
export type NumberField = Exclude<RuleField, 'allow_rises_with_permission'>;

const VAT = 0.05;

/** The least and the largest value and the step, as the contract has them. */
export const LIMITS: Record<NumberField, { min: number; max: number; step: number }> = {
  least_margin_percent: { min: 0, max: 60, step: 1 },
  largest_step_percent: { min: 1, max: 30, step: 1 },
  rest_days: { min: 7, max: 84, step: 7 },
  known_value_percent: { min: 0, max: 30, step: 1 },
  price_level_percent: { min: -5, max: 10, step: 0.5 },
  labels_per_night: { min: 5, max: 200, step: 5 },
  sure_percent: { min: 50, max: 99, step: 1 },
  largest_markdown_percent: { min: 10, max: 80, step: 5 },
};

/** The lowest shelf price of something that costs so much, in whole fils: VAT is no margin. */
export const lowestPrice = (costFils: number, marginPercent: number) =>
  Math.ceil((costFils * (1 + VAT)) / (1 - marginPercent / 100));

/** How far one step may go from a price, down and up. */
export const stepRange = (fils: number, percent: number) => ({
  low: Math.ceil(fils * (1 - percent / 100)),
  high: Math.floor(fils * (1 + percent / 100)),
});

/** How often one price can change in a year at most. */
export const changesPerYear = (restDays: number) => Math.floor(365 / restDays);

/** Which rules are not as they were. */
export const changed = (now: Rules, before: Rules): RuleField[] =>
  (Object.keys(before) as RuleField[]).filter((field) => now[field] !== before[field]);
