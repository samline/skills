---
name: samline-library
description: Design and release rules for any JavaScript or TypeScript library with a DOM or browser surface. Closures and a DOM-free core, SSR-safe imports, idempotent destroy, attributes over options, named IIFE exports, tests against built artifacts in three browsers, ARIA as API, bfcache, rollback, size budgets, changelog, pack manifest and a CI that never publishes. Use when creating, changing, testing or releasing a library. For @samline/* packages also use samline-package. Project AGENTS.md wins.
license: MIT
---

# JavaScript library rules

Generic rules for any library. The @samline family adds its own details
(shared internal primitives, sites, accents, CDN pinning, sync scripts) in the
`samline-package` skill; use both there. The project's `AGENTS.md` wins. Event
and DOM traps live in [dom-traps.md](references/dom-traps.md).

## Design

- Use arrow functions and closures; no classes, no `this`. Reason: closures
  keep state private and survive being passed around as callbacks. Only
  TypeScript overload sets and wrappers that forward the caller's `this` keep
  `function`.
- Keep the core DOM-free (`src/core`): types, defaults and pure helpers. DOM
  controllers live in their own folder. Reason: the core is testable without a
  DOM and safe on the server.
- Be SSR-safe: no DOM access at import time, no global registration in the root
  entry, and without a DOM every call is a no-op. Mark only the browser bundle
  in `sideEffects`.
- A controller returns a cleanup or `{ refresh, destroy }`. `destroy` is
  idempotent, restores the original markup, removes every attribute it wrote
  and ignores late async work (timers, promises, observers) that fires after it.
- Declarative API: `data-<name>` on the element and `data-<name>-<option>` per
  option. Attributes win over options. Expose state as `data-<name>-state`.
  Reason: it works without JavaScript glue and is inspectable in the DOM.
- `update()` is partial: only the options passed change; the rest keep their
  values.
- Content stays usable without JavaScript. Respect `prefers-reduced-motion`.
- Accessibility is API. Follow the WAI-ARIA pattern for the widget (a combobox
  keeps its roles, states and keyboard model), and test it.
- Never put `innerHTML` on external or user content; build nodes with the DOM
  API or sanitize at the boundary.
- Keep numeric and string IDs distinct. Never expose live nodes in snapshots
  handed to consumers. Keep lifecycle callbacks in shared state so every path
  reads the same ones.
- Timers store a deadline and subtract elapsed time on pause and resume; they
  never restart the full duration.
- bfcache: a `pagehide` event with `persisted` set must keep controllers alive
  (do not destroy them), and the page may resume with stale state.
- Re-check that your instance is still current after every consumer callback:
  the callback may have destroyed or replaced it.
- Roll back partial DOM and listeners when a factory throws midway, so a failed
  call leaves the page as it was.
- Dependencies: zero runtime dependencies unless the job demands one. Bundle
  build-time helpers instead of publishing them as dependencies.

## Browser global (IIFE)

- Export named members only. A default export leaks `window.<Name>.default`.
- Keep the brand out of public names (globals, events, attributes, storage
  keys, CSS identifiers). If the natural name collides with a built-in global
  (`String`, `Text`, `Map`, `Image`), use a plain different word; check
  `'<Name>' in window` in a browser.
- Auto-init on load, skipping elements already handled and picking up elements
  added later. Provide an opt-out (for example `data-manual` on the script tag).

## Tests

- Unit tests (Vitest and jsdom or equivalent) cover every public function,
  option and attribute, the no-DOM path, and `destroy` restoring markup.
  Thresholds: 90 branches, 95 functions, 95 lines, 95 statements.
- Browser tests (Playwright in Chromium, Firefox and WebKit) cover anything that
  depends on real layout, scrolling, frames or focus. Run them against the
  built artifacts, not the source.
- Test the built output: ESM and CJS parity, the IIFE loaded as a classic
  script, and the contents of the packed archive. Source tests pass while a
  build config drops an export.
- Copyable README examples run as tests.
- A hybrid CSS and JS library tests both paths with the mode forced.
- A regression test fails first (see `samline-qa`).

## Size and manifest

- Every public entry has a gzip size budget in `package.json`, checked in CI.
- `type: module`, ESM and CJS with `.d.ts` for each entry, `exports` with
  `types` first, `./package.json` exported, `sideEffects` set.
- `files` is an allowlist: built output, changelog and license only. Tests,
  sites and agent files never ship. Test the pack manifest (`npm pack --dry-run`) so a missing or extra file fails CI.
- `engines` states the consumer runtime, not the maintainer's tooling.

## Release

- Keep a Changelog: every user-facing change adds an entry under `Unreleased`
  (Breaking, Added, Changed, Fixed, Removed) and the semver bump follows the
  entries; breaking or behavior changes are explicit.
- A public API change updates source, tests, README, docs, examples and any
  integration skill in the same change.
- Validate the lockfile with an empty cache: a fresh `--frozen-lockfile`
  install, so the release does not depend on a warm local store.
- Run the full check (format, typecheck, coverage, build, size, browser tests)
  before tagging. Tags are annotated, and a published tag is immutable.
- CI never publishes and never adds provenance; the maintainer publishes
  locally. Check the registry before treating a version as published.
- Commit, tag, push and publish are separate approvals (see `samline-workflow`).
- Retire a library with `npm deprecate`, never `npm unpublish`: projects that
  already depend on it must keep installing.

## Packages and dependencies

- A library that uses another installs the published version, pinned by semver
  and lockfile. Never link, alias or import a sibling checkout (`link:`,
  `file:`, workspace paths, relative imports into another repository).
  Publish the dependency first, then upgrade the consumer.
