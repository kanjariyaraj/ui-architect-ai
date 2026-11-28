<h1 align="center">UI Architect AI</h1>

<p align="center">
  <strong>From idea to a production-ready design stack in seconds.</strong>
</p>

<p align="center">
  A design intelligence system that recommends components, animations, libraries, icons,<br>
  typography, colors, mobile UI patterns, and inspiration for any web or mobile project.
</p>

<p align="center">
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D20-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node"></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/typescript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="./tests"><img src="https://img.shields.io/badge/tests-38%20passing-2ea44f?style=for-the-badge" alt="Tests"></a>
  <a href="./data/knowledge-base.json"><img src="https://img.shields.io/badge/resources-495%20curated-8b5cf6?style=for-the-badge" alt="Resources"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-yellow?style=for-the-badge" alt="License"></a>
  <a href="./apps/mcp-server"><img src="https://img.shields.io/badge/MCP-stdio%20server-0f172a?style=for-the-badge" alt="MCP"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#interfaces">Interfaces</a> ·
  <a href="#cli">CLI</a> ·
  <a href="#mcp-server">MCP</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#documentation">Docs</a>
</p>

---

## Why UI Architect AI

- **Explainable recommendations** — every result includes a score breakdown, confidence, and human-readable reasons.
- **Nine specialist agents** — components, animation, typography, color, icons, mobile UI, inspiration, trends, and broad research, merged by an orchestrator.
- **Four interfaces** — CLI, MCP server for AI coding agents, Next.js dashboard, and a VS Code extension.
- **Curated data** — 495 deduplicated resources with a canonical taxonomy; new additions are HTTP-verified before merge.
- **Deterministic** — the same prompt against the same knowledge base produces the same ranking.
- **Optional database** — runs from JSON out of the box; Prisma/PostgreSQL is available when you need it.

<div align="center">
  <img src="photos/overview/overview-1.png" width="32%" alt="Dashboard overview" />
  <img src="photos/overview/overview-2.png" width="32%" alt="Recommendation results" />
  <img src="photos/overview/overview-3.png" width="32%" alt="Resource browsing" />
</div>

---

## Quick start

**Requirements:** Node.js 20+, npm 10+ (workspaces). PostgreSQL is optional.

```bash
git clone https://github.com/kanjariyaraj/ui-architect-ai.git
cd ui-architect-ai
npm install
npm run build
```

Try it immediately:

```bash
npx tsx apps/cli/src/index.ts recommend "modern SaaS analytics dashboard"
```

<details>
<summary><strong>Optional PostgreSQL setup</strong></summary>

```bash
echo 'DATABASE_URL="postgresql://user:password@localhost:5432/ui_architect_db"' > .env
cd packages/database
npx prisma generate
npx prisma db push
npx prisma studio
```

</details>

---

## Interfaces

| Interface | Command | Best for |
| --- | --- | --- |
| **CLI** (`uia`) | `npx tsx apps/cli/src/index.ts recommend "..."` | Fast terminal lookups and scripting (`--json`) |
| **MCP server** | `node apps/mcp-server/dist/index.js` | Claude Code, Cursor, Gemini CLI, Roo Code, Cline |
| **Web dashboard** | `npm run dev --workspace=dashboard` | Visual exploration at `http://localhost:3000` |
| **VS Code extension** | `cd apps/vscode-extension && npm run watch` | In-editor sidebar and command palette |
| **Research agent** | `npm run dev --workspace=@ui-architect/research-agent` | Discovering and reporting new resources |
| **Auto discovery** | `npx tsx apps/auto-discovery/src/index.ts start` | Scheduled scans and link health |
| **Design review** | `npm run dev --workspace=@ui-architect/design-review-ai` | Accessibility checklist and provider-backed review |

---

## CLI

| Command | Description |
| --- | --- |
| `uia recommend <prompt>` | Ranked design stack with optional `--level beginner\|intermediate\|advanced` |
| `uia search <query>` | Search across every resource category |
| `uia find <category> <query>` | Restrict results to one category |
| `uia resources [query]` | Browse the knowledge base with `--category` and `--limit` |
| `uia prompt <type>` | Generate a starter prompt for a design task |
| `uia analyze [target]` | Explain the design-review requirements (no fabricated scores) |

```bash
# Recommendations for an advanced audience
npx tsx apps/cli/src/index.ts recommend "bento grid portfolio" --level advanced

# Machine-readable output
npx tsx apps/cli/src/index.ts recommend "e-commerce storefront" --json

# Browse curated resources
npx tsx apps/cli/src/index.ts resources "dashboard" --category "UI Components" --limit 10
```

---

## MCP server

The MCP server exposes the recommendation engine to AI coding agents over **Stdio JSON-RPC 2.0**.

```bash
node apps/mcp-server/dist/index.js
```

| Client | Setup |
| --- | --- |
| **Cursor** | Settings → Features → MCP → Add `node /abs/path/to/apps/mcp-server/dist/index.js` |
| **Claude Code** | `claude mcp add ui-architect -- node /abs/path/to/apps/mcp-server/dist/index.js` |
| **Gemini CLI** | `gemini-cli mcp register ui-architect -- node /abs/path/to/apps/mcp-server/dist/index.js` |
| **Roo Code / Cline** | Add a `command`-type `mcpServers` entry pointing at the same Node path |

### Tools

