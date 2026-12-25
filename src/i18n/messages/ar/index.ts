import type { Catalog } from '../en';
import type { InArabic } from '../message';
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

export const ar = {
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
} satisfies InArabic<Catalog>;
