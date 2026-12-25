import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { useT } from '~/i18n';
import { takeBack } from '~/lib/api/actions';
import { changesQuery } from '~/lib/api/queries';
import { addDays, useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import { useMay, useMe } from '~/lib/session';
import { type Shop, useShop } from '~/lib/shop';
import { ReasonDialog } from '../reason-dialog';
import { Button } from '../ui/button';
import { Segmented } from '../ui/choice';
import { SearchInput } from '../ui/field';
import { Page, PageHead, Panel } from '../ui/page';
import { Empty, useProblemText } from '../ui/state';
import { toast } from '../ui/toast';
import { byMorning, canGoBack, type Change } from './days';
import { ChangeLine } from './line';

const STATES = ['planned', 'on_shelf', 'taken_back'] as const;
export type View = 'all' | Change['state'];

/** So many days are open at first; two weeks of a chain are some hundred lines. */
const DAYS = 4;

const fits = (shop: Shop, change: Change, words: string) =>
  `${shop.product(change.product_id)} ${shop.detail(change.product_id)}`.toLowerCase().includes(words);

/** What the shelf will show, what it shows, and what was taken back; each with its labels and what it has brought. */
export function ChangesPage({ view, onView }: { view: View; onView: (view: View) => void }) {
  const t = useT();
  const shop = useShop();
  const mayTakeBack = useMay('decide_prices');
  const today = useMe().clock.day;
  const { data } = useSuspenseQuery(changesQuery);
  const [words, setWords] = useState('');
  const [open, setOpen] = useState(DAYS);
  const [asking, setAsking] = useState<Change | null>(null);
  const find = useDeferredValue(words.trim().toLowerCase());
  const free = useMemo(() => canGoBack(data.items), [data.items]);
  const days = useMemo(
    () =>
      byMorning(
        data.items.filter(
          (change) => (view === 'all' || change.state === view) && (!find || fits(shop, change, find)),
        ),
      ),
    [data.items, view, find, shop],
  );
  const count = (state: Change['state']) => data.items.filter((change) => change.state === state).length;

  return (
    <Page>
      <PageHead title={t('changes.title')}>{t('changes.intro')}</PageHead>
      {data.items.length === 0 ? (
        <Panel>
          <Empty
            title={t('changes.none')}
            action={
              <Button asChild look="tag">
                <Link to="/prices">{t('changes.noneGo')}</Link>
              </Button>
            }
          >
            {t('changes.noneWhy')}
          </Empty>
        </Panel>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              label={t('changes.view')}
              value={view}
              onValueChange={onView}
              options={[
                { value: 'all', label: t('common.all'), count: data.items.length },
                ...STATES.map((state) => ({
                  value: state,
                  label: t(`changes.${state}`),
                  count: count(state),
                })),
              ]}
            />
            <SearchInput
              label={t('changes.find')}
              value={words}
              onChange={(event) => {
                setWords(event.target.value);
              }}
              className="w-full sm:w-64"
            />
          </div>
          <Panel flush>
            {days.length === 0 && (
              <Empty
                title={t('changes.noMatch')}
                action={
                  <Button
                    onClick={() => {
                      setWords('');
                      onView('all');
                    }}
                  >
                    {t('changes.noMatchGo')}
                  </Button>
                }
              >
                {t('changes.noMatchWhy')}
              </Empty>
            )}
            {days.slice(0, open).map(({ day, changes }) => (
              <section key={day} className="@container first:[&>h2]:rounded-t-lg">
                <DayHead day={day} today={today} changes={changes} />
                <ul>
                  {changes.map((change) => (
                    <ChangeLine
                      key={change.id}
                      change={change}
                      shop={shop}
                      onBack={mayTakeBack && free.has(change.id) ? setAsking : undefined}
                    />
                  ))}
                </ul>
              </section>
            ))}
            {days.length > open && (
              <div className="border-t px-4 py-2.5 sm:px-5">
                <Button
                  look="quiet"
                  size="sm"
                  className="-ms-3"
                  onClick={() => {
                    setOpen((now) => now + DAYS);
                  }}
                >
                  {t('changes.earlier')}
                </Button>
              </div>
            )}
          </Panel>
        </>
      )}
      <TakeBackDialog
        change={asking}
        shop={shop}
        onClose={() => {
          setAsking(null);
        }}
      />
    </Page>
  );
}

function DayHead({ day, today, changes }: { day: string; today: string; changes: readonly Change[] }) {
  const t = useT();
  const dates = useDates();
  const name = dates.day(day);
  const planned = changes.filter((change) => change.state === 'planned').length;
  const live = changes.filter((change) => change.state === 'on_shelf');
  const wrong = live.reduce((sum, change) => sum + change.labels - change.labels_right, 0);
  const said = planned
    ? t('changes.day.planned', { count: planned })
    : live.length
      ? t('common.both', {
          one: t('changes.day.shelf', { count: live.length }),
          two: wrong ? t('changes.day.wrong', { count: wrong }) : t('changes.day.right'),
        })
      : '';
  return (
    <h2 className="flex flex-wrap items-baseline gap-x-3 border-b bg-sunken px-4 py-2 text-base sm:px-5">
      {day === addDays(today, 1)
        ? t('changes.tomorrow', { day: name })
        : day === today
          ? t('changes.today', { day: name })
          : name}
      <span className="text-sm font-normal text-soft">{said}</span>
    </h2>
  );
}

type DialogProps = { change: Change | null; shop: Shop; onClose: () => void };

function TakeBackDialog({ change, shop, onClose }: DialogProps) {
  const t = useT();
  const money = useMoney();
  const say = useProblemText();
  const back = useMutation(takeBack(useQueryClient()));
  // The words stay while the dialog fades away.
  const [last, setLast] = useState(change);
  if (change && change !== last) setLast(change);
  const planned = last?.state === 'planned';
  const price = money.price(last?.old_fils ?? 0);
  return (
    <ReasonDialog
      open={change !== null}
      title={t('changes.ask.title')}
      send={t('changes.ask.do')}
      onClose={onClose}
      onSend={(why) => {
        onClose();
        if (!change) return;
        back.mutate(
          { change: change.id, ...why },
          {
            onSuccess: () => {
              toast.done(planned ? t('changes.done.planned') : t('changes.done.shelf', { price }));
            },
            onError: (error) => {
              toast.failed(say(error));
            },
          },
        );
      }}
    >
      {last &&
        t(planned ? 'changes.ask.planned' : 'changes.ask.shelf', {
          product: shop.product(last.product_id),
          cluster: shop.cluster(last.cluster_id),
          price,
        })}
    </ReasonDialog>
  );
}
