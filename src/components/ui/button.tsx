import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '~/lib/cn';

const button = cva(
  cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-100 select-none',
    'active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-busy:pointer-events-none',
    '[&_svg]:shrink-0',
  ),
  {
    variants: {
      look: {
        /** The one thing to do on this page. At most one per view. */
        tag: 'bg-tag text-on-tag shadow-[inset_0_-2px_0_rgb(0_0_0/0.2)] hover:bg-tag-deep',
        /** The main action of a dialog or a panel, when the yellow one is already taken. */
        ink: 'bg-ink text-card hover:bg-ink/85',
        /** Everything else. */
        plain: 'border border-field bg-card text-ink hover:bg-sunken',
        /** Inside rows and tool bars. */
        quiet: 'text-ink hover:bg-sunken',
        /** What cannot be undone, or stops something. */
        loss: 'border border-loss bg-card text-loss hover:bg-loss-soft',
      },
      size: {
        sm: 'min-h-8 px-3 text-sm pointer-coarse:min-h-11',
        md: 'min-h-10 px-4 pointer-coarse:min-h-11',
        lg: 'min-h-12 px-6 text-base',
        icon: 'size-10 pointer-coarse:size-11',
        'icon-sm': 'size-8 pointer-coarse:size-11',
      },
    },
    defaultVariants: { look: 'plain', size: 'md' },
  },
);

export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof button> & {
    /** Renders the child (a link) with the look of a button. */
    asChild?: boolean;
    /** Something is on its way: a small wheel, and no second click. */
    busy?: boolean;
  };

export function Button({ look, size, asChild, busy = false, className, children, ...rest }: ButtonProps) {
  if (asChild) {
    return (
      <Slot.Root className={cn(button({ look, size }), className)} {...rest}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      type="button"
      aria-busy={busy || undefined}
      className={cn(button({ look, size }), className)}
      {...rest}
    >
      {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
