import { Check, Minus } from 'lucide-react';
import { Checkbox as Box, Slider as Slide, Switch as Toggle, ToggleGroup } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '~/lib/cn';
import { useFieldProps } from './field';

/** The tick in front of a row. `checked="indeterminate"` when only some are chosen. The hit area is larger than the box. */
export function Checkbox({ className, id, ...rest }: ComponentProps<typeof Box.Root>) {
  return (
    <Box.Root
      className={cn(
        'group relative grid size-5 shrink-0 place-items-center rounded-[4px] border-[1.5px] border-field bg-card text-card',
        'before:absolute before:-inset-3 before:content-[""] hover:border-ink disabled:opacity-45',
        'data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=indeterminate]:border-ink data-[state=indeterminate]:bg-ink',
        className,
      )}
      {...useFieldProps({ id })}
      {...rest}
    >
      <Box.Indicator>
        <Check aria-hidden strokeWidth={3.2} className="size-3.5 group-data-[state=indeterminate]:hidden" />
        <Minus
          aria-hidden
          strokeWidth={3.2}
          className="hidden size-3.5 group-data-[state=indeterminate]:block"
        />
      </Box.Indicator>
    </Box.Root>
  );
}

/** On or off, at once. */
export function Switch({ className, id, ...rest }: ComponentProps<typeof Toggle.Root>) {
  return (
    <Toggle.Root
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-[1.5px] border-field bg-sunken transition-colors',
        'before:absolute before:-inset-2.5 before:content-[""] disabled:opacity-45 data-[state=checked]:border-ink data-[state=checked]:bg-ink',
        className,
      )}
      {...useFieldProps({ id })}
      {...rest}
    >
      <Toggle.Thumb className="block size-4 translate-x-[3px] rounded-full bg-field transition-transform data-[state=checked]:translate-x-[21px] data-[state=checked]:bg-tag rtl:-translate-x-[3px] rtl:data-[state=checked]:-translate-x-[21px] dark:data-[state=checked]:bg-card" />
    </Toggle.Root>
  );
}

/** A number between two ends, for the rules. Say the value next to it, in words. */
export function Slider({
  className,
  'aria-label': label,
  'aria-valuetext': words,
  ...rest
}: ComponentProps<typeof Slide.Root>) {
  return (
    <Slide.Root
      className={cn('relative flex h-11 w-full touch-none items-center select-none', className)}
      {...rest}
    >
      <Slide.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-sunken ring-1 ring-rule ring-inset">
        <Slide.Range className="absolute h-full bg-ink" />
      </Slide.Track>
      <Slide.Thumb
        aria-label={label}
        aria-valuetext={words}
        className="block size-6 rounded-full border-2 border-ink bg-tag shadow-label transition-transform hover:scale-110"
      />
    </Slide.Root>
  );
}

export type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
  icon?: ReactNode;
  count?: number;
};

type SegmentedProps<Value extends string> = {
  label: string;
  value: Value;
  onValueChange: (value: Value) => void;
  options: readonly SegmentedOption<Value>[];
  /** Only the icons, with the words as their names. */
  iconsOnly?: boolean;
  className?: string;
};

/** Two to five ways to look at the same thing. More than five: a Select. */
export function Segmented<Value extends string>({
  label,
  value,
  onValueChange,
  options,
  iconsOnly = false,
  className,
}: SegmentedProps<Value>) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as Value);
      }}
      className={cn(
        'no-scrollbar inline-flex max-w-full gap-0.5 overflow-x-auto rounded-md bg-sunken p-1',
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          aria-label={iconsOnly ? option.label : undefined}
          className={cn(
            'inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-[5px] px-3 text-sm font-medium whitespace-nowrap text-soft hover:text-ink pointer-coarse:min-h-10',
            'data-[state=on]:bg-card data-[state=on]:font-semibold data-[state=on]:text-ink data-[state=on]:shadow-[0_1px_2px_rgb(16_21_27/0.18)]',
            iconsOnly && 'px-2',
          )}
        >
          {option.icon}
          {!iconsOnly && option.label}
          {option.count !== undefined && <span className="num text-soft">{option.count}</span>}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
