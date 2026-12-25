import { CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { Toaster as Sonner, toast as send } from 'sonner';

type Extra = {
  description?: string;
  /** The way back: "Undo". */
  action?: { label: string; onClick: () => void };
};

const options = ({ description, action }: Extra) => ({
  ...(description ? { description } : {}),
  ...(action ? { action, duration: 10_000 } : {}),
});

/** What just happened, in one sentence. Not for errors of a form: those stand at the field. */
export const toast = {
  done: (message: string, extra: Extra = {}) =>
    send(message, { icon: <CircleCheck aria-hidden className="size-5 text-tag" />, ...options(extra) }),
  info: (message: string, extra: Extra = {}) =>
    send(message, { icon: <Info aria-hidden className="size-5" />, ...options(extra) }),
  failed: (message: string, extra: Extra = {}) =>
    send(message, {
      icon: <TriangleAlert aria-hidden className="size-5 text-[#f29bc0]" />,
      duration: 8_000,
      ...options(extra),
    }),
};

/** Once, in the root of the site. Black in both themes, so that nobody misses it. */
export function Toaster({ dir }: { dir: 'ltr' | 'rtl' }) {
  return (
    <Sonner
      dir={dir}
      position="bottom-center"
      offset={24}
      mobileOffset={{ bottom: 84 }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-(--width) items-center gap-3 rounded-lg bg-[#10151b] px-4 py-3 text-[0.9375rem] text-[#eef2f6] shadow-float ring-1 ring-white/10 font-sans',
          title: 'font-medium leading-snug',
          description: 'text-sm text-[#a5b1be]',
          content: 'grid flex-1 gap-0.5',
          actionButton: 'ms-auto min-h-9 shrink-0 rounded-md bg-tag px-3 text-sm font-semibold text-on-tag',
        },
      }}
    />
  );
}
