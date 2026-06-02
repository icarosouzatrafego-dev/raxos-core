# CORTEX Commands Reference

## Overview

CORTEX provides three categories of commands:
1. **Mode star-commands** — Switch response behavior (`*brief`, `*dev`, etc.)
2. **`*cortex` sub-commands** — Query and manage engine state
3. **CRUD operations** — Create, modify, and manage domains and rules

## Mode Star-Commands (L7)

These commands switch the response mode for the current session. They are detected by L7 (Star-Command processor) and inject mode-specific rules.

| Command | Behavior |
|---------|----------|
| `*brief` | Bullet points only, max 5 items, no code blocks unless requested, skip preamble |
| `*dev` | Code over explanation, minimal changes, follow existing patterns, skip docs unless needed |
| `*review` | Check code quality and patterns, identify bugs/security issues, suggest improvements with rationale |
| `*plan` | Outline approach before implementation, list files to modify, identify risks, estimate complexity |
| `*discuss` | Explore trade-offs and alternatives, ask clarifying questions, present pros/cons, recommend with reasoning |
| `*debug` | Analyze error messages and stack traces, check common failure patterns, suggest targeted fixes |
| `*explain` | Explain in teaching detail, use analogies, show examples with code, build from basics to advanced |

**Usage:** Type the command anywhere in your prompt. The mode persists for that response.

**Source:** `.cortex/commands` (KEY=VALUE format, `COMMANDS_RULE_{MODE}_{INDEX}`)

## `*cortex` Sub-Commands

These commands query or control the CORTEX engine state.

| Command | What it does |
|---------|-------------|
| `*cortex help` | Show available cortex commands and their descriptions |
| `*cortex status` | Display current state: active domains, layers, session info |
| `*cortex debug` | Show detailed debug info: manifest parse results, domain load times, rule counts |
| `*cortex domains` | List all registered domains with their state and trigger conditions |
| `*cortex session` | Show current session context: active agent, workflow, bracket level |
| `*cortex reload` | Force reload of manifest and all domain files from disk |

**Note:** These are read-only operations handled by the L7 star-command processor in the hook. They do not modify any files.

## CRUD Operations

These commands modify domain files and the manifest. They are implemented as Claude Code slash commands in `.claude/commands/cortex/`.

### Router

All CRUD operations go through the manager: `.claude/commands/cortex/manager.md`

The manager parses the sub-command and dispatches to the appropriate task file.

### Available Operations

| Command | Task File | Purpose |
|---------|-----------|---------|
| `*cortex create` | `tasks/create-domain.md` | Create new domain file + manifest entry |
| `*cortex add` | `tasks/add-rule.md` | Add a new rule to an existing domain |
| `*cortex edit` | `tasks/edit-rule.md` | Edit or remove a rule by index |
| `*cortex toggle` | `tasks/toggle-domain.md` | Toggle domain STATE between active/inactive |
| `*cortex command` | `tasks/create-command.md` | Create a new star-command definition |
| `*cortex suggest` | `tasks/suggest-domain.md` | Suggest the best domain for a given rule |

### Usage Examples

**Create a new domain:**
```
*cortex create
```
Prompts for: domain name, layer, description, initial rules.

**Add a rule to an existing domain:**
```
*cortex add global "Always prefer functional patterns over imperative"
```

**Toggle a domain off:**
```
*cortex toggle agent-dev
```

**Edit a specific rule:**
```
*cortex edit global 3
```
Opens rule at index 3 in `global` domain for editing.

**Create a new star-command:**
```
*cortex command
```
Prompts for: command name, behavior rules.

**Get domain suggestion for a rule:**
```
*cortex suggest "Use TypeScript strict mode"
```
Analyzes the rule content and suggests the best-fit domain.

## Command Categories Summary

```
Automatic per-event     -> HOOK   (cortex-engine.js, UserPromptSubmit)
User guidance/learning  -> SKILL  (cortex/SKILL.md + references)
User-invoked CRUD       -> COMMAND (cortex/manager.md + 6 tasks)
Read-state star-cmds    -> HOOK L7 (*cortex status, *cortex debug, *brief, *dev)
Write-file star-cmds    -> COMMAND (*cortex create, *cortex add, *cortex toggle)
```

## Source Files

| File | Purpose |
|------|---------|
| `.cortex/commands` | Star-command rule definitions (L7) |
| `.claude/commands/cortex/manager.md` | CRUD command router |
| `.claude/commands/cortex/tasks/*.md` | Individual CRUD task workflows |
| `.claude/commands/cortex/templates/` | Domain and manifest templates |
| `.claude/commands/cortex/utils/manifest-parser-reference.md` | Parser format reference |
