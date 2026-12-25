import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { cn } from '~/lib/cn';

type TableProps = ComponentProps<'table'> & {
  /** What the table is, for people who do not see it. */
  caption: string;
  /** The box around it, which scrolls sideways when the table is too wide. */
  boxClassName?: string;
};

/** A box whose content is larger than itself has to be reached with the keyboard too; any other box must not stop it. */
function useScrolls() {
  const box = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const room = box.current;
    if (!room || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const { overflowX, overflowY } = getComputedStyle(room);
      setScrolls(
        (overflowX === 'auto' && room.scrollWidth > room.clientWidth + 1) ||
          (overflowY === 'auto' && room.scrollHeight > room.clientHeight + 1),
      );
    };
    const watch = new ResizeObserver(measure);
    watch.observe(room);
    if (room.firstElementChild) watch.observe(room.firstElementChild);
    // A tab in the background draws nothing, and an observer is only called when something is drawn.
    const first = setTimeout(measure);
    return () => {
      clearTimeout(first);
      watch.disconnect();
    };
  }, []);
  return { box, scrolls };
}

/** A plain table. Text begins at the start, numbers end at the end, no lines between columns. */
export function Table({ caption, className, boxClassName, children, ...rest }: TableProps) {
  const { box, scrolls } = useScrolls();
  return (
    <div
      ref={box}
      className={cn('relative overflow-x-auto', boxClassName)}
      {...(scrolls && { role: 'region', 'aria-label': caption, tabIndex: 0 })}
    >
      <table className={cn('w-full border-separate border-spacing-0 text-start', className)} {...rest}>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

type CellProps = { numeric?: boolean };

export function Th({ numeric, className, ...rest }: ComponentProps<'th'> & CellProps) {
  return (
    <th
      scope="col"
      className={cn(
        'border-b px-3 py-2 text-[0.8125rem] font-semibold whitespace-nowrap text-soft first:ps-5 last:pe-5',
        numeric ? 'text-end' : 'text-start',
        className,
      )}
      {...rest}
    />
  );
}

type SortProps = ComponentProps<'th'> & CellProps & { sorted: 'asc' | 'desc' | false; onSort: () => void };

/** The head of a column that can be sorted. */
export function SortTh({ sorted, onSort, numeric, children, className, ...rest }: SortProps) {
  const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ChevronsUpDown;
  return (
    <Th
      numeric={numeric ?? false}
      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
      className={className}
      {...rest}
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          'relative inline-flex items-center gap-1 rounded-[3px] font-semibold before:absolute before:-inset-2 before:content-[""] hover:text-ink',
          sorted && 'text-ink',
          numeric && 'flex-row-reverse',
        )}
      >
        {children}
        <Icon aria-hidden className={cn('size-3.5', !sorted && 'opacity-55')} />
      </button>
    </Th>
  );
}

type RowProps = ComponentProps<'tr'> & {
  /** Ticked, or open beside the list. */
  chosen?: boolean;
};

export function Tr({ chosen, className, ...rest }: RowProps) {
  return (
    <tr
      data-chosen={chosen || undefined}
      className={cn('group/row hover:bg-ground data-chosen:bg-tag-soft', className)}
      {...rest}
    />
  );
}

export function Td({ numeric, className, ...rest }: ComponentProps<'td'> & CellProps) {
  return (
    <td
      className={cn(
        'border-b border-rule/70 px-3 py-2.5 first:ps-5 last:pe-5',
        numeric && 'text-end num',
        className,
      )}
      {...rest}
    />
  );
}
