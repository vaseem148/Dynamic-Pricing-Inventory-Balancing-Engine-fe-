import type { Api } from '~/lib/api/client';
import { LADDER } from '~/lib/ladder';

/** Two prices nearer to each other than this are the same one to a shopper, and to the API. */
const LEAST_STEP = 0.01;

/** The areas of the city may have different prices. */
export const lowAndHigh = ({ prices_fils }: Pick<Api['ProductRow'], 'prices_fils'>) => ({
  low: Math.min(...prices_fils),
  high: Math.max(...prices_fils),
});

/** What can be tried is one price for all areas: dearer than today in each of them or cheaper in each of them, and from
 *  none of them farther away than one step may be. Whether the other rules allow it, only the API knows. */
export function pricesToTry(
  product: Pick<Api['ProductRow'], 'prices_fils' | 'needs_permission'>,
  rules: Pick<Api['Rules'], 'largest_step_percent' | 'allow_rises_with_permission'>,
): number[] {
  const { low, high } = lowAndHigh(product);
  const step = rules.largest_step_percent / 100;
  const mayRise = !product.needs_permission || rules.allow_rises_with_permission;
  return LADDER.filter(
    (price) =>
      (mayRise && price >= high * (1 + LEAST_STEP) && price <= low * (1 + step)) ||
      (price <= low * (1 - LEAST_STEP) && price >= high * (1 - step)),
  );
}
