import { useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { cn } from '~/lib/cn';
import { useShare } from '~/lib/money';
import { RangeBar } from '../range-bar';

/** From nobody cares to everybody walks away; the strongest reactions of the shop end at about eight. */
const SCALE = { min: 0, max: 8 };

/** How strongly buyers react when the price changes by 1 %, with the range in which the true number lies. */
export function Reaction({ reaction, className }: { reaction: Api['Estimate']; className?: string }) {
  const t = useT();
  const share = useShare(1);
  const number = useNumberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <RangeBar
        {...reaction}
        {...SCALE}
        label={t('products.reaction.name', {
          value: share(reaction.value),
          low: share(reaction.low),
          high: share(reaction.high),
        })}
      />
      <span aria-hidden className="num text-sm">
        {number.format(reaction.value)}
      </span>
    </span>
  );
}
