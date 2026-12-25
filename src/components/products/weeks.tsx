import { scaleLinear } from '@visx/scale';
import { useMemo } from 'react';
import { useLocale, useNumberFormat, useT } from '~/i18n';
import { intlTag } from '~/i18n/locale';
import type { Api } from '~/lib/api/client';
import { useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import {
  BottomAxis,
  Catcher,
  ChartFrame,
  ChartTip,
  Dot,
  LeftAxis,
  Legend,
  OursLine,
  type Plot,
  QuietLine,
  useCrosshair,
} from '../charts';

type Week = Api['ProductWeek'];
type Event = NonNullable<Week['event']>;

/** Weeks in a row with the same event, as one band behind the lines. */
export function bandsOf(weeks: readonly Week[]): { event: Event; from: number; to: number }[] {
  const bands: { event: Event; from: number; to: number }[] = [];
  weeks.forEach(({ event }, at) => {
    if (!event) return;
    const last = bands.at(-1);
    if (last?.event === event && last.to === at - 1) last.to = at;
    else bands.push({ event, from: at, to: at });
  });
  return bands;
}

/** Two pictures with the same time below each other: what was sold, and what it cost here and at the supplier. Two scales
 *  in one picture would let the reader see whatever he likes. */
export function Weeks({ weeks }: { weeks: readonly Week[] }) {
  const t = useT();
  const crosshair = useCrosshair(weeks.length);
  return (
    <div className="grid gap-5">
      <UnitsChart weeks={weeks} crosshair={crosshair} />
      <PriceChart weeks={weeks} crosshair={crosshair} />
      <p className="text-sm text-soft">{t('products.weeks.hint')}</p>
    </div>
  );
}

type ChartProps = { weeks: readonly Week[]; crosshair: ReturnType<typeof useCrosshair> };

const MARGIN = { left: 44, right: 14, top: 14 };
const xOf = (count: number, width: number) =>
  scaleLinear({ domain: [0, Math.max(1, count - 1)], range: [0, width] });
const path = (points: readonly [number, number][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}`;

function UnitsChart({ weeks, crosshair }: ChartProps) {
  const t = useT();
  const dates = useDates();
  const whole = useNumberFormat({ maximumFractionDigits: 0 });
  const pointed = crosshair.at === null ? undefined : weeks[crosshair.at];
  const most = Math.max(1, ...weeks.map((week) => week.units));
  const last = weeks.at(-1);
  return (
    <ChartFrame
      label={t('products.weeks.unitsSaid', { count: whole.format(last?.units ?? 0) })}
      height={(width) => (width < 480 ? 180 : 220)}
      margin={MARGIN}
      legend={<h3 className="text-[0.9375rem]">{t('products.weeks.units')}</h3>}
      table={{
        columns: [
          t('products.weeks.title'),
          t('products.weeks.soldName'),
          t('products.weeks.offer'),
          t('products.weeks.event'),
        ],
        rows: weeks.map((week) => [
          dates.long(week.starts),
          whole.format(week.units),
          week.offer ? t('products.weeks.offer') : '\u2013',
          week.event ? t(`terms.event.${week.event}`) : '\u2013',
        ]),
      }}
      over={(plot) =>
        pointed && (
          <ChartTip
            plot={plot}
            x={xOf(weeks.length, plot.inner.width)(crosshair.at ?? 0)}
            title={t('products.weeks.week', { day: dates.long(pointed.starts) })}
            rows={[
              {
                name: t('products.weeks.soldName'),
                value: whole.format(pointed.units),
                color: 'var(--ink)',
                mark: 'ours',
              },
              ...(pointed.event
                ? [{ name: t('products.weeks.event'), value: t(`terms.event.${pointed.event}`) }]
                : []),
            ]}
          />
        )
      }
    >
      {(plot) => {
        const x = xOf(weeks.length, plot.inner.width);
        const y = scaleLinear({ domain: [0, most], range: [plot.inner.height, 0], nice: 4 });
        return (
          <Ground weeks={weeks} plot={plot} crosshair={crosshair} names>
            <LeftAxis
              scale={y}
              width={plot.inner.width}
              numTicks={4}
              tickFormat={(value) => whole.format(Number(value))}
            />
            <OursLine d={path(weeks.map((week, at) => [x(at), y(week.units)]))} width={2.5} />
            {pointed && <Dot x={x(crosshair.at ?? 0)} y={y(pointed.units)} ours />}
          </Ground>
        );
      }}
    </ChartFrame>
  );
}

function PriceChart({ weeks, crosshair }: ChartProps) {
  const t = useT();
  const dates = useDates();
  const money = useMoney();
  const pointed = crosshair.at === null ? undefined : weeks[crosshair.at];
  const all = weeks.flatMap((week) => [week.price_fils, week.cost_fils]);
  const last = weeks.at(-1);
  return (
    <ChartFrame
      label={t('products.weeks.priceSaid', {
        price: money.price(last?.price_fils ?? 0),
        cost: money.price(last?.cost_fils ?? 0),
      })}
      height={(width) => (width < 480 ? 180 : 200)}
      margin={MARGIN}
      legend={
        <div className="grid gap-1">
          <h3 className="text-[0.9375rem]">{t('products.weeks.price')}</h3>
          <Legend
            items={[
              { name: t('products.weeks.priceName'), color: 'var(--ink)', mark: 'ours' },
              { name: t('products.weeks.costName'), color: 'var(--rival)', mark: 'line' },
              { name: t('products.weeks.offer'), color: 'var(--ink)', mark: 'dot' },
            ]}
          />
        </div>
      }
      table={{
        columns: [
          t('products.weeks.title'),
          t('products.weeks.priceName'),
          t('products.weeks.costName'),
          t('products.weeks.offer'),
        ],
        rows: weeks.map((week) => [
          dates.long(week.starts),
          money.price(week.price_fils),
          money.price(week.cost_fils),
          week.offer ? t('products.weeks.offer') : '\u2013',
        ]),
      }}
      over={(plot) =>
        pointed && (
          <ChartTip
            plot={plot}
            x={xOf(weeks.length, plot.inner.width)(crosshair.at ?? 0)}
            title={t('products.weeks.week', { day: dates.long(pointed.starts) })}
            rows={[
              {
                name: t('products.weeks.priceName'),
                value: money.price(pointed.price_fils),
                color: 'var(--ink)',
                mark: 'ours',
              },
              {
                name: t('products.weeks.costName'),
                value: money.price(pointed.cost_fils),
                color: 'var(--rival)',
              },
              ...(pointed.offer ? [{ name: t('products.weeks.offer'), value: '\u2713' }] : []),
            ]}
          />
        )
      }
    >
      {(plot) => {
        const x = xOf(weeks.length, plot.inner.width);
        const y = scaleLinear({
          domain: [Math.min(...all) * 0.92, Math.max(...all) * 1.04],
          range: [plot.inner.height, 0],
          nice: 4,
        });
        return (
          <Ground weeks={weeks} plot={plot} crosshair={crosshair}>
            <LeftAxis
              scale={y}
              width={plot.inner.width}
              numTicks={4}
              tickFormat={(value) => money.bare(Number(value))}
            />
            <QuietLine d={path(weeks.map((week, at) => [x(at), y(week.cost_fils)]))} color="var(--rival)" />
            <OursLine d={path(weeks.map((week, at) => [x(at), y(week.price_fils)]))} width={2.5} />
            {weeks.map(
              (week, at) => week.offer && <Dot key={week.starts} x={x(at)} y={y(week.price_fils)} r={3.5} />,
            )}
            {pointed && <Dot x={x(crosshair.at ?? 0)} y={y(pointed.price_fils)} ours />}
          </Ground>
        );
      }}
    </ChartFrame>
  );
}

type GroundProps = ChartProps & { plot: Plot; names?: boolean; children: React.ReactNode };

/** What both pictures share: the events behind, the months below, the sheet that follows the pointer on top. */
function Ground({ weeks, plot, crosshair, names = false, children }: GroundProps) {
  const t = useT();
  const locale = useLocale();
  const x = xOf(weeks.length, plot.inner.width);
  const step = plot.inner.width / Math.max(1, weeks.length - 1);
  const month = useMemo(
    () => new Intl.DateTimeFormat(intlTag(locale), { month: 'short', year: '2-digit', timeZone: 'UTC' }),
    [locale],
  );
  const ticks = useMemo(() => {
    const every = plot.narrow ? 6 : 3;
    return weeks
      .map((week, at) => ({ at, month: week.starts.slice(0, 7) }))
      .filter((one, place, all) => one.month !== all[place - 1]?.month)
      .filter((one) => Number(one.month.slice(5)) % every === 1)
      .map((one) => one.at);
  }, [weeks, plot.narrow]);
  return (
    <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
      {bandsOf(weeks).map((band) => {
        const from = Math.max(0, x(band.from) - step / 2);
        const wide = Math.min(plot.inner.width, x(band.to) + step / 2) - from;
        const name = t(`terms.event.${band.event}`);
        return (
          <g key={`${band.event}-${String(band.from)}`}>
            <rect x={from} width={wide} height={plot.inner.height} fill="var(--rival)" fillOpacity={0.12} />
            {names && wide > name.length * 6.4 && (
              <text x={from + 4} y={11} fontSize={11} fill="var(--soft)">
                {name}
              </text>
            )}
          </g>
        );
      })}
      {children}
      <BottomAxis
        scale={x}
        top={plot.inner.height}
        tickValues={ticks}
        tickFormat={(value) => {
          const week = weeks[Number(value)];
          return week ? month.format(new Date(`${week.starts}T00:00:00Z`)) : '';
        }}
      />
      <Catcher
        plot={plot}
        places={weeks.map((_, at) => x(at))}
        crosshair={crosshair}
        label={t('products.weeks.point')}
      />
    </g>
  );
}
