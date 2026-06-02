---
name: cortex
description: "This skill should be used when users want to understand the CORTEX context engine, manage domains, configure context rules, or troubleshoot rule injection. Use when asked about CORTEX architecture, domain management, star-commands, context brackets, or the 8-layer processing pipeline."
---

# CORTEX Context Engine

## Overview

CORTEX (Raxo Adaptive Processing & State Engine) is the unified context engine for RAXOS. It injects contextual rules into every prompt via an 8-layer processing pipeline, adapting to context window usage through bracket-aware filtering.

**What it does:**
- Injects rules per-prompt via Claude Code's `UserPromptSubmit` hook
- Processes 8 layers (L0 Constitution through L7 Star-Commands) sequentially
- Adapts injection volume based on context brackets (FRESH/MODERATE/DEPLETED/CRITICAL)
- Integrates with agent state (active agent, workflow, task, squad)
- Outputs `<cortex-rules>` XML block appended to each prompt

**What it replaces:** CORTEX replaces the legacy CARL system with full feature parity plus 8 new capabilities including agent-scoped domains, workflow activation, and CRUD management commands.

**Architecture model:** Open Core — the 8-layer engine lives in `raxos-core` (open source), memory integration is feature-gated in `raxos-pro`.

## Quick Start

### Verify CORTEX is Active

CORTEX runs automatically via the Claude Code hook. To check status:

```
*cortex status
```

This shows: active domains, current bracket, session info, and loaded layers.

### Basic Commands

| Command | What it does |
|---------|-------------|
| `*cortex status` | Show current engine state |
| `*cortex domains` | List all registered domains |
| `*cortex debug` | Show detailed debug info (manifest parse, load times, rule counts) |
| `*cortex help` | Show all available cortex commands |
| `*brief` | Switch to brief response mode |
| `*dev` | Switch to developer mode (code-focused) |
| `*review` | Switch to code review mode |

### Create a Custom Domain

```
*cortex create
```

This walks you through creating a new domain file + manifest entry. See [references/domains.md](references/domains.md) for the full domain guide.

## Architecture

CORTEX operates as a 4-layer architecture:

```
.claude/hooks/cortex-engine.js          # Layer 1: Hook Entry (~50 lines)
        |
        v imports
.raxos-core/core/cortex/                 # Layer 2: Engine Modules
|-- engine.js                            #   CortexEngine class
|-- layers/                              #   8 layer processors (L0-L7)
|-- session/session-manager.js           #   Session state (JSON v2.0)
|-- domain/domain-loader.js              #   Manifest + domain parser
|-- context/context-tracker.js           #   Bracket calculation
|-- memory/memory-bridge.js              #   Pro-gated MIS consumer
|-- output/formatter.js                  #   <cortex-rules> XML
        |
        v reads/writes
.cortex/                                # Layer 3: Runtime Data
|-- manifest                             #   Central domain registry (KEY=VALUE)
|-- constitution, global, context        #   Core domains (L0, L1)
|-- agent-*, workflow-*                  #   Scoped domains (L2, L3)
|-- commands                             #   Star-command definitions (L7)
|-- sessions/, cache/                    #   Session state (gitignored)
        |
        v user-invoked
.claude/commands/cortex/                # Layer 4: CRUD Commands + Skill Docs
|-- manager.md                           #   Router/dispatcher
|-- tasks/ (6 tasks)                     #   create, add, edit, toggle, command, suggest
```

**Key principle:** CORTEX is a **consumer** of existing systems (UAP for session state, MIS for memories). It never rewrites code from other epics.

## References

### Reference Guides

| Guide | Description |
|-------|-------------|
| [domains.md](references/domains.md) | Domain types (L0-L7), KEY=VALUE format, creation guide |
| [commands.md](references/commands.md) | Star-commands, *cortex sub-commands, CRUD operations |
| [manifest.md](references/manifest.md) | Manifest format specification, all valid keys |
| [brackets.md](references/brackets.md) | Context bracket system, token budgets, layer activation |
| [layers.md](references/layers.md) | 8-layer processor architecture, priority, conflict resolution |

### Assets (Templates)

Templates for creating custom domains and manifest entries are maintained at:

- **Domain template:** `.claude/commands/cortex/templates/domain-template`
- **Manifest entry template:** `.claude/commands/cortex/templates/manifest-entry-template`

See [assets/README.md](assets/README.md) for details.

### CRUD Commands

For domain management operations, use the CORTEX manager:

| Command | Purpose |
|---------|---------|
| `*cortex create` | Create new domain + manifest entry |
| `*cortex add` | Add rule to existing domain |
| `*cortex edit` | Edit or remove rule by index |
| `*cortex toggle` | Toggle domain active/inactive |
| `*cortex command` | Create new star-command |
| `*cortex suggest` | Suggest best domain for a rule |

Full details: [references/commands.md](references/commands.md)

## Key Files

| File | Purpose |
|------|---------|
| `.claude/hooks/cortex-engine.js` | Hook entry point (UserPromptSubmit) |
| `.raxos-core/core/cortex/engine.js` | CortexEngine orchestrator |
| `.cortex/manifest` | Domain registry (KEY=VALUE) |
| `.cortex/commands` | Star-command definitions |
| `.claude/commands/cortex/manager.md` | CRUD command router |
