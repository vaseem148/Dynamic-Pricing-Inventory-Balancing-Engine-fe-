import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useT } from '~/i18n';
import { decideProposals } from '~/lib/api/actions';
import type { Api } from '~/lib/api/client';
import { proposalsQuery } from '~/lib/api/queries';
import { useRefusedText } from '../refused';
import { useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import { RefuseDialog } from './refuse-dialog';

export type Proposal = Api['ProposalRow'];
type Reason = Pick<Api['DecideProposals'], 'reason' | 'note'>;

type PriceDesk = {
  /** The open proposals that the list shows, in its order. */
  rows: readonly Proposal[];
  busy: boolean;
  /** Lines of the list are ticked. */
  choosing: boolean;
  approve: (ids: readonly number[]) => void;
  /** A no asks for its reason first. */
  refuse: (ids: readonly number[]) => void;
  reopen: (ids: readonly number[]) => void;
};

const Context = createContext<PriceDesk | null>(null);

export function usePriceDesk(): PriceDesk {
  const desk = use(Context);
  if (!desk) throw new Error('usePriceDesk needs the page of the proposals around it');
  return desk;
}

type Props = {
  rows: readonly Proposal[];
  /** The proposal that is open beside the list, or alone on a phone. */
  openId: number | undefined;
  choosing: boolean;
  onDone: (ids: readonly number[]) => void;
  children: ReactNode;
};

/** Decides, says what became of it, offers the way back, and goes on to the next proposal. */
export function PriceDeskProvider({ rows, openId, choosing, onDone, children }: Props) {
  const t = useT();
  const client = useQueryClient();
  const navigate = useNavigate();
  const say = useProblemText();
  const refusedText = useRefusedText();
  const [asking, setAsking] = useState<readonly number[]>([]);
  const here = useRef({ rows, openId, mounted: true });
  useEffect(() => {
    here.current = { rows, openId, mounted: true };
    return () => {
      here.current.mounted = false;
    };
  }, [rows, openId]);

  const goOn = useCallback(
    (decided: ReadonlySet<number>) => {
      const { rows: list, openId: open, mounted } = here.current;
      if (!mounted || open === undefined || !decided.has(open)) return;
      const place = list.findIndex((row) => row.id === open);
      const left = (row: Proposal) => !decided.has(row.id);
      const next = list.slice(place + 1).find(left) ?? list.find(left);
      // The search stays: whoever works through one category goes on in that category.
      if (next)
        void navigate({
          to: '/prices/$id',
          params: { id: String(next.id) },
          search: true,
          replace: true,
          resetScroll: false,
        });
      else void navigate({ to: '/prices', search: true, replace: true });
    },
    [navigate],
  );

  const { mutate, isPending } = useMutation({
    ...decideProposals(client),
    onSuccess: (outcomes, { decision }) => {
      const done = outcomes.results.filter((one) => one.done).map((one) => one.id);
      const count = done.length;
      const noLabels = outcomes.results.filter((one) => one.rule === 'labels_per_night').length;
      const description = noLabels ? t('prices.outOfLabels', { count: noLabels }) : refusedText(outcomes);
      const more = description ? { description } : {};
      if (count === 0) {
        toast.failed(t('prices.nothingDone'), more);
        return;
      }
      if (decision === 'reopen') {
        toast.info(t('prices.reopened', { count }), more);
        return;
      }
      const decided = new Set(done);
      // They leave the list at once; the answer of the server follows and is the truth.
      client.setQueryData(proposalsQuery().queryKey, (list) =>
        list ? { ...list, items: list.items.filter((row) => !decided.has(row.id)) } : list,
      );
      toast.done(t(decision === 'approve' ? 'prices.approved' : 'prices.refused', { count }), {
        ...more,
        action: {
          label: t('common.undo'),
          onClick: () => {
            mutate({ ids: done, decision: 'reopen' });
          },
        },
      });
      onDone(done);
      goOn(decided);
    },
    onError: (error) => {
      toast.failed(say(error));
    },
  });

  const value = useMemo<PriceDesk>(
    () => ({
      rows,
      busy: isPending,
      choosing,
      approve: (ids) => {
        if (ids.length) mutate({ ids: [...ids], decision: 'approve' });
      },
      refuse: (ids) => {
        if (ids.length) setAsking(ids);
      },
      reopen: (ids) => {
        mutate({ ids: [...ids], decision: 'reopen' });
      },
    }),
    [rows, isPending, choosing, mutate],
  );

  return (
    <Context value={value}>
      {children}
      <RefuseDialog
        count={asking.length}
        onClose={() => {
          setAsking([]);
        }}
        onRefuse={(why: Reason) => {
          mutate({ ids: [...asking], decision: 'reject', ...why });
          setAsking([]);
        }}
      />
    </Context>
  );
}
