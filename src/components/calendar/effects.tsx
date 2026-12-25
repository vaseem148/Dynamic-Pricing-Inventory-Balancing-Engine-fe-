import { useName, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { cn } from '~/lib/cn';
import { useChange } from '~/lib/money';
import { domainOf } from '../charts/geometry';

type Effect = Api['EventEffect'];

/** What an event did to each category in the past: more to the right, less to the left, the range as a thin line. */
export function Effects({
  effects,
  categories,
}: {
  effects: readonly Effect[];
  categories: Map<number, Api['Words']>;
}) {
  const t = useT();
  const name = useName();
  const change = useChange(0);
  const [min, max] = domainOf(effects.flatMap(({ percent }) => [percent.low, percent.high]));
  const place = (value: number) => ((value - min) / (max - min || 1)) * 100;
  const zero = place(0);
  return (
    <ul className="grid gap-0.5">
      {effects.map(({ category_id, percent }) => {
        const words = categories.get(category_id);
        const category = words ? name(words) : '';
        const more = percent.value >= 0;
        // A range that holds zero says: perhaps nothing at all.
        const unsure = percent.low <= 0 && percent.high >= 0;
        const from = Math.min(zero, place(percent.value));
        return (
          <li
            key={category_id}
            className="grid grid-cols-[minmax(0,1fr)_3.5rem] items-center gap-x-3 py-1 sm:grid-cols-[12rem_minmax(0,1fr)_3.5rem]"
          >
            <span className="col-span-2 text-sm sm:col-span-1">{category}</span>
            <span
              role="img"
              aria-label={t(unsure ? 'calendar.effectUnsure' : 'calendar.effect', {
                category,
                value: change(percent.value),
                low: change(percent.low),
                high: change(percent.high),
              })}
              dir="ltr"
              className="relative block h-6"
            >
              <span className="absolute inset-y-0 w-px bg-field" style={{ left: `${String(zero)}%` }} />
              <span
                className={cn(
                  'absolute top-1 bottom-1',
                  more ? 'rounded-e-sm bg-tag ring-1 ring-ink ring-inset' : 'rounded-s-sm bg-rival',
                  unsure && 'opacity-35',
                )}
                style={{
                  left: `${String(from)}%`,
                  width: `${String(Math.abs(place(percent.value) - zero))}%`,
                }}
              />
              <span
                className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-ink"
                style={{
                  left: `${String(place(percent.low))}%`,
                  width: `${String(place(percent.high) - place(percent.low))}%`,
                }}
              />
            </span>
            <span className={cn('text-end num text-sm font-semibold', unsure && 'text-soft')}>
              <bdi>{change(percent.value)}</bdi>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
