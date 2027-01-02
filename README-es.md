# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-review-reply-check` es un complemento de DeepSeek Harness para autores y editores que audita tablas de respuesta punto por punto a evaluadores externos. Lee una tabla JSON o YAML, aplica 7 reglas versionadas (`RR-001` a `RR-007`) y señala comentarios omitidos, ítems sin respuesta, ausencia de notas o ubicación de cambios, retrasos frente al plazo y duplicados de ID con fila y campo exactos.

![Tarjeta de resultados dsh-review-reply-check](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Aviso de alcance y límites**: Las reglas toman como referencia GB/T 7713.1 y flujos habituales de revisión por pares; sin texto normativo literal incluido, la severidad se limita a `warn` / `info` (sin `error`). El complemento nunca lee el cuerpo del manuscrito, por lo que `RR-003` solo verifica que consten notas y ubicación en la tabla; `RR-005` no fija plazos de revista y solo compara contra `dueAt`. No evalúa suficiencia científica ni aceptación.

## Inicio rápido

1. Instale el complemento:

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. Actívelo en su perfil (usa el conjunto de reglas integrado):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. Compile y ejecute el ejemplo incluido:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

El ejemplo (`samples/quickstart/input/RR-001-unsafe.json`) devuelve `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 2`.

![Salida de verificación rápida dsh-review-reply-check](docs/assets/quickstart.png)

Desinstalación: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Capacidades principales

- **Integridad de respuestas**: Comprueba cita del comentario (`RR-001`), respuesta del autor (`RR-002`) y notas más ubicación de la revisión (`RR-003`).
- **Estado y plazos**: Admite enumeraciones de estado por revista (`RR-004`, vacío por defecto en `skipped`) y compara `respondedAt` con `dueAt` (`RR-005`).
- **Encabezado e IDs únicos**: Verifica `manuscriptNo` y `round` (`RR-006`) y unicidad de `commentNo` (`RR-007`, recomendando prefijos `R1-1` / `R2-1`).
- **Omisiones transparentes**: Columnas faltantes o reglas no configuradas aparecen en `skipped` con su motivo.
- **Reglas separadas del código**: Las 7 reglas viven en `rules/review-reply-check.yaml` y pueden sustituirse por revista.

## Cómo funciona

![Diagrama de flujo dsh-review-reply-check](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` analiza la tabla JSON/YAML en memoria en solo lectura, aplica `rules/review-reply-check.yaml` con control de severidad máxima y devuelve un informe Markdown más `reportJson` sin modificar el archivo original.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura sin comandos slash ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `review_reply_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita la tabla de respuesta y devuelve hallazgos, omitidos y JSON estructurado |

## Configuración

Funciona sin configuración adicional y admite 6 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

Consulte [docs/configuration.md](docs/configuration.md) para ver todas las claves y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; sin red ni modificación de archivos.
- **Sin inspección del manuscrito**: Solo valida campos de la tabla de respuesta.
- **Sin plazos de revista incrustados**: `RR-005` solo compara contra `dueAt` y se omite si falta.
- **Sin juicio editorial**: Todas las reglas tienen límite `warn` / `info`.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestor de paquetes | `pnpm@11.28.5` |
| Entorno | ESM puro multiplataforma, cero dependencias nativas |

## Extensiones y uso avanzado

- **Reglas por revista**: Copie `rules/review-reply-check.yaml`, complete los estados permitidos en `RR-004` y páselo en `rulesFile`.
- **Comprobación selectiva**: Use `only: ["RR-001", "RR-002", "RR-003"]` para auditar solo campos esenciales.

## FAQ

**¿Se sube o modifica mi tabla de respuestas?**
No. Todo se analiza localmente en memoria en modo de solo lectura.

**¿Por qué el ejemplo informa 2 reglas en `skipped`?**
`RR-004` tiene lista de estados vacía hasta configurarla por revista y el ejemplo omite `dueAt` (`RR-005`).

**¿Cómo numerar comentarios de varios revisores?**
Use prefijos por revisor como `R1-1`, `R1-2` y `R2-1` para mantener único cada `commentNo`.

## Ecosistema e interoperabilidad

`dsh-review-reply-check` depende únicamente de `tools` y registra una sola herramienta (`review_reply_check`). Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
pnpm run build
```

Licenciado bajo [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
