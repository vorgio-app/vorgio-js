# Work log — 01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and

- **Issue:** `01a2644f-6933-70bd-9839-6cf0fec0edd3`

## Issue snapshot (2026-12-11)

- **Id:** `01a2644f-6933-70bd-9839-6cf0fec0edd3`
- **Type:** improvement
- **Group:** SDKs & Integrations
- **Status:** open
- **Title:** vorgio-js: publish @vorgio-app/vorgio-js 0.1.1 to npm and verify the unpkg / jsDelivr URLs

## Today
`npm view @vorgio-app/vorgio-js` answers 404. The only release is the GitHub release v0.1.0. The docs and README tell integrators to load `https://unpkg.com/@vorgio-app/vorgio-js@…/dist/vorgio.js`, which does not resolve.

`.github/workflows/publish-npm.yml` in `~/workspace/vorgio-js` already publishes with provenance on manual dispatch (input `tag`), but needs the repo secret `NPM_TOKEN`.

## Instead
The package is on npm as `@vorgio-app/vorgio-js@0.1.1` and loadable from unpkg and jsDelivr.

## Why
The landing-badge issue `01a12bab-1bed-7066-a43a-dfa20b10fa7a` and the JS widget docs both depend on the package being public.

## Where
- Repo: `~/workspace/vorgio-js`, workflow `publish-npm.yml`
- npm: org `@vorgio-app`

## Acceptance criteria
- [ ] **Maintainer:** npm org `vorgio-app` exists; an automation token with publish rights is stored as the GitHub secret `NPM_TOKEN` of `vorgio-app/vorgio-js`.
- [ ] Blocked until the issue with external ref `sdk-int-01` is merged and tag `v0.1.1` exists.
- [ ] Workflow "Publish to npm" run with `tag = v0.1.1` (`gh workflow run publish-npm.yml -f tag=v0.1.1`), only after the maintainer's explicit go-ahead: a publish to npm cannot be undone.
- [ ] `npm view @vorgio-app/vorgio-js version` prints `0.1.1`.
- [ ] `https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js` and `https://cdn.jsdelivr.net/npm/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js` answer 200 and define `window.Vorgio`.
- [ ] One confirm against vorgio.app in test mode through `examples/index.html` (intent created with a test-mode token) ends in the success state.

## Decision (2026-12-11)

**State at plan time.** Tag `v0.1.1` is on origin (Release run 48783617863 green), `git show v0.1.1:package.json` → 0.1.1; `npm view` → E404; `gh secret list -R vorgio-app/vorgio-js` → empty; `npm pack --dry-run` ships only `dist/`, LICENSE, README, package.json. The `sdk-int-01` AC is met.

**D1 — Granular access token.** npm stopped issuing classic "automation" tokens; a granular token (read-write on `@vorgio-app`, bypass 2FA, short expiry) is the drop-in replacement for `NODE_AUTH_TOKEN`. Alternative: trusted publishing (OIDC) right away — not possible, npm configures it per existing package, and it needs npm ≥ 11.5 in the runner (Node 22 ships 10.x).

**D2 — Version guard in `publish-npm.yml`.** Uses `jq` (preinstalled on ubuntu runners, no quoting traps) on the checked-out tag's `package.json`; skipped when `tag` is empty so the "publish main" path keeps working. Alternative: no guard — rejected, a mistyped tag would publish an irreversible wrong version. Cost: one workflow step.

**D3 — Trusted publishing later.** Carried forward; once in place the `NPM_TOKEN` secret can be deleted.

**D4 — App docs out of scope.** `../vorgio-app/prezet/content/{de,en}/integrations/payment-provider/11-js-widget.md` pin `@0.1.0` and still name `cdn.vorgio.example`; that is the app repo, so a separate issue.

**D5 — Three steps.** The publish is irreversible and gets its own step and review; the README edit must follow the publish (the note is true until then), so it rides with the smoke test.

## Carry forward (2026-12-11)

- infra · S · `.github/workflows/publish-npm.yml` — switch to npm trusted publishing (OIDC, `npm@latest` in the runner) and delete `NPM_TOKEN` — needs the package to exist on npm first
- debt · S · `../vorgio-app/prezet/content/{de,en}/integrations/payment-provider/11-js-widget.md:17,113,197` — pin `@0.1.1`, drop `cdn.vorgio.example`, add jsDelivr — app repo, not this one

