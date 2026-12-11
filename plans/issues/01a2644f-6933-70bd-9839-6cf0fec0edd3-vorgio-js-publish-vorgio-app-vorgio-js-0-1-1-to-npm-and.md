# Plan: vorgio-js: publish @vorgio-app/vorgio-js 0.1.1 to npm and verify the unpkg / jsDelivr URLs

- **Issue:** `01a2644f-6933-70bd-9839-6cf0fec0edd3`
- **Type:** improvement
- **Plan written:** 2026-12-11

## Context

`@vorgio-app/vorgio-js` is not on npm (`npm view` → E404), so the unpkg / jsDelivr
script tags in the README and the app docs do not resolve. The prerequisite issue
(`sdk-int-01`, vorgio-js 0.1.1) is resolved: tag `v0.1.1` is on `origin`, its
`package.json` says `0.1.1`, and the tag-triggered Release run succeeded.
`.github/workflows/publish-npm.yml` publishes with provenance on manual dispatch
(input `tag`) and needs the repo secret `NPM_TOKEN`, which is not set yet
(`gh secret list` is empty). `npm pack --dry-run` ships only `dist/`, `LICENSE`,
`README.md`, `package.json`. This is mostly a release task: one small workflow guard,
the irreversible publish behind the maintainer's go-ahead, then verification and the
README note that the URLs "resolve only once published".

## Design decisions

**D1 — Granular access token, not an "automation token".** npm no longer issues classic automation tokens; the maintainer creates a granular token (read-write on `@vorgio-app`, "bypass 2FA") and stores it as `NPM_TOKEN`. The workflow is unchanged in that respect (`NODE_AUTH_TOKEN`).

**D2 — Version guard in `publish-npm.yml`.** Before `npm publish`, fail when a given `tag` without its leading `v` differs from `package.json`'s version. Cheap protection for an action that cannot be undone.

**D3 — Trusted publishing (OIDC) is a follow-up.** It can only be configured once the package exists on npm; carried forward, not done here.

**D4 — The app's docs pin (`@0.1.0`, `cdn.vorgio.example`) is out of this repo.** Carried forward as an app-repo issue.

## Acceptance criteria

- [ ] **Maintainer:** npm org `vorgio-app` exists; a token with publish rights is stored as the GitHub secret `NPM_TOKEN` of `vorgio-app/vorgio-js`.
- [ ] Blocked until the issue with external ref `sdk-int-01` is merged and tag `v0.1.1` exists. *(met at plan time: tag on origin, Release run green)*
- [ ] Workflow "Publish to npm" run with `tag = v0.1.1` (`gh workflow run publish-npm.yml -f tag=v0.1.1`), only after the maintainer's explicit go-ahead.
- [ ] `npm view @vorgio-app/vorgio-js version` prints `0.1.1`.
- [ ] `https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js` and `https://cdn.jsdelivr.net/npm/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js` answer 200 and define `window.Vorgio`.
- [ ] One confirm against vorgio.app in test mode through `examples/index.html` (intent created with a test-mode token) ends in the success state.

## Steps

<!-- Ladder: 1 Contract (publish workflow + secret) → Release (publish, maintainer-gated) → 3 Docs -->

### Step 1 — Guard the publish workflow and set up the npm token — ✅ done

