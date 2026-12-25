import { createFileRoute } from '@tanstack/react-router';
import { CalendarPage } from '~/components/calendar/page';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { calendarQuery } from '~/lib/api/queries';
import { loadShop } from '~/lib/shop';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/calendar')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(calendarQuery), loadShop(queryClient)]).then(() => undefined),
  head: titled('calendar.title'),
  component: CalendarPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
