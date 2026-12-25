import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { scaleLinear } from '@visx/scale';
import { Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { markdownQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useDates } from '~/lib/dates';
import { useMoney, useShare } from '~/lib/money';
import { useShop } from '~/lib/shop';
import { BottomAxis, Catcher, ChartFrame, ChartTip, Dot, Flag, OursLine, useCrosshair } from '../charts';
import { Button } from '../ui/button';
import { Sheet } from '../ui/dialog';
import { Money } from '../ui/number';
import { Failed, Skeleton } from '../ui/state';
import { usePacks } from './packs';
import { Staircase } from './staircase';
import { StateChip } from './state-chip';

type Page = Api['MarkdownPage'];

type Props = {
  plan: number | undefined;
  onClose: () => void;
  mayDecide: boolean;
  busy: boolean;
  onDecide: (id: number, decision: 'approve' | 'reject') => void;
};

/** One plan beside the list: its stairs, the usual way next to it, and what would come of another percentage. */
export function MarkdownSheet({ plan, onClose, mayDecide, busy, onDecide }: Props) {
  const t = useT();
  const shop = useShop();
  const dates = useDates();
  const page = useQuery({ ...markdownQuery(plan ?? 0), enabled: plan !== undefined });
  const row = page.data?.markdown;
  return (
    <Sheet
      open={plan !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width="lg"
      title={row ? shop.product(row.product_id) : t('fresh.plan')}
      description={
        row &&
        t('fresh.sheet.where', {
          store: shop.store(row.store_id),
          packs: t('fresh.packs', { count: row.units }),
          day: dates.day(row.last_day),
        })
      }
      footer={
        row &&
        (row.state === 'open' && mayDecide ? (
          <>
            <Button
              busy={busy}
              onClick={() => {
                onDecide(row.id, 'reject');
              }}
            >
              {t('fresh.reject')}
            </Button>
            <Button
              look="tag"
              busy={busy}
              onClick={() => {
                onDecide(row.id, 'approve');
              }}
            >
              {t('fresh.approve')}
            </Button>
          </>
        ) : (
          <span className="flex w-full items-center gap-3 text-sm text-soft">
            <StateChip state={row.state} />
            {row.decided_by && t('fresh.decidedBy', { name: row.decided_by })}
          </span>
        ))
      }
    >
      {page.isError ? (
        <Failed error={page.error} onRetry={() => void page.refetch()} />
      ) : page.data ? (
        <Plan page={page.data} />
      ) : (
        <div className="grid gap-5">
          <Skeleton className="h-16" />
          <Skeleton className="h-72" />
          <Skeleton className="h-40" />
        </div>
      )}
    </Sheet>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-t pt-5">
      <div className="grid gap-0.5">
        <h3 className="text-base">{title}</h3>
        {hint && <p className="text-sm text-soft">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Plan({ page }: { page: Page }) {
  const t = useT();
  const money = useMoney();
  const { markdown: row } = page;
  const usual = row.gain_over_usual_fils;
  const planned = Math.max(...row.steps.map((step) => step.percent_off));
  return (
    <div className="grid gap-6">
      <p className="text-lg leading-snug">
        {t('fresh.sheet.brings', { money: money.price(row.money_fils) })}{' '}
        <span className="text-soft">
          {t(usual >= 0 ? 'fresh.sheet.more' : 'fresh.sheet.less', {
            usual: money.price(Math.abs(usual)),
            nothing: money.price(Math.abs(row.gain_over_nothing_fils)),
          })}
        </span>
      </p>
      <Staircase units={row.units} fullFils={row.price_fils} steps={row.steps} />
      {row.at_most_percent > planned && (
        <p className="rounded-md bg-sunken p-4 text-sm">
          {t('fresh.sheet.atMost', { percent: row.at_most_percent })}
        </p>
      )}
      <Section title={t('fresh.ways.title')} hint={t('fresh.ways.hint')}>
        <Ways ways={page.ways} />
      </Section>
      {page.today.length > 1 && (
        <Section title={t('fresh.today.title')} hint={t('fresh.today.hint')}>
          <PercentCurve today={page.today} />
        </Section>
      )}
      <Section title={t('fresh.end.title')} hint={t('fresh.end.hint')}>
        <Chances chances={page.left_at_the_end} />
      </Section>
      {page.moving_instead_fils !== null && page.moving_instead_fils > 0 && (
        <p className="flex items-start gap-3 rounded-md bg-rival-soft p-4 text-sm">
          <Truck aria-hidden className="mt-0.5 size-4 shrink-0 text-rival" />
          <span>
            {t('fresh.moving', { money: money.price(page.moving_instead_fils) })}{' '}
            <Link to="/stock" className="font-semibold underline underline-offset-4">
              {t('fresh.movingLink')}
            </Link>
          </span>
        </p>
      )}
    </div>
  );
}

/** The plan, the usual rule and doing nothing, side by side in money and packs. */
function Ways({ ways }: { ways: Page['ways'] }) {
  const t = useT();
  const packs = usePacks();
  const most = Math.max(...ways.map((way) => Math.abs(way.money_fils)), 1);
  return (
    <ul className="grid gap-3">
      {ways.map((way) => (
        <li key={way.code} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1.5">
          <span className={cn(way.code === 'plan' && 'font-semibold')}>{t(`fresh.way.${way.code}`)}</span>
          <Money fils={way.money_fils} as="price" className="font-semibold" />
          <span aria-hidden className="col-span-2 block h-3 rounded-sm bg-sunken">
            <span
              className={cn(
                'block h-full rounded-sm',
                way.money_fils < 0
                  ? 'bg-loss'
                  : way.code === 'plan'
                    ? 'bg-tag ring-1 ring-ink ring-inset'
                    : 'bg-field/60',
              )}
              style={{ width: `${String((Math.abs(way.money_fils) / most) * 100)}%` }}
            />
          </span>
          <span className="col-span-2 text-sm text-soft">
            {t('fresh.way.packs', { sold: packs.format(way.sold), thrown: packs.format(way.thrown_away) })}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** What each percentage today would bring if the best is done on the days after. */
function PercentCurve({ today }: { today: Page['today'] }) {
  const t = useT();
  const money = useMoney();
  const share = useShare();
  const packs = usePacks();
  const crosshair = useCrosshair(today.length);
  const best = today.reduce((one, other) => (other.money_fils > one.money_fils ? other : one));
  const values = today.map((one) => one.money_fils);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const air = (high - low || 100) * 0.12;
  const from = today[0]?.percent_off ?? 0;
  const to = today.at(-1)?.percent_off ?? 60;
  return (
    <ChartFrame
      label={t('fresh.today.label', { percent: best.percent_off, money: money.price(best.money_fils) })}
      height={190}
      margin={{ top: 34, right: 24, bottom: 30, left: 24 }}
      table={{
        columns: [
          t('fresh.today.off'),
          t('fresh.stairs.price'),
          t('fresh.today.sold'),
          t('fresh.today.money'),
        ],
        rows: today.map((one) => [
          share(one.percent_off),
          money.price(one.price_fils),
          packs.format(one.sold_today),
          money.price(one.money_fils),
        ]),
      }}
      over={(plot) => {
        const one = crosshair.at === null ? undefined : today[crosshair.at];
        if (!one) return null;
        return (
          <ChartTip
            plot={plot}
            x={((one.percent_off - from) / (to - from || 1)) * plot.inner.width}
            title={t('fresh.off', { percent: one.percent_off })}
            rows={[
              { name: t('fresh.stairs.price'), value: money.price(one.price_fils) },
              { name: t('fresh.today.sold'), value: packs.format(one.sold_today) },
              { name: t('fresh.today.money'), value: money.price(one.money_fils) },
            ]}
          />
        );
      }}
    >
      {(plot) => {
        const x = scaleLinear({ domain: [from, to], range: [0, plot.inner.width] });
        const y = scaleLinear({ domain: [low - air, high + air], range: [plot.inner.height, 0] });
        const line = today
          .map(
            (one, at) => `${at === 0 ? 'M' : 'L'}${String(x(one.percent_off))} ${String(y(one.money_fils))}`,
          )
          .join('');
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <OursLine d={line} />
            {today.map((one, at) => (
              <Dot key={at} x={x(one.percent_off)} y={y(one.money_fils)} r={4} />
            ))}
            <Dot ours x={x(best.percent_off)} y={y(best.money_fils)} />
            <Flag
              x={Math.min(Math.max(x(best.percent_off), 30), plot.inner.width - 30)}
              y={y(best.money_fils) - 24}
              text={money.price(best.money_fils)}
              tone="ours"
            />
            <BottomAxis
              top={plot.inner.height}
              scale={x}
              tickValues={today.map((one) => one.percent_off)}
              tickFormat={(value) => share(Number(value))}
            />
            <Catcher
              plot={plot}
              places={today.map((one) => x(one.percent_off))}
              crosshair={crosshair}
              label={t('fresh.today.keys')}
            />
          </g>
        );
      }}
    </ChartFrame>
  );
}

/** How many packs may still lie there after the last day. More than five are one line. */
function Chances({ chances }: { chances: Page['left_at_the_end'] }) {
  const t = useT();
  const share = useShare();
  const few = chances.filter((chance) => chance.left < 5);
  const rest = chances.filter((chance) => chance.left >= 5).reduce((sum, chance) => sum + chance.percent, 0);
  const lines = [
    ...few.map((chance) => ({
      name: chance.left === 0 ? t('fresh.end.none') : t('fresh.packs', { count: chance.left }),
      percent: chance.percent,
    })),
    ...(rest >= 0.5 ? [{ name: t('fresh.end.more'), percent: rest }] : []),
  ];
  const most = Math.max(...lines.map((line) => line.percent), 1);
  return (
    <ul className="grid gap-1.5">
      {lines.map((line, at) => (
        <li key={line.name} className="grid grid-cols-[8.5rem_minmax(0,1fr)_3rem] items-center gap-3 text-sm">
          <span>{line.name}</span>
          <span aria-hidden className="block h-3">
            <span
              className={cn('block h-full rounded-e-sm', at === 0 ? 'bg-ink' : 'bg-loss/70')}
              style={{ width: `${String((line.percent / most) * 100)}%` }}
            />
          </span>
          <span className="text-end num font-semibold">{share(line.percent)}</span>
        </li>
      ))}
    </ul>
  );
}