| Tool | Input | Output |
| --- | --- | --- |
| `recommend_design` | `{ prompt, developerLevel? }` | Full recommendation stack |
| `analyze_design` | `{ type: "url"\|"screenshot", value }` | Design review result or explicit `unavailable` state |
| `find_components` | `{ query }` | Filtered component resources |
| `get_latest_audit` | `{}` | Latest gap-analysis report |

Inputs are validated; missing or malformed arguments return an explicit error.

```bash
# Verify the handshake and tool validation
npx tsx apps/mcp-server/src/test-client.ts
```

See the [MCP guide](docs/guides/mcp.md) and [tool specification](docs/guides/tools.md).

---

## Architecture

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
    Agents --> KB[(Knowledge Base)]

    AutoDiscovery[Auto Discovery] --> Research[Research Agent]
    Research --> Sources[External Sources]
    Review[Design Review AI] --> Engine
```

### Monorepo layout

```text
ui-architect-ai/
├── apps/
│   ├── cli/                  # Terminal CLI (uia)
│   ├── mcp-server/           # MCP stdio server
│   ├── dashboard/            # Next.js web dashboard
│   ├── vscode-extension/     # VS Code sidebar + commands
│   ├── research-agent/       # Discovery and reports
│   ├── auto-discovery/       # Cron maintenance scheduler
│   └── design-review-ai/     # Provider-backed design review
├── packages/
│   ├── core/                 # Types, interfaces, logger
│   ├── database/             # Prisma schema and seed
│   └── recommendation-engine/# Orchestrator, agents, scoring
├── data/
│   ├── knowledge-base.json   # Authoritative resource database
│   ├── curated-additions.json
│   ├── taxonomy.json
│   └── internal_resources.json # Legacy snapshot
├── scripts/                  # Resource lint, inventory, health, merge
├── tests/                    # Vitest suites
└── docs/                     # Architecture, guides, reference
```

### Stack

| Layer | Technologies |
| --- | --- |
| Monorepo | npm workspaces |
| Runtime | Node.js 20+, TypeScript 5.3+ (strict) |
| CLI | commander, chalk, ora |
| MCP | `@modelcontextprotocol/sdk` v1 (Stdio, JSON-RPC 2.0) |
| Dashboard | Next.js 16, React 19, Tailwind CSS v4, Framer Motion, Lucide |
| VS Code | VS Code API 1.85+, sandboxed webviews with CSP |
| Database | PostgreSQL, Prisma 7 (optional) |
| Scheduling | node-cron |
| Testing | Vitest |

---

## Recommendation engine

```text
totalScore = 0.50 * intentMatch
           + 0.25 * quality
           + 0.15 * popularity
           + 0.10 * accessibility
```

`intentMatch` combines token overlap (with synonym expansion), framework/style/use-case matches, and agent-specific bonuses. Results include `confidence`, `reasons`, and a per-component `breakdown`.

Developer levels adjust the ranking: beginners favor simple/starter resources, advanced users favor customizable/3D/physics-based options.

Full agent table, scoring signals, and level behavior: [docs/REFERENCE.md](docs/REFERENCE.md#recommendation-engine).

---

## Resource data

The knowledge base contains **495 curated resources** across **28 of 30 canonical categories**. New additions are HTTP-verified before merge.

| File | Purpose |
| --- | --- |
| `data/knowledge-base.json` | Authoritative runtime database |
| `data/taxonomy.json` | Canonical categories, aliases, and matching patterns |
| `data/curated-additions.json` | Verified additions staged for merge |
| `data/internal_resources.json` | Legacy snapshot, not authoritative |

```bash
npm run resources:lint        # Schema, URL, duplicate, and taxonomy validation
npm run resources:inventory   # Regenerate reports/resource-inventory.md
npm run resources:health      # Link health (use -- --limit 50 for a sample)
npm run resources:merge       # Dry-run merging curated additions
```

New entries are HTTP-verified before merge and keep `verifiedAt` / `verification` metadata.

---

## Testing

```bash
npm test                                    # Vitest: 6 files, 38 tests
npm run typecheck                           # TypeScript across every workspace
npm run lint                                # ESLint where configured
npx tsx apps/mcp-server/src/test-client.ts  # MCP handshake and validation
```

---

## Documentation

| Document | Contents |
| --- | --- |
| [Reference](docs/REFERENCE.md) | Agents, scoring signals, research, design review, schema, config |
| [Architecture](docs/ARCHITECTURE.md) | System design and data flow |
| [Setup guide](docs/guides/setup.md) | Installation and client connection |
| [MCP guide](docs/guides/mcp.md) | Protocol and client integration |
| [MCP tools](docs/guides/tools.md) | Tool schemas and examples |
| [Testing guide](docs/guides/testing.md) | Test strategy and commands |
| [Database design](docs/architecture/database-design.md) | Normalization and schema decisions |
| [Network map](docs/NETWORK_MAP.md) | Component relationships |
| [Completed phases](docs/COMPLETED_PHASES.md) | Delivery history |

---

## Security

- No hardcoded secrets; credentials come from environment variables.
- VS Code webviews use CSP with nonce-based scripts and avoid `innerHTML`.
- The MCP server is stdio-only and exposes no network listener.
- TypeScript strict mode is enabled across all applications and packages.

See [docs/REFERENCE.md](docs/REFERENCE.md#security) for details.

---

## License

MIT — see [LICENSE](LICENSE).

<div align="center">
  <sub>Built with the UI Architect AI monorepo · npm workspaces · TypeScript strict mode</sub>
</div>
