# Agent Architecture: Multi-Agent Design Intelligence System

This document details the architectural design, communication protocol, and orchestration flow for the 8-agent system powering UI Architect AI.

---

## 1. Architecture Overview

The multi-agent system follows a **hub-and-spoke orchestration pattern**. The **Design Architect Agent** acts as the central orchestrator, delegating specialized sub-tasks to 7 domain-specific agents and merging their outputs.

```mermaid
graph TD
    User["User Prompt"] --> MCP["MCP Server"]
    MCP --> DA["Design Architect Agent<br/>(Orchestrator)"]
    DA --> RR["Resource Research Agent"]
    DA --> CA["Component Agent"]
    DA --> AA["Animation Agent"]
    DA --> TA["Typography Agent"]
    DA --> CO["Color Agent"]
    DA --> MU["Mobile UI Agent"]
    DA --> TR["Trend Agent"]
    RR --> DA
    CA --> DA
    AA --> DA
    TA --> DA
    CO --> DA
    MU --> DA
    TR --> DA
    DA --> MCP
    MCP --> User
```

---

## 2. Shared Interface Contract

Every agent implements the same `Agent` interface:

```typescript
interface Agent {
  name: string;
  execute(input: AgentInput): AgentOutput;
}
```

*   **`AgentInput`**: Contains the raw user prompt, parsed keywords (frameworks, styles, use cases), and the full resource database.
*   **`AgentOutput`**: Contains a list of scored `RecommendationResult` items filtered to the agent's domain.

---

## 3. Agent Roles & Responsibilities

| Agent | Domain | Responsibilities |
|:------|:-------|:-----------------|
| **Design Architect** | Orchestration | Parses prompt intent, dispatches to sub-agents, merges and deduplicates results |
| **Resource Research** | Discovery | Broad keyword search across all categories, surfaces top-level matches |
| **Component** | UI Libraries | Filters and ranks component libraries (React, Vue, Tailwind, etc.) |
| **Animation** | Motion & Effects | Evaluates animation engines (GSAP, Framer Motion, CSS, etc.) |
| **Typography** | Fonts & Type | Scores font stacks by readability, variable support, and licensing |
| **Color** | Palettes & Gradients | Filters color tools by WCAG compliance, palette type, and harmony |
| **Mobile UI** | Mobile Platforms | Searches iOS/Android/Flutter/React Native kits and flows |
| **Trend** | Design Patterns | Detects trending styles (glassmorphism, bento grid, dark mode, etc.) |

---

## 4. Communication Protocol

1. **No direct agent-to-agent communication.** All data flows through the Design Architect orchestrator.
2. **Shared immutable input.** Every agent receives the same `AgentInput` object; no agent mutates it.
3. **Independent execution.** Each agent can be instantiated and tested in complete isolation.
4. **Deterministic output.** Given the same input and database, every agent produces identical output.
