import { scaleBand, scaleLinear } from '@visx/scale';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import { cn } from '~/lib/cn';
import { Catcher, ChartFrame, ChartTip, readable, useCrosshair } from '../charts';
import { stairPath, stairs } from '../charts/geometry';
import { usePacks } from './packs';

type Step = Api['MarkdownStep'];

const SPACE = 34; // between the price above and the packs below, with the words of both

/** A markdown as the staircase it is: each day a step, as high as the price. Below it, on the same days, the packs: what
 *  is sold and what is left for the next day. What is left after the last step is thrown away. */
export function Staircase({
  units,
  fullFils,
  steps,
}: {
  units: number;
  fullFils: number;
  steps: readonly Step[];
}) {
  const t = useT();
  const money = useMoney();
  const dates = useDates();
  const packs = usePacks();
  const crosshair = useCrosshair(steps.length);
  const last = steps.at(-1);
  const off = (step: Step) =>
    step.percent_off === 0 ? t('fresh.stairs.full') : t('fresh.off', { percent: step.percent_off });

  return (
    <ChartFrame
      label={t('fresh.stairs.label', {
        steps: steps.map((step) => `${dates.weekday(step.day)}: ${off(step)}`).join(', '),
        left: packs.format(last?.left ?? 0),
      })}
      height={(width) => (width < 480 ? 300 : 330)}
      margin={{ top: 26, right: 4, bottom: 26, left: 4 }}
      table={{
        columns: [
          t('fresh.day'),
          t('fresh.stairs.price'),
          t('fresh.stairs.off'),
          t('fresh.stairs.sold'),
          t('fresh.stairs.left'),
        ],
        rows: steps.map((step) => [
          dates.day(step.day),
          money.price(step.price_fils),
          off(step),
          packs.format(step.sold),
          packs.format(step.left),
        ]),
      }}
      legend={
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]">
          <Swatch className="bg-ink">{t('fresh.stairs.sold')}</Swatch>
          <Swatch className="bg-field/40">{t('fresh.stairs.left')}</Swatch>
          <Swatch className="bg-loss">{t('fresh.stairs.thrown')}</Swatch>
        </ul>
      }
      over={(plot) => {
        const step = crosshair.at === null ? undefined : steps[crosshair.at];
        if (!step || crosshair.at === null) return null;
        const x = ((crosshair.at + 0.5) * plot.inner.width) / steps.length;
        return (
          <ChartTip
            plot={plot}
            x={x}
            y={8}
            title={dates.day(step.day)}
            rows={[
              { name: off(step), value: money.price(step.price_fils) },
              { name: t('fresh.stairs.sold'), value: packs.format(step.sold) },
              {
                name: step === last ? t('fresh.stairs.thrown') : t('fresh.stairs.left'),
                value: packs.format(step.left),
              },
            ]}
          />
        );
      }}
    >
      {(plot) => {
        const { width, height } = plot.inner;
        const tall = Math.round((height - SPACE) * 0.6);
        const days = scaleBand({ domain: steps.map((_, at) => at), range: [0, width] });
        const slot = days.bandwidth();
        const price = scaleLinear({ domain: [0, fullFils], range: [tall, 0] });
        const packTop = tall + SPACE;
        const pack = scaleLinear({ domain: [0, Math.max(units, 1)], range: [height, packTop] });
        const boxes = stairs(units, steps, (at) => ({ x: days(at) ?? 0, width: slot }), price);
        const line = stairPath(boxes, 0);
        const column = Math.min(24, slot * 0.5);
        // With many days there is no room for a word on every step: only where something changes.
        const roomy = slot >= 58;
        return (
          <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
            <path d={`${line}V${String(tall)}H0Z`} fill="var(--mark-soft)" />
            <line x2={width} stroke="var(--soft)" strokeWidth={1.5} strokeDasharray="6 4" />
            <text y={-9} fontSize={12} fill="var(--soft)">
              {readable(t('fresh.stairs.fullPrice', { price: money.price(fullFils) }))}
            </text>
            <path d={line} fill="none" stroke="var(--mark-fill)" strokeWidth={3.5} strokeLinejoin="round" />
            {boxes.map((box, at) => {
              const step = steps[at];
              if (!step) return null;
              const changes = step.percent_off !== (steps[at - 1]?.percent_off ?? 0);
              const middle = box.x + box.width / 2;
              const end = step === last;
              return (
                <g key={step.day}>
                  {(roomy || changes) && (
                    <text x={middle} y={box.y + 19} textAnchor="middle" fill="var(--ink)" className="num">
                      <tspan fontSize={14} fontWeight={700}>
                        {step.percent_off === 0
                          ? t('fresh.stairs.full')
                          : `\u2212${String(step.percent_off)}%`}
                      </tspan>
                      {roomy && step.percent_off > 0 && (
                        <tspan x={middle} dy={16} fontSize={12} fill="var(--soft)">
                          {money.bare(step.price_fils)}
                        </tspan>
                      )}
                    </text>
                  )}
                  <rect
                    x={middle - column / 2}
                    width={column}
                    y={pack(box.opened)}
                    height={Math.max(0, pack(box.sold) - pack(box.opened) - (box.sold > 0 ? 2 : 0))}
                    rx={3}
                    className={end ? 'fill-loss' : 'fill-field/40'}
                  />
                  <rect
                    x={middle - column / 2}
                    width={column}
                    y={pack(box.sold)}
                    height={height - pack(box.sold)}
                    rx={3}
                    fill="var(--ink)"
                  />
                  {roomy && (
                    <text
                      x={middle}
                      y={pack(box.opened) - 7}
                      textAnchor="middle"
                      fontSize={12}
                      fill="var(--soft)"
                      className="num"
                    >
                      {readable(t('fresh.stairs.soldShort', { count: packs.format(box.sold) }))}
                    </text>
                  )}
                  <text x={middle} y={height + 18} textAnchor="middle" fontSize={12} fill="var(--soft)">
                    {slot < 44
                      ? dates.weekday(step.day).slice(0, 2)
                      : dates.weekday(step.day).slice(0, slot < 84 ? 3 : 12)}
                  </text>
                </g>
              );
            })}
            <line x2={width} y1={height} y2={height} stroke="var(--field)" />
            <Catcher
              plot={plot}
              places={boxes.map((box) => box.x + box.width / 2)}
              crosshair={crosshair}
              label={t('fresh.stairs.keys')}
            />
          </g>
        );
      }}
    </ChartFrame>
  );
}

