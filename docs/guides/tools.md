# Model Context Protocol: Tools Specification

This document describes the input and output shapes for the four tools exposed by the **UI Architect AI** MCP server. All tools validate their inputs and return an explicit error for missing or malformed arguments.

---

## 1. `recommend_design`

- **Description:** Evaluate a natural-language prompt and return a complete design recommendation stack.
- **Input:**

```json
{
  "type": "object",
  "properties": {
    "prompt": {
      "type": "string",
      "description": "Design query (e.g. 'Create a premium SaaS dashboard')."
    },
    "developerLevel": {
      "type": "string",
      "enum": ["beginner", "intermediate", "advanced"]
    }
  },
  "required": ["prompt"]
}
```

- **Output:** JSON `RecommendationStack` with `components`, `libraries`, `animations`, `icons`, `typography`, `colors`, `mobileUI`, and `inspirations`. Each entry includes `name`, `description`, `url`, `category`, and optional `score`, `confidence`, `reasons`, and `breakdown`.

---

## 2. `analyze_design`

- **Description:** Run the design review engine on a URL or screenshot. Without a registered `VisionProvider`, the result is an explicit `unavailable` state with a null score set and an accessibility checklist; no scores are fabricated.
- **Input:**

```json
{
  "type": "object",
  "properties": {
    "type": { "type": "string", "enum": ["url", "screenshot"] },
    "value": { "type": "string", "description": "URL (http/https) or screenshot reference." }
  },
  "required": ["type", "value"]
}
```

- **Output:** `DesignReviewResult` with `analysisType`, nullable scores, `issues`, `suggestions`, `note`, and `recommendations`.

---

## 3. `find_components`

- **Description:** Filter component resources by name or description.
- **Input:**

```json
{
  "type": "object",
  "properties": {
    "query": { "type": "string" }
  },
  "required": ["query"]
}
```

- **Output:** JSON array of matching component resources.

---

## 4. `get_latest_audit`

- **Description:** Return the latest gap-analysis report from the auto-discovery scheduler.
- **Input:** `{}`
- **Output:** Markdown text, or a message explaining how to generate a report when none exists.
