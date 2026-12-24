# dsh-review-reply-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,336** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-review-reply-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-review-reply-check` é um plugin do DeepSeek Harness para autores e editores de periódicos auditarem tabelas de resposta ponto a ponto à revisão por pares. Ele lê uma tabela de resposta em JSON ou YAML, aplica 7 regras versionadas (`RR-001` a `RR-007`) e aponta comentários ausentes, itens sem resposta, notas ou locais de revisão faltantes, respostas atrasadas e IDs duplicados com coordenadas exatas de linha e campo.

![dsh-review-reply-check tool result card](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Aviso de escopo e limites**: As regras referenciam GB/T 7713.1 e fluxos gerais de revisão por pares; como o texto literal da norma não está empacotado, cada regra declara honestamente sua lacuna de citação e limita a severidade a `warn` ou `info` (sem regras `error`). O plugin nunca lê o corpo do manuscrito, portanto `RR-003` apenas verifica se notas e locais de revisão estão preenchidos na tabela — não se o manuscrito foi de fato editado. `RR-005` não fixa prazos de periódicos e apenas compara com o campo `dueAt` da própria tabela. Ele nunca julga a adequação da réplica nem a chance de aceitação.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-review-reply-check
   ```

2. Ative-o no seu perfil (usa o conjunto de regras embutido por padrão):

   ```yaml
   - insert:
       - id: dsh-review-reply-check
         name: dsh-review-reply-check
   ```

3. Verifique a instalação e execute o exemplo incluído:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-review-reply-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   Executar o exemplo (`samples/quickstart/input/RR-001-unsafe.json`) gera `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 2`.

![dsh-review-reply-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Recursos principais

- **Verificações de completude da resposta**: Verifica se cada linha cita o comentário do revisor (`RR-001`), traz resposta do autor (`RR-002`) e inclui notas e locais de revisão (`RR-003`).
- **Verificações de status e prazo**: Suporta listas de status configuradas pelo periódico (`RR-004`, vazia por padrão e listada em `skipped`) e compara `respondedAt` com o campo `dueAt` da tabela (`RR-005`).
- **Integridade de cabeçalho e IDs**: Verifica metadados de cabeçalho (`manuscriptNo` e `round`, `RR-006`) e garante identificadores `commentNo` únicos entre linhas (`RR-007`, recomendando prefixos como `R1-1` / `R2-1` para múltiplos revisores).
- **Relato explícito de omissões**: Colunas ausentes, enums não configurados ou regras desativadas aparecem em `skipped` com motivos explícitos em vez de passarem silenciosamente.
- **Conjunto de regras orientado a dados**: Todas as 7 regras residem em `rules/review-reply-check.yaml` e podem ser trocadas por periódico sem alterar código.

## Como funciona

![dsh-review-reply-check flow diagram](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` analisa a tabela de resposta JSON ou YAML em memória, carrega `rules/review-reply-check.yaml` com validação de teto de severidade (`warn` máx. para princípios, `info` máx. para configurações institucionais) e retorna um relatório Markdown mais `reportJson` estruturado sem modificar o arquivo de entrada.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta somente leitura e não adiciona comandos slash, subcomandos CLI ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `review_reply_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita uma tabela de resposta à revisão por pares e retorna achados, regras omitidas e JSON estruturado |

## Configuração

Funciona pronto para uso com 6 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves de configuração, campos de entrada e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []`, `external: []`; nunca faz requisições de rede, chama modelos externos ou altera arquivos fonte.
- **Sem inspeção do manuscrito**: Verifica apenas os campos da tabela de resposta e não confirma edições reais no texto do manuscrito.
- **Sem prazos embutidos**: `RR-005` compara apenas com o `dueAt` fornecido na tabela e é ignorada quando ausente.
- **Sem julgamento editorial**: Todas as regras têm teto `warn` / `info` e deixam a revisão substantiva para autores e editores.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gerenciador de pacotes | `pnpm@11.7.0` |
| Runtime | ESM puro multiplataforma, zero bindings nativos |

## Extensões e uso avançado

- **Conjunto de regras personalizado**: Copie `rules/review-reply-check.yaml`, preencha os valores de status permitidos em `RR-004` para seu periódico e passe o caminho via `rulesFile`.
- **Verificações direcionadas**: Passe `only: ["RR-001", "RR-002", "RR-003"]` para executar apenas as regras centrais de completude.

## Perguntas frequentes

**Minha tabela de resposta é enviada ou modificada?**
Não. O plugin analisa a entrada localmente em memória, não faz chamadas de rede e nunca edita seu arquivo fonte.

**Por que o exemplo de início rápido reporta 2 regras em `skipped`?**
`RR-004` vem com uma lista de status vazia até ser configurada por periódico, e o exemplo omite `dueAt` para `RR-005`. Ambas são listadas explicitamente em `skipped` para garantir transparência.

**Como devo numerar comentários de vários revisores?**
Use IDs com prefixo por revisor como `R1-1`, `R1-2` e `R2-1` para manter cada `commentNo` único sob `RR-007`.

## Ecossistema e interoperabilidade

`dsh-review-reply-check` injeta apenas `tools`, registra uma única ferramenta (`review_reply_check`) e não adiciona chaves de serviço, slots de UI ou listeners de eventos. Consulte [docs/family.md](docs/family.md) para o catálogo completo da família de plugins PerryLink.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
