# Folder Structure Proposal

## Current Issues

1. `dist/` directories committed across all packages/apps
2. `node_modules/` scattered per workspace (not hoisted)
3. `.next/` build output committed
4. Reports directory tracked in git
5. No `.github/` directory
6. No `scripts/` directory
7. No `examples/` directory
8. No `tools/` directory
9. Empty `src/components/ui/` and `src/lib/` directories in dashboard

## Proposed Structure

```
ui-architect-ai/
│
├── .github/                           # GitHub configuration
│   ├── workflows/
│   │   ├── ci.yml                     # CI pipeline
│   │   ├── release.yml                # Release pipeline
│   │   └── stale.yml                  # Stale issue/PR management
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── config.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CODEOWNERS
│   └── dependabot.yml
│
├── apps/                              # Application ecosystem
│   ├── cli/                           # Terminal CLI (uia)
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── tests/
│   │   │   ├── cli.test.ts
│   │   │   └── fixtures/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── mcp-server/                    # MCP v2.0 server
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── tools/                 # Tool implementations
│   │   │   │   ├── recommend.ts
│   │   │   │   ├── analyze.ts
│   │   │   │   ├── find.ts
│   │   │   │   └── audit.ts
│   │   │   └── validation/            # Input validation schemas
│   │   ├── tests/
│   │   │   ├── integration/
│   │   │   └── unit/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── dashboard/                     # Next.js 16 web dashboard
│   │   ├── public/
│   │   │   ├── file.svg
│   │   │   ├── globe.svg
│   │   │   └── window.svg
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx           # Home page (prompt input)
│   │   │   │   ├── globals.css
│   │   │   │   ├── search/
│   │   │   │   ├── recommendations/
│   │   │   │   ├── prompt/
│   │   │   │   ├── components/
│   │   │   │   ├── animations/
│   │   │   │   ├── typography/
│   │   │   │   ├── colors/
│   │   │   │   └── inspiration/
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   │   ├── Sidebar.tsx
│   │   │   │   │   ├── Header.tsx
│   │   │   │   │   └── Footer.tsx
│   │   │   │   └── ui/
│   │   │   │       ├── CategoryCard.tsx
│   │   │   │       ├── ResourceCard.tsx
│   │   │   │       ├── PromptInput.tsx
│   │   │   │       └── LoadingSpinner.tsx
│   │   │   ├── actions/
│   │   │   │   └── recommend.ts
│   │   │   ├── lib/
│   │   │   │   ├── utils.ts
│   │   │   │   └── constants.ts
│   │   │   └── types/
│   │   │       └── index.ts
│   │   ├── tests/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.ts
│   │   └── postcss.config.mjs
│   │
│   ├── vscode-extension/              # VS Code extension
│   │   ├── src/
│   │   │   ├── extension.ts
│   │   │   ├── commands/
│   │   │   ├── providers/
│   │   │   └── webview/
│   │   ├── tests/
│   │   ├── docs/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .eslintrc.json
│   │
│   ├── research-agent/                # Automated discovery
│   │   ├── src/
│   │   ├── tests/
│   │   ├── reports/                   # Generated reports (gitignored)
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── auto-discovery/                # Cron scheduler
│   │   ├── src/
│   │   ├── tests/
│   │   ├── reports/                   # Generated reports (gitignored)
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── design-review-ai/              # Visual analysis
│       ├── src/
│       ├── tests/
│       ├── package.json
│       └── tsconfig.json
│
├── packages/                          # Shared libraries
│   ├── core/                          # Types, interfaces, utilities
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── types.ts              # All domain types
│   │   │   ├── interfaces.ts         # Agent interfaces
│   │   │   ├── logger.ts             # Centralized logger
│   │   │   └── utils.ts              # Shared utilities
│   │   ├── tests/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── database/                      # Prisma + PostgreSQL
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── prisma.config.ts
│   │   ├── src/
│   │   │   ├── index.ts              # Client export
│   │   │   └── seed.ts               # Database seeder
│   │   ├── tests/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── recommendation-engine/         # Multi-agent system
│       ├── src/
│       │   ├── index.ts
│       │   ├── engine/
│       │   │   └── RecommendationEngine.ts
│       │   ├── agents/
│       │   │   ├── BaseAgent.ts
│       │   │   ├── DesignArchitectAgent.ts
│       │   │   ├── SpecialistAgents.ts
│       │   │   └── registry.ts        # Agent factory/registry
│       │   └── scoring/
│       │       ├── formula.ts         # Scoring formula
│       │       └── constants.ts       # Score weights
│       ├── tests/
│       │   ├── agents.test.ts
│       │   └── scoring.test.ts
│       ├── package.json
│       └── tsconfig.json
│
├── data/                              # Centralized data
│   ├── knowledge-base.json            # Primary resource database
│   └── internal_resources.json        # Secondary resource database
│
├── docs/                              # Documentation
│   ├── README.md                      # (Moved from root)
│   ├── CONTRIBUTING.md
│   ├── CHANGELOG.md
│   ├── ROADMAP.md
│   ├── SECURITY.md
│   ├── architecture/
│   │   ├── overview.md
│   │   ├── database-design.md
│   │   ├── database-schema.md
│   │   └── er-diagram.mermaid
│   ├── guides/
│   │   ├── setup.md
│   │   ├── mcp.md
│   │   ├── testing.md
│   │   └── tools.md
│   ├── phases/
│   │   ├── phase-01.md
│   │   ├── ...
│   │   └── phase-12.md
│   └── rules/
│       └── coding-standards.md
│
├── scripts/                           # Build/dev helper scripts
│   ├── clean.sh                       # Clean all dist + node_modules
│   ├── bootstrap.sh                   # Fresh install
│   ├── lint-all.sh                    # Lint all workspaces
│   ├── test-all.sh                    # Run all tests
│   └── release.sh                     # Semantic release script
│
├── tests/                             # Root-level integration tests
│   ├── integration/
│   └── e2e/
│
├── examples/                          # Usage examples
│   ├── cli-examples.md
│   ├── mcp-examples.md
│   └── api-examples.md
│
├── assets/                            # Shared assets (images, logos)
│   ├── logo.svg
│   ├── banner.png
│   └── icon.png
│
├── photos/                            # README screenshots
│   ├── cli/
│   ├── mcp/
│   └── overview/
│
├── .env.example                       # Environment template (NO real secrets)
├── .gitignore
├── .npmrc                             # npm config (hoisting, engine strict)
├── .nvmrc                             # Node version pinning (e.g., "20")
├── .prettierrc                        # Code formatting config
├── .eslintrc.cjs                      # Root ESLint config
├── jest.config.ts                     # Root Jest config
├── package.json                       # Monorepo root
├── tsconfig.json                      # Root TS config (references)
├── LICENSE                            # MIT License
└── README.md                          # Brief root README (points to docs/)
```

