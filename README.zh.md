# dsh-tui

**语言：** 简体中文 · [English](README.md)

> ⚠️ **第三方独立维护，并非官方项目。** 本包从公开的
> [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)
> 提交历史中恢复了其在正式发布前移除的交互式终端前门（`packages/ui/tui`，
> 对应提交 `10bb9cbf4a`，信息为 "cleanup: remove TUI package and legacy dsh
> entrypoints"），并进行了 API 迁移与改进。本仓库基于该公开历史，
> **与 DeepSeek 无关联、未经其认可，也不代表 DeepSeek 的任何立场**；文中出现的产品名称与商标仅作提名性引用。

**dsh-tui** 是 DeepSeek Harness 智能体的交互式全屏终端界面：渲染持久化的会话对话记录、驱动一个配置好的智能体，并提供键盘驱动的各类对话框——发送消息、助手流式输出、推理块、工具卡片、注入上下文卡片、模型选择与会话恢复。

![dsh-tui 启动横幅：DeepSeek Harness 鲸鱼与介绍、提示](assets/startup-banner.png)

## 功能

TUI 呈现完整会话：对话记录、工具卡片、推理块与模型切换。

- 基于持久化会话记录的全屏终端聊天
- **You**（蓝）/ **❯ Assistant**（青绿）/ 注入的 **Context** 卡片 / 工具卡片之间有明确区分，并带全宽分隔线
- 官方 DeepSeek 小鲸鱼启动横幅：由官方 24×24 图标光栅化，以品牌蓝 `#4D6BFE` 绘制，逐行揭示，鲸鱼右侧带 DeepSeek Harness 介绍与起始提示
- 默认 **VSCode Dark+ 风格 24-bit 配色**（蓝 `#569CD6`、青绿 `#4EC9B0`、冷灰 `#6E7681`、语义化的成功/警告/错误色），并保留自适应 ANSI 主题作为回退
- 助手流式输出带按步骤的耗时统计
- `Ctrl+O` 循环工具卡片可见性（折叠 → 展开 → 隐藏），`Ctrl+R` 切换推理块
- `/model` 选择器、`/resume` 选择器、`/skill:<名>` 调用、`@文件` 补全、`/status` 与 `/details` 诊断
- 通过官方 `dsh plugin` 机制以 profile bundle 方式安装（`dsh.profile.bundles` 层 + `dsh.bundle.patch`）

## 安装与使用

本包随附 bundle 覆盖文件 `cordis.patch.yml`，并在打包时构建 `lib/` 产物。

### 作为 dsh profile bundle（推荐）

```bash
# from this repository
pnpm pack --pack-destination /tmp
# create a profile, install the tarball as a plugin
dsh plugin --profile tui add /tmp/dsh-tui-0.1.7.tgz
# boot into the interactive TUI
dsh --profile tui
```

bundle patch 还会在 `@deepseek-ai/dsh-base` 之上配置一个 `main` 智能体（`sessionId: main`、`provider: deepseek-official`、`model: deepseek-v4-pro`，cwd 为启动目录）；若未来 base 中不再存在对应行 id，Loader 会按设计给出跳过警告。

### 作为依赖

```bash
npm install dsh-tui
# or from a tarball
npm install dsh-tui-0.1.7.tgz
```

随后在 dsh profile patch 中引用：

```yaml
- insert:
    - id: tui-prompt
      name: 'dsh-tui/prompt'
    - id: ui-tui
      name: 'dsh-tui'
```

### 环境要求

- Node.js ≥ 22，且 stdin/stdout 必须是交互式 TTY（插件会拒绝管道模式：*"both stdin and stdout must be TTYs"*）
- 由宿主 dsh 安装提供的 peer 依赖（agents、sessions、commands、user-questions、tools、llm、system-prompt、token-meter）

## 快捷键

多数快捷键在编辑器与对话框中通用；Esc 取消进行中的回合。

| 按键 | 功能 |
|------|------|
| Enter | 发送 |
| Shift/Alt+Enter | 换行 |
| Up/Down | 输入历史 |
| Esc | 取消进行中的回合 |
| Ctrl+O | 循环工具卡片：折叠 → 展开 → 隐藏 |
| Ctrl+R | 切换推理块 |
| Ctrl+L | 重绘 |
| Ctrl+C | 运行中取消；空闲时清空输入 / 退出 |
| Ctrl+D | 退出 |

