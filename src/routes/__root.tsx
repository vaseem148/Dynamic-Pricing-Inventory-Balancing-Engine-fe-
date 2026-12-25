/// <reference types="vite/client" />
import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  ScriptOnce,
  Scripts,
} from '@tanstack/react-router';
import { Direction } from 'radix-ui';
import type { ReactNode } from 'react';
import { Button } from '~/components/ui/button';
import { Empty } from '~/components/ui/state';
import { Toaster } from '~/components/ui/toast';
import { TipProvider } from '~/components/ui/tooltip';
import { LocaleProvider, translator, useT } from '~/i18n';
import { directionOf, type Locale } from '~/i18n/locale';
import styles from '~/styles/app.css?url';

export type RouterContext = { queryClient: QueryClient; locale: Locale };

/** Runs before the first paint, so a dark page never flashes white. */
const THEME_SCRIPT = `(function(){var t=null;try{t=localStorage.getItem('thaman-theme')}catch(e){}
var d=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
document.documentElement.classList.toggle('dark',d)})()`;

export const Route = createRootRouteWithContext<RouterContext>()({
  head: ({ match }) => {
    const t = translator(match.context.locale);
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#cbd4dd' },
        { title: `${t('app.name')} · ${t('app.tagline')}` },
        { name: 'description', content: t('app.description') },
      ],
      links: [
        { rel: 'stylesheet', href: styles },
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
      ],
    };
  },
  component: Root,
  notFoundComponent: NotFound,
});

function Root() {
  const { locale } = Route.useRouteContext();
  return (
    <Document locale={locale}>
      <LocaleProvider locale={locale}>
        <Direction.Provider dir={directionOf(locale)}>
          <TipProvider delayDuration={250}>
            <Outlet />
            <Toaster dir={directionOf(locale)} />
          </TipProvider>
        </Direction.Provider>
      </LocaleProvider>
    </Document>
  );
}

function NotFound() {
  const t = useT();
  return (
    <Empty
      wholePage
      title={t('frame.notFound')}
      action={
        <Button asChild look="tag">
          <Link to="/">{t('frame.notFound.back')}</Link>
        </Button>
      }
      className="min-h-dvh content-center"
    >
      {t('frame.notFound.why')}
    </Empty>
  );
}

function Document({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} dir={directionOf(locale)} suppressHydrationWarning>
      <head>
        <HeadContent />
        <ScriptOnce>{THEME_SCRIPT}</ScriptOnce>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
