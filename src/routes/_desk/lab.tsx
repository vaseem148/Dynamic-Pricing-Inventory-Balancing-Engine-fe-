import { createFileRoute } from '@tanstack/react-router';
import { LabPage } from '~/components/lab/page';
import { PageFailed, PageWaiting } from '~/components/page-states';
import { labQuery } from '~/lib/api/queries';
import { titled } from '~/lib/title';

export const Route = createFileRoute('/_desk/lab')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(labQuery).then(() => undefined),
  head: titled('lab.title'),
  component: LabPage,
  pendingComponent: PageWaiting,
  errorComponent: PageFailed,
});
