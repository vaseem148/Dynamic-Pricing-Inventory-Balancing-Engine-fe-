import { curveMonotoneX } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { AreaClosed, LinePath } from '@visx/shape';
import { useId } from 'react';
import { useNumberFormat, useT } from '~/i18n';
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
  RangeArea,
  useCrosshair,
} from '../charts';

type Option = Api['PriceOption'];

/** The parts of the ladder that a rule has closed, each from the middle to its neighbours. */
export function closedParts(options: readonly Option[]): { from: number; to: number }[] {
  const parts: { from: number; to: number }[] = [];
  options.forEach((option, place) => {
    if (option.allowed) return;
    const price = option.price_fils;
    const from = (price + (options[place - 1]?.price_fils ?? price)) / 2;
    const to = (price + (options[place + 1]?.price_fils ?? price)) / 2;
    const last = parts.at(-1);
    if (last?.to === from) last.to = to;
    else parts.push({ from, to });
  });
  return parts;
}

type Props = {
  options: readonly Option[];
  nowFils: number;
  newFils: number;
  /** The price that somebody looks at, as its place on the ladder. */
  at: number;
  onPick: (at: number) => void;
  label: string;
};

/** What each price of the ladder would bring in a week, more or less than today's: today is the zero line. A click takes
 *  the price under the pointer. */
