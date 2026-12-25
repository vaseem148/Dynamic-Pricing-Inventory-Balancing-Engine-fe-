import { Link } from '@tanstack/react-router';
import { Ellipsis } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { useT } from '~/i18n';
import type { components } from '~/lib/api/schema';
import type { Me, Role } from '~/lib/rights';
import { cn } from '~/lib/cn';
import { Logo, LogoMark } from '../logo';
import { Button } from '../ui/button';
import { Dialog, Sheet } from '../ui/dialog';
import { CommandBox, SearchButton, useCommandKey, type Findable } from './command';
import { MarketClock, NextEvent } from './market-clock';
import { NavList } from './nav';
import { PAGES, PHONE_PAGES, type Waiting } from './pages';
import { VisitorMenu } from './visitor-menu';

type Schemas = components['schemas'];

const HOME = PAGES[0]?.pages[0]?.to ?? '/';

export type ShellProps = {
  me: Me;
  stores: readonly Schemas['Store'][];
  /** The next event of the calendar, or the one that is on. */
  event: Schemas['EventSoon'] | undefined;
  waiting: Waiting;
  products: readonly Findable[];
  onPlay: (playing: boolean) => void;
  onNextDay: () => void;
  onRole: (role: Role, storeId?: number) => void;
  onStartAgain: () => void;
  onSignOut: () => void;
  /** The stream has lost the market. */
  offline?: boolean;
  onSearchOpen?: () => void;
  children: ReactNode;
};

/** The frame of every page behind the sign-in. On top the rail of a shelf with the clock and the next event clipped in;
 *  at the side the pages, on a phone at the bottom. */
export function Shell(props: ShellProps) {
  const { me, stores, event, waiting, products, onPlay, onNextDay, onRole, onSignOut, offline, children } =
    props;
  const t = useT();
  const [searching, setSearching] = useState(false);
  const [more, setMore] = useState(false);
  const [asking, setAsking] = useState(false);
  const { onSearchOpen } = props;
  const openSearch = useCallback(() => {
    onSearchOpen?.();
    setSearching(true);
  }, [onSearchOpen]);
  useCommandKey(openSearch);
  const askStartAgain = () => {
    setAsking(true);
  };
  const others = Object.entries(waiting).some(
    ([name, count]) => count > 0 && !PHONE_PAGES.some((page) => page.name === name),
  );
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <a
        href="#content"
        className="fixed start-3 top-3 z-[60] -translate-y-20 rounded-md bg-tag px-4 py-2 font-semibold text-on-tag focus:translate-y-0"
      >
        {t('frame.skip')}
      </a>
      <header
        className={cn(
          'sticky top-0 z-40 flex items-center gap-2 px-3 py-2 text-ink shadow-[0_1px_0_var(--rail-dark),0_8px_20px_-16px_rgb(16_21_27/0.5)] rail sm:gap-3 sm:px-4 lg:col-span-2 lg:h-[4.25rem]',
          // At night the light over the rail goes out.
          me.clock.closing && 'dark',
        )}
      >
        <Link to={HOME} className="shrink-0 rounded-md lg:w-[12.75rem] lg:ps-1">
          <Logo className="hidden lg:inline-flex" />
          <LogoMark className="size-9 lg:hidden" />
          <span className="sr-only lg:hidden">{t('app.name')}</span>
        </Link>
        <MarketClock
          clock={me.clock}
          {...{ event, onPlay, onNextDay }}
          onStartAgain={askStartAgain}
          className="flex-1 sm:flex-none"
        />
        {event && <NextEvent event={event} className="hidden md:inline-flex" />}
        <span className="hidden flex-1 sm:block" />
        <SearchButton onClick={openSearch} className="hidden sm:inline-flex 2xl:w-72" />
        <VisitorMenu {...{ me, stores, onRole, onSignOut }} onStartAgain={askStartAgain} />
      </header>
      <nav
        aria-label={t('frame.navigation')}
        className="sticky top-[4.25rem] hidden h-[calc(100dvh-4.25rem)] overflow-y-auto px-3 py-5 lg:block"
      >
        <NavList waiting={waiting} />
      </nav>
      <div className="min-w-0">
        {offline && (
          <p role="status" className="bg-loss-soft px-4 py-2 text-center text-sm font-medium text-loss">
            {t('frame.offline')}
          </p>
        )}
        <main id="content" tabIndex={-1} className="pb-24 outline-none lg:pb-8">
          {children}
        </main>
      </div>
      <nav
        aria-label={t('frame.navigation')}
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {PHONE_PAGES.map((page) => (
            <li key={page.name}>
              <Link
                to={page.to}
                activeProps={{ 'data-here': 'true' }}
                className="group/tab relative grid min-h-15 content-center justify-items-center gap-0.5 text-xs font-medium text-soft -outline-offset-2 data-here:font-bold data-here:text-ink"
              >
                <span className="relative grid h-7 w-13 place-items-center rounded-[5px] group-data-here/tab:bg-tag group-data-here/tab:text-on-tag">
                  <page.icon aria-hidden className="size-5" />
                  {waiting[page.name] ? (
                    <span className="absolute start-[calc(50%+0.3rem)] -top-1.5 min-w-4.5 rounded-[4px] bg-ink px-1 text-center num text-[0.6875rem] leading-4.5 font-bold text-card ring-2 ring-card">
                      <span aria-hidden>{waiting[page.name]}</span>
                      <span className="sr-only">
                        {t('frame.waiting', { count: waiting[page.name] ?? 0 })}
                      </span>
                    </span>
                  ) : null}
                </span>
                {t(page.words)}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setMore(true);
              }}
              className="relative grid min-h-15 w-full content-center justify-items-center gap-0.5 text-xs font-medium text-soft -outline-offset-2"
            >
              <span className="relative grid h-7 w-13 place-items-center">
                <Ellipsis aria-hidden className="size-5" />
                {others && (
                  <span className="absolute start-[calc(50%+0.45rem)] top-0 size-2.5 rounded-full bg-ink ring-2 ring-card" />
                )}
              </span>
              {t('frame.more')}
            </button>
          </li>
        </ul>
      </nav>
      <Sheet open={more} onOpenChange={setMore} title={t('frame.navigation')}>
        <SearchButton
          onClick={() => {
            setMore(false);
            openSearch();
          }}
          className="mb-5 w-full [&_.sr-only]:not-sr-only"
        />
        <NavList
          waiting={waiting}
          onGo={() => {
            setMore(false);
          }}
        />
      </Sheet>
      <CommandBox
        open={searching}
        onOpenChange={setSearching}
        playing={me.clock.playing}
        {...{ products, onPlay, onNextDay }}
      />
      <Dialog
        open={asking}
        onOpenChange={setAsking}
        title={t('frame.startAgain.ask')}
        description={t('frame.startAgain.why')}
        footer={
          <>
            <Button
              onClick={() => {
                setAsking(false);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button
              look="ink"
              onClick={() => {
                setAsking(false);
                props.onStartAgain();
              }}
            >
              {t('frame.clock.again')}
            </Button>
          </>
        }
      />
    </div>
  );
}
