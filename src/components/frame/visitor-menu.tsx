import { useLocation } from '@tanstack/react-router';
import { Languages, LogOut, Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { useLocale, useT } from '~/i18n';
import { switchHref } from '~/i18n/locale';
import type { components } from '~/lib/api/schema';
import type { Me, Role } from '~/lib/rights';
import { cn } from '~/lib/cn';
import { Menu, MenuChoice, MenuHeading, MenuItem, MenuLine } from '../ui/menu';
import { Select } from '../ui/select';
import { setTheme, useTheme, type Theme } from './theme';

type Store = components['schemas']['Store'];

export const ROLES: readonly Role[] = ['manager', 'analyst', 'store', 'viewer'];

/** The first letters of a name, as on a name badge. */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .slice(0, 2)
    .join('');

type Props = {
  me: Me;
  stores: readonly Store[];
  onRole: (role: Role, storeId?: number) => void;
  onStartAgain: () => void;
  onSignOut: () => void;
};

/** Who is looking, and what belongs to the visitor: role, store, language, light or dark, the end of the visit. */
export function VisitorMenu({ me, stores, onRole, onStartAgain, onSignOut }: Props) {
  const t = useT();
  return (
    <Menu
      label={t('frame.menu')}
      trigger={
        <button
          type="button"
          className="flex min-h-11 items-center gap-2.5 rounded-md bg-card/0 px-1.5 text-start hover:bg-card/70 data-[state=open]:bg-card"
        >
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-[5px] bg-ink text-sm font-bold text-card [font-stretch:86%]"
          >
            {initials(me.name)}
          </span>
          <span className="sr-only leading-tight xl:not-sr-only xl:grid">
            <span className="font-semibold">{me.name}</span>{' '}
            <span className="text-[0.8125rem] text-soft">{t(`terms.role.${me.role}`)}</span>
          </span>
        </button>
      }
    >
      <VisitorChoices {...{ me, stores, onRole, onStartAgain, onSignOut }} />
    </Menu>
  );
}

function VisitorChoices({ me, stores, onRole, onStartAgain, onSignOut }: Props) {
  const t = useT();
  const locale = useLocale();
  const theme = useTheme();
  const other = locale === 'en' ? 'ar' : 'en';
  const href = switchHref(useLocation({ select: (here) => here.href }), other);
  const icons = { light: Sun, dark: Moon, system: Monitor } as const;
  return (
    <div className="w-72">
      <MenuHeading>{t('frame.role')}</MenuHeading>
      <MenuChoice
        value={me.role}
        onValueChange={(role: Role) => {
          onRole(role);
        }}
        options={ROLES.map((role) => ({
          value: role,
          label: t(`terms.role.${role}`),
          hint: t(`frame.role.${role}`),
        }))}
      />
      {me.role === 'store' && (
        <div
          className="px-2.5 py-2"
          onKeyDown={(event) => {
            event.stopPropagation(); // the menu would take the letters for a search among its items
          }}
        >
          <Select
            label={t('frame.store')}
            value={String(me.store_id ?? '')}
            onValueChange={(id) => {
              onRole('store', Number(id));
            }}
            options={stores.map((store) => ({ value: String(store.id), label: store.name[locale] }))}
            className="w-full"
          />
        </div>
      )}
      <MenuLine />
      <MenuHeading>{t('frame.theme')}</MenuHeading>
      <MenuChoice
        value={theme}
        onValueChange={(next: Theme) => {
          setTheme(next);
        }}
        options={(['light', 'dark', 'system'] as const).map((one) => {
          const Icon = icons[one];
          return { value: one, label: t(`frame.theme.${one}`), icon: <Icon aria-hidden /> };
        })}
      />
      <MenuLine />
      <MenuItem asChild>
        <a href={href} hrefLang={other} lang={other}>
          <Languages aria-hidden />
          {t('language.switch')}
        </a>
      </MenuItem>
      <MenuItem onSelect={onStartAgain}>
        <RotateCcw aria-hidden />
        {t('frame.startAgain')}
      </MenuItem>
      <MenuItem onSelect={onSignOut} className={cn('text-loss')}>
        <LogOut aria-hidden className="rtl:-scale-x-100" />
        {t('frame.signOut')}
      </MenuItem>
    </div>
  );
}
