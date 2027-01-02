# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-review-reply-check` は、論文投稿の査読対応表（逐条回答表）を点検するための DeepSeek Harness 向けオフライン検証プラグインです。JSON / YAML 形式の回答表を読み込み、7 つのバージョン管理ルール（`RR-001`〜`RR-007`）により、査読コメントの転記漏れ、未回答項目、修正内容・修正箇所の欠落、返送期限超過、コメント番号重複を行・項目単位で特定します。

![dsh-review-reply-check ツール結果カード](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **検証範囲と境界の注記**：GB/T 7713.1 および査読実務を参照していますが、規格原文を同梱しないため各ルールの `excerpt` に欠落を明示し、重要度は `warn` / `info` 上限としています（`error` なし）。本プラグインは論文本文を読み取らないため、`RR-003` は回答表に修正説明・修正箇所が記載されているかのみを確認します。`RR-005` は雑誌固有の返送日数を内蔵せず、表の `dueAt` とのみ比較します。回答の妥当性や採否は判定しません。

## クイックスタート

1. プラグインをインストールします。

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. プロファイルで有効化します（初期同梱ルールで動作）。

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. ビルドして同梱サンプルを検証します。

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

同梱サンプル（`samples/quickstart/input/RR-001-unsafe.json`）は `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` および `skipped: 2` を出力します。

![dsh-review-reply-check クイックスタート結果](docs/assets/quickstart.png)

アンインストール：`dsh plugin --profile <name> remove dsh-review-reply-check`。

## 主な機能

- **回答網羅性チェック**：査読コメント転記（`RR-001`）、著者回答（`RR-002`）、修正説明および修正箇所（`RR-003`）の記載を検証します。
- **ステータス列挙と期限比較**：雑誌ごとの処理ステータス列挙（`RR-004`、初期状態は空で `skipped`）と、`respondedAt` 対 `dueAt` の比較（`RR-005`）に対応します。
- **ヘッダー情報と ID 一意性**：原稿番号 `manuscriptNo`・査読ラウンド `round`（`RR-006`）と、`commentNo` の一意性（`RR-007`、複数査読者は `R1-1` / `R2-1` 推奨）を確認します。
- **明示的なスキップ報告**：列不足や未設定ルールは黙って通過させず、理由付きで `skipped` に記録します。
- **ルール外部化**：7 ルールは `rules/review-reply-check.yaml` に分離されており雑誌別に差し替え可能です。

## 動作の仕組み

![dsh-review-reply-check ワークフロー図](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` が JSON / YAML 回答表をメモリ上で読み取り専用解析し、`rules/review-reply-check.yaml` を重要度上限付きで適用して Markdown レポートと構造化 `reportJson` を返します。

## コマンド・ツール・UI

読み取り専用ツールを 1 件のみ登録します（スラッシュコマンド・CLI・Web ルートなし）。

| ツール名 | パラメータ | 説明 |
|---|---|---|
| `review_reply_check` | `file` / `material`（いずれか必須）、`rulesFile`（任意）、`only`（任意） | 査読回答表を点検し、差異一覧・スキップ一覧・構造化 JSON を出力 |

## 設定

初期設定のまま動作し、`cordis.yml` で 6 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`maxBytes`、`timeoutMs`）を上書きできます。

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

全設定キーと 7 ルール詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []` — 外部送信や原本編集を行いません。
- **論文本文は非参照**：回答表の記載のみを検証し、本文側の実修正は確認できません。
- **返送日数の非内蔵**：`RR-005` は表内 `dueAt` とのみ比較し、未記入時は `skipped` になります。
- **学術・採否判断なし**：すべてのルールは `warn` / `info` 上限です。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| パッケージマネージャ | `pnpm@11.28.5` |
| 実行環境 | クロスプラットフォーム純粋 ESM、ネイティブ依存なし |

## 拡張と応用

- **雑誌別ルールセット**：`rules/review-reply-check.yaml` を複製し、`RR-004` にステータス列挙を設定して `rulesFile` で指定します。
- **対象ルール限定点検**：`only: ["RR-001", "RR-002", "RR-003"]` で中核項目のみを検証できます。

## FAQ

**回答表がアップロードまたは書き換えられることはありますか？**
ありません。ローカルメモリ内で読み取り専用解析します。

**同梱サンプルで 2 件が `skipped` になる理由は？**
`RR-004` のステータス列挙が初期状態で空であり、サンプルに `dueAt` が未記載（`RR-005`）なため、未実行分が明示的に `skipped` へ入ります。

**複数査読者のコメント番号はどう採番すべきですか？**
`R1-1`、`R1-2`、`R2-1` のように査読者プレフィックスを付けて `commentNo` を一意にしてください。

## エコシステムと相互運用

`dsh-review-reply-check` は `tools` サービスのみに依存し、`review_reply_check` ツール 1 件のみを登録します。全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) ライセンスで公開されています。

<!-- automd:footer -->
<!-- /automd:footer -->
