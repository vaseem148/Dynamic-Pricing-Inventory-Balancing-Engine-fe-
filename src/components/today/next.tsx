import { Link } from '@tanstack/react-router';
import { Moon } from 'lucide-react';
import { useName, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useDates } from '~/lib/dates';
import { useShare } from '~/lib/money';
import { useShop } from '~/lib/shop';
import { Panel } from '../ui/page';

type Soon = Api['EventSoon'];

/** The next days that change what people buy: how long until then, and what sold more the last times. */
export function ComesNext({ events, className }: { events: readonly Soon[]; className?: string }) {
  const t = useT();
  if (events.length === 0) return null;
  return (
    <Panel
      flush
      className={className}
      title={t('today.next.title')}
      actions={
        <Link
          to="/calendar"
          className="text-sm font-medium underline decoration-field underline-offset-4 hover:decoration-ink"
        >
          {t('today.next.calendar')}
        </Link>
      }
    >
      <ul>
        {events.map((event) => (
          <Coming key={`${event.code}-${event.starts}`} event={event} />
        ))}
      </ul>
    </Panel>
  );
}

function Coming({ event }: { event: Soon }) {
  const t = useT();
  const name = useName();
  const shop = useShop();
  const dates = useDates();
  const share = useShare(0);
  const on = event.days_until <= 0;
  const effect = event.strongest_percent;
  const [day, month] = dates.short(event.starts).split(' ');
  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-4 border-t px-4 py-3.5 sm:px-5">
      <p aria-hidden className="grid justify-items-center rounded-md bg-sunken px-1 py-1.5 text-center">
        <span className="text-2xl figure leading-tight">{day}</span>
        <span className="text-xs text-soft">{month}</span>
      </p>
      <div className="grid gap-0.5">
        <p className="font-semibold">{name(event.name)}</p>
        <p className="flex flex-wrap gap-x-2 text-sm text-soft">
          <span>
            {on
              ? t('today.next.now', { day: dates.short(event.ends) })
              : t('common.both', {
                  one: t('today.next.in', { count: event.days_until }),
                  two: dates.range(event.starts, event.ends),
                })}
          </span>
          {event.depends_on_the_moon && (
            <span className="inline-flex items-center gap-1">
              <Moon aria-hidden className="size-3.5" />
              {t('today.next.moon')}
            </span>
          )}
        </p>
        {effect !== null && event.strongest_category_id !== null && (
          <p className="text-sm">
            {t(effect < 0 ? 'today.next.effect.less' : 'today.next.effect.more', {
              category: shop.category(event.strongest_category_id),
              percent: share(Math.abs(effect)),
            })}
          </p>
        )}
      </div>
    </li>
  );
}
