import { createFileRoute } from '@tanstack/react-router';
import { FirstProposal } from '~/components/prices/page';

/** Nobody has opened a proposal: a laptop shows the first of the list, a phone only the list. */
export const Route = createFileRoute('/_desk/prices/')({ component: FirstProposal });
