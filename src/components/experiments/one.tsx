import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useT } from '~/i18n';
import { stopExperiment } from '~/lib/api/actions';
import { experimentQuery } from '~/lib/api/queries';
import { addDays, useDates } from '~/lib/dates';
import { useChange, useMoney, useShare } from '~/lib/money';
import { useMay } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { clearSince, falseAlarms } from '../charts/geometry';
import { Button } from '../ui/button';
import { Switch } from '../ui/choice';
import { Dialog } from '../ui/dialog';
import { Field } from '../ui/field';
import { Fact, Facts, Page, Panel } from '../ui/page';
import { Empty, useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import { Funnel } from './funnel';
import { Pairs } from './plan';
import { canEnd, isOver, TwoPrices, VerdictChip } from './words';

/** One experiment day by day. */
export function ExperimentPage({ id }: { id: number }) {
  const t = useT();
  const shop = useShop();
  const dates = useDates();
  const money = useMoney();
  const change = useChange(1);
  const share = useShare();
  const mayRun = useMay('run_experiments');
  const { data: page } = useSuspenseQuery(experimentQuery(id));
  const [single, setSingle] = useState(false);
  const [ending, setEnding] = useState(false);
  const { experiment, points, promised } = page;
  const clear = clearSince(points);
  const alarms = falseAlarms(points).length;
  const { effect } = experiment;
  const units = page.units_percent;

  return (
    <Page>
      <header className="grid gap-4">
        <Link
          to="/experiments"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-soft hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
          {t('experiments.title')}
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="grid gap-2">
            <h1 className="text-[1.75rem] sm:text-4xl">{shop.product(experiment.product_id)}</h1>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-soft">
              <VerdictChip experiment={experiment} />
              {experiment.state === 'planned'
                ? t('experiments.startsOn', { day: dates.day(experiment.starts) })
                : t('experiments.dayOf', { day: experiment.day, days: experiment.days })}
              <span>{dates.range(experiment.starts, addDays(experiment.starts, experiment.days - 1))}</span>
            </p>
          </div>
          <TwoPrices a={experiment.a_fils} b={experiment.b_fils} size="lg" />
        </div>
      </header>

      <Panel
        title={t(`experiments.says.${experiment.state === 'planned' ? 'planned' : experiment.verdict}`)}
        hint={
          clear !== null && experiment.verdict !== 'too_early'
            ? t('experiments.clearSince', { day: clear })
            : t('experiments.howToRead')
        }
        actions={
          mayRun &&
          canEnd(experiment) && (
            <Button
              onClick={() => {
                setEnding(true);
              }}
            >
              {t(isOver(experiment) ? 'experiments.decideNow' : 'experiments.stop')}
            </Button>
          )
        }
      >
        {points.length === 0 ? (
          <Empty title={t('experiments.noDays')}>{t('experiments.noDaysWhy')}</Empty>
        ) : (
          <>
            <Funnel
              points={points}
              days={experiment.days}
              harmFils={page.harm_line_fils}
              promised={promised}
              single={single}
              label={t('experiments.funnelLabel', {
                day: points.length,
                value: money.gain(effect?.value ?? 0),
                low: money.gain(effect?.low ?? 0),
                high: money.gain(effect?.high ?? 0),
              })}
            />
            <div className="mt-5 grid gap-x-10 gap-y-4 border-t pt-5 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
              <Field label={t('experiments.single')} className="grid-cols-[1fr_auto] items-center">
                <Switch checked={single} onCheckedChange={setSingle} />
              </Field>
              <p className="max-w-prose text-soft">
                {t('experiments.whyWide', { days: experiment.days })}{' '}
                {single && (
                  <span className="font-medium text-ink">
                    {alarms > 0 ? t('experiments.alarms', { count: alarms }) : t('experiments.noAlarms')}
                  </span>
                )}
              </p>
            </div>
          </>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t('experiments.numbers')}>
          <Facts className="md:grid-cols-2">
            <Fact
              label={t('experiments.perStoreWeek')}
              hint={
                effect && t('common.range', { low: money.gain(effect.low), high: money.gain(effect.high) })
              }
            >
              <bdi>{effect ? money.gain(effect.value) : '\u2013'}</bdi>
            </Fact>
            <Fact
              label={t('experiments.promised')}
              hint={t('common.range', { low: money.gain(promised.low), high: money.gain(promised.high) })}
            >
              <bdi>{money.gain(promised.value)}</bdi>
            </Fact>
            <Fact
              label={t('experiments.unitsSold')}
              hint={units && t('common.range', { low: change(units.low), high: change(units.high) })}
            >
              <bdi>{units ? change(units.value) : '\u2013'}</bdi>
            </Fact>
            <Fact label={t('experiments.noise')} hint={t('experiments.noiseWhy')}>
              <bdi>{share(page.noise_removed_percent)}</bdi>
            </Fact>
          </Facts>
          <p className="mt-5 border-t pt-4 text-sm text-soft">
            {t('experiments.harmWhy', { harm: money.sum(page.harm_line_fils) })}
          </p>
        </Panel>
        <Panel title={t('experiments.whichStores')} hint={t('experiments.pairsWhy')}>
          <Pairs pairs={page.pairs} store={shop.store} />
        </Panel>
      </div>

      <EndDialog
        id={id}
        open={ending}
        onOpenChange={setEnding}
        early={!isOver(experiment) && experiment.verdict === 'too_early'}
      />
    </Page>
  );
}

/** Ending has two ways out, and both are said in full: which price stands on the shelf tomorrow. */
function EndDialog({
  id,
  open,
  onOpenChange,
  early,
}: {
  id: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  early: boolean;
}) {
  const t = useT();
  const say = useProblemText();
  // A new price for all stores is a decision about a price.
  const mayPrice = useMay('decide_prices');
  const client = useQueryClient();
  const stop = useMutation({
    ...stopExperiment(client),
    onSuccess: (_, { adopt_b }) => {
      toast.done(t(adopt_b ? 'experiments.endedB' : 'experiments.endedA'));
      onOpenChange(false);
    },
    onError: (error) => {
      toast.failed(say(error));
    },
  });
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('experiments.endTitle')}
      description={t(early ? 'experiments.endEarly' : 'experiments.endClear')}
      footer={
        <>
          <Button
            busy={stop.isPending}
            onClick={() => {
              stop.mutate({ experiment: id, adopt_b: false });
            }}
          >
            {t('experiments.backToA')}
          </Button>
          {mayPrice && (
            <Button
              look="tag"
              busy={stop.isPending}
              onClick={() => {
                stop.mutate({ experiment: id, adopt_b: true });
              }}
            >
              {t('experiments.takeB')}
            </Button>
          )}
        </>
      }
    >
      {!mayPrice && <p className="text-sm text-soft">{t('experiments.onlyManagerB')}</p>}
    </Dialog>
  );
}
