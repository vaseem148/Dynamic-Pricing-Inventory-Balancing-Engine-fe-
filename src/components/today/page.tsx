import { useSuspenseQuery } from '@tanstack/react-query';
import { useT } from '~/i18n';
import { todayQuery } from '~/lib/api/queries';
import { addDays } from '~/lib/dates';
import { useMoney, useShare } from '~/lib/money';
import { useMe } from '~/lib/session';
import { Page, PageHead } from '../ui/page';
import { changeOf } from './figures';
import { ComesNext } from './next';
import { Night } from './night';
import { OldRule } from './old-rule';
import { Waiting } from './waiting';
import { Yesterday } from './yesterday';

/** What somebody who answers for the prices wants to know at eight in the morning. */
export function TodayPage() {
  const t = useT();
  const me = useMe();
  const money = useMoney();
  const share = useShare(1);
  const { data: page } = useSuspenseQuery(todayQuery);
  const { yesterday, week_before: before } = page;
  const change = changeOf(yesterday.profit_fils, before.profit_fils) ?? 0;
  const way = Math.abs(change) < 0.05 ? 'same' : change > 0 ? 'more' : 'less';
  const profit = money.sum(yesterday.profit_fils);
  return (
    <Page>
      <PageHead title={t('today.title', { name: me.name.split(' ')[0] ?? me.name })}>
        {way === 'same'
          ? t('today.intro.same', { profit })
          : t(`today.intro.${way}`, { profit, percent: share(Math.abs(change)) })}
      </PageHead>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_23rem] xl:grid-rows-[auto_1fr_auto]">
        <OldRule against={page.against_old_rule} className="xl:row-span-2" />
        <Waiting items={page.to_do} />
        <ComesNext events={page.events} className="xl:col-start-2 xl:row-start-2" />
        <Yesterday page={page} className="xl:col-start-1" />
        <Night news={page.news} today={addDays(yesterday.day, 1)} className="xl:col-start-2" />
      </div>
    </Page>
  );
}
