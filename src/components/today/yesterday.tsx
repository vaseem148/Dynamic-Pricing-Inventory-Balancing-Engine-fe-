import { useNumberFormat, useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { useDates } from '~/lib/dates';
import { useMoney, useShare } from '~/lib/money';
import { Sparkline } from '../sparkline';
import { Signed } from '../ui/number';
import { Fact, Facts, Panel } from '../ui/page';
import { changeOf } from './figures';

type Day = Api['DayFigures'];
type Name = 'sales' | 'profit' | 'visits' | 'wasted' | 'empty';

const VALUES: Record<Name, (day: Day) => number> = {
  sales: (day) => day.sales_fils,
  profit: (day) => day.profit_fils,
  visits: (day) => day.visits,
  wasted: (day) => day.wasted_fils,
  empty: (day) => day.empty_shelf_percent,
};
const NAMES = Object.keys(VALUES) as Name[];

/** The day that closed last night, against the same weekday a week before, with four weeks behind each number. */
export function Yesterday({ page, className }: { page: Api['TodayPage']; className?: string }) {
  const t = useT();
  const money = useMoney();
  const share = useShare(1);
  const whole = useNumberFormat({ maximumFractionDigits: 0 });
  const dates = useDates();
  const { yesterday, week_before: before, last_days: days } = page;
  const written: Record<Name, (value: number) => string> = {
    sales: money.sum,
    profit: money.sum,
    wasted: money.sum,
    visits: (value) => whole.format(value),
    empty: share,
  };
  return (
    <Panel
      className={className}
      title={t('today.yesterday.title', { day: dates.day(yesterday.day) })}
      hint={t('today.yesterday.hint')}
    >
      <Facts className="sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-3">
        {NAMES.map((name) => {
          const value = VALUES[name];
          const change = changeOf(value(yesterday), value(before));
          const label = t(`today.yesterday.${name}`);
          return (
            <Fact
              key={name}
              label={label}
              hint={
                name === 'empty' || change === null ? (
                  t('today.yesterday.beforeWas', { value: written[name](value(before)) })
                ) : (
                  <Signed value={change} unit="percent" goodWhen={name === 'wasted' ? 'down' : 'up'} />
                )
              }
            >
              <bdi className="text-2xl xl:text-[1.75rem]">{written[name](value(yesterday))}</bdi>
              <Sparkline
                values={days.map(value)}
                label={t('today.yesterday.weeks', { name: label })}
                className="mt-2 block h-9 w-32"
              />
            </Fact>
          );
        })}
      </Facts>
    </Panel>
  );
}
