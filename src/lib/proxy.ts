/** Passes a request on to the API, so that the browser only ever talks to this site and its cookies stay first-party.
 *  Pure functions of the request and the settings: tested without a server. */

export type ProxySettings = { origin: string; secret: string | undefined };

const TIMEOUT_MS = 60_000;

/** Headers that belong to one connection and are never passed on (RFC 9110, section 7.6.1), and those we set ourselves. */
const DROP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
  'accept-encoding',
  'x-thaman-proxy',
  'x-thaman-client',
]);

/** The visitor's address. Vercel overwrites `x-forwarded-for`, so its first entry cannot be made up there. */
export function clientAddress(headers: Headers): string | undefined {
  return headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined;
}

export function upstreamHeaders(headers: Headers, secret: string | undefined): Headers {
  const out = new Headers();
  headers.forEach((value, name) => {
    if (!DROP.has(name)) out.append(name, value);
  });
  const client = clientAddress(headers);
  if (secret && client) {
    out.set('x-thaman-proxy', secret);
    out.set('x-thaman-client', client);
  }
  return out;
}

export function upstreamUrl(requestUrl: string, origin: string): string {
  const url = new URL(requestUrl);
  return origin.replace(/\/+$/, '') + url.pathname + url.search;
}

function problem(status: number, code: string, detail: string): Response {
  return new Response(JSON.stringify({ type: 'about:blank', title: 'Bad gateway', status, code, detail }), {
    status,
    headers: { 'content-type': 'application/problem+json', 'cache-control': 'no-store' },
  });
}

export async function proxy(
  request: Request,
  settings: ProxySettings,
  send: typeof fetch = fetch,
): Promise<Response> {
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  let answer: Response;
  try {
    answer = await send(upstreamUrl(request.url, settings.origin), {
      method: request.method,
      headers: upstreamHeaders(request.headers, settings.secret),
      body: hasBody ? await request.arrayBuffer() : null,
      redirect: 'manual',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
  } catch {
    // Not running yet, asleep on a free host, or too slow. The page shows this as "waking up" and tries again.
    return problem(502, 'api_unreachable', 'The API does not answer.');
  }
  const headers = new Headers();
  answer.headers.forEach((value, name) => {
    // fetch has already unpacked the body, so its old length and encoding are wrong now.
    if (!DROP.has(name) && name !== 'content-encoding' && name !== 'set-cookie') headers.append(name, value);
  });
  for (const cookie of answer.headers.getSetCookie()) headers.append('set-cookie', cookie);
  return new Response(answer.body, { status: answer.status, headers });
}
