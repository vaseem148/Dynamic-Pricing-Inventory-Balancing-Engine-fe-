import { useQueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query';
import {
  type ErrorComponentProps,
  getRouteApi,
  Link,
  Outlet,
  useNavigate,
  useParams,
  useRouter,
} from '@tanstack/react-router';
import { Check, X } from 'lucide-react';
import { type ReactNode, Suspense, useEffect, useMemo, useRef } from 'react';
import { useT } from '~/i18n';
import { proposalsQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import { useMay } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { DecisionBar } from '../decision-bar';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/choice';
import { Signed } from '../ui/number';
import { Page, PageHead, Panel } from '../ui/page';
import { Select } from '../ui/select';
import { Empty, Failed, Skeleton } from '../ui/state';
import { PriceDeskProvider, usePriceDesk } from './desk';
import { DRIVERS, Queue, useQueue, type Filters } from './queue';
import { Why } from './why';

const route = getRouteApi('/_desk/prices');

/** From here on the list and one proposal stand side by side. */
const WIDE = '(width >= 80rem)';
const isWide = () => window.matchMedia(WIDE).matches;

export function PricesPage() {
  const t = useT();
  const money = useMoney();
  const dates = useDates();
  const navigate = useNavigate();
  const mayDecide = useMay('decide_prices');
  const filters = route.useSearch();
  const { id } = useParams({ strict: false });
  const openId = id === undefined ? undefined : Number(id);
  const { data } = useSuspenseQuery(proposalsQuery());
  const { table, lines, rows, ticked, clear } = useQueue(data.items, filters);
  const soon = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(soon.current);
    },
    [],
  );

  const open = (proposal: number, how: 'go' | 'look') => {
    clearTimeout(soon.current);
    const go = () =>
      void navigate({
        to: '/prices/$id',
        params: { id: String(proposal) },
        search: true,
        // Walking through the list leaves no trail of pages to go back through.
        replace: how === 'look',
        resetScroll: false,
      });
    if (how === 'go') go();
    // On a phone the arrow keys only walk; beside the list each step shows its reasons, after a breath.
    else if (isWide()) soon.current = setTimeout(go, 140);
  };
  const worth = data.items.reduce((sum, row) => sum + row.gain.value, 0);

  return (
    <PriceDeskProvider rows={rows} openId={openId} choosing={ticked.length > 0} onDone={clear}>
      <Page className={cn('xl:grid-cols-[minmax(0,1fr)_minmax(26rem,34rem)] xl:items-start')}>
        <div className={cn('grid min-w-0 gap-5', openId !== undefined && 'max-xl:hidden')}>
          <PageHead title={t('prices.title')}>
            {data.items.length > 0
              ? `${t('prices.intro', { count: data.items.length, worth: money.sum(worth) })} ${t('prices.until', { day: dates.day(data.decide_until) })}`
              : t('prices.empty.title')}
          </PageHead>
          {data.items.length === 0 ? (
            <Panel>
              <Empty
                title={t('prices.empty.title')}
                action={
                  <Button asChild>
                    <Link to="/changes">{t('prices.empty.action')}</Link>
                  </Button>
                }
              >
                {t('prices.empty.why')}
              </Empty>
            </Panel>
          ) : (
            <>
              <FilterRow filters={filters} />
              <Panel flush>
                {rows.length === 0 ? (
                  <Empty
                    title={t('prices.empty.filter')}
                    action={
                      <Button asChild>
                        <Link to="/prices" search={{}}>
                          {t('prices.filter.clear')}
                        </Link>
                      </Button>
                    }
                  >
                    {t('prices.empty.filterWhy')}
                  </Empty>
                ) : (
                  <>
                    <ListHead
                      count={rows.length}
                      mayDecide={mayDecide}
                      all={
                        ticked.length === 0 ? false : ticked.length === rows.length ? true : 'indeterminate'
                      }
                      onAll={(on) => {
                        table.toggleAllRowsSelected(on);
                      }}
                    />
                    <DecidingQueue
                      lines={lines}
                      openId={openId}
                      ticked={ticked.map((row) => row.id)}
                      mayDecide={mayDecide}
                      onOpen={open}
                      onClear={clear}
                    />
                  </>
                )}
              </Panel>
              <Bar ticked={ticked} onClear={clear} />
            </>
          )}
        </div>
        <div className={cn('min-w-0 xl:sticky xl:top-[5.25rem]', openId === undefined && 'hidden xl:block')}>
          <Outlet />
        </div>
      </Page>
    </PriceDeskProvider>
  );
}