function Swatch({ className, children }: { className: string; children: string }) {
  return (
    <li className="inline-flex items-center gap-2">
      <span aria-hidden className={cn('size-3 rounded-[3px]', className)} />
      {children}
    </li>
  );
}

type Run = { percent: number; days: number };

/** Days with the same percentage belong together: 0, 0, 20, 40 is three steps. */
export function runsOf(steps: readonly { percent_off: number }[]): Run[] {
  const runs: Run[] = [];
  for (const { percent_off } of steps) {
    const now = runs.at(-1);
    if (now?.percent === percent_off) now.days += 1;
    else runs.push({ percent: percent_off, days: 1 });
  }
  return runs;
}

/** The same staircase as small as a word, for a line of a list. */
export function MiniStairs({ steps }: { steps: readonly { percent_off: number }[] }) {
  const t = useT();
  const runs = runsOf(steps);
  const label = runs.map((run) => t('fresh.run', { count: run.days, percent: run.percent })).join(', ');
  return (
    <span
      role="img"
      aria-label={label}
      dir="ltr"
      className="inline-flex h-9 items-start num text-[0.8125rem] leading-none font-semibold"
    >
      {runs.map((run, at) => (
        <span
          key={at}
          className="border-t-[2.5px] border-mark-fill pt-1 text-center"
          style={{
            marginTop: `${String(run.percent * 0.24)}px`,
            width: `${String(Math.min(2.6 + (run.days - 1) * 0.7, 4.6))}rem`,
          }}
        >
          {run.percent === 0 ? '0' : `\u2212${String(run.percent)}%`}
        </span>
      ))}
    </span>
  );
}
