import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, List, MapPinned, Truck, X } from 'lucide-react';
import { Fragment, useCallback, useMemo, useState } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { balanceQuery } from '~/lib/api/queries';
import { cn } from '~/lib/cn';
import { useMoney, useShare } from '~/lib/money';
import { useMay, useMe } from '~/lib/session';
import { useShop } from '~/lib/shop';
import { useDecide } from '../decide';
import { Button } from '../ui/button';
import { Chip } from '../ui/chip';
import { Segmented } from '../ui/choice';
import { Money, Signed } from '../ui/number';
import { Fact, Facts, Page, PageHead, Panel } from '../ui/page';
import { Empty } from '../ui/state';
import { Table, Td, Th, Tr } from '../ui/table';
import { Cases } from './cases';
import { StockMap } from './map';
import type { MapLorry, MapStore } from './map-view';
import { marksOf, StoreMarkIcon, type StoreMark } from './store-mark';

type Lorry = Api['Lorry'];
export type StockSearch = { lorry?: number | undefined; store?: number | undefined };
type Props = { search: StockSearch; onSearch: (next: StockSearch) => void };

const MARKS: readonly StoreMark[] = ['too_much', 'short', 'fine'];

/** Which way of the three a lorry has gone, as far as the map cares. */
const stateOnMap = (lorry: Lorry): MapLorry['state'] =>
  lorry.state === 'open'
    ? 'open'
    : lorry.state === 'approved' || lorry.state === 'on_the_road'
      ? 'yes'
      : 'no';

