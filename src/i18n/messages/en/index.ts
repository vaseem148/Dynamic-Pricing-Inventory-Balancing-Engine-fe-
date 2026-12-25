import { calendar } from './calendar';
import { changes } from './changes';
import { common } from './common';
import { experiments } from './experiments';
import { frame } from './frame';
import { fresh } from './fresh';
import { lab } from './lab';
import { labels } from './labels';
import { log } from './log';
import { prices } from './prices';
import { products } from './products';
import { rules } from './rules';
import { stock } from './stock';
import { terms } from './terms';
import { today } from './today';
import { truth } from './truth';
import { welcome } from './welcome';

/** English is the source. Each part of the site has a file of its own here and one with the same keys in Arabic. A key
 *  begins with the name of its part; the tests see to it that no two parts share one. */
export const en = {
  ...common,
  ...terms,
  ...frame,
  ...welcome,
  ...today,
  ...prices,
  ...changes,
  ...products,
  ...fresh,
  ...stock,
  ...experiments,
  ...labels,
  ...lab,
  ...truth,
  ...calendar,
  ...rules,
  ...log,
};

export type Catalog = typeof en;
export type MessageKey = keyof Catalog;
