import { scaleLinear } from '@visx/scale';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useMoney } from '~/lib/money';
import {
  BottomAxis,
  Catcher,
  ChartFrame,
  ChartTip,
  Dot,
  Flag,
  LeftAxis,
  Legend,
  LimitLine,
  OursLine,
  QuietLine,
  RangeArea,
  useCrosshair,
} from '../charts';
import { falseAlarms, funnelDomain } from '../charts/geometry';

type Point = Api['ExperimentPoint'];

type Props = {
  points: readonly Point[];
  /** Planned length: the picture shows how much is still to come. */
  days: number;
  harmFils: number;
  promised: Api['FilsEstimate'];
  /** Also the narrow range of somebody who looks only once. */
  single: boolean;
  /** The result in a sentence. */
  label: string;
};

/** An experiment day by day: the effect so far and the range around it, which narrows like a funnel. It is wide on
 *  purpose: it has to hold however often somebody looks. The narrow range of a single look can be laid over it, with
 *  the days on which it would have cried out too early. */
export function Funnel({ points, days, harmFils, promised, single, label }: Props) {
  const t = useT();
  const money = useMoney();
  const crosshair = useCrosshair(points.length);
  const alarms = single ? falseAlarms(points) : [];
  const last = points.at(-1);

  return (
    <ChartFrame
      label={label}
      height={(width) => (width < 480 ? 320 : 380)}
      margin={{ top: 18, right: 22, bottom: 34, left: 66 }}
      table={{
        columns: [t('experiments.day'), t('experiments.effect'), t('experiments.from'), t('experiments.to')],
        rows: points.map((point) => [
          String(point.day),
          money.gain(point.effect_fils),
          money.gain(point.low_fils),
          money.gain(point.high_fils),
        ]),
      }}
      legend={
        <Legend
          items={[
            { name: t('experiments.legend.effect'), color: 'var(--ours-core)', mark: 'ours' },
            { name: t('experiments.legend.range'), color: 'var(--ink)', mark: 'area' },
            ...(single
              ? [{ name: t('experiments.legend.single'), color: 'var(--series-1)', mark: 'dashed' as const }]
              : []),
          ]}
        />
      }
      over={(plot) => {
        const point = crosshair.at === null ? undefined : points[crosshair.at];
        if (!point) return null;
        return (
          <ChartTip
            plot={plot}
            x={((point.day - 1) / Math.max(days - 1, 1)) * plot.inner.width}
            y={6}
            title={t('experiments.dayNumber', { day: point.day })}
            rows={[
              { name: t('experiments.effect'), value: money.gain(point.effect_fils) },
              { name: t('experiments.from'), value: money.gain(point.low_fils) },
              { name: t('experiments.to'), value: money.gain(point.high_fils) },
              ...(single
                ? [
                    {
                      name: t('experiments.legend.single'),
                      value: `${money.gain(point.single_low_fils)} … ${money.gain(point.single_high_fils)}`,
                    },
                  ]
                : []),
            ]}
          />
        );
      }}
    >
      {(plot) => {
        const { width, height } = plot.inner;
        const x = scaleLinear({ domain: [1, Math.max(days, 2)], range: [0, width] });
        const y = scaleLinear({
          domain: funnelDomain(points, [harmFils, promised.low, promised.high]),
          range: [height, 0],
          nice: true,
        });
        const at = (point: Point, fils: number) => `${x(point.day).toFixed(1)} ${y(fils).toFixed(1)}`;
        const path = (value: (point: Point) => number, list: readonly Point[] = points) =>
          list.map((point, index) => `${index === 0 ? 'M' : 'L'}${at(point, value(point))}`).join('');
        const band = `${path((point) => point.low_fils)}${path((point) => point.high_fils, points.toReversed()).replace('M', 'L')}Z`;
        const zero = y(0);
        const harm = y(harmFils);
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <clipPath id="funnel-window">
              <rect y={-4} width={width + 12} height={height + 4} />
            </clipPath>
            <LeftAxis
              scale={y}
              width={width}
              numTicks={plot.narrow ? 4 : 6}
              tickFormat={(value) => money.short(Number(value))}
            />
            <line x2={width} y1={zero} y2={zero} stroke="var(--ink)" strokeWidth={1.5} />
            <text x={width} y={zero - 7} textAnchor="end" fontSize={12} fill="var(--ink)">
              {t('experiments.zero')}
            </text>
            <LimitLine x1={0} x2={width} y1={harm} y2={harm}>
              <text
                x={width}
                y={harm + 16}
                textAnchor="end"
                fontSize={12}
                fill="var(--loss)"
                fontWeight={600}
              >
                {t('experiments.harmLine')}
              </text>
            </LimitLine>
            <g clipPath="url(#funnel-window)">
              {points.length > 1 && <RangeArea d={band} />}
              {points.length > 1 && (
                <>
                  <path
                    d={path((point) => point.low_fils)}
                    fill="none"
                    stroke="var(--ink)"
                    strokeOpacity={0.45}
                  />
                  <path
                    d={path((point) => point.high_fils)}
                    fill="none"
                    stroke="var(--ink)"
                    strokeOpacity={0.45}
                  />
                </>
              )}
              {single && (
                <>
                  <QuietLine d={path((point) => point.single_low_fils)} color="var(--series-1)" dashed />
                  <QuietLine d={path((point) => point.single_high_fils)} color="var(--series-1)" dashed />
                </>
              )}
              {points.length > 1 && <OursLine d={path((point) => point.effect_fils)} />}
            </g>
            {/* What the model had promised, as a bracket at the end of the planned time. */}
            <g>
              <title>{t('experiments.promised')}</title>
              <line
                x1={width + 8}
                x2={width + 8}
                y1={y(promised.low)}
                y2={y(promised.high)}
                stroke="var(--rival)"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Dot x={width + 8} y={y(promised.value)} r={4} color="var(--rival)" />
            </g>
            {alarms.map((day) => (
              <g key={day} transform={`translate(${String(x(day))},${String(height - 8)})`} aria-hidden>
                <path d="M-4-4 4 4M4-4-4 4" stroke="var(--loss)" strokeWidth={2.5} strokeLinecap="round" />
              </g>
            ))}
            {last && (
              <g>
                {points.length === 1 && (
                  <line
                    x1={x(last.day)}
                    x2={x(last.day)}
                    y1={Math.max(0, y(last.high_fils))}
                    y2={Math.min(height, y(last.low_fils))}
                    stroke="var(--ink)"
                    strokeOpacity={0.3}
                    strokeWidth={8}
                    strokeLinecap="round"
                  />
                )}
                <Dot ours x={x(last.day)} y={y(last.effect_fils)} />
                <Flag
                  x={Math.min(Math.max(x(last.day), 34), width - 34)}
                  y={Math.max(12, y(last.effect_fils) - 24)}
                  text={money.gain(last.effect_fils)}
                  tone="ours"
                />
              </g>
            )}
            <BottomAxis
              top={height}
              scale={x}
              tickValues={[1, ...Array.from({ length: Math.floor(days / 7) }, (_, week) => (week + 1) * 7)]}
              tickFormat={(value) =>
                Number(value) === 1 ? t('experiments.dayNumber', { day: 1 }) : String(value)
              }
            />
            <Catcher
              plot={plot}
              places={points.map((point) => x(point.day))}
              crosshair={crosshair}
              label={t('experiments.keys')}
            />
          </g>
        );
      }}
    </ChartFrame>
  );
}
