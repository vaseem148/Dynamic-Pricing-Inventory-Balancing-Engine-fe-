import type { Api } from '~/lib/api/client';
import { addDays } from '~/lib/dates';

type ComparedDay = Api['AgainstOldRule']['days'][number];
type NewsItem = Api['NewsItem'];

/** Day by day what the desk has earned more than the old rule, and what that makes up to the day. */
export function addedUp(days: readonly ComparedDay[]) {
  let soFar = 0;
  return days.map((day) => {
    const more = day.ours_fils - day.old_rule_fils;
    soFar += more;
    return { ...day, more, soFar };
  });
}

/** From one number to another in percent; nothing to say when there was nothing before. */
export const changeOf = (now: number, before: number) => (before === 0 ? null : (now / before - 1) * 100);

/** What is written about the new morning. Everything else is about the day that closed before it. */
const OF_THE_MORNING = new Set<NewsItem['code']>([
  'sold_out',
  'event_starts',
  'event_ends',
  'prices_live',
  'labels_silent',
  'proposals_ready',
]);

/** The news as somebody finds them on each morning, the latest morning first. */
export function newsByMorning(news: readonly NewsItem[]): { morning: string; items: NewsItem[] }[] {
  const mornings = new Map<string, NewsItem[]>();
  for (const item of news) {
    const morning = OF_THE_MORNING.has(item.code) ? item.day : addDays(item.day, 1);
    mornings.set(morning, [...(mornings.get(morning) ?? []), item]);
  }
  return [...mornings]
    .map(([morning, items]) => ({ morning, items }))
    .sort((a, b) => b.morning.localeCompare(a.morning));
}
