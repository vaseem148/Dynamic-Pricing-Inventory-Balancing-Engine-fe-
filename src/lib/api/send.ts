import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { answerApi } from './upstream';

/** Headers of the visitor's request that belong to a question asked for them while the page is made on the server. */
const PASS_ON = ['cookie', 'x-real-ip', 'x-forwarded-for', 'user-agent'];

/** Sends a request to the API. The browser goes through /api on this site; the server, while it makes the first page, asks
 *  directly and takes the visitor's cookie with it. */
export const send = createIsomorphicFn()
  .server((request: Request): Promise<Response> => {
    const visitor = getRequest().headers;
    const headers = new Headers(request.headers);
    for (const name of PASS_ON) {
      const value = visitor.get(name);
      if (value) headers.set(name, value);
    }
    return answerApi(new Request(request, { headers }));
  })
  .client((request: Request): Promise<Response> => fetch(request));
