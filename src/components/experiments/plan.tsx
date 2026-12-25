import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useId, useMemo, useState } from 'react';
import { useT } from '~/i18n';
import { startExperiment } from '~/lib/api/actions';
import type { Api } from '~/lib/api/client';
import { ApiProblem, ruleOf } from '~/lib/api/problem';
import { experimentPlanQuery, rulesQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useChange, useMoney } from '~/lib/money';
import { useSettled } from '~/lib/settled';
import { useShop } from '~/lib/shop';
import { PriceTag } from '../price-tag';
import { Button } from '../ui/button';
import { Segmented, Slider } from '../ui/choice';
import { Sheet } from '../ui/dialog';
import { SearchInput } from '../ui/field';
import { Skeleton, useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import { lowAndHigh, pricesToTry } from './prices';

const LENGTHS = ['14', '21', '28', '42'] as const;
/** The usual rules, until those of this desk have come. */
const USUAL_RULES = { largest_step_percent: 10, allow_rises_with_permission: false };

/** Begin a little above today's prices: a small step up is what most people want to know about. */
function firstPrice(product: Api['ProductRow'], prices: readonly number[]): number | null {
  const { high } = lowAndHigh(product);
  return prices.find((price) => price > high) ?? prices.at(-1) ?? null;
}

/** Three questions (which product, which price, how long), and at once the answer that saves weeks: would this
 *  experiment be able to show anything at all? */
export function PlanSheet({
  open,
  product: first,
  onClose,
}: {
  open: boolean;
  product: number | undefined;
  onClose: () => void;
}) {
  const t = useT();
  const say = useProblemText();
  const client = useQueryClient();
  const navigate = useNavigate();
  const shop = useShop();
  const [productId, setProductId] = useState<number | null>(first ?? null);
  const [moved, setMoved] = useState<number | null>(null);
  const [days, setDays] = useState<(typeof LENGTHS)[number]>('28');
  const rules = useQuery({ ...rulesQuery, enabled: open }).data?.rules ?? USUAL_RULES;
  const product = productId === null ? undefined : shop.productOf(productId);
  const prices = product ? pricesToTry(product, rules) : [];
  const price =
    moved !== null && prices.includes(moved) ? moved : product ? firstPrice(product, prices) : null;
  const plan =
    product && price !== null ? { product_id: product.id, b_fils: price, days: Number(days) } : null;
  // The answer is worked out anew for each price, so the slider has to rest before the question goes out.
  const wanted = plan ? JSON.stringify(plan) : '';
  const settled = useSettled(wanted, 350);
  const start = useMutation({
    ...startExperiment(client),
    onSuccess: (experiment) => {
      toast.done(t('experiments.started', { product: shop.product(experiment.product_id) }));
      setProductId(null);
      setMoved(null);
      void navigate({ to: '/experiments/$id', params: { id: String(experiment.id) } });
    },
    onError: (error) => {
      toast.failed(say(error));
    },
  });
  const preview = useQuery({
    ...experimentPlanQuery(
      settled ? (JSON.parse(settled) as Api['PlanExperiment']) : { product_id: 0, b_fils: 1, days: 28 },
    ),
    // Once it is started, the same question would be answered with: there is an experiment already.
    enabled: settled !== '' && !start.isPending && !start.isSuccess,
    placeholderData: keepPreviousData,
  });
  const current = settled === wanted && !preview.isPlaceholderData;
  /** Which rule it is, so that another price or another product can be chosen. */
  const refusal = (error: unknown) => {
    const rule = ruleOf(error);
    if (rule) return t('experiments.against', { rule: t(`terms.rule.${rule}`) });
    const nothing = error instanceof ApiProblem && error.fields.some((one) => one.code === 'no_experiment');
    return nothing ? t('experiments.nothingToCompare') : say(error);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      width="lg"
      title={t('experiments.planNew')}
      description={t('experiments.planIntro')}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button
            look="tag"
            disabled={!plan || !preview.data || !current || preview.isError}
            busy={start.isPending}
            onClick={() => {
              if (plan) start.mutate(plan);
            }}
          >
            {t('experiments.start')}
          </Button>
        </>
      }
    >
      <div className="grid gap-7">
        <ProductChoice
          chosen={productId}
          rules={rules}
          onChoose={(id) => {
            setProductId(id);
            setMoved(null);
          }}
        />
        {product && price === null && (
          <p role="status" className="rounded-md bg-mark-soft px-4 py-3">
            {t('experiments.noPrice', { percent: rules.largest_step_percent })}
          </p>
        )}
        {product && price !== null && (
          <>
            <PriceChoice today={lowAndHigh(product)} prices={prices} price={price} onPrice={setMoved} />
            <section className="grid gap-2">
              <h3 className="text-base">{t('experiments.howLong')}</h3>
              <Segmented
                label={t('experiments.howLong')}
                value={days}
                onValueChange={setDays}
                options={LENGTHS.map((value) => ({
                  value,
                  label: t('common.days', { count: Number(value) }),
                }))}
              />
            </section>
            <section aria-live="polite" className="grid gap-3 border-t pt-5">
              <h3 className="text-base">{t('experiments.canItShow')}</h3>
              {preview.isError ? (
                <p className="font-medium text-loss">{refusal(preview.error)}</p>
              ) : preview.data ? (
                <Preview plan={preview.data} days={Number(days)} stale={!current} />
              ) : (
                <Skeleton className="h-24" />
              )}
            </section>
          </>
        )}
      </div>
    </Sheet>
  );
}

