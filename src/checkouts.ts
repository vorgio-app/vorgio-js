import { parseClientSecret } from './secret';
import { postJson, VorgioHttpError } from './http';
import { Widget } from './widget';
import type { CheckoutHandle, CreateOptions, ProblemDetails } from './types';

const DEFAULT_BASE_URL = 'https://app.vorgio.example';

interface ConfirmResponseData {
  data: {
    id: string;
    status: 'confirmed';
    return_url: string | null;
    invoice: {
      id: string;
      number: string;
      client?: { email?: string };
    };
  };
}

/**
 * Resolves the container option to an actual element, mounts a {@link Widget},
 * and wires the confirm action to {@link postJson}. The returned
 * {@link CheckoutHandle} only carries an `unmount()` — calls to `confirm`
 * happen in response to the user clicking the button rendered inside.
 */
export function create(options: CreateOptions): CheckoutHandle {
  const root = resolveContainer(options.container);
  if (root === null) {
    throw new Error('vorgio-js: container did not resolve to an element.');
  }

  const parsed = parseClientSecret(options.clientSecret);
  const baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, '');
  const confirmUrl = `${baseUrl}/api/v1/checkout-intents/${parsed.intentId}/confirm`;

  const widget = new Widget(root, options.locale, {
    onConfirm: async () => {
      widget.renderPending();
      try {
        const result = await postJson<ConfirmResponseData>(confirmUrl, {
          client_secret: parsed.raw,
        });
        const invoice = result.data.invoice;
        const email = invoice.client?.email;
        widget.renderSuccess(email);
        options.onConfirmed?.({
          invoiceId: invoice.id,
          invoiceNumber: invoice.number,
        });
        const returnUrl = options.returnUrl ?? result.data.return_url ?? undefined;
        if (returnUrl) {
          setTimeout(() => {
            try {
              window.location.assign(returnUrl);
            } catch {
              /* SSR / sandboxed iframe — swallow */
            }
          }, 1500);
        }
      } catch (err) {
        const problem = isHttpError(err)
          ? err.problem
          : ({
              type: 'about:blank',
              title: 'Unexpected error',
              status: 0,
              detail: err instanceof Error ? err.message : String(err),
            } satisfies ProblemDetails);
        widget.renderError(problem);
        options.onError?.(problem);
      }
    },
  });

  return {
    unmount: () => widget.unmount(),
  };
}

function resolveContainer(container: string | HTMLElement): HTMLElement | null {
  if (typeof container === 'string') {
    if (typeof document === 'undefined') return null;
    return document.querySelector<HTMLElement>(container);
  }
  return container;
}

function isHttpError(err: unknown): err is VorgioHttpError {
  return err instanceof VorgioHttpError;
}
