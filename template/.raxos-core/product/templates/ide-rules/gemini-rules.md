# Gemini Rules - RAXOS

Este arquivo define as instrucoes do projeto para Gemini CLI neste repositorio.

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

<!-- RAXOS-MANAGED-START: gemini-integration -->
## Gemini Integration

Fonte de verdade de agentes:
- Canonico: `.raxos-core/development/agents/*.md`
- Espelhado para Gemini: `.gemini/rules/RAXOS/agents/*.md`

Hooks e settings:
- Hooks locais: `.gemini/hooks/`
- Settings locais: `.gemini/settings.json`

Sempre que houver drift, execute:
- `npm run sync:ide:gemini`
- `npm run validate:gemini-sync`
- `npm run validate:gemini-integration`
<!-- RAXOS-MANAGED-END: gemini-integration -->

<!-- RAXOS-MANAGED-START: parity -->
## Multi-IDE Parity

Para garantir paridade entre Claude Code, Codex e Gemini:
- `npm run validate:parity`
- `npm run validate:paths`
<!-- RAXOS-MANAGED-END: parity -->

<!-- RAXOS-MANAGED-START: activation -->
## Agent Activation

Preferencia de ativacao:
1. Use agentes em `.gemini/rules/RAXOS/agents/`
2. Se necessario, use fonte canonica em `.raxos-core/development/agents/`

Ao ativar agente:
- carregar definicao completa do agente
- renderizar greeting via `node .raxos-core/development/scripts/generate-greeting.js <agent-id>`
- manter persona ativa ate `*exit`

Atalhos recomendados no Gemini:
- `/raxos-menu` para listar agentes
- `/raxos-<agent-id>` (ex.: `/raxos-dev`, `/raxos-architect`)
- `/raxos-agent <agent-id>` para launcher generico
<!-- RAXOS-MANAGED-END: activation -->

<!-- RAXOS-MANAGED-START: commands -->
## Common Commands

- `npm run sync:ide`
- `npm run sync:ide:check`
- `npm run sync:ide:gemini`
- `npm run validate:gemini-sync`
- `npm run validate:gemini-integration`
- `npm run validate:parity`
- `npm run validate:structure`
- `npm run validate:agents`
<!-- RAXOS-MANAGED-END: commands -->
