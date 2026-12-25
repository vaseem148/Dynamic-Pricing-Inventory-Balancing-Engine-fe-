/** English is the language of this site, always. Arabic lives behind the /ar prefix and nothing else selects it:
 *  no browser language, no cookie, no device setting. */
export const LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

const PREFIX = '/ar';

export function localeOf(pathname: string): Locale {
  return pathname === PREFIX || pathname.startsWith(`${PREFIX}/`) ? 'ar' : 'en';
}

/** `/ar/products` becomes `/products`: the routes do not know about languages. */
export function delocalize(url: URL): URL {
  if (localeOf(url.pathname) === 'ar') url.pathname = url.pathname.slice(PREFIX.length) || '/';
  return url;
}

/** The address of a route in the given language. */
export function localize(url: URL, locale: Locale): URL {
  if (locale === 'ar' && localeOf(url.pathname) !== 'ar') {
    url.pathname = url.pathname === '/' ? PREFIX : PREFIX + url.pathname;
  }
  return url;
}

/** The same page in the other language, for the switch. A full page load, so the language of a page never changes. */
export function switchHref(href: string, to: Locale): string {
  const url = localize(delocalize(new URL(href, 'http://localhost')), to);
  return url.pathname + url.search;
}

export const directionOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr');

/** For Intl: Emirates conventions, and Western digits in both languages, as on the shelf labels of the shops. */
export const intlTag = (locale: Locale) => (locale === 'ar' ? 'ar-AE-u-nu-latn' : 'en-AE');
