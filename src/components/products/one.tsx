import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, FlaskConical, Scale, ShieldCheck } from 'lucide-react';
import { useLocale, useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { productQuery } from '~/lib/api/queries';
import { useDates } from '~/lib/dates';
import { perUnit, useMoney, useShare } from '~/lib/money';
import { useMay } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { ShelfLabel } from '../shelf-label';
import { Button } from '../ui/button';
import { Chip } from '../ui/chip';
import { Money, Signed } from '../ui/number';
import { Fact, Facts, Page, Panel } from '../ui/page';
import { Table, Td, Th, Tr } from '../ui/table';
import { Reaction } from './reaction';
import { Weeks } from './weeks';

type ProductPage = Api['ProductPage'];

/** Everything about one product: what it does now, two years behind it, and who buys it where. */
export function ProductOne({ id }: { id: number }) {
  const t = useT();
  const { data: page } = useSuspenseQuery(productQuery(id));
  return (
    <Page>
      <Link
        to="/products"
        className="-mb-2 inline-flex min-h-8 w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-soft hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
        {t('products.one.back')}
      </Link>
      <Head page={page} />
      <Panel title={t('products.weeks.title')}>
        <Weeks weeks={page.weeks} />
      </Panel>
      <Clusters page={page} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Leaving page={page} />
        <Rivals page={page} />
      </div>
      <Stores page={page} />
    </Page>
  );
}

function Head({ page: { product, clusters } }: { page: ProductPage }) {
  const t = useT();
  const locale = useLocale();
  const shop = useShop();
  const money = useMoney();
  const share = useShare(1);
  const whole = useNumberFormat({ maximumFractionDigits: 0 });
  const days = useNumberFormat({ maximumFractionDigits: 1 });
  const mayDecide = useMay('decide_prices');
  const mayTry = useMay('run_experiments');
  const waiting = product.proposal_ids;
  const first = clusters[0]?.price_fils ?? product.prices_fils[0] ?? 0;
  const detail = shop.detail(product.id);
  return (
    <header className="grid items-center gap-x-10 gap-y-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <ShelfLabel
        productId={product.id}
        name={product.name[locale]}
        detail={detail}
        fils={first}
        perUnit={`${money.bare(perUnit(first, product.units_per_pack))} / ${product.unit_price}`}
        className="max-w-76"
      />
      <div className="grid gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1.5">
            <h1 className="text-[1.75rem] sm:text-4xl">{product.name[locale]}</h1>
            <p className="text-soft">
              {detail} · {shop.category(product.category_id)}
            </p>
            <p className="flex flex-wrap gap-2 empty:hidden">
              {product.known_value && <Chip icon={<Scale aria-hidden />}>{t('products.one.known')}</Chip>}
              {product.needs_permission && (
                <Chip icon={<ShieldCheck aria-hidden />}>{t('products.one.permission')}</Chip>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mayTry && (
              <Button asChild>
                <Link to="/experiments" search={{ product: product.id }}>
                  <FlaskConical aria-hidden className="size-4" />
                  {t('products.one.experiment')}
                </Link>
              </Button>
            )}
            {waiting[0] !== undefined && (
              <Button asChild look="tag">
                <Link to="/prices/$id" params={{ id: String(waiting[0]) }}>
                  {t(mayDecide ? 'products.one.waits' : 'products.one.look', { count: waiting.length })}
                </Link>
              </Button>
            )}
          </div>
        </div>
        <Facts>
          <Fact
            label={t('products.one.units')}
            hint={<Signed value={product.change_percent} unit="percent" />}
          >
            {whole.format(product.units_last_week)}
          </Fact>
          <Fact label={t('products.one.margin')} hint={t('products.one.marginHint')}>
            {share(product.margin_percent)}
          </Fact>
          <Fact label={t('products.one.cost')}>
            <Money fils={product.cost_fils} as="price" />
          </Fact>
          <Fact label={t('products.one.stock')} hint={t('products.one.stockHint')}>
            {t('common.days', { count: Number(days.format(product.stock_days)) })}
          </Fact>
        </Facts>
      </div>
    </header>
  );
}

function Clusters({ page: { clusters } }: { page: ProductPage }) {
  const t = useT();
  const shop = useShop();
  const money = useMoney();
  const dates = useDates();
  const whole = useNumberFormat({ maximumFractionDigits: 0 });
  return (
    <Panel flush title={t('products.clusters.title')} hint={t('products.clusters.hint')}>
      <Table caption={t('products.clusters.title')}>
        <thead>
          <tr>
            <Th>{t('products.clusters.cluster')}</Th>
            <Th numeric>{t('products.clusters.price')}</Th>
            <Th>{t('products.clusters.reaction')}</Th>
            <Th numeric>{t('products.clusters.units')}</Th>
            <Th numeric>{t('products.clusters.profit')}</Th>
          </tr>
        </thead>
        <tbody>
          {clusters.map((cluster) => (
            <Tr key={cluster.cluster_id}>
              <Td className="font-semibold">{shop.cluster(cluster.cluster_id)}</Td>
              <Td numeric>
                <span className="font-semibold">{money.bare(cluster.price_fils)}</span>
                <span className="block text-sm whitespace-nowrap text-soft">
                  {t('products.clusters.since', { day: dates.short(cluster.price_since) })}
                </span>
              </Td>
              <Td>
                <Reaction reaction={cluster.reaction} />
              </Td>
              <Td numeric>{whole.format(cluster.units_last_week)}</Td>
              <Td numeric>
                <Money fils={cluster.profit_last_week_fils} />
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </Panel>
  );
}

/** A line with a name, a number and a bar as long as the number. */
function Share({
  name,
  percent,
  quiet = false,
}: {
  name: React.ReactNode;
  percent: number;
  quiet?: boolean;
}) {
  const share = useShare(0);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1">
      <span className="truncate">{name}</span>
      <span className="num font-semibold">{share(percent)}</span>
      <span aria-hidden className="col-span-full h-1.5 rounded-full bg-sunken">
        <span
          className={quiet ? 'block h-full rounded-full bg-rival' : 'block h-full rounded-full bg-ink'}
          style={{ width: `${String(Math.min(100, percent))}%` }}
        />
      </span>
    </li>
  );
}

function Leaving({ page: { neighbours, leave_percent: leave } }: { page: ProductPage }) {
  const t = useT();
  const shop = useShop();
  return (
    <Panel title={t('products.leave.title')} hint={t('products.leave.hint')}>
      <ul className="grid gap-3.5">
        {neighbours.map((one) => (
          <Share
            key={one.product_id}
            percent={one.takes_percent}
            name={
              <Link
                to="/products/$id"
                params={{ id: String(one.product_id) }}
                className="font-medium underline decoration-field underline-offset-4 hover:decoration-ink"
              >
                {shop.product(one.product_id)}
              </Link>
            }
          />
        ))}
        <Share quiet percent={leave} name={t('products.leave.other')} />
      </ul>
    </Panel>
  );
}

function Rivals({ page: { rivals, clusters } }: { page: ProductPage }) {
  const t = useT();
  const shop = useShop();
  const money = useMoney();
  const share = useShare(0);
  const ours = clusters.reduce((sum, one) => sum + one.price_fils, 0) / Math.max(1, clusters.length);
  if (rivals.length === 0) {
    return (
      <Panel title={t('products.rivals.title')}>
        <p className="text-soft">{t('products.rivals.none')}</p>
      </Panel>
    );
  }
  return (
    <Panel title={t('products.rivals.title')}>
      <ul className="grid gap-3">
        <li className="flex items-baseline justify-between gap-4 border-b pb-3 font-semibold">
          {t('products.rivals.ours')}
          <Money fils={Math.round(ours)} as="price" />
        </li>
        {rivals.map((rival) => {
          const apart = Math.round(100 * (rival.price_fils / ours - 1));
          const words = apart === 0 ? 'same' : apart > 0 ? 'more' : 'less';
          return (
            <li key={rival.rival_id} className="flex items-baseline justify-between gap-4">
              <span className="grid">
                {shop.catalogue.rivals.find((one) => one.id === rival.rival_id)?.name}
                <span className="text-sm text-soft">
                  {t(`products.rivals.${words}`, { percent: share(Math.abs(apart)) })}
                </span>
              </span>
              <span className="num">{money.price(rival.price_fils)}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

const STATES = { sold_out: 'loss', short: 'mark', fine: 'line', too_much: 'plain' } as const;
const LABELS = { right: 'line', waiting: 'tag', silent: 'loss' } as const;

function Stores({ page: { stores } }: { page: ProductPage }) {
  const t = useT();
  const shop = useShop();
  return (
    <Panel flush title={t('products.stores.title')}>
      <Table caption={t('products.stores.title')}>
        <thead>
          <tr>
            <Th>{t('products.stores.store')}</Th>
            <Th numeric>{t('products.stores.stock')}</Th>
            <Th numeric>{t('products.stores.days')}</Th>
            <Th>{t('products.stores.state')}</Th>
            <Th>{t('products.stores.label')}</Th>
          </tr>
        </thead>
        <tbody>
          {stores.map((store) => (
            <Tr key={store.store_id}>
              <Td className="font-medium">{shop.store(store.store_id)}</Td>
              <Td numeric className="whitespace-nowrap">
                {t('common.units', { count: store.units })}
              </Td>
              <Td numeric className="whitespace-nowrap">
                {t('common.days', { count: Math.round(store.days) })}
              </Td>
              <Td>
                <Chip tone={STATES[store.state]}>{t(`products.stores.${store.state}`)}</Chip>
              </Td>
              <Td>
                <Chip tone={LABELS[store.label]}>{t(`products.stores.${store.label}`)}</Chip>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </Panel>
  );
}