function ProductChoice({
  chosen,
  rules,
  onChoose,
}: {
  chosen: number | null;
  rules: Parameters<typeof pricesToTry>[1];
  onChoose: (id: number | null) => void;
}) {
  const t = useT();
  const shop = useShop();
  const [text, setText] = useState('');
  const found = useMemo(() => {
    const words = text.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const fits = shop.products.filter((product) => {
      const name =
        `${shop.product(product.id)} ${product.brand} ${shop.category(product.category_id)}`.toLocaleLowerCase();
      return words.every((word) => name.includes(word));
    });
    // First the ones that have a price to try, and of these the ones that sell most: there an experiment is soonest over.
    const ready = (product: Api['ProductRow']) => Number(pricesToTry(product, rules).length > 0);
    return fits
      .map((product) => ({ product, ready: ready(product) }))
      .sort((a, b) => b.ready - a.ready || b.product.units_last_week - a.product.units_last_week)
      .slice(0, 6)
      .map((one) => one.product);
  }, [shop, text, rules]);
  const id = useId();
  if (chosen !== null) {
    return (
      <section className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg">{shop.product(chosen)}</h3>
          <p className="text-sm text-soft">{shop.detail(chosen)}</p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            onChoose(null);
          }}
        >
          {t('experiments.otherProduct')}
        </Button>
      </section>
    );
  }
  return (
    <section className="grid gap-3">
      <h3 id={id} className="text-base">
        {t('experiments.whichProduct')}
      </h3>
      <SearchInput
        data-autofocus
        label={t('experiments.findProduct')}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
      <ul aria-labelledby={id} className="grid gap-px overflow-hidden rounded-md ring-1 ring-rule">
        {found.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              onClick={() => {
                onChoose(product.id);
              }}
              className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-start -outline-offset-2 hover:bg-tag-soft"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{shop.product(product.id)}</span>
                <span className="block truncate text-sm text-soft">{shop.detail(product.id)}</span>
              </span>
              <Prices {...lowAndHigh(product)} size="sm" tone="plain" />
            </button>
          </li>
        ))}
        {found.length === 0 && <li className="px-4 py-3 text-soft">{t('experiments.noProduct')}</li>}
      </ul>
    </section>
  );
}

