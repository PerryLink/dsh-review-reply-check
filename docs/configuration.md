# dsh-review-reply-check 配置与规则参考

本文档汇总 `dsh-review-reply-check` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/review-reply-check.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-review-reply-check` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/review-reply-check.yaml` | 规则库文件路径（相对插件包根目录或绝对路径） |
| `disabledRules` | `string[]` | `[]` | 停用的规则编号列表；被停用规则将记录于 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；留空时运行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的机构内部备注 |
| `maxBytes` | `number` | `20971520` | 材料文件与规则文件的最大字节数（默认 20 MiB） |
| `timeoutMs` | `number` | `120000` | 单次核对协作式超时预算（毫秒） |

## 工具输入参数（`review_reply_check`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地审稿意见逐条回应表绝对路径（JSON / YAML） |
| `material` | `string` | 与 `file` 二选一 | 内联审稿回应表文本（JSON / YAML） |
| `rulesFile` | `string` | 否 | 单次调用覆盖规则库路径 |
| `only` | `string[]` | 否 | 单次调用仅执行指定规则编号 |

## 内置规则清单

> 参考《中国高校科技期刊编排规范》（GB/T 7713.1）及各期刊同行评议与返修规定。因本次核验未取得逐字条文，所有规则 `excerpt` 均如实声明缺口，严重级封顶为 `warn` 或 `info`。本插件无法查看稿件正文，仅核对回应表自身字段与日期自洽。

| 规则编号 | 默认级别 | 依据类型 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `RR-001` | `warn` | principle | 每条意见的意见内容（`comment`）已抄录，不留空 | 无额外参数 |
| `RR-002` | `warn` | principle | 凡填写了意见内容的行均须有作者回应 | `conditionField` / `requiredFields`；无匹配行时 `skipped` |
| `RR-003` | `warn` | principle | 凡填写了作者回应的行须写明修改说明（`revision`）与修改位置（`revisionLocation`） | 仅核对字段是否填写，不核对稿件正文改动 |
| `RR-004` | `info` | local | 处理状态（`status`）取自期刊配置的状态口径列表 | `values: []`（出厂留空，默认 `skipped`） |
| `RR-005` | `info` | local | 回应日期（`respondedAt`）落在台账自填返修期限（`dueAt`）内 | 不内置天数；`dueAt` 为空时 `skipped` |
| `RR-006` | `warn` | principle | 表头声明稿件编号（`manuscriptNo`）与审稿轮次（`round`） | 无额外参数 |
| `RR-007` | `warn` | principle | 意见序号（`commentNo`）在表内唯一 | 建议多审稿人合并时采用 `R1-1`、`R2-1` 前缀编号 |

## 自定义规则示例

```yaml
# custom-review-reply-rules.yaml
rules:
  - id: RR-004
    severity: info
    params:
      values:
        - 已修改
        - 部分修改
        - 不修改并说明理由
        - 已删除
```
