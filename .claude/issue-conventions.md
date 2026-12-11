# Issue conventions

## Non-negotiables

<!-- vorgio-js: the browser SDK `@vorgio-app/vorgio-js` — the checkout-intent
     confirmation widget for the Vorgio API. Authoritative detail: README.md.
     Issues are filed in the Snagio project "Vorgio" (shared with the app and the
     other packages); an issue for this repo names `vorgio-js` in its title. -->

- **No secrets in the browser.** The bundle never sees a Vorgio API token. Its only
  credential is the one-shot `client_secret` (`cs_{ulid}_secret_{27 chars}`), sent in
  the body of `POST {baseUrl}/api/v1/checkout-intents/{id}/confirm` and never logged,
  stored or put into a URL.
- **Server contract.** The Vorgio app (`../vorgio-app`,
  `App\Http\Controllers\Api\V1\CheckoutIntentController`, `config/cors.php`) is the
  source of truth: request body, response `data.{id,status,invoice,return_url}`, RFC
  7807 errors (404, 409, 410, 422, 429). Never assume a field the server does not
  send; CORS allows only `Content-Type` and `Accept` headers, so add no other header.
- **Zero runtime dependencies**, small bundle (a few KB gzipped). A new dependency
  needs the maintainer's approval.
- **Public API is semver:** `Vorgio.checkouts.create(options)`, `CreateOptions`,
  `ConfirmedPayload`, `ProblemDetails`, `CheckoutHandle` (`src/types.ts`), the three
  bundle formats (UMD `dist/vorgio.js`, ESM, CJS) and the `.vorgio-checkout` CSS
  prefix. A change there goes into CHANGELOG.md.
- **Default host is `https://vorgio.app`.** No placeholder hosts in code or docs.
- **Every user-facing string is localized** in `src/i18n.ts` for all shipped locales
  (de, en); German uses the formal "Sie".
- **Releases:** a tag `v*` triggers the GitHub release; npm publish is the manual
  workflow `publish-npm.yml`. Never tag or publish without the maintainer's explicit
  go-ahead. `dist/` is git-ignored and built by CI.

## Framework correctness

- TypeScript strict; no `any`; ES modules; follow the existing Prettier / ESLint
  setup (`npm run lint`, `npm run format`).
- The widget injects its scoped CSS once per page and must be safe to mount several
  times and to `unmount()` repeatedly.
- No access to `window` / `document` at import time (the ESM build is imported in
  SSR setups).

## UI / template rules

- The widget (`src/widget.ts`, `src/styles.css`) is the only UI. States: idle,
  pending, success, error. Each state change is covered by a happy-dom test in
  `tests/widget.spec.ts`; the button stays keyboard-operable and the status text is
  announced (`aria-live`).
- Manual check when the look changes: `npm run dev`, open
  `http://localhost:5173/examples/index.html` against a local Vorgio.

## UI walkthrough

- Browser tooling: none
- Boot: none
- Base URL / login: none
- Surfaces: none — every step is `Walkthrough: none`

## Tests & hygiene

- New behaviour has a Vitest spec in `tests/` (happy-dom, `fetch` mocked); assert the
  request URL, headers and body, and the rendered state.
- Scoped runs: `npx vitest run tests/<file>.spec.ts`.
- Format changed files: `npm run format`; `npm run lint` must be clean.

## Static analysis

- Command: `npm run typecheck`
- Green: exits 0 with no output from `tsc`

## Full suite

- Command: `npm test && npm run build`
- Green: `Test Files … passed`, no failures, build writes `dist/`

## Step order

1. Contract — `src/types.ts`, `src/secret.ts`, `src/http.ts` — `npx vitest run tests/http.spec.ts`
2. Behaviour — `src/checkouts.ts`, `src/widget.ts`, `src/i18n.ts` — `npx vitest run tests/<file>.spec.ts`
3. Docs — README.md, CHANGELOG.md, `examples/`

## Commit

- Stage: `all`

## Deploy tasks

- Deploy runs automatically: none — a library, released by tagging a version and running the npm publish workflow
- Kinds: `auto` the deploy script runs it (say where) · `check` run a command and read its result first (dry runs) · `manual` only a person can do it
- Gate: none — `bash .claude/scripts/deploy-tasks.sh list` is read before every release

## Reconciliation steps (run when resolving an issue)

- Bump `version` in `package.json` per semver and pin the README script tags to it.
- Add a CHANGELOG.md entry under that version (Keep a Changelog format).
- Update README.md where the public behaviour changed; the app's docs page
  `../vorgio-app/prezet/content/{en,de}/integrations/payment-provider/11-js-widget.md`
  must say the same (file an issue there rather than editing the app from here).
