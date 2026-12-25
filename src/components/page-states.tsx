import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';
import { useT } from '~/i18n';
import { Page, Panel } from './ui/page';
import { Failed, Skeleton, SkeletonRows } from './ui/state';

/** `pendingComponent` of a page: a title and two sheets, in about the size of what comes. */
export function PageWaiting() {
  const t = useT();
  return (
    <Page>
      <div role="status" className="grid gap-3">
        <span className="sr-only">{t('common.loading')}</span>
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <Panel>
        <Skeleton className="h-64" />
      </Panel>
      <Panel flush>
        <SkeletonRows rows={6} />
      </Panel>
    </Page>
  );
}

/** `errorComponent` of a page: what happened in words, and another try. The frame around it stays. */
export function PageFailed({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const { reset: forget } = useQueryErrorResetBoundary();
  return (
    <Page>
      <Panel>
        <Failed
          error={error}
          onRetry={() => {
            forget();
            reset();
            void router.invalidate();
          }}
        />
      </Panel>
    </Page>
  );
}