## Mode (2026-12-11)

- **Mode:** auto

## Step 1 — started (2026-12-11)

base_sha: 34c1ef2c09b5c98d74b8b921003e5447110a9f78
mode: fresh
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.log.md
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.md

## Decision (2026-12-11)

**NPM_TOKEN set by the maintainer.** npm org `vorgio-app` created (owner, 2FA on); granular token "vorgio-js GitHub publish" — Read and write (publish and stage), scope `@vorgio-app` only, bypass 2FA, expires 2027-03-11. npm notes such tokens are revoked in January 2027 → the trusted-publishing carry-forward has that deadline. Stored as `NPM_TOKEN` (`gh secret list` → 2026-12-11T17:49:34Z).

## Step 1 — implemented (2026-12-11)

base_sha: 34c1ef2c09b5c98d74b8b921003e5447110a9f78

### Changed
- `.github/workflows/publish-npm.yml` — new step "Check tag matches package.json" between checkout and Setup Node (`if: inputs.tag != ''`, `env: TAG: ${{ inputs.tag }}`); its `run:` is the literal guard from the Verify line, reads `package.json` of the checked-out tag (checkout uses `ref: github.event.inputs.tag || github.ref`) (D2).
- `.github/workflows/publish-npm.yml` — header comment: granular access token, read-write on `@vorgio-app`, "bypass 2FA" (no classic Automation tokens); documents the tag/version guard (D1).
- Maintainer part (no code): npm org `vorgio-app` created and granular token stored as `NPM_TOKEN` — see the Decision of 2026-12-11 (expires 2027-03-11).

### Fixed alongside
- none

### Carry forward
- none (D3 trusted publishing and D4 app-docs pin stay as already planned; the Decision notes January 2027 as deadline for D3)

### Verification
```
<Verify line from Step 1, verbatim> → `true` printed by jq; mismatching tag printed "::error::tag v0.1.0 does not match package.json 0.1.1" and was negated → overall exit=0
gh secret list -R vorgio-app/vorgio-js → NPM_TOKEN	2026-12-11T17:49:34Z
node -e "js-yaml load of publish-npm.yml" → step[1] = {"name":"Check tag matches package.json","if":"inputs.tag != ''","env":{"TAG":"${{ inputs.tag }}"},...} (parses)
npx prettier --check .github/workflows/publish-npm.yml → All matched files use Prettier code style!
npm run lint → clean (no output from eslint)
npm run typecheck → exit 0, no output from tsc
```
actionlint not installed locally — expression syntax not checked by a linter; `gh workflow view` after the push (Risks) remains the real check.
tree: 7cc33313f412badd390da06fae84851abeacdf2f

### Self-critique
- Considered `github.event.inputs.tag` in the guard for symmetry with the checkout line; kept `inputs.tag` (as the plan specifies) — both resolve to the same dispatch input for `workflow_dispatch`.
- Kept the guard as a one-line `run:` so it is byte-identical with the Verify line; a multi-line form would read nicer but would no longer be what Verify exercised.
- Least sure: no local actionlint; YAML structure is verified, the `${{ }}` expressions only by reading.
- `jq` is assumed present on `ubuntu-latest` (it is preinstalled on GitHub-hosted Ubuntu images).

### Pressure-test questions for the reviewer
1. Does the guard run after `actions/checkout` with `ref` = the tag, so it reads the tag's `package.json` and not `main`'s?
2. Does an empty `tag` dispatch skip the guard (`if: inputs.tag != ''`) and still reach Publish?
3. Is `TAG` passed via `env` (not interpolated into the script), so a crafted tag input cannot inject shell?

