import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';

/** After a decision about many: how many did not go through, and why the first of them did not. */
export function useRefusedText(): (outcomes: Api['Outcomes']) => string | undefined {
  const t = useT();
  return ({ refused, results }) => {
    if (refused === 0) return undefined;
    const why = results.find((result) => result.problem)?.problem ?? 'too_late';
    return t('common.refused', {
      count: refused,
      why: t(why === 'not_yours' ? 'error.not_allowed' : `error.${why}`),
    });
  };
}
