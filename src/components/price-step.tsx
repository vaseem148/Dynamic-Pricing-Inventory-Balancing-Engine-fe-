import { ArrowRight } from 'lucide-react';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { useMoney } from '~/lib/money';
import { PriceTag } from './price-tag';

type Props = {
  from: number;
  to: number;
  /** `tag`: what Thaman proposes. `paper`: what is on the shelf. */
  tone?: 'tag' | 'paper';
  className?: string;
};

/** The old price, an arrow, the new one. The whole thing runs with the language; each price keeps its own direction. */
export function PriceStep({ from, to, tone = 'tag', className }: Props) {
  const t = useT();
  const money = useMoney();
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap', className)}>
      <span className="sr-only">{t('common.fromPrice', { price: money.price(from) })}</span>
      <span aria-hidden className="num text-sm text-soft">
        {money.bare(from)}
      </span>
      <ArrowRight aria-hidden className="size-3.5 text-soft rtl:-scale-x-100" />
      <PriceTag fils={to} size="sm" tone={tone} />
    </span>
  );
}
