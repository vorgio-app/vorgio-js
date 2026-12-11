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
