# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-review-reply-check` est un plugin DeepSeek Harness destiné aux auteurs et comités éditoriaux pour auditer les tableaux de réponses point par point aux évaluateurs. Il lit un tableau JSON ou YAML, applique 7 règles versionnées (`RR-001` à `RR-007`) et localise commentaires manquants, points sans réponse, notes ou emplacements de modification absents, retards et identifiants dupliqués.

![Carte de résultat dsh-review-reply-check](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Avis de périmètre et limites** : Les règles s'appuient sur GB/T 7713.1 et les pratiques usuelles d'évaluation par les pairs ; sans texte normatif intégré, la gravité est plafonnée à `warn` / `info` (aucun `error`). Le plugin ne lit jamais le corps du manuscrit : `RR-003` contrôle uniquement la présence des notes et emplacements dans le tableau ; `RR-005` compare uniquement au champ `dueAt` saisi. Il n'évalue ni la qualité scientifique ni l'acceptation.

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. Activez-le dans votre profil (utilise le jeu de règles intégré) :

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. Compilez et exécutez l'exemple inclus :

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

L'exemple (`samples/quickstart/input/RR-001-unsafe.json`) renvoie `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` et `skipped: 2`.

![Sortie quickstart dsh-review-reply-check](docs/assets/quickstart.png)

Désinstallation : `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Capacités clés

- **Complétude des réponses** : Contrôle la citation du commentaire (`RR-001`), la réponse auteur (`RR-002`) et les notes + emplacement de révision (`RR-003`).
- **Statuts et délais** : Prend en charge les statuts personnalisés par revue (`RR-004`, vide par défaut dans `skipped`) et compare `respondedAt` à `dueAt` (`RR-005`).
- **En-tête et unicité des ID** : Vérifie `manuscriptNo`, `round` (`RR-006`) et l'unicité de `commentNo` (`RR-007`, préfixes `R1-1` / `R2-1` recommandés).
- **Signalement explicite des règles ignorées** : Colonnes manquantes ou règles non configurées sont listées dans `skipped` avec leur motif.
- **Règles externes** : Les 7 règles résident dans `rules/review-reply-check.yaml` et sont personnalisables par revue.

## Fonctionnement

![Diagramme de flux dsh-review-reply-check](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` analyse le tableau JSON/YAML en mémoire en lecture seule, applique `rules/review-reply-check.yaml` avec plafond de sévérité et renvoie un rapport Markdown ainsi que `reportJson` sans modifier la source.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule sans commande slash ni route web :

| Outil | Paramètres | Description |
|---|---|---|
| `review_reply_check` | `file` / `material` (un requis), `rulesFile` (optionnel), `only` (optionnel) | Audite le tableau de réponse et renvoie écarts, règles ignorées et JSON structuré |

## Configuration

Fonctionne immédiatement avec 6 clés optionnelles dans `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) :

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

Toutes les options et 7 règles sont détaillées dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucun transfert ni modification de fichier.
- **Aucune inspection du manuscrit** : Vérifie uniquement les champs du tableau de réponses.
- **Aucun délai de revue codé en dur** : `RR-005` compare uniquement à `dueAt` et passe en `skipped` s'il manque.
- **Aucun jugement éditorial** : Toutes les règles sont plafonnées à `warn` / `info`.

## Compatibilité

| Élément | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestionnaire de paquets | `pnpm@11.28.5` |
| Environnement | ESM pur multiplateforme, zéro dépendance native |

## Extensions et usage avancé

- **Règles par revue** : Copiez `rules/review-reply-check.yaml`, renseignez les statuts de `RR-004` et indiquez le chemin via `rulesFile`.
- **Contrôle ciblé** : Passez `only: ["RR-001", "RR-002", "RR-003"]` pour ne vérifier que la complétude essentielle.

## FAQ

**Mon tableau de réponses est-il envoyé ou modifié ?**
Non. Tout est analysé localement en mémoire en lecture seule.

**Pourquoi l'exemple signale-t-il 2 règles dans `skipped` ?**
`RR-004` n'a pas d'énumération de statuts par défaut et l'exemple omet `dueAt` (`RR-005`).

**Comment numéroter les remarques de plusieurs relecteurs ?**
Utilisez des préfixes par relecteur (`R1-1`, `R1-2`, `R2-1`) pour garantir l'unicité de `commentNo`.

## Écosystème et interopérabilité

`dsh-review-reply-check` s'appuie uniquement sur `tools` et enregistre un seul outil (`review_reply_check`). Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
pnpm run build
```

Distribué sous licence [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
