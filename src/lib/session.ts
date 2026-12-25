import { useSuspenseQuery, type QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';
import { meQuery } from '~/lib/api/queries';
import { may, type Me, type Permission } from '~/lib/rights';

/** For `beforeLoad` of everything behind the welcome page: whoever has no desk yet goes there and chooses a role. */
export async function requireDesk(queryClient: QueryClient): Promise<Me> {
  const me = await queryClient.ensureQueryData(meQuery);
  // The router throws redirects; that is its way to leave a page before it is shown.
  if (!me) throw redirect({ to: '/' });
  return me;
}

/** The person of this visit. Only for pages behind `requireDesk`. */
export function useMe(): Me {
  const { data } = useSuspenseQuery(meQuery);
  if (!data) throw new Error('useMe needs a page behind requireDesk');
  return data;
}

export const useMay = (permission: Permission): boolean => may(useMe(), permission);
