# Model Context Protocol (MCP) Integration Specification

This document details the implementation parameters, transports, and capabilities used for the **UI Architect AI** MCP server.

---

## 1. Protocol Architecture

The Model Context Protocol (MCP) facilitates context exchange between local clients (like Cursor or Claude Code) and the Design Intelligence recommendations engine.

```mermaid
sequenceDiagram
    participant Client as LLM Client (Cursor / Claude Code)
    participant Server as MCP Server (Stdio)
    participant Engine as Recommendation Engine
    
    Client->>Server: initialize (Handshake)
    Server-->>Client: initialize response (Tools Capability)
    Client->>Server: tools/list (List capabilities)
    Server-->>Client: list output (recommend_design, find_components, ...)
    Client->>Server: tools/call (name="recommend_design", arguments={prompt})
    Server->>Engine: generateRecommendations(prompt)
    Engine-->>Server: return stack
    Server-->>Client: return tool result content
```

---

## 2. Server Configuration

*   **SDK Used:** Official `@modelcontextprotocol/sdk` (v1.0.1+).
*   **Transport Mechanism:** Standard Input/Output (Stdio) transport (`StdioServerTransport`). All log traces are directed to `stderr` to avoid corrupting the JSON-RPC channel on `stdout`.
*   **JSON-RPC Version:** 2.0.
