import { useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useChange, useShare } from '~/lib/money';
import type { NumberField } from './meaning';

type Changed = Api['RuleChanged'];

/** The value of a rule as people say it: 8%, 14 days, +0.5%. */
export function useSaid() {
  const t = useT();
  const share = useShare(1);
  const change = useChange(1);
  const number = useNumberFormat();
  return (field: NumberField, value: number) => {
    if (field === 'rest_days') return t('common.days', { count: value });
    if (field === 'labels_per_night') return number.format(value);
    if (field === 'price_level_percent') return change(value);
    return share(value);
  };
}

/** One line about a limit that somebody has moved: "Largest step: 10%, now 12%". */
export function useRuleChange() {
  const t = useT();
  const said = useSaid();
  return ({ rule, old, new: now }: Changed) =>
    rule === 'allow_rises_with_permission'
      ? t('log.rule', {
          rule: t('rules.name.permission'),
          old: t(old ? 'log.on' : 'log.off'),
          new: t(now ? 'log.on' : 'log.off'),
        })
      : t('log.rule', { rule: t(`rules.name.${rule}`), old: said(rule, old), new: said(rule, now) });
}
