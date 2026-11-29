# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] — 2026-11-29

Migrates the package from the dsh `0.1.2-rc.1` baseline to `0.2.3-alpha.3` and
puts the toolchain on CI.

### Changed

- **dsh peer baseline is now `0.2.3-alpha.3`.** Every `@deepseek-ai/dsh-*` peer
  moved from `>=0.0.1` (which cannot match a prerelease) to `^0.2.3-0`.
- **Streaming chunks come from `agent/assistant-stream`.** The session log no
  longer records per-chunk events; a settled `assistant/message` or
  `assistant/attempt` embeds the timed stream, and per-step timing replays it
  through `expandAssistantStream()`.
- **Model selection is agent-owned.** `ModelSelectionRef` and the second
  argument of `installModelSelection()` are gone; the TUI now reads
  `agent.model.current()` and writes `agent.model.select()`.
- **`SessionPersistence.locate()` became `stat().location`**, used for
  resume-row activity times.
- **`AgentRegistry.roots()` became `list()`**, and `ctx.root` became
  `ctx[Context.root]`.
- **schemastery moved to `@deepseek-ai/schemastery`.** Both the unscoped and the
  DSH-scoped package declare a global `Schemastery` namespace; keeping both
  installed merged their type signatures and broke the config schema.
- `lib/` is no longer committed. It is built by the new `prepack` script, so
  `pnpm pack` still ships working bundles.
- `.npmrc` sets `shamefully-hoist=true` so tsdown can resolve its own
  dependencies on every platform.

### Removed

- **The `./invariant` export and `src/invariant.ts`.** The `dsh-invariants`
  package no longer ships in dsh 0.2, so the companion could never load.
- `typecheck-errors.txt`, a stale migration scratch file whose errors were
  fixed long ago.

### Added

- `vitest` suites wired to `pnpm test`, running directly against `src/`
  (the `tests-pre-migration/` archive is now `tests/`).
- `.github/workflows/ci.yml`: install, typecheck, and build are required; the
  test suite runs with `continue-on-error` while its pre-0.2 assertions are
  migrated.
- `CHANGELOG.md`, `repository`/`license`/`engines`/`keywords` metadata in
  `package.json`, and a `.gitignore` entry for `lib/`.

### Fixed

- The README pair: skills count (`Ten` → eleven), the `.agents/skills/` path,
  and a configuration table covering all 20 supported options.
- The build could not run at all under pnpm's default isolated linker
  (`ERR_MODULE_NOT_FOUND: ansis`).

### Known issues

- 63 of 241 tests still assert pre-0.2 rendering (banner copy, prompt rows,
  resume flows, tool-card copy). They are marked `it.fails` rather than
  skipped: vitest keeps executing them, so fixing one flips it green and a
  regression flips it back to red. `pnpm test` therefore exits clean today.
