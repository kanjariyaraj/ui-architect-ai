# VS Code Extension Architecture: UI Architect AI

## 1. Overview
The UI Architect AI VS Code extension provides real-time design intelligence directly within the editor. It connects to the local MCP server to fetch recommendations and provides a sidebar for quick discovery.

## 2. Core Components

### 2.1 Sidebar Provider
- **Purpose:** Displays the design intelligence dashboard in the VS Code Activity Bar.
- **Features:** Category filtering, search bar, and "Copy to Cursor" buttons.
- **Tech:** Svelte or React (via WebviewViewProvider).

### 2.2 Command Palette Integration
- `ui-architect.recommend`: Opens a prompt input to get a full design stack.
- `ui-architect.search`: Quick search for specific components/animations.
- `ui-architect.connect-mcp`: Configures the MCP server endpoint.

### 2.3 Local Cache
- **Storage:** `context.globalState`.
- **Purpose:** Stores the last 50 recommendations and common resources for offline access.

### 2.4 MCP Client
- Uses JSON-RPC over Stdio to communicate with the existing `ui-architect-mcp` server.

## 3. Workflow
1. User triggers `ui-architect.recommend` or types in Sidebar.
2. Extension sends request to MCP Server.
3. MCP Server runs Multi-Agent Architecture (Phase 5 logic).
4. Results are displayed in the Sidebar or via QuickPick.
5. User clicks a resource, and the extension copies the URL or relevant prompt to the clipboard.

## 4. Security
- No API keys stored in cleartext (use `vscode.secrets` if needed later).
- Sandbox-based Webview implementation.
