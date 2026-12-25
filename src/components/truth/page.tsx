import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { truthQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useChange, useShare } from '~/lib/money';
import { useShop } from '~/lib/shop';
import { Segmented } from '../ui/choice';
import { Page, PageHead, Panel } from '../ui/page';
import { Select } from '../ui/select';
import { Table, Td, Th, Tr } from '../ui/table';
import { Hundred } from './hundred';
import { TruthScatter, type TruthDot } from './scatter';
import { Trap } from './trap';

type Truth = Api['TruthPage'];
const PROMISED = 90;

/** The page that only a simulated market can have: every guess of the model beside what is true. */
export function TruthPage() {
  const t = useT();
  const { data } = useSuspenseQuery(truthQuery);
  const share = useShare();
  return (
    <Page>
      <PageHead title={t('truth.title')}>{t('truth.intro')}</PageHead>
      <Reveal data={data} />
      <Simple data={data} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Categories data={data} />
        <div className="grid gap-6">
          <Markets data={data} />
          <Panel title={t('truth.sales.title', { percent: share(data.sales_error_percent) })}>
            <p className="text-soft">{t('truth.sales.why')}</p>
          </Panel>
        </div>
      </div>
      {data.events.length > 0 && <Events data={data} />}
    </Page>
  );
}

/** First what the model believes, then the truth: each dot moves by its own mistake. */
function Reveal({ data }: { data: Truth }) {
  const t = useT();
  const shop = useShop();
  const number = useNumberFormat({ maximumFractionDigits: 1 });
  const fine = useNumberFormat({ maximumFractionDigits: 2 });
  const share = useShare();
  const [view, setView] = useState<'guess' | 'truth'>('guess');
  const [category, setCategory] = useState('');

  // The truth is looked up once by itself, a moment after somebody arrives, so that they see it happen.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setView('truth');
    }, 1_300);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const points = useMemo(
    (): TruthDot[] =>
      data.points.map((point) => ({
        key: `${String(point.product_id)}-${String(point.cluster_id)}`,
        name: shop.product(point.product_id),
        place: shop.cluster(point.cluster_id),
        guess: point.guess,
        truth: point.truth,
        quiet: category !== '' && shop.categoryOf(point.product_id) !== Number(category),
      })),
    [data.points, shop, category],
  );
  const chosen = data.categories.find((one) => String(one.category_id) === category);
  const covered = Math.round(chosen?.covered_percent ?? data.covered_percent);

  return (
    <Panel>
      <div className="grid gap-x-10 gap-y-6 xl:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="grid content-start gap-5">
          <p>
            <span className="block text-7xl figure">{t('truth.ofHundred', { covered })}</span>
            <span className="mt-3 block text-lg leading-snug font-semibold">{t('truth.kept')}</span>
            <span className="mt-1 block text-soft">{t('truth.promised', { promised: PROMISED })}</span>
          </p>
          <Segmented
            label={t('truth.view')}
            value={view}
            onValueChange={setView}
            options={[
              { value: 'guess', label: t('truth.viewGuess') },
              { value: 'truth', label: t('truth.viewTruth') },
            ]}
          />
          <Select
            label={t('truth.category')}
            value={category}
            onValueChange={setCategory}
            options={[
              { value: '', label: t('truth.allCategories') },
              ...data.categories.map((one) => ({
                value: String(one.category_id),
                label: shop.category(one.category_id),
              })),
            ]}
          />
          <div className="grid gap-3 border-t pt-4 text-sm text-soft">
            <p>{t('truth.read.dot')}</p>
            <p>{t('truth.read.line')}</p>
            <p>{t('truth.read.elasticity')}</p>
          </div>
        </div>
        <TruthScatter
          points={points}
          truth={view === 'truth'}
          format={(value) => number.format(value)}
          xName={t(view === 'truth' ? 'truth.axis.truth' : 'truth.axis.belief')}
          yName={t('truth.axis.guess')}
          label={t('truth.chartLabel', {
            count: data.points.length,
            covered,
            error: fine.format(data.typical_error),
          })}
          table={{
            columns: [t('truth.category'), t('truth.error'), t('truth.bias'), t('truth.covered')],
            rows: data.categories.map((one) => [
              shop.category(one.category_id),
              fine.format(one.typical_error),
              fine.format(one.bias),
              share(one.covered_percent),
            ]),
          }}
        />
      </div>
    </Panel>
  );
}

