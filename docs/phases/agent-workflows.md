# Agent Workflows: Step-by-Step Execution Flows

This document details the step-by-step workflow for each agent in the Multi-Agent Architecture.

---

## 1. Design Architect Agent (Orchestrator)

```mermaid
sequenceDiagram
    participant MCP as MCP Server
    participant DA as Design Architect
    participant Agents as Sub-Agents (×7)
    
    MCP->>DA: execute(prompt, resources)
    DA->>DA: Parse intent (frameworks, styles, use cases)
    DA->>Agents: Dispatch AgentInput to all 7 agents
    Agents-->>DA: Return AgentOutput[]
    DA->>DA: Merge, deduplicate, sort by score
    DA-->>MCP: Return unified RecommendationStack
```

### Steps:
1. Receive raw prompt from MCP tool call
2. Extract intent keywords (frameworks, visual styles, use cases)
3. Build `AgentInput` with parsed keywords + full resource database
4. Execute all 7 sub-agents with the same input
5. Collect all `AgentOutput` results
6. Merge outputs into a single `RecommendationStack`
7. Deduplicate across categories (same resource shouldn't appear twice)
8. Return final sorted stack to MCP

---

## 2. Specialist Agent Workflow (Common Pattern)

All 7 specialist agents follow the same general workflow:

1. **Filter** — Select resources whose category matches the agent's domain
2. **Score** — Apply domain-specific scoring heuristics + keyword matching
3. **Rank** — Sort by descending score
4. **Limit** — Return top N results (default: 5)

### Domain-Specific Scoring Bonuses

| Agent | Bonus Criteria |
|:------|:---------------|
| Component | Framework match (+10), has playground (+5), is accessible (+8) |
| Animation | Engine match (+10), physics-based (+5), trigger type match (+5) |
| Typography | Font type match (+8), variable font (+5), self-hosted (+3) |
| Color | WCAG compliant (+10), palette type match (+8) |
| Mobile UI | Platform match (+10), screen type match (+8) |
| Trend | Style keyword match (+15), recency bonus (+5) |
| Resource Research | Broad keyword match across all fields (+2 per match) |

---

## 3. Trend Agent Workflow (Specialized)

The Trend Agent has a unique detection step:

1. **Style Detection** — Scan prompt for trending style keywords
2. **Cross-Category Search** — Search across ALL categories (not domain-limited)
3. **Recency Boost** — Favor resources with descriptions mentioning "2024", "2025", "2026", "new", "latest"
4. **Return** — Top trending resources that align with detected styles
