import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link, notFound, redirect, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Download, Wrench } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { z } from 'zod';
import { belongs, byUrgency, type Show } from '~/components/labels/faces';
import { LabelOf } from '~/components/labels/label-of';
import { Shelf } from '~/components/labels/shelf';
import { PageFailed } from '~/components/page-states';
import { Button } from '~/components/ui/button';
import { Segmented } from '~/components/ui/choice';
import { SearchInput } from '~/components/ui/field';
import { Page, PageHead, Panel } from '~/components/ui/page';
import { Select } from '~/components/ui/select';
import { Empty, Skeleton, useProblemText } from '~/components/ui/state';
import { toast } from '~/components/ui/toast';
import { useLocale, useT } from '~/i18n';
import { mendLabels } from '~/lib/api/actions';
import type { Api } from '~/lib/api/client';
import { storeLabelsQuery } from '~/lib/api/queries';
import { useDates } from '~/lib/dates';
import { useMoney } from '~/lib/money';
import { requireDesk, useMay, useMe } from '~/lib/session';
import { loadShop, useShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/labels/$storeId')({
  params: {
    parse: ({ storeId }) => {
      const id = Number(storeId);
      if (!Number.isInteger(id) || id < 1) throw notFound();
      return { storeId: id };
    },
    stringify: ({ storeId }) => ({ storeId: String(storeId) }),
  },
  // What somebody chose stands in the address, so that it can be sent to a colleague. Nonsense in it is ignored.
  validateSearch: z.object({
    show: z.enum(['needs', 'new', 'stickers']).optional().catch(undefined),
    category: z.coerce.number().int().positive().optional().catch(undefined),
  }),
  beforeLoad: async ({ context, params }) => {
    // A store manager sees one shelf, wherever a link leads.
    const me = await requireDesk(context.queryClient);
    if (me.store_id && me.role === 'store' && me.store_id !== params.storeId) {
      throw redirect({ to: '/labels/$storeId', params: { storeId: me.store_id } });
    }
  },
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([queryClient.ensureQueryData(storeLabelsQuery(params.storeId)), loadShop(queryClient)]).then(
      () => undefined,
    ),
  head: titled('labels.title'),
  component: StoreShelf,
  pendingComponent: Waiting,
  errorComponent: PageFailed,
});

type Pair = { label: Api['ShelfLabel']; product: Api['ProductRow'] };

function StoreShelf() {
  const { storeId } = Route.useParams();
  const t = useT();
  const locale = useLocale();
  const navigate = useNavigate();
  const me = useMe();
  const { catalogue, productOf } = useShop();
  const { data: shelf } = useSuspenseQuery(storeLabelsQuery(storeId));
  const store = catalogue.stores.find((one) => one.id === storeId);
  const pairs = useMemo<Pair[]>(
    () =>
      shelf.labels.flatMap((label) => {
        const product = productOf(label.product_id);
        return product ? [{ label, product }] : [];
      }),
    [shelf, productOf],
  );
  return (
    <Page>
      <div className="grid gap-3">
        {me.role !== 'store' && (
          <Link
            to="/labels"
            className="inline-flex min-h-8 w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-soft hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
            {t('labels.store.back')}
          </Link>
        )}
        <PageHead
          title={store?.name[locale]}
          actions={
            <>
              {me.role !== 'store' && (
                <Select
                  label={t('labels.store.change')}
                  value={String(storeId)}
                  onValueChange={(id) => {
                    void navigate({ to: '/labels/$storeId', params: { storeId: Number(id) }, search: true });
                  }}
                  options={catalogue.stores.map((one) => ({
                    value: String(one.id),
                    label: one.name[locale],
                  }))}
                />
              )}
              <Button asChild>
                <a href={`/api/v1/exports/tills.csv?store_id=${String(storeId)}`} download>
                  <Download aria-hidden className="size-4" />
                  {t('labels.files.tills')}
                </a>
              </Button>
            </>
          }
        >
          {store &&
            `${t(`terms.emirate.${store.emirate}`)}. ${t('labels.store.lead', {
              products: t('common.products', { count: shelf.store.labels }),
            })}`}
        </PageHead>
      </div>
      <Silent storeId={storeId} pairs={pairs.filter((pair) => pair.label.state === 'silent')} />
      <Labels pairs={pairs} categories={catalogue.categories} today={me.clock.day} />
    </Page>
  );
}

/** Empty rails, until the labels of this store are there. */
function Waiting() {
  const t = useT();
  return (
    <Page>
      <Skeleton className="h-10 w-56" />
      <div role="status">
        <span className="sr-only">{t('common.loading')}</span>
        <Shelf label={t('common.loading')} count={12}>
          {() => null}
        </Shelf>
      </div>
    </Page>
  );
}

