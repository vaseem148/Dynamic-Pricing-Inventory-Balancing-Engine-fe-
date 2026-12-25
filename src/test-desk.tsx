import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configure, render } from '@testing-library/react';
import { Suspense, type ReactNode } from 'react';
import { vi } from 'vitest';
import { Toaster } from '~/components/ui/toast';
import { answer } from '~/examples';
import { LocaleProvider } from '~/i18n';
import type { Locale } from '~/i18n/locale';
import type { Api } from '~/lib/api/client';

/** A page as somebody at a desk gets it, for tests: the examples answer in place of the server. Every test file says
 *
 *      vi.mock('~/lib/api/send', async () => ({ send: (await import('~/test-desk')).send }));
 */
// A whole page with hundreds of lines takes a moment in jsdom, longer on a busy computer.
configure({ asyncUtilTimeout: 15_000 });
vi.setConfig({ testTimeout: 45_000 });

let cookie = '';
let asked: { method: string; path: string; body: unknown }[] = [];

export async function send(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  const text = await request.text();
  asked.push({
    method: request.method,
    path: pathname.replace('/api/v1', ''),
    body: text ? (JSON.parse(text) as unknown) : undefined,
  });
  // A browser would not let a program set this header; here nobody stands in the way.
  const headers = new Headers(request.headers);
  headers.set('cookie', cookie);
  const response = await answer(
    new Request(request.url, { method: request.method, headers, ...(text ? { body: text } : {}) }),
  );
  cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
  return response;
}

/** What the pages have sent that changes something, in order. */
export const sent = () => asked.filter(({ method }) => method !== 'GET');

export async function get<Body>(path: string): Promise<Body> {
  const response = await send(new Request(`${window.location.origin}/api/v1${path}`));
  return (await response.json()) as Body;
}

/** Signs in and shows the page. */
export async function visit(
  page: ReactNode,
  {
    role = 'manager',
    store = null,
    locale = 'en',
  }: Partial<Omit<Api['SignIn'], 'store_id'>> & {
    store?: number | null;
    locale?: Locale;
  } = {},
) {
  // jsdom lays nothing out: whoever measures the room gets a wide one, once.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  Element.prototype.scrollIntoView = vi.fn();
  cookie = '';
  await send(
    new Request(`${window.location.origin}/api/v1/session`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role, store_id: store }),
    }),
  );
  asked = [];
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LocaleProvider locale={locale}>
        <Suspense fallback="waiting">{page}</Suspense>
        <Toaster dir="ltr" />
      </LocaleProvider>
    </QueryClientProvider>,
  );
}
