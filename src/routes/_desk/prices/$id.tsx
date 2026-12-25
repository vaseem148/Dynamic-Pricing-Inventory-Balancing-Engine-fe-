import { createFileRoute, notFound } from '@tanstack/react-router';
import { OpenProposal, ProposalFailed, ProposalWaiting } from '~/components/prices/page';
import { proposalQuery } from '~/lib/api/queries';

export const Route = createFileRoute('/_desk/prices/$id')({
  loader: async ({ context: { queryClient }, params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id < 1) throw notFound();
    await queryClient.ensureQueryData(proposalQuery(id));
  },
  component: Open,
  pendingComponent: ProposalWaiting,
  errorComponent: ProposalFailed,
});

function Open() {
  return <OpenProposal id={Number(Route.useParams().id)} />;
}
