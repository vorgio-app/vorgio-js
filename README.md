# vorgio-js

Official browser SDK for the [Vorgio](https://vorgio.app) invoicing API.
Full integration guide:
[vorgio.app/docs/integrations/payment-provider/11-js-widget](https://vorgio.app/docs/integrations/payment-provider/11-js-widget).

A tiny (~3 KB gzipped), zero-dependency widget that renders the
**checkout-intent confirmation step** for shops that pay by invoice. The
widget never sees a Vorgio API token — it confirms a one-shot
`client_secret` minted server-side, so it's safe to load on any public
shop page.

- **TypeScript**, framework-agnostic
- **UMD + ESM + CJS** distributions
- **No payment instrument collection** — bank-transfer flow only
- **German + English** built-in localisation

## Installation

```bash
npm install @vorgio-app/vorgio-js
```

Or via `<script>` from a public npm CDN, pinned to an exact version —
either unpkg:

```html
<script src="https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js"></script>
```

or jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/npm/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js"></script>
```

Both URLs resolve only once that version has been published to npm.

## Quick start

The shop's **server** first creates a checkout intent (server-to-server,
authenticated):

```bash
curl -X POST https://vorgio.app/api/v1/checkout-intents \
     -H 'Authorization: Bearer act_…' \
     -H 'Idempotency-Key: order-1234' \
     -H 'Content-Type: application/json' \
     -d '{
       "client":  { "external_id": "wc_customer_42", "name": "...", "email": "...", "address": "...", "zip": "...", "city": "...", "country": "DE", "language": "de", "rate": 0, "vat": 19, "default_position_mode": "fixed" },
       "invoice": { "tax_rate": 19, "due_offset_days": 14, "positions": [ ... ] },
       "send":    { "subject": "Your invoice", "body": "Hi {client.name}…" },
       "metadata": { "shop_order_id": "1234" },
       "return_url": "https://shop.example/order/1234/thanks"
     }'
```

The response carries a one-shot, 30-minute-TTL `client_secret`:

```json
{ "data": { "id": "01k…", "client_secret": "cs_01k…_secret_…", "expires_at": "…", "return_url": "…" } }
```

Render the shop's order page with the `client_secret` embedded, then mount
the widget client-side:

```html
<div id="vorgio-checkout"></div>
<script src="https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js"></script>
<script>
  Vorgio.checkouts.create({
    clientSecret: 'cs_01k…_secret_…',
    container: '#vorgio-checkout',
    locale: 'de',                                  // 'de' (default) or 'en'
    returnUrl: 'https://shop.example/order/1234/thanks',
    onConfirmed: ({ invoiceId, invoiceNumber }) => {
      // Analytics, inventory hold, etc. The invoice email has already been
      // queued by Vorgio at this point.
    },
    onError: (problem) => {
      // RFC 7807 shape: { type, title, status, detail }
      console.error(problem);
    },
  });
</script>
```

ESM consumers (React, Vue, etc.):

```ts
import { checkouts } from '@vorgio-app/vorgio-js';

checkouts.create({ clientSecret, container: '#vorgio-checkout', locale: 'en' });
```

## API

### `Vorgio.checkouts.create(options): CheckoutHandle`

| Option         | Type                                                         | Default                         | Notes                                                            |
| -------------- | ------------------------------------------------------------ | ------------------------------- | ---------------------------------------------------------------- |
| `clientSecret` | `string` (required)                                          | —                               | The `cs_{id}_secret_{rand}` value from the shop's server.        |
| `container`    | `string \| HTMLElement` (required)                           | —                               | CSS selector or element to mount into.                           |
| `locale`       | `'de' \| 'en'`                                               | `'de'`                          | Switches widget chrome only. Email language comes from `client.language` on the server. |
| `returnUrl`    | `string`                                                     | (server-provided)               | Redirect after success (1.5 s delay). Falls back to the intent's `return_url`. |
| `baseUrl`      | `string`                                                     | `'https://vorgio.app'`          | Override for staging / self-hosted Vorgio.                       |
| `onConfirmed`  | `({ invoiceId, invoiceNumber }) => void`                     | —                               | Fires after a 200 from the confirm endpoint.                     |
| `onError`      | `(problem: ProblemDetails) => void`                          | —                               | Fires with the RFC 7807 body on any 4xx/5xx or transport failure (status `0`). |

The returned handle exposes `unmount()` to remove the widget from the DOM.

### Error responses

The widget surfaces these server states with localised copy:

| Status | Meaning                       |
| ------ | ----------------------------- |
| 404    | Intent not found / wrong secret (collapsed for enumeration resistance) |
| 409    | Intent already confirmed (race lost — do not retry)                    |
| 409    | Problem type `…/subscription-exists`: the client already has a running subscription, so a recurring intent cannot be confirmed |
| 410    | Intent expired (past `expires_at`)                                     |
| 422    | Validation failed (detail passed through)                              |
| 0      | Transport failure (synthesised by the bundle)                          |

## How it differs from "real" payment widgets

This widget is **informational**, not a payment surface. It does not collect
card details, IBANs, or addresses. The shopper has already decided to pay
by invoice; clicking the button just tells Vorgio "go ahead and send the
invoice." Money moves out-of-band via bank transfer.

## Local development

```bash
npm install
npm test          # vitest, happy-dom
npm run build     # outputs dist/vorgio.{js,mjs,cjs} + .d.ts
npm run typecheck # tsc --noEmit
```

For an end-to-end smoke against a local Vorgio (`php artisan serve` on
`http://localhost:8000`), run `npm run dev` and open
[`/examples/index.html`](examples/index.html) in your browser.

## License

[MIT](LICENSE).
