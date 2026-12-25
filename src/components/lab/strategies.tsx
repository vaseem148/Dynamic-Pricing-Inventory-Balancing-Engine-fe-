import { scaleLinear } from '@visx/scale';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { cn } from '~/lib/cn';
import { useDates } from '~/lib/dates';
import { useChange, useShare } from '~/lib/money';
import {
  BottomAxis,
  Catcher,
  ChartFrame,
  ChartTip,
  Dot,
  LeftAxis,
  Legend,
  OursLine,
  QuietLine,
  useCrosshair,
} from '../charts';
import { domainOf } from '../charts/geometry';

export type Strategy = Api['StrategyResult'];
export type Code = Strategy['code'];

/** The order of the rules on every picture, and the colour that belongs to each. A colour follows its rule, whatever
 *  was chosen for a run. */
export const ORDER: readonly Code[] = ['thaman', 'cost_plus', 'follow_cheapest', 'never_change'];
const COLOURS: Record<Code, string> = {
  thaman: 'var(--ours-core)',
  cost_plus: 'var(--ink)',
  follow_cheapest: 'var(--series-1)',
  never_change: 'var(--series-3)',
};

export const inOrder = (strategies: readonly Strategy[]) =>
  ORDER.flatMap((code) => strategies.filter((strategy) => strategy.code === code));

export type Measure =
  | 'profit_percent'
  | 'sales_percent'
  | 'visits_percent'
  | 'price_level_percent'
  | 'wasted_percent'
  | 'empty_shelf_percent';

/** The first four are differences to cost plus or to the start; the last two are shares of their own. */
export const isShare = (measure: Measure) =>
  measure === 'wasted_percent' || measure === 'empty_shelf_percent';