## Step 1 — reviewed (2026-12-11)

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
Goal: guard step present between checkout and Setup Node, `if: inputs.tag != ''`, TAG via env, header comment updated for granular token (D1, D2) · Verify line run by reviewer (all fast) → jq `true`, mismatching tag printed "::error::tag v0.1.0 does not match package.json 0.1.1" and was negated → exit=0; `gh secret list` shows NPM_TOKEN · step's `run:` parsed from the YAML (ruby YAML.load_file) is byte-identical with the Verify `bash -c` body · static analysis `npm run typecheck` → exit 0, no tsc output · `npx prettier --check` on the workflow → clean · conventions: Non-negotiables (no tag/publish done; releases rule intact), Framework correctness, Tests & hygiene (no TS change, no spec needed), Static analysis · self-critique claims confirmed (inputs.tag ≡ github.event.inputs.tag for workflow_dispatch; jq preinstalled on ubuntu-latest) · scope: one file, matches Files · walkthrough n/a (none). Remaining real check is `gh workflow view` after the push (Risks), not possible before push.

### Answers to the pressure-test questions
1. Yes — the guard is steps[1], directly after `actions/checkout@v4` with `ref: ${{ github.event.inputs.tag || github.ref }}`; `jq` reads `package.json` from the working tree, i.e. the tag's.
2. Yes — `if: inputs.tag != ''` skips only this step; the following steps have no condition and still run through Publish.
3. Yes — `${{ inputs.tag }}` appears only in `env: TAG`; the script references `"$TAG"` / `${TAG#v}` quoted, so no expression interpolation into the shell. (The tag is also echoed into an `::error::` line; dispatch requires write access, so no further hardening needed.)

## Step 1 — approved (2026-12-11)

snagio: ticked
commit: 8199a16

## Decision (2026-12-11)

**Go-ahead to publish (maintainer, 2026-12-11).** "Push and publish 0.1.1": push `main` (incl. 8199a16), check the workflow parses, dispatch `publish-npm.yml` with `tag=v0.1.1`, verify npm + unpkg + jsDelivr.

## Step 2 — started (2026-12-11)

base_sha: 8199a16162102be532a15e88db08a5576667fe32
mode: fresh
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.log.md
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.md

## Step 2 — implemented (2026-12-11)

base_sha: 8199a16162102be532a15e88db08a5576667fe32

### Changed
- none in the repo (release action, per plan **Files: none**); only the plan marker and this log changed
- Dispatched `gh workflow run publish-npm.yml -R vorgio-app/vorgio-js -f tag=v0.1.1` exactly once (maintainer go-ahead logged as Decision "Go-ahead to publish") → run 48841223098, https://github.com/vorgio-app/vorgio-js/actions/runs/48841223098
- Published `@vorgio-app/vorgio-js@0.1.1` to npm with provenance (dist-tag `latest`, public, 16 files)

### Fixed alongside
- none

### Carry forward
- infra · S · `.github/workflows/publish-npm.yml:25` — run annotation: actions/checkout@v4 and actions/setup-node@v4 target the deprecated Node.js 20 runtime (forced onto Node 24); bump to the current majors — unrelated to the publish, no decision needed but outside this step's Files: none
- (already planned) D3 trusted publishing (OIDC) now that the package exists; D4 app docs pin in the app repo

### Verification
```
gh run watch 48841223098 -R vorgio-app/vorgio-js --exit-status → ✓ main Publish to npm · 48841223098 — all job steps ✓ (Check tag matches package.json ✓, Publish ✓); conclusion success
run log, checkout step → ref: v0.1.1
run log, guard step → TAG: v0.1.1 (step green)
run log, publish → npm notice publish Signed provenance statement with source and build information from GitHub Actions
run log, publish → + @vorgio-app/vorgio-js@0.1.1
first Verify attempt right after publish → npm view E404 (registry lag); polled, version visible on attempt 15 (~5 min); not republished
step Verify command → npm version 0.1.1 ok
  200 https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js / window.Vorgio ok
  200 https://cdn.jsdelivr.net/npm/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js / window.Vorgio ok
  exit 0
npm view @vorgio-app/vorgio-js dist.attestations → provenance: { predicateType: 'https://slsa.dev/provenance/v1' }, url .../attestations/@vorgio-app%2fvorgio-js@0.1.1
npm run typecheck (static analysis) → tsc --noEmit, exit 0, no output
```
tree: 28738ebaca8f2c9c1eb2563da9ff6ea4a4700dfb

### Self-critique
- headBranch of the run is `main` (workflow file from main @8199a16) while the checkout ref is the tag v0.1.1 — intended: guard and build run on the tag's tree, provenance is signed for the main workflow.
- The registry 404 for ~5 min was CDN/registry propagation; the run log already showed the + line, so no second dispatch was considered.

