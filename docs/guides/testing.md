# Testing Guide

This document covers the automated test suites, MCP validation, and resource data checks for **UI Architect AI**.

---

## 1. Automated tests

```bash
npm test                                    # Vitest: 6 files, 38 tests
npm run typecheck                           # TypeScript across every workspace
npm run resources:lint                      # Resource schema, URL, duplicate, taxonomy checks
```

The root Vitest suite covers:

- Recommendation scoring, confidence, reasons, and determinism
- Orchestrator routing and category deduplication
- MCP tool input validation
- Design-review `unavailable` behavior and provider registration
- Research agent output
- Resource data integrity and taxonomy mapping

---

## 2. MCP integration verification

`apps/mcp-server/src/test-client.ts` starts the server over stdio and checks:

1. **Handshake validation:** initialization negotiation over standard I/O.
2. **Tool listing:** all four tools are registered (`recommend_design`, `analyze_design`, `find_components`, `get_latest_audit`).
3. **Invalid input handling:** missing or empty arguments return a structured error (`isError: true`).
4. **Payload shape:** `recommend_design` returns the expected recommendation buckets.

```bash
npx tsx apps/mcp-server/src/test-client.ts
```

---

## 3. Manual JSON-RPC check

```bash
node apps/mcp-server/dist/index.js
```

Then paste:

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "recommend_design",
    "arguments": {
      "prompt": "Create a premium SaaS dashboard"
    }
  },
  "id": 1
}
```

You should receive a response containing components, animations, typography, icons, and colors.

---

## 4. Resource link health

```bash
npm run resources:health                    # All resources
npm run resources:health -- --limit 50      # Sample
```

The health check uses concurrent HTTP requests, follows redirects, and writes `reports/resource-health.md`.
