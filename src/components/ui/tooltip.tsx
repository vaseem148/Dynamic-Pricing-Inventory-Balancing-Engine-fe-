import { Tooltip as Radix } from 'radix-ui';
import type { ReactNode } from 'react';

export const TipProvider = Radix.Provider;

/** A few words for an icon or a short form. Nothing that somebody has to know: on a phone it is hard to find. */
export function Tip({
  text,
  children,
  side = 'top',
}: {
  text: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
}) {
  return (
    <Radix.Root>
      <Radix.Trigger asChild>{children}</Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-w-72 rounded-md bg-[#10151b] px-2.5 py-1.5 text-[0.8125rem] leading-snug text-[#eef2f6] shadow-float data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0"
        >
          {text}
          <Radix.Arrow className="fill-[#10151b]" />
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
