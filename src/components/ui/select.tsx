import { ChevronDown } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '~/lib/cn';
import { inputLook, useFieldProps } from './field';

export type SelectOption = { value: string; label: string; disabled?: boolean };

type Props = Omit<ComponentProps<'select'>, 'children' | 'onChange' | 'value'> & {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  /** For a filter that has no visible label. */
  label?: string;
  /** Stands in front of the choice: "Category". */
  before?: ReactNode;
};

/** One of a list. The select of the browser itself, because on a phone nothing beats it. */
export function Select({ value, onValueChange, options, label, before, className, id, ...rest }: Props) {
  return (
    <span className={cn('relative inline-flex max-w-full items-center', className)}>
      {before && (
        <span aria-hidden className="pointer-events-none absolute start-3 text-sm text-soft">
          {before}
        </span>
      )}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          onValueChange(event.target.value);
        }}
        className={cn(inputLook, 'appearance-none truncate pe-9 font-medium')}
        style={
          before
            ? { paddingInlineStart: `calc(${String(String(before).length)}ch * 0.95 + 1.35rem)` }
            : undefined
        }
        {...useFieldProps({ id })}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute end-3 size-4 text-soft" />
    </span>
  );
}
