import { Command } from 'cmdk';
import { useNavigate } from '@tanstack/react-router';
import { Languages, Moon, Pause, Play, Search, SkipForward, Sun } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocale, useT } from '~/i18n';
import { switchHref } from '~/i18n/locale';
import { cn } from '~/lib/cn';
import { PAGES } from './pages';
import { setTheme, useIsDark } from './theme';

export type Findable = { id: number; name: string; detail: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Loaded when the box opens for the first time. */
  products: readonly Findable[];
  playing: boolean;
  onPlay: (playing: boolean) => void;
  onNextDay: () => void;
};

/** Ctrl+K, or ⌘K, from everywhere. */
export function useCommandKey(open: () => void) {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      open();
    };
    window.addEventListener('keydown', listen);
    return () => {
      window.removeEventListener('keydown', listen);
    };
  }, [open]);
}

const HEADING =
  '[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-soft';

function Item({ value, onSelect, children }: { value: string; onSelect: () => void; children: ReactNode }) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex min-h-10 cursor-pointer items-center gap-3 rounded-[5px] px-2.5 data-[selected=true]:bg-tag data-[selected=true]:text-on-tag pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0"
    >
      {children}
    </Command.Item>
  );
}

/** Goes to a product or a page, or does something, with a few letters. */
export function CommandBox({ open, onOpenChange, products, playing, onPlay, onNextDay }: Props) {
  const t = useT();
  const locale = useLocale();
  const navigate = useNavigate();
  const dark = useIsDark();
  const [words, setWords] = useState('');
  const run = (action: () => void) => () => {
    onOpenChange(false);
    setWords('');
    action();
  };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(16_21_27/0.45)] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed start-1/2 top-[max(1rem,12dvh)] z-50 w-[min(38rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-lg bg-card shadow-float data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 rtl:translate-x-1/2">
          <Dialog.Title className="sr-only">{t('frame.search')}</Dialog.Title>
          <Dialog.Description className="sr-only">{t('frame.search')}</Dialog.Description>
          <Command loop label={t('frame.search')}>
            <div className="flex items-center gap-3 border-b px-4">
              <Search aria-hidden className="size-5 text-soft" />
              <Command.Input
                value={words}
                onValueChange={setWords}
                placeholder={t('frame.search')}
                className="min-h-14 flex-1 bg-transparent text-base outline-none placeholder:text-soft"
              />
              <kbd className="hidden rounded-[4px] px-1.5 text-xs text-soft ring-1 ring-rule sm:inline">
                Esc
              </kbd>
            </div>
            <Command.List className="max-h-[min(24rem,60dvh)] overflow-y-auto overscroll-contain p-1.5">
              <Command.Empty className="px-4 py-8 text-center text-soft">
                {t('frame.search.empty')}
              </Command.Empty>
              <Command.Group heading={t('frame.search.pages')} className={HEADING}>
                {PAGES.flatMap((group) => group.pages).map((page) => (
                  <Item
                    key={page.name}
                    value={`${t(page.words)} ${page.name}`}
                    onSelect={run(() => void navigate({ to: page.to }))}
                  >
                    <page.icon aria-hidden />
                    {t(page.words)}
                  </Item>
                ))}
              </Command.Group>
              {words.length > 1 && (
                <Command.Group heading={t('frame.search.products')} className={HEADING}>
                  {products.map((product) => (
                    <Item
                      key={product.id}
                      value={`${product.name} ${product.detail} ${String(product.id)}`}
                      onSelect={run(
                        () => void navigate({ to: '/products/$id', params: { id: String(product.id) } }),
                      )}
                    >
                      <span className="flex-1 truncate">{product.name}</span>
                      <span className="truncate text-[0.8125rem] opacity-75">{product.detail}</span>
                    </Item>
                  ))}
                </Command.Group>
              )}
              <Command.Group heading={t('frame.search.actions')} className={HEADING}>
                <Item value={`${t('frame.clock.next')} next day`} onSelect={run(onNextDay)}>
                  <SkipForward aria-hidden className="rtl:-scale-x-100" />
                  {t('frame.clock.next')}
                </Item>
                <Item
                  value={`${t(playing ? 'frame.clock.stop' : 'frame.clock.play')} play stop`}
                  onSelect={run(() => {
                    onPlay(!playing);
                  })}
                >
                  {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
                  {t(playing ? 'frame.clock.stop' : 'frame.clock.play')}
                </Item>
                <Item
                  value={`${t(dark ? 'frame.theme.light' : 'frame.theme.dark')} theme`}
                  onSelect={run(() => {
                    setTheme(dark ? 'light' : 'dark');
                  })}
                >
                  {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
                  {t(dark ? 'frame.theme.light' : 'frame.theme.dark')}
                </Item>
                <Item
                  value="العربية English language"
                  onSelect={run(() => {
                    const here = window.location.pathname + window.location.search;
                    window.location.assign(switchHref(here, locale === 'en' ? 'ar' : 'en'));
                  })}
                >
                  <Languages aria-hidden />
                  <span lang={locale === 'en' ? 'ar' : 'en'}>{t('language.switch')}</span>
                </Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The box in the header that opens the search. It looks like an input and says its key. */
export function SearchButton({ onClick, className }: { onClick: () => void; className?: string }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-keyshortcuts="Control+K Meta+K"
      className={cn(
        'inline-flex min-h-10 items-center gap-2.5 rounded-md bg-card/60 px-3 text-soft ring-1 ring-field/60 ring-inset hover:bg-card hover:text-ink pointer-coarse:min-h-11',
        className,
      )}
    >
      <Search aria-hidden className="size-4" />
      <span className="hidden flex-1 truncate text-start 2xl:inline">{t('frame.search')}</span>
      <span className="hidden flex-1 text-start xl:inline 2xl:hidden">{t('frame.search.short')}</span>
      <span className="sr-only xl:hidden">{t('frame.search')}</span>
      <kbd className="hidden rounded-[4px] bg-card px-1.5 text-xs leading-5 ring-1 ring-rule xl:inline">
        Ctrl K
      </kbd>
    </button>
  );
}
