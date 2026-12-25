import { createFileRoute } from '@tanstack/react-router';
import { Moon, Sun } from 'lucide-react';
import { setTheme, useIsDark } from '~/components/frame/theme';
import { LanguageSwitch } from '~/components/language-switch';
import { Logo } from '~/components/logo';
import { Button } from '~/components/ui/button';
import { HeroLabel } from '~/components/welcome/hero-label';
import { Checked, Honest } from '~/components/welcome/honest';
import { useInView } from '~/components/welcome/in-view';
import { Roles } from '~/components/welcome/roles';
import { Story } from '~/components/welcome/story';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';

export const Route = createFileRoute('/')({ component: Welcome });

function Welcome() {
  const t = useT();
  const [roles, rolesSeen] = useInView<HTMLElement>();
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto] overflow-x-clip">
      <header className="sticky top-0 z-40 shadow-[0_1px_0_var(--rail-dark)] rail">
        <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-1">
            <a
              href="#code"
              className="inline-flex min-h-11 items-center rounded-md px-3 font-medium underline-offset-4 hover:underline max-sm:hidden"
            >
              {t('welcome.code')}
            </a>
            <ThemeButton />
            <LanguageSwitch />
            {/* On a phone the four ways in lie below the first screen: until they are seen, this leads there. */}
            <Button
              asChild
              look="tag"
              size="sm"
              className={cn('ms-1', rolesSeen === undefined && 'lg:hidden', rolesSeen && 'hidden')}
            >
              <a href="#roles">{t('welcome.enter')}</a>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-[90rem] gap-20 px-4 pb-20 sm:px-6 lg:gap-28 lg:px-8">
        <div className="grid items-start gap-x-14 gap-y-7 pt-7 sm:gap-y-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-rows-[auto_1fr] lg:pt-14">
          <div className="grid gap-4">
            <h1 className="text-[clamp(2.2rem,11vw,4.5rem)] display lg:text-[min(5vw,4.5rem)]">
              {t('app.tagline')}
            </h1>
            <p className="max-w-[52ch] text-base text-soft sm:text-lg">{t('welcome.lead')}</p>
          </div>
          <HeroLabel className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />
          <Roles ref={roles} />
        </div>
        <Story />
        <Checked />
        <Honest />
      </main>
      <footer className="border-t">
        <p className="mx-auto w-full max-w-[90rem] px-4 py-5 text-sm text-soft sm:px-6 lg:px-8">
          {t('demo.fictional')}
        </p>
      </footer>
    </div>
  );
}

function ThemeButton() {
  const t = useT();
  const dark = useIsDark();
  return (
    <Button
      look="quiet"
      size="icon"
      className="max-[21.5rem]:hidden"
      aria-label={t(dark ? 'frame.theme.light' : 'frame.theme.dark')}
      onClick={() => {
        setTheme(dark ? 'light' : 'dark');
      }}
    >
      {dark ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </Button>
  );
}
