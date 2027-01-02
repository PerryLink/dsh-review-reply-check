# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-review-reply-check` 是面向期刊投稿返修作者與編輯部的 DeepSeek Harness 審稿意見回應表核對外掛。它讀取一份 JSON 或 YAML 格式的審稿意見逐條回應表，套用隨包的 7 條版本化規則（`RR-001` 至 `RR-007`），將缺漏的意見摘錄、未填寫的作者回應、缺少修改說明或修改位置、超出台帳返修期限或重複的意見序號定位到具體列號與欄位，輸出 Markdown 差異清單與結構化結果。

![dsh-review-reply-check 工具結果卡片](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **核對邊界聲明**：規則參考《中國高校科技期刊編排規範》（GB/T 7713.1）及各期刊同儕審查管理規定；因未取得逐字條文，所有規則的 `excerpt` 均如實聲明缺口，嚴重級封頂為 `warn` / `info`，不輸出 `error`。本外掛永遠看不到稿件正文，`RR-003` 僅檢查回應表中是否填寫修改說明與修改位置，無法核實稿件正文是否真實完成該處修改；`RR-005` 不內建期刊返修天數，僅比對台帳自填的返修截止日 `dueAt`。本外掛不判定作者回應是否充分或稿件是否錄用。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. 在 profile 中啟用（使用預設隨包規則庫，無需額外設定）：

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. 驗證安裝並執行內建範例：

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

內建範例（`samples/quickstart/input/RR-001-unsafe.json`）預期回傳 `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 2`。

![dsh-review-reply-check 快速範例執行結果](docs/assets/quickstart.png)

解除安裝命令：`dsh plugin --profile <name> remove dsh-review-reply-check`。

## 核心能力

- **逐條回應完整性核對**：檢查每條審稿意見是否完整抄錄意見內容（`RR-001`）、是否均有作者回應（`RR-002`），以及有回應的列是否寫明修改說明與修改位置（`RR-003`）。
- **返修狀態與期限比對**：支援依期刊自訂處理狀態枚舉校驗（`RR-004`，出廠留空預設記入 `skipped`），並將回應日期與台帳自填返修截止日 `dueAt` 做先後比對（`RR-005`）。
- **表頭中繼資料與序號唯一性檢查**：核對表頭是否聲明稿件編號 `manuscriptNo` 與審稿輪次 `round`（`RR-006`），以及意見序號 `commentNo` 在表內是否唯一（`RR-007`，多審稿人建議採用 `R1-1` / `R2-1` 格式）。
- **透明未執行清單**：材料缺欄、未設定期刊枚舉或規則被停用時，統一記入 `skipped` 並寫明原因，不靜默通過。
- **規則與程式碼分離**：全部 7 條規則位於 `rules/review-reply-check.yaml`，支援依期刊要求替換外部規則檔。

## 工作原理

![dsh-review-reply-check 核對流程圖](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` 接收 JSON 或 YAML 格式的回應表檔案或文字內容，在記憶體中解析表頭中繼資料與逐列意見紀錄，隨後按 `rules/review-reply-check.yaml` 逐條執行檢查，輸出 Markdown 報告與結構化 `reportJson`，完整保留原始材料不被修改。

## 命令、工具與介面

本外掛僅向 DeepSeek Harness 註冊 1 個唯讀工具，不新增斜線命令、CLI 子命令或 Web 路由：

| 工具名 | 參數 | 說明 |
|---|---|---|
| `review_reply_check` | `file` / `material`（二選一）、`rulesFile`（可選）、`only`（可選） | 讀取審稿意見回應表並輸出差異清單、未執行項與結構化 JSON |

## 設定

預設開箱即用，可在 `cordis.yml` 中按需覆寫 6 個設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`maxBytes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: 按目標期刊返修範本核對
```

完整的設定參數、輸入欄位說明與 7 條規則明細見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線唯讀**：`network: false`、`writes: []`、`external: []`，不聯網、不呼叫外部模型、不修改輸入檔案。
- **無法核驗稿件正文**：外掛僅讀取回應表本身，不能驗證稿件正文是否按 `revisionLocation` 實際修改。
- **不內建期刊返修天數**：`RR-005` 僅對比台帳自填的 `dueAt`，`dueAt` 為空時進入 `skipped`。
- **不作學術或錄用判斷**：所有規則封頂 `warn` / `info`，不判定回應是否充分、不替代編輯或審稿人覆核。

## 相容性

| 項目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 套件管理器 | `pnpm@11.28.5` |
| 執行環境 | 全平台純 ESM，無原生依賴 |

## 擴充與進階

- **自訂期刊規則庫**：複製 `rules/review-reply-check.yaml`，在 `RR-004` 中填入目標期刊的處理狀態枚舉值，並透過設定項或工具參數 `rulesFile` 指定路徑。
- **分步定向自查**：透過 `only` 參數（如 `only: ["RR-001", "RR-002", "RR-003"]`）僅核對回應表核心完整性欄位。

## FAQ

**回應表會被上傳或修改嗎？**
不會。外掛在本機記憶體中唯讀解析輸入檔案，不發起網路請求，也不會改寫原件。

**為什麼內建範例裡會有 2 條 `skipped`？**
因為 `RR-004` 的期刊處理狀態枚舉出廠留空，且範例未填 `dueAt` 返修截止日，這兩條未執行的檢查會顯式寫入 `skipped`。

**多個審稿人的意見序號怎麼寫才不會觸發 `RR-007`？**
建議採用帶審稿人前綴的編號（如 `R1-1`、`R1-2`、`R2-1`），確保整張表內 `commentNo` 唯一。

## 生態與互操作

`dsh-review-reply-check` 僅依賴 `tools` 服務並註冊單一工具 `review_reply_check`，可與其他 DSH 外掛並行使用。完整的 PerryLink 外掛家族清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check
pnpm run build
```

本專案基於 [Apache License 2.0](LICENSE) 開源。

<!-- automd:footer -->
<!-- /automd:footer -->
