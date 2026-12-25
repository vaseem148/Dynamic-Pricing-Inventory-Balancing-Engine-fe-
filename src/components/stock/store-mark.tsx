import { cn } from '~/lib/cn';

/** How a store stands beside the others: fuller than most of them, emptier, or like them. */
export type StoreMark = 'too_much' | 'short' | 'fine';

type Counts = { store_id: number; too_much: number; short: number };

/** Every store has some of three hundred products too much and some too little. What a map can say is which store stands out:
 *  by more than most differ from the middle. */
export function marksOf(stores: readonly Counts[]): Map<number, StoreMark> {
  const full = beside(stores.map((store) => store.too_much));
  const empty = beside(stores.map((store) => store.short));
  return new Map(
    stores.map((store) => {
      const [much, little] = [full(store.too_much), empty(store.short)];
      const mark = Math.max(much, little) < 0.8 ? 'fine' : much >= little ? 'too_much' : 'short';
      return [store.store_id, mark];
    }),
  );
}

/** How far a number lies above the middle of all, measured in their usual distance from it: at least one product. */
function beside(all: readonly number[]) {
  const middle = all.reduce((sum, one) => sum + one, 0) / Math.max(all.length, 1);
  const spread = all.reduce((sum, one) => sum + (one - middle) ** 2, 0) / Math.max(all.length, 1);
  return (one: number) => (one - middle) / Math.max(Math.sqrt(spread), 1);
}

const SHAPES: Record<StoreMark, string> = {
  too_much: 'M8 2.4 L14.2 13 L1.8 13 Z',
  short: 'M8 13.6 L1.8 3 L14.2 3 Z',
  fine: 'M8 4.4 a3.6 3.6 0 1 0 .01 0 Z',
};
const COLOURS: Record<StoreMark, string> = {
  too_much: 'fill-tag stroke-ink',
  short: 'fill-rival stroke-ink',
  fine: 'fill-card stroke-field',
};

/** The same mark in lists and in the legend. Decorative: a word always stands beside it. */
export function StoreMarkIcon({ mark, className }: { mark: StoreMark; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn('size-4 shrink-0', COLOURS[mark], className)}>
      <path d={SHAPES[mark]} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
}
