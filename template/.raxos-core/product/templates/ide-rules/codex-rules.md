# AGENTS.md - RAXOS (Codex CLI)

Este arquivo define as instrucoes do projeto para o Codex CLI.

<!-- RAXOS-MANAGED-START: core -->
## Core Rules

1. Siga a Constitution em `.raxos-core/constitution.md`
2. Priorize `CLI First -> Observability Second -> UI Third`
3. Trabalhe por stories em `docs/stories/`
4. Nao invente requisitos fora dos artefatos existentes
<!-- RAXOS-MANAGED-END: core -->

<!-- RAXOS-MANAGED-START: quality -->
## Quality Gates

- Rode `npm run lint`
- Rode `npm run typecheck`
- Rode `npm test`
- Atualize checklist e file list da story antes de concluir
<!-- RAXOS-MANAGED-END: quality -->

<!-- RAXOS-MANAGED-START: codebase -->
## Project Map

- Core framework: `.raxos-core/`
- CLI entrypoints: `bin/`
- Shared packages: `packages/`
- Tests: `tests/`
- Docs: `docs/`
<!-- RAXOS-MANAGED-END: codebase -->

<!-- RAXOS-MANAGED-START: commands -->
## Common Commands

- `npm run sync:ide`
- `npm run sync:ide:check`
- `npm run sync:skills:codex`
- `npm run sync:skills:codex:global` (opcional; neste repo o padrao e local-first)
- `npm run validate:structure`
- `npm run validate:agents`
<!-- RAXOS-MANAGED-END: commands -->

<!-- RAXOS-MANAGED-START: shortcuts -->
## Agent Shortcuts

Preferencia de ativacao no Codex CLI:
1. Use `/skills` e selecione `raxos-<agent-id>` vindo de `.codex/skills` (ex.: `raxos-architect`)
2. Se preferir, use os atalhos abaixo (`@arquiteto`, `/architect`, etc.)

Interprete os atalhos abaixo carregando o arquivo correspondente em `.raxos-core/development/agents/` (fallback: `.codex/agents/`), renderize o greeting via `generate-greeting.js` e assuma a persona ate `*exit`:

- `@arquiteto`, `/architect`, `/architect.md` -> `.raxos-core/development/agents/arquiteto.md`
- `@desenvolvedor`, `/dev`, `/dev.md` -> `.raxos-core/development/agents/desenvolvedor.md`
- `@qualidade`, `/qa`, `/qa.md` -> `.raxos-core/development/agents/qualidade.md`
- `@gerente`, `/pm`, `/pm.md` -> `.raxos-core/development/agents/gerente.md`
- `@produto`, `/po`, `/po.md` -> `.raxos-core/development/agents/produto.md`
- `@mestre`, `/sm`, `/sm.md` -> `.raxos-core/development/agents/mestre.md`
- `@analista`, `/analyst`, `/analyst.md` -> `.raxos-core/development/agents/analista.md`
- `@devops`, `/devops`, `/devops.md` -> `.raxos-core/development/agents/devops.md`
- `@dados`, `/data-engineer`, `/data-engineer.md` -> `.raxos-core/development/agents/dados.md`
- `@designer`, `/ux-design-expert`, `/ux-design-expert.md` -> `.raxos-core/development/agents/designer.md`
- `@squad-creator`, `/squad-creator`, `/squad-creator.md` -> `.raxos-core/development/agents/squad-creator.md`
- `@raxos`, `/raxos`, `/raxos.md` -> `.raxos-core/development/agents/raxos.md`
<!-- RAXOS-MANAGED-END: shortcuts -->
