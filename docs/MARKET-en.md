# Review Reply Check (`dsh-review-reply-check`)

An offline, read-only DeepSeek Harness plugin for authors and journal editors to audit point-by-point peer-review response tables. Given a JSON/YAML response table, it applies 7 versioned rules (`RR-001`–`RR-007`) to pinpoint missing reviewer comments, unanswered items, missing revision notes/locations, overdue responses, and duplicate comment IDs.

![dsh-review-reply-check tool result card](assets/dsh-review-reply-check-tool-card-2026-12-13.png)

## What It Checks

- **Response Completeness (`RR-001`–`RR-003`)**: Verifies every row quotes the reviewer comment, provides an author reply, and records both revision notes and revision locations.
- **Status Enum & Turnaround Deadline (`RR-004`, `RR-005`)**: Supports journal-defined status enums (empty by default, cleanly reported under `skipped`) and compares `respondedAt` against the table's own `dueAt` field.
- **Header & Unique IDs (`RR-006`, `RR-007`)**: Checks `manuscriptNo`, `round`, and unique `commentNo` values across rows (`R1-1` / `R2-1` recommended for multiple reviewers).

## Try This First

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/RR-001-unsafe.json`; expected output: `1 issue(s) — error 0, warn 1, info 0` and `skipped: 2`.)*

![dsh-review-reply-check quickstart output](assets/quickstart.png)

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no uploads, no external models, and no file writes.
- **Standards & Severity Cap**: References GB/T 7713.1 without bundling verbatim clauses; all rules cap at `warn` / `info` (no `error`).
- **Manuscript & Editorial Boundary**: Never reads the manuscript body (`RR-003` checks table fields only), never hardcodes journal turnaround days (`RR-005`), and never judges rebuttal adequacy or acceptance.
