# Plan: vorgio-js 0.1.1: default to https://vorgio.app, fix placeholder URLs, add a message for 409 subscription-exists

- **Issue:** `01a2644f-6910-721b-9341-4132a5c1b4a0`
- **Type:** improvement
- **Plan written:** 2026-12-11

## Context

`src/checkouts.ts` defaults `baseUrl` to the placeholder host `https://app.vorgio.example`, so
every integrator who omits `baseUrl` posts the confirm request nowhere; the same placeholder
sits in `src/types.ts`, `package.json` and README (plus a `cdn.vorgio.example` paragraph).
Separately, the widget maps every 409 from `POST /api/v1/checkout-intents/{id}/confirm` to
`errors.conflict` ("already completed"), although the server also answers 409 with problem
type `https://vorgio.app/problems/subscription-exists` for recurring intents. The issue fixes
both, bumps the package to 0.1.1 and starts a CHANGELOG. It is the last blocker before npm
publishing (which itself is out of scope, as are dev-dependency upgrades and the tag).

## Design decisions

**D1 — Match the problem type by suffix `/subscription-exists`.** `type.endsWith('/subscription-exists')`, so staging / self-hosted hosts that prefix their own origin still match; checked before the plain 409 branch.

**D2 — New key `errors.subscriptionExists` in the `Strings` table.** `Strings` is internal (not in the semver list), so adding a required key is not a public API change; de uses "Sie".

**D3 — Two steps: code + tests, then version + docs.** Both code changes are proven by one scoped Vitest command within the file budget, so they share a step; docs, version and CHANGELOG ride with the last step.

**D4 — The placeholder check excludes `plans/`.** The AC grep would otherwise hit this plan and its log (untracked); the check is `grep -rn "vorgio.example" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git --exclude-dir=plans`.

## Acceptance criteria

- [ ] `grep -r "vorgio.example" .` (outside `node_modules`, `dist`) finds nothing. → Steps 1, 2
- [ ] A test proves the confirm URL is `https://vorgio.app/api/v1/checkout-intents/{id}/confirm` when `baseUrl` is omitted. → Step 1
- [ ] A test proves a 409 with `type` `…/subscription-exists` renders the new message in de and en, and a plain 409 still renders `errors.conflict`. → Step 1
- [ ] `npm run typecheck`, `npm test`, `npm run build` pass. → Steps 1, 2 (typecheck/build); `npm test` in the full suite before resolve
- [ ] Committed and pushed to `main`; tag `v0.1.1` is set only after the maintainer says so. → step commits + resolve; no tag in this plan

## Steps

<!-- Ladder: 2 Behaviour → 3 Docs -->

### Step 1 — Default to https://vorgio.app and show a subscription-exists message on 409 — ✅ done

- **Goal:** `DEFAULT_BASE_URL` is `https://vorgio.app` (doc comment in `types.ts` follows); the widget renders a new localized `errors.subscriptionExists` (de + en) when a 409's `type` ends in `/subscription-exists`, and still `errors.conflict` for any other 409.
- **Files:**
  - `src/checkouts.ts` — `DEFAULT_BASE_URL = 'https://vorgio.app'`
  - `src/types.ts` — `baseUrl` doc comment names `https://vorgio.app`
  - `src/i18n.ts` — `errors.subscriptionExists` in `Strings`, `de`, `en`
  - `src/widget.ts` — `detailFor`: subscription-exists check before the plain 409 branch
  - `tests/checkouts.spec.ts` — default-URL test asserts the full `https://vorgio.app/api/v1/checkout-intents/{id}/confirm`; new end-to-end case: 409 with `https://vorgio.app/problems/subscription-exists` renders the new text and fires `onError`
  - `tests/widget.spec.ts` — subscription-exists renders the new message with `locale: 'en'` and `locale: 'de'`; plain 409 (`about:blank` and another `…/conflict` type) still renders `errors.conflict`
