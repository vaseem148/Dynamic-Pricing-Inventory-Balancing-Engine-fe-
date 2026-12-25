import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Play } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useT } from '~/i18n';
import { startLabRun } from '~/lib/api/actions';
import type { Api } from '~/lib/api/client';
import { labQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useChange, useShare } from '~/lib/money';
import { useMay } from '~/lib/session';
import { Button } from '../ui/button';
import { Checkbox, Slider } from '../ui/choice';
import { Chip } from '../ui/chip';
import { Page, PageHead, Panel } from '../ui/page';
import { useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import { type Code, inOrder, type Measure, ORDER, Ranges, Weeks } from './strategies';

type Run = Api['LabRun'];
type Wish = Required<Api['StartLabRun']>;

const OTHERS: readonly Measure[] = [
  'sales_percent',
  'visits_percent',
  'wasted_percent',
  'empty_shelf_percent',
  'price_level_percent',
];
const busy = (run: Run) => run.state === 'waiting' || run.state === 'running';

export function LabPage() {
  const t = useT();
  const mayRun = useMay('run_lab');
  const { data } = useSuspenseQuery(labQuery);
  // The stream brings the progress. If it is cut off, a slow question every few seconds does.
  useQuery({ ...labQuery, refetchInterval: data.runs.some(busy) ? 4_000 : false });
  const [chosen, setChosen] = useState<number | null>(null);
  const run = data.runs.find((one) => one.id === chosen && one.result !== null);
  const result = run?.result ?? data.prepared;

  return (
    <Page>
      <PageHead title={t('lab.title')}>{t('lab.intro')}</PageHead>
      <Result result={result} name={run ? t('lab.ownRun', { number: run.id }) : t('lab.prepared')}>
        {run && (
          <Button
            size="sm"
            onClick={() => {
              setChosen(null);
            }}
          >
            {t('lab.backToPrepared')}
          </Button>
        )}
      </Result>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={t('lab.rules.title')} hint={t('lab.rules.hint')}>
          <dl className="grid gap-4">
            {ORDER.map((code) => (
              <div key={code} className="grid gap-0.5 border-t pt-3 first:border-0 first:pt-0">
                <dt className="font-semibold">{t(`lab.rule.${code}`)}</dt>
                <dd className="text-soft">{t(`lab.what.${code}`)}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title={t('lab.own.title')} hint={t('lab.own.hint')}>
          {mayRun ? <RunForm /> : <p className="text-soft">{t('lab.own.notYou')}</p>}
          {data.runs.length > 0 && (
            <ul aria-label={t('lab.own.runs')} className="mt-6 grid">
              {[...data.runs]
                .sort((a, b) => b.id - a.id)
                .map((one) => (
                  <RunLine
                    key={one.id}
                    run={one}
                    shown={one.id === run?.id}
                    onShow={() => {
                      setChosen(one.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
            </ul>
          )}
        </Panel>
      </div>
    </Page>
  );
}

function Result({
  result,
  name,
  children,
}: {
  result: Api['LabResult'];
  name: string;
  children?: ReactNode;
}) {
  const t = useT();
  const change = useChange(1);
  const strategies = inOrder(result.strategies);
  const ours = strategies.find((one) => one.code === 'thaman');
  return (
    <>
      <Panel
        title={
          ours
            ? t('lab.headline', { value: change(ours.profit_percent.value) })
            : t('lab.measure.profit_percent')
        }
        hint={t('lab.basis', {
          name,
          weeks: t('common.weeks', { count: result.weeks }),
          markets: t('lab.markets', { count: result.markets }),
        })}
        actions={children}
      >
        <Ranges strategies={strategies} measure="profit_percent" large />
        <p className="mt-4 max-w-prose text-sm text-soft">
          {t(result.markets > 1 ? 'lab.howToRead' : 'lab.oneMarket')}
        </p>
      </Panel>
      <Panel title={t('lab.weeks.title')} hint={t('lab.weeks.hint')}>
        <Weeks strategies={strategies} />
      </Panel>
      <Panel title={t('lab.price')} hint={t('lab.priceHint')}>
        <div className="grid gap-x-10 gap-y-7 md:grid-cols-2 xl:grid-cols-3">
          {OTHERS.map((measure) => (
            <section key={measure} className="grid content-start gap-1">
              <h3 className="text-[0.9375rem]">{t(`lab.measure.${measure}`)}</h3>
              <Ranges strategies={strategies} measure={measure} />
            </section>
          ))}
        </div>
      </Panel>
    </>
  );
}

const START: Wish = {
  strategies: [...ORDER],
  weeks: 12,
  markets: 3,
  least_margin_percent: 8,
  largest_step_percent: 10,
};

/** A run of one's own: which rules, how long, in how many markets, and with which limits. */
function RunForm() {
  const t = useT();
  const say = useProblemText();
  const share = useShare();
  const client = useQueryClient();
  const [wish, setWish] = useState(START);
  const start = useMutation({
    ...startLabRun(client),
    onSuccess: () => {
      toast.done(t('lab.own.started'));
    },
    onError: (error) => {
      toast.failed(say(error));
    },
  });
  const toggle = (code: Code, on: boolean) => {
    setWish((now) => ({
      ...now,
      strategies: ORDER.filter((one) => (one === code ? on : now.strategies.includes(one))),
    }));
  };
  const sliders = [
    { field: 'weeks', min: 4, max: 26, words: t('common.weeks', { count: wish.weeks }) },
    { field: 'markets', min: 1, max: 5, words: t('lab.markets', { count: wish.markets }) },
    { field: 'least_margin_percent', min: 0, max: 40, words: share(wish.least_margin_percent) },
    { field: 'largest_step_percent', min: 1, max: 30, words: share(wish.largest_step_percent) },
  ] as const;
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        start.mutate(wish);
      }}
    >
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-semibold">{t('lab.own.which')}</legend>
        {ORDER.map((code) => (
          <label key={code} className="flex min-h-7 items-center gap-3">
            <Checkbox
              checked={wish.strategies.includes(code)}
              onCheckedChange={(on) => {
                toggle(code, on === true);
              }}
            />
            {t(`lab.rule.${code}`)}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {sliders.map(({ field, min, max, words }) => (
          <div key={field}>
            <p className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{t(`lab.own.${field}`)}</span>
              <span className="num">{words}</span>
            </p>
            <Slider
              aria-label={t(`lab.own.${field}`)}
              aria-valuetext={words}
              min={min}
              max={max}
              step={1}
              value={[wish[field]]}
              onValueChange={([next]) => {
                if (next !== undefined) setWish((now) => ({ ...now, [field]: next }));
              }}
            />
          </div>
        ))}
      </div>
      <Button
        type="submit"
        look="tag"
        busy={start.isPending}
        disabled={wish.strategies.length === 0}
        className="justify-self-start"
      >
        <Play aria-hidden className="size-4" />
        {t('lab.own.start')}
      </Button>
    </form>
  );
}

function RunLine({ run, shown, onShow }: { run: Run; shown: boolean; onShow: () => void }) {
  const t = useT();
  const share = useShare();
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('lab.ownRun', { number: run.id })}</p>
        <p className="text-sm text-soft">
          {t('lab.runDetail', {
            weeks: t('common.weeks', { count: run.weeks }),
            markets: t('lab.markets', { count: run.markets }),
            margin: share(run.least_margin_percent),
            step: share(run.largest_step_percent),
          })}
        </p>
      </div>
      {run.state === 'done' && (
        <Button size="sm" onClick={onShow} aria-pressed={shown}>
          {t(shown ? 'lab.shown' : 'lab.show')}
        </Button>
      )}
      {run.state === 'failed' && <Chip tone="loss">{t('lab.state.failed')}</Chip>}
      {busy(run) && (
        <div
          role="progressbar"
          aria-label={t('lab.ownRun', { number: run.id })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={run.percent}
          aria-valuetext={t(`lab.state.${run.state === 'waiting' ? 'waiting' : 'running'}`, {
            percent: run.percent,
          })}
          className="flex w-full items-center gap-3 sm:w-56"
        >
          <span className="block h-2.5 flex-1 overflow-hidden rounded-full bg-sunken ring-1 ring-rule ring-inset">
            <span
              className={cn(
                'block h-full rounded-full bg-tag transition-[width] duration-700',
                run.state === 'waiting' && 'animate-pulse',
              )}
              style={{ width: `${String(Math.max(run.percent, 3))}%` }}
            />
          </span>
          <span className="num text-sm text-soft">
            {run.state === 'waiting' ? t('lab.waiting') : share(run.percent)}
          </span>
        </div>
      )}
    </li>
  );
}
