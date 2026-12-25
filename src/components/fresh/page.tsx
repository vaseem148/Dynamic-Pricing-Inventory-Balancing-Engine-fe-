import { useSuspenseQuery } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { markdownsQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { daysBetween, useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import { useMay, useMe } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { useDecide } from '../decide';
import { DecisionBar } from '../decision-bar';
import { PriceTag } from '../price-tag';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/choice';
import { Dialog } from '../ui/dialog';
import { Money, Signed } from '../ui/number';
import { Page, PageHead, Panel } from '../ui/page';
import { Select } from '../ui/select';
import { Empty } from '../ui/state';
import { MarkdownSheet } from './sheet';
import { MiniStairs } from './staircase';
import { StateChip } from './state-chip';

type Row = Api['MarkdownRow'];
export type FreshSearch = {
  plan?: number | undefined;
  store?: number | undefined;
  category?: number | undefined;
};
type When = 'today' | 'tomorrow' | 'later';

/** On the first morning about 1,600 plans wait: a list shows some of them and more when asked. */
const FIRST = 25;
const MORE = 100;

/** When these packs go off, seen from today. */
export function whenOf(lastDay: string, today: string): When {
  const days = daysBetween(today, lastDay);
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : 'later';
}

/** What still waits for a decision comes first; inside, the order of the server: what brings most is on top. */
export function waitingFirst<T extends { state: string }>(rows: readonly T[]): T[] {
  return [...rows.filter((row) => row.state === 'open'), ...rows.filter((row) => row.state !== 'open')];
}

const sumOf = (rows: readonly Row[], what: 'gain_over_nothing_fils' | 'gain_over_usual_fils') =>
  rows.reduce((sum, row) => sum + row[what], 0);

export function FreshPage({
  search,
  onSearch,
}: {
  search: FreshSearch;
  onSearch: (next: FreshSearch) => void;
}) {
  const t = useT();
  const shop = useShop();
  const me = useMe();
  const mayDecide = useMay('decide_markdowns');
  const { data } = useSuspenseQuery(markdownsQuery());
  const [chosen, setChosen] = useState<ReadonlySet<number>>(new Set());
  const [asking, setAsking] = useState(false);
  const { busy, decide } = useDecide('fresh', () => {
    setChosen(new Set());
  });

  const rows = useMemo(
    () =>
      data.items.filter(
        (row) =>
          (!search.store || row.store_id === search.store) &&
          (!search.category || shop.categoryOf(row.product_id) === search.category),
      ),
    [data.items, search.store, search.category, shop],
  );
  const open = rows.filter((row) => row.state === 'open');
  // A plan that somebody else has decided meanwhile is no longer chosen, whatever was ticked.
  const ticked = open.filter((row) => chosen.has(row.id));
  const own = me.store_id === null ? '' : shop.store(me.store_id);
  const parts = (['today', 'tomorrow', 'later'] as const).map((when) => ({
    when,
    rows: waitingFirst(rows.filter((row) => whenOf(row.last_day, me.clock.day) === when)),
  }));

  const toggle = (ids: readonly number[], on: boolean) => {
    setChosen((now) => {
      const next = new Set(now);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  };

  return (
    <Page>
      <PageHead
        title={own ? t('fresh.titleStore', { store: own }) : t('fresh.title')}
        actions={
          mayDecide &&
          open.length > 0 &&
          ticked.length === 0 && (
            <Button
              look="tag"
              busy={busy}
              onClick={() => {
                setAsking(true);
              }}
            >
              {t('fresh.approveAll', { count: open.length })}
            </Button>
          )
        }
      >
        {t('fresh.intro')}
      </PageHead>

      <Waste list={data} />

      <div className="flex flex-wrap gap-3">
        {me.store_id === null && (
          <Select
            label={t('fresh.store')}
            value={String(search.store ?? '')}
            onValueChange={(value) => {
              onSearch({ ...search, store: Number(value) || undefined });
            }}
            options={[
              { value: '', label: t('fresh.allStores') },
              ...shop.catalogue.stores.map((store) => ({
                value: String(store.id),
                label: shop.store(store.id),
              })),
            ]}
          />
        )}
        <Select
          label={t('fresh.category')}
          value={String(search.category ?? '')}
          onValueChange={(value) => {
            onSearch({ ...search, category: Number(value) || undefined });
          }}
          options={[
            { value: '', label: t('fresh.allCategories') },
            ...shop.catalogue.categories
              .filter((category) => category.fresh)
              .map((category) => ({ value: String(category.id), label: shop.category(category.id) })),
          ]}
        />
      </div>

      {rows.length === 0 ? (
        <Panel>
          <Empty title={t('fresh.empty.title')}>
            {data.items.length === 0 ? t('fresh.empty.none') : t('fresh.empty.filter')}
          </Empty>
        </Panel>
      ) : (
        parts
          .filter((part) => part.rows.length > 0)
          .map((part) => (
            <Part
              key={part.when}
              when={part.when}
              rows={part.rows}
              chosen={chosen}
              mayDecide={mayDecide}
              onToggle={toggle}
              onOpen={(plan) => {
                onSearch({ ...search, plan });
              }}
            />
          ))
      )}

      <DecisionBar
        open={ticked.length > 0}
        summary={t('fresh.chosen', { count: ticked.length })}
        detail={<Signed value={sumOf(ticked, 'gain_over_nothing_fils')} unit="fils" />}
        hint={t('fresh.overNothing')}
        onClear={() => {
          setChosen(new Set());
        }}
      >
        <Button
          busy={busy}
          onClick={() => {
            decide(
              ticked.map((row) => row.id),
              'reject',
            );
          }}
        >
          <X aria-hidden className="size-4" />
          {t('fresh.reject')}
        </Button>
        <Button
          look="tag"
          busy={busy}
          onClick={() => {
            decide(
              ticked.map((row) => row.id),
              'approve',
            );
          }}
        >
          <Check aria-hidden className="size-4" />
          {t('fresh.approve')}
        </Button>
      </DecisionBar>

      <Dialog
        open={asking}
        onOpenChange={setAsking}
        title={t('fresh.approveAll', { count: open.length })}
        description={t('fresh.approveAllWhy')}
        footer={
          <>
            <Button
              onClick={() => {
                setAsking(false);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button
              look="tag"
              onClick={() => {
                setAsking(false);
                decide(
                  open.map((row) => row.id),
                  'approve',
                );
              }}
            >
              {t('fresh.approve')}
            </Button>
          </>
        }
      />

      <MarkdownSheet
        plan={search.plan}
        onClose={() => {
          onSearch({ ...search, plan: undefined });
        }}
        mayDecide={mayDecide}
        busy={busy}
        onDecide={(id, decision) => {
          decide([id], decision);
        }}
      />
    </Page>
  );
}

/** Last week's bin, beside the same week with the usual rule: the one number a fresh food manager is asked about. */
function Waste({ list }: { list: Api['MarkdownList'] }) {
  const t = useT();
  const money = useMoney();
  const overUsual = sumOf(
    list.items.filter((row) => row.state === 'open'),
    'gain_over_usual_fils',
  );
  const { wasted_last_week_fils: ours, wasted_old_rule_fils: usual } = list;
  const most = Math.max(ours, usual, 1);
  const bars = [
    { name: t('fresh.waste.ours'), fils: ours, look: 'bg-tag ring-1 ring-ink ring-inset' },
    { name: t('fresh.waste.usual'), fils: usual, look: 'bg-field/45' },
  ];
  return (
    <Panel>
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:items-center">
        <div className="grid gap-3">
          <h2 className="text-[1.0625rem]">{t('fresh.waste.title')}</h2>
          <dl className="grid gap-2">
            {bars.map((bar) => (
              <div
                key={bar.name}
                className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[12rem_minmax(0,1fr)]"
              >
                <dt className="text-sm text-soft">{bar.name}</dt>
                <dd className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={cn('h-5 rounded-e-sm', bar.look)}
                    style={{ width: `calc((100% - 6.5rem) * ${String(bar.fils / most)})` }}
                  />
                  <Money fils={bar.fils} className="font-semibold" />
                </dd>
              </div>
            ))}
          </dl>
          {ours > usual && <p className="max-w-prose text-sm text-soft">{t('fresh.waste.more')}</p>}
        </div>
        <div className="grid gap-1 border-rule lg:border-s lg:ps-8">
          <span className="text-sm text-soft">{t('fresh.worth', { count: list.open })}</span>
          <span className="text-[2rem] figure">
            <Signed value={list.worth_fils} unit="fils" quiet />
          </span>
          {list.open > 0 && (
            <span className="text-sm text-soft">
              {t(overUsual >= 0 ? 'fresh.worthMore' : 'fresh.worthLess', {
                money: money.sum(Math.abs(overUsual)),
              })}
            </span>
          )}
        </div>
      </div>
    </Panel>
  );
}

function Part({
  when,
  rows,
  chosen,
  mayDecide,
  onToggle,
  onOpen,
}: {
  when: When;
  rows: readonly Row[];
  chosen: ReadonlySet<number>;
  mayDecide: boolean;
  onToggle: (ids: readonly number[], on: boolean) => void;
  onOpen: (id: number) => void;
}) {
  const t = useT();
  const [count, setCount] = useState(FIRST);
  const open = rows.filter((row) => row.state === 'open').map((row) => row.id);
  const ticked = open.filter((id) => chosen.has(id)).length;
  const shown = rows.slice(0, count);
  const more = Math.min(MORE, rows.length - shown.length);
  return (
    <Panel
      flush
      aria-label={t(`fresh.when.${when}`)}
      title={
        <span className="flex items-center gap-3">
          {mayDecide && open.length > 0 && (
            <Checkbox
              aria-label={t('fresh.choosePart', { part: t(`fresh.when.${when}`) })}
              checked={ticked === 0 ? false : ticked === open.length ? true : 'indeterminate'}
              onCheckedChange={(on) => {
                onToggle(open, on === true);
              }}
            />
          )}
          {t(`fresh.when.${when}`)}
          <span className="num text-[0.9375rem] font-medium text-soft">
            {open.length === rows.length
              ? rows.length
              : t(open.length > 0 ? 'fresh.partOpen' : 'fresh.partDone', {
                  open: open.length,
                  all: rows.length,
                })}
          </span>
        </span>
      }
    >
      <ul>
        {shown.map((row) => (
          <Line
            key={row.id}
            row={row}
            when={when}
            ticked={chosen.has(row.id)}
            mayDecide={mayDecide}
            onToggle={onToggle}
            onOpen={onOpen}
          />
        ))}
      </ul>
      {more > 0 && (
        <div className="border-t p-3 text-center">
          <Button
            look="quiet"
            onClick={() => {
              setCount(count + MORE);
            }}
          >
            {t('fresh.showMore', { count: more })}
          </Button>
        </div>
      )}
    </Panel>
  );
}

/** What the plan brings above the old habit of the shops: 30 percent off near the end. */
function AgainstUsual({ fils }: { fils: number }) {
  const t = useT();
  const money = useMoney();
  const way = fils >= 50 ? 'fresh.rowOver' : fils <= -50 ? 'fresh.rowUnder' : 'fresh.rowSame';
  return (
    <span className="text-end text-[0.8125rem] text-soft">
      {t(way, { money: money.sum(Math.abs(fils)) })}
    </span>
  );
}

function Line({
  row,
  when,
  ticked,
  mayDecide,
  onToggle,
  onOpen,
}: {
  row: Row;
  when: When;
  ticked: boolean;
  mayDecide: boolean;
  onToggle: (ids: readonly number[], on: boolean) => void;
  onOpen: (id: number) => void;
}) {
  const t = useT();
  const shop = useShop();
  const money = useMoney();
  const dates = useDates();
  const me = useMe();
  const first = row.steps[0];
  const name = shop.product(row.product_id);
  return (
    <li
      data-chosen={ticked || undefined}
      className="@container relative flex items-center gap-3 border-t px-4 py-3 hover:bg-ground data-chosen:bg-tag-soft sm:px-5"
    >
      {mayDecide &&
        (row.state === 'open' ? (
          <Checkbox
            className="z-10"
            aria-label={t('fresh.choose', { product: name, store: shop.store(row.store_id) })}
            checked={ticked}
            onCheckedChange={(on) => {
              onToggle([row.id], on === true);
            }}
          />
        ) : (
          <span className="size-5 shrink-0" />
        ))}
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 @[52rem]:grid-cols-[minmax(0,1.6fr)_5.5rem_minmax(7rem,1fr)_9.5rem_11.5rem]">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => {
              onOpen(row.id);
            }}
            className="block max-w-full truncate text-start font-semibold after:absolute after:inset-0 after:content-['']"
          >
            {name}
          </button>
          <span className="block truncate text-sm text-soft">
            {me.store_id === null ? shop.store(row.store_id) : shop.detail(row.product_id)}
            {when === 'later' && ` · ${dates.weekday(row.last_day)}`}
          </span>
        </div>
        <span className="text-end num text-sm @[52rem]:text-start">
          {t('fresh.packs', { count: row.units })}
        </span>
        <MiniStairs steps={row.steps} />
        <span className="flex items-center justify-end gap-2 @[52rem]:justify-start" dir="ltr">
          {first && first.percent_off > 0 && (
            <s className="num text-sm text-soft">
              <span className="sr-only">{t('fresh.fullPrice')} </span>
              {money.bare(row.price_fils)}
            </s>
          )}
          {first && (
            <PriceTag fils={first.price_fils} size="sm" tone={first.percent_off > 0 ? 'mark' : 'paper'} />
          )}
        </span>
        <span className="col-span-2 flex items-center justify-between gap-2 text-sm @[52rem]:col-span-1 @[52rem]:grid @[52rem]:justify-items-end @[52rem]:gap-0.5">
          {row.state === 'open' ? (
            <>
              <Signed value={row.gain_over_nothing_fils} unit="fils" quiet digits={2} />
              <AgainstUsual fils={row.gain_over_usual_fils} />
            </>
          ) : (
            <StateChip state={row.state} />
          )}
        </span>
      </div>
    </li>
  );
}
