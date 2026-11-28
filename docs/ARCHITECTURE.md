# Architecture

System design for **UI Architect AI**: a TypeScript monorepo that turns a natural-language design prompt into an explainable, categorized resource stack.

For installation and usage see the [README](../README.md). For agent, scoring, and schema details see [REFERENCE](REFERENCE.md).

---

## System overview

```mermaid
graph TD
    User[User / Developer] --> Dashboard[Web Dashboard]
    User --> VSCode[VS Code Extension]
    User --> CLI[CLI uia]
    User --> AIClient[AI Coding Agents]

    Dashboard --> Actions[Server Actions]
    VSCode --> MCPClient[MCP Client]
    CLI --> Engine[Recommendation Engine]
    AIClient --> MCPServer[MCP Server]

    MCPServer --> Engine
    Actions --> Engine

    Engine --> Architect[Design Architect Orchestrator]
    Architect --> Agents[9 Specialist Agents]
    Agents --> KB[(data/knowledge-base.json)]

    AutoDiscovery[Auto Discovery] --> Research[Research Agent]
    Research --> Sources[External Sources]
    Review[Design Review AI] --> Engine
```

### Applications

| App | Responsibility |
| --- | --- |
| `apps/cli` | Terminal interface (`uia`) with text and JSON output |
| `apps/mcp-server` | Stdio JSON-RPC server exposing four validated tools |
| `apps/dashboard` | Next.js 16 UI for prompts and resource browsing |
| `apps/vscode-extension` | Sidebar webview and command-palette entry points |
| `apps/research-agent` | Discovery scans and Markdown reports |
| `apps/auto-discovery` | Cron-based maintenance and link validation |
| `apps/design-review-ai` | Provider-backed review; explicit `unavailable` state otherwise |

### Packages

| Package | Responsibility |
| --- | --- |
| `packages/core` | Domain types, interfaces, logger |
| `packages/database` | Prisma schema, client, optional seed |
| `packages/recommendation-engine` | Scoring, agents, orchestrator, routing |

---

## Request flow

1. A caller submits a prompt through the CLI, dashboard server action, or MCP tool.
2. `RecommendationEngine` loads the JSON knowledge base once and dispatches to the `DesignArchitectAgent`.
3. The orchestrator fans out to nine specialist agents. Each agent scores resources with the shared scorer plus domain-specific bonuses.
4. Results are routed into canonical buckets, deduplicated by normalized URL/name, sorted by score, and returned with `confidence`, `reasons`, and `breakdown`.
5. Interfaces render or serialize the same `RecommendationStack`, so every surface stays consistent.

---

## Key design decisions

### Explainable scoring

A single shared scorer (`packages/recommendation-engine/src/scoring.ts`) computes intent, quality, popularity, and accessibility components. Agents add domain bonuses without reimplementing matching logic. Every result carries its own explanation, which makes ranking regressions testable.

### Canonical routing

`DesignArchitectAgent.bucketForCategory()` maps raw categories to recommendation buckets using the taxonomy. Unknown categories are dropped rather than pushed into an unrelated bucket (the previous behavior polluted `libraries` with icons and tools). `mergeAndDeduplicate()` guarantees unique results across agents.

### Honest analysis

`DesignReviewEngine` does not invent visual scores. It accepts a pluggable `VisionProvider`; without one it returns `analysisType: "unavailable"`, null scores, and an accessibility checklist. This keeps the API truthful and lets teams integrate their own vision model.

### Single source of truth for data

`data/knowledge-base.json` is the authoritative runtime database. `data/taxonomy.json` defines canonical categories and aliases. `data/curated-additions.json` stages verified additions. `data/internal_resources.json` is a legacy snapshot and is not read at runtime.

Resource tooling enforces the contract:

```bash
npm run resources:lint        # schema, URLs, duplicates, taxonomy mapping
npm run resources:inventory   # coverage report
npm run resources:health      # HTTP link health
npm run resources:merge       # merge verified additions
```

### Reproducible builds

The root build runs Prisma generation first, then packages, then apps. Generated JavaScript, declarations, and source maps are not committed. CI runs build, typecheck, tests, resource lint, and workspace lint on every push.

---

## Data model

The JSON knowledge base stores `name`, `website`, `description`, and `category` per resource. New additions may also carry `verifiedAt` and `verification` metadata.

The optional PostgreSQL layer uses a core `Resource` table with 1:1 extension tables per category (`Component`, `Library`, `Animation`, `Icon`, `Typography`, `ColorPalette`, `MobileUI`, `Inspiration`). See [database design](architecture/database-design.md) and the [ER diagram](architecture/er-diagram.mermaid).

---

## Testing strategy

| Layer | Coverage |
| --- | --- |
| Unit | Scoring weights, confidence, determinism, category routing |
| Integration | MCP handshake, tool validation, research output |
| Data | Resource schema, URL validity, duplicates, taxonomy mapping |
| UI | Dashboard build and lint; resource browser behavior |

Run everything with:

```bash
npm run build && npm run typecheck && npm test && npm run resources:lint
```
