import { cn } from '~/lib/cn';

type Props = {
  values: readonly number[];
  /** What it shows, in words: "Units of the last 12 weeks, from 310 to 420". */
  label: string;
  className?: string;
  /** The last point gets a dot. */
  dot?: boolean;
};

const WIDTH = 100;
const HEIGHT = 28;
const EDGE = 3;

/** A small curve without axes, in a row of a table. It begins at its own lowest value: it shows the way, not the size. */
export function Sparkline({ values, label, className, dot = true }: Props) {
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const x = (at: number) => EDGE + (at / Math.max(1, values.length - 1)) * (WIDTH - 2 * EDGE);
  const y = (value: number) => HEIGHT - EDGE - ((value - low) / span) * (HEIGHT - 2 * EDGE);
  const last = values.at(-1);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      className={cn('h-7 w-25 overflow-visible text-ink rtl:-scale-x-100', className)}
    >
      <polyline
        points={values.map((value, at) => `${x(at).toFixed(1)},${y(value).toFixed(1)}`).join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {dot && last !== undefined && (
        <circle
          cx={x(values.length - 1)}
          cy={y(last)}
          r="3"
          fill="currentColor"
          stroke="var(--card)"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}
