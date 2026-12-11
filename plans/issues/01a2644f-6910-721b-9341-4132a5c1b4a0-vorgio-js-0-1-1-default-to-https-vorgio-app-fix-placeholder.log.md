# Work log — 01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder

- **Issue:** `01a2644f-6910-721b-9341-4132a5c1b4a0`

## Issue snapshot (2026-12-11)

- **Id:** `01a2644f-6910-721b-9341-4132a5c1b4a0`
- **Type:** improvement
- **Group:** SDKs & Integrations
- **Status:** in_progress
- **Title:** vorgio-js 0.1.1: default to https://vorgio.app, fix placeholder URLs, add a message for 409 subscription-exists

## Today
Repo `~/workspace/vorgio-js` (GitHub `vorgio-app/vorgio-js`, package `@vorgio-app/vorgio-js`, version 0.1.0, not on npm).
- `src/checkouts.ts` sets `DEFAULT_BASE_URL = 'https://app.vorgio.example'`, a placeholder host. A shop that does not pass `baseUrl` posts the confirm request to a host that does not exist.
- The same placeholder is in `package.json` (`homepage`), `src/types.ts` (doc comment of `baseUrl`), `README.md` (intro link, curl sample, options table, `cdn.vorgio.example` paragraph) and the script tag pinned to `@0.1.0`.
- `POST /api/v1/checkout-intents/{id}/confirm` answers 409 in two cases: intent already confirmed, and (recurring intents) problem type `https://vorgio.app/problems/subscription-exists` (see `App\Http\Controllers\Api\V1\CheckoutIntentController::confirm` in the app). The widget (`src/widget.ts`, `src/i18n.ts`) shows `errors.conflict` ("Diese Bestellung wurde bereits abgeschlossen." / "This checkout has already been completed.") for both, which is wrong for a running subscription.

## Instead
- Default base URL `https://vorgio.app`; every `app.vorgio.example` in source, README and `package.json` replaced by `https://vorgio.app` (docs links: `https://vorgio.app/docs/integrations/payment-provider/11-js-widget`). Remove the `cdn.vorgio.example` paragraph; document unpkg / jsDelivr as the script-tag source.
- A separate localized message (de + en) when the 409 problem `type` ends in `subscription-exists`.
- Version 0.1.1 in `package.json`, README script tags pinned to `@0.1.1`, a `CHANGELOG.md` with 0.1.0 and 0.1.1.
- `dist/` is git-ignored and built by CI; do not commit it.

## Why
Without the right default host the widget fails for every integrator who follows the README. It is the only blocker for publishing to npm.

## Where
- Repo: `~/workspace/vorgio-js` (not the app repo)
- Files: `src/checkouts.ts`, `src/types.ts`, `src/i18n.ts`, `src/widget.ts`, `tests/checkouts.spec.ts`, `tests/widget.spec.ts`, `README.md`, `package.json`

## Acceptance criteria
- [ ] `grep -r "vorgio.example" .` (outside `node_modules`, `dist`) finds nothing.
- [ ] A test proves the confirm URL is `https://vorgio.app/api/v1/checkout-intents/{id}/confirm` when `baseUrl` is omitted.
- [ ] A test proves a 409 with `type` `…/subscription-exists` renders the new message in de and en, and a plain 409 still renders `errors.conflict`.
- [ ] `npm run typecheck`, `npm test`, `npm run build` pass.
- [ ] Committed and pushed to `main`; tag `v0.1.1` is set only after the maintainer says so (the tag triggers `.github/workflows/release.yml`, which creates the GitHub release).

## Out of scope
- Publishing to npm (separate issue, needs the npm org and token).
- Upgrading dev dependencies (Vite 5, ESLint 8).

## Issue description (2026-12-11)

(Description pulled from Snagio at plan time — snapshot lacked it.)
See Snagio card; key points: default base URL https://vorgio.app; replace every vorgio.example; remove cdn paragraph, document unpkg/jsDelivr; localized message for 409 subscription-exists; version 0.1.1 + CHANGELOG; dist not committed; tag v0.1.1 only on maintainer's word.

## Decision (2026-12-11)

