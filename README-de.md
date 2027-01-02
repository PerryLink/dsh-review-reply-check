# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-review-reply-check` ist ein DeepSeek-Harness-Plugin für Autoren und Redaktionen zur Offline-Prüfung punktweiser Peer-Review-Antworttabellen. Es liest eine JSON- oder YAML-Antworttabelle, wendet 7 versionierte Regeln (`RR-001` bis `RR-007`) an und benennt fehlende Gutachterkommentare, offene Punkte, fehlende Änderungsnotizen/-orte, Fristüberschreitungen und doppelte Kommentar-IDs zeilen- und feldgenau.

![dsh-review-reply-check Ergebniskarte](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Prüfumfang und Abgrenzung**: Die Regeln orientieren sich an GB/T 7713.1 und gängigen Peer-Review-Abläufen; ohne eingebetteten Normtext sind alle Regeln auf `warn` / `info` begrenzt (kein `error`). Das Plugin liest niemals den Manuskripttext: `RR-003` prüft nur, ob Änderungsnotiz und -ort in der Tabelle eingetragen sind; `RR-005` vergleicht ausschließlich mit dem Tabellenfeld `dueAt`. Es trifft keine Aussage zur fachlichen Qualität oder Annahme.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. Im Profil aktivieren (nutzt den eingebauten Regelsatz):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. Bauen und das mitgelieferte Beispiel ausführen:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

Das Beispiel (`samples/quickstart/input/RR-001-unsafe.json`) liefert `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` und `skipped: 2`.

![Quickstart-Ausgabe dsh-review-reply-check](docs/assets/quickstart.png)

Deinstallation: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Kernfunktionen

- **Antwortvollständigkeit**: Prüft Gutachterzitat (`RR-001`), Autorenantwort (`RR-002`) sowie Änderungsnotiz und -ort (`RR-003`).
- **Status & Fristvergleich**: Unterstützt zeitschriftenspezifische Statuslisten (`RR-004`, standardmäßig leer in `skipped`) und vergleicht `respondedAt` mit `dueAt` (`RR-005`).
- **Kopfdaten & eindeutige IDs**: Prüft `manuscriptNo` und `round` (`RR-006`) sowie eindeutige `commentNo` (`RR-007`, Präfixe wie `R1-1` / `R2-1` empfohlen).
- **Transparentes Überspringen**: Fehlende Spalten oder unkonfigurierte Regeln werden mit Begründung unter `skipped` aufgeführt.
- **Datengetriebener Regelsatz**: Alle 7 Regeln liegen in `rules/review-reply-check.yaml` und sind je Zeitschrift austauschbar.

## Funktionsweise

![Ablaufdiagramm dsh-review-reply-check](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` parst die JSON/YAML-Tabelle schreibgeschützt im Speicher, wendet `rules/review-reply-check.yaml` mit Schweregrad-Obergrenze an und liefert Markdown-Bericht plus `reportJson` ohne Dateiänderung.

## Befehle, Tools und Oberfläche

Registriert 1 schreibgeschütztes Tool ohne Slash-Befehle oder Web-Routen:

| Tool | Parameter | Beschreibung |
|---|---|---|
| `review_reply_check` | `file` / `material` (eines erforderlich), `rulesFile` (optional), `only` (optional) | Prüft die Antworttabelle und liefert Befunde, übersprungene Regeln und JSON |

## Konfiguration

Sofort einsatzbereit; 6 optionale Schlüssel in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

Alle Optionen und 7 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & nur lesend**: `network: false`, `writes: []`, `external: []`; keine Netzwerkaufrufe, keine Dateiänderungen.
- **Keine Manuskriptprüfung**: Prüft ausschließlich die Antworttabelle.
- **Keine fest kodierten Fristen**: `RR-005` vergleicht nur mit `dueAt` und überspringt bei Fehlen.
- **Kein redaktionelles Urteil**: Alle Regeln sind auf `warn` / `info` begrenzt.

## Kompatibilität

| Punkt | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Paketmanager | `pnpm@11.28.5` |
| Laufzeit | Plattformübergreifendes reines ESM, keine nativen Abhängigkeiten |

## Erweiterungen und fortgeschrittene Nutzung

- **Zeitschriftenspezifische Regeln**: `rules/review-reply-check.yaml` kopieren, erlaubte Status in `RR-004` ergänzen und per `rulesFile` einbinden.
- **Gezielte Prüfung**: Mit `only: ["RR-001", "RR-002", "RR-003"]` nur Kernregeln ausführen.

## FAQ

**Wird meine Antworttabelle hochgeladen oder verändert?**
Nein. Die Prüfung erfolgt rein lokal und schreibgeschützt im Arbeitsspeicher.

**Warum meldet das Beispiel 2 Regeln als `skipped`?**
`RR-004` hat standardmäßig keine Statusliste und im Beispiel fehlt `dueAt` (`RR-005`).

**Wie nummeriere ich Kommentare mehrerer Gutachter?**
Verwenden Sie Gutachter-Präfixe wie `R1-1`, `R1-2`, `R2-1`, damit `commentNo` eindeutig bleibt.

## Ökosystem und Interoperabilität

`dsh-review-reply-check` benötigt nur `tools` und registriert ein einziges Tool (`review_reply_check`). Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run check
pnpm run build
```

Lizenziert unter [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