- **Verify:** `npx vitest run tests/checkouts.spec.ts tests/widget.spec.ts && npm run typecheck && npm run lint` — new tests pass, existing ones unchanged.
- **Review hardest:** the type match — `type` may be `about:blank` or missing a host; only a suffix `/subscription-exists` may switch the message, and status must still be 409 (a 422 with that type must not).
- **Risks:** `Strings` gains a required key — any other locale table must get it (only de/en exist). Integrators who relied on the placeholder default (impossible in practice) now hit the real host.
- **Walkthrough:** full (widget) — error state text only; happy-dom tests cover both locales, a live check needs `npm run dev` against a local Vorgio.

**Control inventory — widget (`src/widget.ts`)**

| control | what its label promises | status |
|---|---|---|
| idle button "Bestellung abschließen" / "Complete order" | confirms the checkout | untouched — to verify |
| pending state (disabled button, spinner, `aria-live` text) | request in flight | untouched — to verify |
| success card + redirect to `returnUrl` | invoice sent | untouched — to verify |
| error card — 404 / 410 / 0 / server detail / generic | explains the failure | untouched — to verify |
| error card — 409 plain | "already completed" | touched (must stay) |
| error card — 409 subscription-exists | new message | touched (new) |
| retry text "Bitte versuchen Sie es erneut." / "Please try again." | retry hint | untouched — to verify |
| `unmount()` | clears the DOM | untouched — to verify |

### Step 2 — Release 0.1.1: version, CHANGELOG and README without placeholder hosts — ✅ done

- **Goal:** `package.json` / `package-lock.json` at `0.1.1`, `homepage` `https://vorgio.app`; README: intro link and curl sample on `https://vorgio.app`, options table default `'https://vorgio.app'`, docs link `https://vorgio.app/docs/integrations/payment-provider/11-js-widget`, `cdn.vorgio.example` paragraph replaced by unpkg / jsDelivr script-tag sources pinned to `@0.1.1`, error table gains the 409 subscription-exists row; new `CHANGELOG.md` with 0.1.0 and 0.1.1.
- **Files:**
  - `package.json`, `package-lock.json` — via `npm version 0.1.1 --no-git-tag-version`; `homepage`
  - `README.md` — as above
  - `CHANGELOG.md` — new, Keep-a-Changelog style; 0.1.1: Changed default `baseUrl`, Added subscription-exists message, Fixed placeholder URLs in docs
- **Verify:** `! grep -rn "vorgio.example" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git --exclude-dir=plans && ! grep -n "@0\.1\.0" README.md && npm run typecheck && npm run build` — no placeholder left, no stale pin, build passes.
- **Review hardest:** `npm version` must not create a git tag (`--no-git-tag-version`); the tag stays the maintainer's call. `dist/` stays uncommitted.
- **Risks:** the jsDelivr URL form (`https://cdn.jsdelivr.net/npm/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js`) only resolves once published — README should say so.
- **Walkthrough:** none

### Step 3 — Format the three unformatted files and remove the unused errorRetry string — ✅ done

- **Goal:** `npx prettier --check src tests` is clean; `errorRetry` is gone from `Strings`, `de` and `en` because the error card has no retry control (triage #1, #2).
- **Files:**
  - `src/index.ts`, `tests/http.spec.ts`, `tests/secret.spec.ts` — `npm run format`, no behaviour change
  - `src/i18n.ts` — drop `errorRetry` from the interface and both tables
- **Verify:** `npx prettier --check src tests && ! grep -rn "errorRetry" src tests && npx vitest run tests/widget.spec.ts tests/http.spec.ts tests/secret.spec.ts && npm run typecheck && npm run lint` — formatting clean, key gone, tests and types green.
- **Review hardest:** the format run must change whitespace only; `git diff -w` on the three files should be empty.
- **Risks:** none beyond the internal `Strings` type; it is not part of the public API.
- **Walkthrough:** none
