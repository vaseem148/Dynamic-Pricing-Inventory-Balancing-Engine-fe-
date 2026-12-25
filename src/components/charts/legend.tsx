import type { ReactNode } from 'react';
import { cn } from '~/lib/cn';

type Item = {
  name: ReactNode;
  color: string;
  /** How the mark looks in the picture. */
  mark?: 'line' | 'dashed' | 'ours' | 'area' | 'dot';
};

/** Names the lines and areas. For one line only, the title is enough. */
export function Legend({ items, className }: { items: readonly Item[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem]', className)}>
      {items.map((item, at) => (
        <li key={at} className="inline-flex items-center gap-2">
          <Key color={item.color} mark={item.mark ?? 'line'} />
          {item.name}
        </li>
      ))}
    </ul>
  );
}

export function Key({ color, mark }: { color: string; mark: NonNullable<Item['mark']> }) {
  return (
    <svg aria-hidden width="20" height="12" className="shrink-0">
      {mark === 'area' && <rect width="20" height="12" rx="2" fill={color} fillOpacity="0.18" />}
      {mark === 'dot' && <circle cx="10" cy="6" r="4.5" fill={color} />}
      {mark === 'ours' && (
        <line
          x1="3"
          x2="17"
          y1="6"
          y2="6"
          stroke="var(--ours-edge)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
      )}
      {(mark === 'ours' || mark === 'line' || mark === 'dashed') && (
        <line
          x1="3"
          x2="17"
          y1="6"
          y2="6"
          stroke={mark === 'ours' ? 'var(--ours-core)' : color}
          strokeWidth={mark === 'ours' ? 3.5 : 2.5}
          strokeLinecap="round"
          {...(mark === 'dashed' ? { strokeDasharray: '4 4' } : {})}
        />
      )}
    </svg>
  );
}
