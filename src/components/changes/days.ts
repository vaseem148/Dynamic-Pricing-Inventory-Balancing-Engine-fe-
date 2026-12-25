import type { Api } from '~/lib/api/client';

export type Change = Api['PriceChange'];

/** The changes of each morning, the latest morning first; within a day the latest decision first. */
export function byMorning(changes: readonly Change[]): { day: string; changes: Change[] }[] {
  const days = new Map<string, Change[]>();
  for (const change of changes) {
    const same = days.get(change.starts);
    if (same) same.push(change);
    else days.set(change.starts, [change]);
  }
  return [...days]
    .map(([day, some]) => ({ day, changes: some.sort((a, b) => b.id - a.id) }))
    .sort((a, b) => b.day.localeCompare(a.day));
}

/** Only the newest price of a product in a cluster can be taken back; for the ones before it the shelf has moved on.
 *  A price that belongs to an experiment stays until the experiment is over. */
export function canGoBack(changes: readonly Change[]): ReadonlySet<number> {
  const newest = new Map<string, Change>();
  for (const change of changes) {
    if (change.state === 'taken_back') continue;
    const place = `${String(change.product_id)}-${String(change.cluster_id)}`;
    const before = newest.get(place);
    if (!before || change.id > before.id) newest.set(place, change);
  }
  return new Set(
    [...newest.values()].filter((change) => change.source !== 'experiment').map((change) => change.id),
  );
}
