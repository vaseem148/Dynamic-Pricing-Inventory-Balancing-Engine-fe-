const KEY = 'thaman-desk';

/** A note of this browser that it has a desk. The session is in a cookie that no script can see, so without the note the
 *  first page would have to ask the server for everybody who has never been here, and be told "401" each time. */
export function noteDesk(there: boolean): void {
  try {
    if (there) localStorage.setItem(KEY, 'yes');
    else localStorage.removeItem(KEY);
  } catch {
    // No storage in this browser: then nobody is welcomed back, and everything else works.
  }
}

export function hasDeskNote(): boolean {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}
