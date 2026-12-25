import { useMemo } from 'react';
import { type Translate, useT } from '~/i18n';
import { useShare } from '~/lib/money';

/** How sure, in whole percents. Nobody ever knows for certain what people will do, so the ends are "more than 99%" and
 *  "less than 1%", never 100 or 0. */
export function sureText(percent: number, t: Translate, share: (percent: number) => string): string {
  if (percent > 99) return t('common.moreThan', { value: share(99) });
  if (percent < 1) return t('common.lessThan', { value: share(1) });
  return share(percent);
}

export function useSure(): (percent: number) => string {
  const t = useT();
  const share = useShare(0);
  return useMemo(() => (percent) => sureText(percent, t, share), [t, share]);
}
