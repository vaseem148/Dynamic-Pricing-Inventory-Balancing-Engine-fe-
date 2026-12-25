import { useMemo } from 'react';
import { useLocale } from '~/i18n';
import { intlTag, type Locale } from '~/i18n/locale';

/** A day of the market as the API sends it: `2027-03-14`. It has no hour and no time zone, so it is counted and written in
 *  UTC, wherever the reader sits. */
export type PlainDate = string;

const DAY_MS = 86_400_000;
const instant = (day: PlainDate) => new Date(`${day}T00:00:00Z`);

export const addDays = (day: PlainDate, days: number): PlainDate =>
  new Date(instant(day).getTime() + days * DAY_MS).toISOString().slice(0, 10);

/** Days from one to the other; negative when `to` comes first. */
export const daysBetween = (from: PlainDate, to: PlainDate): number =>
  Math.round((instant(to).getTime() - instant(from).getTime()) / DAY_MS);

/** Monday is 1 and Sunday 7, as in the contract. */
export const weekdayOf = (day: PlainDate): number => instant(day).getUTCDay() || 7;

export type Dates = {
  /** `18 January 2027` */
  long: (day: PlainDate) => string;
  /** `18 Jan` */
  short: (day: PlainDate) => string;
  /** `Mon 18 Jan` */
  day: (day: PlainDate) => string;
  /** `Monday` */
  weekday: (day: PlainDate) => string;
  /** `January 2027`, for an axis over years. */
  month: (day: PlainDate) => string;
  /** `8 Feb to 9 Mar`, written the way the language does it. */
  range: (from: PlainDate, to: PlainDate) => string;
};

export function datesIn(locale: Locale): Dates {
  // "en-GB" writes the day before the month without commas, as the English of the Emirates does on paper.
  const tag = locale === 'en' ? 'en-GB' : intlTag(locale);
  const written = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(tag, { ...options, timeZone: 'UTC' });
  const long = written({ day: 'numeric', month: 'long', year: 'numeric' });
  const short = written({ day: 'numeric', month: 'short' });
  const day = written({ weekday: 'short', day: 'numeric', month: 'short' });
  const weekday = written({ weekday: 'long' });
  const month = written({ month: 'long', year: 'numeric' });
  return {
    long: (value) => long.format(instant(value)),
    short: (value) => short.format(instant(value)),
    day: (value) => day.format(instant(value)).replace(',', ''),
    weekday: (value) => weekday.format(instant(value)),
    month: (value) => month.format(instant(value)),
    // Node and the browsers put different kinds of thin spaces around the dash, and React would see two texts.
    range: (from, to) => short.formatRange(instant(from), instant(to)).replace(/\s/g, ' '),
  };
}

export function useDates(): Dates {
  const locale = useLocale();
  return useMemo(() => datesIn(locale), [locale]);
}
