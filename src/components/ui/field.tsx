import { Search } from 'lucide-react';
import { createContext, use, useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '~/lib/cn';

type Ids = { id: string; describedBy: string | undefined; invalid: boolean };
const FieldContext = createContext<Ids | null>(null);

/** What an input inside a Field has to carry, so that its label, its hint and its error belong to it. */
export function useFieldProps(own: { id?: string | undefined }) {
  const field = use(FieldContext);
  return {
    id: own.id ?? field?.id,
    'aria-describedby': field?.describedBy,
    'aria-invalid': field?.invalid ? true : undefined,
  };
}

type FieldProps = {
  label: ReactNode;
  /** One sentence: what it means, or what it may be. */
  hint?: ReactNode;
  /** What is wrong and how to put it right. Takes the place of the hint. */
  error?: ReactNode;
  /** The label is there for screen readers only. */
  quiet?: boolean;
  className?: string;
  children: ReactNode;
};

/** Label, input, and a sentence below it. */
export function Field({ label, hint, error, quiet = false, className, children }: FieldProps) {
  const id = useId();
  const below = `${id}-below`;
  const hasBelow = Boolean(error ?? hint);
  return (
    <FieldContext value={{ id, describedBy: hasBelow ? below : undefined, invalid: Boolean(error) }}>
      <div className={cn('grid content-start gap-1.5', className)}>
        <label htmlFor={id} className={cn('text-sm font-semibold', quiet && 'sr-only')}>
          {label}
        </label>
        {children}
        {hasBelow && (
          <p id={below} className={cn('text-[0.8125rem]', error ? 'font-medium text-loss' : 'text-soft')}>
            {error ?? hint}
          </p>
        )}
      </div>
    </FieldContext>
  );
}

export const inputLook = cn(
  'min-h-10 w-full rounded-md border border-field bg-card px-3 text-ink placeholder:text-soft pointer-coarse:min-h-11 pointer-coarse:text-base',
  'hover:border-ink disabled:opacity-50 aria-invalid:border-loss',
);

export function Input({ className, id, ...rest }: ComponentProps<'input'>) {
  return <input className={cn(inputLook, className)} {...useFieldProps({ id })} {...rest} />;
}

export function Textarea({ className, id, ...rest }: ComponentProps<'textarea'>) {
  return (
    <textarea rows={3} className={cn(inputLook, 'py-2', className)} {...useFieldProps({ id })} {...rest} />
  );
}

type AffixProps = ComponentProps<'input'> & { before?: ReactNode; after?: ReactNode };

/** An input with its unit beside it: AED in front, % or days behind. */
export function UnitInput({ before, after, className, id, ...rest }: AffixProps) {
  return (
    <span
      className={cn(
        inputLook,
        'inline-flex items-center gap-2 focus-within:outline-[2.5px] focus-within:outline-offset-2 focus-within:outline-focus has-aria-invalid:border-loss',
        className,
      )}
    >
      {before && <span className="shrink-0 text-soft">{before}</span>}
      <input
        className="min-w-0 flex-1 bg-transparent num font-semibold outline-none"
        {...useFieldProps({ id })}
        {...rest}
      />
      {after && <span className="shrink-0 text-soft">{after}</span>}
    </span>
  );
}

/** The search box of a list. */
export function SearchInput({ className, label, ...rest }: ComponentProps<'input'> & { label: string }) {
  return (
    <span className={cn('relative block', className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-soft"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className={cn(inputLook, 'ps-9')}
        {...rest}
      />
    </span>
  );
}
