# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-review-reply-check` é um plugin DeepSeek Harness para autores e editores auditarem tabelas de resposta ponto a ponto a pareceres de revisão por pares. Lê uma tabela JSON ou YAML, aplica 7 regras versionadas (`RR-001` a `RR-007`) e aponta comentários ausentes, itens sem resposta, falta de notas ou localização da revisão, atrasos e IDs duplicados com linha e campo exatos.

![Cartão de resultado dsh-review-reply-check](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **Aviso de escopo e limites**: As regras referenciam GB/T 7713.1 e práticas gerais de revisão por pares; sem texto literal embutido, a severidade é limitada a `warn` / `info` (sem `error`). O plugin nunca lê o corpo do manuscrito, logo `RR-003` verifica apenas o preenchimento na tabela; `RR-005` não embute prazos de periódicos e compara apenas com `dueAt`. Não julga suficiência da resposta nem aceitação.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. Ative no perfil (usa as regras padrão incluídas):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. Compile e execute o exemplo incluído:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

O exemplo (`samples/quickstart/input/RR-001-unsafe.json`) retorna `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 2`.

![Saída do quickstart dsh-review-reply-check](docs/assets/quickstart.png)

Desinstalação: `dsh plugin --profile <name> remove dsh-review-reply-check`.

## Principais recursos

- **Completude de respostas**: Verifica citação do parecer (`RR-001`), resposta do autor (`RR-002`) e notas mais localização da alteração (`RR-003`).
- **Status e prazos**: Suporta lista de status por periódico (`RR-004`, vazia por padrão em `skipped`) e compara `respondedAt` com `dueAt` (`RR-005`).
- **Cabeçalho e IDs únicos**: Confere `manuscriptNo` e `round` (`RR-006`) e unicidade de `commentNo` (`RR-007`, recomendando prefixos `R1-1` / `R2-1`).
- **Relatório transparente de pulos**: Colunas ausentes ou regras desativadas entram em `skipped` com motivo explícito.
- **Regras desacopladas**: Todas as 7 regras ficam em `rules/review-reply-check.yaml` e podem ser customizadas por periódico.

## Como funciona

![Diagrama de fluxo dsh-review-reply-check](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` analisa a tabela JSON/YAML em memória em modo somente leitura, aplica `rules/review-reply-check.yaml` com validação de teto de severidade e retorna relatório Markdown e `reportJson` sem alterar o arquivo original.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura sem comandos slash nem rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `review_reply_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita a tabela de resposta e retorna apontamentos, ignorados e JSON estruturado |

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

Veja todas as chaves e as 7 regras em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; sem rede e sem edição do arquivo fonte.
- **Sem leitura do manuscrito**: Verifica apenas campos da tabela de respostas.
- **Sem prazos fixos embutidos**: `RR-005` compara apenas com `dueAt` e entra em `skipped` quando ausente.
- **Sem julgamento editorial**: Todas as regras têm limite `warn` / `info`.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gerenciador de pacotes | `pnpm@11.28.5` |
| Runtime | ESM puro multiplataforma, zero dependências nativas |

## Extensões e uso avançado

- **Regras por periódico**: Copie `rules/review-reply-check.yaml`, preencha os status em `RR-004` e passe o caminho em `rulesFile`.
- **Verificação direcionada**: Use `only: ["RR-001", "RR-002", "RR-003"]` para checar apenas a completude central.

## FAQ

**Minha tabela de respostas é enviada ou modificada?**
Não. A análise ocorre localmente em memória em modo somente leitura.

**Por que o exemplo relata 2 regras em `skipped`?**
`RR-004` vem sem lista de status até ser configurada e o exemplo não informa `dueAt` (`RR-005`).

**Como numerar comentários de vários revisores?**
Use prefixos por revisor como `R1-1`, `R1-2` e `R2-1` para garantir `commentNo` único.

## Ecossistema e interoperabilidade

`dsh-review-reply-check` depende apenas de `tools` e registra uma única ferramenta (`review_reply_check`). Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
