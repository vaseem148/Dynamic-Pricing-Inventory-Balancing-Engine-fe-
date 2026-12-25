import { ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocale, useNumberFormat, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { perUnit, useMoney } from '~/lib/money';
import { ShelfLabel, type LabelFace } from '../shelf-label';
import { Button } from '../ui/button';
import { useInView } from './in-view';
import { ProfitCurve } from './profit-curve';
import { useReason } from './reason';
import { samples, type Sample, type SampleProduct } from './samples';

const BEFORE_MS = 2_100;
const AFTER_MS = 6_500;

/** A product and its price as a label. */
export function SampleLabel({
  product,
  className,
  ...face
}: LabelFace & { product: SampleProduct; className?: string }) {
  const t = useT();
  const locale = useLocale();
  const price = useNumberFormat({ minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const each = price.format(perUnit(face.fils, product.unitsPerPack) / 100);
  return (
    <ShelfLabel
      productId={product.id}
      name={product.name[locale]}
      detail={`${product.brand} · ${product.size}`}
      perUnit={`${each} / ${t(`terms.per.${product.unit as 'kg'}`)}`}
      className={className}
      {...face}
    />
  );
}

const sampleAt = (step: number) => samples[step % samples.length] as Sample;

/** Walks along the shelf: each label first shows the price of today, then the new one. It can be stopped, it waits while
 *  nobody can see it, and it does not begin for people who asked their device for less motion. */
function useWalk(seen: boolean) {
  const [step, setStep] = useState(0);
  const [decided, setDecided] = useState(false);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const settle = setTimeout(() => {
      setPlaying(false);
      setDecided(true);
    }, 0);
    return () => {
      clearTimeout(settle);
    };
  }, []);
  useEffect(() => {
    if (!seen || (decided && !playing)) return;
    const timer = setTimeout(
      () => {
        if (decided) setStep((now) => now + 1);
        setDecided(!decided);
      },
      decided ? AFTER_MS : BEFORE_MS,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [seen, playing, decided, step]);
  return {
    step,
    decided,
    playing,
    toggle: () => {
      setPlaying(!playing);
      setDecided(true);
    },
    next: () => {
      setStep(step + 1);
      setDecided(false);
    },
  };
}

/** A price with its reason: the label turns black and white like real e-paper and shows what it costs from tomorrow. */
export function HeroLabel({ className }: { className?: string }) {
  const t = useT();
  const money = useMoney();
  const reasonOf = useReason();
  const [stage, seen] = useInView<HTMLElement>();
  const { step, decided, playing, toggle, next } = useWalk(seen !== false);
  const sample = sampleAt(step);
  return (
    <section ref={stage} aria-label={t('welcome.sample')} className={cn('grid content-start', className)}>
      <Row step={step} decided={decided} />
      <div className="grid gap-x-8 gap-y-5 pt-6 sm:grid-cols-2 sm:grid-rows-[1fr_auto] lg:ps-10">
        <div
          key={sample.product.id}
          className="grid content-start gap-2.5 motion-safe:animate-[rise_500ms_ease-out_backwards] motion-safe:[animation-delay:250ms]"
        >
          <h2 className="min-h-[2.5em] text-xl leading-tight sm:text-[1.375rem]">
            {reasonOf(sample.reason)}
          </h2>
          <p className="min-h-[4.5em] text-base text-soft">
            {decided
              ? t('welcome.after', {
                  price: money.price(sample.next),
                  was: money.price(sample.now),
                  money: money.sum(sample.gain),
                })
              : t('welcome.before', { price: money.price(sample.now) })}
          </p>
        </div>
        <div className="grid content-start gap-1 sm:row-span-2">
          <p className="text-sm text-soft">{t('welcome.profit')}</p>
          <ProfitCurve sample={sample} decided={decided} />
        </div>
        <div className="-ms-2 flex items-center gap-1">
          <Button
            look="quiet"
            size="icon-sm"
            aria-label={t(playing ? 'welcome.sample.stop' : 'welcome.sample.play')}
            onClick={toggle}
          >
            {playing ? (
              <Pause aria-hidden className="size-4 fill-current" />
            ) : (
              <Play aria-hidden className="size-4 fill-current" />
            )}
          </Button>
          <Button look="quiet" size="icon-sm" aria-label={t('welcome.sample.next')} onClick={next}>
            <ChevronRight aria-hidden className="size-5 rtl:-scale-x-100" />
          </Button>
          <span aria-hidden className="ms-1 flex gap-1.5">
            {samples.map((one) => (
              <span
                key={one.product.id}
                className={cn('h-1.5 w-4 rounded-full bg-field/40', one === sample && 'bg-ink')}
              />
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}

const PLACE = '(100% + 0.75rem)';

/** The labels on their rail, which goes on beyond the edge of the window. The whole row moves one place on; the labels
 *  that went by keep their new price. */
function Row({ step, decided }: { step: number; decided: boolean }) {
  const forward = useLocale() === 'ar' ? 1 : -1;
  return (
    <div className="-mx-4 overflow-clip px-4 py-6 rail sm:-mx-6 sm:px-6 sm:py-8 lg:ms-0 lg:me-[calc(50%-50vw)] lg:rounded-s-md lg:px-10 lg:py-10">
      <div className="me-7 max-w-[40rem] sm:me-0">
        <div
          className="relative aspect-[2.24] transition-transform duration-[900ms] ease-[cubic-bezier(0.6,0,0.2,1)]"
          style={{ transform: `translateX(calc(${String(forward * step)} * ${PLACE}))` }}
        >
          {[step - 1, step, step + 1, step + 2]
            .filter((at) => at >= 0)
            .map((at) => {
              const { product, now, next } = sampleAt(at);
              const isNew = at < step || (at === step && decided);
              return (
                <div
                  key={at}
                  aria-hidden={at !== step}
                  className="absolute inset-y-0 w-full"
                  style={{ insetInlineStart: `calc(${String(at)} * ${PLACE})` }}
                >
                  <SampleLabel
                    product={product}
                    {...(isNew ? { fils: next, wasFils: now, look: 'tag' as const } : { fils: now })}
                  />
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
