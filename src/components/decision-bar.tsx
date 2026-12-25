import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '~/i18n';
import { Button } from './ui/button';

type Props = {
  /** Something is chosen. */
  open: boolean;
  /** "12 plans chosen" */
  summary: string;
  /** What the chosen ones are worth, and what that number means. */
  detail: ReactNode;
  hint: string;
  onClear: () => void;
  children: ReactNode;
};

/** What can be done with the chosen lines of a list. It stays at the bottom of the window, above the bar of a phone, so
 *  that nobody has to scroll back after choosing. */
export function DecisionBar({ open, summary, detail, hint, onClear, children }: Props) {
  const t = useT();
  if (!open) return null;
  return (
    <div
      role="region"
      aria-label={summary}
      className="sticky bottom-20 z-30 flex animate-in flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-lg bg-card px-4 py-3 shadow-float ring-1 ring-ink fade-in-0 slide-in-from-bottom-3 lg:bottom-6"
    >
      <div className="flex items-center gap-2">
        <Button look="quiet" size="icon-sm" aria-label={t('common.clearChoice')} onClick={onClear}>
          <X aria-hidden className="size-4" />
        </Button>
        <p aria-live="polite" className="leading-tight">
          <span className="block font-semibold">{summary}</span>
          <span className="text-sm text-soft">
            {detail} {hint}
          </span>
        </p>
      </div>
      <div className="ms-auto flex gap-2">{children}</div>
    </div>
  );
}
