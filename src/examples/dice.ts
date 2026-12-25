/** Random numbers that are always the same for the same seed (mulberry32): an example looks today as it did yesterday, and
 *  a test may count on it. */
export type Dice = {
  /** From 0 to 1. */
  next: () => number;
  between: (low: number, high: number) => number;
  /** A whole number, both ends included. */
  whole: (low: number, high: number) => number;
  normal: (mean: number, spread: number) => number;
  chance: (probability: number) => boolean;
  pick: <One>(list: readonly One[]) => One;
};

export function dice(...seed: number[]): Dice {
  let state = seed.reduce(
    (mixed, part) => Math.imul(mixed ^ (part + 0x9e3779b9), 0x85ebca6b) >>> 0,
    0x2545f491,
  );
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
  const between = (low: number, high: number) => low + (high - low) * next();
  return {
    next,
    between,
    whole: (low, high) => Math.floor(between(low, high + 1)),
    // Twelve dice minus six are close enough to a bell curve for an example.
    normal: (mean, spread) =>
      mean + spread * (Array.from({ length: 12 }, next).reduce((a, b) => a + b, 0) - 6),
    chance: (probability) => next() < probability,
    pick: (list) => list[Math.floor(next() * list.length)] as (typeof list)[number],
  };
}

/** The share of a bell curve that lies below `z`. */
export function below(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail =
    Math.exp((-z * z) / 2) *
    0.3989423 *
    t *
    (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - tail : tail;
}

export const round = (value: number, digits = 1) => Number(value.toFixed(digits));
