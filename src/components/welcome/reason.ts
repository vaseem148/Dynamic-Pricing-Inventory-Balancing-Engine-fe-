import { useT } from '~/i18n';
import { useShare } from '~/lib/money';
import type { Sample } from './samples';

/** The strongest reason of a proposal as one sentence. */
export function useReason(): (reason: Sample['reason']) => string {
  const t = useT();
  const share = useShare();
  return ({ code, value, event }) => {
    switch (code) {
      case 'loyal_buyers':
      case 'careful_buyers':
      case 'brings_customers':
        return t(`welcome.why.${code}`, { value: Math.round(Math.abs(value) * 10) / 10 });
      case 'stock_high':
      case 'stock_low':
        return t(`welcome.why.${code}`, { count: Math.round(value) });
      case 'event_near':
        return t('welcome.why.event_near', {
          count: Math.round(value),
          event: event ? t(`terms.event.${event}`) : '',
        });
      default:
        return t(`welcome.why.${code}`, { value: share(Math.abs(value)) });
    }
  };
}
