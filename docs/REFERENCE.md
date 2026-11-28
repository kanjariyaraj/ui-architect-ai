# Reference

Detailed reference material for **UI Architect AI**. For the project overview and quick start, see the [README](../README.md).

## Contents

- [Recommendation engine](#recommendation-engine)
- [Research agent and auto discovery](#research-agent-and-auto-discovery)
- [Design review AI](#design-review-ai)
- [Database schema](#database-schema)
- [Configuration](#configuration)
- [Project phases](#project-phases)
- [Security](#security)

---

## Recommendation engine

The engine scores every resource against the prompt, then merges the output of nine specialist agents through the `DesignArchitectAgent` orchestrator.

### Scoring weights

```text
totalScore = 0.50 * intentMatch
           + 0.25 * quality
           + 0.15 * popularity
           + 0.10 * accessibility
```

| Component | Signals |
| --- | --- |
| **intentMatch** | Prompt keyword/token overlap (with synonym expansion), framework match, style match, use-case match, and agent-specific domain bonuses. |
| **quality** | Baseline score plus signals such as accessibility/WCAG, performance, responsive support, and documentation. Capped at 100. |
| **popularity** | Baseline score plus signals such as "popular", "standard", "tailwind", and "shadcn". Capped at 100. |
| **accessibility** | Explicit accessibility/WCAG signals in the resource metadata and description. |

Each result also exposes `confidence`, human-readable `reasons`, and a per-component `breakdown` so rankings are explainable.

### Specialist agents

| Agent | Domain | Example bonuses |
| --- | --- | --- |
| `ComponentAgent` | Components, UI kits | Framework match, playground, accessible |
| `AnimationAgent` | Animations, motion | Physics-based motion |
| `TypographyAgent` | Fonts, typography | Variable fonts, open-source/self-hosted |
| `ColorAgent` | Colors, gradients | WCAG contrast |
| `IconAgent` | Icons | SVG, open-source |
| `MobileUIAgent` | iOS, Android, Flutter, React Native | Platform match |
| `InspirationAgent` | Galleries, showcases | Gallery/showcase signals |
| `TrendAgent` | All resources | Recency and trend keywords |
| `ResourceResearchAgent` | All resources | Broad keyword coverage |

`DesignArchitectAgent` routes categories into the recommendation stack, drops unknown categories instead of polluting a bucket, and deduplicates merged results.

### Developer levels

| Level | Behavior |
| --- | --- |
| **Beginner** | Bonuses for "simple", "easy", "starter"; penalties for "advanced", "complex". |
| **Intermediate** | Neutral; standard professional stacks. |
| **Advanced** | Bonuses for "customizable", "3D", "physics-based", "complex"; penalties for "simple". |

---

## Research agent and auto discovery

### Research agent

The discovery engine reads the knowledge base, scans configured sources, deduplicates by URL and name, and writes four Markdown reports:

| Report | Content |
| --- | --- |
| `research-report.md` | Summary statistics of the scan |
| `new-resources.md` | Newly discovered resources with metadata |
| `duplicate-report.md` | Duplicates matched by name or URL |
| `gap-analysis.md` | Category coverage counts and missing areas |

```bash
npm run dev --workspace=@ui-architect/research-agent
```

### Auto discovery

Cron-based maintenance for freshness and link integrity:

| Schedule | Time | Actions |
| --- | --- | --- |
| Daily | 00:00 | Research scan |
| Weekly | Sunday 01:00 | Research scan + dead-link validation (HTTP HEAD) |
| Monthly | 1st 02:00 | Research scan + link validation + trend-based score refresh |

```bash
npx tsx apps/auto-discovery/src/index.ts start
npx tsx apps/auto-discovery/src/index.ts run --mode daily
npx tsx apps/auto-discovery/src/index.ts run --mode weekly
npx tsx apps/auto-discovery/src/index.ts run --mode monthly
```

---

## Design review AI

The design review engine does **not** fabricate visual scores. Visual analysis requires a registered `VisionProvider`. Without one, `analyze()` returns an explicit `unavailable` result with a null score set and an accessibility checklist.

```typescript
import { DesignReviewEngine, VisionProvider } from '@ui-architect/design-review-ai';

const engine = new DesignReviewEngine();

const provider: VisionProvider = {
  name: 'my-vision-backend',
  async analyze(input) {
    // call your vision model here
    return {
      overallScore: 82,
      accessibilityScore: 74,
      visualQualityScore: 85,
      issues: [],
      suggestions: [],
    };
  },
};

engine.registerVisionProvider(provider);

const result = await engine.analyze({ type: 'url', value: 'https://example.com' });
// result.analysisType === 'vision'
```

Without a provider:

```typescript
const result = await engine.analyze({ type: 'url', value: 'https://example.com' });
// result.analysisType === 'unavailable'
// result.overallScore === null
// result.suggestions === accessibility checklist
```

```bash
npm run dev --workspace=@ui-architect/design-review-ai
```

---

## Database schema

The optional PostgreSQL layer uses a **hybrid extending-table architecture**: one core `Resource` table plus 1:1 extension tables per design category. The JSON knowledge base remains the default runtime source; Prisma is optional.

### Core tables

| Table | Key fields |
| --- | --- |
| `Resource` | `id` (UUID PK), `name`, `description`, `url`, `popularity`, `score`, `useCases[]`, `categoryId` (FK) |
| `Category` | `id` (UUID PK), `name` (unique), `description?` |
| `Tag` | `id` (UUID PK), `name` (unique); many-to-many with `Resource` |

### Extension tables (1:1 with `Resource`)

| Table | Specialty fields |
| --- | --- |
| `Component` | `frameworks[]`, `isResponsive`, `isAccessible`, `hasPlayground`, `codeSnippet`, `dependencies[]` |
| `Library` | `packageManager`, `installCommand`, `license`, `githubStars`, `bundleSizeKb`, `repoUrl` |
| `Animation` | `engine`, `isPhysicsBased`, `triggerType`, `durationMs`, `easing` |
| `Icon` | `formats[]`, `iconCount`, `styles[]`, `isCustomizable` |
| `Typography` | `fontType`, `designer`, `isVariable`, `licensing`, `isSelfHosted` |
| `ColorPalette` | `hexCodes[]`, `contrastRatio`, `isWCAGCompliant`, `paletteType` |
| `MobileUI` | `platforms[]`, `screenType`, `deviceMockUrl`, `userFlowSteps[]` |
| `Inspiration` | `submittedBy`, `inspirationUrl`, `screenshotUrl`, `stylesDetected[]` |

```bash
npx tsx packages/database/src/seed.ts
```

See [database design](architecture/database-design.md) and the [ER diagram](architecture/er-diagram.mermaid).

---

## Configuration

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | For Prisma only | — | PostgreSQL connection string |
| `UI_ARCHITECT_DB_PATH` | No | `data/knowledge-base.json` | Custom path to the knowledge base JSON |

---

## Project phases

| Phase | Component | Status |
| --- | --- | --- |
| 1–2 | Infrastructure, database and schema | Complete |
| 3 | Recommendation logic | Complete |
| 4 | MCP server | Complete |
| 5 | Multi-agent hub — 9 agents + orchestrator | Complete |
| 6 | Automated research and deduplication | Complete |
| 7 | Next.js web dashboard | Complete |
| 8 | VS Code / Cursor integration | Complete |
| 9 | Terminal CLI (`uia`) | Complete |
| 10 | Maintenance and link health | Complete |
| 11 | Visual scoring and accessibility review | Complete |
| 12 | Intelligence network and developer personalization | Complete |

---

## Security

| Control | Detail |
| --- | --- |
| No hardcoded secrets | Credentials are environment-variable based |
| XSS protection | VS Code webviews use a CSP with nonce-based scripts and `textContent` instead of `innerHTML` |
| Sandboxed webviews | Extension webviews run in sandboxed iframes without Node access |
| Stdio-only MCP | The MCP server communicates over stdin/stdout with no exposed network listener |
| Strict TypeScript | Strict mode is enabled across all applications and packages |

Report vulnerabilities privately through the repository security policy.
