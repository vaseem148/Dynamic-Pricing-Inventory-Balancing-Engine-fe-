import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Boxes,
  CalendarDays,
  Check,
  CircleAlert,
  Eye,
  type LucideIcon,
  Scale,
  Store,
  TrendingDown,
  TrendingUp,
  Undo2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { proposalQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useDates } from '~/lib/dates';
import { languageOf } from '~/lib/language';
import { useMoney, useShare } from '~/lib/money';
import { useMay, useMe } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { PriceTag } from '../price-tag';
import { RangeBar } from '../range-bar';
import { Button } from '../ui/button';
import { Chip } from '../ui/chip';
import { Money, Signed } from '../ui/number';
import { Table, Td, Th, Tr } from '../ui/table';
import { usePriceDesk } from './desk';
import { GainCurve } from './gain-curve';
import { hasParts, Ladder, Parts } from './ladder';
import { useReason } from './reason';
import { useSure } from './sure';

type Page = Api['ProposalPage'];

const ICONS: Record<Api['Driver']['code'], LucideIcon> = {
  cost_up: TrendingUp,
  cost_down: TrendingDown,
  loyal_buyers: Users,
  careful_buyers: Eye,
  brings_customers: UserPlus,
  rivals_higher: Store,
  rivals_lower: Store,
  stock_high: Boxes,
  stock_low: Boxes,
  event_near: CalendarDays,
  margin_thin: Scale,
};

/** One proposal with everything that speaks for it and against it, and the two buttons at its foot. */
export function Why({ id }: { id: number }) {
  const t = useT();
  const { data: page } = useSuspenseQuery(proposalQuery(id));
  const { proposal, options } = page;
  const [picked, setPicked] = useState<number | null>(null);
  const proposed = options.findIndex((option) => option.price_fils === proposal.new_fils);
  const at = picked ?? Math.max(0, proposed);
  return (
    <div className="grid gap-3">
      <Link
        to="/prices"
        search
        className="inline-flex min-h-8 w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-soft hover:text-ink xl:hidden"
      >
        <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
        {t('prices.back')}
      </Link>
      <article
        aria-label={t('prices.why.title')}
        className="@container rounded-lg bg-card ring-1 ring-rule max-xl:max-w-3xl xl:max-h-[calc(100dvh-7.25rem)] xl:overflow-y-auto xl:overscroll-contain"
      >
        <Head page={page} />
        <Section title={t('prices.why.title')}>
          <Drivers page={page} />
        </Section>
        {options.length > 1 && (
          <CurveSection page={page} at={at} onPick={setPicked}>
            <Ladder proposal={proposal} options={options} at={at} onPick={setPicked} />
          </CurveSection>
        )}
        <Section title={t('prices.wrong.title')}>
          <Wrong page={page} />
        </Section>
        <Section title={t('prices.rules.title')}>
          <Rules page={page} />
        </Section>
        {page.rivals.length > 0 && (
          <Section title={t('prices.rivals.title')}>
            <Rivals page={page} />
          </Section>
        )}
        {page.neighbours.length > 0 && (
          <Section
            title={t('prices.beside.title')}
            hint={t(proposal.change_percent > 0 ? 'prices.beside.up' : 'prices.beside.down')}
          >
            <Beside page={page} />
          </Section>
        )}
        {page.past.length > 0 && (
          <Section title={t('prices.past.title')}>
            <Past page={page} />
          </Section>
        )}
        <Foot proposal={proposal} />
      </article>
    </div>
  );
}

