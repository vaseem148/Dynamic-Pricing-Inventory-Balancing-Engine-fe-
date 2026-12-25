import { cn } from '~/lib/cn';

type Props = {
  low: number;
  value: number;
  high: number;
  /** The scale, the same for all bars that stand below each other. */
  min: number;
  max: number;
  /** The whole thing in words: "2.9, most likely between 2.4 and 3.3". */
  label: string;
  /** A place that means something: zero, or the mean of the category. */
  reference?: number;
  tone?: 'ink' | 'gain' | 'loss' | 'rival';
  className?: string;
};

const tones = { ink: 'bg-ink', gain: 'bg-gain', loss: 'bg-loss', rival: 'bg-rival' } as const;

/** A number with the range that holds the real one nine times out of ten. */
export function RangeBar({ low, value, high, min, max, label, reference, tone = 'ink', className }: Props) {
  const place = (x: number) => `${String(Math.min(100, Math.max(0, ((x - min) / (max - min || 1)) * 100)))}%`;
  const start = place(low);
  return (
    <span role="img" aria-label={label} dir="ltr" className={cn('relative block h-4 w-24', className)}>
      <span className="absolute inset-x-0 top-1/2 h-px bg-rule" />
      {reference !== undefined && (
        <span className="absolute inset-y-0 w-px bg-field" style={{ left: place(reference) }} />
      )}
      <span
        className={cn('absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full opacity-25', tones[tone])}
        style={{ left: start, width: `calc(${place(high)} - ${start})` }}
      />
      <span
        className={cn(
          'absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card',
          tones[tone],
        )}
        style={{ left: place(value) }}
      />
    </span>
  );
}
