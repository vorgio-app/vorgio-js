import { create } from './checkouts';

export type {
  CreateOptions,
  CheckoutHandle,
  ConfirmedPayload,
  ProblemDetails,
} from './types';

/**
 * Public surface — the only runtime export.
 *
 * - `<script src="…/vorgio.js">` attaches this object to `window.Vorgio`,
 *   so the documented `Vorgio.checkouts.create({ … })` call works as-is.
 * - ESM consumers `import { checkouts } from '@vorgio-app/vorgio-js'` or
 *   the namespace default — same shape either way.
 */
export const checkouts = { create };

export default { checkouts };
