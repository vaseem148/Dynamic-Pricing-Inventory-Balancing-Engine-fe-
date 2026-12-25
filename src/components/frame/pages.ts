import {
  CalendarDays,
  Croissant,
  FlaskConical,
  History,
  type LucideIcon,
  Package,
  Scale,
  ScanBarcode,
  ScrollText,
  SlidersHorizontal,
  Sun,
  Tag,
  Target,
  Truck,
} from 'lucide-react';
import type { Catalog, MessageKey } from '~/i18n/messages/en';

export type PageName =
  | 'today'
  | 'prices'
  | 'fresh'
  | 'stock'
  | 'labels'
  | 'changes'
  | 'products'
  | 'experiments'
  | 'lab'
  | 'truth'
  | 'calendar'
  | 'rules'
  | 'log';

/** A message without a number in it. */
export type PlainKey = { [Key in MessageKey]: Catalog[Key] extends string ? Key : never }[MessageKey];

export type PageLink = {
  name: PageName;
  to: `/${PageName}`;
  words: PlainKey;
  icon: LucideIcon;
};

const page = (name: PageName, icon: LucideIcon): PageLink => ({
  name,
  to: `/${name}`,
  words: `frame.nav.${name}`,
  icon,
});

export type PageGroup = { words: PlainKey; pages: readonly PageLink[] };

/** Every page of the desk, in the order of the work: decide, look at the shelf, find out, look things up. */
export const PAGES: readonly PageGroup[] = [
  {
    words: 'frame.group.decide',
    pages: [page('today', Sun), page('prices', Tag), page('fresh', Croissant), page('stock', Truck)],
  },
  {
    words: 'frame.group.shelf',
    pages: [page('labels', ScanBarcode), page('changes', History), page('products', Package)],
  },
  {
    words: 'frame.group.learn',
    pages: [page('experiments', FlaskConical), page('lab', Scale), page('truth', Target)],
  },
  {
    words: 'frame.group.chain',
    pages: [page('calendar', CalendarDays), page('rules', SlidersHorizontal), page('log', ScrollText)],
  },
];

/** The bar at the bottom of a phone holds the pages where people decide; the others are behind "More". */
export const PHONE_PAGES = PAGES[0]?.pages ?? [];

/** What waits for a decision, by page: a yellow number in the navigation. */
export type Waiting = Partial<Record<PageName, number>>;
