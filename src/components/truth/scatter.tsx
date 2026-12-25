import { scaleLinear } from '@visx/scale';
import { useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import {
  BottomAxis,
  ChartFrame,
  ChartTip,
  Dot,
  LeftAxis,
  Legend,
  pointIn,
  type ChartTable,
  type Plot,
} from '../charts';
import { bars, dots, type Guess, holds, nearest, readable } from '../charts/geometry';

type Estimate = Api['Estimate'];
export type TruthDot = Guess & { key: string; name: string; place: string; quiet?: boolean };

type Props = {
  points: readonly TruthDot[];
  /** Whether each point stands where the truth is, or still where the model believes it is. */
  truth: boolean;
  format: (value: number) => string;
  xName: string;
  yName: string;
  label: string;
  table: ChartTable;
  /** The height at which the picture stops growing with its width. */
  tallest?: number;
  children?: ReactNode;
};

const MOVE_MS = 1_100;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 0 while the points stand on the line, 1 when each has gone to its truth. */
function useJourney(truth: boolean): number {
  const [share, setShare] = useState(truth ? 1 : 0);
  useEffect(() => {
    const to = truth ? 1 : 0;
    const began = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = calm() ? 1 : Math.min(1, (now - began) / MOVE_MS);
      const eased = 1 - (1 - t) ** 3;
      setShare((from) => (t >= 1 ? to : from + (to - from) * Math.max(eased, 0.02)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [truth]);
  return share;
}

/** What the model believes against what is true. Every point begins on the line, where the model is right by its own
 *  account; when the truth is looked up, each moves sideways by exactly its mistake. A range that still crosses the
 *  line holds the truth; the others are drawn in the colour of a loss. */
export function TruthScatter({
  points,
  truth,
  format,
  xName,
  yName,
  label,
  table,
  tallest = 620,
  children,
}: Props) {
  const t = useT();
  const share = useJourney(truth);
  const [at, setAt] = useState<number | null>(null);
  const inOrder = useMemo(() => [...points].sort((a, b) => a.truth - b.truth), [points]);
  const moved = useMemo(
    () =>
      inOrder.map((point) => ({
        ...point,
        stand: { guess: point.guess, truth: point.guess.value + (point.truth - point.guess.value) * share },
      })),
    [inOrder, share],
  );
  const ends = useMemo((): [number, number] => {
    const values = points.flatMap(({ guess, truth: real }) => [guess.low, guess.high, real]);
    if (values.length === 0) return [0, 1];
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const air = (high - low) * 0.03;
    return [low - air, high + air];
  }, [points]);
  const chosen = at === null ? undefined : moved[at];

  const scales = (plot: Plot) => ({
    x: scaleLinear({ domain: ends, range: [0, plot.inner.width], nice: true }),
    y: scaleLinear({ domain: ends, range: [plot.inner.height, 0], nice: true }),
  });

  return (
    <ChartFrame
      label={label}
      height={(width) => Math.round(Math.min(Math.max(width * 0.66, 320), tallest))}
      margin={{ top: 30, right: 18, bottom: 50, left: 46 }}
      table={table}
      legend={
        <Legend
          items={[
            { name: t('truth.legend.holds'), color: 'var(--ink)', mark: 'dot' },
            { name: t('truth.legend.misses'), color: 'var(--loss)', mark: 'dot' },
          ]}
        />
      }
      over={(plot) => {
        if (!chosen) return null;
        const { x, y } = scales(plot);
        const right = holds(chosen);
        return (
          <ChartTip
            plot={plot}
            x={x(chosen.stand.truth)}
            y={Math.min(Math.max(0, y(chosen.guess.value) - 40), plot.inner.height - 130)}
            title={
              <>
                {chosen.name}
                <span className="block font-normal text-soft">{chosen.place}</span>
              </>
            }
            rows={[
              { name: t('truth.tip.guess'), value: format(chosen.guess.value) },
              { name: t('truth.tip.range'), value: span(chosen.guess, format) },
              { name: t('truth.tip.truth'), value: format(chosen.truth) },
              {
                name: right ? t('truth.legend.holds') : t('truth.legend.misses'),
                value: '',
                color: right ? 'var(--ink)' : 'var(--loss)',
                mark: 'dot',
              },
            ]}
          />
        );
      }}
    >
      {(plot) => {
        const { width, height } = plot.inner;
        const { x, y } = scales(plot);
        const quiet = moved.filter((point) => point.quiet).map((point) => point.stand);
        const loud = moved.filter((point) => !point.quiet);
        const right = loud.filter((point) => !truth || holds(point)).map((point) => point.stand);
        const wrong = loud.filter((point) => truth && !holds(point)).map((point) => point.stand);
        const many = loud.length > 300;
        const follow = (event: PointerEvent<SVGRectElement>) => {
          const found = nearest(moved, pointIn(event, plot.margin), (point) => ({
            x: x(point.stand.truth),
            y: y(point.guess.value),
          }));
          setAt(found ? moved.indexOf(found) : null);
        };
        const walk = (event: KeyboardEvent) => {
          const step = { ArrowRight: 1, ArrowLeft: -1, PageUp: 25, PageDown: -25 }[event.key];
          if (step) setAt((now) => Math.min(moved.length - 1, Math.max(0, (now ?? -1) + step)));
          else if (event.key === 'Escape') setAt(null);
          else return;
          event.preventDefault();
        };
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <LeftAxis scale={y} width={width} tickFormat={(value) => format(Number(value))} />
            <BottomAxis
              top={height}
              scale={x}
              numTicks={plot.narrow ? 5 : 8}
              tickFormat={(value) => format(Number(value))}
            />
            <text x={width / 2} y={height + 44} textAnchor="middle" fontSize={12.5} fill="var(--soft)">
              {readable(xName)}
            </text>
            <text x={-40} y={-14} fontSize={12.5} fill="var(--soft)">
              {readable(yName)}
            </text>
            <path
              d={dots(quiet, x, y)}
              stroke="var(--field)"
              strokeOpacity={0.25}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d={bars(right, x, y)}
              stroke="var(--ink)"
              strokeOpacity={many ? 0.13 : 0.3}
              strokeWidth={many ? 1.5 : 2}
            />
            <path
              d={bars(wrong, x, y)}
              stroke="var(--loss)"
              strokeOpacity={0.6}
              strokeWidth={many ? 1.5 : 2}
            />
            <line
              x1={x(x.domain()[0] ?? 0)}
              y1={y(y.domain()[0] ?? 0)}
              x2={x(x.domain()[1] ?? 1)}
              y2={y(y.domain()[1] ?? 1)}
              stroke="var(--ours-edge)"
              strokeWidth={4.5}
            />
            <line
              x1={x(x.domain()[0] ?? 0)}
              y1={y(y.domain()[0] ?? 0)}
              x2={x(x.domain()[1] ?? 1)}
              y2={y(y.domain()[1] ?? 1)}
              stroke="var(--ours-core)"
              strokeWidth={2.5}
            />
            <path
              d={dots(right, x, y)}
              stroke="var(--ink)"
              strokeOpacity={many ? 0.55 : 0.85}
              strokeWidth={many ? 4 : 7}
              strokeLinecap="round"
            />
            <path
              d={dots(wrong, x, y)}
              stroke="var(--loss)"
              strokeWidth={many ? 5 : 8}
              strokeLinecap="round"
            />
            {chosen && (
              <g>
                <line
                  x1={x(chosen.stand.truth)}
                  x2={x(chosen.stand.truth)}
                  y1={y(chosen.guess.low)}
                  y2={y(chosen.guess.high)}
                  stroke={holds(chosen) ? 'var(--ink)' : 'var(--loss)'}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <Dot
                  x={x(chosen.stand.truth)}
                  y={y(chosen.guess.value)}
                  r={7}
                  color={holds(chosen) ? 'var(--ink)' : 'var(--loss)'}
                />
              </g>
            )}
            {children}
            <rect
              role="slider"
              aria-label={t('truth.keys')}
              aria-valuemin={1}
              aria-valuemax={moved.length}
              aria-valuenow={(at ?? 0) + 1}
              aria-valuetext={
                chosen
                  ? `${chosen.name}, ${chosen.place}: ${format(chosen.guess.value)}, ${format(chosen.truth)}`
                  : undefined
              }
              tabIndex={0}
              width={width}
              height={height}
              fill="transparent"
              onPointerMove={follow}
              onPointerDown={follow}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') setAt(null);
              }}
              onKeyDown={walk}
              onBlur={() => {
                setAt(null);
              }}
            />
          </g>
        );
      }}
    </ChartFrame>
  );
}

const span = ({ low, high }: Estimate, format: (value: number) => string) =>
  `${format(low)} \u2013 ${format(high)}`;
