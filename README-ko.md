# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-review-reply-check`는 학술지 투고 수정 저자와 편집부를 위한 DeepSeek Harness 심사 의견 응답표 오프라인 점검 플러그인입니다. JSON/YAML 형식의 항목별 응답표를 읽어 7개 버전 관리 규칙(`RR-001`~`RR-007`)으로 심사 의견 누락, 저자 답변 누락, 수정 설명·수정 위치 누락, 마감일 초과, 중복 의견 번호를 행과 필드 단위로 찾아냅니다.

![dsh-review-reply-check 도구 결과 카드](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **점검 범위 및 경계 안내**: GB/T 7713.1 및 일반 동료심사 절차를 참조하지만 표준 원문이 포함되지 않으므로 모든 규칙의 `excerpt`에 누락 사실을 명시하며 심각도는 `warn` / `info`로 제한합니다(`error` 없음). 플러그인은 원고 본문을 읽지 않으므로 `RR-003`은 응답표 내 수정 설명과 위치 기재 여부만 확인합니다. `RR-005`는 학술지별 수정 기한을 하드코딩하지 않고 표의 `dueAt`과만 비교합니다. 답변의 충분성이나 게재 여부는 판단하지 않습니다.

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. 프로필 활성화(기본 규칙 세트 사용):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. 빌드 및 내장 샘플 실행:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

내장 샘플(`samples/quickstart/input/RR-001-unsafe.json`)은 `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 2`를 반환합니다.

![dsh-review-reply-check 빠른 시작 출력](docs/assets/quickstart.png)

제거: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## 핵심 기능

- **응답 완전성 점검**: 심사 의견 인용(`RR-001`), 저자 답변(`RR-002`), 수정 설명 및 수정 위치 기재(`RR-003`)를 확인합니다.
- **상태 열거형 및 기한 비교**: 학술지별 처리 상태 열거형(`RR-004`, 출하 시 비어 있어 `skipped`)과 `respondedAt` 대 `dueAt` 비교(`RR-005`)를 지원합니다.
- **헤더 및 ID 고유성**: 원고 번호 `manuscriptNo`·심사 차수 `round`(`RR-006`)와 `commentNo` 고유성(`RR-007`, 다중 심사자는 `R1-1` / `R2-1` 권장)을 검증합니다.
- **투명한 건너뜀 보고**: 열 누락이나 미구성 규칙은 조용히 통과시키지 않고 사유와 함께 `skipped`에 기록합니다.
- **규칙 외부화**: 7개 규칙은 `rules/review-reply-check.yaml`에 분리되어 학술지별로 교체 가능합니다.

## 작동 방식

![dsh-review-reply-check 워크플로 다이어그램](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check`는 JSON/YAML 응답표를 메모리에서 읽기 전용으로 파싱하고 심각도 상한 검증과 함께 `rules/review-reply-check.yaml`을 적용해 Markdown 보고서와 `reportJson`을 반환합니다.

## 명령, 도구 및 UI

읽기 전용 도구 1개만 등록하며 슬래시 명령·CLI·웹 라우트는 추가하지 않습니다.

| 도구 | 매개변수 | 설명 |
|---|---|---|
| `review_reply_check` | `file` / `material`(택1), `rulesFile`(선택), `only`(선택) | 심사 응답표를 점검해 차이 목록, 건너뜀 항목, 구조화 JSON 출력 |

## 구성

기본값으로 즉시 동작하며 `cordis.yml`에서 6개 구성 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`)를 재정의할 수 있습니다.

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

전체 옵션과 7개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []` — 네트워크 전송이나 원본 수정이 없습니다.
- **원고 본문 미열람**: 응답표 필드만 점검하며 실제 본문 수정 여부는 검증하지 못합니다.
- **수정 기한 미내장**: `RR-005`는 표의 `dueAt`만 비교하며 비어 있으면 `skipped`로 처리합니다.
- **학술·게재 판단 없음**: 모든 규칙은 `warn` / `info` 상한을 적용합니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 패키지 관리자 | `pnpm@11.28.5` |
| 런타임 | 크로스 플랫폼 순수 ESM, 네이티브 의존성 없음 |

## 확장 및 고급 활용

- **학술지 맞춤 규칙 세트**: `rules/review-reply-check.yaml`을 복사해 `RR-004` 허용 상태 목록을 채우고 `rulesFile`로 지정합니다.
- **핵심 항목 선택 점검**: `only: ["RR-001", "RR-002", "RR-003"]`으로 핵심 완전성 규칙만 실행할 수 있습니다.

## FAQ

**응답표가 업로드되거나 수정되나요?**
아니요. 로컬 메모리에서 읽기 전용으로 파싱하며 원본 파일을 변경하지 않습니다.

**내장 샘플에서 2건이 `skipped`로 나오는 이유는?**
`RR-004` 상태 열거형이 기본 비어 있고 샘플에 `dueAt`이 없어(`RR-005`) 미실행 항목이 명시적으로 `skipped`에 기록됩니다.

**여러 심사자의 의견 번호는 어떻게 매겨야 하나요?**
`R1-1`, `R1-2`, `R2-1`처럼 심사자 접두사를 붙여 표 전체에서 `commentNo`가 중복되지 않게 하세요.

## 생태계 및 상호운용성

`dsh-review-reply-check`는 `tools` 서비스만 주입해 `review_reply_check` 도구 1개만 등록합니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) 라이선스로 공개됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
