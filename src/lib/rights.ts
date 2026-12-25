import type { Api } from '~/lib/api/client';

export type Me = Api['Me'];
export type Role = Me['role'];
export type Permission = Me['may'][number];

/** What somebody may do is decided by the API, which sends the list with the session. The pages only hide what would be
 *  refused anyway. */
export const may = (me: Me | null | undefined, permission: Permission): boolean =>
  me?.may.includes(permission) ?? false;

/** The page on which a role begins its day. A store manager has nothing to do with the prices of the chain. */
export const homeOf = (role: Role) => (role === 'store' ? '/fresh' : '/today');
