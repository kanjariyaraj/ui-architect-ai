# Master Improvement Roadmap

## Overview

This roadmap transforms UI Architect AI from a private prototype into a production-grade open-source project.
Estimated effort: **6-8 weeks** for a single developer, **3-4 weeks** with a team of 2.

---

## Phase 0: Emergency Fixes (Week 1, Days 1-2)

### 🔥 Critical — Must Do Immediately

| # | Task | Area | Est. Time | Dependencies |
|---|------|------|-----------|--------------|
| 0.1 | **Rotate leaked database credentials** | Security | 30 min | Access to DB provider |
| 0.2 | **Remove .env from git tracking** | Security | 1 hour | `git rm --cached .env` |
| 0.3 | **Create .env.example** | Security | 15 min | — |
| 0.4 | **Add LICENSE file (MIT)** | Legal | 15 min | — |
| 0.5 | **Add .gitignore entries for .env, dist/, .next/** | Config | 15 min | Verify existing .gitignore |
| 0.6 | **Remove all dist/ directories from git tracking** | Config | 1 hour | `git rm -r --cached */dist/` |

**Total:** ~3 hours

---

## Phase 1: Foundation (Week 1, Days 3-7)

### 🔴 High Priority — Blocks Everything Else

| # | Task | Area | Est. Time | Files to Create/Modify |
|---|------|------|-----------|------------------------|
| 1.1 | **Create CI pipeline (.github/workflows/ci.yml)** | DevOps | 2 hours | `.github/workflows/ci.yml` |
| 1.2 | **Install Jest and set up test framework** | Testing | 3 hours | Root: `jest.config.ts`, `package.json` scripts |
| 1.3 | **Write unit tests for BaseAgent scoring** | Testing | 4 hours | `packages/recommendation-engine/tests/BaseAgent.test.ts` |
| 1.4 | **Write unit tests for mergeAndDeduplicate** | Testing | 2 hours | `packages/recommendation-engine/tests/DesignArchitectAgent.test.ts` |
| 1.5 | **Create CONTRIBUTING.md** | Docs | 2 hours | `CONTRIBUTING.md` |
| 1.6 | **Create CODE_OF_CONDUCT.md** | Docs | 1 hour | `CODE_OF_CONDUCT.md` |
| 1.7 | **Create SECURITY.md** | Docs | 1 hour | `SECURITY.md` |
| 1.8 | **Create CHANGELOG.md** | Docs | 1 hour | `CHANGELOG.md` |
| 1.9 | **Add Zod validation to MCP server** | Security | 3 hours | `apps/mcp-server/src/validation/schemas.ts` |
| 1.10 | **Add security headers to dashboard** | Security | 1 hour | `apps/dashboard/next.config.ts` or middleware |

**Total:** ~20 hours

---

## Phase 2: Code Quality (Week 2)

### 🟠 High-Medium Priority

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 2.1 | **Split SpecialistAgents.ts into separate files** | Quality | 3 hours | Create `packages/recommendation-engine/src/agents/` per-file |
| 2.2 | **Fix TrendAgent/ResourceResearchAgent override** | Quality | 2 hours | Allow empty domainKeywords as "match all" in BaseAgent |
| 2.3 | **Extract path resolution into core package** | Quality | 1 hour | Add `resolveDbPath()` to `@ui-architect/core` |
| 2.4 | **Replace JSON.parse(JSON.stringify()) antipattern** | Quality | 1 hour | Use `structuredClone()` or custom serialization |
| 2.5 | **Add root ESLint configuration** | DevOps | 1 hour | `.eslintrc.cjs` at root |
| 2.6 | **Add Prettier configuration** | DevOps | 30 min | `.prettierrc` |
| 2.7 | **Add .nvmrc and .npmrc** | DevOps | 15 min | Pin Node.js version |
| 2.8 | **Split @ui-architect/core into modules** | Quality | 2 hours | `types.ts`, `interfaces.ts`, `logger.ts`, `utils.ts` |
| 2.9 | **Replace `any` types with proper types** | Quality | 4 hours | Across all packages |
| 2.10 | **Remove unused dependencies from mcp-server** | Quality | 30 min | `package.json` |
| 2.11 | **Add Husky + lint-staged** | DevOps | 1 hour | Pre-commit hooks |

**Total:** ~16 hours

---

## Phase 3: Testing (Week 3)

### 🟠 High Priority

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 3.1 | **Write unit tests for all 9 specialist agents** | Testing | 6 hours | Test domain bonuses for each agent |
| 3.2 | **Write unit tests for RecommendationEngine** | Testing | 3 hours | Constructor, generateRecommendations |
| 3.3 | **Write unit tests for ResearchAgent** | Testing | 3 hours | Dedup logic, report generation |
| 3.4 | **Write integration tests for MCP server** | Testing | 4 hours | All 4 tools, error cases |
| 3.5 | **Write unit tests for database package** | Testing | 2 hours | Client initialization, seed script |
| 3.6 | **Create test fixtures** | Testing | 2 hours | `tests/fixtures/resources.json`, mock data |
| 3.7 | **Set up coverage thresholds** | Testing | 1 hour | `jest.config.ts` |
| 3.8 | **Add @testing-library/react for dashboard** | Testing | 4 hours | Component tests, action tests |
| 3.9 | **Add CI test step** | DevOps | 1 hour | Update `.github/workflows/ci.yml` |

**Total:** ~26 hours

---

## Phase 4: Architecture & Performance (Week 4)

### 🟡 Medium Priority

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 4.1 | **Implement knowledge base cache** | Performance | 3 hours | Singleton + LRU in core package |
| 4.2 | **Build inverted keyword index** | Performance | 4 hours | Pre-index resources at load for O(1) matching |
| 4.3 | **Parallelize agent scoring** | Performance | 2 hours | `Promise.all` for independent agents |
| 4.4 | **Add agent registry/factory pattern** | Architecture | 3 hours | `packages/recommendation-engine/src/agents/registry.ts` |
| 4.5 | **Create Dockerfile and docker-compose.yml** | DevOps | 4 hours | Root Docker infrastructure |
| 4.6 | **Add Dependabot configuration** | DevOps | 30 min | `.github/dependabot.yml` |
| 4.7 | **Implement proper error type hierarchy** | Architecture | 3 hours | Custom error classes for MCP |
| 4.8 | **Add rate limiting to dashboard server actions** | Security | 2 hours | Next.js middleware |

**Total:** ~21 hours

---

## Phase 5: Features (Week 5)

### 🟡 Medium Priority

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 5.1 | **Implement real internet research** | Feature | 8 hours | Replace simulated data, add axios/playwright |
| 5.2 | **Implement real design review analysis** | Feature | 8 hours | Use Lighthouse or Puppeteer |
| 5.3 | **Implement remaining dashboard pages** | Feature | 16 hours | Search, Recommendations, Prompt Generator, etc. |
| 5.4 | **Add database migration scripts** | Feature | 4 hours | Production database setup |
| 5.5 | **Implement proper server action serialization** | Feature | 2 hours | Custom serializer instead of JSON hack |

**Total:** ~38 hours

---

## Phase 6: Documentation (Week 6)

### 🟡 Medium Priority

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 6.1 | **Trim README to 300 lines** | Docs | 2 hours | Move detail to docs/ |
| 6.2 | **Add badges to README** | Docs | 1 hour | CI, coverage, license, version |
| 6.3 | **Add table of contents to README** | Docs | 30 min | |
| 6.4 | **Create ROADMAP.md** | Docs | 2 hours | Public roadmap |
| 6.5 | **Add JSDoc to all public APIs** | Docs | 4 hours | Core types, interfaces, methods |
| 6.6 | **Create issue templates** | Docs | 1 hour | `.github/ISSUE_TEMPLATE/` |
| 6.7 | **Create PR template** | Docs | 30 min | `.github/PULL_REQUEST_TEMPLATE.md` |
| 6.8 | **Create examples directory** | Docs | 2 hours | `examples/` with usage examples |
| 6.9 | **Add CODEOWNERS** | Docs | 15 min | `.github/CODEOWNERS` |

**Total:** ~13 hours

---

## Phase 7: Release & DevOps (Week 7)

### 🟢 Lower Priority

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 7.1 | **Set up semantic-release** | DevOps | 3 hours | Release automation |
| 7.2 | **Configure branch protection** | DevOps | 1 hour | GitHub branch rules |
| 7.3 | **Add CodeQL scanning** | Security | 1 hour | `.github/workflows/codeql.yml` |
| 7.4 | **Add gitleaks secret scanning** | Security | 1 hour | GitHub Action |
| 7.5 | **Add stale issue/PR management** | DevOps | 30 min | `.github/workflows/stale.yml` |
| 7.6 | **Publish to npm** | Release | 2 hours | `@ui-architect/*` packages |
| 7.7 | **Set up GitHub Pages for docs** | Docs | 2 hours | Documentation site |
| 7.8 | **Add .editorconfig** | DevOps | 15 min | Cross-IDE consistency |

**Total:** ~11 hours

---

## Phase 8: Polish & Community (Week 8)

### 🟢 Nice to Have

| # | Task | Area | Est. Time | Details |
|---|------|------|-----------|---------|
| 8.1 | **Set up GitHub Discussions** | Community | 1 hour | Enable discussions |
| 8.2 | **Create GitHub Wiki** | Docs | 4 hours | Additional documentation |
| 8.3 | **Add contributor recognition** | Community | 1 hour | ALL-CONTRIBUTORS |
| 8.4 | **Performance profiling** | Performance | 4 hours | Benchmark and optimize |
| 8.5 | **Add CI/CD for VS Code extension** | DevOps | 4 hours | `.vsix` publishing |
| 8.6 | **Add end-to-end tests** | Testing | 8 hours | Playwright setup |
| 8.7 | **Create video demo** | Community | 4 hours | Screencast of features |
| 8.8 | **Security hardening pass** | Security | 4 hours | Full penetration testing |

**Total:** ~30 hours

---

## Summary Timeline

```
Week 1  ████████░░░░░░░░░░░░  Phase 0-1: Emergency + Foundation (23 hrs)
Week 2  ██████████░░░░░░░░░░  Phase 2: Code Quality (16 hrs)
Week 3  ██████████████░░░░░░  Phase 3: Testing (26 hrs)
Week 4  ██████████████░░░░░░  Phase 4: Architecture (21 hrs)
Week 5  ████████████████████  Phase 5: Features (38 hrs)
Week 6  ████████░░░░░░░░░░░░  Phase 6: Documentation (13 hrs)
Week 7  ██████░░░░░░░░░░░░░░  Phase 7: Release (11 hrs)
Week 8  ██████████████░░░░░░  Phase 8: Polish (30 hrs)

Total: ~178 hours (8 weeks)
```

## Critical Path

The tasks that MUST be completed first (blocking everything else):

```
LICENSE → CI Pipeline → Test Framework → Unit Tests
    ↓
CONTRIBUTING.md → Issue/PR Templates
    ↓
Security Fixes (credentials, validation, headers)
    ↓
Code Quality (lint, format, types)
    ↓
Architecture (cache, factory, docker)
    ↓
Features → Docs → Release
```

## Effort Distribution

| Category | Hours | Percentage |
|----------|-------|------------|
| Security | 12 | 7% |
| Testing | 35 | 20% |
| Code Quality | 20 | 11% |
| Architecture | 15 | 8% |
| Features | 38 | 21% |
| Documentation | 20 | 11% |
| DevOps | 20 | 11% |
| Community | 18 | 10% |
| **Total** | **178** | **100%** |

## Quick Wins (Can Be Done in 1 Day)

These tasks provide maximum impact for minimal effort:

1. ✅ Add LICENSE file (15 min)
2. ✅ Remove .env from git (1 hour)
3. ✅ Add .env.example (15 min)
4. ✅ Add CONTRIBUTING.md (2 hours)
5. ✅ Add CHANGELOG.md (1 hour)
6. ✅ Add SECURITY.md (1 hour)
7. ✅ Add .nvmrc (5 min)
8. ✅ Add Prettier config (15 min)
9. ✅ Add Dependabot config (30 min)
10. ✅ Add issue/PR templates (1.5 hours)

**Total quick wins: ~8 hours**

## Target State After Roadmap

After completing this roadmap:

| Dimension | Current | Target | Improvement |
|-----------|---------|--------|-------------|
| Architecture | 65 | 85 | +20 |
| Security | 45 | 80 | +35 |
| Code Quality | 65 | 85 | +20 |
| Documentation | 45 | 80 | +35 |
| Testing | 30 | 75 | +45 |
| DevOps | 10 | 75 | +65 |
| Open Source | 25 | 85 | +60 |
| **Overall** | **46** | **81** | **+35** |

A world-class open-source project ready for community contributions.
