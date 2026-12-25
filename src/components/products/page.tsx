import { Link } from '@tanstack/react-router';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { useLocale, useNumberFormat, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { useDistanceFromTop } from '~/lib/distance';
import { useMoney, useShare } from '~/lib/money';
import { useShop } from '~/lib/shop';
import { Sparkline } from '../sparkline';
import { Button } from '../ui/button';
import { Chip } from '../ui/chip';
import { SearchInput } from '../ui/field';
import { Signed } from '../ui/number';
import { Page, PageHead, Panel } from '../ui/page';
import { Select } from '../ui/select';
import { Empty } from '../ui/state';
import { Reaction } from './reaction';
import { chosen, firstWay, type Product, type Sort, SORTS, type Way } from './sorting';

type Search = { category?: number | undefined; sort?: Sort | undefined; way?: Way | undefined };
type Props = { search: Search; onSearch: (search: Search) => void };

/** Wide enough for all columns; below that each product has two lines. */
const COLUMNS =
  '@4xl:grid-cols-[minmax(0,1fr)_8.5rem_4.5rem_10.5rem_5.5rem_9.5rem_5rem] @4xl:gap-x-5 @4xl:gap-y-0';

/** All products of the shop: search, sort, and one click to everything about one of them. */
export function ProductsPage({ search, onSearch }: Props) {
  const t = useT();
  const locale = useLocale();
  const shop = useShop();
  const [words, setWords] = useState('');
  const letters = useDeferredValue(words);
  const sort = search.sort ?? 'units';
  const way = search.way ?? firstWay(sort);
  const { category } = search;
  const rows = useMemo(
    () => chosen(shop.products, { words: letters, category, sort, way }, locale),
    [shop.products, letters, category, sort, way, locale],
  );
  const order = (next: Sort) => {
    const turned = way === 'asc' ? 'desc' : 'asc';
    onSearch({ ...search, sort: next, way: next === sort ? turned : firstWay(next) });
  };
  return (
    <Page>
      <PageHead title={t('products.title')}>{t('products.intro')}</PageHead>
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        <SearchInput
          label={t('products.find')}
          value={words}
          onChange={(event) => {
            setWords(event.target.value);
          }}
          className="col-span-full sm:w-72"
        />
        <Select
          label={t('products.category')}
          value={String(category ?? 'all')}
          onValueChange={(value) => {
            onSearch({ ...search, category: value === 'all' ? undefined : Number(value) });
          }}
          options={[
            { value: 'all', label: t('products.allCategories') },
            ...shop.catalogue.categories.map((one) => ({ value: String(one.id), label: one.name[locale] })),
          ]}
        />
        <Select
          label={t('products.sort')}
          value={sort}
          onValueChange={(value) => {
            onSearch({ ...search, sort: value as Sort, way: undefined });
          }}
          options={SORTS.map((value) => ({ value, label: t(`products.sort.${value}`) }))}
          className="xl:hidden"
        />
        <span role="status" className="col-span-full text-sm text-soft sm:ms-auto">
          {t('common.products', { count: rows.length })}
        </span>
      </div>
      <Panel flush className="@container">
        {rows.length === 0 ? (
          <Empty
            title={t('products.none')}
            action={
              <Button
                onClick={() => {
                  setWords('');
                  onSearch({});
                }}
              >
                {t('products.noneGo')}
              </Button>
            }
          >
            {t('products.noneWhy')}
          </Empty>
        ) : (
          <List rows={rows} sort={sort} way={way} onSort={order} />
        )}
      </Panel>
    </Page>
  );
}

type ListProps = { rows: readonly Product[]; sort: Sort; way: Way; onSort: (sort: Sort) => void };

function List({ rows, sort, way, onSort }: ListProps) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const above = useDistanceFromTop(box);
  const virtual = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => 61,
    getItemKey: (index) => rows[index]?.id ?? index,
    overscan: 8,
    initialRect: { width: 1280, height: 900 },
    scrollMargin: above,
  });
  return (
    <div role="table" aria-label={t('products.table')} aria-rowcount={rows.length + 1}>
      <div role="rowgroup" className="@max-4xl:sr-only">
        <div role="row" className={cn('grid items-center border-b px-5 py-2.5', COLUMNS)}>
          {SORTS.map((column) => (
            <div
              key={column}
              role="columnheader"
              aria-sort={column === sort ? (way === 'asc' ? 'ascending' : 'descending') : 'none'}
              className={cn(
                'text-[0.8125rem] text-soft',
                column !== 'name' && column !== 'reaction' && 'text-end',
              )}
            >
              <button
                type="button"
                onClick={() => {
                  onSort(column);
                }}
                className={cn(
                  'relative inline-flex items-center gap-1 rounded-[3px] font-semibold before:absolute before:-inset-2 before:content-[""] hover:text-ink',
                  column === sort && 'text-ink',
                )}
              >
                {t(column === 'reaction' ? 'products.head.reaction' : `products.sort.${column}`)}
                {column === sort &&
                  (way === 'asc' ? (
                    <ArrowUp aria-hidden className="size-3.5" />
                  ) : (
                    <ArrowDown aria-hidden className="size-3.5" />
                  ))}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div ref={box} role="rowgroup" className="relative" style={{ height: virtual.getTotalSize() }}>
        {virtual.getVirtualItems().map((item) => {
          const product = rows[item.index];
          return (
            product && (
              <div
                key={item.key}
                ref={virtual.measureElement}
                data-index={item.index}
                role="row"
                aria-rowindex={item.index + 2}
                className={cn(
                  'absolute inset-x-0 top-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-rule/70 px-4 py-2.5 hover:bg-ground sm:px-5',
                  COLUMNS,
                )}
                style={{ transform: `translateY(${String(item.start - above)}px)` }}
              >
                <Cells product={product} />
              </div>
            )
          );
        })}
      </div>
    </div>
  );
}

function Cells({ product }: { product: Product }) {
  const t = useT();
  const locale = useLocale();
  const money = useMoney();
  const share = useShare(0);
  const whole = useNumberFormat({ maximumFractionDigits: 0 });
  const low = Math.min(...product.prices_fils);
  const high = Math.max(...product.prices_fils);
  const { weeks, proposal_ids: waiting } = product;
  return (
    <>
      <div role="cell" className="min-w-0">
        <p className="flex min-w-0 items-center gap-2">
          <Link
            to="/products/$id"
            params={{ id: String(product.id) }}
            className="truncate font-semibold outline-none after:absolute after:inset-0 after:content-[''] hover:underline hover:underline-offset-4 focus-visible:after:rounded-sm focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {product.name[locale]}
          </Link>
          {waiting.length > 0 && (
            <Chip tone="tag" className="shrink-0">
              {t('products.waits', { count: waiting.length })}
            </Chip>
          )}
        </p>
        <p className="truncate text-sm text-soft">
          {product.brand}, {product.size}
        </p>
      </div>
      <div role="cell" className="justify-self-end num font-semibold">
        <bdi>
          {low === high
            ? money.bare(low)
            : t('common.range', { low: money.bare(low), high: money.bare(high) })}
        </bdi>
      </div>
      <div role="cell" className="num @max-4xl:hidden @4xl:justify-self-end">
        {share(product.margin_percent)}
      </div>
      <div role="cell" className="flex items-center gap-3 @4xl:justify-end">
        <span className="num @max-4xl:hidden">{whole.format(product.units_last_week)}</span>
        <Sparkline
          values={weeks}
          label={t('products.weeks', {
            first: whole.format(weeks[0] ?? 0),
            last: whole.format(weeks.at(-1) ?? 0),
          })}
          className="h-6 w-22"
        />
        <span className="text-sm text-soft @4xl:hidden">
          {t('common.units', { count: Math.round(product.units_last_week) })}
        </span>
      </div>
      <div role="cell" className="justify-self-end text-sm">
        <Signed value={product.change_percent} unit="percent" />
      </div>
      <div role="cell" className="@max-4xl:hidden">
        <Reaction reaction={product.reaction} />
      </div>
      <div role="cell" className="num text-sm @max-4xl:hidden @4xl:justify-self-end">
        {t('common.days', { count: Math.round(product.stock_days) })}
      </div>
    </>
  );
}
