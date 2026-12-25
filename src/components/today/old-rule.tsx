import { scaleLinear } from '@visx/scale';
import { useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { addDays, useDates } from '~/lib/dates';
import { useMoney, useShare } from '~/lib/money';
import { BottomAxis, Catcher, ChartFrame, ChartTip, Dot, LeftAxis, OursLine, useCrosshair } from '../charts';
import { Panel } from '../ui/page';
import { Empty } from '../ui/state';
import { addedUp } from './figures';

type Props = { against: Api['AgainstOldRule']; className?: string };

/** The one number that says whether all of this is worth it: the same shoppers on the same days, with the prices of the
 *  desk and with the old rule. */
export function OldRule({ against, className }: Props) {
  const t = useT();
  const money = useMoney();
  const share = useShare(1);
  const dates = useDates();
  const first = against.days[0];
  if (!first) {
    return (
      <Panel className={className}>
        <Empty title={t('today.old.none')}>{t('today.old.noneWhy')}</Empty>
      </Panel>
    );
  }
  const more = against.gain_fils >= 0;
  return (
    <Panel className={className}>
      <h2 className="grid gap-1 font-normal">
        <span className="text-5xl figure sm:text-6xl xl:text-7xl">
          <bdi>{money.gain(against.gain_fils)}</bdi>
        </span>
        <span className="text-lg font-semibold sm:text-xl">
          {t(more ? 'today.old.more' : 'today.old.less', {
            percent: share(Math.abs(against.gain_percent)),
            day: dates.short(first.day),
          })}
        </span>
      </h2>
      <p className="mt-2 max-w-[74ch] text-sm text-soft">{t('today.old.how')}</p>
      <AddedUp days={against.days} />
    </Panel>
  );
}

function AddedUp({ days }: { days: Api['AgainstOldRule']['days'] }) {
  const t = useT();
  const money = useMoney();
  const dates = useDates();
  const short = useNumberFormat({ notation: 'compact', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
  const points = addedUp(days);
  const crosshair = useCrosshair(points.length);
  const pointed = crosshair.at === null ? undefined : points[crosshair.at];
  const last = points.at(-1);
  const sums = [0, ...points.map((point) => point.soFar)];
  // The line begins at nothing on the evening before the first day.
  const x = (width: number) => scaleLinear({ domain: [0, points.length], range: [0, width] });
  const y = (height: number) =>
    scaleLinear({ domain: [Math.min(...sums), Math.max(...sums)], range: [height, 0], nice: 4 });
  const dayAt = (place: number) => addDays(points[0]?.day ?? '', place - 1);
  return (
    <ChartFrame
      className="mt-4"
      label={t('today.old.chart', {
        value: money.gain(last?.soFar ?? 0),
        day: last ? dates.long(last.day) : '',
      })}
      height={(width) => (width < 480 ? 200 : 260)}
      margin={{ left: 52, right: 18, top: 14 }}
      table={{
        columns: [
          t('today.old.day'),
          t('today.old.ours'),
          t('today.old.rule'),
          t('today.old.thisDay'),
          t('today.old.soFar'),
        ],
        rows: points.map((point) => [
          dates.day(point.day),
          money.sum(point.ours_fils),
          money.sum(point.old_rule_fils),
          money.gain(point.more),
          money.gain(point.soFar),
        ]),
      }}
      over={(plot) =>
        pointed && (
          <ChartTip
            plot={plot}
            x={x(plot.inner.width)((crosshair.at ?? 0) + 1)}
            title={dates.day(pointed.day)}
            rows={[
              {
                name: t('today.old.soFar'),
                value: money.gain(pointed.soFar),
                color: 'var(--ink)',
                mark: 'ours',
              },
              { name: t('today.old.thisDay'), value: money.gain(pointed.more) },
              { name: t('today.old.ours'), value: money.sum(pointed.ours_fils) },
              { name: t('today.old.rule'), value: money.sum(pointed.old_rule_fils) },
            ]}
          />
        )
      }
    >
      {(plot) => {
        const px = x(plot.inner.width);
        const py = y(plot.inner.height);
        const step = Math.max(1, Math.ceil(points.length / (plot.narrow ? 3 : 7)));
        const ticks = points
          .map((_, place) => place + 1)
          .filter((place) => (points.length - place) % step === 0);
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <LeftAxis
              scale={py}
              width={plot.inner.width}
              numTicks={4}
              tickFormat={(value) => short.format(Number(value) / 100).replace('-', '\u2212')}
            />
            <BottomAxis
              scale={px}
              top={plot.inner.height}
              tickValues={ticks}
              tickFormat={(value) => dates.short(dayAt(Number(value)))}
            />
            <line
              x2={plot.inner.width}
              y1={py(0)}
              y2={py(0)}
              stroke="var(--field)"
              shapeRendering="crispEdges"
            />
            <OursLine
              d={`M${sums.map((sum, place) => `${String(px(place))},${String(py(sum))}`).join('L')}`}
            />
            {pointed ? (
              <Dot x={px((crosshair.at ?? 0) + 1)} y={py(pointed.soFar)} ours />
            ) : (
              last && <Dot x={px(points.length)} y={py(last.soFar)} ours />
            )}
            <Catcher
              plot={plot}
              places={points.map((_, place) => px(place + 1))}
              crosshair={crosshair}
              label={t('today.old.point')}
            />
          </g>
        );
      }}
    </ChartFrame>
  );
}
