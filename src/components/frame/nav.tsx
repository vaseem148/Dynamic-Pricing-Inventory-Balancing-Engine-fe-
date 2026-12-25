import { Link } from '@tanstack/react-router';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { PAGES, type PageLink, type Waiting } from './pages';

type ItemProps = { page: PageLink; waiting?: number | undefined; onGo?: (() => void) | undefined };

function NavItem({ page, waiting, onGo }: ItemProps) {
  const t = useT();
  const Icon = page.icon;
  return (
    <li>
      <Link
        to={page.to}
        {...(onGo ? { onClick: onGo } : {})}
        activeProps={{ 'data-here': 'true' }}
        className={cn(
          'group/nav relative flex min-h-9 items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium text-soft hover:bg-card/70 hover:text-ink pointer-coarse:min-h-11',
          'data-here:bg-card data-here:font-bold data-here:text-ink data-here:shadow-[0_1px_2px_rgb(16_21_27/0.12)] data-here:ring-1 data-here:ring-rule',
        )}
      >
        <Icon aria-hidden className="size-[1.125rem] shrink-0 group-data-here/nav:text-ink" />
        <span className="flex-1 truncate">{t(page.words)}</span>
        {waiting ? (
          <span className="min-w-6 rounded-[4px] bg-tag px-1.5 text-center num text-[0.8125rem] leading-5 font-bold text-on-tag">
            <span aria-hidden>{waiting}</span>
            <span className="sr-only">{t('frame.waiting', { count: waiting })}</span>
          </span>
        ) : null}
      </Link>
    </li>
  );
}

type Props = { waiting: Waiting; onGo?: () => void; className?: string };

/** All pages in their four groups: the side of a laptop, and the sheet behind "More" on a phone. */
export function NavList({ waiting, onGo, className }: Props) {
  const t = useT();
  return (
    <div className={cn('grid content-start gap-5', className)}>
      {PAGES.map((group) => (
        <div key={group.words} className="grid gap-1">
          <p className="px-3 text-xs font-semibold text-soft">{t(group.words)}</p>
          <ul className="grid gap-0.5">
            {group.pages.map((page) => (
              <NavItem key={page.name} page={page} waiting={waiting[page.name]} onGo={onGo} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
