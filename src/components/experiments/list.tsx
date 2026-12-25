import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { FlaskConical } from 'lucide-react';
import { useT } from '~/i18n';
import { experimentsQuery } from '~/lib/api/queries';
import { useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import { useMay } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { domainOf } from '../charts/geometry';
import { RangeBar } from '../range-bar';
import { Button } from '../ui/button';
import { Signed } from '../ui/number';
import { Page, PageHead, Panel } from '../ui/page';
import { Empty } from '../ui/state';
import { PlanSheet } from './plan';
import { type Experiment, isOver, TwoPrices, VerdictChip } from './words';

type Props = {
  planning: boolean;
  /** The product that somebody came with, from its own page. */
  product: number | undefined;
  onPlanning: (open: boolean) => void;
};

export function ExperimentsPage({ planning, product, onPlanning }: Props) {
  const t = useT();
  const mayRun = useMay('run_experiments');
  const { data } = useSuspenseQuery(experimentsQuery);
  const running = data.items.filter((one) => !isOver(one));
  const past = data.items.filter(isOver);
  // One scale for all of them, or the bars could not be compared.
  const scale = domainOf(data.items.flatMap(({ effect }) => (effect ? [effect.low, effect.high] : [])));
  const plan = (
    <Button
      look="tag"
      onClick={() => {
        onPlanning(true);
      }}
    >
      <FlaskConical aria-hidden className="size-4" />
      {t('experiments.planNew')}
    </Button>
  );
  return (
    <Page>
      <PageHead title={t('experiments.title')} actions={mayRun && plan}>
        {t('experiments.intro')}
      </PageHead>
      <Panel flush title={t('experiments.running')}>
        {running.length === 0 ? (
          <Empty title={t('experiments.noneRunning')} action={mayRun && plan}>
            {t('experiments.noneRunningWhy')}
          </Empty>
        ) : (
          <List experiments={running} scale={scale} />
        )}
      </Panel>
      {past.length > 0 && (
        <Panel flush title={t('experiments.past')}>
          <List experiments={past} scale={scale} />
        </Panel>
      )}
      {mayRun && (
        <PlanSheet
          key={product}
          product={product}
          open={planning}
          onClose={() => {
            onPlanning(false);
          }}
        />
      )}
    </Page>
  );
}

function List({
  experiments,
  scale,
}: {
  experiments: readonly Experiment[];
  scale: readonly [number, number];
}) {
  return (
    <ul>
      {experiments.map((experiment) => (
        <Line key={experiment.id} experiment={experiment} scale={scale} />
      ))}
    </ul>
  );
}

function Line({ experiment, scale }: { experiment: Experiment; scale: readonly [number, number] }) {
  const t = useT();
  const shop = useShop();
  const dates = useDates();
  const money = useMoney();
  const { effect } = experiment;
  const done = Math.min(1, experiment.day / Math.max(experiment.days, 1));
  return (
    <li className="relative grid items-center gap-x-6 gap-y-3 border-t px-5 py-4 hover:bg-ground md:grid-cols-[minmax(0,1fr)_14rem_minmax(0,1.1fr)_11.5rem]">
      <div className="min-w-0">
        <Link
          to="/experiments/$id"
          params={{ id: String(experiment.id) }}
          className="block truncate font-semibold after:absolute after:inset-0 after:content-['']"
        >
          {shop.product(experiment.product_id)}
        </Link>
        <span className="mt-1 flex items-center gap-2 text-sm text-soft">
          {experiment.state === 'running' && (
            <span aria-hidden className="block h-1.5 w-20 rounded-full bg-sunken ring-1 ring-rule ring-inset">
              <span
                className="block h-full rounded-full bg-ink"
                style={{ width: `${String(done * 100)}%` }}
              />
            </span>
          )}
          {experiment.state === 'planned'
            ? t('experiments.startsOn', { day: dates.day(experiment.starts) })
            : t('experiments.dayOf', { day: experiment.day, days: experiment.days })}
        </span>
      </div>
      <TwoPrices a={experiment.a_fils} b={experiment.b_fils} />
      {effect ? (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4">
          <RangeBar
            low={effect.low}
            value={effect.value}
            high={effect.high}
            min={scale[0]}
            max={scale[1]}
            reference={0}
            tone={effect.low > 0 ? 'gain' : effect.high < 0 ? 'loss' : 'ink'}
            className="w-full"
            label={t('experiments.effectLabel', {
              value: money.gain(effect.value),
              low: money.gain(effect.low),
              high: money.gain(effect.high),
            })}
          />
          <Signed value={effect.value} unit="fils" quiet />
          <span className="col-span-2 text-[0.8125rem] text-soft">{t('experiments.perStoreWeek')}</span>
        </div>
      ) : (
        <span className="text-sm text-soft">{t('experiments.noSales')}</span>
      )}
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 md:flex-col md:items-end">
        <VerdictChip experiment={experiment} />
        {experiment.adopted !== null && (
          <span className="text-sm text-soft">
            {t(experiment.adopted ? 'experiments.tookB' : 'experiments.keptA')}
          </span>
        )}
      </span>
    </li>
  );
}
