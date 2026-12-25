import type { ReactNode } from 'react';
import { readable } from './geometry';

/** The line of Thaman: price-label yellow between two black edges, so that it carries on white and on black. One in a
 *  chart; everything else is a quiet, thin line. */
export function OursLine({ d, width = 3 }: { d: string; width?: number }) {
  const shared = { d, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
  return (
    <g>
      <path {...shared} stroke="var(--ours-edge)" strokeWidth={width + 2.5} />
      <path {...shared} stroke="var(--ours-core)" strokeWidth={width} />
    </g>
  );
}

type LineProps = { d: string; color: string; dashed?: boolean };

/** Any other line: the old rule, a rival, today. */
export function QuietLine({ d, color, dashed = false }: LineProps) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
      {...(dashed ? { strokeDasharray: '6 5' } : {})}
    />
  );
}

/** The range around a line: where the real one is nine times out of ten. */
export function RangeArea({ d, color = 'var(--ink)' }: { d: string; color?: string }) {
  return <path d={d} fill={color} fillOpacity={0.1} />;
}

type DotProps = { x: number; y: number; r?: number; color?: string; ours?: boolean };

/** A point with a ring of the ground around it, so that it stays readable where it lies on a line. */
export function Dot({ x, y, r = 5, color = 'var(--ink)', ours = false }: DotProps) {
  if (ours) {
    return <circle cx={x} cy={y} r={r + 1.5} fill="var(--ours-core)" stroke="var(--ink)" strokeWidth={2.5} />;
  }
  return <circle cx={x} cy={y} r={r} fill={color} stroke="var(--card)" strokeWidth={2} />;
}

type LimitProps = { x1: number; x2: number; y1: number; y2: number; children?: ReactNode };

/** A limit or a comparison: zero, the line of harm, today's price. Its name stands at its end. */
export function LimitLine({ x1, x2, y1, y2, children }: LimitProps) {
  return (
    <g>
      <line {...{ x1, x2, y1, y2 }} stroke="var(--soft)" strokeWidth={1.5} strokeDasharray="6 4" />
      {children}
    </g>
  );
}

type FlagProps = { x: number; y: number; text: string; tone?: 'ours' | 'plain' };

/** The name of a point in the picture, as a small label. */
export function Flag({ x, y, text, tone = 'plain' }: FlagProps) {
  const width = text.length * 6.7 + 14;
  return (
    <g transform={`translate(${String(Math.round(x - width / 2))},${String(Math.round(y - 11))})`}>
      <rect
        width={width}
        height={22}
        rx={4}
        fill={tone === 'ours' ? 'var(--ours-core)' : 'var(--card)'}
        stroke={tone === 'ours' ? 'none' : 'var(--field)'}
      />
      <text
        x={width / 2}
        y={15}
        textAnchor="middle"
        className="num"
        fontSize={12.5}
        fontWeight={650}
        fill={tone === 'ours' ? 'var(--on-tag)' : 'var(--ink)'}
      >
        {readable(text)}
      </text>
    </g>
  );
}
