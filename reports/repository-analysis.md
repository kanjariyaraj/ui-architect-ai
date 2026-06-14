# Repository Analysis Report

## Project Overview

- **Project Name:** UI Architect AI (ui-architect-ai)
- **Purpose:** A Design Intelligence System that automatically recommends design resources (components, animations, colors, typography, icons, mobile UI patterns, and inspirations) for web and mobile projects.
- **Tagline:** "From idea to world-class design stack in seconds."
- **Repository Type:** Monorepo (npm workspaces)
- **Status:** Pre-production / Late-stage prototype

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Monorepo** | npm workspaces |
| **Runtime** | Node.js 20+, TypeScript 5.3+ (strict mode) |
| **CLI** | commander, chalk, ora |
| **MCP** | @modelcontextprotocol/sdk v1.0.1 — Stdio transport, JSON-RPC 2.0 |
| **Dashboard** | Next.js 16.2.9, React 19.2.4, Tailwind CSS v4, Framer Motion, Lucide React, TanStack React Query |
| **VS Code** | @types/vscode 1.85+, Webview API with sandboxed CSP |
| **Database** | PostgreSQL, Prisma 7.8 |
| **Scheduling** | node-cron |
| **HTTP** | axios |
| **Tooling** | tsx, ESLint |

## Ecosystem Size

- **7 Applications:** CLI, MCP Server, Dashboard, VS Code Extension, Research Agent, Auto Discovery, Design Review AI
- **3 Shared Packages:** Core, Database, Recommendation Engine
- **~4500+ resources:** Combined knowledge-base.json (~2264) + internal_resources.json (~2240)
- **9 Specialist Agents:** Component, Animation, Typography, Color, Icon, MobileUI, Inspiration, Trend, ResourceResearch

## Directory Structure

```
ui-architect-ai/
├── apps/                              # Application ecosystem (7 apps)
│   ├── cli/                           # Terminal CLI (uia) — 5 commands
│   ├── mcp-server/                    # MCP v2.0 server — 4 tools
│   ├── dashboard/                     # Next.js 16 web dashboard
│   ├── vscode-extension/              # VS Code sidebar + commands
│   ├── research-agent/                # Automated discovery engine
│   ├── auto-discovery/                # Cron maintenance scheduler
│   └── design-review-ai/              # Visual analysis engine
├── packages/                          # Shared libraries (3 packages)
│   ├── core/                          # Domain types, interfaces, logger
│   ├── database/                      # Prisma client, schema, seed
│   └── recommendation-engine/         # Multi-agent recommendation system
├── data/                              # JSON knowledge bases
├── docs/                              # Documentation
├── photos/                            # Screenshots for README
├── package.json                       # Monorepo root
├── tsconfig.json                      # ES2022, NodeNext, strict mode
└── .env                               # Environment variables
```

## Dependencies

### Root Dependencies
- `@types/node` ^25.9.3
- `tsx` ^4.7.0
- `typescript` ^5.3.0

### Key Package Dependencies
| Package | Dependencies |
|---------|-------------|
| `@ui-architect/core` | None |
| `@ui-architect/database` | @prisma/client ^7.8.0 |
| `@ui-architect/recommendation-engine` | @ui-architect/core |
| `dashboard` | next, react, framer-motion, tailwindcss, lucide-react, @tanstack/react-query |
| `mcp-server` | @modelcontextprotocol/sdk ^1.0.1, @ui-architect/* |
| `vscode-extension` | @ui-architect/* |
| `research-agent` | @ui-architect/core |
| `cli` | commander, chalk, ora |
| `design-review-ai` | chalk, @ui-architect/* |

## Risks

| Risk | Severity | Description |
|------|----------|-------------|
| **Hardcoded Credentials** | CRITICAL | `.env` contains a live PostgreSQL connection string with credentials |
| **No CI/CD Pipeline** | HIGH | No GitHub Actions, no automated builds, no lint checks |
| **No Tests Framework** | HIGH | Tests are custom scripts, not using Jest/Vitest/Mocha |
| **Missing LICENSE File** | HIGH | README claims MIT but no LICENSE file exists |
| **Stale Build Outputs** | MEDIUM | `dist/` directories committed with source maps |
| **Empty Dashboard Pages** | MEDIUM | 6 of 10 dashboard pages are placeholder "coming soon" stubs |
| **Simulated Logic** | MEDIUM | Design Review AI and Research Agent use hardcoded simulated data |
| **No Docker Support** | MEDIUM | No Dockerfile or docker-compose.yml |
| **No .nvmrc** | LOW | No pinned Node.js version |
| **Duplicate node_modules** | LOW | Each workspace installs separate node_modules |

## Technical Debt

| Debt Item | Impact | Effort |
|-----------|--------|--------|
| `innerHTML` in VS Code extension (lines 162, 149) | Security | Low |
| `any` types used liberally | Type safety | Medium |
| Simulated/mock data in agents | Reliability | High |
| Test scripts use `process.exit()` | Testability | Medium |
| No error boundaries in dashboard | UX | Low |
| Hardcoded paths across apps | Maintainability | Medium |
| `console.error` used as logger | Observability | Low |
| No request validation in MCP server | Security | Medium |
| Knowledge base JSON files are very large | Performance | Low |

## Architecture Summary

UI Architect AI uses a **hub-and-spoke architecture**:

1. **Entry Points** (spokes): CLI, MCP Server, Web Dashboard, VS Code Extension
2. **Core Engine** (hub): Recommendation Engine with 9 specialist agents
3. **Data Layer**: JSON knowledge bases (primary) + PostgreSQL/Prisma (secondary)
4. **Automation**: Research Agent for discovery, Auto Discovery for maintenance cron
5. **Analysis**: Design Review AI for visual heuristic analysis

The system is **deterministic** — same prompt + same knowledge base = identical results. Agents use a weighted scoring formula: `0.5 * matchScore + 0.3 * qualityScore + 0.2 * popularityScore`.

## Key Findings

1. **Strong Foundation**: The multi-agent architecture and MCP integration are well-designed
2. **Documentation Gap**: No LICENSE, CONTRIBUTING, CHANGELOG, CODE_OF_CONDUCT
3. **Testing Gap**: No proper test framework — tests are custom runner scripts
4. **Missing CI/CD**: Zero automation for build, test, lint, or deploy
5. **Security Issue**: .env with live database credentials committed to repo
6. **Incomplete Dashboard**: 60% of dashboard pages are empty stubs
7. **No Semantic Release**: No versioning strategy or changelog automation
