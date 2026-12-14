# Changelog

All notable changes to `@vorgio-app/vorgio-js` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2026-12-14

### Changed

- The README no longer says the unpkg / jsDelivr URLs resolve only once the
  package is published: 0.1.1 is on npm. The script-tag examples pin `@0.1.2`.
- Releases are published from GitHub Actions via npm trusted publishing (OIDC,
  with provenance) instead of a stored npm token. No change to the bundle or the
  public API.

## [0.1.1] - 2026-12-11

### Changed

- The default `baseUrl` is now `https://vorgio.app`. Previously it pointed at a
  placeholder host, so integrations that omitted `baseUrl` could not reach the
  confirm endpoint.

### Added

- A localised message (de, en) for a 409 response whose problem `type` ends in
  `/subscription-exists`: the client already has a running subscription, so a
  recurring checkout intent cannot be confirmed. A plain 409 still shows the
  "already completed" message.

### Fixed

- Placeholder URLs in the README and `package.json` (`homepage`) now point at
  `https://vorgio.app`; the script-tag examples pin unpkg / jsDelivr to `@0.1.1`.

## [0.1.0] - 2026-05-11

### Added

- Initial release: `Vorgio.checkouts.create(options)` renders the checkout-intent
  confirmation widget (UMD, ESM and CJS bundles), with German and English copy.

[0.1.2]: https://github.com/vorgio-app/vorgio-js/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/vorgio-app/vorgio-js/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/vorgio-app/vorgio-js/releases/tag/v0.1.0