## 命令

在提示符输入命令，即可用键盘驱动 TUI。

`/model [provider/]model` · `/resume` · `/skill:<名> [指令]` · `/details [collapsed|expanded|hidden] [reasoning [on|off]]` · `/status` · `/palette` · `/help` · `/exit` `/quit`

## 配置

`ui-tui` 行接受以下字段；字段缺省时使用默认值。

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

| 字段 | 默认值 | 含义 |
|---|---|---|
| `title` | `'DeepSeek Harness'` | UI 挂载期间的终端窗口标题 |
| `showReasoning` | `true` | 渲染模型推理块 |
| `maxToolOutputLines` | `6` | 折叠工具卡片保留的正文行数 |
| `maxDiffEditLength` | `1000` | 推导精确行 diff 时探索的行数上限 |
| `maxQuestionOptions` | `8` | 问答面板一次可见的选项数 |
| `maxModelOptions` | `8` | 模型选择器一次可见的模型数 |
| `maxResumeOptions` | `8` | 恢复选择器一次可见的会话数 |
| `resumeScanConcurrency` | `4` | 单次恢复扫描的并发冷投影读取数 |
| `questionDialogWidth` | `200` | 问答面板宽度（列），受终端宽度约束 |
| `questionDialogMaxHeight` | `20` | 问答面板最大高度（行） |
| `modelDialogWidth` | `76` | 模型选择器宽度（列） |
| `modelDialogMaxHeight` | `20` | 模型选择器最大高度（行） |
| `detailsDialogWidth` | `72` | 对话详情选择器宽度（列） |
| `fileSearchMaxResults` | `20` | 单次 `@` 查询返回的候选数 |
| `fileSearchMaxEntries` | `10000` | 单个 `@` 工作区索引保留的路径数 |
| `fileSearchExcludedDirectories` | `['.git', 'node_modules']` | `@` 遍历时跳过的目录名 |
| `showHardwareCursor` | `false` | 在编辑器 IME 标记处绘制硬件光标 |
| `welcome` | 未设置 | 横幅副标题；缺省则无副标题 |
| `sessionId` | `'main'` | 本终端驱动的 agent 会话身份 |
| `initialSkill` | 未设置 | 作为会话首轮用户消息自动调用的技能名 |
| `theme.color` | `true` | 颜色总开关；`false` 为纯文本 |
| `theme.vscode` | `true` | VSCode Dark+ 风格 24 位调色板 |
| `theme.truecolor` | 自动探测 | 24 位输出；未设置时按 `COLORTERM` 探测 |
| `theme.leftPrompt` | `'${cwd}${git/worktree}${model}${token_meter/cache_hit_rate}${context}'` | 编辑器上方左对齐模板 |
| `theme.rightPrompt` | `'${queued}'` | 编辑器上方右对齐模板 |
| `theme.inputPrompt` | `'${symbol} ${indicator}'` | 编辑器首行前缀模板 |
| `theme.inputPlaceholder` | `'press enter to steer and esc to cancel'` | agent 运行时空编辑器的占位符 |

## 从源码构建

需要 Node.js ≥ 22 与 pnpm 11。`lib/` 是构建产物，不纳入版本控制；`pnpm pack` 会通过 `prepack` 脚本重新构建它。

```bash
pnpm install          # installs deps and the peer packages for typecheck
pnpm run typecheck    # tsc -b --noEmit
pnpm run build        # tsc (lib/types) + tsdown (lib/*.js)
pnpm test             # vitest run
```

`pnpm-workspace.yaml` 的 overrides 将 `@deepseek-ai/dsh-*` peer 包固定到 `0.2.3-alpha.3`，即类型检查所对标的基线。这些包在 npm 上只以预发布版发布，不含预发布比较符的版本范围无法匹配，因此工作区精确锁定构建验证过的版本。

`.npmrc` 设置了 `shamefully-hoist=true`：tsdown 的 ESM 入口按 npm 式扁平路径解析依赖，pnpm 的隔离式链接不会在该位置暴露它们。

## 仓库结构

每个顶层条目只保有一种事实。

