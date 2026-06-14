# Testing Specification: MCP Validation

This document outlines the testing strategies, validation scripts, and error recovery test coverage for the **UI Architect AI** MCP server.

---

## 1. Automated Integration Verification

We verify the MCP connection protocol using a dedicated mock client script `apps/mcp-server/src/test-client.ts`. It executes the following checks:

1.  **Handshake Validation:** Establishes standard I/O pipes and executes the initialization negotiation.
2.  **Tool Listing Registration:** Queries `ListToolsRequestSchema` to verify all 7 tools are listed.
3.  **Invalid Schema Handling:** Asserts that invoking `recommend_design` with empty or missing prompt params triggers a structured error message (`isError: true`).
4.  **Data Schema Assertion:** Validates that the payload structure returned by `recommend_design` contains exactly the expected properties.

---

## 2. Manual CLI Verification

To test the server manually in standard I/O mode, you can pipe JSON-RPC requests directly to stdin:

```bash
# Execute recommend_design manually
node apps/mcp-server/dist/index.js
```
Then paste the following JSON payload into the terminal:
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "recommend_design",
    "arguments": {
      "prompt": "Create premium SaaS dashboard"
    }
  },
  "id": 1
}
```
You should see a formatted response printed to stdout containing the recommended components, animations, typography, icons, and colors.