## Key Changes Explained

| Change | Rationale |
|--------|-----------|
| `.github/` directory | GitHub workflows, issue/PR templates, CODEOWNERS, Dependabot |
| `scripts/` directory | Centralized dev/build/deploy helper scripts |
| `examples/` directory | Usage examples for contributors and users |
| `assets/` directory | Shared branding assets (logo, icon) |
| `tests/` at root | Integration and E2E tests that span workspaces |
| `.env.example` | Template without secrets (prevents credential leaks) |
| `.nvmrc` | Pins Node.js version for all contributors |
| `.prettierrc` | Consistent code formatting |
| `.npmrc` | Configures workspace behavior |
| `jest.config.ts` | Root Jest config for all workspaces |
| Moved docs/ to root | `docs/README.md` becomes primary landing page |
| Added agent registry | `packages/recommendation-engine/src/agents/registry.ts` — factory pattern |
| Added scoring module | `packages/recommendation-engine/src/scoring/` — separates concerns |
| Added tools subdirectory | `apps/mcp-server/src/tools/` — one file per MCP tool |

## Implementation Order

1. Create `.env.example` and remove `.env` from git tracking
2. Create `.github/` directory structure
3. Create `scripts/` directory with helper scripts
4. Remove all `dist/` directories from git
5. Clean up empty stub directories in dashboard
6. Create `examples/` directory
7. Add `.nvmrc`, `.prettierrc`, `.npmrc`
8. Refactor package structure for feature-based organization
