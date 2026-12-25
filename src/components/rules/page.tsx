import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import { useT } from '~/i18n';
import { changeRules } from '~/lib/api/actions';
import { rulesQuery } from '~/lib/api/queries';
import { useMoney } from '~/lib/money';
import { DecisionBar } from '../decision-bar';
import { Button } from '../ui/button';
import { Slider, Switch } from '../ui/choice';
import { Chip } from '../ui/chip';
import { Page, PageHead, Panel } from '../ui/page';
import { useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import {
  changed,
  changesPerYear,
  LIMITS,
  lowestPrice,
  type NumberField,
  type RuleField,
  type Rules,
  stepRange,
} from './meaning';
import { useSaid } from './said';

const GROUPS: { key: 'price' | 'shelf' | 'proof'; fields: readonly NumberField[] }[] = [
  {
    key: 'price',
    fields: [
      'least_margin_percent',
      'known_value_percent',
      'price_level_percent',
      'largest_markdown_percent',
    ],
  },
  { key: 'shelf', fields: ['largest_step_percent', 'rest_days', 'labels_per_night'] },
  { key: 'proof', fields: ['sure_percent'] },
];
/** The prices in the examples below each rule. */
const COST = 1000;
const PRICE = 1295;

export function RulesPage() {
  const { data } = useSuspenseQuery(rulesQuery);
  // Saved rules are a new starting point for the form; what somebody typed goes with the old one.
  return (
    <Form key={JSON.stringify(data.rules)} saved={data.rules} usual={data.usual} mayEdit={data.may_edit} />
  );
}

function Form({ saved, usual, mayEdit }: { saved: Rules; usual: Rules; mayEdit: boolean }) {
  const t = useT();
  const say = useProblemText();
  const client = useQueryClient();
  const [rules, setRules] = useState(saved);
  const save = useMutation({
    ...changeRules(client),
    onSuccess: () => {
      toast.done(t('rules.saved'), { description: t('rules.savedWhen') });
    },
    onError: (error) => {
      toast.failed(say(error));
    },
  });
  const set = <Field extends RuleField>(field: Field, value: Rules[Field]) => {
    setRules((now) => ({ ...now, [field]: value }));
  };
  const news = changed(rules, saved);
  const unusual = changed(rules, usual);

  return (
    <Page>
      <PageHead
        title={t('rules.title')}
        actions={
          mayEdit &&
          unusual.length > 0 && (
            <Button
              look="quiet"
              onClick={() => {
                setRules(usual);
              }}
            >
              <RotateCcw aria-hidden className="size-4 rtl:-scale-x-100" />
              {t('rules.usual')}
            </Button>
          )
        }
      >
        {t('rules.intro')}
      </PageHead>
      {!mayEdit && <p className="rounded-md bg-rival-soft px-4 py-3 text-sm">{t('rules.onlyManager')}</p>}
      {GROUPS.map((group) => (
        <Panel
          key={group.key}
          title={t(`rules.group.${group.key}`)}
          hint={t(`rules.group.${group.key}Hint`)}
          flush
        >
          <ul>
            {group.fields.map((field) => (
              <NumberRule
                key={field}
                field={field}
                value={rules[field]}
                was={saved[field]}
                usual={usual[field]}
                disabled={!mayEdit}
                onChange={(value) => {
                  set(field, value);
                }}
              />
            ))}
            {group.key === 'price' && (
              <PermissionRule
                on={rules.allow_rises_with_permission}
                disabled={!mayEdit}
                onChange={(on) => {
                  set('allow_rises_with_permission', on);
                }}
              />
            )}
          </ul>
        </Panel>
      ))}
      <DecisionBar
        open={news.length > 0}
        summary={t('rules.changed', { count: news.length })}
        detail=""
        hint={t('rules.savedWhen')}
        onClear={() => {
          setRules(saved);
        }}
      >
        <Button
          look="tag"
          busy={save.isPending}
          onClick={() => {
            save.mutate(rules);
          }}
        >
          {t('common.save')}
        </Button>
      </DecisionBar>
    </Page>
  );
}

/** What a rule means for a product that costs ten dirhams, or stands on the shelf for 12.95. */
function useMeaning() {
  const t = useT();
  const money = useMoney();
  return (field: NumberField, value: number): string => {
    switch (field) {
      case 'least_margin_percent':
        return t('rules.means.least_margin_percent', {
          cost: money.price(COST),
          lowest: money.price(lowestPrice(COST, value)),
        });
      case 'largest_step_percent': {
        const { low, high } = stepRange(PRICE, value);
        return t('rules.means.largest_step_percent', {
          price: money.price(PRICE),
          low: money.price(low),
          high: money.price(high),
        });
      }
      case 'rest_days':
        return t('rules.means.rest_days', { count: changesPerYear(value) });
      case 'known_value_percent':
        return t('rules.means.known_value_percent', {
          others: money.price(COST),
          most: money.price(Math.floor(COST * (1 + value / 100))),
        });
      case 'price_level_percent':
        return value === 0
          ? t('rules.means.price_level_zero')
          : t(value > 0 ? 'rules.means.price_level_more' : 'rules.means.price_level_less', {
              percent: Math.abs(value),
            });
      case 'labels_per_night':
        return t('rules.means.labels_per_night', { count: value });
      case 'sure_percent':
        return t('rules.means.sure_percent', { good: Math.round(value), bad: 100 - Math.round(value) });
      case 'largest_markdown_percent':
        return t('rules.means.largest_markdown_percent', {
          price: money.price(COST),
          lowest: money.price(Math.round(COST * (1 - value / 100))),
        });
    }
  };
}

function NumberRule({
  field,
  value,
  was,
  usual,
  disabled,
  onChange,
}: {
  field: NumberField;
  value: number;
  was: number;
  usual: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const t = useT();
  const said = useSaid();
  const meaning = useMeaning();
  const { min, max, step } = LIMITS[field];
  return (
    <li
      className="grid items-center gap-x-10 gap-y-2 border-t px-5 py-5 lg:grid-cols-[minmax(0,1fr)_24rem]"
      data-rule={field}
    >
      <div className="grid gap-1">
        <h3 className="flex flex-wrap items-center gap-2 text-base">
          {t(`rules.name.${field}`)}
          {value !== was && <Chip tone="tag">{t('rules.was', { value: said(field, was) })}</Chip>}
        </h3>
        <p className="max-w-prose text-soft">{t(`rules.what.${field}`)}</p>
        <p className="max-w-prose text-sm" aria-live="polite">
          {meaning(field, value)}
        </p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-4">
        <Slider
          aria-label={t(`rules.name.${field}`)}
          aria-valuetext={said(field, value)}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={([next]) => {
            if (next !== undefined) onChange(next);
          }}
        />
        <span className="text-end">
          <bdi className="block text-2xl figure whitespace-nowrap">{said(field, value)}</bdi>
          {value !== usual && (
            <span className="text-[0.8125rem] text-soft">
              {t('rules.usually', { value: said(field, usual) })}
            </span>
          )}
        </span>
      </div>
    </li>
  );
}

function PermissionRule({
  on,
  disabled,
  onChange,
}: {
  on: boolean;
  disabled: boolean;
  onChange: (on: boolean) => void;
}) {
  const t = useT();
  const id = useId();
  return (
    <li
      className="grid items-center gap-x-10 gap-y-3 border-t px-5 py-5 lg:grid-cols-[minmax(0,1fr)_24rem]"
      data-rule="permission"
    >
      <div className="grid gap-1">
        <h3 id={id} className="text-base">
          {t('rules.name.permission')}
        </h3>
        <p className="max-w-prose text-soft">{t('rules.what.permission')}</p>
        <p className="max-w-prose text-sm">
          {t(on ? 'rules.means.permission_on' : 'rules.means.permission_off')}
        </p>
      </div>
      <Switch
        aria-labelledby={id}
        checked={on}
        disabled={disabled}
        onCheckedChange={onChange}
        className="lg:justify-self-end"
      />
    </li>
  );
}
