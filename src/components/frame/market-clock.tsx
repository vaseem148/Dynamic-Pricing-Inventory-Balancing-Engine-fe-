import { Moon, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useLocale, useNumberFormat, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import type { components } from '~/lib/api/schema';
import { useDates } from '~/lib/dates';
import { Button } from '../ui/button';
import { Tip } from '../ui/tooltip';

type Clock = components['schemas']['Clock'];
type EventSoon = components['schemas']['EventSoon'];

const RADIUS = 18;
const ROUND = 2 * Math.PI * RADIUS;

/** The day as a ring that fills. Pure CSS: it begins where the server says the day is, and runs from there. */
function DayRing({ clock }: { clock: Clock }) {
  const passed = Math.min(1, clock.seconds_passed / clock.seconds_per_day);
  const style: CSSProperties = clock.closing
    ? { strokeDashoffset: 0 }
    : {
        strokeDashoffset: ROUND * (1 - passed),
        ...(clock.playing
          ? {
              animation: `day-ring ${String(clock.seconds_per_day)}s linear both`,
              animationDelay: `-${String(clock.seconds_passed)}s`,
            }
          : {}),
      };
  return (
    <svg aria-hidden viewBox="0 0 40 40" className="day-ring absolute inset-0 -rotate-90 rtl:-scale-y-100">
      <circle cx="20" cy="20" r={RADIUS} fill="none" stroke="var(--rule)" strokeWidth="4" />
      <circle
        // A new day begins with a new ring.
        key={`${clock.day}-${String(clock.playing)}-${String(clock.seconds_passed)}`}
        cx="20"
        cy="20"
        r={RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeDasharray={ROUND}
        style={style}
      />
    </svg>
  );
}

type Props = {
  clock: Clock;
  /** On a phone it stands in the clock instead of the number of the day: there is no room for a label beside it. */
  event?: EventSoon | undefined;
  onPlay: (playing: boolean) => void;
  onNextDay: () => void;
  onStartAgain: () => void;
  className?: string;
};

/** The clock of the market, clipped into the rail like a label: the ring of the passing day with play and stop in it, the
 *  day, and the way to the next one. At night it turns black, as e-paper does when it is written anew. */
export function MarketClock({ clock, event, onPlay, onNextDay, onStartAgain, className }: Props) {
  const t = useT();
  const dates = useDates();
  const percent = useNumberFormat({ style: 'percent', maximumFractionDigits: 0 });
  // The last day still has to be closed; the day after it does not exist any more.
  const over = clock.day_number > clock.last_day_number && !clock.closing;
  const passed = percent.format(Math.min(1, clock.seconds_passed / clock.seconds_per_day));
  return (
    <section
      aria-label={t('frame.clock')}
      data-closing={clock.closing}
      className={cn(
        'flex min-w-0 items-center gap-2.5 rounded-[5px] bg-card py-1.5 ps-1.5 pe-1.5 text-ink shadow-label ring-1 ring-black/10 transition-colors duration-300 sm:pe-2',
        'data-[closing=true]:bg-[#10151b] data-[closing=true]:text-[#eef2f6] dark:ring-white/10',
        className,
      )}
    >
      {clock.closing ? (
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10">
          <Moon aria-hidden className="size-5 animate-pulse text-tag" />
        </span>
      ) : (
        <Tip text={t(clock.playing ? 'frame.clock.stop' : 'frame.clock.play')} side="bottom">
          <button
            type="button"
            disabled={over}
            aria-label={t(clock.playing ? 'frame.clock.stop' : 'frame.clock.play')}
            onClick={() => {
              onPlay(!clock.playing);
            }}
            className="relative grid size-10 shrink-0 place-items-center rounded-full before:absolute before:-inset-1 before:content-[''] hover:bg-tag disabled:opacity-50"
          >
            <DayRing clock={clock} />
            {clock.playing ? (
              <Pause aria-hidden className="size-4 fill-current" />
            ) : (
              <Play aria-hidden className="size-4 translate-x-px fill-current" />
            )}
          </button>
        </Tip>
      )}
      <p className="grid min-w-0 flex-1 leading-tight" aria-live="polite">
        <span className="truncate text-[1.0625rem] font-bold [font-stretch:86%]">
          {clock.closing ? (
            t('frame.clock.night')
          ) : (
            <>
              <span className="sm:hidden">{dates.day(clock.day)}</span>
              <span className="hidden sm:inline">
                {`${dates.weekday(clock.day)} ${dates.long(clock.day)}`}
              </span>
            </>
          )}
        </span>
        {event && !clock.closing && !over && (
          <span className="mt-0.5 w-fit max-w-full truncate rounded-[3px] bg-tag px-1.5 text-[0.8125rem] font-bold text-on-tag [font-stretch:86%] md:hidden">
            <EventText event={event} />
          </span>
        )}
        <span
          className={cn(
            'truncate text-[0.8125rem] opacity-75',
            event && !clock.closing && !over && 'max-md:sr-only',
          )}
        >
          {clock.closing
            ? t('frame.clock.nightHint')
            : over
              ? t('frame.clock.end')
              : t('frame.clock.day', {
                  day: String(clock.day_number + 1),
                  days: String(clock.last_day_number + 1),
                })}
          {!clock.closing && (
            <span className="sr-only">. {t('frame.clock.passed', { percent: passed })}</span>
          )}
        </span>
      </p>
      {over ? (
        <Button look="tag" size="sm" onClick={onStartAgain}>
          <RotateCcw aria-hidden className="size-4" />
          {t('frame.clock.again')}
        </Button>
      ) : (
        <Button
          look="quiet"
          size="sm"
          disabled={clock.closing}
          onClick={onNextDay}
          className="px-2.5 closing:text-inherit"
          aria-label={t('frame.clock.next')}
        >
          <SkipForward aria-hidden className="size-4 fill-current rtl:-scale-x-100" />
          <span className="hidden md:inline">{t('frame.clock.next')}</span>
        </Button>
      )}
    </section>
  );
}

/** "Ramadan in 7 days", and once it has begun until when it goes. */
function EventText({ event }: { event: EventSoon }) {
  const t = useT();
  const dates = useDates();
  const name = event.name[useLocale()];
  if (event.days_until > 0) return t('frame.clock.soon', { event: name, count: event.days_until });
  return event.ends > event.starts
    ? t('frame.clock.now', { event: name, date: dates.short(event.ends) })
    : name;
}

/** What comes next in the calendar, as a yellow label beside the clock. */
export function NextEvent({ event, className }: { event: EventSoon; className?: string }) {
  return (
    <p
      className={cn(
        'inline-flex min-h-9 items-center rounded-[5px] bg-tag px-3 text-[0.9375rem] font-bold whitespace-nowrap text-on-tag [font-stretch:86%] shadow-label ring-1 ring-black/15',
        className,
      )}
    >
      <EventText event={event} />
    </p>
  );
}
