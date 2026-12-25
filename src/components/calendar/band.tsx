import { Moon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useT, useName } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { cn } from '~/lib/cn';
import { addDays, daysBetween, useDates } from '~/lib/dates';
import { lanes, monthStarts } from '../charts/geometry';

export type CalendarEvent = Api['CalendarEvent'];
export const keyOf = (event: CalendarEvent) => `${event.code}-${event.starts}`;

type Props = {
  events: readonly CalendarEvent[];
  from: string;
  to: string;
  today: string;
  chosen: string;
  onChoose: (key: string) => void;
};

const LANE = 40;
/** The least room for a day. Eight months then just fit beside the navigation, and a phone shows two of them. */
const DAY_PX = 4.4;

/** The coming months as a band: each event a bar as long as it lasts, what overlaps below each other, and today as a
 *  line through all of it. The bars are buttons. On a phone the band is moved sideways with a finger. */
export function CalendarBand({ events, from, to, today, chosen, onChoose }: Props) {
  const t = useT();
  const name = useName();
  const dates = useDates();
  const box = useRef<HTMLDivElement>(null);
  const days = daysBetween(from, to) + 1;
  // About eight pixels for a letter of a name: a short event needs the room of its name.
  const placed = lanes(events, (event) => Math.ceil((name(event.name).length * 8 + 40) / DAY_PX));
  const rows = Math.max(...placed.map(({ lane }) => lane), 0) + 1;
  const place = (day: string) => (daysBetween(from, day) / days) * 100;
  const months = [from, ...monthStarts(addDays(from, 12), to)];

  // Begins where the reader is: with today at the beginning, or at the end when it is all past.
  useEffect(() => {
    const sheet = box.current;
    if (sheet) sheet.scrollLeft = daysBetween(from, today) > days / 2 ? sheet.scrollWidth : 0;
  }, [from, today, days]);

  return (
    <div ref={box} dir="ltr" className="no-scrollbar overflow-x-auto overscroll-x-contain">
      <div className="relative px-1 pb-7" style={{ minWidth: `${String(days * DAY_PX)}px` }}>
        <div className="relative h-7">
          {months.map((month) => (
            <span
              key={month}
              className="absolute top-0 border-s ps-1.5 text-[0.8125rem] text-soft"
              style={{ left: `${String(place(month))}%`, height: `${String(rows * LANE + 32)}px` }}
            >
              {dates.month(month).split(' ')[0]}
            </span>
          ))}
        </div>
        <ul className="relative" style={{ height: `${String(rows * LANE + 4)}px` }}>
          {placed.map(({ thing: event, lane }) => {
            const key = keyOf(event);
            const start = Math.max(place(event.starts), 0);
            const wide = Math.min(place(addDays(event.ends, 1)), 100) - start;
            const inside = (wide / 100) * days * DAY_PX > name(event.name).length * 7.6 + 24;
            const on = key === chosen;
            return (
              <li
                key={key}
                className="absolute"
                style={{
                  left: `${String(start)}%`,
                  width: `${String(wide)}%`,
                  top: `${String(lane * LANE + 4)}px`,
                }}
              >
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    onChoose(key);
                  }}
                  title={dates.range(event.starts, event.ends)}
                  className={cn(
                    'group relative flex h-8 w-full items-center gap-1.5 rounded-sm text-start text-sm font-medium whitespace-nowrap',
                    'before:absolute before:-inset-1 before:content-[""]',
                    on ? 'bg-tag text-on-tag ring-1 ring-ink' : 'bg-rival-soft text-ink hover:bg-rule',
                    inside && 'px-2',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5',
                      !inside && 'absolute start-full ps-2 text-ink',
                      !inside && on && 'font-semibold',
                    )}
                  >
                    {event.depends_on_the_moon && <Moon aria-hidden className="size-3.5 shrink-0" />}
                    <bdi>{name(event.name)}</bdi>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {today >= from && today <= to && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-6 bottom-0 w-0.5 bg-mark-fill"
            style={{ left: `${String(place(today))}%` }}
          >
            <span className="absolute start-0 bottom-0 rounded-e-sm bg-mark-fill px-1.5 text-[0.75rem] leading-5 font-semibold text-on-mark">
              {t('common.today')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
