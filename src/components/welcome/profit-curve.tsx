import { curveMonotoneX } from '@visx/curve';
import { ParentSize } from '@visx/responsive';
import { scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { useT } from '~/i18n';
import { useMoney } from '~/lib/money';
import { Flag, OursLine } from '../charts';
import type { Sample } from './samples';

const HEIGHT = 160;
const TOP = 34;
const BOTTOM = 26;
const SIDE = 18;
/** Close to what it gets on a phone and on a laptop, so that the first picture from the server is already right. */
const FIRST_WIDTH = 344;

/** The reason as a picture: what the shop earns at each price, and the way from today's price up to the new one. */
export function ProfitCurve({ sample, decided }: { sample: Sample; decided: boolean }) {
  const t = useT();
  const money = useMoney();
  const { curve, now, next } = sample;
  const profits = curve.map(([, profit]) => profit);
  const prices = curve.map(([price]) => price);
  const label = t('welcome.curve', {
    today: money.price(now),
    next: money.price(next),
    money: money.sum(sample.gain),
  });
  return (
    <div dir="ltr" style={{ height: HEIGHT }}>
      <ParentSize debounceTime={20} initialSize={{ width: FIRST_WIDTH, height: HEIGHT }}>
        {({ width }) => {
          if (width < 80) return null;
          const x = scaleLinear({
            domain: [Math.min(...prices), Math.max(...prices)],
            range: [SIDE, width - SIDE],
          });
          const y = scaleLinear({
            domain: [Math.min(...profits), Math.max(...profits)],
            range: [HEIGHT - BOTTOM - 8, TOP],
          });
          const profitAt = (price: number) =>
            curve.find(([one]) => one === price)?.[1] ?? Math.max(...profits);
          const today = { x: x(now), y: y(profitAt(now)) };
          const best = { x: x(next), y: y(profitAt(next)) };
          const here = decided ? best : today;
          const inside = (at: number) => Math.min(width - 52, Math.max(52, at));
          return (
            <svg
              role="img"
              aria-label={label}
              width={width}
              height={HEIGHT}
              className="block overflow-visible"
            >
              <line x2={width} y1={HEIGHT - BOTTOM} y2={HEIGHT - BOTTOM} stroke="var(--field)" />
              {curve.map(([price]) => (
                <line
                  key={price}
                  x1={x(price)}
                  x2={x(price)}
                  y1={HEIGHT - BOTTOM}
                  y2={HEIGHT - BOTTOM + 5}
                  stroke="var(--field)"
                />
              ))}
              <line
                x1={today.x}
                x2={today.x}
                y1={today.y}
                y2={HEIGHT - BOTTOM}
                stroke="var(--soft)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <LinePath
                data={[...curve]}
                x={([price]) => x(price)}
                y={([, profit]) => y(profit)}
                curve={curveMonotoneX}
              >
                {({ path }) => <OursLine d={path([...curve]) ?? ''} />}
              </LinePath>
              <circle
                cx={today.x}
                cy={today.y}
                r={5}
                fill="var(--ink)"
                stroke="var(--card)"
                strokeWidth={2}
              />
              <g
                className="transition-transform duration-700 ease-[cubic-bezier(0.3,0,0.2,1)]"
                style={{ transform: `translate(${String(here.x)}px, ${String(here.y)}px)` }}
              >
                <circle
                  r={8}
                  fill={decided ? 'var(--ours-core)' : 'var(--ink)'}
                  stroke="var(--ink)"
                  strokeWidth={3}
                  className="transition-[fill] duration-300"
                />
              </g>
              <text
                x={inside(today.x)}
                y={HEIGHT - 5}
                textAnchor="middle"
                className="fill-soft num text-[0.8125rem]"
              >
                {t('welcome.today', { price: money.bare(now) })}
              </text>
              <g className="transition-opacity duration-300" style={{ opacity: decided ? 1 : 0 }}>
                <Flag
                  x={inside(best.x)}
                  y={best.y - 24}
                  text={t('welcome.new', { price: money.bare(next) })}
                  tone="ours"
                />
              </g>
            </svg>
          );
        }}
      </ParentSize>
    </div>
  );
}
