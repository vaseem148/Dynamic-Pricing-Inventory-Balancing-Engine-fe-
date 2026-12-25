import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type Row,
  type RowSelectionState,
} from '@tanstack/react-table';
import { Link } from '@tanstack/react-router';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNumberFormat, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { type Shop, useShop } from '~/lib/shop';
import { useDistanceFromTop } from '~/lib/distance';
import { PriceStep } from '../price-step';
import { Checkbox } from '../ui/choice';
import { Signed } from '../ui/number';
import type { Proposal } from './desk';
import { useReason } from './reason';

export const DRIVERS = [
  'cost_up',
  'cost_down',
  'rivals_higher',
  'rivals_lower',
  'loyal_buyers',
  'careful_buyers',
  'brings_customers',
  'margin_thin',
  'stock_high',
  'stock_low',
  'event_near',
] as const satisfies readonly Proposal['driver']['code'][];

export type Filters = {
  category?: number | undefined;
  cluster?: number | undefined;
  reason?: Proposal['driver']['code'] | undefined;
  sort?: 'change' | 'sure' | 'name' | undefined;
};

type Line = Proposal & { name: string };

const features = tableFeatures({
  columnFilteringFeature,
  rowSortingFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
});
const helper = createColumnHelper<typeof features, Line>();
type ListRow = Row<typeof features, Line>;

const same = (row: ListRow, column: string, wanted: unknown) => row.getValue(column) === wanted;
const bySize = (a: ListRow, b: ListRow, column: string) =>
  a.getValue<number>(column) - b.getValue<number>(column);

/** The columns of the table. A line of the list draws them itself, because on a phone they stand in two lines. */
const columns = helper.columns([
  helper.accessor('category_id', { id: 'category', filterFn: same }),
  helper.accessor('cluster_id', { id: 'cluster', filterFn: same }),
  helper.accessor((row) => row.driver.code, { id: 'reason', filterFn: same }),
  helper.accessor((row) => row.gain.value, { id: 'worth', sortFn: bySize }),
  helper.accessor((row) => Math.abs(row.change_percent), { id: 'change', sortFn: bySize }),
  helper.accessor('sure_percent', { id: 'sure', sortFn: bySize }),
  helper.accessor('name', { sortFn: (a, b) => a.original.name.localeCompare(b.original.name) }),
]);

/** Filters, order and ticks of the list. The filters live in the address, the ticks only here. */
export function useQueue(items: readonly Proposal[], { sort = undefined, ...filters }: Filters) {
  const shop = useShop();
  const [chosen, setChosen] = useState<RowSelectionState>({});
  const data = useMemo(
    () => items.map((row) => ({ ...row, name: shop.product(row.product_id) })),
    [items, shop],
  );
  const { category, cluster, reason } = filters;
  const columnFilters = useMemo(
    () =>
      Object.entries({ category, cluster, reason })
        .filter(([, value]) => value !== undefined)
        .map(([id, value]) => ({ id, value })),
    [category, cluster, reason],
  );
  const sorting = useMemo(
    () => [{ id: sort ?? 'worth', desc: sort !== 'name' }, ...(sort ? [{ id: 'worth', desc: true }] : [])],
    [sort],
  );
  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => String(row.id),
    state: { columnFilters, sorting, rowSelection: chosen },
    onRowSelectionChange: setChosen,
  });
  const lines = table.getRowModel().rows;
  return {
    table,
    lines,
    rows: useMemo(() => lines.map((line) => line.original), [lines]),
    /** Only what is to be seen: a filter that hides a line also takes it out of the decision. */
    ticked: lines.filter((line) => chosen[line.id]).map((line) => line.original),
    clear: useCallback(() => {
      setChosen({});
    }, []),
  };
}

