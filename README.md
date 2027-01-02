# dsh-review-reply-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,336**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-review-reply-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-review-reply-check` 是面向期刊投稿返修作者与编辑部的 DeepSeek Harness 审稿意见回应表核对插件。它读取一份 JSON 或 YAML 格式的审稿意见逐条回应表，套用随包的 7 条版本化规则（`RR-001` 至 `RR-007`），将缺漏的意见摘录、未填写的作者回应、缺少修改说明或修改位置、超出台账返修期限或重复的意见序号定位到具体行号与字段，输出 Markdown 差异清单与结构化结果，供作者自查与编辑复核。

![dsh-review-reply-check 工具结果卡片](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **核对边界声明**：规则参考《中国高校科技期刊编排规范》（GB/T 7713.1）及各期刊同行评议管理规定；因未取得逐字条文，所有规则的 `excerpt` 均如实声明缺口，严重级封顶为 `warn` / `info`，不输出 `error`。本插件永远看不到稿件正文，`RR-003` 仅检查回应表中是否填写修改说明与修改位置，无法核实稿件正文是否真实完成该处修改；`RR-005` 不内置期刊返修天数，仅比对台账自填的返修截止日 `dueAt`。本插件不判定作者回应是否充分或稿件是否录用。

## 快速上手

1. 安装插件：

   ```sh
   dsh plugin --profile <name> add dsh-review-reply-check
   ```

2. 在 profile 中启用（使用默认随包规则库，无需额外配置）：

   ```yaml
   - insert:
       - id: dsh-review-reply-check
         name: dsh-review-reply-check
   ```

3. 验证安装并运行自带样例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-review-reply-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-review-reply-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   自带样例（`samples/quickstart/input/RR-001-unsafe.json`）会返回 `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 2`。

   **首跑对话示例**：*「用 `review_reply_check` 核验 `samples/quickstart/input/RR-001-unsafe.json`，检查审稿意见逐条回应是否漏填修改说明或修改位置。」*

![dsh-review-reply-check 快速样例运行结果](docs/assets/quickstart.png)

卸载命令：`dsh plugin --profile <name> remove dsh-review-reply-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **逐条回应完整性核对**：检查每条审稿意见是否完整抄录意见内容（`RR-001`）、是否均有作者回应（`RR-002`），以及有回应的行是否写明修改说明与修改位置（`RR-003`）。
- **返修状态与期限比对**：支持按期刊自定义处理状态枚举校验（`RR-004`，出厂留空默认记入 `skipped`），并将回应日期与台账自填返修截止日 `dueAt` 做先后比对（`RR-005`）。
- **表头元数据与序号唯一性检查**：核对表头是否声明稿件编号 `manuscriptNo` 与审稿轮次 `round`（`RR-006`），以及意见序号 `commentNo` 在表内是否唯一（`RR-007`，多审稿人建议采用 `R1-1` / `R2-1` 格式）。
- **透明未执行清单**：材料缺列、未配置期刊枚举或规则被停用时，统一记入 `skipped` 并写明原因，不静默通过。
- **规则与代码分离**：全部 7 条规则位于 `rules/review-reply-check.yaml`，支持按期刊要求替换外部规则文件。

## 工作原理

![dsh-review-reply-check 核对流程图](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` 接收 JSON 或 YAML 格式的回应表文件或文本内容，在内存中解析表头元数据与逐行意见记录，随后按 `rules/review-reply-check.yaml` 逐条执行检查。规则加载期会强制校验严重级上限（原则推论封顶 `warn`，本机构配置封顶 `info`）；检查结束后输出 Markdown 报告与结构化 `reportJson`，完整保留原始材料不被修改。

## 命令、工具与界面

本插件仅向 DeepSeek Harness 注册 1 个只读工具，不新增斜杠命令、CLI 子命令或 Web 路由：

| 工具名 | 参数 | 说明 |
|---|---|---|
| `review_reply_check` | `file` / `material`（二选一）、`rulesFile`（可选）、`only`（可选） | 读取审稿意见回应表并输出差异清单、未执行项与结构化 JSON |

## 配置

默认开箱即用，可在 `cordis.yml` 中按需覆盖 6 个配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`maxBytes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: 按目标期刊返修模板核对
```

完整的配置参数、输入字段说明与 7 条规则明细见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不修改输入文件。
- **无法核验稿件正文**：插件仅读取回应表本身，不能验证稿件正文是否按 `revisionLocation` 实际修改。
- **不内置期刊返修天数**：`RR-005` 仅对比台账自填的 `dueAt`，`dueAt` 为空时进入 `skipped`。
- **不作学术或录用判断**：所有规则封顶 `warn` / `info`，不判定回应是否充分、不替代编辑或审稿人复核。

## 兼容性

| 项目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 包管理器 | `pnpm@11.28.5` |
| 运行环境 | 全平台纯 ESM，无原生依赖 |

## 扩展与进阶

- **自定义期刊规则库**：复制 `rules/review-reply-check.yaml`，在 `RR-004` 中填入目标期刊的处理状态枚举值，并通过配置项或工具参数 `rulesFile` 指定路径。
- **分步定向自查**：通过 `only` 参数（如 `only: ["RR-001", "RR-002", "RR-003"]`）仅核对回应表核心完整性字段。

## FAQ

**回应表会被上传或修改吗？**
不会。插件在本地内存中只读解析输入文件，不发起网络请求，也不会改写原件。

**为什么自带样例里会有 2 条 `skipped`？**
因为 `RR-004` 的期刊处理状态枚举出厂留空，且样例未填 `dueAt` 返修截止日，这两条未执行的检查会显式写入 `skipped`，避免误以为已通过。

**多个审稿人的意见序号怎么写才不会触发 `RR-007`？**
建议采用带审稿人前缀的编号（如 `R1-1`、`R1-2`、`R2-1`），确保整张表内 `commentNo` 唯一。

## 生态与互操作

`dsh-review-reply-check` 仅依赖 `tools` 服务并注册单一工具 `review_reply_check`，不占用服务键、客户端 slot 或事件监听，可与其他 DSH 插件并行使用。完整的 PerryLink 插件家族清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本项目基于 [Apache License 2.0](LICENSE) 开源。

<!-- automd:footer -->
<!-- /automd:footer -->
