import { useState } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { cn } from '~/lib/cn';
import { useShop } from '~/lib/shop';
import { Button } from '../ui/button';
import { Segmented } from '../ui/choice';
import { Money } from '../ui/number';
import { Panel } from '../ui/page';
import { Empty } from '../ui/state';
import { Table, Td, Th, Tr } from '../ui/table';

type Case = Api['StockCase'];
type Choice = Case['choice'];

const CHOICES: readonly Choice[] = ['move', 'mark_down', 'wait'];
const FIRST = 20;
const amountOf = (one: Case, choice: Choice) =>
  choice === 'move' ? one.move_fils : choice === 'mark_down' ? one.mark_down_fils : one.wait_fils;

/** What the choice is about: how much the best way brings above the worst one. */
const stakeOf = (one: Case) => {
  const ways = CHOICES.map((choice) => amountOf(one, choice)).filter((fils) => fils !== null);
  return Math.max(...ways) - Math.min(...ways);
};

/** Too much of something somewhere, and what each of the three ways out would bring. The best one is marked. */
export function Cases({ cases, store }: { cases: readonly Case[]; store: number | undefined }) {
  const t = useT();
  const shop = useShop();
  const [choice, setChoice] = useState<Choice | 'all'>('all');
  const [all, setAll] = useState(false);
  const here = cases
    .filter((one) => !store || one.store_id === store)
    .toSorted((one, other) => stakeOf(other) - stakeOf(one));
  const rows = here.filter((one) => choice === 'all' || one.choice === choice);
  const shown = all ? rows : rows.slice(0, FIRST);
  return (
    <Panel
      flush
      title={t('stock.cases.title')}
      hint={t('stock.cases.hint')}
      actions={
        <Segmented
          label={t('stock.cases.filter')}
          value={choice}
          onValueChange={setChoice}
          options={[
            { value: 'all', label: t('common.all'), count: here.length },
            ...CHOICES.map((value) => ({
              value,
              label: t(`stock.choice.${value}`),
              count: here.filter((one) => one.choice === value).length,
            })),
          ]}
        />
      }
    >
      {rows.length === 0 ? (
        <Empty title={t('stock.cases.empty')} />
      ) : (
        <Table caption={t('stock.cases.title')}>
          <thead>
            <tr>
              <Th>{t('stock.cases.what')}</Th>
              <Th numeric>{t('stock.cases.units')}</Th>
              {CHOICES.map((value) => (
                <Th key={value} numeric>
                  {t(`stock.choice.${value}`)}
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((one) => (
              <Tr key={`${String(one.product_id)}-${String(one.store_id)}`}>
                <Td className="min-w-44">
                  <span className="block font-semibold">{shop.product(one.product_id)}</span>
                  <span className="text-sm text-soft">{shop.store(one.store_id)}</span>
                </Td>
                <Td numeric>{one.units}</Td>
                {CHOICES.map((value) => {
                  const fils = amountOf(one, value);
                  const best = value === one.choice;
                  return (
                    <Td key={value} numeric className="whitespace-nowrap">
                      {fils === null ? (
                        <span className="text-soft">{t('stock.cases.nobody')}</span>
                      ) : (
                        <span
                          className={cn(
                            'inline-block rounded-sm px-1.5 py-0.5',
                            best && 'bg-tag font-bold text-on-tag',
                          )}
                        >
                          <Money fils={fils} as="price" />
                          {best && <span className="sr-only"> {t('stock.cases.best')}</span>}
                        </span>
                      )}
                      {value === 'move' && one.move_to_store_id !== null && (
                        <span className="mt-0.5 block text-[0.8125rem] text-soft">
                          {t('stock.cases.moveTo', { store: shop.store(one.move_to_store_id) })}
                        </span>
                      )}
                    </Td>
                  );
                })}
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
      {rows.length > shown.length && (
        <div className="border-t p-3 text-center">
          <Button
            look="quiet"
            onClick={() => {
              setAll(true);
            }}
          >
            {t('stock.cases.all', { count: rows.length })}
          </Button>
        </div>
      )}
    </Panel>
  );
}