type Props = {
  lines: readonly ListRow[];
  /** The proposal beside the list. */
  openId: number | undefined;
  mayDecide: boolean;
  onOpen: (id: number, how: 'go' | 'look') => void;
  onApprove: (id: number) => void;
  onRefuse: (id: number) => void;
  onClear: () => void;
};

const STEP: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 };

/** The proposals, one line each. The list is one stop for the Tab key; inside it the arrow keys walk, and only then do the
 *  letters decide, so that nobody approves a price by typing somewhere else. */
export function Queue({ lines, openId, mayDecide, onOpen, onApprove, onRefuse, onClear }: Props) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<{ id: number | undefined; place: number }>({ id: openId, place: 0 });
  const placeOf = (id: number | undefined) => lines.findIndex((line) => line.original.id === id);
  // Whatever is opened, by a click or because the one before is decided, is also where the arrow keys go on.
  const [opened, setOpened] = useState(openId);
  if (openId !== opened) {
    setOpened(openId);
    if (openId !== undefined) setActive({ id: openId, place: Math.max(0, placeOf(openId)) });
  }
  const found = placeOf(active.id);
  // The line that was here is decided: the one that has moved up into its place is next.
  const at = found >= 0 ? found : Math.min(active.place, lines.length - 1);
  const above = useDistanceFromTop(box);
  const virtual = useWindowVirtualizer({
    count: lines.length,
    estimateSize: () => 68,
    getItemKey: (index) => lines[index]?.id ?? index,
    overscan: 8,
    initialRect: { width: 1280, height: 900 },
    scrollMargin: above,
    // The rail on top and the bar at the bottom cover a part of the window.
    scrollPaddingStart: 84,
    scrollPaddingEnd: 96,
  });

  const walk = (to: number) => {
    const next = Math.min(lines.length - 1, Math.max(0, to));
    const line = lines[next];
    if (!line) return;
    setActive({ id: line.original.id, place: next });
    virtual.scrollToIndex(next, { align: 'auto' });
    onOpen(line.original.id, 'look');
  };
  const onKeyDown = (event: KeyboardEvent) => {
    // Links and ticks inside the list answer for themselves.
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    const line = lines[at];
    const step = STEP[event.key];
    if (step) walk(at + step);
    else if (event.key === 'Home') walk(0);
    else if (event.key === 'End') walk(lines.length - 1);
    else if (event.key === 'Escape') onClear();
    else if (!line) return;
    else if (event.key === 'Enter') onOpen(line.original.id, 'go');
    else if (event.key === ' ' && mayDecide) line.toggleSelected();
    // The place of the key, because an Arabic keyboard has other letters there.
    else if (event.code === 'KeyA' && mayDecide) onApprove(line.original.id);
    else if (event.code === 'KeyR' && mayDecide) onRefuse(line.original.id);
    else return;
    event.preventDefault();
  };
  const focus = () => box.current?.focus({ preventScroll: true });
  const activeId = lines[at]?.id;

  return (
    <div
      ref={box}
      role="grid"
      tabIndex={0}
      aria-label={t('prices.list')}
      aria-rowcount={lines.length}
      aria-multiselectable={mayDecide}
      aria-activedescendant={activeId === undefined ? undefined : `proposal-${activeId}`}
      onKeyDown={onKeyDown}
      className="group/list @container relative -outline-offset-2"
      style={{ height: virtual.getTotalSize() }}
    >
      {virtual.getVirtualItems().map((item) => {
        const line = lines[item.index];
        if (!line) return null;
        return (
          <div
            key={item.key}
            ref={virtual.measureElement}
            data-index={item.index}
            id={`proposal-${line.id}`}
            role="row"
            aria-rowindex={item.index + 1}
            aria-selected={line.getIsSelected()}
            data-chosen={line.getIsSelected() || undefined}
            data-open={line.original.id === openId || undefined}
            data-active={item.index === at || undefined}
            className={cn(
              'absolute inset-x-0 top-0 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 border-t border-rule/70 px-4 py-2.5 hover:bg-ground sm:px-5',
              'data-chosen:bg-tag-soft',
              // Open beside the list: a bar at its edge.
              'xl:data-open:bg-ground xl:data-open:shadow-[inset_3px_0_0_var(--ink)] xl:data-chosen:data-open:bg-tag-soft rtl:xl:data-open:shadow-[inset_-3px_0_0_var(--ink)]',
              'group-focus-visible/list:data-active:outline-2 group-focus-visible/list:data-active:-outline-offset-2 group-focus-visible/list:data-active:outline-focus',
              '@2xl:grid-cols-[auto_minmax(0,1.35fr)_minmax(0,1fr)_10.5rem_6.5rem] @2xl:gap-x-5',
            )}
            style={{ transform: `translateY(${String(item.start - above)}px)` }}
          >
            <LineCells
              row={line.original}
              ticked={line.getIsSelected()}
              mayDecide={mayDecide}
              onTick={(shift) => {
                line.getToggleSelectedHandler()({
                  target: { checked: !line.getIsSelected() },
                  shiftKey: shift,
                });
                setActive({ id: line.original.id, place: item.index });
                focus();
              }}
              onGo={focus}
            />
          </div>
        );
      })}
    </div>
  );
}

