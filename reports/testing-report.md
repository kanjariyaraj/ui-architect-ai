# Testing Audit Report

## Overall Testing Score: 3/10

## Current Test Coverage

### By Module

| Module | Test File | Type | Coverage | Framework |
|--------|-----------|------|----------|-----------|
| core | None | — | 0% | — |
| database | None | — | 0% | — |
| recommendation-engine | `tests/agents.test.ts` | Integration | ~30% | Custom runner |
| mcp-server | `src/test-client.ts` | Integration | ~40% | Custom runner |
| research-agent | `tests/research.test.ts` | Integration | ~50% | Custom runner |
| design-review-ai | None | — | 0% | — |
| dashboard | None | — | 0% | — |
| vscode-extension | `tests/extension.test.ts` | Unit stub | ~10% | Custom runner |
| cli | None | — | 0% | — |
| auto-discovery | None | — | 0% | — |

### Test Inventory

**Total Test Files:** 4
**Total Tests:** ~50 assertions
**Test Framework:** None (custom `console.assert` + `process.exit` scripts)
**CI Integration:** None

### Existing Tests

#### 1. Agent Tests (`packages/recommendation-engine/tests/agents.test.ts`)
- Tests basic recommendation generation
- Tests prompt parsing for "Premium SaaS Dashboard"
- Stress test: 100 iterations in <5000ms
- **Problems:**
  - No assertion library — uses `console.error` + `process.exit(1)`
  - No test runner — runs via `npx tsx`
  - Tests depend on external `knowledge-base.json` file
  - Only 1 test prompt
  - No edge case testing (empty prompt, special characters, etc.)
  - No unit tests — only integration tests

#### 2. MCP Server Integration Tests (`apps/mcp-server/src/test-client.ts`)
- Tests handshake (initialize)
- Tests `recommend_design` tool call
- Tests error handling for invalid input
- **Problems:**
  - Lives in `src/` instead of `tests/`
  - Spawns a real child process
  - Fragile — depends on exact JSON-RPC sequence
  - Timeout-based (10 seconds) — can be flaky
  - Only tests 1 tool out of 4

#### 3. Research Agent Tests (`apps/research-agent/tests/research.test.ts`)
- Tests report file generation
- Tests deduplication logic
- Tests new resources identification
- **Problems:**
  - Writes to filesystem (test-reports/)
  - No cleanup of test artifacts
  - Only tests happy path
  - Tests simulated data, not real logic

#### 4. VS Code Extension Tests (`apps/vscode-extension/tests/extension.test.ts`)
- Mock validation of command registration
- **Problems:**
  - Requires VS Code API — can't run in CI without VS Code
  - No actual tests of webview functionality
  - No tests of recommendation logic
  - Commented as "cannot run a real VS Code instance"

## Issues

### 1. No Test Framework (CRITICAL)
**Severity:** 🔴 BLOCKER
**Impact:** Cannot run tests in CI, no coverage reports, no watch mode
**Fix:** Install Jest or Vitest:
```bash
npm install -D -W jest @types/jest ts-jest
```

### 2. No Unit Tests (CRITICAL)
**Severity:** 🔴 BLOCKER
**Impact:** Core scoring logic, agent filtering, deduplication all untested
**Required tests:**
- `BaseAgent.scoreResource()` — test each scoring component
- `DesignArchitectAgent.mergeAndDeduplicate()` — test dedup logic
- `RecommendationEngine` constructor — test both path and array inputs
- Developer level adjustments — test beginner/intermediate/advanced
- Domain keyword filtering — test each agent's filtering

### 3. Tests Depend on External Files (HIGH)
**Severity:** 🟠 HIGH
**Impact:** Tests fail if `knowledge-base.json` is missing or changed
**Fix:**
- Create test fixtures with minimal datasets
- Use mock data instead of production JSON
- Example:
```typescript
const mockResources: Resource[] = [
  { name: "Test Component", website: "https://test.dev", description: "A test component", category: "component" },
];
```

### 4. No Test Cleanup (MEDIUM)
**Severity:** 🟡 MEDIUM
**Impact:** Research agent tests leave artifacts in `test-reports/`
**Fix:**
```typescript
afterAll(() => {
  fs.rmSync(outputDir, { recursive: true, force: true });
});
```

