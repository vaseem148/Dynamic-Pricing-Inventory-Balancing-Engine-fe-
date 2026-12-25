import { Link } from '@tanstack/react-router';
import {
  Banknote,
  CalendarDays,
  FlaskConical,
  type LucideIcon,
  PackageX,
  Store,
  Tag,
  Tags,
  Trash2,
  TrendingDown,
  TrendingUp,
  Truck,
  WifiOff,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useDates } from '~/lib/dates';
import { useMoney, useShare } from '~/lib/money';
import { useShop } from '~/lib/shop';
import { Button } from '../ui/button';
import { Panel } from '../ui/page';
import { Empty } from '../ui/state';
import { newsByMorning } from './figures';

type Item = Api['NewsItem'];

const ICONS: Record<Item['code'], LucideIcon> = {
  day_closed: Banknote,
  prices_live: Tag,
  labels_silent: WifiOff,
  sold_out: PackageX,
  waste: Trash2,
  rival_moved: Store,
  cost_moved: TrendingUp,
  experiment_clear: FlaskConical,
  experiment_stopped: FlaskConical,
  lorries_arrived: Truck,
  event_starts: CalendarDays,
  event_ends: CalendarDays,
  proposals_ready: Tags,
};

const PLACES: Partial<Record<Item['code'], '/changes' | '/labels' | '/fresh' | '/stock' | '/calendar'>> = {
  prices_live: '/changes',
  labels_silent: '/labels',
  waste: '/fresh',
  lorries_arrived: '/stock',
  event_starts: '/calendar',
};

/** The page says these two in larger letters elsewhere. */
const SAID_ABOVE = new Set<Item['code']>(['day_closed', 'proposals_ready']);

type Props = { news: readonly Item[]; today: string; className?: string };

/** What the desk has to know of the last night, as sentences; the nights before it on demand. */
export function Night({ news, today, className }: Props) {
  const t = useT();
  const dates = useDates();
  const [all, setAll] = useState(false);
  const mornings = newsByMorning(news);
  const latest = (mornings.find(({ morning }) => morning === today)?.items ?? []).filter(
    (item) => !SAID_ABOVE.has(item.code),
  );
  const earlier = mornings.filter(({ morning }) => morning < today);
  return (
    <Panel flush className={className} title={t('today.news.title')}>
      {latest.length === 0 ? (
        <Empty title={t('today.news.none')} className="py-8">
          {t('today.news.noneWhy')}
        </Empty>
      ) : (
        <News items={latest} />
      )}
      {earlier.length > 0 && !all && (
        <div className="border-t px-4 py-2.5 sm:px-5">
          <Button
            look="quiet"
            size="sm"
            className="-ms-3"
            onClick={() => {
              setAll(true);
            }}
          >
            {t('today.news.earlier')}
          </Button>
        </div>
      )}
      {all &&
        earlier.map(({ morning, items }) => (
          <section key={morning}>
            <h3 className="border-t bg-sunken px-4 py-1.5 text-sm text-soft sm:px-5">{dates.day(morning)}</h3>
            <News items={items} />
          </section>
        ))}
    </Panel>
  );
}

function News({ items }: { items: readonly Item[] }) {
  return (
    <ul className="grid gap-1 px-4 pb-3 sm:px-5">
      {items.map((item) => {
        const Icon = item.code === 'cost_moved' && (item.percent ?? 0) < 0 ? TrendingDown : ICONS[item.code];
        return (
          <li key={item.id} className="flex items-start gap-3 py-1.5">
            <Icon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-soft" />
            <span>
              <Place item={item}>
                <Sentence item={item} />
              </Place>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Where somebody can look at it more closely. */
function Place({ item, children }: { item: Item; children: ReactNode }) {
  const look = 'underline decoration-field underline-offset-4 hover:decoration-ink';
  if (item.experiment_id) {
    return (
      <Link to="/experiments/$id" params={{ id: String(item.experiment_id) }} className={look}>
        {children}
      </Link>
    );
  }
  if (item.product_id) {
    return (
      <Link to="/products/$id" params={{ id: String(item.product_id) }} className={look}>
        {children}
      </Link>
    );
  }
  const to = PLACES[item.code];
  return to ? (
    <Link to={to} className={look}>
      {children}
    </Link>
  ) : (
    children
  );
}

function Sentence({ item }: { item: Item }) {
  const t = useT();
  const money = useMoney();
  const share = useShare(1);
  const shop = useShop();
  const count = item.count ?? 0;
  const value = money.sum(item.fils ?? 0);
  const percent = share(Math.abs(item.percent ?? 0));
  const way = (item.percent ?? 0) < 0 ? 'less' : 'more';
  // An id that is missing has no name; the sentences that need one always bring it.
  const product = shop.product(item.product_id ?? 0);
  const category = shop.category(item.category_id ?? 0);
  const event = item.event ? t(`terms.event.${item.event}`) : '';
  switch (item.code) {
    case 'day_closed':
      return item.percent
        ? t(`today.news.day_closed.${way}`, { value, percent })
        : t('today.news.day_closed', { value });
    case 'prices_live':
      return t('today.news.prices_live', { count });
    case 'labels_silent':
      return item.store_id
        ? t('today.news.labels_silent.store', { count, store: shop.store(item.store_id) })
        : t('today.news.labels_silent', { count });
    case 'sold_out':
      return t('today.news.sold_out', { count, product });
    case 'waste':
      return t('today.news.waste', { value, category });
    case 'rival_moved': {
      const rival = shop.catalogue.rivals.find((one) => one.id === item.rival_id)?.name ?? '';
      return t(`today.news.rival_moved.${way}`, { rival, percent, product });
    }
    case 'cost_moved':
      return t(`today.news.cost_moved.${way}`, { category, percent });
    case 'experiment_clear':
      return t('today.news.experiment_clear', { count, product });
    case 'experiment_stopped':
      return t('today.news.experiment_stopped', { count, product });
    case 'lorries_arrived':
      return t('today.news.lorries_arrived', { count, value });
    case 'event_starts':
      return t('today.news.event_starts', { event });
    case 'event_ends':
      return t('today.news.event_ends', { event });
    case 'proposals_ready':
      return t('today.news.proposals_ready', { count, value });
  }
}
