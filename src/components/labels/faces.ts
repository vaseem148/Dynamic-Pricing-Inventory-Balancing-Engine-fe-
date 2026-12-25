import type { Api } from '~/lib/api/client';

type Shown = Api['ShelfLabel'];

/** The price on the red sticker of a pack that goes off soon: down to the next five fils, as the server counts it. */
export const reducedPrice = (fils: number, percentOff: number) =>
  Math.floor((fils * (100 - percentOff)) / 500) * 5;

export type Show = 'all' | 'needs' | 'new' | 'stickers';

/** Does a label belong to what somebody wants to see? `today` is the day of the market. */
export function belongs(label: Shown, show: Show, today: string): boolean {
  if (show === 'needs') return label.state !== 'right';
  if (show === 'new') return label.state === 'right' && label.since === today;
  if (show === 'stickers') return label.markdown_percent > 0;
  return true;
}

const URGENCY = { silent: 0, waiting: 1, right: 2 } as const;

/** Silent ones first, then the ones on their way, then by product: the order in which somebody walks along. */
export const byUrgency = (a: Shown, b: Shown) =>
  URGENCY[a.state] - URGENCY[b.state] || a.product_id - b.product_id;