type QueueProps = Parameters<typeof Queue>[0];

/** The list with the decisions behind its keys: A and R mean the ticked ones, or the line itself when none is ticked. */
function DecidingQueue({
  ticked,
  ...rest
}: Omit<QueueProps, 'onApprove' | 'onRefuse'> & { ticked: readonly number[] }) {
  const { approve, refuse } = usePriceDesk();
  const meant = (id: number) => (ticked.length ? ticked : [id]);
  return (
    <Queue
      {...rest}
      onApprove={(id) => {
        approve(meant(id));
      }}
      onRefuse={(id) => {
        refuse(meant(id));
      }}
    />
  );
}

function FilterRow({ filters }: { filters: Filters }) {
  const t = useT();
  const shop = useShop();
  const navigate = route.useNavigate();
  const { data } = useSuspenseQuery(proposalsQuery());
  const set = (change: Filters) =>
    void navigate({ to: '.', search: (now) => ({ ...now, ...change }), replace: true, resetScroll: false });
  // Only what occurs tonight can be chosen, with its number.
  const counted = useMemo(() => {
    const count = <Key,>(keyOf: (row: (typeof data.items)[number]) => Key) => {
      const counts = new Map<Key, number>();
      for (const row of data.items) counts.set(keyOf(row), (counts.get(keyOf(row)) ?? 0) + 1);
      return counts;
    };
    return {
      category: count((row) => row.category_id),
      cluster: count((row) => row.cluster_id),
      reason: count((row) => row.driver.code),
    };
  }, [data]);
  const numbered = (label: string, count = 0) => `${label} (${String(count)})`;
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
      <Select
        label={t('prices.filter.category')}
        value={String(filters.category ?? '')}
        onValueChange={(value) => {
          set({ category: Number(value) || undefined });
        }}
        options={[
          { value: '', label: t('prices.filter.allCategories') },
          ...shop.catalogue.categories
            .filter(({ id }) => counted.category.has(id) || id === filters.category)
            .map(({ id }) => ({
              value: String(id),
              label: numbered(shop.category(id), counted.category.get(id)),
            })),
        ]}
      />
      <Select
        label={t('prices.filter.cluster')}
        value={String(filters.cluster ?? '')}
        onValueChange={(value) => {
          set({ cluster: Number(value) || undefined });
        }}
        options={[
          { value: '', label: t('prices.filter.allClusters') },
          ...shop.catalogue.clusters.map(({ id }) => ({
            value: String(id),
            label: numbered(shop.cluster(id), counted.cluster.get(id)),
          })),
        ]}
      />
      <Select
        label={t('prices.filter.reason')}
        value={filters.reason ?? ''}
        onValueChange={(value) => {
          set({ reason: DRIVERS.find((code) => code === value) });
        }}
        options={[
          { value: '', label: t('prices.filter.allReasons') },
          ...DRIVERS.filter((code) => counted.reason.has(code) || code === filters.reason).map((code) => ({
            value: code,
            label: numbered(t(`terms.driver.${code}`), counted.reason.get(code)),
          })),
        ]}
      />
      <Select
        label={t('prices.filter.sort')}
        value={filters.sort ?? ''}
        onValueChange={(value) => {
          set({ sort: (['change', 'sure', 'name'] as const).find((one) => one === value) });
        }}
        options={[
          { value: '', label: t('prices.sort.worth') },
          { value: 'change', label: t('prices.sort.change') },
          { value: 'sure', label: t('prices.sort.sure') },
          { value: 'name', label: t('prices.sort.name') },
        ]}
      />
    </div>
  );
}