### Pressure-test questions for the reviewer
1. Does the run log show `ref: v0.1.1` in the checkout step and a green "Check tag matches package.json" step (gh run view 48841223098 -R vorgio-app/vorgio-js --log)?
2. Does `npm view @vorgio-app/vorgio-js dist.attestations` show SLSA provenance, and do both CDN URLs return 200 and define `window.Vorgio.checkouts.create`?

## Step 2 — reviewed (2026-12-11)

Verdict: approve

### 🔴 Blocking
- none

### Fixed in review
- none

### Fixed alongside
- none

### Carry forward
- none (the implementer's infra line — `.github/workflows/publish-npm.yml:25` actions/checkout@v4 + setup-node@v4 on the deprecated Node 20 runtime — stands as logged; no later step lists that file, Step 3 owns only `README.md`)

### Checked
goal met: 0.1.1 on npm (dist-tag latest) with SLSA provenance, both CDN URLs 200 and defining `window.Vorgio.checkouts.create` · tree MATCH; re-ran only the read-only Verify parts (no dispatch, publish, push or tag): `npm view @vorgio-app/vorgio-js version` → 0.1.1, unpkg 200 + `window.Vorgio ok`, jsDelivr 200 + `window.Vorgio ok`; `gh run view 48841223098` → success, every step green · static analysis `npm run typecheck` → exit 0, no tsc output · conventions: Non-negotiables (release only after logged maintainer go-ahead; dist built by CI), Tests & hygiene (n/a, no code changed), Static analysis · diff: only plan marker + log (Files: none) · self-critique claims verified (headBranch main @8199a16 with checkout ref v0.1.1; ~5 min registry lag, single dispatch) · walkthrough n/a (none)

### Answers to the pressure-test questions
1. Yes. Run log: `Run actions/checkout@v4 … ref: v0.1.1`; `Check tag matches package.json … TAG: v0.1.1`, step conclusion success. Tag v0.1.1 (annotated, 1fa7b45) points to commit 366cf02, whose package.json has `"version": "0.1.1"`.
2. Yes. `npm view @vorgio-app/vorgio-js dist.attestations` → `provenance.predicateType: https://slsa.dev/provenance/v1`, url `…/attestations/@vorgio-app%2fvorgio-js@0.1.1`; run log shows `npm publish --access public --provenance` and "Signed provenance statement …" then `+ @vorgio-app/vorgio-js@0.1.1`. Both CDN URLs returned 200 and the vm check printed `window.Vorgio ok` for each.

## Step 2 — approved (2026-12-11)

snagio: ticked
commit: b233321

## Step 3 — started (2026-12-11)

base_sha: b233321463122dadc782a06c7f81e1557176c7a3
mode: fresh
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.log.md
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.md

## Decision (2026-12-14)

**Smoke test result (maintainer, 2026-12-14): success state reached.** Test-mode token (Test tokens tab, preset shop-checkout; `GET /api/v1/connection` → `mode: test`), intent minted via the README-style curl against https://vorgio.app, confirmed through `examples/index.html` (`npm run dev`, baseUrl https://vorgio.app, locale en): success card "Invoice on its way", `onConfirmed: {invoiceId, invoiceNumber: "TEST-2026-12-01"}`. Invoice visible in Test mode, 1,00 €, 0 % VAT (team is VAT-exempt → `Team::effectiveTaxRate` overrides the requested 19 %, as designed); mail suppressed in test mode. Dev server stopped, test token deleted.

## Carry forward (2026-12-14)

- bug · S · `../vorgio-app/app/Support/InvoiceTemplates/InvoiceTemplateRenderer.php:1300` — the smoke-test invoice (team VAT-exempt, `vat_exempt` stamped by `CreateInvoice.php:66`) shows "MwSt 0.00 %" but no § 19 UStG note below the totals in the maintainer's screenshot; `totalsNotes()` should return `*No vat` — app repo, needs a check whether the template hides the notes

## Step 3 — implemented (2026-12-14)

base_sha: b233321463122dadc782a06c7f81e1557176c7a3
mode: resume

### Changed
- `README.md` — removed the now-false note "Both URLs resolve only once that version has been published to npm." (was line 37, after the jsDelivr script tag); 0.1.1 is on npm and the CDN URLs resolve.
- Smoke test (no code) — taken from the maintainer's Decision "Smoke test result" (2026-12-14): test-mode token (`GET /api/v1/connection` → `mode: test`), intent minted against https://vorgio.app, confirmed through `examples/index.html` (`npm run dev`, baseUrl https://vorgio.app) → success card "Invoice on its way"; `onConfirmed` payload `{invoiceId, invoiceNumber: "TEST-2026-12-01"}`. Note: the plan's Verify line expected an `onConfirmed` payload "with `status`" — the public `ConfirmedPayload` carries `{invoiceId, invoiceNumber}`, not a status; the success state plus the `TEST-` invoice number is the evidence of a test-mode confirm. No `client_secret`, token or personal data logged.

### Fixed alongside
- none

### Carry forward
- none (the § 19 / "MwSt 0.00 %" observation from the smoke test is already logged as its own carry-forward on 2026-12-14)

### Verification
```
! grep -n "resolve only once" README.md && curl -fsSI https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js >/dev/null → exit 0 (note gone, unpkg URL answers 2xx)
npm run typecheck → tsc --noEmit, exit 0, no output
```
Formatter/linter: `npm run format` / `npm run lint` cover only `src tests`; README.md is outside their scope. `npx prettier --check README.md` warns, but the README at base_sha warns identically (pre-existing, not introduced by this one-line deletion) — left as is.
Smoke test (maintainer, manual, against vorgio.app in test mode) → success state, invoice `TEST-2026-12-01` · see Decision 2026-12-14 (not re-runnable by the implementer)
tree: f050f0308badc35b9899ba3c88dc71f6ef57826a

### Self-critique
- Considered running prettier --write on README.md; rejected — it would reformat unrelated sections pre-existing at base_sha and blow up a one-line diff.
- Least sure about: the plan's Verify wording "`onConfirmed` payload with `status`" — it does not match the shipped `ConfirmedPayload` type; I treat the plan line as imprecise rather than the smoke as incomplete.
- The test-mode proof rests on the maintainer's report (connection `mode: test`, `TEST-` invoice prefix, mail suppressed); the implementer cannot independently re-check the intent's `mode`.

### Pressure-test questions for the reviewer
1. Does the maintainer's Decision establish test mode beyond doubt (connection `mode: test`, `TEST-2026-12-01` prefix, "visible in Test mode") — i.e. no live invoice was created?
2. Is any `client_secret`, token or personal data present anywhere in the log or the diff?
3. Is the remaining README text around the CDN tags (lines ~25–36) still accurate now that the note is gone?

## Step 3 — reviewed (2026-12-14)

Verdict: approve

### 🔴 Blocking
- none

### Fixed in review
- none

### Fixed alongside
- none

### Carry forward
- none (the § 19 / "MwSt 0.00 %" app-side observation is already carried forward in the log on 2026-12-14)

### Checked
Goal: README note removed (diff is exactly −2 lines at old line 37), smoke test taken from the maintainer's Decision 2026-12-14 · Verify `! grep -n "resolve only once" README.md && curl -fsSI https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js` → exit 0 (run in review); jsDelivr 0.1.1 URL → HTTP/2 200 (run in review); smoke test (logged, maintainer, not re-runnable) · static analysis `npm run typecheck` → tsc exit 0, no output · conventions: Non-negotiables (no secret in log/diff, default host vorgio.app, no placeholder hosts), Tests & hygiene (docs-only, no spec needed; README outside format/lint scope, prettier warning pre-existing at base_sha) · self-critique: `ConfirmedPayload` in `src/types.ts:20` is `{invoiceId, invoiceNumber}` — no `status` field, so the plan's Verify wording was imprecise; success state is the step's goal and it is met · no other `*.md` outside plans/ still says "resolve only once" · plan file diff is only the step marker ⬜ → 🔨 · walkthrough n/a (`none`)

### Answers to the pressure-test questions
1. Yes, as far as the log can establish it: the Decision records `GET /api/v1/connection` → `mode: test` for the token used, an invoice number with the `TEST-` prefix, the invoice "visible in Test mode", and mail suppressed (test-mode behaviour). Four independent signs; a live token would not yield a `TEST-` number. The intent's own `mode` field was not read back, but the token's mode fixes it.
2. No. Grepping the log and README for `cs_…`, `_secret_…`, `act_<chars>`, `npm_<chars>` and e-mail addresses finds nothing; the README's `act_…` is the pre-existing ellipsis placeholder. The log names no client, only amount (1,00 €) and the test invoice number.
3. Yes. README lines 24–35 pin 0.1.1, matching `package.json` `"version": "0.1.1"`; both the unpkg and the jsDelivr URL answer 200 today, so "Or via `<script>` from a public npm CDN, pinned to an exact version" is accurate without the removed caveat. Line 67 (quick-start script tag) also pins 0.1.1.

## Step 3 — approved (2026-12-14)

snagio: ticked
commit: b70f10f

## Browser test (2026-12-14)

- **Result:** SKIPPED — the maintainer's real-browser smoke test in Step 3 (examples/index.html against vorgio.app, test mode, success state) is the browser check of this issue's only UI criterion; the conventions declare no browser surface for this SDK

## Triage (2026-12-14)

| # | item | from | disposition | why |
|---|---|---|---|---|
| 1 | infra · `.github/workflows/publish-npm.yml` — switch to npm trusted publishing (OIDC, npm ≥ 11.5.1 in the runner, no `NODE_AUTH_TOKEN`); maintainer configures the trusted publisher on npmjs.com, then deletes `NPM_TOKEN` and revokes the npm token | Carry forward (D3) + Step 2 — implemented | fix | default: do it now — the granular token is revoked by npm in Jan 2027; publish-path change, proven only by the next release · S |
| 2 | infra · `.github/workflows/{ci,release,publish-npm}.yml` — `actions/checkout@v4` / `actions/setup-node@v4` run on the deprecated Node 20 runtime; bump to the current majors | Step 2 — implemented | fix | same files as #1, one step · S |
| 3 | debt · `../vorgio-app/prezet/content/{de,en}/integrations/payment-provider/11-js-widget.md:17,113,197` — pin `@0.1.1`, drop `cdn.vorgio.example`, add jsDelivr | Carry forward (D4) | file | other repo (vorgio-app) — this loop commits only to vorgio-js · S |
| 4 | bug · `../vorgio-app/app/Support/InvoiceTemplates/InvoiceTemplateRenderer.php:1300` — VAT-exempt invoice shows "MwSt 0.00 %" but no § 19 UStG note in the smoke-test screenshot | Carry forward (smoke test) | file | other repo (vorgio-app), needs investigation there · S–M |

Already done / elsewhere: none
Planning signal: none

## Decision (2026-12-14)

**Triage answered.** User chose "as classified": #1 (trusted publishing) and #2 (actions bump) fixed in Step 4; #3 (app docs pin) and #4 (§ 19 note) filed as vorgio-app issues.

## Step 4 — started (2026-12-14)

base_sha: b70f10f15e32b733526fb7cd57cf60e0a5b41d23
mode: fresh
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.log.md
dirty: plans/issues/01a2644f-6933-70bd-9839-6cf0fec0edd3-vorgio-js-publish-vorgio-app-vorgio-js-0-1-1-to-npm-and.md

## Decision (2026-12-14)

**Step 4 maintainer part done (2026-12-14).** `npm login` (web, as seebaermichi); `npm trust github @vorgio-app/vorgio-js --repo vorgio-app/vorgio-js --file publish-npm.yml --allow-publish` (npm 11.19 from Node 24.21.0, run by the maintainer with 2FA) → trust id d131ea52-ec73-4382-af72-97efa6d498e2, permissions publish + stage publish; `gh secret delete NPM_TOKEN -R vorgio-app/vorgio-js` (secret list now empty); `npm token revoke bd2bfb` ("vorgio-js GitHub publish") → "Removed 1 token". Note from the nera fleet: a new trusted publisher may lapse unless a CI publish succeeds within ~2 days — the next release (0.1.2) proves the OIDC path; recovery is re-running `npm trust`.

## Step 4 — implemented (2026-12-14)

base_sha: b70f10f15e32b733526fb7cd57cf60e0a5b41d23

### Changed
- `.github/workflows/publish-npm.yml` — header comment now describes trusted publishing (OIDC, Trusted Publisher fields, `id-token: write`, npm >= 11.5.1); new step "Update npm for trusted publishing" (`npm install -g npm@11 && npm --version`) after Setup Node; `NODE_AUTH_TOKEN` env removed from Publish; `id-token: write` kept; `actions/checkout@v7`, `actions/setup-node@v7`.
- `.github/workflows/ci.yml` — `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7` (current majors per `gh api …/releases/latest`: v7.0.1, v7.2.0, v7.0.2).
- `.github/workflows/release.yml` — `actions/checkout@v7`, `actions/setup-node@v7`, `softprops/action-gh-release@v3` (latest v3.0.6).
- Maintainer part (Decision 2026-12-14, not code): trusted publisher created via `npm trust github` (id d131ea52-…), `NPM_TOKEN` secret deleted, npm token "vorgio-js GitHub publish" revoked.

### Fixed alongside
- none

### Carry forward
- infra · S · `.github/workflows/ci.yml:16` — CI test matrix still includes Node `'20'`, which is past EOL (April 2026); dropping it or adding `'24'` changes the supported-runtime promise (`engines`/README) — decision, outside this step's goal (action runtime, not test matrix).

### Verification
```
! grep -rn "NODE_AUTH_TOKEN" .github/workflows && ! grep -rnE "actions/(checkout|setup-node)@v4" .github/workflows && grep -q "id-token: write" .github/workflows/publish-npm.yml && node -e '…js-yaml load of every workflow…' && ! gh secret list -R vorgio-app/vorgio-js | grep -q NPM_TOKEN → exit 0
grep -rnE "@v[0-9]" .github/workflows → only checkout@v7, setup-node@v7, upload-artifact@v7, action-gh-release@v3 (no v4/v2 left)
npx prettier --check .github/workflows → All matched files use Prettier code style!
npm run -s lint → exit 0, no output
npm run -s typecheck → exit 0, no output (static analysis)
```
Breaking-change check of the majors (release notes via `gh api`): setup-node v5 auto-caches when `packageManager` is set (we set `cache: npm` explicitly; inputs `node-version`, `registry-url`, `cache` all still in v7.2.0 `action.yml`, `using: node24`); setup-node v7.0.0 "Remove dummy NODE_AUTH_TOKEN export" — so `registry-url` no longer injects a placeholder token that could shadow OIDC; checkout v5–v7 and upload-artifact v5–v7 change runtime/ESM only (`name`/`path` unchanged; v7's new `archive` defaults to zipping); action-gh-release v3 is a Node 24 runtime move only, `files` unchanged.
Publish path itself not exercisable here (never dispatch): first proven by the next release (0.1.2). Per the maintainer's note, a new trusted publisher may lapse unless a CI publish succeeds within ~2 days; recovery is re-running `npm trust`.
tree: b26aeb5fcb6680b59e1e0d2c01350979fe78a57f

### Self-critique
- Pinned `npm@11` instead of the plan's `npm@latest`: satisfies >= 11.5.1 (latest 11.x is 11.21.3) while a future npm 12 with a different Node floor cannot break a release run unannounced. `npm --version` is printed in the log so the run shows the version actually used.
- Kept `registry-url` on setup-node: npm's own trusted-publishing example uses it, and with setup-node v7 no dummy `NODE_AUTH_TOKEN` is exported, so the `.npmrc` `_authToken=${NODE_AUTH_TOKEN}` line resolves empty and npm uses OIDC.
- Least sure about: that npm 11 tries OIDC before any `.npmrc` token — cannot be proven without a publish run; the run fails before upload if wrong, so no version is burned.
- Used floating major tags (`@v7`) as before, not SHA pins — consistent with the existing style; SHA pinning would be a separate hardening decision.

### Pressure-test questions for the reviewer
1. Is `npm install -g npm@11` placed so that the `npm publish` step actually uses it (same job, after setup-node, PATH not reset by a later setup-node)?
2. Do any inputs used in ci.yml / release.yml (`node-version`, `cache`, `registry-url`, `name`, `path`, `files`) differ in the new majors' `action.yml`?
3. Is anything left in the repo (workflows, README, CONTRIBUTING, CLAUDE.md) that still tells a maintainer to set `NPM_TOKEN`?

## Step 4 — reviewed (2026-12-14)

Verdict: approve

### 🔴 Blocking
- none

### Fixed in review
- none

### Fixed alongside
- none

### Carry forward
- none (the implementer's Node 20 CI-matrix item is already logged under Step 4 — implemented)

### Checked
Goal: `NODE_AUTH_TOKEN` gone from Publish, `id-token: write` kept, header describes trusted publishing, npm 11 installed after setup-node, all four actions on current majors (re-checked via `gh api …/releases/latest`: checkout v7.0.1, setup-node v7.2.0, upload-artifact v7.0.2, action-gh-release v3.0.6) · Verify command run myself (tree MATCH) → exit 0 (incl. `gh secret list` without NPM_TOKEN) · `npm run typecheck` → exit 0, no output · `npx prettier --check .github/workflows` → clean · conventions: Non-negotiables (Releases: nothing tagged/dispatched; no secrets), Framework correctness, Tests & hygiene — no app code touched, no Vitest spec needed · self-critique: `npm@11` vs plan's `npm@latest` acceptable (plan said "e.g.", 11.x ≥ 11.5.1 and runs on Node 22.x), `registry-url` kept is safe (setup-node v7.0.0 release notes: "Remove dummy NODE_AUTH_TOKEN export", PR #1558) · walkthrough n/a (Walkthrough: none).

### Answers to the pressure-test questions
1. Yes: `npm install -g npm@11` runs in the same job after the only `actions/setup-node@v7` step; global install goes into the toolcache Node's prefix that setup-node put on PATH, and no later step re-runs setup-node, so `npm ci` and `npm publish` use npm 11 (the step also prints `npm --version` into the run log).
2. No input renamed: setup-node v7 `action.yml` still has `node-version`, `registry-url`, `cache` (runtime node24); upload-artifact v7 has `name`, `path` (new `archive` defaults to `true`, i.e. zipped as before); action-gh-release v3 has `files`; checkout v7 has `ref`. All `using: node24`.
3. No: `grep -rniE "npm.?token|granular|automation token"` over the repo (excluding node_modules, plans, .git) finds nothing; `NPM_TOKEN`/`NODE_AUTH_TOKEN` appear nowhere outside plans/.

## Step 4 — approved (2026-12-14)

snagio: ticked
commit: 7314ddb

## Decision (2026-12-14)

**Release 0.1.2 now (maintainer, 2026-12-14).** Reconcile as 0.1.2 (CHANGELOG, README pins), maintainer runs the full suite, then push main, tag v0.1.2, dispatch `publish-npm.yml` with `tag=v0.1.2` — the first OIDC trusted-publishing run — and verify npm + CDNs.

## Full suite (2026-12-14)

- **Result:** GREEN — reported by the user (`npm test && npm run build`), after the 0.1.2 reconciliation edits

## Release 0.1.2 (2026-12-14)

- Pushed main (7c82c52), tag `v0.1.2` → Release run 49294276084 green, CI run 49294271135 green (actions v7 / v3 on Node 24).
- `gh workflow run publish-npm.yml -f tag=v0.1.2` → run 49294486112 green: checkout `ref: v0.1.2`, guard green, npm@11 installed, no token, "Signed provenance statement", `+ @vorgio-app/vorgio-js@0.1.2` — **trusted publishing (OIDC) proven**.
- `npm view` → 0.1.2, provenance `https://slsa.dev/provenance/v1`; unpkg + jsDelivr 0.1.2 → 200, `window.Vorgio ok`; the README on unpkg no longer carries the "resolve only once" note.
- Static analysis after reconciliation: `npm run typecheck` → exit 0, no output. Deploy tasks: `suspects` → none (library, nothing deployed).
- Noted, not filed: CI matrix still tests Node 20 (EOL) — a support-range decision, not a defect of this issue.
- To file in vorgio-app (`/issue`): app docs pin `11-js-widget.md` (de/en) → `@0.1.2`, drop `cdn.vorgio.example`, add jsDelivr; § 19 UStG note missing on the VAT-exempt smoke-test invoice.
