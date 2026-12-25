import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { useEffect, useSyncExternalStore, type Ref } from 'react';
import { useT } from '~/i18n';
import { signIn } from '~/lib/api/actions';
import { worthAnotherTry } from '~/lib/api/problem';
import { meQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { hasDeskNote, noteDesk } from '~/lib/desk-note';
import { homeOf, type Role } from '~/lib/rights';
import { Button } from '../ui/button';
import { useProblemText } from '../ui/state';

const ROLES: readonly Role[] = ['manager', 'analyst', 'store', 'viewer'];

/** How often and how long a sleeping service is asked again before the visitor is told that something is wrong. */
const TRIES = 30;
const PAUSE_MS = 3_000;

/** Four ways in. One click, no password: the desk behind it belongs to this visitor only. */
export function Roles({ ref, className }: { ref?: Ref<HTMLElement>; className?: string }) {
  const t = useT();
  const client = useQueryClient();
  const navigate = useNavigate();
  const tell = useProblemText();
  const enter = useMutation({
    ...signIn(client),
    // The free host sleeps when nobody visits: whoever has pressed once does not have to press again.
    retry: (failures, error) => failures < TRIES && worthAnotherTry(error),
    retryDelay: PAUSE_MS,
  });
  const chosen = enter.isPending || enter.isSuccess ? enter.variables.role : undefined;
  const go = (role: Role) => {
    enter.mutate({ role }, { onSuccess: () => void navigate({ href: homeOf(role) }) });
  };
  return (
    <section
      ref={ref}
      id="roles"
      tabIndex={-1}
      aria-labelledby="roles-title"
      className={cn('grid scroll-mt-24 content-start gap-3 outline-none', className)}
    >
      {chosen === undefined && <Back />}
      <h2 id="roles-title" className="text-lg">
        {t('welcome.roles')}
      </h2>
      <ul className="grid gap-2 sm:max-lg:grid-cols-2">
        {ROLES.map((role) => (
          <li key={role} className="grid">
            <button
              type="button"
              disabled={chosen !== undefined && chosen !== role}
              aria-busy={chosen === role || undefined}
              onClick={() => {
                if (chosen === undefined) go(role);
              }}
              className={cn(
                'group/role flex min-h-15 w-full items-center gap-4 rounded-md px-4 py-2 text-start transition-[background-color,box-shadow,transform] duration-100 active:translate-y-px disabled:opacity-45',
                role === 'manager'
                  ? 'bg-tag text-on-tag shadow-[inset_0_-3px_0_rgb(0_0_0/0.2)] hover:bg-tag-deep'
                  : 'bg-card ring-1 ring-rule ring-inset hover:ring-2 hover:ring-ink',
              )}
            >
              <span className="grid flex-1">
                <span className="text-[1.0625rem] leading-snug font-bold [font-stretch:108%]">
                  {t(`terms.role.${role}`)}
                </span>
                <span className={cn('text-sm leading-snug', role !== 'manager' && 'text-soft')}>
                  {t(`frame.role.${role}`)}
                </span>
              </span>
              {chosen === role ? (
                <LoaderCircle aria-hidden className="size-5 animate-spin" />
              ) : (
                <ArrowRight
                  aria-hidden
                  className="size-5 transition-transform group-hover/role:translate-x-1 rtl:-scale-x-100 rtl:group-hover/role:-translate-x-1"
                />
              )}
            </button>
          </li>
        ))}
      </ul>
      <p
        role="status"
        className={cn(
          'max-w-[62ch] text-sm text-soft',
          enter.isError && 'font-medium text-loss',
          enter.isPending && enter.failureCount > 0 && 'font-medium text-ink',
        )}
      >
        {enter.isError
          ? tell(enter.error)
          : enter.failureCount > 0
            ? t('welcome.waking')
            : t('welcome.roles.hint')}
      </p>
    </section>
  );
}

const never = () => () => undefined;

/** Whoever comes back within two days finds the desk as it was. */
function Back() {
  const t = useT();
  const navigate = useNavigate();
  // Asked for in the browser only, so that the first page never waits for a service that sleeps, and only if there was one.
  const noted = useSyncExternalStore(never, hasDeskNote, () => false);
  const { data: me } = useQuery({ ...meQuery, retry: false, enabled: noted });
  useEffect(() => {
    if (me === null) noteDesk(false); // its two days are over
  }, [me]);
  if (!me) return null;
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-ink px-4 py-3 text-card">
      <p className="min-w-0 flex-1">
        {t('welcome.back', {
          name: me.name,
          day: t('frame.clock.day', {
            day: String(me.clock.day_number + 1),
            days: String(me.clock.last_day_number + 1),
          }),
        })}
      </p>
      <Button look="tag" size="sm" onClick={() => void navigate({ href: homeOf(me.role) })}>
        {t('welcome.back.go')}
      </Button>
    </div>
  );
}
