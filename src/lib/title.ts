import { translator, type MessageKey } from '~/i18n';
import type { Locale } from '~/i18n/locale';

/** The `head` of a page: its own title in front of the name of the site, in the language of the page. */
export const titled =
  (key: MessageKey) =>
  ({ match }: { match: { context: { locale: Locale } } }) => {
    const t = translator(match.context.locale);
    // Titles have nothing to fill in, so the values are left out for all of them.
    return { meta: [{ title: `${(t as (key: MessageKey) => string)(key)} \u00b7 ${t('app.name')}` }] };
  };