export function StockPage({ search, onSearch }: Props) {
  const t = useT();
  const shop = useShop();
  const me = useMe();
  const share = useShare(1);
  const mayDecide = useMay('decide_lorries');
  const { data } = useSuspenseQuery(balanceQuery);
  const [view, setView] = useState<'map' | 'list'>('map');
  const [broken, setBroken] = useState(false);
  const { busy, decide } = useDecide('stock');

  const open = data.lorries.filter((lorry) => lorry.state === 'open');
  const shown = data.lorries.filter(
    (lorry) => !search.store || lorry.from_store_id === search.store || lorry.to_store_id === search.store,
  );
  const tonight = shown.filter((lorry) => lorry.leaves >= data.day);
  const lastNight = shown.filter((lorry) => lorry.leaves < data.day);
  const stock = useMemo(() => new Map(data.stores.map((store) => [store.store_id, store])), [data.stores]);
  const marks = useMemo(() => marksOf(data.stores), [data.stores]);
  const stores = useMemo(
    (): MapStore[] =>
      shop.catalogue.stores.map((store) => ({
        id: store.id,
        name: shop.store(store.id),
        latitude: store.latitude,
        longitude: store.longitude,
        mark: marks.get(store.id) ?? 'fine',
      })),
    [shop, marks],
  );
  const lorries = useMemo(
    (): MapLorry[] =>
      data.lorries.map((lorry) => ({
        id: lorry.id,
        fromStoreId: lorry.from_store_id,
        toStoreId: lorry.to_store_id,
        load: lorry.crates / Math.max(lorry.crates_max, 1),
        state: stateOnMap(lorry),
      })),
    [data.lorries],
  );
  const giveUp = useCallback(() => {
    setBroken(true);
    setView('list');
  }, []);
  const chooseLorry = (id: number) => {
    onSearch({ ...search, lorry: search.lorry === id ? undefined : id });
  };
  const chooseStore = (id: number) => {
    onSearch({ store: search.store === id ? undefined : id });
  };
  const note = (id: number) => {
    const store = stock.get(id);
    return store ? t('stock.storeNote', { much: store.too_much, short: store.short }) : '';
  };
  const own = me.store_id === null ? '' : shop.store(me.store_id);

  return (
    <Page>
      <PageHead
        title={own ? t('stock.titleStore', { store: own }) : t('stock.title')}
        actions={
          mayDecide &&
          open.length > 1 && (
            <Button
              look="tag"
              busy={busy}
              onClick={() => {
                decide(
                  open.map((lorry) => lorry.id),
                  'approve',
                );
              }}
            >
              {t('stock.approveAll', { count: open.length })}
            </Button>
          )
        }
      >
        {t('stock.intro')}
      </PageHead>

      <Facts>
        <Fact label={t('stock.fact.gain')} hint={t('stock.fact.gainHint')}>
          <Signed value={data.gain_fils} unit="fils" quiet />
        </Fact>
        <Fact
          label={t('stock.fact.empty')}
          hint={t('stock.fact.emptyHint', { percent: share(data.empty_shelf_without_percent) })}
        >
          <bdi>{share(data.empty_shelf_percent)}</bdi>
        </Fact>
        <Fact
          label={t('stock.fact.units')}
          hint={t('stock.lorries', { count: data.lorries.filter((one) => stateOnMap(one) !== 'no').length })}
        >
          <Whole value={data.units} />
        </Fact>
        <Fact label={t('stock.fact.way')} hint={<Cost fils={data.cost_fils} />}>
          <bdi>{t('stock.km', { km: Math.round(data.kilometres) })}</bdi>
        </Fact>
      </Facts>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(22rem,1fr)]">
        <Panel
          flush
          title={t('stock.mapTitle')}
          actions={
            <Segmented
              label={t('stock.view')}
              value={view}
              onValueChange={setView}
              options={[
                { value: 'map', label: t('stock.asMap'), icon: <MapPinned aria-hidden className="size-4" /> },
                { value: 'list', label: t('stock.asList'), icon: <List aria-hidden className="size-4" /> },
              ]}
            />
          }
        >
          {view === 'map' ? (
            <StockMap
              className="h-88 sm:h-120 xl:h-160"
              stores={stores}
              lorries={lorries}
              chosenLorry={search.lorry ?? null}
              chosenStore={search.store ?? null}
              onLorry={chooseLorry}
              onStore={chooseStore}
              onBroken={giveUp}
              note={note}
            />
          ) : (
            <>
              {broken && <p className="bg-mark-soft px-5 py-2.5 text-sm">{t('stock.map.broken')}</p>}
              <StoreList stores={stores} stock={stock} chosen={search.store} onChoose={chooseStore} />
            </>
          )}
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 border-t px-5 py-3 text-[0.8125rem] text-soft">
            {MARKS.map((mark) => (
              <li key={mark} className="inline-flex items-center gap-2">
                <StoreMarkIcon mark={mark} />
                {t(`stock.mark.${mark}`)}
              </li>
            ))}
            {view === 'map' && (
              <li className="inline-flex items-center gap-2">
                <span aria-hidden className="h-1 w-6 rounded-full bg-ink" />
                {t('stock.lineLegend')}
              </li>
            )}
          </ul>
        </Panel>

        <Panel
          flush
          title={t('stock.lorriesTitle')}
          hint={mayDecide ? t('stock.lorriesHint') : undefined}
          actions={
            search.store && (
              <Button
                look="quiet"
                size="sm"
                onClick={() => {
                  onSearch({});
                }}
              >
                {shop.store(search.store)}
                <X aria-hidden className="size-4" />
                <span className="sr-only">{t('stock.allStores')}</span>
              </Button>
            )
          }
        >
          {tonight.length === 0 && (
            <Empty title={t('stock.empty.title')}>
              {search.store
                ? t('stock.empty.store', { store: shop.store(search.store) })
                : t('stock.empty.none')}
            </Empty>
          )}
          {shown.length > 0 && (
            <ul className="xl:max-h-160 xl:overflow-y-auto">
              {[...tonight, ...lastNight].map((lorry) => (
                <Fragment key={lorry.id}>
                  {lorry === lastNight[0] && (
                    <li className="border-t bg-ground px-5 py-2 text-[0.8125rem] font-semibold text-soft">
                      {t('stock.lastNight')}
                    </li>
                  )}
                  <LorryItem
                    lorry={lorry}
                    open={lorry.id === search.lorry}
                    onToggle={() => {
                      chooseLorry(lorry.id);
                    }}
                    mayDecide={mayDecide}
                    busy={busy}
                    onDecide={(decision) => {
                      decide([lorry.id], decision);
                    }}
                  />
                </Fragment>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Cases cases={data.cases} store={search.store} />
    </Page>
  );
}

function Whole({ value }: { value: number }) {
  const t = useT();
  return <bdi>{t('stock.packs', { count: value })}</bdi>;
}

function Cost({ fils }: { fils: number }) {
  const t = useT();
  const money = useMoney();
  return <>{t('stock.fact.cost', { money: money.sum(fils) })}</>;
}

/** One lorry: where from, where to, how full, and what it brings after its own cost. Open, it shows what is on it. */
function LorryItem({
  lorry,
  open,
  onToggle,
  mayDecide,
  busy,
  onDecide,
}: {
  lorry: Lorry;
  open: boolean;
  onToggle: () => void;
  mayDecide: boolean;
  busy: boolean;
  onDecide: (decision: 'approve' | 'reject') => void;
}) {
  const t = useT();
  const shop = useShop();
  const full = Math.min(1, lorry.crates / Math.max(lorry.crates_max, 1));
  return (
    <li className={cn('border-t', open && 'bg-tag-soft')}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="grid w-full gap-2 px-5 py-3.5 text-start -outline-offset-2 hover:bg-ink/4"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 font-semibold">
            <span>{shop.store(lorry.from_store_id)}</span>
            <ArrowRight aria-label={t('stock.to')} className="size-4 shrink-0 rtl:rotate-180" />
            <span>{shop.store(lorry.to_store_id)}</span>
          </span>
          <Signed value={lorry.gain_fils} unit="fils" quiet />
        </span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="block h-2 w-16 rounded-full bg-sunken ring-1 ring-rule ring-inset">
              <span
                className="block h-full rounded-full bg-ink"
                style={{ width: `${String(full * 100)}%` }}
              />
            </span>
            {t('stock.load', { crates: Math.round(lorry.crates), most: lorry.crates_max })}
          </span>
          <span>{t('stock.km', { km: Math.round(lorry.kilometres) })}</span>
          <span>
            {t('stock.costs')} <Money fils={lorry.cost_fils} />
          </span>
          {lorry.state !== 'open' && <LorryState state={lorry.state} />}
        </span>
      </button>
      {open && (
        <div className="grid gap-3 px-5 pb-4">
          <table className="w-full text-sm">
            <caption className="sr-only">{t('stock.onIt')}</caption>
            <thead className="text-start text-[0.8125rem] text-soft">
              <tr>
                <th scope="col" className="pb-1 text-start font-medium">
                  {t('stock.onIt')}
                </th>
                <th scope="col" className="pb-1 text-end font-medium">
                  {t('stock.packsHead')}
                </th>
                <th scope="col" className="pb-1 text-end font-medium">
                  {t('stock.brings')}
                </th>
              </tr>
            </thead>
            <tbody>
              {lorry.lines.map((line) => (
                <tr key={line.product_id} className="border-t border-ink/10 align-top">
                  <td className="py-1.5 pe-2">{shop.product(line.product_id)}</td>
                  <td className="py-1.5 text-end num">{line.units}</td>
                  <td className="py-1.5 text-end">
                    <Money fils={line.gain_fils} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {lorry.decided_by && (
            <p className="text-sm text-soft">{t('stock.decidedBy', { name: lorry.decided_by })}</p>
          )}
          {lorry.state === 'open' && mayDecide && (
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                busy={busy}
                onClick={() => {
                  onDecide('reject');
                }}
              >
                {t('stock.reject')}
              </Button>
              <Button
                size="sm"
                look="ink"
                busy={busy}
                onClick={() => {
                  onDecide('approve');
                }}
              >
                <Truck aria-hidden className="size-4 rtl:-scale-x-100" />
                {t('stock.approve')}
              </Button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function LorryState({ state }: { state: Lorry['state'] }) {
  const t = useT();
  const tone = {
    open: 'tag',
    approved: 'gain',
    on_the_road: 'rival',
    arrived: 'gain',
    rejected: 'plain',
    over: 'line',
  } as const;
  return <Chip tone={tone[state]}>{t(`stock.state.${state}`)}</Chip>;
}

/** The stores without the map: the same marks, the same choice. */
function StoreList({
  stores,
  stock,
  chosen,
  onChoose,
}: {
  stores: readonly MapStore[];
  stock: ReadonlyMap<number, Api['StoreStock']>;
  chosen: number | undefined;
  onChoose: (id: number) => void;
}) {
  const t = useT();
  const rows = [...stores].sort(
    (a, b) => (stock.get(b.id)?.worth_fils ?? 0) - (stock.get(a.id)?.worth_fils ?? 0),
  );
  return (
    <Table caption={t('stock.storesCaption')} boxClassName="xl:max-h-160 xl:overflow-y-auto">
      <thead>
        <tr>
          <Th>{t('stock.store')}</Th>
          <Th numeric>{t('stock.much')}</Th>
          <Th numeric>{t('stock.little')}</Th>
          <Th numeric>{t('stock.worth')}</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((store) => {
          const row = stock.get(store.id);
          return (
            <Tr key={store.id} chosen={store.id === chosen}>
              <Td>
                <button
                  type="button"
                  aria-pressed={store.id === chosen}
                  onClick={() => {
                    onChoose(store.id);
                  }}
                  className="inline-flex items-center gap-2 font-semibold hover:underline"
                >
                  <StoreMarkIcon mark={store.mark} />
                  {store.name}
                </button>
              </Td>
              <Td numeric>{row?.too_much ?? 0}</Td>
              <Td numeric>{row?.short ?? 0}</Td>
              <Td numeric>
                <Money fils={row?.worth_fils ?? 0} />
              </Td>
            </Tr>
          );
        })}
      </tbody>
    </Table>
  );
}