**D1 — Suffix match on `/subscription-exists`.** Alternatives: exact `https://vorgio.app/problems/subscription-exists` (breaks against staging/self-hosted origins), or matching `title`/`detail` text (fragile, localized server-side). Suffix + status 409 is narrow enough and host-agnostic.

**D2 — `errors.subscriptionExists` in internal `Strings`.** Alternative: show the server's `detail` for that 409 (unlocalized, may be German-only from the server). Own key keeps the de/en rule; `Strings` isn't in the semver public API list.

**D3 — Two steps.** Default URL and the 409 message would have been two steps, but one scoped Vitest command (`tests/checkouts.spec.ts tests/widget.spec.ts`) proves both within 6 files, so they merge per the planning rules. Docs/version/CHANGELOG ride with the last step.

**D4 — Placeholder grep excludes `plans/`.** The untracked plan and log quote the issue text including `vorgio.example`; excluding `plans/` (and `.git`) is the faithful reading of the AC.

## Mode (2026-12-11)

- **Mode:** auto

## Step 1 — started (2026-12-11)

base_sha: 7deca404d72938b3404d346de1d5e3d77df4c805
mode: fresh
dirty: plans/issues/01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder.log.md
dirty: plans/issues/01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder.md

## Step 1 — implemented (2026-12-11)

base_sha: 7deca404d72938b3404d346de1d5e3d77df4c805

### Changed
- `src/checkouts.ts` — `DEFAULT_BASE_URL = 'https://vorgio.app'` (was the placeholder `https://app.vorgio.example`)
- `src/types.ts` — `baseUrl` doc comment now names `https://vorgio.app`
- `src/i18n.ts` — new required key `errors.subscriptionExists` in `Strings`, `de` ("Sie haben bereits ein laufendes Abonnement. Bitte beenden Sie es, bevor Sie ein neues abschließen.") and `en` ("You already have a running subscription. Please end it before starting a new one."); Prettier also collapsed the existing `de.successBody` ternary onto one line (formatter only)
- `src/widget.ts` — `detailFor`: inside the 409 branch, `isSubscriptionExists(error)` picks `subscriptionExists`, else `conflict`; module-level helper matches `typeof type === 'string' && type.endsWith('/subscription-exists')` (D1), so the status must be 409 for it to apply
- `tests/checkouts.spec.ts` — default-URL test now asserts the full `https://vorgio.app/api/v1/checkout-intents/01krc70c80rqhdsehgq7b46pg0/confirm` with `toBe`; new end-to-end case: 409 with type `https://vorgio.app/problems/subscription-exists` fires `onError` with the problem and renders the exact new English text; Prettier re-wrapped the existing 404/410 `setFetch` lines (formatter only)
- `tests/widget.spec.ts` — new `describe('409 subscription-exists')`: exact text in en and de; suffix match on another origin; plain 409 (`about:blank`, `…/conflict`, `…/subscription-exists-not`, and de `about:blank`) still renders `errors.conflict`; non-string `type` (null) falls back to conflict; 422 with that type renders the server detail, not the new message

### Fixed alongside
- none

