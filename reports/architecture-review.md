# Architecture Review Report

## Overall Architecture Rating: 7/10

## Current Architecture

UI Architect AI employs a **multi-entry-point, single-engine architecture**:

```
User Interfaces          Core Engine            Data Layer
┌─────────────┐         ┌────────────────┐     ┌──────────────────┐
│ CLI (commander) │──────▶│                │─────▶ knowledge-base.json│
│ MCP Server    │──────▶│ Recommendation │─────▶ internal_resources│
│ Web Dashboard │──────▶│    Engine      │     ├──────────────────┤
│ VS Code Ext   │──────▶│ (9 Agents)     │─────▶ PostgreSQL/Prisma │
└─────────────┘         └────────────────┘     └──────────────────┘
                            │
                            ▼
                      ┌────────────────┐
                      │ Research Agent │
                      │ Auto Discovery │
                      │ Design Review  │
                      └────────────────┘
```

## Strengths

### 1. Clean Separation of Concerns
- `packages/` contains pure logic (core, database, recommendation-engine)
- `apps/` contains entry points (CLI, MCP, Dashboard, VS Code, agents)
- Each package/app has its own `tsconfig.json` and `package.json`

### 2. Good Interface Abstraction
- `Agent` interface with `execute(input: AgentInput): AgentOutput` is clean
- `BaseAgent` abstract class provides good default scoring logic
- `Resource` interface is minimal and consistent

### 3. Deterministic Architecture
- No randomness in scoring pipeline
- Same input always produces same output — excellent for debugging
- Predictable performance characteristics

### 4. Extending Table Database Design
- Core `Resource` table with 1:1 extension tables (Component, Animation, etc.)
- Avoids sparse monolithic table with 40+ nullable columns
- 3NF compliant with good indexing strategy

## Anti-Patterns & Issues

### 1. Monkey Patching / Override Abuse (CRITICAL)
**File:** `packages/recommendation-engine/src/agents/SpecialistAgents.ts:127, 175`
- `TrendAgent` and `ResourceResearchAgent` override `execute()` to bypass `domainKeywords` filtering
- This duplicates logic and violates Liskov Substitution Principle
- **Fix:** Allow `BaseAgent.execute()` to accept an empty `domainKeywords` array as "match all" instead of overriding

### 2. Tight Coupling to File System (HIGH)
**Files:** `apps/mcp-server/src/index.ts:22-31`, `packages/recommendation-engine/src/index.ts:12-13`, `apps/dashboard/src/actions/recommend.ts:12`
- Multiple apps independently resolve `data/knowledge-base.json` path
- Path hardcoding (`../../../data/knowledge-base.json`) repeated across 4+ files
- **Fix:** Centralize path resolution into `@ui-architect/core` or use environment variable consistently

### 3. Simulated Logic in Production Code (HIGH)
**Files:**
- `apps/design-review-ai/src/index.ts:51-70` — `simulateVisualAnalysis()` returns hardcoded scores
- `apps/research-agent/src/index.ts:67-89` — `simulateInternetResearch()` returns hardcoded fake data
- **Fix:** Implement real analysis (API calls) or clearly mark as "demo/stub" with warning logs

### 4. No Dependency Injection (MEDIUM)
- `DesignArchitectAgent` hardcodes all 9 agent instantiations in constructor
- `RecommendationEngine` directly creates `DesignArchitectAgent` instance
- **Fix:** Use factory pattern or dependency injection for agent creation; enable custom agent registration

### 5. Duplicate Deduplication Logic (MEDIUM)
**Files:** `packages/recommendation-engine/src/agents/DesignArchitectAgent.ts:135-151` and `apps/research-agent/src/index.ts:91-109`
- Both implement their own merge/deduplication with similar but not identical logic
- **Fix:** Extract to a shared utility in `@ui-architect/core`

### 6. Mixed Concerns in Dashboard (MEDIUM)
**File:** `apps/dashboard/src/app/page.tsx`
- Page component contains UI rendering, state management, and API call logic
- `CategoryCard` component defined in same file instead of separate component file
- **Fix:** Split into container/page component, separate `CategoryCard` into `components/ui/`

### 7. Suboptimal MCP Error Handling (LOW)
**File:** `apps/mcp-server/src/index.ts:132-138`
- All errors caught as `any` type
- No structured error responses (no error codes, no validation error details)
- **Fix:** Implement proper error type hierarchy and validation schemas

### 8. Missing Abstraction Layers (MEDIUM)
- No API layer between apps — apps import `@ui-architect/recommendation-engine` directly
- No caching layer (should cache recommendations by prompt hash)
- **Fix:** Add an API abstraction with in-memory LRU cache

### 9. Circular Dependency Risk (LOW)
**File:** `apps/mcp-server/package.json` — depends on `@ui-architect/auto-discovery`, `@ui-architect/database`, `@ui-architect/design-review-ai`
- MCP server has unnecessary dependencies (imports from database and auto-discovery but doesn't fully use them)
- **Fix:** Remove unused dependencies

## Architectural Recommendations

### Short-term
1. Centralize path resolution and resource loading into `@ui-architect/core`
2. Extract shared utilities (dedup, scoring) into core package
3. Fix `TrendAgent`/`ResourceResearchAgent` overrides
4. Remove unused dependencies from mcp-server

### Medium-term
1. Implement proper agent factory/registry pattern
2. Add caching layer (in-memory LRU)
3. Replace simulated data with real implementations or clear stubs
4. Add API gateway abstraction between apps and engine

### Long-term
1. Consider micro-frontend architecture for dashboard
2. Implement event-driven architecture for auto-discovery
3. Add plugin system for third-party agent contributions
4. Migrate from JSON files to database-only for production