/** One measure for each rule: the mean of the markets as a dot, its range as a bar, zero as a line through all rows. */
export function Ranges({
  strategies,
  measure,
  large = false,
}: {
  strategies: readonly Strategy[];
  measure: Measure;
  large?: boolean;
}) {
  const t = useT();
  const change = useChange(1);
  const share = useShare(1);
  const format = isShare(measure) ? share : change;
  const rows = inOrder(strategies);
  const [min, max] = domainOf(
    rows.flatMap((row) => [row[measure].low, row[measure].high]),
    [0],
    0.05,
  );
  const place = (value: number) => `${String(((value - min) / (max - min || 1)) * 100)}%`;
  return (
    <ul className={cn('grid', large ? 'gap-1' : 'gap-0')}>
      {rows.map((row) => {
        const { value, low, high } = row[measure];
        const ours = row.code === 'thaman';
        return (
          <li
            key={row.code}
            className={cn(
              'grid items-center gap-x-3',
              large
                ? 'grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[10.5rem_minmax(0,1fr)_4.5rem]'
                : 'grid-cols-[8.75rem_minmax(0,1fr)_3.25rem] text-sm',
            )}
          >
            <span className={cn('truncate', ours ? 'font-semibold' : 'text-soft')}>
              {t(`lab.rule.${row.code}`)}
            </span>
            <span
              role="img"
              aria-label={t('lab.rangeLabel', {
                rule: t(`lab.rule.${row.code}`),
                value: format(value),
                low: format(low),
                high: format(high),
              })}
              dir="ltr"
              className={cn(
                'relative block',
                large ? 'h-12 max-sm:order-3 max-sm:col-span-2 max-sm:h-9' : 'h-7',
              )}
            >
              <span className="absolute inset-y-0 w-px bg-field" style={{ left: place(0) }} />
              <span className="absolute inset-x-0 top-1/2 h-px bg-rule" />
              <span
                className={cn(
                  'absolute top-1/2 -translate-y-1/2 rounded-full',
                  large ? 'h-3.5' : 'h-2',
                  ours ? 'bg-tag ring-1 ring-ink' : 'bg-field/45',
                )}
                style={{ left: place(low), width: `calc(${place(high)} - ${place(low)})` }}
              />
              <span
                className={cn(
                  'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-card',
                  large ? 'size-4' : 'size-2.5',
                )}
                style={{ left: place(value) }}
              />
            </span>
            <span className={cn('text-end num font-semibold', large && 'text-lg')}>
              <bdi>{format(value)}</bdi>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Profit week by week against cost plus, which is the straight line at zero. */
export function Weeks({ strategies }: { strategies: readonly Strategy[] }) {
  const t = useT();
  const dates = useDates();
  const change = useChange(1);
  const rows = inOrder(strategies);
  const starts = rows[0]?.weeks.map((week) => week.starts) ?? [];
  const crosshair = useCrosshair(starts.length);
  const others = rows.filter((row) => row.code !== 'cost_plus');
  const best = rows.find((row) => row.code === 'thaman') ?? rows[0];

  return (
    <ChartFrame
      label={t('lab.weeks.label', {
        rule: best ? t(`lab.rule.${best.code}`) : '',
        value: change(best?.profit_percent.value ?? 0),
      })}
      height={(width) => (width < 480 ? 280 : 320)}
      margin={{ top: 14, right: 12, bottom: 30, left: 52 }}
      table={{
        columns: [t('lab.weeks.week'), ...rows.map((row) => t(`lab.rule.${row.code}`))],
        rows: starts.map((start, week) => [
          dates.short(start),
          ...rows.map((row) => change(row.weeks[week]?.profit_percent ?? 0)),
        ]),
      }}
      legend={
        <Legend
          items={rows.map((row) => ({
            name: t(`lab.rule.${row.code}`),
            color: COLOURS[row.code],
            mark: row.code === 'thaman' ? 'ours' : 'line',
          }))}
        />
      }
      over={(plot) => {
        const start = crosshair.at === null ? undefined : starts[crosshair.at];
        if (start === undefined || crosshair.at === null) return null;
        const week = crosshair.at;
        return (
          <ChartTip
            plot={plot}
            x={(week / Math.max(starts.length - 1, 1)) * plot.inner.width}
            title={t('lab.weeks.of', { date: dates.short(start) })}
            rows={rows.map((row) => ({
              name: t(`lab.rule.${row.code}`),
              value: change(row.weeks[week]?.profit_percent ?? 0),
              color: COLOURS[row.code],
              mark: row.code === 'thaman' ? 'ours' : 'line',
            }))}
          />
        );
      }}
    >
      {(plot) => {
        const { width, height } = plot.inner;
        const x = scaleLinear({ domain: [0, Math.max(starts.length - 1, 1)], range: [0, width] });
        const y = scaleLinear({
          domain: domainOf(rows.flatMap((row) => row.weeks.map((week) => week.profit_percent))),
          range: [height, 0],
          nice: true,
        });
        const line = (row: Strategy) =>
          row.weeks
            .map(
              (week, at) => `${at === 0 ? 'M' : 'L'}${x(at).toFixed(1)} ${y(week.profit_percent).toFixed(1)}`,
            )
            .join('');
        const every = Math.max(1, Math.ceil(starts.length / (plot.narrow ? 4 : 8)));
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <LeftAxis scale={y} width={width} numTicks={5} tickFormat={(value) => change(Number(value))} />
            <line x2={width} y1={y(0)} y2={y(0)} stroke="var(--ink)" strokeWidth={2} />
            {others.map((row) =>
              row.code === 'thaman' ? null : (
                <QuietLine key={row.code} d={line(row)} color={COLOURS[row.code]} />
              ),
            )}
            {others.map((row) => (row.code === 'thaman' ? <OursLine key={row.code} d={line(row)} /> : null))}
            {crosshair.at !== null &&
              others.map((row) => (
                <Dot
                  key={row.code}
                  x={x(crosshair.at ?? 0)}
                  y={y(row.weeks[crosshair.at ?? 0]?.profit_percent ?? 0)}
                  color={COLOURS[row.code]}
                  ours={row.code === 'thaman'}
                />
              ))}
            <BottomAxis
              top={height}
              scale={x}
              tickValues={starts.map((_, at) => at).filter((at) => at % every === 0)}
              tickFormat={(value) => dates.short(starts[Number(value)] ?? starts[0] ?? '2027-01-18')}
            />
            <Catcher
              plot={plot}
              places={starts.map((_, at) => x(at))}
              crosshair={crosshair}
              label={t('lab.weeks.keys')}
            />
          </g>
        );
      }}
    </ChartFrame>
  );
}