### Carry forward
- none (the remaining `vorgio.example` hits — `package.json:6`, `README.md:3,28,38,99` — are Step 2's files by plan)

### Verification
```
npx vitest run tests/checkouts.spec.ts tests/widget.spec.ts → Test Files  2 passed (2) / Tests  24 passed (24)
npm run typecheck → tsc --noEmit, exit 0, no output
npm run lint → eslint src tests, exit 0, no output
npx prettier --write <the 6 changed files> → applied before the runs above
```
Static analysis (`npm run typecheck`, whole project) → exit 0, no output from tsc
UI walkthrough: deferred to the review's full pass
tree: 81cc0d4bbdbc06232ce0640e5b8009556e639e86

### Spec coverage
- idle button "Complete order" / "Bestellung abschließen" → tests/widget.spec.ts › renders an idle button on mount; › uses the German string table when locale=de
- pending state → tests/widget.spec.ts › disables the button and shows a spinner in pending state
- success card + redirect to `returnUrl` → tests/checkouts.spec.ts › renders a success card and fires onConfirmed on 200 (card only; redirect → none)
- error card — 404 / 410 / 0 / server detail / generic → tests/widget.spec.ts › renders a localized error for known status codes; › falls back to server detail for unknown status codes; tests/checkouts.spec.ts › renders the not-found error on 404; › renders the expired error on 410 (generic → none)
- error card — 409 plain → tests/widget.spec.ts › 409 subscription-exists › keeps the conflict message for any other 409; tests/checkouts.spec.ts › renders an error and fires onError on 409
- error card — 409 subscription-exists → tests/widget.spec.ts › 409 subscription-exists › renders the subscription-exists message in English / German; tests/checkouts.spec.ts › renders the subscription-exists error and fires onError on a 409 of that type
- retry text "Please try again." / "Bitte versuchen Sie es erneut." → none (`errorRetry` exists in `Strings` but `renderError` does not render it — pre-existing, untouched)
- `unmount()` → tests/widget.spec.ts › clears the DOM on unmount; tests/checkouts.spec.ts › exposes unmount() that clears the DOM

### Self-critique
- Considered matching the full URL `https://vorgio.app/problems/subscription-exists`; rejected per D1 (staging / self-hosted origins). The suffix includes the leading slash, so `…/foo-subscription-exists` does not match; `…/subscription-exists-not` is tested.
- The `typeof type === 'string'` guard exists because `coerceProblem` in `src/http.ts` spreads the raw server body after the defaults, so `type` can be `null`/non-string at runtime despite the `string` type.
- Wording: the server's own detail says "Stop it before starting a new one"; the widget text addresses the end customer ("You already have…"), which is who sees the checkout. Least sure whether the end customer can actually "end" a subscription themselves — the text may need to point them at the merchant instead.
- Prettier touched a few pre-existing lines in `src/i18n.ts` and `tests/checkouts.spec.ts` (formatter churn, no behaviour change) — kept because the conventions require formatting changed files.

### Pressure-test questions for the reviewer
1. Does a 422 (or any non-409) carrying the subscription-exists type still fall through to the server detail / generic path? (tested: `does not switch the message for that type on a non-409 status`)
2. Is the end-customer wording right, given the merchant — not the customer — usually stops a subscription in Vorgio?
3. Note: `errorRetry` is defined but never rendered in the error card — the control inventory lists it as "untouched — to verify"; expect it to be absent in the full pass (pre-existing, not part of this step).

## Step 1 — reviewed (2026-12-11)

Verdict: approve

### 🔴 Blocking
- none

### Fixed in review
- `src/i18n.ts:31,51` (+ the exact-text assertions in `tests/widget.spec.ts:77,83` and `tests/checkouts.spec.ts:256`) — `errors.subscriptionExists` wording: the old text told the end customer to "end it" themselves, but in Vorgio only the merchant can stop a subscription (`POST /api/v1/invoices/{invoice}/stop-recurring`, token-authenticated API, `../vorgio/routes/api.php:55`). Now neutral: en "You already have a running subscription. A new one can only be started once it has ended." / de "Sie haben bereits ein laufendes Abonnement. Ein neues kann erst abgeschlossen werden, wenn dieses beendet ist." — 4 changed lines, 3 files — `npx vitest run tests/checkouts.spec.ts tests/widget.spec.ts` → 2 files, 24 tests passed; `npm run typecheck` → exit 0; `npm run lint` → exit 0; Prettier applied

### Fixed alongside
- none

### Carry forward
- none

### Checked
Goal met: `DEFAULT_BASE_URL = 'https://vorgio.app'`, doc comment in `types.ts` follows, `errors.subscriptionExists` in `Strings`/de/en, suffix match only inside the 409 branch · Verify run myself after the wording fix (vitest 24/24, typecheck exit 0 no output, lint exit 0); before the fix tree MATCH and the same 24/24 · static analysis `npm run typecheck` whole project → exit 0, no output · server contract checked: `../vorgio/app/Exceptions/Handler.php:27,96-105` sends `https://vorgio.app/problems/subscription-exists` with status 409 — matches the suffix rule · conventions: Non-negotiables (no placeholder host left in `src`/`tests`; remaining `vorgio.example` hits are in `package.json`/`README.md`, Step 2's files), Framework correctness (no `any`, no import-time DOM access — the new helper is module-level and pure), Tests & hygiene (exact-text assertions, request URL asserted with `toBe`), UI rules (error state covered in `tests/widget.spec.ts`) · `npx prettier --check src tests` flags only `src/index.ts`, `tests/http.spec.ts`, `tests/secret.spec.ts` — untouched by this step, pre-existing · self-critique claims verified (leading-slash suffix, `-not` case tested; `typeof` guard justified by the raw server body) · walkthrough: n/a — the plan says `full (widget)`, but `.claude/issue-conventions.md` › `## UI walkthrough` declares no browser tooling, no boot and "every step is `Walkthrough: none`", and no surface row exists; the change is error-card text only, pinned by exact-text happy-dom tests in both locales (plan/conventions mismatch noted for the user)

### Answers to the pressure-test questions
1. Yes. `detailFor` checks the type only inside `if (error.status === 409)`; a 422 with that type falls through to `error.detail` — `tests/widget.spec.ts` › does not switch the message for that type on a non-409 status → passes ("Server detail."). A 404/410/0 with that type returns its own status message before any type check.
2. No, it was not right: stopping a subscription is a merchant action via the token API (`stop-recurring`), which the end customer seeing the widget cannot reach. Fixed in review with neutral wording that makes no promise about who ends it.
3. Confirmed: `errorRetry` is defined in `Strings` but `renderError` (`src/widget.ts:83-107`) renders only title and detail. Pre-existing, outside this step, no user-visible regression.

## Step 1 — approved (2026-12-11)

snagio: ticked
commit: c80fe85

## Step 2 — started (2026-12-11)

base_sha: c80fe85bfea9e709a44f85a36037dc1b8f919f73
mode: fresh
dirty: plans/issues/01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder.log.md
dirty: plans/issues/01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder.md

## Step 2 — implemented (2026-12-11)

base_sha: c80fe85bfea9e709a44f85a36037dc1b8f919f73

### Changed
- `package.json`, `package-lock.json` — version 0.1.1 via `npm version 0.1.1 --no-git-tag-version` (no tag created: `git tag` still lists only `v0.1.0`); `homepage` → `https://vorgio.app`
- `README.md` — intro link and curl sample on `https://vorgio.app`; docs link `https://vorgio.app/docs/integrations/payment-provider/11-js-widget` under the intro; `cdn.vorgio.example` paragraph replaced by unpkg and jsDelivr script tags pinned to `@0.1.1` with the note that both resolve only once published; quick-start script tag pinned to `@0.1.1`; options table default `'https://vorgio.app'`; error table gains the 409 `…/subscription-exists` row
- `CHANGELOG.md` — new, Keep a Changelog 1.1.0; 0.1.1 (Changed default `baseUrl`, Added subscription-exists message, Fixed placeholder URLs) and 0.1.0 (initial release, date of tag `v0.1.0`), with compare/release link refs

### Fixed alongside
- none

### Carry forward
- none

### Verification
```
! grep -rn "vorgio.example" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git --exclude-dir=plans && ! grep -n "@0\.1\.0" README.md && npm run typecheck && npm run build → exit 0 (no grep hits; vite: "✓ built in 113ms", dist/vorgio.js 8.02 kB │ gzip: 3.22 kB)
npm run typecheck (static analysis, whole project) → tsc --noEmit, exit 0, no output
```
Lint/format: `npm run lint` / `npm run format` cover only `src` and `tests`; this step touches neither, so not run.
tree: e907f4706b74cd53ce6793215c68080a38404a4a

### Self-critique
- CHANGELOG dates 0.1.1 as 2026-12-11 (today); the tag is the maintainer's call, so the date may need adjusting if the release lands later. Considered `[Unreleased]` but the plan asks for a 0.1.1 section and package.json is already 0.1.1.
- The first CHANGELOG draft named the old placeholder host in prose and tripped the AC grep; reworded to "a placeholder host".
- `dist/` was rebuilt by the Verify build; it is git-ignored (`git check-ignore dist`) and stays uncommitted.
- Least sure: the docs URL `/docs/integrations/payment-provider/11-js-widget` is taken from the plan as given; not checked live.

### Pressure-test questions for the reviewer
1. Is there no `v0.1.1` tag (`git tag`) — `npm version` ran with `--no-git-tag-version`?
2. Does the README error table row for subscription-exists match what `src/widget.ts` (`isSubscriptionExists`, suffix match) actually renders?
3. Does the CHANGELOG reflect every public-API-visible change of Step 1 (default `baseUrl` in `src/types.ts` / `src/checkouts.ts`)?

## Step 2 — reviewed (2026-12-11)

Verdict: approve

### 🔴 Blocking
- none

### Fixed in review
- none

### Fixed alongside
- none

### Carry forward
- none

### Checked
Goal: every item of the step met (package.json/package-lock.json 0.1.1, homepage `https://vorgio.app`, README intro and docs link, curl sample, options default, unpkg + jsDelivr pinned to `@0.1.1` with the "resolve only once published" note, 409 subscription-exists row, new CHANGELOG with 0.1.0 + 0.1.1) · Verify (tree MATCH): ran the grep part + `npm run typecheck` myself → exit 0, no hits; `npm run build` taken from the log `(logged, tree match)` · extra sweep `grep -rn "app\.vorgio\|0\.1\.0"` → only CHANGELOG history refs and an example in publish-npm.yml (fine) · static analysis `npm run typecheck` → green · conventions: Non-negotiables (no placeholder host left, public-API change of Step 1 recorded in CHANGELOG, no tag created, `dist/` git-ignored), Framework correctness / Tests & hygiene n/a (docs + manifest only; lint/format scope is `src`/`tests`) · self-critique: CHANGELOG date 2026-12-11 is acceptable while the tag is pending; docs URL not checked live (taken from the plan, accepted) · walkthrough n/a (`none`)

### Answers to the pressure-test questions
1. `git tag` lists only `v0.1.0`; no `v0.1.1` tag exists.
2. Yes: `src/widget.ts:118-119` picks `e.subscriptionExists` on 409 when `isSubscriptionExists` matches `error.type.endsWith('/subscription-exists')` (`src/widget.ts:139-146`), else `e.conflict` — the README row "Problem type `…/subscription-exists`" matches that suffix rule, and the plain 409 row remains.
3. Yes: the default `baseUrl` change (`src/checkouts.ts:6`, `src/types.ts:14`) is under Changed, the new localized message (de, en; `src/i18n.ts:31,50`) under Added. `v0.1.0` tag date is 2026-05-11, matching the 0.1.0 entry.

## Step 2 — approved (2026-12-11)

snagio: ticked
commit: 6f2f993

## Browser test (2026-12-11)

- **Result:** SKIPPED — SDK library, no browser surface declared in the conventions; both changes covered by Vitest (user's decision)

## Triage (2026-12-11)

| # | item | from | disposition | why |
|---|---|---|---|---|
| 1 | debt · `src/index.ts`, `tests/http.spec.ts`, `tests/secret.spec.ts` — Prettier check fails (pre-existing) | Step 1 — reviewed | fix | `npm run format` only, no behaviour · S |
| 2 | design · `src/i18n.ts:9,27,46` — `errorRetry` is defined but never rendered; the error card has no retry control, so the hint would promise something the widget cannot do | Step 1 — reviewed | fix | default: remove the dead key (a retry button would be a new feature) · S |

Already done / elsewhere: none (the carry-forward log was empty; both items come from the review notes)
Planning signal: none

## Decision (2026-12-11)

**Triage answered.** User chose "as classified": both items fixed in Step 3; nothing filed.

## Step 3 — started (2026-12-11)

base_sha: 6f2f993938e3020d78610af82960a82fcdb7dc58
mode: fresh
dirty: plans/issues/01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder.log.md
dirty: plans/issues/01a2644f-6910-721b-9341-4132a5c1b4a0-vorgio-js-0-1-1-default-to-https-vorgio-app-fix-placeholder.md

## Step 3 — implemented (2026-12-11)

base_sha: 6f2f993

### Changed
- `src/index.ts` — Prettier reformat (type re-export joined onto one line); no behaviour change
- `tests/http.spec.ts` — Prettier reformat (long `mockFetch(...)` call wrapped); no behaviour change
- `tests/secret.spec.ts` — Prettier reformat (`expect(() => ...)` rewrapped); no behaviour change
- `src/i18n.ts` — removed the unused `errorRetry` key from the `Strings` interface and from the `de` and `en` tables (the error card has no retry control; triage #2)

### Fixed alongside
- none

### Carry forward
- none

### Verification
```
npx prettier --check src tests → All matched files use Prettier code style!
! grep -rn "errorRetry" src tests → no matches (exit 0)
npx vitest run tests/widget.spec.ts tests/http.spec.ts tests/secret.spec.ts → Test Files  3 passed (3) · Tests  25 passed (25)
npm run typecheck → tsc --noEmit, exit 0, no output
npm run lint → eslint src tests, exit 0, no output
```
Static analysis: `npm run typecheck` (whole project) → exit 0, no output from `tsc`.
tree: 0ac2cbbd6582d6be920cafa2ae7afef0604a3611

### Self-critique
- "Review hardest" asks for an empty `git diff -w` on the three files. It is not empty (8+/10−), because `-w` ignores whitespace inside lines but not line breaks, and Prettier rewrapped lines. Instead I compared HEAD and the working copy with all spaces, tabs and newlines stripped and trailing commas before `)`/`}` normalised: all three files are identical. The only non-whitespace change is trailing commas (`trailingComma: all`): one removed in `src/index.ts` and one in `tests/secret.spec.ts` (both now single-line or argument-less positions), one added in `tests/http.spec.ts`.
- Ran `prettier --write` on the three named files instead of `npm run format` (which writes all of `src tests`); same result, since `--check src tests` showed only those three files as unformatted.
- `errorRetry` had no reader anywhere outside `src/i18n.ts` (grep over the repo without node_modules/dist/.git/plans). `Strings` is internal, so this is not a public API change and needs no CHANGELOG entry.

### Pressure-test questions for the reviewer
1. Is the reformat really token-equivalent? Check: `git diff --word-diff-regex='[^[:space:],]+' 6f2f993 -- src/index.ts tests/http.spec.ts tests/secret.spec.ts` should show no word changes.
2. Is any `errorRetry` left (README, CHANGELOG, dist typings)? `grep -rn errorRetry . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git --exclude-dir=plans` should print nothing.

## Step 3 — reviewed (2026-12-11)

Verdict: approve

### 🔴 Blocking
- none

### Fixed in review
- none

### Fixed alongside
- none

### Carry forward
- none

### Checked
Goal met (prettier clean, `errorRetry` gone from `Strings`, `de`, `en`) · Verify run by reviewer: `npx prettier --check src tests` → clean; `! grep -rn errorRetry src tests` → no matches; `npx vitest run tests/widget.spec.ts tests/http.spec.ts tests/secret.spec.ts` → 3 files, 25 tests passed; `npm run typecheck` → exit 0, no output; `npm run lint` → exit 0 · static analysis green · conventions: Non-negotiables, Framework correctness, Tests & hygiene, Static analysis — no violation (`Strings` is internal, not in the semver surface of `src/types.ts`, so no CHANGELOG entry needed) · self-critique claims confirmed (`git diff -w` non-empty only because of line rewraps; token-equivalent after stripping whitespace and commas) · scope: only the four planned files · walkthrough n/a (Walkthrough: none)

### Answers to the pressure-test questions
1. Yes. `--word-diff-regex` still shows hunks because tokens attach to brackets differently after rewrapping, so it is not a clean test; instead I compared HEAD and working copy of `src/index.ts`, `tests/http.spec.ts`, `tests/secret.spec.ts` with spaces, tabs, newlines and commas stripped (`tr -d ' \t\n,'`) — all three identical. The only non-whitespace differences are trailing commas.
2. None left: `grep -rn errorRetry . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git --exclude-dir=plans` → no output (exit 1).

## Step 3 — approved (2026-12-11)

snagio: ticked
commit: abfb6d7

## Full suite (2026-12-11)

- **Result:** GREEN — reported by the user (`npm test && npm run build`)
