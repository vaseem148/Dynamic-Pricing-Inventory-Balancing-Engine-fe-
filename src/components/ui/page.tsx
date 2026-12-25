import type { ComponentProps, ReactNode } from 'react';
import { cn } from '~/lib/cn';

/** The room of a page inside the frame: 16 px from the edges on a phone, 32 px on a laptop, never wider than 1440 px. */
export function Page({ className, ...rest }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'mx-auto grid w-full max-w-[90rem] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8',
        className,
      )}
      {...rest}
    />
  );
}

type HeadProps = {
  title: ReactNode;
  /** What people do here, in one sentence. */
  children?: ReactNode;
  /** The buttons of the page, the yellow one last. */
  actions?: ReactNode;
  className?: string;
};

export function PageHead({ title, children, actions, className }: HeadProps) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="grid gap-1.5">
        <h1 className="text-[1.75rem] sm:text-4xl">{title}</h1>
        {children && <p className="max-w-[68ch] text-soft sm:text-base">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

type PanelProps = Omit<ComponentProps<'section'>, 'title'> & {
  title?: ReactNode;
  /** One sentence that says how to read what is below. */
  hint?: ReactNode;
  actions?: ReactNode;
  /** The content goes to the edges: tables, lists, maps. */
  flush?: boolean;
};

/** A white sheet with a title. Do not put one into another. */
export function Panel({ title, hint, actions, flush = false, className, children, ...rest }: PanelProps) {
  return (
    <section className={cn('min-w-0 rounded-lg bg-card ring-1 ring-rule', className)} {...rest}>
      {(title ?? actions) && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 pb-3 sm:px-5">
          <div className="grid gap-0.5">
            <h2 className="text-[1.0625rem] leading-snug">{title}</h2>
            {hint && <p className="max-w-[72ch] text-sm text-soft">{hint}</p>}
          </div>
          {actions}
        </header>
      )}
      <div
        className={cn(!flush && 'px-4 pb-4 sm:px-5 sm:pb-5', !flush && !title && !actions && 'pt-4 sm:pt-5')}
      >
        {children}
      </div>
    </section>
  );
}

type FactProps = { label: ReactNode; children: ReactNode; hint?: ReactNode; className?: string };

/** One number with its name, in a row of two to four, without boxes around them. */
export function Fact({ label, children, hint, className }: FactProps) {
  return (
    <div className={cn('grid content-start gap-1', className)}>
      <dt className="text-sm text-soft">{label}</dt>
      <dd className="grid gap-1">
        <span className="text-[1.75rem] figure">{children}</span>
        {hint && <span className="text-sm text-soft">{hint}</span>}
      </dd>
    </div>
  );
}

/** The room for several Facts. */
export function Facts({ className, ...rest }: ComponentProps<'dl'>) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]',
        className,
      )}
      {...rest}
    />
  );
}
