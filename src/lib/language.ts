import type { Locale } from '~/i18n/locale';

/** The language of something that a person has written: it stays as it is, on a page of either language. */
export const languageOf = (text: string): Locale => (/[\u0600-\u06ff]/.test(text) ? 'ar' : 'en');
