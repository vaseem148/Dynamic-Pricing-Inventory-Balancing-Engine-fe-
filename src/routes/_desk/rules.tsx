import { createFileRoute } from '@tanstack/react-router';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { RulesPage } from '~/components/rules/page';
import { rulesQuery } from '~/lib/api/queries';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/rules')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(rulesQuery).then(() => undefined),
  head: titled('rules.title'),
  component: RulesPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
