import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { delocalize, localeOf, localize } from './i18n/locale';
import { currentPathname } from './lib/request-url';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  // One router per request on the server and one per page load in the browser, so the language is fixed here.
  const locale = localeOf(currentPathname());
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
  });
  const router = createRouter({
    routeTree,
    context: { queryClient, locale },
    rewrite: {
      input: ({ url }) => delocalize(url),
      output: ({ url }) => localize(url, locale),
    },
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0, // TanStack Query decides what is fresh
  });
  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
}

declare module '@tanstack/react-router' {
  // Extending a library needs an interface.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
