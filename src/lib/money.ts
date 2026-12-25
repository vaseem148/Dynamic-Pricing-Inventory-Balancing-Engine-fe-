import { useMemo } from 'react';
import { useLocale } from '~/i18n';
import { intlTag, type Locale } from '~/i18n/locale';

/** Money is a whole number of fils everywhere; only here it becomes text. */
export type Money = {
  /** A price as on a label: `AED 12.95`. */
  price: (fils: number) => string;
  /** Only the number of a price, for a column whose head says dirhams: `12.95`. */
  bare: (fils: number) => string;
  /** A sum, without fils: `AED 72,361`. */
  sum: (fils: number) => string;
  /** A sum with its sign: `+AED 1,240`. */
  gain: (fils: number) => string;
  /** A sum for an axis or a narrow place: `AED 72K`. */
  short: (fils: number) => string;
};

export function moneyIn(locale: Locale): Money {
  const tag = intlTag(locale);
  const exact = new Intl.NumberFormat(tag, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const whole = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
  const few = new Intl.NumberFormat(tag, { notation: 'compact', maximumFractionDigits: 1 });
  // The currency stands before the number in English and after it in Arabic. The minus is a real one, and it comes first:
  // in Arabic text it would jump to the other side of the number, so an isolate (U+2066 to U+2069) keeps both together. A
  // mark alone (U+200E) would make a <bdi> think that the whole sum is English.
  const signed = (sign: string, number: string) =>
    sign ? number.replace(/^[\d.,]+/, (digits) => `\u2066${sign}${digits}\u2069`) : number;
  const written = (number: string, sign = '') =>
    locale === 'ar' ? `${signed(sign, number)}\u00a0درهم` : `${sign}AED\u00a0${number}`;
  const signOf = (dirhams: number) => (dirhams < 0 ? '\u2212' : '');
  const rounded = (fils: number) => Math.round(fils / 100);
  return {
    price: (fils) => written(exact.format(Math.abs(fils) / 100), signOf(fils)),
    bare: (fils) => exact.format(fils / 100),
    sum: (fils) => written(whole.format(Math.abs(rounded(fils))), signOf(rounded(fils))),
    gain: (fils) => {
      const dirhams = rounded(fils);
      return written(whole.format(Math.abs(dirhams)), dirhams > 0 ? '+' : signOf(dirhams));
    },
    short: (fils) => written(few.format(Math.abs(fils) / 100), signOf(fils)),
  };
}

export function useMoney(): Money {
  const locale = useLocale();
  return useMemo(() => moneyIn(locale), [locale]);
}

/** `+4.2%`, with a sign, because a percentage here is nearly always a change. */
export function percentIn(locale: Locale, digits = 1): (percent: number) => string {
  const numbers = new Intl.NumberFormat(intlTag(locale), {
    style: 'percent',
    maximumFractionDigits: digits,
    signDisplay: 'exceptZero',
  });
  return (percent) => numbers.format(percent / 100).replace('-', '\u2212');
}

export function useChange(digits = 1): (percent: number) => string {
  const locale = useLocale();
  return useMemo(() => percentIn(locale, digits), [locale, digits]);
}

/** A share, without a sign: `34.5%`. */
export function useShare(digits = 0): (percent: number) => string {
  const locale = useLocale();
  return useMemo(() => {
    const numbers = new Intl.NumberFormat(intlTag(locale), {
      style: 'percent',
      maximumFractionDigits: digits,
    });
    return (percent) => numbers.format(percent / 100);
  }, [locale, digits]);
}

/** What the small line of a label says: the price of one kilogram, one litre, one hundred grams. */
export const perUnit = (fils: number, unitsPerPack: number) => Math.round(fils / unitsPerPack);
