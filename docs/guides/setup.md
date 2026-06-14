# Comprehensive Setup Guide: Installation & Connection

This guide provides exhaustive instructions for setting up the UI Architect AI monorepo and connecting it to various AI editors and CLI tools via the Model Context Protocol (MCP).

---

## 🏗 1. Local Monorepo Installation

### Prerequisites
- **Node.js:** v20 or higher
- **PostgreSQL:** A running instance (local or remote)
- **NPM:** v10 or higher (supports workspaces)

### Step-by-Step Build
```bash
# 1. Clone the repository (if not already done)
git clone <repository-url>
cd "desgin project"

# 2. Install all dependencies across all 10+ packages/apps
npm install

# 3. Compile TypeScript code to JavaScript
npm run build
```

---

## 🗄 2. Database Initialization (Prisma & PostgreSQL)

The system requires a PostgreSQL database to store resource metadata, scoring data, and research reports.

### 1. Configure Environment
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ui_architect_db"
```

### 2. Sync Schema
Navigate to the database package to initialize the schema:
```bash
cd packages/database
npx prisma generate
npx prisma db push
```

### 3. Verify Database
Run Prisma Studio to ensure the tables (`Resource`, `AgentScore`, etc.) are created:
```bash
npx prisma studio
```

---

## 🔌 3. MCP Connection Guide (Connecting AI Editors)

The UI Architect MCP server provides tools like `recommend_design`, `analyze_design`, and `find_components`.

### 🚀 Connection Settings for Specific Clients

| Client | Configuration Method | Command / Entry Point |
| :--- | :--- | :--- |
| **Cursor** | Settings -> Features -> MCP | `node "/path/to/apps/mcp-server/dist/index.js"` |
| **Claude Code** | Terminal Command | `claude mcp add ui-architect -- node "/path/to/apps/mcp-server/dist/index.js"` |
| **Gemini CLI** | Tool Integration | Use the `tools` config to point to the server executable. |
| **Antigravity CLI** | MCP Config File | Add to `mcpServers` in your local config. |
| **Roo Code / Cline** | `project.json` / MCP Settings | Add as a command-type server. |

### Configuration for Cursor (Detail)
Add a new MCP server in Cursor:
- **Name:** `UI-Architect`
- **Type:** `command`
- **Command:** `node "/home/raj/coding and devploement/desgin project /apps/mcp-server/dist/index.js"`

### Configuration for Gemini CLI
If you are using this server with the Gemini CLI agent:
```bash
gemini-cli mcp register ui-architect -- node "/home/raj/coding and devploement/desgin project /apps/mcp-server/dist/index.js"
```

---

## 💻 4. CLI Usage & Development Commands

The project includes a powerful CLI (`uia`) and various development scripts.

### 🛠 The `uia` CLI Tool
You can run the CLI directly for quick design intelligence.

**Basic Recommendation:**
```bash
npx tsx apps/cli/src/index.ts recommend "Modern Fintech App"
```

**Advanced Filtering:**
```bash
npx tsx apps/cli/src/index.ts recommend "SaaS Dashboard" --level beginner --category components
```

### 🧑‍💻 Workspace Development Commands
Use these commands to run specific components in development mode:

| Component | Command |
| :--- | :--- |
| **Web Dashboard** | `npm run dev --workspace=dashboard` |
| **Research Agent** | `npm run dev --workspace=@ui-architect/research-agent` |
| **Auto Discovery** | `npm run scan:daily --workspace=@ui-architect/auto-discovery` |
| **Visual Analysis** | `npm run dev --workspace=@ui-architect/design-review-ai` |
| **VS Code Ext.** | `cd apps/vscode-extension && npm run watch` |

---

## ✅ 5. Post-Setup Verification

Run the integration test suite to ensure everything is connected correctly:

```bash
# 1. Test the Recommendation Engine logic
npx tsx packages/recommendation-engine/tests/agents.test.ts

# 2. Test the MCP Server handshake
npx tsx apps/mcp-server/src/test-client.ts

# 3. Test the Research Agent output
npx tsx apps/research-agent/tests/research.test.ts
```

If all tests return `🚀 PASS`, your local design intelligence system is fully operational!
