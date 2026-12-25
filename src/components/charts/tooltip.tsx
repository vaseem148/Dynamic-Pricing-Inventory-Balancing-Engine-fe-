import type { ReactNode } from 'react';
import type { Plot } from './frame';
import { Key } from './legend';

type Row = {
  name: ReactNode;
  value: ReactNode;
  color?: string;
  mark?: 'line' | 'dashed' | 'ours' | 'area' | 'dot';
};

type Props = {
  plot: Plot;
  /** Inside the margins, as the marks are drawn. */
  x: number;
  y?: number;
  title: ReactNode;
  rows: readonly Row[];
};

const WIDTH = 208;

/** The numbers under the pointer. It keeps inside the picture and never covers the point it speaks of. */
export function ChartTip({ plot, x, y = 0, title, rows }: Props) {
  const at = plot.margin.left + x;
  const right = at + 14 + WIDTH > plot.width;
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 rounded-md bg-card px-3 py-2 text-[0.8125rem] shadow-float ring-1 ring-rule"
      style={{
        width: Math.min(WIDTH, plot.width - 16),
        top: plot.margin.top + y,
        left: right ? Math.max(8, at - 14 - WIDTH) : at + 14,
      }}
    >
      <p className="mb-1 font-semibold">{title}</p>
      <dl className="grid gap-0.5">
        {rows.map((row, index) => (
          <div key={index} className="flex items-center justify-between gap-3">
            <dt className="inline-flex items-center gap-2 text-soft">
              {row.color && <Key color={row.color} mark={row.mark ?? 'line'} />}
              {row.name}
            </dt>
            <dd className="num font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
