import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { PriceTag } from '../price-tag';
import { Chip } from '../ui/chip';

export type Experiment = Api['ExperimentRow'];

/** What an experiment says so far, or why it is over, in a few words. */
export function VerdictChip({ experiment }: { experiment: Experiment }) {
  const t = useT();
  if (experiment.stopped_by === 'harm') return <Chip tone="loss">{t('experiments.stoppedByHarm')}</Chip>;
  if (experiment.state === 'planned') return <Chip tone="rival">{t('experiments.verdict.planned')}</Chip>;
  const tone = { too_early: 'plain', b_better: 'gain', a_better: 'loss', no_difference: 'line' } as const;
  return <Chip tone={tone[experiment.verdict]}>{t(`experiments.verdict.${experiment.verdict}`)}</Chip>;
}

/** Today's price and the one that is tried, each with its letter. */
export function TwoPrices({ a, b, size = 'sm' }: { a: number; b: number; size?: 'sm' | 'lg' }) {
  const t = useT();
  return (
    <span className="inline-flex items-center gap-3">
      {(
        [
          ['A', a, 'paper', 'experiments.priceA'],
          ['B', b, 'tag', 'experiments.priceB'],
        ] as const
      ).map(([letter, fils, tone, name]) => (
        <span key={letter} className="inline-flex items-center gap-1.5">
          <abbr title={t(name)} className="font-bold text-soft no-underline">
            {letter}
          </abbr>
          <PriceTag fils={fils} size={size} tone={tone} />
        </span>
      ))}
    </span>
  );
}

/** Is there still something to decide about it? */
export const isOver = (experiment: Experiment) =>
  experiment.state === 'finished' || experiment.state === 'stopped';
export const canEnd = (experiment: Experiment) => !isOver(experiment) || experiment.adopted === null;
