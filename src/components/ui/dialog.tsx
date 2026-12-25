import { X } from 'lucide-react';
import { Dialog as Box } from 'radix-ui';
import { useRef, type ReactNode } from 'react';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { Button } from './button';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** One sentence below the title. */
  description?: ReactNode;
  children?: ReactNode;
  /** The buttons. The main one last. */
  footer?: ReactNode;
  className?: string;
};

const veil =
  'fixed inset-0 z-50 bg-[rgb(16_21_27/0.45)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0';

function CloseButton() {
  const t = useT();
  return (
    <Box.Close asChild>
      <Button look="quiet" size="icon" aria-label={t('common.close')} className="-me-2 -mt-1.5 shrink-0">
        <X aria-hidden className="size-5" />
      </Button>
    </Box.Close>
  );
}

function Head({ title, description }: Pick<Props, 'title' | 'description'>) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="grid gap-1">
        <Box.Title className="text-lg">{title}</Box.Title>
        {description ? (
          <Box.Description className="text-soft">{description}</Box.Description>
        ) : (
          <Box.Description className="sr-only">{title}</Box.Description>
        )}
      </div>
      <CloseButton />
    </div>
  );
}

/** Our dialogs are opened by state and not by a button inside them, so Radix does not know where the focus came from.
 *  Without this it would fall to the top of the page when the dialog closes. */
function useFocusBack() {
  const before = useRef<Element | null>(null);
  return {
    onOpenAutoFocus: (event: Event) => {
      before.current = document.activeElement;
      // `data-autofocus` instead of `autoFocus`: that one would take the focus before we have seen where it was.
      const first = (event.currentTarget as Element).querySelector<HTMLElement>('[data-autofocus]');
      if (!first) return;
      event.preventDefault();
      first.focus();
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      if (before.current instanceof HTMLElement) before.current.focus({ preventScroll: true });
    },
  };
}

/** A question in the middle of the page: "Take this price back?". For more than a question use a Sheet. */
export function Dialog({ open, onOpenChange, title, description, children, footer, className }: Props) {
  const focus = useFocusBack();
  return (
    <Box.Root open={open} onOpenChange={onOpenChange}>
      <Box.Portal>
        <Box.Overlay className={veil} />
        <Box.Content
          {...focus}
          className={cn(
            'fixed start-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto rounded-lg bg-card p-5 shadow-float rtl:translate-x-1/2',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            className,
          )}
        >
          <Head title={title} description={description} />
          {children}
          {footer && <div className="flex flex-wrap justify-end gap-2">{footer}</div>}
        </Box.Content>
      </Box.Portal>
    </Box.Root>
  );
}

type SheetProps = Props & {
  /** On a laptop: `md` for details, `lg` for a detail with a chart. */
  width?: 'md' | 'lg';
};

/** Details beside the list they belong to: from the side on a laptop, from below on a phone. The footer stays in sight. */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  width = 'md',
  className,
}: SheetProps) {
  const focus = useFocusBack();
  return (
    <Box.Root open={open} onOpenChange={onOpenChange}>
      <Box.Portal>
        <Box.Overlay className={veil} />
        <Box.Content
          {...focus}
          className={cn(
            'fixed z-50 grid grid-rows-[auto_minmax(0,1fr)_auto] bg-card shadow-float',
            'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-xl max-sm:data-[state=closed]:animate-out max-sm:data-[state=closed]:slide-out-to-bottom max-sm:data-[state=open]:animate-in max-sm:data-[state=open]:slide-in-from-bottom',
            'sm:inset-y-0 sm:start-auto sm:end-0 sm:max-h-none sm:rounded-none sm:data-[state=closed]:animate-out sm:data-[state=closed]:slide-out-to-end sm:data-[state=open]:animate-in sm:data-[state=open]:slide-in-from-end',
            width === 'md' ? 'sm:w-[27rem]' : 'sm:w-[min(44rem,92vw)]',
            className,
          )}
        >
          <div className="border-b px-5 pt-4 pb-3">
            <span aria-hidden className="mx-auto mb-3 block h-1 w-10 rounded-full bg-rule sm:hidden" />
            <Head title={title} description={description} />
          </div>
          <div className="overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
          {footer ? (
            <div className="flex flex-wrap justify-end gap-2 border-t bg-card px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          ) : (
            <div />
          )}
        </Box.Content>
      </Box.Portal>
    </Box.Root>
  );
}