/** Today's price, or the lowest and the highest one where the areas differ. */
function Prices({
  low,
  high,
  ...look
}: {
  low: number;
  high: number;
} & Pick<Parameters<typeof PriceTag>[0], 'size' | 'tone'>) {
  return (
    <span dir="ltr" className="inline-flex items-center gap-1.5">
      <PriceTag fils={low} {...look} />
      {high > low && (
        <>
          <span className="text-soft">&ndash;</span>
          <PriceTag fils={high} {...look} />
        </>
      )}
    </span>
  );
}

function PriceChoice({
  today,
  prices,
  price,
  onPrice,
}: {
  today: { low: number; high: number };
  prices: readonly number[];
  price: number;
  onPrice: (fils: number) => void;
}) {
  const t = useT();
  const money = useMoney();
  const change = useChange(1);
  const at = Math.max(0, prices.indexOf(price));
  const [least, most] = [price / today.high - 1, price / today.low - 1].sort(
    (a, b) => Math.abs(a) - Math.abs(b),
  );
  const [from, to] = [change((least ?? 0) * 100), change((most ?? 0) * 100)];
  return (
    <section className="grid gap-3">
      <h3 className="text-base">{t('experiments.whichPrice')}</h3>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <span className="grid gap-1">
          <span className="text-sm text-soft">
            {t(today.high > today.low ? 'experiments.pricesA' : 'experiments.priceA')}
          </span>
          <Prices {...today} size="md" tone="paper" />
        </span>
        <span className="grid gap-1">
          <span className="text-sm text-soft">
            {t('experiments.priceB')}{' '}
            <bdi className="num font-semibold text-ink">
              {from === to ? from : t('common.range', { low: from, high: to })}
            </bdi>
          </span>
          <PriceTag fils={price} size="md" tone="tag" />
        </span>
      </div>
      <Slider
        aria-label={t('experiments.priceB')}
        min={0}
        max={Math.max(prices.length - 1, 1)}
        step={1}
        value={[at]}
        aria-valuetext={money.price(price)}
        onValueChange={([next = 0]) => {
          const step = prices[next];
          if (step !== undefined) onPrice(step);
        }}
      />
    </section>
  );
}

function Preview({ plan, days, stale }: { plan: Api['ExperimentPlan']; days: number; stale: boolean }) {
  const t = useT();
  const shop = useShop();
  const money = useMoney();
  const { visible_after_days: visible, promised } = plan;
  return (
    <div className={cn('grid gap-3 transition-opacity', stale && 'opacity-50')}>
      <p
        className={cn(
          'rounded-md px-4 py-3 font-semibold',
          visible === null ? 'bg-mark-soft' : 'bg-gain-soft',
        )}
      >
        {visible === null
          ? t('experiments.notVisible', { days, smallest: money.sum(plan.smallest_visible_fils) })
          : t('experiments.visibleAfter', { count: visible })}
      </p>
      <p className="text-soft">
        {t('experiments.promise', {
          value: money.gain(promised.value),
          low: money.gain(promised.low),
          high: money.gain(promised.high),
        })}
      </p>
      <Pairs pairs={plan.pairs} store={shop.store} />
    </div>
  );
}

/** Which store is compared with which. */
export function Pairs({
  pairs,
  store,
}: {
  pairs: readonly Api['StorePair'][];
  store: (id: number) => string;
}) {
  const t = useT();
  return (
    <div className="grid gap-2">
      <p className="text-sm text-soft">{t('experiments.pairs', { count: pairs.length })}</p>
      <ul className="grid text-sm">
        {pairs.map((pair) => (
          <li key={pair.a_store_id} className="grid grid-cols-2 gap-x-4 border-t py-1.5">
            <span className="truncate">
              <b className="me-1.5 text-soft">A</b>
              {store(pair.a_store_id)}
            </span>
            <span className="truncate">
              <b className="me-1.5 text-soft">B</b>
              {store(pair.b_store_id)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
