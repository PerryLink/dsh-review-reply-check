# dsh-review-reply-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,336** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-review-reply-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Resumen

`dsh-review-reply-check` es un plugin de DeepSeek Harness para que autores y editores de revistas auditen tablas de respuesta punto por punto a revisores. Lee una tabla de respuesta en JSON o YAML, aplica 7 reglas versionadas (`RR-001` a `RR-007`) y señala comentarios faltantes, elementos sin respuesta, notas o ubicaciones de revisión ausentes, respuestas vencidas e IDs duplicados con coordenadas exactas de fila y campo.

![dsh-review-reply-check tool result card](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Aviso de alcance y límites**: Las reglas toman como referencia GB/T 7713.1 y flujos generales de revisión por pares; dado que el texto literal de la norma no se incluye, cada regla declara honestamente su brecha de cita y limita la severidad a `warn` o `info` (sin reglas `error`). El plugin nunca lee el cuerpo del manuscrito, por lo que `RR-003` solo verifica que las notas y ubicaciones de revisión estén completas en la tabla, no que el manuscrito haya sido editado. `RR-005` no codifica plazos de revistas y solo compara contra el campo `dueAt` de la propia tabla. Nunca evalúa la calidad de la réplica ni la probabilidad de aceptación.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-review-reply-check
   ```

2. Habilítalo en tu perfil (usa el conjunto de reglas integrado por defecto):

   ```yaml
   - insert:
       - id: dsh-review-reply-check
         name: dsh-review-reply-check
   ```

3. Verifica la instalación y ejecuta el ejemplo incluido:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-review-reply-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   Al ejecutar el ejemplo (`samples/quickstart/input/RR-001-unsafe.json`) se obtiene `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 2`.

![dsh-review-reply-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Capacidades principales

- **Comprobaciones de integridad de respuestas**: Verifica que cada fila cite el comentario del revisor (`RR-001`), incluya la respuesta del autor (`RR-002`) y contenga tanto notas como ubicaciones de revisión (`RR-003`).
- **Comprobaciones de estado y plazo**: Admite enumeraciones de estado configuradas por la revista (`RR-004`, vacía por defecto y reportada en `skipped`) y compara `respondedAt` con el plazo `dueAt` de la tabla (`RR-005`).
- **Integridad de encabezado e IDs**: Verifica metadatos del encabezado (`manuscriptNo` y `round`, `RR-006`) y garantiza identificadores `commentNo` únicos entre filas (`RR-007`, recomendando prefijos como `R1-1` / `R2-1` para múltiples revisores).
- **Reporte explícito de omisiones**: Columnas ausentes, enumeraciones sin configurar o reglas deshabilitadas aparecen en `skipped` con motivos explícitos en lugar de aprobarse silenciosamente.
- **Conjunto de reglas basado en datos**: Las 7 reglas viven en `rules/review-reply-check.yaml` y pueden intercambiarse por revista sin modificar código.

## Cómo funciona

![dsh-review-reply-check flow diagram](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` analiza la tabla de respuesta JSON o YAML en memoria, carga `rules/review-reply-check.yaml` validando los topes de severidad (`warn` máximo para principios, `info` máximo para configuraciones institucionales) y devuelve un informe en Markdown junto con `reportJson` estructurado sin modificar el archivo de entrada.

## Comandos, herramientas e interfaz

Este plugin registra 1 herramienta de solo lectura y no añade comandos slash, subcomandos CLI ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `review_reply_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita una tabla de respuesta a revisores y devuelve hallazgos, reglas omitidas y JSON estructurado |

## Configuración

Funciona listo para usar con 6 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves de configuración, campos de entrada y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y de solo lectura**: Declara `network: false`, `writes: []`, `external: []`; nunca realiza solicitudes de red, invoca modelos externos ni altera archivos fuente.
- **Sin inspección del manuscrito**: Verifica únicamente los campos de la tabla de respuesta y no puede confirmar cambios reales en el texto del manuscrito.
- **Sin plazos integrados**: `RR-005` solo compara contra el campo `dueAt` incluido en la tabla y se omite si falta.
- **Sin juicio editorial**: Todas las reglas tienen tope `warn` / `info` y dejan la evaluación sustantiva a autores y editores.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gestor de paquetes | `pnpm@11.7.0` |
| Entorno de ejecución | ESM puro multiplataforma, sin enlaces nativos |

## Extensiones y uso avanzado

- **Conjunto de reglas personalizado por revista**: Copia `rules/review-reply-check.yaml`, rellena los valores de estado permitidos en `RR-004` para tu revista y pasa la ruta vía `rulesFile`.
- **Comprobaciones dirigidas**: Pasa `only: ["RR-001", "RR-002", "RR-003"]` para ejecutar únicamente las reglas centrales de integridad.

## Preguntas frecuentes

**¿Se sube o se modifica mi tabla de respuesta?**
No. El plugin analiza la entrada localmente en memoria, no realiza llamadas de red y nunca edita tu archivo fuente.

**¿Por qué el ejemplo de inicio rápido muestra 2 reglas en `skipped`?**
`RR-004` incluye una lista de estados vacía hasta que se configure por revista, y el ejemplo omite `dueAt` para `RR-005`. Ambas aparecen explícitamente en `skipped` para dejar claro que no pasaron silenciosamente.

**¿Cómo debo numerar los comentarios de varios revisores?**
Usa IDs con prefijo por revisor como `R1-1`, `R1-2` y `R2-1` para que cada `commentNo` sea único bajo `RR-007`.

## Ecosistema e interoperabilidad

`dsh-review-reply-check` inyecta únicamente `tools`, registra una sola herramienta (`review_reply_check`) y no añade claves de servicio, ranuras UI ni listeners de eventos. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de la familia de plugins PerryLink.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Con licencia [Apache License 2.0](LICENSE).

<!-- automd:footer -->
