import { z } from 'zod';

/** An id in the address of a page. Something else than a number is left out: an old or mistyped link still opens. */
export const idInAddress = z.number().int().positive().optional().catch(undefined);
