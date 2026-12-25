import { Tabs as Radix } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '~/lib/cn';

type Props<Value extends string> = {
  label: string;
  value: Value;
  onValueChange: (value: Value) => void;
  tabs: readonly { value: Value; label: ReactNode; count?: number }[];
  children: ReactNode;
  className?: string;
};

/** Parts of one page that are not needed at the same time. Each part is a TabPanel. */
export function Tabs<Value extends string>({
  label,
  value,
  onValueChange,
  tabs,
  children,
  className,
}: Props<Value>) {
  return (
    <Radix.Root
      value={value}
      onValueChange={(next) => {
        onValueChange(next as Value);
      }}
      className={className}
    >
      <Radix.List aria-label={label} className="no-scrollbar flex gap-6 overflow-x-auto border-b">
        {tabs.map((tab) => (
          <Radix.Trigger
            key={tab.value}
            value={tab.value}
            className={cn(
              'relative inline-flex min-h-11 shrink-0 items-center gap-2 font-medium whitespace-nowrap text-soft -outline-offset-2 hover:text-ink',
              'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t-[2px] data-[state=active]:font-semibold data-[state=active]:text-ink data-[state=active]:after:bg-ink',
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="rounded-sm bg-sunken px-1.5 num text-[0.8125rem] leading-5 text-ink">
                {tab.count}
              </span>
            )}
          </Radix.Trigger>
        ))}
      </Radix.List>
      {children}
    </Radix.Root>
  );
}

export function TabPanel({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Radix.Content value={value} className={cn('pt-5', className)}>
      {children}
    </Radix.Content>
  );
}