/** The way most people would try first, and why it goes wrong. */
function Simple({ data }: { data: Truth }) {
  const t = useT();
  const fine = useNumberFormat({ maximumFractionDigits: 2 });
  const { simple_way: simple } = data;
  const ways = [
    { key: 'ours', kept: data.covered_percent, error: data.typical_error, bias: data.bias },
    { key: 'simple', kept: simple.covered_percent, error: simple.typical_error, bias: simple.bias },
  ] as const;
  return (
    <Panel title={t('truth.simple.title')} hint={t('truth.simple.hint')}>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {ways.map((way) => (
            <div key={way.key} className="grid content-start gap-2">
              <h3 className="text-base">{t(`truth.simple.${way.key}`)}</h3>
              <Hundred
                ours={way.key === 'ours'}
                kept={way.kept}
                label={t('truth.simple.hundred', { kept: Math.round(way.kept) })}
              />
              <p className="text-sm text-soft">
                {t('truth.simple.kept', { kept: Math.round(way.kept) })}{' '}
                {t('truth.simple.off', { error: fine.format(way.error) })}
              </p>
            </div>
          ))}
        </div>
        <Trap />
      </div>
    </Panel>
  );
}

function Covered({ percent }: { percent: number }) {
  const share = useShare();
  return (
    <span className="flex items-center justify-end gap-2.5">
      <span
        aria-hidden
        dir="ltr"
        className="relative hidden h-2 w-24 rounded-full bg-sunken ring-1 ring-rule ring-inset sm:block"
      >
        <span
          className={cn('block h-full rounded-full', percent >= PROMISED - 8 ? 'bg-ink' : 'bg-loss')}
          style={{ width: `${String(percent)}%` }}
        />
        <span className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${String(PROMISED)}%` }} />
      </span>
      <span className="w-10 num">{share(percent)}</span>
    </span>
  );
}

function Categories({ data }: { data: Truth }) {
  const t = useT();
  const shop = useShop();
  const fine = useNumberFormat({ maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const signed = useNumberFormat({
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    signDisplay: 'exceptZero',
  });
  return (
    <Panel flush title={t('truth.categories.title')} hint={t('truth.categories.hint')}>
      <Table caption={t('truth.categories.title')}>
        <thead>
          <tr>
            <Th>{t('truth.category')}</Th>
            <Th numeric>{t('truth.error')}</Th>
            <Th numeric>{t('truth.bias')}</Th>
            <Th numeric>{t('truth.covered')}</Th>
          </tr>
        </thead>
        <tbody>
          {data.categories.map((one) => (
            <Tr key={one.category_id}>
              <Td className="font-medium">{shop.category(one.category_id)}</Td>
              <Td numeric>{fine.format(one.typical_error)}</Td>
              <Td numeric>
                <bdi>{signed.format(one.bias).replace('-', '\u2212')}</bdi>
              </Td>
              <Td numeric>
                <Covered percent={one.covered_percent} />
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </Panel>
  );
}

function Markets({ data }: { data: Truth }) {
  const t = useT();
  const fine = useNumberFormat({ maximumFractionDigits: 2, minimumFractionDigits: 2 });
  if (data.other_markets.length === 0) return null;
  return (
    <Panel flush title={t('truth.markets.title')} hint={t('truth.markets.hint')}>
      <Table caption={t('truth.markets.title')}>
        <thead>
          <tr>
            <Th>{t('truth.markets.market')}</Th>
            <Th numeric>{t('truth.error')}</Th>
            <Th numeric>{t('truth.covered')}</Th>
          </tr>
        </thead>
        <tbody>
          {data.other_markets.map((one) => (
            <Tr key={one.market}>
              <Td className="font-medium">{t('truth.markets.number', { number: one.market })}</Td>
              <Td numeric>{fine.format(one.typical_error)}</Td>
              <Td numeric>
                <Covered percent={one.covered_percent} />
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </Panel>
  );
}

/** The same picture for what Ramadan and the others do to each category. */
function Events({ data }: { data: Truth }) {
  const t = useT();
  const shop = useShop();
  const change = useChange(0);
  const events = useMemo(() => [...new Set(data.events.map((one) => one.event))], [data.events]);
  const [event, setEvent] = useState('');
  const points = useMemo(
    (): TruthDot[] =>
      data.events.map((one) => ({
        key: `${one.event}-${String(one.category_id)}`,
        name: shop.category(one.category_id),
        place: t(`terms.event.${one.event}`),
        guess: one.guess,
        truth: one.truth,
        quiet: event !== '' && one.event !== event,
      })),
    [data.events, shop, t, event],
  );
  return (
    <Panel
      title={t('truth.events.title')}
      hint={t('truth.events.hint')}
      actions={
        <Select
          label={t('truth.events.which')}
          value={event}
          onValueChange={setEvent}
          options={[
            { value: '', label: t('truth.events.all') },
            ...events.map((code) => ({ value: code, label: t(`terms.event.${code}`) })),
          ]}
        />
      }
    >
      <TruthScatter
        points={points}
        truth
        tallest={440}
        format={change}
        xName={t('truth.events.x')}
        yName={t('truth.events.y')}
        label={t('truth.events.title')}
        table={{
          columns: [t('truth.events.which'), t('truth.category'), t('truth.tip.guess'), t('truth.tip.truth')],
          rows: points.map((point) => [
            `${point.place}, ${point.name}`,
            point.name,
            change(point.guess.value),
            change(point.truth),
          ]),
        }}
      />
    </Panel>
  );
}