### 5. No Coverage Thresholds (MEDIUM)
**Severity:** 🟡 MEDIUM
**Impact:** No quality gate for code coverage
**Fix:**
```javascript
// jest.config.ts
module.exports = {
  collectCoverage: true,
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

### 6. No Dashboard Tests (MEDIUM)
**Severity:** 🟡 MEDIUM
**Impact:** Server actions, components, and pages all untested
**Fix:**
```bash
npm install -D @testing-library/react @testing-library/jest-dom
```

## Recommended Test Strategy

### Phase 1: Foundation (Week 1)
```
tests/
├── unit/
│   ├── core/
│   │   ├── types.test.ts
│   │   └── logger.test.ts
│   ├── recommendation-engine/
│   │   ├── BaseAgent.test.ts
│   │   ├── DesignArchitectAgent.test.ts
│   │   ├── SpecialistAgents.test.ts
│   │   └── scoring/
│   │       ├── formula.test.ts
│   │       └── level-adjustments.test.ts
│   └── utils/
│       ├── dedup.test.ts
│       └── path-resolver.test.ts
├── integration/
│   ├── recommendation-engine.test.ts
│   ├── mcp-server.test.ts
│   └── research-agent.test.ts
└── fixtures/
    ├── resources.json
    └── empty-resources.json
```

### Phase 2: Apps (Week 2)
```
apps/
├── dashboard/src/__tests__/
│   ├── page.test.tsx
│   ├── sidebar.test.tsx
│   ├── category-card.test.tsx
│   └── recommend-action.test.ts
├── vscode-extension/tests/
│   ├── extension.test.ts (update)
│   ├── webview.test.ts
│   └── commands.test.ts
├── cli/tests/
│   ├── commands.test.ts
│   └── output.test.ts
└── design-review-ai/tests/
    ├── engine.test.ts
    └── analysis.test.ts
```

### Phase 3: E2E (Week 3)
```
tests/e2e/
├── cli-workflow.test.ts       # Full CLI prompt → output
├── mcp-workflow.test.ts       # Full MCP handshake → tool call
├── dashboard-workflow.test.ts # Full UI flow
└── research-workflow.test.ts  # Full research cycle
```

## Testing Tools to Add

| Tool | Purpose | Priority |
|------|---------|----------|
| Jest | Test runner | CRITICAL |
| Testing Library | React component testing | HIGH |
| MSW (Mock Service Worker) | API mocking | MEDIUM |
| Playwright | E2E testing | LOW |
| c8/istanbul | Coverage reporting | MEDIUM |

## Suggested Test Counts

| Area | Tests Needed | Current |
|------|-------------|---------|
| Core types/interfaces | 5 | 0 |
| Logger | 3 | 0 |
| BaseAgent scoring | 15 | 0 |
| Agent domain bonuses | 18 (9 agents × 2 each) | 0 |
| DesignArchitectAgent | 10 | 0 |
| Merge/dedup | 5 | 0 |
| RecommendationEngine | 5 | 3 |
| MCP Server | 8 | 4 |
| Research Agent | 8 | 4 |
| Design Review AI | 5 | 0 |
| Dashboard components | 10 | 0 |
| Dashboard actions | 3 | 0 |
| CLI | 5 | 0 |
| VS Code Extension | 5 | 1 |
| **Total** | **105** | **12** |

## Test Infrastructure Setup

```json
// Root package.json additions
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --ci --coverage --maxWorkers=2"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0"
  }
}
```

```typescript
// jest.config.ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/apps', '<rootDir>/packages', '<rootDir>/tests'],
  moduleNameMapper: {
    '^@ui-architect/core$': '<rootDir>/packages/core/src',
    '^@ui-architect/(.*)$': '<rootDir>/packages/$1/src',
  },
  collectCoverageFrom: [
    'packages/*/src/**/*.ts',
    'apps/*/src/**/*.ts',
    '!apps/*/dist/**',
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 60,
      lines: 70,
      statements: 70,
    },
  },
};

export default config;
```
