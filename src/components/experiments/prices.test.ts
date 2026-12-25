import { describe, expect, it } from 'vitest';
import { pricesToTry } from './prices';

const rules = { largest_step_percent: 10, allow_rises_with_permission: false };

describe('the prices that an experiment can try', () => {
  it('are dearer in all areas or cheaper in all areas, never in between', () => {
    const prices = pricesToTry({ prices_fils: [1000, 1050, 1000, 1050], needs_permission: false }, rules);
    expect(prices).toEqual([950, 975, 1075, 1095, 1099, 1100].filter((price) => prices.includes(price)));
    expect(prices).toContain(950);
    expect(prices).toContain(1075);
    expect(prices.some((price) => price > 990 && price < 1060)).toBe(false);
  });

  it('are none when the areas are farther apart than one step', () => {
    expect(pricesToTry({ prices_fils: [1275, 1450, 1450, 1350], needs_permission: false }, rules)).toEqual(
      [],
    );
  });

  it('are only cheaper ones where a rise needs a permission', () => {
    const milk = { prices_fils: [600, 600, 600, 600], needs_permission: true };
    expect(pricesToTry(milk, rules).every((price) => price < 600)).toBe(true);
    expect(pricesToTry(milk, { ...rules, allow_rises_with_permission: true }).at(-1)).toBeGreaterThan(600);
  });
});
