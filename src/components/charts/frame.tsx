import { Table2 } from 'lucide-react';
import { useId, useState, type PointerEvent, type ReactNode } from 'react';
import { useParentSize } from '@visx/responsive';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { Table, Td, Th, Tr } from '../ui/table';

export type Margin = { top: number; right: number; bottom: number; left: number };

export type Plot = {
  /** The whole picture. */
  width: number;
  height: number;
  /** The room for the marks: everything inside the margins. Draw in a group that is moved by `left` and `top`. */
  inner: { width: number; height: number };
  margin: Margin;
  /** Below 480 px: fewer ticks, no second label. */
  narrow: boolean;
};

export type ChartTable = {
  /** Heads of the columns; the first one names the row. */
  columns: readonly string[];
  /** Ready to read: numbers already written as text. */
  rows: readonly (readonly string[])[];
};

type Props = {
  /** What the picture shows, as a sentence with its result: "At 12.95 the shop earns most". */
  label: string;
  height: number | ((width: number) => number);
  margin?: Partial<Margin>;
  /** The same numbers as text: for screen readers always, for everybody behind the small button. */
  table: ChartTable;
  legend?: ReactNode;
  /** Draws the marks. SVG only; what floats above it goes into `over`. */
  children: (plot: Plot) => ReactNode;
  /** Tooltip and other HTML above the picture, in the same coordinates. */
  over?: (plot: Plot) => ReactNode;
  className?: string;
};

const MARGIN: Margin = { top: 12, right: 16, bottom: 28, left: 48 };

/** The base of every chart: measures the room, draws an SVG with margins, and always carries its numbers as a table.
 *  Time and money run from left to right in Arabic too, as on the labels and in the newspapers of the Emirates. */
export function ChartFrame({ label, height, margin, table, legend, children, over, className }: Props) {
  const t = useT();
  const id = useId();
  const [asTable, setAsTable] = useState(false);
  const { parentRef, width } = useParentSize({
    debounceTime: 20,
    initialSize: { width: 0, height: 0 },
    // Only the width of the room counts: the height follows from it.
    ignoreDimensions: ['height', 'top', 'left'],
  });
  const tall = typeof height === 'number' ? height : height(width || 800);
  const edges = { ...MARGIN, ...margin };
  const plot: Plot | undefined =
    width < 40
      ? undefined
      : {
          width,
          height: tall,
          margin: edges,
          inner: {
            width: Math.max(10, width - edges.left - edges.right),
            height: Math.max(10, tall - edges.top - edges.bottom),
          },
          narrow: width < 480,
        };
  return (
    <figure className={cn('grid gap-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 empty:hidden">
        {legend ?? <span />}
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => {
            setAsTable((now) => !now);
          }}
          className="relative ms-auto inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-[0.8125rem] font-medium text-soft before:absolute before:-inset-1.5 before:content-[''] hover:bg-sunken hover:text-ink aria-pressed:bg-sunken aria-pressed:text-ink"
        >
          <Table2 aria-hidden className="size-3.5" />
          {t('frame.asTable')}
        </button>
      </div>
      {!asTable && (
        <div ref={parentRef} dir="ltr" className="relative" style={{ height: tall }}>
          {plot && (
            <>
              {/* A group and no picture: the sheet that follows the pointer lies in it and takes the keyboard. */}
              <svg
                role="group"
                aria-label={label}
                aria-describedby={`${id}-table`}
                width={plot.width}
                height={plot.height}
                className="block touch-pan-y overflow-visible select-none"
              >
                {children(plot)}
              </svg>
              {over?.(plot)}
            </>
          )}
        </div>
      )}
      <div id={`${id}-table`} className={cn(!asTable && 'sr-only')}>
        <Table
          caption={label}
          boxClassName={asTable ? 'max-h-80 overflow-y-auto rounded-md ring-1 ring-rule' : 'overflow-visible'}
        >
          <thead className="sticky top-0 bg-card">
            <tr>
              {table.columns.map((column, at) => (
                <Th key={column} numeric={at > 0}>
                  {column}
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, line) => (
              <Tr key={line}>
                {row.map((cell, at) => (
                  <Td key={table.columns[at]} numeric={at > 0} className="py-1.5">
                    {cell}
                  </Td>
                ))}
              </Tr>
            ))}
          </tbody>
        </Table>
      </div>
    </figure>
  );
}

/** Where the pointer is inside the margins, for a chart that follows it. */
export function pointIn(event: PointerEvent<SVGElement>, margin: Margin) {
  const box =
    event.currentTarget.ownerSVGElement?.getBoundingClientRect() ??
    event.currentTarget.getBoundingClientRect();
  return { x: event.clientX - box.left - margin.left, y: event.clientY - box.top - margin.top };
}
