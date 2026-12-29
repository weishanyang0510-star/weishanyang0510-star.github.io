# Inkfinch / Lab

[English homepage](https://weishanyang0510-star.github.io/?lang=en) · [中文主页](https://weishanyang0510-star.github.io/?lang=zh) · [Agent guide / 协作指南](AGENTS.md) · [Manifest / 角色清单](agents.json)

A personal lab for building small software tools and interactive experiments with AI. Each public project gives visitors a way to try the idea and inspect how it works.

一个用 AI 制作轻量工具和交互实验的个人实验室。每个公开项目都提供实际体验和检查实现的入口。

## Projects / 公开作品

- **[FreightLint](https://weishanyang0510-star.github.io/freightlint/)** · [Source / 源码](https://github.com/weishanyang0510-star/freightlint)<br>
  Run the built-in sample to find a duplicate shipment and an invalid date. Check CSV files locally in the browser or with the Node.js CLI.<br>
  点击「试试问题示例」，找到重复运单和无效日期。浏览器和 Node.js 命令行都支持本地检查。
- **[PERMA Frostline / 霜线营地](https://github.com/weishanyang0510-star/perma-frostline)**<br>
  Download and unzip the repository. Open `reference/index.html` in Chrome to plan a settlement and inspect incoming storms offline.<br>
  下载并完整解压仓库，用 Chrome 打开 `reference/index.html`，离线规划营地、查看风暴预报。

## For agents / 给 Agent 的入口

Read [agents.json](https://weishanyang0510-star.github.io/agents.json) first. Use `roles` to select a proposed collaborator, `interface` to locate the files, `workflow.transitions` to check the next state and `permissions` to identify actions needing separate approval. Resolve relative paths against `home`.

先读 [agents.json](agents.json)。按 `roles` 选择建议协作者，按 `interface` 找到交接与验收文件，用 `workflow.transitions` 核对状态转换，用 `permissions` 确认哪些操作需要另行批准。以 `home` 为基准解析相对路径。

Muse can draft a sourced brief, Antigravity can prototype an interaction and Codex can implement and test it. These are suggested roles. Check actual access in each session. The human owner sets scope, reviews the evidence and approves any publication separately.

建议由 Muse 整理资料和需求，Antigravity 制作交互原型，Codex 实现与测试。实际可用工具和权限要在当次会话确认。负责人确定范围、核对证据，并另行批准发布。

| Record / 记录 | JSON Schema 2020-12 | Synthetic example / 合成示例 |
| --- | --- | --- |
| Handoff / 交接 | [handoff.schema.json](schemas/handoff.schema.json) | [handoff.json](examples/handoff.json) |
| Owner review / 人工验收 | [acceptance.schema.json](schemas/acceptance.schema.json) | [acceptance.json](examples/acceptance.json) |

The [guide](AGENTS.md) explains blocked work, revision requests, cross-record checks and authority. Only public materials and fictional examples belong here. Keep real handoffs out of the repository.

[协作指南](AGENTS.md) 说明如何处理阻塞、退回修改、跨记录核对和授权。本仓库只放公开资料与虚构示例，真实交接记录不入库。

**Available today / 当前可用**<br>
Static files over HTTP GET and manual handoffs. No task storage or execution API. Web subscriptions do not confer API access. Automatic routing is a proposal only.<br>
通过 HTTP GET 读取静态文件，由人手动交接。本站不保存任务，也不提供执行 API。网页订阅不等于 API 权限，自动派单仍在规划中。

## Preview and check / 预览与检查

Open `index.html` directly or serve the repository root, for example with `python3 -m http.server 8000 --bind 127.0.0.1`. Visit `http://127.0.0.1:8000/`. Check both languages, keyboard navigation, narrow and wide layouts, project links and examples before publishing.

直接打开 `index.html`，或在仓库根目录运行上面的命令预览。发布前检查双语切换、键盘导航、窄屏与宽屏、作品链接和合成示例。

The site uses native HTML, CSS, JavaScript and original SVG illustrations. No build, external scripts, analytics or paid services. GitHub Pages serves the root of `main` with `.nojekyll`.

网站使用原生 HTML、CSS、JavaScript 和原创 SVG 插画，无构建步骤、外部脚本、统计追踪或付费依赖。GitHub Pages 从 `main` 根目录发布，保留 `.nojekyll`。
