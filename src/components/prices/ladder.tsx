import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Minus, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNumberFormat, useT } from '~/i18n';
import { suggestPrice } from '~/lib/api/actions';
import type { Api } from '~/lib/api/client';
import { cn } from '~/lib/cn';
import { useMoney, useShare } from '~/lib/money';
import { useMay } from '~/lib/session';
import { PriceTag } from '../price-tag';
import { Button } from '../ui/button';
import { Slider } from '../ui/choice';
import { Signed } from '../ui/number';
import { useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import { useSure } from './sure';

/** What is left of a price after VAT and cost, from what is left of today's: the cost and the VAT are the same for both. */
export const marginAt = (fils: number, nowFils: number, marginNow: number) =>
  100 * (1 - (nowFils / fils) * (1 - marginNow / 100));

type Props = {
  proposal: Api['ProposalRow'];
  options: readonly Api['PriceOption'][];
  at: number;
  onPick: (at: number | null) => void;
};

/** Another price, step by step along the ladder. Everything it would bring has come with the page, so nothing waits. */
export function Ladder({ proposal, options, at, onPick }: Props) {
  const t = useT();
  const money = useMoney();
  const share = useShare(1);
  const sure = useSure();
  const units = useNumberFormat({ maximumFractionDigits: 0 });
  const mayPropose = useMay('suggest_prices');
  const take = useTakeInstead(proposal);
  const picked = options[at];
  const today = options.find((option) => option.price_fils === proposal.now_fils);
  if (!picked) return null;
  const isToday = picked.price_fils === proposal.now_fils;
  const isNew = picked.price_fils === proposal.new_fils;
  const price = money.price(picked.price_fils);
  return (
    <div className="grid gap-3">
      <div>
        <h3 className="text-[0.9375rem]">{t('prices.ladder.title')}</h3>
        <p className="text-sm text-soft">{t('prices.ladder.hint')}</p>
      </div>
      <div dir="ltr" className="flex items-center gap-3">
        <Button
          size="icon"
          aria-label={t('prices.ladder.lower')}
          disabled={at === 0}
          onClick={() => {
            onPick(at - 1);
          }}
        >
          <Minus aria-hidden className="size-4" />
        </Button>
        <Slider
          dir="ltr"
          aria-label={t('prices.ladder.price')}
          aria-valuetext={price}
          min={0}
          max={options.length - 1}
          value={[at]}
          onValueChange={([place]) => {
            if (place !== undefined) onPick(place);
          }}
        />
        <Button
          size="icon"
          aria-label={t('prices.ladder.higher')}
          disabled={at === options.length - 1}
          onClick={() => {
            onPick(at + 1);
          }}
        >
          <Plus aria-hidden className="size-4" />
        </Button>
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-5 gap-y-4 rounded-md bg-ground p-4 @lg:grid-cols-[7.5rem_minmax(0,1fr)]">
        <PriceTag fils={picked.price_fils} tone={isNew ? 'tag' : 'paper'} />
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 @lg:grid-cols-4" aria-live="polite">
          <Read label={t('prices.ladder.against')}>
            <Signed value={picked.gain.value} unit="fils" quiet />
          </Read>
          <Read
            label={t('prices.ladder.units')}
            {...(today && !isToday
              ? { hint: t('prices.ladder.today', { value: units.format(today.units) }) }
              : {})}
          >
            {units.format(picked.units)}
          </Read>
          <Read
            label={t('prices.ladder.margin')}
            {...(isToday
              ? {}
              : { hint: t('prices.ladder.today', { value: share(proposal.margin_now_percent) }) })}
          >
            {share(marginAt(picked.price_fils, proposal.now_fils, proposal.margin_now_percent))}
          </Read>
          <Read label={t('prices.ladder.sure')}>{isToday ? '\u2013' : sure(picked.sure_percent)}</Read>
        </dl>
        {!isToday && !isNew && <Parts option={picked} className="col-span-full text-sm text-soft" />}
        <div className="col-span-full flex min-h-10 flex-wrap items-center justify-between gap-3">
          <p className={cn('text-sm', picked.stopped_by ? 'font-medium text-loss' : 'text-soft')}>
            {picked.stopped_by
              ? t(`prices.stopped.${picked.stopped_by}`)
              : isNew
                ? t('prices.ladder.isNew')
                : isToday
                  ? t('prices.ladder.isToday')
                  : ''}
          </p>
          {mayPropose && proposal.state === 'open' && picked.allowed && !isNew && !isToday && (
            <Button
              look="ink"
              size="sm"
              busy={take.isPending}
              onClick={() => {
                take.mutate(
                  { proposal: proposal.id, price_fils: picked.price_fils },
                  {
                    onSuccess: () => {
                      onPick(null);
                    },
                  },
                );
              }}
            >
              {t('prices.ladder.take', { price })}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Less than half a dirham would be written as nothing. */
const counts = (fils: number) => Math.abs(fils) >= 50;

/** Does the price do anything for the rest of the shop? */
export const hasParts = (option: Api['PriceOption']) =>
  counts(option.room_fils) || counts(option.visits_fils);

/** The parts of the gain: what the products of the group earn by themselves, what the price gives to the others of its
 *  category or takes from them, and the people it brings or loses. */
export function Parts({ option, className }: { option: Api['PriceOption']; className?: string }) {
  const t = useT();
  const money = useMoney();
  const { room_fils: room, visits_fils: visits, gain } = option;
  if (!hasParts(option)) return null;
  const own = gain.value - room - visits;
  const sentences = [
    t('prices.room.own', {
      own: t(own < 0 ? 'prices.room.less' : 'prices.room.more', { value: money.sum(Math.abs(own)) }),
    }),
    counts(room) &&
      t(room > 0 ? 'prices.room.gives' : 'prices.room.takes', { room: money.sum(Math.abs(room)) }),
    counts(visits) &&
      t(visits > 0 ? 'prices.visits.brings' : 'prices.visits.costs', { visits: money.sum(Math.abs(visits)) }),
  ];
  return <p className={className}>{sentences.filter(Boolean).join(' ')}</p>;
}

function Read({ label, hint, children }: { label: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid content-start gap-0.5">
      <dt className="text-[0.8125rem] leading-snug text-soft">{label}</dt>
      <dd className="grid num text-base font-semibold">
        {children}
        {hint && <span className="text-[0.8125rem] font-normal text-soft">{hint}</span>}
      </dd>
    </div>
  );
}

/** Puts another price of the ladder in place of the proposed one, with the way back to the one before. */
function useTakeInstead(proposal: Api['ProposalRow']) {
  const t = useT();
  const money = useMoney();
  const say = useProblemText();
  const client = useQueryClient();
  const before = proposal.new_fils;
  const change = useMutation({
    ...suggestPrice(client),
    onSuccess: (row) => {
      toast.done(t('prices.ladder.taken', { price: money.price(row.new_fils) }), {
        action: {
          label: t('common.undo'),
          onClick: () => {
            change.mutate({ proposal: proposal.id, price_fils: before });
          },
        },
      });
    },
    onError: (error) => {
      toast.failed(say(error));
    },
  });
  return change;
}