export function GainCurve({ options, nowFils, newFils, at, onPick, label }: Props) {
  const t = useT();
  const money = useMoney();
  const signed = useNumberFormat({
    notation: 'compact',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  });
  const units = useNumberFormat({ maximumFractionDigits: 0 });
  const crosshair = useCrosshair(options.length);
  const pointed = crosshair.at === null ? undefined : options[crosshair.at];
  const picked = options[at];
  const prices = options.map((option) => option.price_fils);
  const gainOf = (fils: number) => options.find((option) => option.price_fils === fils)?.gain.value;
  const x = (width: number) =>
    scaleLinear({ domain: [Math.min(...prices), Math.max(...prices)], range: [0, width] });
  // Far away from the best price the losses are so large that the top would look flat. The picture ends below the best
  // part, unless somebody looks at a price further down.
  const top = Math.max(0, ...options.map((option) => option.gain.high));
  const least = Math.min(0, ...options.map((option) => option.gain.low));
  const bottom = Math.max(least, Math.min(-1.2 * top, picked?.gain.low ?? 0));
  const clip = useId();
  const y = (height: number) =>
    scaleLinear({
      domain: [bottom, top],
      range: [height, 0],
      nice: 4,
    });
  return (
    <ChartFrame
      label={label}
      height={(width) => (width < 420 ? 230 : 260)}
      margin={{ left: 44, right: 14, top: 30 }}
      legend={
        <Legend
          items={[
            { name: t('prices.curve.ours'), color: 'var(--ink)', mark: 'ours' },
            { name: t('prices.curve.range'), color: 'var(--ink)', mark: 'area' },
            ...(options.some((option) => !option.allowed)
              ? [{ name: t('prices.curve.forbidden'), color: 'var(--loss)', mark: 'area' as const }]
              : []),
          ]}
        />
      }
      table={{
        columns: [t('prices.ladder.price'), t('prices.ladder.against'), t('prices.ladder.units')],
        rows: options.map((option) => [
          money.price(option.price_fils),
          money.gain(option.gain.value),
          units.format(option.units),
        ]),
      }}
      over={(plot) =>
        pointed && (
          <ChartTip
            plot={plot}
            x={x(plot.inner.width)(pointed.price_fils)}
            title={money.price(pointed.price_fils)}
            rows={[
              {
                name: t('prices.ladder.against'),
                value: money.gain(pointed.gain.value),
                color: 'var(--ink)',
                mark: 'ours',
              },
              {
                name: t('prices.curve.range'),
                value: t('common.range', {
                  low: signed.format(pointed.gain.low / 100),
                  high: signed.format(pointed.gain.high / 100),
                }),
                color: 'var(--ink)',
                mark: 'area',
              },
              { name: t('prices.ladder.units'), value: units.format(pointed.units) },
              ...(pointed.stopped_by
                ? [{ name: t('prices.curve.forbidden'), value: t(`terms.rule.${pointed.stopped_by}`) }]
                : []),
            ]}
          />
        )
      }
    >
      {(plot) => {
        const px = x(plot.inner.width);
        const py = y(plot.inner.height);
        const today = gainOf(nowFils);
        const proposed = gainOf(newFils);
        const text = t('prices.curve.today', { price: money.bare(nowFils) });
        // A flag at the edge would stick out of the picture.
        const inside = (place: number, words: string) => {
          const half = words.length * 3.35 + 7;
          return Math.min(plot.inner.width - half + 10, Math.max(half - 10, place));
        };
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <clipPath id={clip}>
              <rect
                x={-4}
                y={-plot.margin.top}
                width={plot.inner.width + 8}
                height={plot.inner.height + plot.margin.top}
              />
            </clipPath>
            {closedParts(options).map((part) => (
              <rect
                key={part.from}
                x={px(part.from)}
                width={Math.max(0, px(part.to) - px(part.from))}
                height={plot.inner.height}
                fill="var(--loss)"
                fillOpacity={0.09}
              />
            ))}
            <LeftAxis
              scale={py}
              width={plot.inner.width}
              numTicks={4}
              tickFormat={(value) => signed.format(Number(value) / 100).replace('-', '\u2212')}
            />
            <BottomAxis
              scale={px}
              top={plot.inner.height}
              numTicks={plot.narrow ? 4 : 6}
              tickFormat={(value) => money.bare(Number(value))}
            />
            <g clipPath={`url(#${clip})`}>
              <AreaClosed
                data={[...options]}
                x={(option) => px(option.price_fils)}
                y0={(option) => py(option.gain.low)}
                y1={(option) => py(option.gain.high)}
                yScale={py}
                curve={curveMonotoneX}
              >
                {({ path }) => <RangeArea d={path([...options]) ?? ''} />}
              </AreaClosed>
              <line
                x2={plot.inner.width}
                y1={py(0)}
                y2={py(0)}
                stroke="var(--field)"
                shapeRendering="crispEdges"
              />
              <LimitLine x1={px(nowFils)} x2={px(nowFils)} y1={0} y2={plot.inner.height} />
              <LinePath
                data={[...options]}
                x={(option) => px(option.price_fils)}
                y={(option) => py(option.gain.value)}
                curve={curveMonotoneX}
              >
                {({ path }) => <OursLine d={path([...options]) ?? ''} />}
              </LinePath>
            </g>
            {today !== undefined && <Dot x={px(nowFils)} y={py(today)} />}
            {proposed !== undefined && <Dot x={px(newFils)} y={py(proposed)} ours />}
            {picked && picked.price_fils !== newFils && picked.price_fils !== nowFils && (
              <Dot x={px(picked.price_fils)} y={py(picked.gain.value)} r={6} />
            )}
            <Flag x={inside(px(nowFils), text)} y={plot.inner.height - 14} text={text} />
            {picked && (
              <Flag
                x={inside(px(picked.price_fils), money.bare(picked.price_fils))}
                y={Math.max(-12, py(picked.gain.value) - 24)}
                text={money.bare(picked.price_fils)}
                tone={picked.price_fils === newFils ? 'ours' : 'plain'}
              />
            )}
            <g
              onClick={() => {
                if (crosshair.at !== null) onPick(crosshair.at);
              }}
              className="cursor-pointer"
            >
              <Catcher
                plot={plot}
                places={prices.map((price) => px(price))}
                crosshair={crosshair}
                label={t('prices.curve.point')}
              />
            </g>
          </g>
        );
      }}
    </ChartFrame>
  );
}