function Section({ title, hint, children }: { title: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-t px-4 py-5 sm:px-5">
      <div className="grid gap-0.5">
        <h3 className="text-[1.0625rem] leading-snug">{title}</h3>
        {hint && <p className="text-sm text-soft">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Head({ page: { proposal, note } }: { page: Page }) {
  const t = useT();
  const shop = useShop();
  const money = useMoney();
  const dates = useDates();
  const sure = useSure();
  const { gain } = proposal;
  return (
    <header className="grid gap-4 px-4 py-5 sm:px-5">
      <div className="grid gap-0.5">
        <h2 className="text-xl leading-tight">
          <Link
            to="/products/$id"
            params={{ id: String(proposal.product_id) }}
            className="underline-offset-4 hover:underline"
          >
            {shop.product(proposal.product_id)}
          </Link>
        </h2>
        <p className="text-soft">
          {shop.detail(proposal.product_id)} · {shop.cluster(proposal.cluster_id)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="flex items-center gap-3">
          <PriceTag fils={proposal.now_fils} tone="plain" className="text-soft" />
          <ArrowRight aria-hidden className="size-5 text-soft rtl:-scale-x-100" />
          <PriceTag fils={proposal.new_fils} size="lg" tone="tag" />
        </span>
        <span className="grid text-sm">
          <Signed value={proposal.change_percent} unit="percent" goodWhen="none" className="text-base" />
          <span className="text-soft">{t('prices.why.starts', { day: dates.day(proposal.starts) })}</span>
        </span>
      </div>
      <div className="grid gap-0.5">
        <p className={cn('text-lg leading-snug font-semibold', gain.value < 0 && 'text-loss')}>
          {t(gain.value < 0 ? 'prices.why.loss' : 'prices.why.gain', {
            value: money.sum(Math.abs(gain.value)),
          })}
        </p>
        <p className="text-soft">
          {t('prices.why.between', { low: money.sum(gain.low), high: money.sum(gain.high) })}{' '}
          {t('prices.why.sure', { percent: sure(proposal.sure_percent) })}
        </p>
      </div>
      {(proposal.suggested_by ?? note) && (
        <div className="grid gap-1 rounded-md bg-ground px-4 py-3">
          {proposal.suggested_by && <p>{t('prices.why.suggested', { name: proposal.suggested_by })}</p>}
          {note && (
            <p lang={languageOf(note)} dir="auto" className="text-soft">
              “{note}”
            </p>
          )}
        </div>
      )}
    </header>
  );
}

function Drivers({ page }: { page: Page }) {
  const t = useT();
  const reason = useReason();
  const proposed = page.options.find((option) => option.price_fils === page.proposal.new_fils);
  return (
    <>
      <ul className="grid gap-2.5">
        {page.drivers.map((driver) => {
          const Icon = ICONS[driver.code];
          return (
            <li key={driver.code} className="flex gap-3">
              <Icon aria-hidden className="mt-0.5 size-[1.125rem] shrink-0 text-soft" />
              {reason.long(driver)}
            </li>
          );
        })}
        {proposed && hasParts(proposed) && (
          <li className="flex gap-3">
            <ArrowUpDown aria-hidden className="mt-0.5 size-[1.125rem] shrink-0 text-soft" />
            <Parts option={proposed} />
          </li>
        )}
      </ul>
      <p className="text-sm text-soft">
        {t('prices.why.learned', {
          weeks: t('common.weeks', { count: page.learned_from_weeks }),
          prices: t('prices.why.prices', { count: page.learned_from_prices }),
        })}
      </p>
    </>
  );
}

type CurveProps = { page: Page; at: number; onPick: (at: number | null) => void; children: ReactNode };

/** The title says what is to be seen: the best price is the proposed one, or a rule or a person stands before it. */
function CurveSection({ page: { options, proposal }, at, onPick, children }: CurveProps) {
  const t = useT();
  const money = useMoney();
  const top = options.reduce((best, option) => (option.gain.value > best.gain.value ? option : best));
  const best = money.price(top.price_fils);
  const price = money.price(proposal.new_fils);
  const title =
    top.price_fils === proposal.new_fils
      ? t('prices.curve.best', { price })
      : proposal.decided_by_rule && !top.allowed
        ? t('prices.curve.held', { best, price })
        : t('prices.curve.other', { best });
  return (
    <Section title={title} hint={t('prices.curve.hint')}>
      <GainCurve
        options={options}
        nowFils={proposal.now_fils}
        newFils={proposal.new_fils}
        at={at}
        onPick={onPick}
        label={title}
      />
      {children}
    </Section>
  );
}

function Wrong({ page: { if_wrong: gain } }: { page: Page }) {
  const t = useT();
  const money = useMoney();
  const low = money.sum(Math.abs(gain.low));
  const high = money.sum(gain.high);
  const room = Math.max(gain.high, -gain.low) * 0.12;
  const min = Math.min(0, gain.low) - room;
  const max = Math.max(0, gain.high) + room;
  return (
    <>
      <p>{t(gain.low < 0 ? 'prices.wrong.bad' : 'prices.wrong.good', { low, high })}</p>
      <div dir="ltr" className="relative pb-5">
        <RangeBar
          low={gain.low}
          value={gain.value}
          high={gain.high}
          {...{ min, max }}
          reference={0}
          tone={gain.low < 0 ? 'ink' : 'gain'}
          label={t('prices.wrong.label', {
            value: money.gain(gain.value),
            low: money.gain(gain.low),
            high: money.gain(gain.high),
          })}
          className="h-5 w-full"
        />
        <span
          aria-hidden
          className="absolute bottom-0 -translate-x-1/2 text-[0.8125rem] text-soft first-letter:uppercase"
          style={{ left: `${String((100 * (0 - min)) / (max - min))}%` }}
        >
          {t('common.today')}
        </span>
      </div>
    </>
  );
}

/** A rule as a sentence with its limit and what this price has. */
function useRuleText(): (rule: Api['RuleCheck']) => string {
  const t = useT();
  const share = useShare(1);
  const whole = useNumberFormat({ maximumFractionDigits: 0 });
  const days = (count: number) => t('common.days', { count: Math.round(count) });
  return ({ code, limit, value }) => {
    switch (code) {
      case 'rest_days':
      case 'stock':
        return t(`prices.rule.${code}`, { value: days(value), limit: days(limit) });
      case 'known_value':
        return t(value < 0 ? 'prices.rule.known_below' : 'prices.rule.known_above', {
          value: share(Math.abs(value)),
          limit: share(limit),
        });
      case 'permission':
        return t(value > 0 ? 'prices.rule.permitted' : 'prices.rule.permission');
      case 'labels_per_night':
        return t('prices.rule.labels_per_night', { value: whole.format(value), limit: whole.format(limit) });
      default:
        return t(`prices.rule.${code}`, { value: share(value), limit: share(limit) });
    }
  };
}

function Rules({ page }: { page: Page }) {
  const t = useT();
  const say = useRuleText();
  const rules = [...page.rules].sort((a, b) => Number(b.decided) - Number(a.decided));
  return (
    <ul className="grid gap-3">
      {rules.map((rule) => (
        <li key={rule.code} className="flex gap-3">
          {rule.kept ? (
            <Check aria-hidden className="mt-0.5 size-[1.125rem] shrink-0 text-gain" />
          ) : (
            <CircleAlert aria-hidden className="mt-0.5 size-[1.125rem] shrink-0 text-loss" />
          )}
          <div className="grid gap-0.5">
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              {t(`terms.rule.${rule.code}`)}
              {rule.decided && <Chip>{t('prices.rules.decided')}</Chip>}
            </p>
            <p className="text-soft">{say(rule)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Rivals({ page: { rivals, proposal } }: { page: Page }) {
  const t = useT();
  const shop = useShop();
  const share = useShare(1);
  return (
    <ul className="grid gap-2">
      {rivals.map((rival) => {
        const apart = 100 * (rival.price_fils / proposal.new_fils - 1);
        const words = Math.abs(apart) < 0.05 ? 'same' : apart > 0 ? 'dearer' : 'cheaper';
        return (
          <li key={rival.rival_id} className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-medium">
              {shop.catalogue.rivals.find((one) => one.id === rival.rival_id)?.name}
            </span>
            <span className="flex items-baseline gap-3 text-end">
              <span className="text-sm text-soft">
                {t(`prices.rivals.${words}`, { percent: share(Math.abs(apart)) })}
              </span>
              <Money fils={rival.price_fils} as="price" className="font-semibold" />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Beside({ page }: { page: Page }) {
  const t = useT();
  const shop = useShop();
  return (
    <Table caption={t('prices.beside.title')}>
      <thead>
        <tr>
          <Th className="ps-0!">{t('prices.beside.product')}</Th>
          <Th numeric>{t('prices.beside.units')}</Th>
          <Th numeric className="pe-0!">
            {t('prices.beside.profit')}
          </Th>
        </tr>
      </thead>
      <tbody>
        {page.neighbours.map((one) => (
          <Tr key={one.product_id}>
            <Td className="py-2 ps-0!">{shop.product(one.product_id)}</Td>
            <Td numeric className="py-2">
              <Signed value={one.units_per_week} unit="number" goodWhen="none" digits={1} quiet />
            </Td>
            <Td numeric className="py-2 pe-0!">
              <Signed value={one.profit_fils} unit="fils" quiet />
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

function Past({ page }: { page: Page }) {
  const t = useT();
  const dates = useDates();
  const units = useNumberFormat({ maximumFractionDigits: 0 });
  return (
    <Table caption={t('prices.past.title')}>
      <thead>
        <tr>
          <Th className="ps-0!">{t('prices.past.from')}</Th>
          <Th numeric>{t('prices.past.price')}</Th>
          <Th numeric className="pe-0!">
            {t('prices.past.units')}
          </Th>
        </tr>
      </thead>
      <tbody>
        {page.past
          .slice(-6)
          .reverse()
          .map((one) => (
            <Tr key={one.starts}>
              <Td className="py-2 ps-0!">{dates.long(one.starts)}</Td>
              <Td numeric className="py-2 font-semibold">
                <Money fils={one.price_fils} as="price" />
              </Td>
              <Td numeric className="py-2 pe-0!">
                {units.format(one.units_per_week)}
              </Td>
            </Tr>
          ))}
      </tbody>
    </Table>
  );
}

/** The two answers. They stay in sight while the reasons scroll, on a phone above the bar of the pages. */
function Foot({ proposal }: { proposal: Api['ProposalRow'] }) {
  const t = useT();
  const money = useMoney();
  const me = useMe();
  const mayDecide = useMay('decide_prices');
  const { approve, refuse, reopen, busy, choosing } = usePriceDesk();
  const { state, id } = proposal;
  const bar =
    'sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 flex flex-wrap items-center justify-end gap-2 rounded-b-lg border-t bg-card px-4 py-3 sm:px-5 lg:bottom-0';
  if (state !== 'open') {
    return (
      <div className={cn(bar, 'justify-between')}>
        <Chip tone={state === 'approved' ? 'gain' : 'plain'}>
          {t(`prices.state.${state}`, { name: proposal.decided_by ?? '' })}
        </Chip>
        {mayDecide && state !== 'expired' && proposal.starts > me.clock.day && (
          <Button
            busy={busy}
            onClick={() => {
              reopen([id]);
            }}
          >
            <Undo2 aria-hidden className="size-4 rtl:-scale-x-100" />
            {t('common.undo')}
          </Button>
        )}
      </div>
    );
  }
  if (!mayDecide) return <p className={cn(bar, 'justify-start text-sm text-soft')}>{t('prices.lookOnly')}</p>;
  return (
    <div className={bar}>
      <Button
        className="max-sm:flex-1"
        onClick={() => {
          refuse([id]);
        }}
      >
        <X aria-hidden className="size-4" />
        {t('prices.refuse')}
      </Button>
      <Button
        className="max-sm:flex-1"
        // While lines are ticked, the bar below the list has the yellow button.
        look={choosing ? 'ink' : 'tag'}
        busy={busy}
        onClick={() => {
          approve([id]);
        }}
      >
        <Check aria-hidden className="size-4" />
        {t('prices.approveOne', { price: money.price(proposal.new_fils) })}
      </Button>
    </div>
  );
}