type CellsProps = {
  row: Line;
  ticked: boolean;
  mayDecide: boolean;
  onTick: (shift: boolean) => void;
  onGo: () => void;
};

function LineCells({ row, ticked, mayDecide, onTick, onGo }: CellsProps) {
  const t = useT();
  const shop: Shop = useShop();
  const reason = useReason();
  const area = shop.cluster(row.cluster_id);
  return (
    <>
      <span role="gridcell" className="z-10 row-span-2 grid @2xl:row-span-1">
        {mayDecide && (
          <Checkbox
            tabIndex={-1}
            aria-label={t('prices.choose', { product: row.name, cluster: area })}
            checked={ticked}
            onClick={(event) => {
              onTick(event.shiftKey);
            }}
          />
        )}
      </span>
      <span role="gridcell" className="min-w-0">
        <Link
          to="/prices/$id"
          params={{ id: String(row.id) }}
          search
          resetScroll={false}
          tabIndex={-1}
          onClick={onGo}
          className="block truncate font-semibold outline-none after:absolute after:inset-0 after:content-['']"
        >
          {row.name}
        </Link>
        <span className="hidden text-sm text-soft @2xl:flex">
          <span className="shrink-0 whitespace-pre">{area} · </span>
          {/* Brands are written in Latin letters, so in an Arabic line this part has its own direction and end. */}
          <span dir="auto" className="min-w-0 truncate">
            {shop.detail(row.product_id)}
          </span>
        </span>
      </span>
      <span
        role="gridcell"
        className="order-3 line-clamp-2 min-w-0 self-start text-sm text-soft @lg:line-clamp-1 @2xl:order-none @2xl:line-clamp-2 @2xl:self-center @2xl:text-ink"
      >
        <span className="@2xl:hidden">{area} · </span>
        {reason.short(row.driver)}
      </span>
      <NowAndNew row={row} />
      <span
        role="gridcell"
        className="order-4 self-start justify-self-end text-sm @2xl:order-none @2xl:self-center @2xl:text-base"
      >
        <Signed value={row.gain.value} unit="fils" quiet />
      </span>
    </>
  );
}

/** Today's price, an arrow, and the new one in yellow. */
function NowAndNew({ row }: { row: Proposal }) {
  const change = useNumberFormat({ style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' });
  return (
    <span role="gridcell" className="flex items-center justify-end gap-2">
      <bdi className="hidden num text-[0.8125rem] text-soft @2xl:inline">
        {change.format(row.change_percent / 100).replace('-', '\u2212')}
      </bdi>
      <PriceStep from={row.now_fils} to={row.new_fils} />
    </span>
  );
}
