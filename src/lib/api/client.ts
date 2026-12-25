import createClient from 'openapi-fetch';
import { send } from './send';
import type { components, paths } from './schema';

/** Shapes of the contract by their name: `Api['ProposalRow']`. */
export type Api = components['schemas'];

// A request needs a whole address. In the browser it is this site; on the server only the path is used.
const origin = typeof window === 'undefined' ? 'http://thaman.internal' : window.location.origin;

export const api = createClient<paths>({ baseUrl: origin, fetch: (request) => send(request) });
