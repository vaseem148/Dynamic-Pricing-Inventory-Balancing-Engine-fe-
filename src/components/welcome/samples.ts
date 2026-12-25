import type { Api } from '~/lib/api/client';
import data from './samples.json';

export type SampleProduct = {
  id: number;
  name: { en: string; ar: string };
  brand: string;
  size: string;
  /** What the small line of the label compares by. */
  unit: string;
  unitsPerPack: number;
};

export type Sample = {
  product: SampleProduct;
  now: number;
  next: number;
  /** More profit per week, in fils, in the stores of one cluster. */
  gain: number;
  reason: Pick<Api['Driver'], 'code' | 'value' | 'event'>;
  /** Price, and how much more it earns per week than today's, both in fils, cheapest first. */
  curve: readonly (readonly [number, number])[];
};

type Data = {
  samples: Sample[];
  learning: {
    product: SampleProduct;
    reaction: Api['Estimate'];
    /** Mean price and units of each week of two years. */
    weeks: [number, number][];
  };
  /** Points are truth and guess. */
  truth: { guesses: number; covered: number; points: [number, number][] };
};

/** Proposals of the first evening, written by scripts/welcome-samples.mjs from the answers of the API. */
export const { samples, learning, truth } = data as unknown as Data;
