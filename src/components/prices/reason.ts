import { useMemo } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useShare } from '~/lib/money';

type Driver = Api['Driver'];

/** A reason in words: `short` for a line of the list, `long` as a sentence. The unit of the value belongs to the code. */
export function useReason(): { short: (driver: Driver) => string; long: (driver: Driver) => string } {
  const t = useT();
  const share = useShare(1);
  return useMemo(() => {
    const words = (form: 'short' | 'long', { code, value, event }: Driver): string => {
      // The sentence says "more" or "less" by itself.
      const size = Math.abs(value);
      switch (code) {
        case 'event_near': {
          const name = t(`terms.event.${event ?? 'pay_day'}`);
          const until = Math.round(value);
          return until > 0
            ? t(`prices.${form}.event_near`, { event: name, count: until })
            : t(`prices.${form}.event_on`, { event: name });
        }
        case 'stock_high':
        case 'stock_low':
          return t(`prices.${form}.${code}`, { count: Math.max(1, Math.round(size)) });
        default:
          return t(`prices.${form}.${code}`, { percent: share(size) });
      }
    };
    return { short: (driver) => words('short', driver), long: (driver) => words('long', driver) };
  }, [t, share]);
}
