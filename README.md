# dsh-tui

**Languages:** English · [简体中文（中文文档）](README.zh.md)

> ⚠️ **Independent third-party maintenance, not an official project.** This
> package restores, migrates, and extends the interactive terminal front door
> (`packages/ui/tui`) that DeepSeek removed before release (commit `10bb9cbf4a`,
> "cleanup: remove TUI package and legacy dsh entrypoints"). It is derived from
> that public history and is **not affiliated with, endorsed by, or
> representative of DeepSeek**; product names and marks are used nominatively.

**dsh-tui** is an interactive full-screen terminal UI for DeepSeek Harness agents: it renders the durable session transcript, drives one configured agent, and provides keyboard-driven dialogs — sent messages, assistant stream, reasoning blocks, tool cards, injected-context cards, model selection, and session resume.

![dsh-tui startup banner: DeepSeek Harness whale with introduction and hints](assets/startup-banner.png)

## Features

The TUI surfaces the whole session: transcript, tool cards, reasoning blocks, and model switching.

- Full-screen terminal chat over a durable session transcript
- Distinct visual separation between **You** (blue), **❯ Assistant** (teal), injected **Context** cards, and tool cards, with full-width separators
- Official DeepSeek whale startup banner: the 24×24 official icon rasterized and painted in the brand's `#4D6BFE` blue, revealed row by row, with a DeepSeek Harness introduction and starter hints beside the mark
- Default **VSCode Dark+–inspired 24-bit palette** (blue `#569CD6`, teal `#4EC9B0`, cold-gray dim `#6E7681`, semantic success/warning/error), with a fallback to the adaptive ANSI theme
- Streaming assistant output with per-step timing footers
- `Ctrl+O` cycles tool-card visibility (collapsed → expanded → hidden), `Ctrl+R` toggles reasoning blocks
- `/model` selector, `/resume` picker, `/skill:<name>` invocation, `@file` completion, `/status` and `/details` diagnostics
- Installs as a dsh profile bundle via the official `dsh plugin` mechanism (`dsh.profile.bundles` layer with `dsh.bundle.patch`)

## Install & use

The package ships a `cordis.patch.yml` bundle overlay and builds its `lib/` bundles on pack.

### As a dsh profile bundle (recommended)

```bash
# from this repository
pnpm pack --pack-destination /tmp
# create a profile, install the tarball as a plugin
dsh plugin --profile tui add /tmp/dsh-tui-0.1.7.tgz
# boot into the interactive TUI
dsh --profile tui
```

The bundle patch also configures a `main` agent (`sessionId: main`, `provider: deepseek-official`, `model: deepseek-v4-pro`, cwd = invoking directory) on top of `@deepseek-ai/dsh-base`; rows whose ids no longer exist in a future base are skipped with a Loader warning by design.

### As a dependency

```bash
npm install dsh-tui
# or from a tarball
npm install dsh-tui-0.1.7.tgz
```

Then reference it in a dsh profile patch:

```yaml
- insert:
    - id: tui-prompt
      name: 'dsh-tui/prompt'
    - id: ui-tui
      name: 'dsh-tui'
```

### Requirements

- Node.js ≥ 22 and an interactive TTY (the plugin refuses pipes: *"both stdin and stdout must be TTYs"*)
- Peer packages installed by the hosting dsh installation (agents, sessions, commands, user-questions, tools, llm, system-prompt, token-meter)

## Keyboard shortcuts

Most shortcuts work in the editor and in dialogs; Esc cancels the running turn.

| Key | Action |
|-----|--------|
| Enter | Send |
| Shift/Alt+Enter | Newline |
| Up/Down | Prompt history |
| Esc | Cancel the running turn |
| Ctrl+O | Cycle tool cards: collapsed → expanded → hidden |
| Ctrl+R | Toggle reasoning blocks |
| Ctrl+L | Redraw |
| Ctrl+C | Cancel while running; clear input / exit while idle |
| Ctrl+D | Exit |

## Commands

Type a command in the prompt to drive the TUI from the keyboard.

