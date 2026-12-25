import { Check, X } from 'lucide-react';
import { ParentSize } from '@visx/responsive';
import { scaleLinear } from '@visx/scale';
import type { ReactNode } from 'react';
import { useLocale, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { PriceTag } from '../price-tag';
import { ShelfLabel } from '../shelf-label';
import { SampleLabel } from './hero-label';
import { learning, samples } from './samples';

type StepProps = { title: string; text: string; picture: ReactNode; className?: string; soft?: string };

function Step({ title, text, picture, className, soft = 'text-soft' }: StepProps) {
  return (
    <li
      className={cn(
        'grid gap-6 px-5 pt-6 pb-8 sm:px-8 sm:pt-8 sm:pb-10 sm:max-lg:grid-cols-2 sm:max-lg:items-center sm:max-lg:gap-8 sm:max-lg:py-7 lg:grid-rows-[15rem_auto]',
        className,
      )}
    >
      <div className="grid min-h-60 min-w-0 items-center">{picture}</div>
      <div className="grid content-start gap-2">
        <h3 className="text-xl">{title}</h3>
        <p className={cn('max-w-[46ch]', soft)}>{text}</p>
      </div>
    </li>
  );
}

/** A price from one evening to the next morning: dark while it learns, light when somebody decides, and then the shelf. */
export function Story() {
  const t = useT();
  const locale = useLocale();
  const product = learning.product.name[locale];
  return (
    <section className="grid gap-6">
      <h2 className="text-3xl sm:text-4xl">{t('welcome.story')}</h2>
      <ol className="-mx-4 grid overflow-hidden sm:mx-0 sm:rounded-lg lg:grid-cols-3">
        <Step
          title={t('welcome.night')}
          text={t('welcome.night.text', { product })}
          picture={<Night label={t('welcome.night.picture', { product })} />}
          className="bg-[#10151b] text-[#eef2f6]"
          soft="text-[#a5b1be]"
        />
        <Step
          title={t('welcome.morning')}
          text={t('welcome.morning.text')}
          picture={<Morning />}
          className="bg-card"
        />
        <Step
          title={t('welcome.shelf')}
          text={t('welcome.shelf.text')}
          picture={<Open />}
          className="bg-sunken"
        />
      </ol>
    </section>
  );
}

/** Two years of one product: price and units of every week, and the line that was learned from them. */
function Night({ label }: { label: string }) {
  const t = useT();
  const { weeks, reaction } = learning;
  const prices = weeks.map(([price]) => price);
  const units = weeks.map(([, sold]) => sold);
  const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 1;
  const [usualPrice, usualUnits] = [middle(prices), middle(units)];
  const low = Math.min(...prices) * 0.99;
  const high = Math.max(...prices) * 1.01;
  const line = Array.from({ length: 25 }, (_, at) => low + ((high - low) * at) / 24);
  const sold = (price: number, strength: number) => usualUnits * (price / usualPrice) ** -strength;
  return (
    <div dir="ltr" className="h-60">
      <ParentSize debounceTime={20} initialSize={{ width: 0, height: 0 }}>
        {({ width, height }) => {
          if (width < 80) return null;
          const x = scaleLinear({ domain: [low, high], range: [10, width - 10] });
          const top = Math.max(...units, sold(low, reaction.high));
          const y = scaleLinear({
            domain: [Math.min(...units) * 0.92, top * 1.02],
            range: [height - 26, 30],
          });
          const path = (strength: number) =>
            line.map((price) => `${x(price).toFixed(1)},${y(sold(price, strength)).toFixed(1)}`);
          return (
            <svg role="img" aria-label={label} width={width} height={height} className="block">
              <path
                d={`M${path(reaction.low).join('L')}L${path(reaction.high).reverse().join('L')}Z`}
                fill="#ffd60a"
                fillOpacity={0.16}
              />
              {weeks.map(([price, one], at) => (
                <circle key={at} cx={x(price)} cy={y(one)} r={3.2} fill="#eef2f6" fillOpacity={0.62} />
              ))}
              <path
                d={`M${path(reaction.value).join('L')}`}
                fill="none"
                stroke="#ffd60a"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <line x1={10} x2={width - 10} y1={height - 18} y2={height - 18} stroke="#4f5b69" />
              <text x={width - 10} y={height - 3} textAnchor="end" className="fill-[#a5b1be] text-xs">
                {`${t('welcome.night.dearer')} →`}
              </text>
              <text x={10} y={12} className="fill-[#a5b1be] text-xs">
                {`↑ ${t('welcome.night.more')}`}
              </text>
            </svg>
          );
        }}
      </ParentSize>
    </div>
  );
}

/** Which of the samples somebody refuses in the morning, and whose label does not answer. The shelf shows both as they were. */
const REFUSED = 2;
const SILENT = 3;

/** Three proposals with the answers of a person. */
function Morning() {
  const locale = useLocale();
  return (
    <ul aria-hidden className="grid gap-2.5">
      {samples.slice(1, 4).map((sample) => {
        const refused = sample === samples[REFUSED];
        return (
          <li
            key={sample.product.id}
            className="flex items-center gap-3 rounded-md bg-ground px-3 py-2.5 ring-1 ring-rule ring-inset"
          >
            <span className="min-w-0 flex-1 truncate font-semibold">{sample.product.name[locale]}</span>
            <PriceTag fils={sample.now} size="sm" tone="plain" struck={!refused} />
            <PriceTag fils={sample.next} size="sm" tone={refused ? 'paper' : 'tag'} struck={refused} />
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full',
                refused ? 'bg-card text-soft ring-1 ring-field ring-inset' : 'bg-ink text-card',
              )}
            >
              {refused ? <X className="size-4" /> : <Check strokeWidth={3} className="size-4" />}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Two rows of labels on their rails; one of them has not answered. */
function Open() {
  const t = useT();
  const locale = useLocale();
  return (
    <div aria-hidden className="-mx-5 grid gap-4 sm:-mx-8 sm:max-lg:me-0">
      {[
        [0, REFUSED],
        [1, SILENT],
      ].map((row, at) => (
        <div key={at} className="grid grid-cols-2 gap-3 px-5 py-2.5 rail sm:px-8">
          {row.map((place) => {
            const sample = samples[place];
            if (!sample) return null;
            return place === SILENT ? (
              <ShelfLabel
                key={sample.product.id}
                productId={sample.product.id}
                name={sample.product.name[locale]}
                detail={`${sample.product.brand} · ${sample.product.size}`}
                perUnit={t('labels.key.silent')}
                fils={sample.now}
                state="silent"
              />
            ) : (
              <SampleLabel
                key={sample.product.id}
                product={sample.product}
                {...(place === REFUSED
                  ? { fils: sample.now }
                  : { fils: sample.next, wasFils: sample.now, look: 'tag' as const })}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
