import { Check } from 'lucide-react';
import { DropdownMenu, Popover as Pop } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '~/lib/cn';

const panel =
  'z-50 rounded-lg bg-card p-1.5 shadow-float ring-1 ring-rule data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95';

type MenuProps = { trigger: ReactNode; children: ReactNode; align?: 'start' | 'end'; label?: string };

/** Actions that do not need a place of their own on the page. */
export function Menu({ trigger, children, align = 'end', label }: MenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={6}
          collisionPadding={8}
          aria-label={label}
          className={cn(
            panel,
            'max-h-(--radix-dropdown-menu-content-available-height) min-w-56 overflow-y-auto',
          )}
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const item =
  'flex min-h-9 w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 outline-none select-none data-disabled:opacity-45 data-highlighted:bg-sunken pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0';

export function MenuItem({ className, ...rest }: ComponentProps<typeof DropdownMenu.Item>) {
  return <DropdownMenu.Item className={cn(item, className)} {...rest} />;
}

export function MenuHeading({ className, ...rest }: ComponentProps<typeof DropdownMenu.Label>) {
  return (
    <DropdownMenu.Label
      className={cn('px-2.5 pt-2 pb-1 text-xs font-semibold text-soft', className)}
      {...rest}
    />
  );
}

export function MenuLine() {
  return <DropdownMenu.Separator className="my-1.5 h-px bg-rule" />;
}

type ChoiceProps<Value extends string> = {
  value: Value;
  onValueChange: (value: Value) => void;
  options: readonly { value: Value; label: ReactNode; hint?: ReactNode; icon?: ReactNode }[];
};

/** One of a few, inside a menu: the role, the theme. */
export function MenuChoice<Value extends string>({ value, onValueChange, options }: ChoiceProps<Value>) {
  return (
    <DropdownMenu.RadioGroup
      value={value}
      onValueChange={(next) => {
        onValueChange(next as Value);
      }}
    >
      {options.map((option) => (
        <DropdownMenu.RadioItem key={option.value} value={option.value} className={item}>
          {option.icon}
          <span className="grid flex-1">
            <span className="font-medium">{option.label}</span>
            {option.hint && <span className="text-[0.8125rem] leading-snug text-soft">{option.hint}</span>}
          </span>
          <DropdownMenu.ItemIndicator>
            <Check aria-hidden strokeWidth={2.6} />
          </DropdownMenu.ItemIndicator>
        </DropdownMenu.RadioItem>
      ))}
    </DropdownMenu.RadioGroup>
  );
}

type PopoverProps = {
  trigger: ReactNode;
  children: ReactNode;
  align?: 'start' | 'center' | 'end';
  className?: string;
};

/** A small panel that hangs from a button: more filters, an explanation with a picture. */
export function Popover({ trigger, children, align = 'start', className }: PopoverProps) {
  return (
    <Pop.Root>
      <Pop.Trigger asChild>{trigger}</Pop.Trigger>
      <Pop.Portal>
        <Pop.Content
          align={align}
          sideOffset={6}
          collisionPadding={12}
          className={cn(panel, 'max-w-[min(24rem,calc(100vw-1.5rem))] p-4', className)}
        >
          {children}
        </Pop.Content>
      </Pop.Portal>
    </Pop.Root>
  );
}