`/model [provider/]model` · `/resume` · `/skill:<name> [instructions]` · `/details [collapsed|expanded|hidden] [reasoning [on|off]]` · `/status` · `/palette` · `/help` · `/exit` `/quit`

## Configuration

The `ui-tui` row accepts the fields below; defaults apply when a field is omitted.

```yaml
- id: ui-tui
  name: 'dsh-tui'
  config:
    title: 'My Agent'
    showReasoning: true
    maxToolOutputLines: 6
    theme:
      color: true        # master color switch; false = plain text
      vscode: true       # VSCode Dark+–inspired 24-bit palette (default)
      truecolor: false   # 24-bit output; brand art uses the official DeepSeek blue
      inputPrompt: '${symbol} ${indicator}'
```

| Field | Default | Meaning |
|---|---|---|
| `title` | `'DeepSeek Harness'` | Terminal window title while the UI is mounted |
| `showReasoning` | `true` | Render model reasoning blocks |
| `maxToolOutputLines` | `6` | Body lines kept in a collapsed tool card |
| `maxDiffEditLength` | `1000` | Lines explored while deriving an exact line diff |
| `maxQuestionOptions` | `8` | Options visible at once in a question panel |
| `maxModelOptions` | `8` | Models visible at once in the model selector |
| `maxResumeOptions` | `8` | Sessions visible at once in the resume picker |
| `resumeScanConcurrency` | `4` | Concurrent cold projection reads per resume scan |
| `questionDialogWidth` | `200` | Question panel width in columns, clamped to the terminal |
| `questionDialogMaxHeight` | `20` | Question panel maximum height in rows |
| `modelDialogWidth` | `76` | Model selector width in columns |
| `modelDialogMaxHeight` | `20` | Model selector maximum height in rows |
| `detailsDialogWidth` | `72` | Transcript details selector width in columns |
| `fileSearchMaxResults` | `20` | Ranked candidates shown for one `@` query |
| `fileSearchMaxEntries` | `10000` | Paths retained in one `@` workspace index |
| `fileSearchExcludedDirectories` | `['.git', 'node_modules']` | Directory basenames skipped during `@` traversal |
| `showHardwareCursor` | `false` | Draw the hardware cursor at the editor IME mark |
| `welcome` | unset | Banner subtitle; absent leaves the banner without one |
| `sessionId` | `'main'` | Shared agent/session identity this terminal drives |
| `initialSkill` | unset | Skill auto-invoked as the session's first user turn |
| `theme.color` | `true` | Master color switch; `false` renders plain text |
| `theme.vscode` | `true` | VSCode Dark+–inspired 24-bit palette |
| `theme.truecolor` | auto-detected | 24-bit output; unset detects from `COLORTERM` |
| `theme.leftPrompt` | `'${cwd}${git/worktree}${model}${token_meter/cache_hit_rate}${context}'` | Template above the editor, left-aligned |
| `theme.rightPrompt` | `'${queued}'` | Template above the editor, right-aligned |
| `theme.inputPrompt` | `'${symbol} ${indicator}'` | Editor first-line prefix template |
| `theme.inputPlaceholder` | `'press enter to steer and esc to cancel'` | Placeholder in an empty editor while running |

## Build from source

Requires Node.js ≥ 22 and pnpm 11. `lib/` is a build artifact and is not committed; packing rebuilds it through the `prepack` script.

```bash
pnpm install          # installs deps and the peer packages for typecheck
pnpm run typecheck    # tsc -b --noEmit
pnpm run build        # tsc (lib/types) + tsdown (lib/*.js)
pnpm test             # vitest run
```

The `pnpm-workspace.yaml` overrides pin the `@deepseek-ai/dsh-*` peer packages to `0.2.3-alpha.3`, the baseline the typecheck runs against. The registry publishes these packages as prereleases, which a range without a prerelease comparator cannot match, so the workspace pins exactly what the build validates.

`.npmrc` sets `shamefully-hoist=true`: tsdown's ESM entry points resolve their dependencies through npm-style flat paths, and pnpm's isolated linker does not expose them there.

## Repository layout

Each top-level entry keeps one kind of truth.

