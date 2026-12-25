import { useSuspenseQuery } from '@tanstack/react-query';
import { Moon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useName, useT } from '~/i18n';
import { calendarQuery } from '~/lib/api/queries';
import { addDays, daysBetween, useDates } from '~/lib/dates';
import { useShop } from '~/lib/shop';
import { Segmented } from '../ui/choice';
import { Chip } from '../ui/chip';
import { Page, PageHead, Panel } from '../ui/page';
import { CalendarBand, type CalendarEvent, keyOf } from './band';
import { Effects } from './effects';

type View = 'coming' | 'past';

/** What a reader wants to see first: the feast or festival that comes next. Pay day comes every month. */
export const firstToShow = (events: readonly CalendarEvent[]): CalendarEvent | undefined =>
  events.find((event) => event.code !== 'pay_day') ?? events[0];

export function CalendarPage() {
  const t = useT();
  const { data } = useSuspenseQuery(calendarQuery);
  const [view, setView] = useState<View>('coming');
  const [chosen, setChosen] = useState<string | null>(null);
  const events = useMemo(
    () => data.events.filter((event) => event.past === (view === 'past')),
    [data.events, view],
  );
  const event = events.find((one) => keyOf(one) === chosen) ?? firstToShow(events);
  const first = events[0]?.starts ?? data.today;
  const last = events.reduce((end, one) => (one.ends > end ? one.ends : end), data.today);
  const from = view === 'coming' ? addDays(data.today < first ? data.today : first, -6) : addDays(first, -3);
  const to = view === 'coming' ? addDays(last, 6) : addDays(data.today, 6);

  return (
    <Page>
      <PageHead title={t('calendar.title')}>{t('calendar.intro')}</PageHead>
      <Panel
        flush
        title={t(`calendar.view.${view}`)}
        hint={t('calendar.bandHint')}
        actions={
          <Segmented
            label={t('calendar.view')}
            value={view}
            onValueChange={(next) => {
              setView(next);
              setChosen(null);
            }}
            options={[
              { value: 'coming', label: t('calendar.coming') },
              { value: 'past', label: t('calendar.past') },
            ]}
          />
        }
      >
        <div className="px-4 pb-5 sm:px-5">
          <CalendarBand
            key={view}
            events={events}
            from={from}
            to={to}
            today={data.today}
            chosen={event ? keyOf(event) : ''}
            onChoose={setChosen}
          />
        </div>
      </Panel>
      {event && <EventPanel event={event} today={data.today} />}
    </Page>
  );
}

function EventPanel({ event, today }: { event: CalendarEvent; today: string }) {
  const t = useT();
  const name = useName();
  const shop = useShop();
  const dates = useDates();
  const categories = useMemo(
    () => new Map(shop.catalogue.categories.map((category) => [category.id, category.name])),
    [shop],
  );
  const until = daysBetween(today, event.starts);
  const left = daysBetween(today, event.ends);
  const when =
    left < 0
      ? t('calendar.over', { count: -left })
      : until > 0
        ? t('calendar.in', { count: until })
        : t('calendar.now', { day: 1 - until, days: daysBetween(event.starts, event.ends) + 1 });
  return (
    <Panel aria-live="polite">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <h2 className="text-3xl">{name(event.name)}</h2>
          <p className="text-lg font-semibold">
            {dates.range(event.starts, event.ends)}
            <span className="block font-normal text-soft">{when}</span>
          </p>
          {event.depends_on_the_moon && (
            <p className="flex items-start gap-2.5 text-sm text-soft">
              <Moon aria-hidden className="mt-0.5 size-4 shrink-0" />
              {t('calendar.moon')}
            </p>
          )}
          <p className="text-soft">{t(`calendar.about.${event.code}`)}</p>
        </div>
        <div className="grid content-start gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h3 className="text-base">{t('calendar.effects')}</h3>
            <Chip tone="line">{t('calendar.samePrices')}</Chip>
          </div>
          {event.effects.length > 0 ? (
            <Effects effects={event.effects} categories={categories} />
          ) : (
            <p className="text-soft">{t('calendar.noEffects')}</p>
          )}
        </div>
      </div>
    </Panel>
  );
}
