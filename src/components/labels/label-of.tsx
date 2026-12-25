import { useLocale, useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { perUnit } from '~/lib/money';
import { ShelfLabel } from '../shelf-label';
import { reducedPrice } from './faces';

type Props = {
  label: Api['ShelfLabel'];
  product: Api['ProductRow'];
  /** The day of the market: a price that is new today is yellow. */
  today: string;
};

/** A label of the API as the shelf shows it. */
export function LabelOf({ label, product, today }: Props) {
  const t = useT();
  const locale = useLocale();
  const price = useNumberFormat({ minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const each = price.format(perUnit(label.shows_fils, product.units_per_pack) / 100);
  const fresh = label.state === 'right' && label.since === today;
  return (
    <ShelfLabel
      productId={product.id}
      name={product.name[locale]}
      detail={`${product.brand} · ${product.size}`}
      perUnit={`${each} / ${t(`terms.per.${product.unit_price as 'kg'}`)}`}
      fils={label.shows_fils}
      look={fresh ? 'tag' : 'plain'}
      sticker={
        label.markdown_percent > 0
          ? {
              percentOff: label.markdown_percent,
              fils: reducedPrice(label.shows_fils, label.markdown_percent),
            }
          : undefined
      }
      state={label.state}
    />
  );
}