type HeadProps = {
  count: number;
  mayDecide: boolean;
  all: boolean | 'indeterminate';
  onAll: (on: boolean) => void;
};

/** Tick all, and the keys that work in the list. */
function ListHead({ count, mayDecide, all, onAll }: HeadProps) {
  const t = useT();
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-5">
      {mayDecide ? (
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <Checkbox
            checked={all}
            onCheckedChange={(on) => {
              onAll(on === true);
            }}
          />
          {t('prices.chooseAll', { count })}
        </label>
      ) : (
        <p className="text-sm text-soft">{t('prices.lookOnly')}</p>
      )}
      <ul className="hidden items-center gap-x-4 gap-y-1 text-[0.8125rem] text-soft pointer-fine:flex pointer-fine:flex-wrap">
        <Key keys="↑ ↓">{t('prices.key.move')}</Key>
        {mayDecide && (
          <>
            <Key keys={t('prices.key.space')}>{t('prices.key.tick')}</Key>
            <Key keys="A">{t('prices.key.approve')}</Key>
            <Key keys="R">{t('prices.key.refuse')}</Key>
          </>
        )}
      </ul>
    </div>
  );
}

function Key({ keys, children }: { keys: string; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <kbd className="rounded-[4px] border border-b-2 border-field/60 bg-card px-1.5 font-sans text-xs leading-5 font-semibold text-ink">
        {keys}
      </kbd>
      {children}
    </li>
  );
}

function Bar({
  ticked,
  onClear,
}: {
  ticked: readonly { id: number; gain: { value: number } }[];
  onClear: () => void;
}) {
  const t = useT();
  const { approve, refuse, busy } = usePriceDesk();
  const ids = ticked.map((row) => row.id);
  return (
    <DecisionBar
      open={ticked.length > 0}
      summary={t('prices.chosen', { count: ticked.length })}
      detail={<Signed value={ticked.reduce((sum, row) => sum + row.gain.value, 0)} unit="fils" quiet />}
      hint={t('prices.perWeek')}
      onClear={onClear}
    >
      <Button
        onClick={() => {
          refuse(ids);
        }}
      >
        <X aria-hidden className="size-4" />
        {t('prices.refuse')}
      </Button>
      <Button
        look="tag"
        busy={busy}
        onClick={() => {
          approve(ids);
        }}
      >
        <Check aria-hidden className="size-4" />
        {t('prices.approve')}
      </Button>
    </DecisionBar>
  );
}

export function FirstProposal() {
  const { rows } = usePriceDesk();
  const first = rows[0];
  if (!first) return null;
  return (
    <Suspense fallback={<ProposalWaiting />}>
      <Why key={first.id} id={first.id} />
    </Suspense>
  );
}

export function OpenProposal({ id }: { id: number }) {
  useEffect(() => {
    if (!isWide()) window.scrollTo(0, 0);
  }, [id]);
  return <Why key={id} id={id} />;
}

export function ProposalWaiting() {
  const t = useT();
  return (
    <Panel>
      <div role="status" className="grid gap-4">
        <span className="sr-only">{t('common.loading')}</span>
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-14 w-1/2" />
        <Skeleton className="h-24" />
        <Skeleton className="h-60" />
        <Skeleton className="h-32" />
      </div>
    </Panel>
  );
}

export function ProposalFailed({ error, reset }: ErrorComponentProps) {
  const t = useT();
  const router = useRouter();
  const { reset: forget } = useQueryErrorResetBoundary();
  return (
    <div className="grid gap-4">
      <Button asChild look="quiet" size="sm" className="w-fit xl:hidden">
        <Link to="/prices" search>
          {t('prices.back')}
        </Link>
      </Button>
      <Panel>
        <Failed
          error={error}
          onRetry={() => {
            forget();
            reset();
            void router.invalidate();
          }}
        />
      </Panel>
    </div>
  );
}
