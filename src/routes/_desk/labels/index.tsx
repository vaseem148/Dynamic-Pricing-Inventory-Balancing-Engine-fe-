import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link, redirect } from '@tanstack/react-router';
import { ArrowRight, Download } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Wall } from '~/components/labels/wall';
import { PageFailed } from '~/components/page-states';
import { Button } from '~/components/ui/button';
import { Page, PageHead, Panel } from '~/components/ui/page';
import { Select } from '~/components/ui/select';
import { Skeleton } from '~/components/ui/state';
import { useLocale, useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { catalogueQuery, labelsQuery } from '~/lib/api/queries';
import { useShare } from '~/lib/money';
import { requireDesk } from '~/lib/session';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/labels/')({
  beforeLoad: async ({ context }) => {
    const me = await requireDesk(context.queryClient);
    if (me.role === 'store' && me.store_id) {
      throw redirect({ to: '/labels/$storeId', params: { storeId: me.store_id } });
    }
  },
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(labelsQuery), queryClient.ensureQueryData(catalogueQuery)]).then(
      () => undefined,
    ),
  head: titled('labels.title'),
  component: AllLabels,
  pendingComponent: Waiting,
  errorComponent: PageFailed,
});

type StoreLabels = Api['StoreLabels'];

const total = (stores: readonly StoreLabels[], pick: (store: StoreLabels) => number) =>
  stores.reduce((sum, store) => sum + pick(store), 0);

function AllLabels() {
  const t = useT();
  const { data: page } = useSuspenseQuery(labelsQuery);
  const { data: catalogue } = useSuspenseQuery(catalogueQuery);
  return (
    <Page>
      <PageHead title={t('labels.title')}>{t('labels.lead')}</PageHead>
      <State page={page} />
      <Stores labels={page.stores} stores={catalogue.stores} />
      <Files
        stores={catalogue.stores.filter((store) => page.stores.some((one) => one.store_id === store.id))}
      />
    </Page>
  );
}

/** The one number: how much of the chain shows what it should. */
function State({ page }: { page: Api['LabelsPage'] }) {
  const t = useT();
  const share = useShare(1);
  const whole = useNumberFormat();
  const all = total(page.stores, (store) => store.labels);
  const right = total(page.stores, (store) => store.right);
  const silent = total(page.stores, (store) => store.silent);
  const waiting = total(page.stores, (store) => store.waiting);
  return (
    <section className="flex flex-wrap items-end gap-x-10 gap-y-5">
      <p className="grid gap-2">
        <span className="text-7xl figure sm:text-8xl">
          {/* Never "100 %" while one of them is wrong. */}
          {share(right === all ? 100 : Math.min(99.9, Math.floor((right / Math.max(1, all)) * 1000) / 10))}
        </span>
        <span className="text-base font-medium">{t('labels.right')}</span>
      </p>
      <ul className="grid gap-1.5 pb-0.5">
        <Line
          color="var(--card)"
          bold={t('labels.rightOf', { right: whole.format(right), all: whole.format(all) })}
        >
          {t('labels.key.right')}
        </Line>
        {waiting > 0 && <Line color="var(--tag)" bold={t('labels.waiting', { count: waiting })} />}
        {silent > 0 && <Line color="var(--loss)" bold={t('labels.silent', { count: silent })} />}
      </ul>
      <p className="max-w-[34ch] pb-1 text-soft">
        {page.last_night > 0
          ? `${t('labels.lastNight', { count: page.last_night })}. ${t('labels.firstTry', { percent: share(page.first_try_percent) })}.`
          : `${t('labels.lastNight.none')}.`}
      </p>
    </section>
  );
}

function Line({ color, bold, children }: { color: string; bold: string; children?: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span aria-hidden className="h-2.5 w-5 rounded-[2px] ring-1 ring-field" style={{ background: color }} />
      <span>
        <strong className="num font-bold">{bold}</strong> {children}
      </span>
    </li>
  );
}

function Stores({ labels, stores }: { labels: readonly StoreLabels[]; stores: readonly Api['Store'][] }) {
  const t = useT();
  const locale = useLocale();
  const nameOf = new Map(stores.map((store) => [store.id, store]));
  const sorted = [...labels].sort(
    (a, b) => b.silent - a.silent || b.waiting - a.waiting || a.store_id - b.store_id,
  );
  return (
    <Panel title={t('labels.stores')} hint={t('labels.stores.hint')}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-4 2xl:grid-cols-5">
        {sorted.map((one) => {
          const store = nameOf.get(one.store_id);
          return (
            <li key={one.store_id} className="min-w-0">
              <Link
                to="/labels/$storeId"
                params={{ storeId: one.store_id }}
                className="group/store grid grid-cols-[minmax(0,1fr)] gap-2 rounded-sm"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-semibold underline-offset-4 group-hover/store:underline">
                    {store?.name[locale]}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 self-center opacity-0 transition-opacity group-hover/store:opacity-100 rtl:-scale-x-100"
                  />
                </span>
                <Wall labels={one.labels} waiting={one.waiting} silent={one.silent} />
                <span className="text-[0.8125rem] text-soft">
                  {one.silent > 0 && (
                    <span className="font-semibold text-loss">
                      {t('labels.silent', { count: one.silent })}
                    </span>
                  )}
                  {one.silent === 0 && one.waiting === 0 && t('labels.allRight')}
                  {one.silent === 0 && one.waiting > 0 && t('labels.waiting', { count: one.waiting })}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/** The files that a till and a shop on the net would fetch every morning. */
function Files({ stores }: { stores: readonly Api['Store'][] }) {
  const t = useT();
  const locale = useLocale();
  const [chosen, setChosen] = useState<string>();
  const store = chosen ?? String(stores[0]?.id ?? 1);
  return (
    <Panel title={t('labels.files')} hint={t('labels.files.hint')}>
      <div className="flex flex-wrap items-center gap-3">
        <Select
          label={t('labels.files.store')}
          value={store}
          onValueChange={setChosen}
          options={stores.map((one) => ({ value: String(one.id), label: one.name[locale] }))}
          className="min-w-48"
        />
        <Button asChild>
          <a href={`/api/v1/exports/tills.csv?store_id=${store}`} download>
            <Download aria-hidden className="size-4" />
            {t('labels.files.tills')}
          </a>
        </Button>
        <Button asChild>
          <a href="/api/v1/exports/shop.json" target="_blank" rel="noreferrer">
            <Download aria-hidden className="size-4" />
            {t('labels.files.shop')}
          </a>
        </Button>
      </div>
    </Panel>
  );
}

function Waiting() {
  const t = useT();
  return (
    <Page>
      <PageHead title={t('labels.title')}>{t('labels.lead')}</PageHead>
      <div role="status" className="grid gap-6">
        <span className="sr-only">{t('common.loading')}</span>
        <Skeleton className="h-24 w-72" />
        <Panel title={t('labels.stores')}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {Array.from({ length: 10 }, (_, at) => (
              <Skeleton key={at} className="h-28" />
            ))}
          </div>
        </Panel>
      </div>
    </Page>
  );
}
