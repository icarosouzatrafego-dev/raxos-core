```
██████╗   █████╗  ██╗  ██╗  ██████╗  ███████╗
██╔══██╗ ██╔══██╗ ╚██╗██╔╝ ██╔═══██╗ ██╔════╝
██████╔╝ ███████║  ╚███╔╝  ██║   ██║ ███████╗
██╔══██╗ ██╔══██║  ██╔██╗  ██║   ██║ ╚════██║
██║  ██║ ██║  ██║ ██╔╝ ██╗ ╚██████╔╝ ███████║
╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═╝  ╚═╝  ╚═════╝  ╚══════╝
```

# RAXOS

**Sistema Operacional de Agentes de IA para o Claude Code.**

O RAXOS instala no seu projeto um time completo de agentes especializados (em português) que orquestram o desenvolvimento full stack guiado por **stories**, com fases bem definidas de criação, validação, implementação e QA.

---

## Instalação

Rode (direto do GitHub) — **instala globalmente por padrão**:

```bash
npx github:icarosouzatrafego-dev/raxos-core install
```

Pronto. O RAXOS é instalado na sua config global do Claude Code (`~/.claude/`), então os agentes ficam disponíveis em **todos os seus projetos**. Reinicie o Claude Code e, em qualquer projeto, digite `/` ou `@` — os agentes RAXOS aparecem.

Arquivos existentes da sua config (CLAUDE.md, settings.json…) **são preservados**.

> Requer **Node.js 16+** e o **Claude Code**.

### Instalação só em um projeto

Se preferir instalar apenas no projeto atual (em vez de global):

```bash
npx github:icarosouzatrafego-dev/raxos-core install --local
```

Alternativa — clonar e rodar localmente:

```bash
git clone https://github.com/icarosouzatrafego-dev/raxos-core.git
cd seu-projeto
node /caminho/para/raxos-core/bin/raxos.js install
```

> ⚠️ O nome `raxos` no npm já pertence a um pacote de terceiro sem relação com este projeto — **não use `npx raxos install`**. A forma oficial é sempre `npx github:icarosouzatrafego-dev/raxos-core`.

Depois de instalar, abra o projeto no Claude Code e digite `@raxos` para ativar o orquestrador.

---

## O time de agentes

Cada agente é invocado com `@nome` dentro do Claude Code:

| Agente | Papel | Responsabilidade |
|--------|-------|------------------|
| 👑 **`@raxos`** | **LÍDER / Orquestrador** | **Comece por aqui.** Coordena o fluxo e delega para o agente certo de cada fase |
| `@mestre` | Scrum Master | Cria as stories (AC, escopo, riscos, DoD) |
| `@produto` | Product Owner | Valida as stories (checklist de 10 pontos, GO/NO-GO) |
| `@desenvolvedor` | Dev Full Stack | Implementa o código, testes e File List |
| `@qualidade` | QA | Revisa e aplica o QA gate (7 checks) |
| `@arquiteto` | Arquiteto | Decisões de arquitetura e design técnico |
| `@dados` | Eng. de Dados | Schema, migrations, RLS, otimização de queries |
| `@devops` | DevOps | Git push, PRs, CI/CD, MCP (autoridade exclusiva) |
| `@gerente` | Project Manager | PRDs, epics e direção de produto |
| `@analista` | Analista | Pesquisa, análise de mercado e técnica |
| `@designer` | UX/UI | Specs de frontend e design de interface |

---

## O fluxo: Story Development Cycle

Todo desenvolvimento passa pelo ciclo de 4 fases:

```
@mestre (cria) → @produto (valida) → @desenvolvedor (implementa) → @qualidade (QA) → @devops (push)
```

1. **Criar** — `@mestre` escreve a story com critérios de aceite, escopo e Definition of Done.
2. **Validar** — `@produto` aplica um checklist de 10 pontos e decide GO/NO-GO.
3. **Implementar** — `@desenvolvedor` escreve o código seguindo exatamente os critérios de aceite.
4. **QA Gate** — `@qualidade` roda 7 verificações de qualidade e emite o veredito (PASS/CONCERNS/FAIL).
5. **Push** — `@devops` faz o push e abre o PR (somente após autorização).

As regras completas de cada fase estão em `.claude/rules/`.

---

## O que é instalado no seu projeto

```
seu-projeto/
├── .claude/
│   ├── CLAUDE.md            # Instruções do projeto para o Claude Code
│   ├── settings.json        # Hooks e permissões
│   ├── agents/              # Os agentes (em português)
│   ├── commands/RAXOS/      # Personas e comandos dos agentes
│   ├── rules/               # Regras do fluxo (story lifecycle, autoridade, etc.)
│   ├── hooks/               # Hooks (ex.: autoridade de git push, CÓRTEX)
│   └── skills/              # Skills de apoio
├── .raxos-core/
│   ├── constitution.md      # Princípios inegociáveis do framework
│   ├── core-config.yaml     # Configuração do projeto
│   ├── development/         # Task files, checklists, templates e workflows
│   └── product/             # Templates e checklists de produto
└── .raxos/
    └── version.json         # Marcador da versão instalada
```

---

## Comandos da CLI

```bash
npx github:icarosouzatrafego-dev/raxos-core install          # Instala (preserva arquivos existentes)
npx github:icarosouzatrafego-dev/raxos-core install --force  # Instala sobrescrevendo
npx github:icarosouzatrafego-dev/raxos-core update           # Atualiza os arquivos do framework
npx github:icarosouzatrafego-dev/raxos-core info             # Informações do sistema e da instalação
npx github:icarosouzatrafego-dev/raxos-core logo             # Exibe a logo
npx github:icarosouzatrafego-dev/raxos-core version          # Versão do pacote
npx github:icarosouzatrafego-dev/raxos-core help             # Ajuda
```

> ⚠️ **Não use `npx raxos`** — o nome `raxos` no npm pertence a um pacote de terceiro sem relação com este projeto. Use sempre a forma `npx github:icarosouzatrafego-dev/raxos-core`.

---

## CÓRTEX — engine de contexto (opcional)

O RAXOS inclui o **CÓRTEX**, um motor de contexto que injeta regras relevantes a cada prompt via hook `UserPromptSubmit`. Ele degrada graciosamente: se não houver configuração de domínios, não interfere no seu fluxo.

---

## Licença

MIT. Veja [LICENSE](LICENSE).

---

*RAXOS — A era do desenvolvimento orquestrado por agentes.*
