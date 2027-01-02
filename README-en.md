# dsh-review-reply-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,336** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-review-reply-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-review-reply-check` is a DeepSeek Harness plugin for authors and journal editors to audit point-by-point peer-review response tables. It reads a JSON or YAML response table, applies 7 versioned rules (`RR-001` through `RR-007`), and pinpoints missing reviewer comments, unanswered items, missing revision notes or locations, overdue responses, and duplicate comment IDs down to exact row and field locators.

![dsh-review-reply-check tool result card](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Scope & Boundary Notice**: Rules reference GB/T 7713.1 and general peer-review workflows; because verbatim standard text is not bundled, every rule declares its citation gap honestly and caps severity at `warn` or `info` (no `error` rules). The plugin never reads the manuscript body, so `RR-003` only verifies that revision notes and locations are populated in the table—not whether the manuscript was actually edited there. `RR-005` does not hardcode journal turnaround windows and only compares against the table's own `dueAt` field. It never judges rebuttal adequacy or acceptance likelihood.

## Quick Start

1. Install the plugin:

   ```sh
   dsh plugin --profile <name> add dsh-review-reply-check
   ```

2. Enable it in your profile (defaults to the bundled ruleset):

   ```yaml
   - insert:
       - id: dsh-review-reply-check
         name: dsh-review-reply-check
   ```

3. Verify installation and run the bundled sample:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-review-reply-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-review-reply-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   Running the sample (`samples/quickstart/input/RR-001-unsafe.json`) outputs `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 2`.

   **First-run chat prompt:** *"Run `review_reply_check` on `samples/quickstart/input/RR-001-unsafe.json` to flag any peer-review items missing revision notes or locations."*

![dsh-review-reply-check quickstart output](docs/assets/quickstart.png)

To uninstall: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Core Capabilities

- **Response completeness checks**: Verifies that every row quotes the reviewer comment (`RR-001`), provides an author reply (`RR-002`), and includes both revision notes and revision locations (`RR-003`).
- **Status & deadline checks**: Supports journal-configured status enums (`RR-004`, empty by default and reported in `skipped`) and compares `respondedAt` against the table's `dueAt` deadline (`RR-005`).
- **Header & ID integrity**: Checks header metadata (`manuscriptNo` and `round`, `RR-006`) and ensures unique `commentNo` identifiers across rows (`RR-007`, recommending prefixes like `R1-1` / `R2-1` for multiple reviewers).
- **Explicit skip reporting**: Missing columns, unconfigured enums, or disabled rules are listed in `skipped` with explicit reasons instead of passing silently.
- **Data-driven ruleset**: All 7 rules live in `rules/review-reply-check.yaml` and can be swapped per journal without modifying code.

## How It Works

![dsh-review-reply-check flow diagram](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` parses the JSON or YAML response table in memory, loads `rules/review-reply-check.yaml` with severity-cap validation (`warn` max for principles, `info` max for institutional configs), and returns a Markdown report plus structured `reportJson` without modifying the input file.

## Commands, Tools & UI

This plugin registers 1 read-only tool and adds no slash commands, CLI subcommands, or web routes:

| Tool | Parameters | Description |
|---|---|---|
| `review_reply_check` | `file` / `material` (one required), `rulesFile` (optional), `only` (optional) | Audits a peer-review response table and returns findings, skipped rules, and structured JSON |

## Configuration

Works out of the box with 6 optional keys in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

See [docs/configuration.md](docs/configuration.md) for full configuration keys, input fields, and all 7 rules.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []`; never makes network requests, invokes external models, or alters source files.
- **No manuscript inspection**: Checks only the response table fields and cannot verify actual edits in the manuscript text.
- **No built-in deadline windows**: `RR-005` only compares against `dueAt` supplied in the table and skips when absent.
- **No editorial judgment**: All rules cap at `warn` / `info` and leave substantive review to authors and editors.

## Compatibility

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Package manager | `pnpm@11.28.5` |
| Runtime | Cross-platform pure ESM, zero native bindings |

## Extensions & Advanced Usage

- **Custom journal ruleset**: Copy `rules/review-reply-check.yaml`, populate `RR-004` allowed status values for your journal, and pass the path via `rulesFile`.
- **Targeted checks**: Pass `only: ["RR-001", "RR-002", "RR-003"]` to run only core completeness rules.

## FAQ

**Is my response table uploaded or modified?**
No. The plugin parses the input locally in memory, makes no network calls, and never edits your source file.

**Why does the quickstart sample report 2 `skipped` rules?**
`RR-004` ships with an empty status list until configured per journal, and the sample omits `dueAt` for `RR-005`. Both are explicitly listed under `skipped` so you know they did not silently pass.

**How should I number comments from multiple reviewers?**
Use reviewer-prefixed IDs such as `R1-1`, `R1-2`, and `R2-1` so every `commentNo` stays unique under `RR-007`.

## Ecosystem & Interoperability

`dsh-review-reply-check` injects only `tools`, registers a single tool (`review_reply_check`), and adds no service keys, UI slots, or event listeners. See [docs/family.md](docs/family.md) for the full PerryLink plugin family catalog.

## Development & License

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licensed under [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
