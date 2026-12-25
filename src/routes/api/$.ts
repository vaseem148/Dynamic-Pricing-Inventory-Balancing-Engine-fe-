import { createFileRoute } from '@tanstack/react-router';
import { answerApi } from '~/lib/api/upstream';

const answer = ({ request }: { request: Request }) => answerApi(request);

/** Everything under /api goes to the Thaman API. The live stream is the exception: it connects to the API directly. */
export const Route = createFileRoute('/api/$')({
  server: { handlers: { GET: answer, POST: answer, PUT: answer, PATCH: answer, DELETE: answer } },
});
