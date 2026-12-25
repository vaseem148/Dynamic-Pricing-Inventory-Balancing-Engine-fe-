import { createContext, use, useMemo, type ReactNode } from 'react';
import { intlTag, type Locale } from './locale';
import { ar } from './messages/ar';
import { en, type Catalog, type MessageKey } from './messages/en';
import type { ArabicForms, Message } from './messages/message';

export type { MessageKey } from './messages/en';

const catalogs: Record<Locale, Record<MessageKey, Message>> = { en, ar };

type Values = Record<string, string | number>;

/** A message that counts something cannot be asked for without its `count`. */
export type Translate = <Key extends MessageKey>(
  key: Key,
  ...values: Catalog[Key] extends string ? [values?: Values] : [values: Values & { count: number }]
) => string;

/** Fills `{name}` in a message and chooses the form that belongs to `count`. Values are text; nothing here ever becomes
 *  HTML. Numbers are written as people here write them: 12,400. */
export function translator(locale: Locale): Translate {
  const catalog = catalogs[locale];
  const forms = new Intl.PluralRules(intlTag(locale));
  const numbers = new Intl.NumberFormat(intlTag(locale), { maximumFractionDigits: 1 });
  const text = (value: string | number) => {
    const written = typeof value === 'number' ? numbers.format(value) : value;
    // Inside an Arabic sentence a number, a price or an English name keeps its own direction (Unicode isolates).
    return locale === 'ar' ? `\u2068${written}\u2069` : written;
  };
  return (key, ...[values]) => {
    const message = catalog[key];
    const form =
      typeof message === 'string'
        ? message
        : ((message as ArabicForms)[forms.select(Number(values?.count ?? 0))] ?? message.other);
    return form.replace(/\{(\w+)\}/g, (whole, name: string) => {
      const value = values?.[name];
      return value === undefined ? whole : text(value);
    });
  };
}

const LocaleContext = createContext<Locale>('en');

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale(): Locale {
  return use(LocaleContext);
}

export function useT(): Translate {
  const locale = useLocale();
  return useMemo(() => translator(locale), [locale]);
}

/** A name that the API sends in both languages, in the language of the page. */
export function useName(): (words: { en: string; ar: string }) => string {
  const locale = useLocale();
  return useMemo(() => (words) => words[locale], [locale]);
}

export function useNumberFormat(options?: Intl.NumberFormatOptions): Intl.NumberFormat {
  const locale = useLocale();
  // The options are written inline by callers, so compare them by value.
  const key = JSON.stringify(options ?? {});
  return useMemo(
    () => new Intl.NumberFormat(intlTag(locale), JSON.parse(key) as Intl.NumberFormatOptions),
    [locale, key],
  );
}