- **Goal:** `publish-npm.yml` refuses a tag whose version differs from `package.json`; the maintainer has created the npm org `vorgio-app` and stored a granular publish token as `NPM_TOKEN` (D1, D2).
- **Files:** `.github/workflows/publish-npm.yml` — a "Check tag matches package.json" step before Install (runs only when `inputs.tag` is set); comment block updated (granular token, not "Automation token").
- **Verify:** `gh secret list -R vorgio-app/vorgio-js | grep -q '^NPM_TOKEN' && npm pack --dry-run --json | jq -e '[.[0].files[].path] | (index("dist/vorgio.js") != null) and (map(select(startswith("src/") or startswith("tests/"))) | length == 0)' && TAG=v0.1.1 bash -c 'v="$(jq -r .version package.json)"; test "${TAG#v}" = "$v" || { echo "::error::tag $TAG does not match package.json $v"; exit 1; }' && ! TAG=v0.1.0 bash -c 'v="$(jq -r .version package.json)"; test "${TAG#v}" = "$v" || { echo "::error::tag $TAG does not match package.json $v"; exit 1; }'` — secret present, tarball has the UMD bundle and no sources, guard passes for the matching tag and fails for a mismatching one. The `bash -c` body is the literal `run:` of the new workflow step (env `TAG: ${{ inputs.tag }}`, `if: inputs.tag != ''`).
- **Review hardest:** the guard must read the version from the *checked-out tag* (it runs after `actions/checkout` with `ref: inputs.tag`), and must not block a dispatch with an empty `tag`.
- **Risks:** a YAML/expression error breaks the only publish path — run `gh workflow view publish-npm.yml -R vorgio-app/vorgio-js` after the push. Creating the org and token is a maintainer action; the implementer stops and asks for it.
- **Walkthrough:** none

### Step 2 — Publish 0.1.1 to npm and verify the CDN URLs — ⬜ todo

- **Goal:** `@vorgio-app/vorgio-js@0.1.1` is on npm with provenance, and both CDN URLs serve a bundle that defines `window.Vorgio`. The dispatch happens only after the maintainer's explicit go-ahead, asked for in this step (publishing cannot be undone).
- **Files:** none (release action; results go to the log)
- **Verify:** `gh workflow run publish-npm.yml -R vorgio-app/vorgio-js -f tag=v0.1.1` (after go-ahead), `gh run watch -R vorgio-app/vorgio-js --exit-status <run-id>`, then `test "$(npm view @vorgio-app/vorgio-js version)" = 0.1.1 && for u in https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js https://cdn.jsdelivr.net/npm/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js; do curl -fsSL -o /dev/null -w '%{http_code} %{url_effective}\n' "$u" && curl -fsSL "$u" | node -e 'const vm=require("vm");let c="";process.stdin.on("data",d=>c+=d).on("end",()=>{const w={};w.window=w;w.self=w;w.globalThis=w;vm.runInNewContext(c,w);if(typeof w.Vorgio?.checkouts?.create!=="function")process.exit(1);console.log("window.Vorgio ok")})' || exit 1; done` — version 0.1.1, both 200, `window.Vorgio.checkouts.create` is a function.
- **Review hardest:** that the run published from the tag (log shows `ref: v0.1.1`, guard step green) and that `npm view @vorgio-app/vorgio-js dist.attestations` shows provenance.
- **Risks:** unpkg / jsDelivr may lag a few minutes after publish — retry, don't republish. A failed publish after the tarball upload cannot be retried with the same version.
- **Walkthrough:** none

### Step 3 — Confirm against vorgio.app in test mode and update the README — ⬜ todo

- **Goal:** one test-mode confirm through `examples/index.html` (`npm run dev`, baseUrl `https://vorgio.app`, intent minted with a test-mode token by the maintainer) ends in the success state; README drops "Both URLs resolve only once that version has been published to npm." (line 37).
- **Files:** `README.md` — remove the now-false note.
- **Verify:** `! grep -n "resolve only once" README.md && curl -fsSI https://unpkg.com/@vorgio-app/vorgio-js@0.1.1/dist/vorgio.js >/dev/null` — note gone, URL still live; the smoke result (success card, `onConfirmed` payload with `status`, no personal data) is logged as reported by the maintainer.
- **Review hardest:** the intent was created with a **test-mode** token (the confirmed intent's `mode` is `test`), not live — a live confirm creates a real invoice.
- **Risks:** the `client_secret` must not end up in the log or a commit; log only the intent status.
- **Walkthrough:** none
