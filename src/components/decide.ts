import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useT } from '~/i18n';
import { decideLorries, decideMarkdowns } from '~/lib/api/actions';
import { useRefusedText } from './refused';
import { useProblemText } from './ui/state';
import { toast } from './ui/toast';

type Part = 'fresh' | 'stock';

/** Sends a decision about many plans or lorries and says what became of it: how many went through, why the others did
 *  not, and the way back for as long as the day lasts. */
export function useDecide(part: Part, onDone?: () => void) {
  const t = useT();
  const say = useProblemText();
  const refusedText = useRefusedText();
  const client = useQueryClient();
  // Both take the same: some ids, and yes, no or open again.
  const options = part === 'fresh' ? decideMarkdowns(client) : decideLorries(client);
  const onError = (error: Error) => {
    toast.failed(say(error));
  };
  const reopen = useMutation({
    ...options,
    onSuccess: (outcomes) => {
      const rest = { description: refusedText(outcomes) };
      if (outcomes.done > 0) toast.info(t(`${part}.reopened`, { count: outcomes.done }), rest);
      else toast.failed(t(`${part}.nothingDone`), rest);
    },
    onError,
  });
  const decide = useMutation({
    ...options,
    onSuccess: (outcomes, { decision }) => {
      const rest = { description: refusedText(outcomes) };
      const ids = outcomes.results.filter((one) => !one.problem).map((one) => one.id);
      if (ids.length > 0) {
        toast.done(
          t(decision === 'approve' ? `${part}.approved` : `${part}.rejected`, { count: ids.length }),
          {
            ...rest,
            action: {
              label: t('common.undo'),
              onClick: () => {
                reopen.mutate({ ids, decision: 'reopen' });
              },
            },
          },
        );
      } else toast.failed(t(`${part}.nothingDone`), rest);
      onDone?.();
    },
    onError,
  });
  return {
    busy: decide.isPending || reopen.isPending,
    decide: (ids: number[], decision: 'approve' | 'reject') => {
      decide.mutate({ ids, decision });
    },
  };
}