/** The labels that somebody has to go to, with what they should show. */
function Silent({ storeId, pairs }: { storeId: number; pairs: readonly Pair[] }) {
  const t = useT();
  const locale = useLocale();
  const money = useMoney();
  const dates = useDates();
  const may = useMay('mend_labels');
  const me = useMe();
  const tell = useProblemText();
  const mend = useMutation(mendLabels(useQueryClient()));
  if (pairs.length === 0) return null;
  const repair = (ids: readonly number[]) => {
    mend.mutate(
      { store: storeId, product_ids: [...ids] },
      {
        onSuccess: () => toast.done(t('labels.mend.done', { count: ids.length })),
        onError: (error) => toast.failed(tell(error)),
      },
    );
  };
  return (
    <Panel
      title={t('labels.mend.title', { count: pairs.length })}
      hint={t('labels.mend.hint')}
      actions={
        may && (
          <Button
            look="tag"
            busy={mend.isPending}
            onClick={() => {
              repair(pairs.map((pair) => pair.product.id));
            }}
          >
            <Wrench aria-hidden className="size-4" />
            {t('labels.mend.all', { count: pairs.length })}
          </Button>
        )
      }
    >
      <ul className="grid gap-x-6 gap-y-5 md:grid-cols-2 2xl:grid-cols-3">
        {pairs.map(({ label, product }) => (
          <li key={product.id} className="flex items-center gap-4">
            <div className="w-44 shrink-0 sm:w-52">
              <LabelOf label={label} product={product} today={me.clock.day} />
            </div>
            <div className="grid min-w-0 gap-2">
              <p className="text-sm">
                {t('labels.should', {
                  price: money.price(label.should_show_fils),
                  till: money.price(label.till_fils),
                })}
              </p>
              <p className="text-[0.8125rem] text-soft">
                {t('labels.since', { day: dates.day(label.since) })}
              </p>
              {may && pairs.length > 1 && (
                <Button
                  size="sm"
                  className="w-fit"
                  disabled={mend.isPending}
                  aria-label={t('labels.mend.one', { name: product.name[locale] })}
                  onClick={() => {
                    repair([product.id]);
                  }}
                >
                  {t('labels.mend')}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

type LabelsProps = { pairs: readonly Pair[]; categories: readonly Api['Category'][]; today: string };

/** The shelf itself, category by category, with what can be left out of it. */
function Labels({ pairs, categories, today }: LabelsProps) {
  const t = useT();
  const locale = useLocale();
  const navigate = useNavigate({ from: Route.fullPath });
  const { show = 'all', category } = Route.useSearch();
  const [words, setWords] = useState('');
  const wanted = useDeferredValue(words.trim().toLocaleLowerCase(locale));
  const counts = (one: Show) => pairs.filter((pair) => belongs(pair.label, one, today)).length;
  const found = pairs
    .filter(
      ({ label, product }) =>
        belongs(label, show, today) &&
        (category === undefined || product.category_id === category) &&
        (wanted === '' ||
          `${product.name[locale]} ${product.brand} ${String(product.id)}`
            .toLocaleLowerCase(locale)
            .includes(wanted)),
    )
    .sort((a, b) => byUrgency(a.label, b.label));
  const shelves = categories
    .map((one) => ({ category: one, pairs: found.filter((pair) => pair.product.category_id === one.id) }))
    .filter((one) => one.pairs.length > 0);
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented<Show>
          label={t('labels.show')}
          value={show}
          onValueChange={(next) => {
            void navigate({
              search: (now) => ({ ...now, show: next === 'all' ? undefined : next }),
              replace: true,
              resetScroll: false,
            });
          }}
          options={(['all', 'needs', 'new', 'stickers'] as const).map((one) => ({
            value: one,
            label: t(`labels.show.${one}`),
            count: counts(one),
          }))}
        />
        <Select
          label={t('labels.category')}
          value={String(category ?? '')}
          onValueChange={(next) => {
            void navigate({
              search: (now) => ({ ...now, category: next ? Number(next) : undefined }),
              replace: true,
              resetScroll: false,
            });
          }}
          options={[
            { value: '', label: t('labels.category.all') },
            ...categories.map((one) => ({ value: String(one.id), label: one.name[locale] })),
          ]}
        />
        <SearchInput
          label={t('labels.search')}
          value={words}
          onChange={(event) => {
            setWords(event.target.value);
          }}
          className="min-w-48 flex-1 sm:max-w-72"
        />
      </div>
      {shelves.length === 0 && (
        <Empty
          title={t('labels.none')}
          action={
            <Button
              onClick={() => {
                setWords('');
                void navigate({ search: {}, replace: true, resetScroll: false });
              }}
            >
              {t('labels.none.show')}
            </Button>
          }
        >
          {t('labels.none.why')}
        </Empty>
      )}
      {shelves.map((one, at) => (
        <section key={one.category.id} className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <h2 className="flex items-baseline gap-2 text-[1.0625rem]">
            {one.category.name[locale]}
            <span className="num text-sm font-medium text-soft">{one.pairs.length}</span>
          </h2>
          <Shelf label={one.category.name[locale]} count={one.pairs.length} eager={at === 0}>
            {() =>
              one.pairs.map(({ label, product }) => (
                <li key={product.id}>
                  <LabelOf label={label} product={product} today={today} />
                </li>
              ))
            }
          </Shelf>
        </section>
      ))}
    </section>
  );
}