```
src/                     已迁移源码（当前 DeepSeek Harness API）
lib/                     构建产物（生成物，不纳入版本控制）
cordis.patch.yml         dsh bundle patch（profile 层）
legacy-launcher/         上游启动胶水（仅作参考，不参与构建）
tests/                   vitest 套件：单元、组件与快照（直接对 `src/` 运行）
.agents/skills/           项目级技能（供在本仓库内工作的 dsh 会话使用）
```

## 项目技能

`.agents/skills/` 下携带十一个项目级技能，由 deepseek-harness 仓库自身的技能集（master @ `cd5ef81481`，2026）针对本项目改造而来——仅限仓库本地，不打进 npm 包。

cwd 位于本仓库内的 dsh 会话会自动发现它们（项目 `agents/skills` 根），任务匹配描述时按需加载；其他项目中不可见。

| 技能 | 用途 |
|---|---|
| `dsh-doc` | README 双语对文档标准与逐行对齐 |
| `dsh-prose-standard` | 契约保全的注释、文档、提示词与可见文案 |
| `dsh-trim-cot-leakage` | 清除推理转写泄漏的文案 |
| `dsh-code-review` | 对照本仓库实际约定的 PR 审查 |
| `dsh-pre-push-checks` | 推送前最小本地校验（`pnpm typecheck`、`pnpm build`） |
| `dsh-merging-stacked-prs` | GitHub 官方 PR stack 落地流程 |
| `dsh-find-simplifications` | 证据导向的简化候选（issue/PR/TODO） |
| `dsh-archive-agent-notes` | 预备——仅当本仓库引入 Agent Note 约定后适用 |
| `dsh-translate-docs` | 扩展双语 README 工作流——仅手动调用（`/skill:dsh-translate-docs`） |
| `record-browser-gif` | UI 演示 GIF：终端会话（主场景）与浏览器/Web UI |
| `dsh-release` | 发布周期流程：基线升级、API 迁移、打包、安装、打 tag、发布 GitHub Release |

改造后的正文已清除所有 deepseek-harness 专属命令与相对链接；整套技能同置一处，技能间的交叉引用保持可解析。

## 相对官方移除时的迁移

上游 `packages/ui/tui` 早于 DeepSeek Harness 的多项 API 变更，本仓库对其进行了迁移，包括：

- `AgentLlmTarget`/`installAgentLlmTarget` → `ModelSelection`/`installModelSelection`（`dsh-agent`）
- `dsh-user-interaction` → `dsh-user-questions`（`UserQuestionService`）、`dsh-compact` → `dsh-compaction`、`SkillService` → `SkillRegistry`、`SessionReferenceService` → `SessionReferenceResolver`、`SessionQueryService` → `SessionQueryEngine`、`cordis` → `@deepseek-ai/cordis`
- 会话事件演进：`turn/end` 结束原因形态、`compact/*` → `compaction/*`、payload 风格的 agent 事件、经 `agent/pre-step` 自动解析 `@` 引用
- `@earendil-works/pi-tui` 上游补丁对应的 `frame`/`prompt` 编辑器选项与 `setPrompt`（已并入迁移后的 `HintEditor`）
- 官方 DeepSeek 小鲸鱼启动横幅（由官方 24×24 图标光栅化）、VSCode 风格主题、对话分隔线
- dsh API 基线随 0.1.2-rc.1 升级：user-questions 应答者挂到 `user-questions/request` waterfall、会话读取改用 `snapshotEvents()`/`deriveEventMessage`、标题冷读仍在查询引擎、todo 类型来自 `dsh-tool-todo`/`dsh-util-values`
- dsh 基线升至 0.2.3-alpha.3：流式分片改由进程内 `agent/assistant-stream` 事件投递（持久化的 `assistant/message` 内嵌带时间戳的流记录，计时据此用 `expandAssistantStream()` 回放）；`ModelSelectionRef` 改为 agent 自有的 `Model`（`agent.model.current()`/`select()`）；`SessionPersistence.locate()` 改为 `stat().location`；`AgentRegistry.roots()` 改为 `list()`；`ctx.root` 改为 `ctx[Context.root]`；移除 `dsh-invariants` 伴生插件（该服务已不再发布）；schemastery 迁移到 DSH 作用域的 `@deepseek-ai/schemastery`

## 许可证

BSD-3-Clause —— 见 [LICENSE](LICENSE)。原始源码派生自公开的 DeepSeek Harness 提交历史；本仓库为独立再打包，不具任何官方身份。

