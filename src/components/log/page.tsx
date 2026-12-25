import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import {
  CalendarCheck,
  FlaskConical,
  type LucideIcon,
  LogIn,
  Percent,
  Scale,
  ScanBarcode,
  SlidersHorizontal,
  Tag,
  Truck,
  Undo2,
  UserRoundCog,
} from 'lucide-react';
import { useMemo } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { logQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useDates } from '~/lib/dates';
import { languageOf } from '~/lib/language';
import { useMoney } from '~/lib/money';
import { type Shop, useShop } from '~/lib/shop';
import { PriceTag } from '../price-tag';
import { useRuleChange } from '../rules/said';
import { Button } from '../ui/button';
import { Page, PageHead, Panel } from '../ui/page';
import { Empty } from '../ui/state';

type Entry = Api['LogEntry'];

const ICONS: Record<Entry['action'], LucideIcon> = {
  signed_in: LogIn,
  role_changed: UserRoundCog,
  prices_approved: Tag,
  prices_rejected: Tag,
  prices_reopened: Undo2,
  price_suggested: Tag,
  price_taken_back: Undo2,
  markdowns_approved: Percent,
  markdowns_rejected: Percent,
  markdowns_reopened: Undo2,
  lorries_approved: Truck,
  lorries_rejected: Truck,
  lorries_reopened: Undo2,
  labels_mended: ScanBarcode,
  experiment_started: FlaskConical,
  experiment_stopped: FlaskConical,
  rules_changed: SlidersHorizontal,
  lab_started: Scale,
  day_closed: CalendarCheck,
};

/** The entries of each day of the market, in the order in which they come: the newest first. */
export function byDay(entries: readonly Entry[]): { day: string; entries: Entry[] }[] {
  const days: { day: string; entries: Entry[] }[] = [];
  for (const entry of entries) {
    const last = days.at(-1);
    if (last?.day === entry.market_day) last.entries.push(entry);
    else days.push({ day: entry.market_day, entries: [entry] });
  }
  return days;
}

export function LogPage() {
  const t = useT();
  const dates = useDates();
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useSuspenseInfiniteQuery(logQuery);
  const days = useMemo(() => byDay(data.pages.flatMap((page) => page.items)), [data.pages]);
  return (
    <Page>
      <PageHead title={t('log.title')}>{t('log.intro')}</PageHead>
      {days.length === 0 ? (
        <Panel>
          <Empty title={t('log.empty')}>{t('log.emptyWhy')}</Empty>
        </Panel>
      ) : (
        <Panel flush>
          {days.map(({ day, entries }, at) => (
            <section
              key={`${day}-${String(at)}`}
              className="grid gap-x-8 border-t px-4 py-5 first:border-t-0 sm:px-5 lg:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <h2 className="pb-3 text-base lg:sticky lg:top-24 lg:self-start">
                {dates.weekday(day)}
                <span className="block text-sm font-normal text-soft">{dates.long(day)}</span>
              </h2>
              <ol className="grid gap-4">
                {entries.map((entry) => (
                  <Line key={entry.id} entry={entry} />
                ))}
              </ol>
            </section>
          ))}
          {hasNextPage && (
            <div className="border-t p-3 text-center">
              <Button look="quiet" busy={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                {t('log.older')}
              </Button>
            </div>
          )}
        </Panel>
      )}
    </Page>
  );
}

/** The codes of a reason: why somebody said no, or how an experiment ended. An unknown one is left out. */
const REASONS: Partial<Record<string, MessageKeyOfReason>> = {
  too_risky: 'terms.reason.too_risky',
  bad_moment: 'terms.reason.bad_moment',
  supplier_talks: 'terms.reason.supplier_talks',
  customer_trust: 'terms.reason.customer_trust',
  other: 'terms.reason.other',
  adopted: 'log.ended.adopted',
  went_back: 'log.ended.went_back',
  harm: 'log.ended.harm',
};
type MessageKeyOfReason =
  | `terms.reason.${'too_risky' | 'bad_moment' | 'supplier_talks' | 'customer_trust' | 'other'}`
  | `log.ended.${'adopted' | 'went_back' | 'harm'}`;

/** What one line speaks of: a product, where, and in which stores. */
const placeOf = (entry: Entry, shop: Shop) =>
  [
    entry.product_id === null ? '' : shop.product(entry.product_id),
    entry.cluster_id === null ? '' : shop.cluster(entry.cluster_id),
    entry.store_id === null ? '' : shop.store(entry.store_id),
  ].filter(Boolean);

function Line({ entry }: { entry: Entry }) {
  const t = useT();
  const shop = useShop();
  const money = useMoney();
  const Icon = ICONS[entry.action];
  const ruleChange = useRuleChange();
  const system = entry.role === null;
  const place = placeOf(entry, shop);
  const why = entry.reason === null ? undefined : REASONS[entry.reason];
  const details = [
    entry.fils === null
      ? ''
      : entry.action === 'day_closed'
        ? t('log.profit', { money: money.sum(entry.fils) })
        : t('log.worth', { money: money.gain(entry.fils) }),
    why === undefined ? '' : t(why),
  ].filter(Boolean);
  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
      <span
        className={cn(
          'grid size-9 place-items-center rounded-full',
          system ? 'bg-sunken text-soft' : 'bg-ink text-card',
        )}
      >
        <Icon aria-hidden className="size-4" />
      </span>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 self-center">
        <p>
          {system ? (
            <span className="font-semibold">{t('terms.role.system')}</span>
          ) : (
            <span lang={languageOf(entry.name)} dir="auto" className="font-semibold">
              {entry.name}
            </span>
          )}{' '}
          {t(`log.${entry.action}`, { count: entry.count ?? 1 })}
          {place.length > 0 && <span className="font-medium">: {place.join(', ')}</span>}
        </p>
        {entry.old_fils !== null && entry.new_fils !== null && (
          <span dir="ltr" className="inline-flex items-center gap-2 self-center">
            <PriceTag fils={entry.old_fils} size="sm" tone="plain" struck />
            <PriceTag fils={entry.new_fils} size="sm" tone="tag" />
          </span>
        )}
        {details.length > 0 && <p className="text-sm text-soft">{details.join(' \u00b7 ')}</p>}
        {entry.rules && entry.rules.length > 0 && (
          <ul className="grid w-full gap-0.5 text-sm text-soft">
            {entry.rules.map((one) => (
              <li key={one.rule}>{ruleChange(one)}</li>
            ))}
          </ul>
        )}
        {entry.note && (
          <q lang={languageOf(entry.note)} dir="auto" className="block w-full text-start text-sm text-soft">
            {entry.note}
          </q>
        )}
      </div>
    </li>
  );
}
