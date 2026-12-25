import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '~/lib/cn';

const chip = cva(
  'inline-flex max-w-full items-center gap-1.5 rounded-sm px-2 py-0.5 text-[0.8125rem] leading-5 font-medium [&_svg]:size-3.5 [&_svg]:shrink-0',
  {
    variants: {
      tone: {
        plain: 'bg-sunken text-ink',
        line: 'text-soft ring-1 ring-rule ring-inset',
        tag: 'bg-tag text-on-tag',
        mark: 'bg-mark-soft text-mark',
        gain: 'bg-gain-soft text-gain',
        loss: 'bg-loss-soft text-loss',
        rival: 'bg-rival-soft text-rival',
      },
    },
    defaultVariants: { tone: 'plain' },
  },
);

type Props = ComponentProps<'span'> & VariantProps<typeof chip> & { icon?: ReactNode };

/** A state or a kind, in one or two words. Never something to press: that is a Button or a Segmented. */
export function Chip({ tone, icon, className, children, ...rest }: Props) {
  return (
    <span className={cn(chip({ tone }), className)} {...rest}>
      {icon}
      <span className="truncate">{children}</span>
    </span>
  );
}
