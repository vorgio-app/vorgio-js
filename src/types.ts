/**
 * Options accepted by `Vorgio.checkouts.create()`.
 *
 * The widget only needs the `clientSecret` minted by the shop's server via
 * `POST /v1/checkout-intents`. The intent id is folded into that secret in
 * `cs_{id}_secret_{rand}` form (Stripe-style), so the bundle parses it
 * internally and integrators don't have to thread two values through HTML.
 */
export interface CreateOptions {
  clientSecret: string;
  container: string | HTMLElement;
  locale?: 'de' | 'en';
  returnUrl?: string;
  /** Defaults to `https://app.vorgio.example`. Override for staging / self-hosted. */
  baseUrl?: string;
  onConfirmed?: (payload: ConfirmedPayload) => void;
  onError?: (error: ProblemDetails) => void;
}

export interface ConfirmedPayload {
  invoiceId: string;
  invoiceNumber: string;
}

/**
 * RFC 7807 problem-details shape. The Vorgio API returns this for all 4xx /
 * 5xx responses; the bundle passes the server's body through verbatim and
 * synthesizes one for transport-layer failures (status 0).
 */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  [key: string]: unknown;
}

export interface CheckoutHandle {
  /** Removes the widget DOM and detaches listeners. Safe to call repeatedly. */
  unmount(): void;
}
