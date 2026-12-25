import { useQuery } from '@tanstack/react-query';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';

type Health = { status: 'ok' | 'warming_up' };

async function readHealth({ signal }: { signal: AbortSignal }): Promise<Health> {
  const answer = await fetch('/api/v1/health', { signal });
  if (!answer.ok) throw new Error(`The API answered ${String(answer.status)}`);
  return (await answer.json()) as Health;
}

/** Free hosts put the API to sleep. This line says so instead of leaving somebody in front of a dead form. */
export function ServiceStatus() {
  const t = useT();
  const health = useQuery({
    queryKey: ['health'],
    queryFn: readHealth,
    refetchInterval: (query) => (query.state.data?.status === 'ok' ? false : 3_000),
  });
  const state = health.isPending ? 'checking' : health.data?.status === 'ok' ? 'up' : 'down';
  return (
    <p role="status" data-status={state} className="flex items-center gap-2 text-sm text-soft">
      <span
        aria-hidden
        className={cn(
          'size-2 rounded-full',
          state === 'up' && 'bg-gain',
          state === 'down' && 'bg-tag',
          state === 'checking' && 'animate-pulse bg-field',
        )}
      />
      {t(`status.${state}`)}
    </p>
  );
}
