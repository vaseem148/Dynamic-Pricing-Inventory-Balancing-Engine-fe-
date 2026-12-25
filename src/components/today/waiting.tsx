import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useMoney } from '~/lib/money';
import { useMay } from '~/lib/session';
import { Button } from '../ui/button';
import { Panel } from '../ui/page';
import { Empty } from '../ui/state';

type ToDo = Api['ToDoItem'];

const PLACES = {
  proposals: '/prices',
  markdowns: '/fresh',
  lorries: '/stock',
  silent_labels: '/labels',
  experiments: '/experiments',
} as const satisfies Record<ToDo['kind'], string>;

/** What somebody has to decide today, with its worth. Each line leads to its page. */
export function Waiting({ items }: { items: readonly ToDo[] }) {
  const t = useT();
  const mayDecide = useMay('decide_prices');
  const waiting = items.filter((item) => item.count > 0);
  const prices = waiting.find((item) => item.kind === 'proposals');
  return (
    <Panel flush title={t('today.wait.title')}>
      {waiting.length === 0 ? (
        <Empty title={t('today.wait.none')} className="py-8">
          {t('today.wait.noneWhy')}
        </Empty>
      ) : (
        <ul className="border-t">
          {waiting.map((item) => (
            <li key={item.kind} className="border-b last:border-b-0">
              <Link
                to={PLACES[item.kind]}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3.5 -outline-offset-2 hover:bg-ground sm:px-5"
              >
                <span className="grid gap-0.5">
                  <span className="font-semibold">{t(`today.wait.${item.kind}`, { count: item.count })}</span>
                  <Worth item={item} />
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 text-soft transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {prices && (
        <div className="border-t p-4 sm:p-5">
          <Button asChild look="tag" size="lg" className="w-full">
            <Link to="/prices">
              {mayDecide ? t('today.wait.go', { count: prices.count }) : t('today.wait.look')}
            </Link>
          </Button>
        </div>
      )}
    </Panel>
  );
}

function Worth({ item: { kind, worth_fils: worth } }: { item: ToDo }) {
  const t = useT();
  const money = useMoney();
  if (kind === 'silent_labels' || kind === 'experiments') {
    return <span className="text-sm text-soft">{t(`today.wait.why.${kind}`)}</span>;
  }
  if (!worth) return null;
  return (
    <span className="text-sm text-soft">{t(`today.wait.worth.${kind}`, { value: money.sum(worth) })}</span>
  );
}
