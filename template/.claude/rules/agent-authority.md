# Agent Authority — Detailed Rules

## Delegation Matrix

### @devops (Gage) — EXCLUSIVE Authority

| Operation | Exclusive? | Other Agents |
|-----------|-----------|--------------|
| `git push` / `git push --force` | YES | BLOCKED |
| `gh pr create` / `gh pr merge` | YES | BLOCKED |
| MCP add/remove/configure | YES | BLOCKED |
| CI/CD pipeline management | YES | BLOCKED |
| Release management | YES | BLOCKED |

### @gerente (Morgan) — Epic Orchestration

| Operation | Exclusive? | Delegated From |
|-----------|-----------|---------------|
| `*execute-epic` | YES | — |
| `*create-epic` | YES | — |
| EPIC-{ID}-EXECUTION.yaml management | YES | — |
| Requirements gathering | YES | — |
| Spec writing (spec pipeline) | YES | — |

### @produto (Pax) — Story Validation

| Operation | Exclusive? | Details |
|-----------|-----------|---------|
| `*validate-story-draft` | YES | 10-point checklist |
| Story context tracking in epics | YES | — |
| Epic context management | YES | — |
| Backlog prioritization | YES | — |

### @mestre (River) — Story Creation

| Operation | Exclusive? | Details |
|-----------|-----------|---------|
| `*draft` / `*create-story` | YES | From epic/PRD |
| Story template selection | YES | — |

### @desenvolvedor (Dex) — Implementation

| Allowed | Blocked |
|---------|---------|
| `git add`, `git commit`, `git status` | `git push` (delegate to @devops) |
| `git branch`, `git checkout`, `git merge` (local) | `gh pr create/merge` (delegate to @devops) |
| `git stash`, `git diff`, `git log` | MCP management |
| Story file updates (File List, checkboxes) | Story file updates (AC, scope, title) |

### @arquiteto (Aria) — Design Authority

| Owns | Delegates To |
|------|-------------|
| System architecture decisions | — |
| Technology selection | — |
| High-level data architecture | @dados (detailed DDL) |
| Integration patterns | @dados (query optimization) |
| Complexity assessment | — |

### @dados (Dara) — Database

| Owns (delegated from @arquiteto) | Does NOT Own |
|----------------------------------|-------------|
| Schema design (detailed DDL) | System architecture |
| Query optimization | Application code |
| RLS policies implementation | Git operations |
| Index strategy execution | Frontend/UI |
| Migration planning & execution | — |

### @raxos — Framework Governance

Before execution, @raxos MUST check whether an exclusive agent owns the request. Delegation is the default for specialized work; direct execution is limited to framework governance, orchestration, workflow-engine mode, and explicit `--force-execute` framework debugging.

| Direct Execution | Delegate By Default | Blocked |
|------------------|---------------------|---------|
| Framework governance and constitutional enforcement | Story creation → @mestre (`criar-proxima-story.md`, `*draft`, `*create-story`) | `git push` / `gh pr create` / `gh pr merge` → @devops only |
| Agent/task/workflow framework modifications | Epic/PRD/spec work → @gerente | MCP add/remove/configure → @devops only |
| Cross-agent orchestration and meta-operations | Story validation/backlog → @produto | Direct execution of exclusive specialized tasks without `--force-execute` |
| Workflow-engine execution or explicit `--force-execute` framework debugging | Implementation → @desenvolvedor; QA/review → @qualidade; architecture → @arquiteto; database → @dados; research → @analista | — |

## Cross-Agent Delegation Patterns

### Git Push Flow
```
ANY agent → @devops *push
```

### Schema Design Flow
```
@arquiteto (decides technology) → @dados (implements DDL)
```

### Story Flow
```
@mestre *draft → @produto *validate → @desenvolvedor *develop → @qualidade *vera-gate → @devops *push
```

### Epic Flow
```
@gerente *create-epic → @gerente *execute-epic → @mestre *draft (per story)
```

## Escalation Rules

1. Agent cannot complete task → Escalate to @raxos
2. Quality gate fails → Return to @desenvolvedor with specific feedback
3. Constitutional violation detected → BLOCK, require fix before proceed
4. Agent boundary conflict → @raxos mediates
