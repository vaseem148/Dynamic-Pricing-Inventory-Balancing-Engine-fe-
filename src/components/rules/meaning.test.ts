import { describe, expect, it } from 'vitest';
import { changed, changesPerYear, LIMITS, lowestPrice, type Rules, stepRange } from './meaning';

const rules: Rules = {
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

describe('what a rule means', () => {
  it('takes the VAT out before it looks at the margin', () => {
    // 11.42 without VAT is 10.876; of that 0.876 is margin, which is 8.05 percent. One fils less would be below 8.
    expect(lowestPrice(1000, 8)).toBe(1142);
    const margin = (fils: number) => (fils / 1.05 - 1000) / (fils / 1.05);
    expect(margin(1142)).toBeGreaterThanOrEqual(0.08);
    expect(margin(1141)).toBeLessThan(0.08);
    expect(lowestPrice(1000, 0)).toBe(1050);
  });

  it('never goes further than the step, also after rounding', () => {
    expect(stepRange(1295, 10)).toEqual({ low: 1166, high: 1424 });
    expect(changesPerYear(14)).toBe(26);
  });

  it('knows what was changed', () => {
    expect(changed(rules, rules)).toEqual([]);
    expect(changed({ ...rules, rest_days: 21, allow_rises_with_permission: true }, rules)).toEqual([
      'rest_days',
      'allow_rises_with_permission',
    ]);
  });

  it('can set the usual value of every rule with its slider', () => {
    for (const [field, { min, max, step }] of Object.entries(LIMITS)) {
      const value = rules[field as keyof typeof LIMITS];
      expect(value, field).toBeGreaterThanOrEqual(min);
      expect(value, field).toBeLessThanOrEqual(max);
      expect(((value - min) / step) % 1, field).toBe(0);
    }
  });
});