```
src/                     migrated source (current DeepSeek Harness APIs)
lib/                     build output (generated; not committed)
cordis.patch.yml         dsh bundle patch (profile layer)
legacy-launcher/         the upstream launcher glue (reference only, not built)
tests/                   vitest suites: unit, component, and snapshot (run directly against `src/`)
.agents/skills/           project-scoped skills for dsh sessions working in this repo
```

## Project skills

Eleven project-scoped skills live under `.agents/skills/`, adapted from the deepseek-harness repository's own skill set (master @ `cd5ef81481`, 2026) — repo-local, not shipped in the npm package.

A dsh session whose working directory is inside this repository auto-discovers them (project `agents/skills` root) and loads one when the task matches its description; they stay invisible in other projects.

| Skill | Purpose |
|---|---|
| `dsh-doc` | README-pair documentation standard and bilingual-line alignment |
| `dsh-prose-standard` | contract-preserving comments, docs, prompts, and copy |
| `dsh-trim-cot-leakage` | remove leaked chain-of-thought prose |
| `dsh-code-review` | PR review against this repo's actual conventions |
| `dsh-pre-push-checks` | smallest local checks before pushing (`pnpm typecheck`, `pnpm build`) |
| `dsh-merging-stacked-prs` | GitHub official stacked-PR landing flow |
| `dsh-find-simplifications` | evidence-backed simplification candidates (issue/PR/TODO) |
| `dsh-archive-agent-notes` | standby — applies only once this repo adopts an Agent Note convention |
| `dsh-translate-docs` | extended bilingual README workflow — user-invoked only (`/skill:dsh-translate-docs`) |
| `record-browser-gif` | UI demo GIFs: terminal sessions (primary) and browser/Web UI |
| `dsh-release` | release-cycle runbook: baseline bump, API migration, pack, install, tag, GitHub release |

The adapted bodies drop every deepseek-harness-specific command and relative link; the set ships together so in-skill cross-references keep resolving.

## Migrations vs. the official removal

The upstream `packages/ui/tui` predates several DeepSeek Harness API changes; this repository migrates it, including:

- `AgentLlmTarget`/`installAgentLlmTarget` → `ModelSelection`/`installModelSelection` (`dsh-agent`)
- `dsh-user-interaction` → `dsh-user-questions` (`UserQuestionService`), `dsh-compact` → `dsh-compaction`, `SkillService` → `SkillRegistry`, `SessionReferenceService` → `SessionReferenceResolver`, `SessionQueryService` → `SessionQueryEngine`, `cordis` → `@deepseek-ai/cordis`
- session event drift: `turn/end` reason shapes, `compact/*` → `compaction/*`, payload-style agent events, automatic `@` reference resolution via `agent/pre-step`
- `@earendil-works/pi-tui` upstream patch surfaced as the `frame`/`prompt` editor options and `setPrompt` (restored in the migrated `HintEditor`)
- official DeepSeek whale startup banner (rasterized from the official 24×24 icon), VSCode-inspired theme, transcript separators
- dsh baseline lifted through 0.1.2-rc.1: user-questions answerers compose on the `user-questions/request` waterfall, session reads use `snapshotEvents()`/`deriveEventMessage`, title cold reads stay in the query engine, and todo types come from `dsh-tool-todo`/`dsh-util-values`
- dsh baseline lifted to 0.2.3-alpha.3: streaming chunks arrive on the process-local `agent/assistant-stream` event (the durable `assistant/message` embeds the timed stream, so timing replays `expandAssistantStream()`); `ModelSelectionRef` became the agent-owned `Model` (`agent.model.current()`/`select()`); `SessionPersistence.locate()` became `stat().location`; `AgentRegistry.roots()` became `list()`; `ctx.root` became `ctx[Context.root]`; the `dsh-invariants` companion was dropped (the service no longer ships); schemastery moved to the DSH-scoped `@deepseek-ai/schemastery`

## License

BSD-3-Clause — see [LICENSE](LICENSE). The original source is derived from the public DeepSeek Harness commit history; this repository is an independent re-packaging and carries no official status.

