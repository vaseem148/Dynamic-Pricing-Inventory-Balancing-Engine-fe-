import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '~/i18n';
import { ApiProblem, kindOf } from '~/lib/api/problem';
import { cn } from '~/lib/cn';
import { Button } from './button';

/** A place that is being filled. Give it the size of what will stand there, so that nothing jumps. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      data-loading
      className={cn(
        'block animate-[shimmer_1.6s_linear_infinite] rounded-sm bg-[linear-gradient(100deg,var(--sunken)_35%,var(--rule)_50%,var(--sunken)_65%)] bg-[length:200%_100%]',
        className,
      )}
    />
  );
}

/** Lines of a list that is on its way. */
export function SkeletonRows({ rows = 8, className }: { rows?: number; className?: string }) {
  const t = useT();
  return (
    <div role="status" className={cn('grid', className)}>
      <span className="sr-only">{t('common.loading')}</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-4 border-b border-rule/70 px-5 py-3.5">
          <Skeleton className="h-4 flex-[3]" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </div>
  );
}

type EmptyProps = {
  /** What is so: "Everything is decided." */
  title: ReactNode;
  /** Why, and what comes next: "New proposals come tonight." */
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
  /** The title is the headline of the whole page. */
  wholePage?: boolean;
};

/** Nothing to show, said in a helpful way. The picture is an empty label holder. */
export function Empty({ title, children, action, className, wholePage = false }: EmptyProps) {
  const Title = wholePage ? 'h1' : 'p';
  return (
    <div className={cn('grid justify-items-center gap-3 px-6 py-12 text-center', className)}>
      <span aria-hidden className="grid h-14 w-36 place-items-center rounded-[3px] rail">
        <span className="h-9 w-24 rounded-[3px] border-[1.5px] border-dashed border-field" />
      </span>
      <Title className="mt-1 text-lg font-semibold">{title}</Title>
      {children && <p className="max-w-prose text-soft">{children}</p>}
      {action}
    </div>
  );
}

/** An error in the words of the visitor, for `Failed` and for `toast.failed`. */
export function useProblemText(): (error: unknown) => string {
  const t = useT();
  return (error) => {
    const kind = kindOf(error);
    const problem = error instanceof ApiProblem ? error : undefined;
    if (kind === 'too_often') return t('error.too_often', { count: problem?.waitSeconds ?? 60 });
    if (kind === 'not_valid') return t('error.not_valid', { detail: problem?.message ?? '' });
    return t(`error.${kind}`);
  };
}

type FailedProps = {
  /** What the query threw. */
  error: unknown;
  title?: ReactNode;
  onRetry?: () => void;
  className?: string;
};

/** Something could not be loaded: what happened, and the way out. */
export function Failed({ error, title, onRetry, className }: FailedProps) {
  const t = useT();
  const tell = useProblemText();
  return (
    <div role="alert" className={cn('grid justify-items-center gap-3 px-6 py-12 text-center', className)}>
      <span className="grid size-11 place-items-center rounded-full bg-loss-soft text-loss">
        <TriangleAlert aria-hidden className="size-5" />
      </span>
      <p className="text-lg font-semibold">{title ?? t('error.title')}</p>
      <p className="max-w-prose text-soft">{tell(error)}</p>
      {onRetry && <Button onClick={onRetry}>{t('common.retry')}</Button>}
    </div>
  );
}
