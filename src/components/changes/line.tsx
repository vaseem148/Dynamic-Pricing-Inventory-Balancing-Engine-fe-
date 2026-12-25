import { Link } from '@tanstack/react-router';
import { FlaskConical, PencilLine, Undo2, WifiOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNumberFormat, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { languageOf } from '~/lib/language';
import type { Shop } from '~/lib/shop';
import { PriceStep } from '../price-step';
import { Button } from '../ui/button';
import { Chip } from '../ui/chip';
import { Signed } from '../ui/number';
import type { Change } from './days';

/** A price that did not come from a proposal of Thaman says where it came from. */
const SOURCES: Partial<Record<Change['source'], ReactNode>> = {
  suggestion: <PencilLine aria-hidden />,
  experiment: <FlaskConical aria-hidden />,
  take_back: <Undo2 aria-hidden />,
};

type Props = { change: Change; shop: Shop; onBack: ((change: Change) => void) | undefined };

/** One price that changed. On a phone the product and its price stand in the first line, the rest below them. */
export function ChangeLine({ change, shop, onBack }: Props) {
  const t = useT();
  const product = shop.product(change.product_id);
  const cluster = shop.cluster(change.cluster_id);
  const source = change.source === 'proposal' ? undefined : change.source;
  const gone = change.state === 'taken_back';
  return (
    <li
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b px-4 py-3 last:border-b-0 sm:px-5',
        '@3xl:grid-cols-[minmax(0,1fr)_11.5rem_9rem_10rem_6.5rem]',
      )}
    >
      <div className="grid min-w-0 gap-0.5">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            to="/products/$id"
            params={{ id: String(change.product_id) }}
            className="font-semibold underline-offset-4 hover:underline"
          >
            {product}
          </Link>
          {source && (
            <Chip tone="line" icon={SOURCES[source]}>
              {t(`changes.${source}`)}
            </Chip>
          )}
        </p>
        <p className="text-sm text-soft">
          {shop.detail(change.product_id)} · {cluster} · {t('changes.by', { name: change.by })}
        </p>
        {change.reason && (
          <p className="text-sm">
            {t('changes.why', { reason: t(`terms.reason.${change.reason}`) })}
            {change.note && (
              <q lang={languageOf(change.note)} dir="auto" className="ms-1.5 text-soft">
                {change.note}
              </q>
            )}
          </p>
        )}
      </div>
      <PriceStep
        from={change.old_fils}
        to={change.new_fils}
        tone="paper"
        className={cn('self-start justify-self-end @3xl:self-center', gone && 'opacity-55')}
      />
      <div className="col-span-full flex items-center justify-between gap-4 @3xl:contents">
        {gone ? <span /> : <Labels change={change} />}
        {gone || change.state === 'planned' ? <span className="@max-3xl:hidden" /> : <Gain change={change} />}
        {onBack ? (
          <Button
            size="sm"
            aria-label={t('changes.back.name', { product, cluster })}
            onClick={() => {
              onBack(change);
            }}
            className="justify-self-end"
          >
            {t('changes.back')}
          </Button>
        ) : (
          <span className="@max-3xl:hidden" />
        )}
      </div>
    </li>
  );
}

/** How many labels of the cluster show the new price: a bar as long as the shelf. */
function Labels({ change }: { change: Change }) {
  const t = useT();
  const { labels: all, labels_right: right, labels_silent: silent } = change;
  if (change.state === 'planned') {
    return <span className="text-sm text-soft">{t('changes.labels.planned', { count: all })}</span>;
  }
  return (
    <span
      role="img"
      aria-label={t('changes.labels.name', { right, all, silent })}
      className="grid w-26 shrink-0 gap-1 whitespace-nowrap @3xl:w-full @3xl:max-w-32"
    >
      <span className="inline-flex items-center gap-1.5 text-sm text-soft">
        {t('changes.labels.right', { right, all })}
        {silent > 0 && <WifiOff aria-hidden className="size-3.5 text-loss" />}
      </span>
      <span className="flex h-1 gap-0.5 overflow-hidden rounded-full">
        <span className="bg-ink" style={{ flexGrow: right }} />
        {right < all && <span className="bg-loss" style={{ flexGrow: all - right }} />}
      </span>
    </span>
  );
}

function Gain({ change: { gain_so_far: gain } }: { change: Change }) {
  const t = useT();
  const whole = useNumberFormat({ maximumFractionDigits: 0, signDisplay: 'exceptZero' });
  if (!gain) return <span className="text-sm text-soft">{t('changes.gain.later')}</span>;
  const end = (fils: number) => whole.format(fils / 100).replace('-', '\u2212');
  return (
    <span className="grid text-sm">
      <Signed value={gain.value} unit="fils" />
      <span className="text-soft">
        {t('changes.gain.range', { low: end(gain.low), high: end(gain.high) })}
      </span>
    </span>
  );
}
