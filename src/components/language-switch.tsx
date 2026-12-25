import { useLocation } from '@tanstack/react-router';
import { useLocale, useT } from '~/i18n';
import { switchHref } from '~/i18n/locale';
import { cn } from '~/lib/cn';

/** The one way to the Arabic pages and back. An ordinary link: the page loads again in the other language. */
export function LanguageSwitch({ className }: { className?: string }) {
  const t = useT();
  const locale = useLocale();
  const other = locale === 'en' ? 'ar' : 'en';
  const href = switchHref(useLocation({ select: (here) => here.href }), other);
  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      className={cn(
        'inline-flex min-h-11 items-center rounded-md px-3 font-medium underline-offset-4 hover:underline',
        className,
      )}
    >
      {t('language.switch')}
    </a>
  );
}
