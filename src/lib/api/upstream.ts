import { proxy } from '~/lib/proxy';

/** Answers a request for /api on the server: from the real API, or from the examples in src/examples when the site was
 *  started or built with EXAMPLES=1. The condition is a constant of the build, so a usual build contains no example. */
export async function answerApi(request: Request): Promise<Response> {
  if (__EXAMPLES__) {
    const { answer } = await import('~/examples');
    return answer(request);
  }
  return proxy(request, {
    origin: process.env.API_ORIGIN ?? 'http://127.0.0.1:4020',
    secret: process.env.PROXY_SECRET,
  });
}
