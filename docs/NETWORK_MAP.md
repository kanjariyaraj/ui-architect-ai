# UI Architect AI - Design Intelligence Network Map

This document illustrates the final integrated architecture of the UI Architect AI system (Phase 12 Vision).

## 🌐 System Architecture

```mermaid
graph TD
    %% User Interfaces
    User[User] --> Dashboard[Web Dashboard (Phase 7)]
    User --> VSCode[VS Code Extension (Phase 8)]
    User --> CLI[CLI Tool (Phase 9)]
    
    %% AI Orchestration
    Dashboard --> ServerActions[Next.js Server Actions]
    VSCode --> MCPClient[MCP Client]
    CLI --> EngineLib[Recommendation Engine Lib]
    
    %% Core Intelligence (MCP Server)
    MCPClient --> MCPServer[MCP Server v2.0 (Phase 4/12)]
    ServerActions --> EngineLib
    
    %% Multi-Agent Network
    EngineLib --> ArchitectAgent[Design Architect Agent]
    ArchitectAgent --> Specialists[Specialist Agents x9 (Phase 5)]
    
    %% Maintenance & Discovery
    Discovery[Auto Discovery (Phase 10)] --> ResearchAgent[Research Agent (Phase 6)]
    ResearchAgent --> Internet[External Sources: 21st.dev, Magic UI, etc.]
    
    %% Visual Intelligence
    ReviewAI[Design Review AI (Phase 11)] --> VisionAdapter[Vision Analysis Engine]
    VisionAdapter --> ArchitectAgent
    
    %% Data Persistence
    Specialists --> Database[(Unified Knowledge Base)]
    ResearchAgent --> Database
```

## 🔌 Unified Access Points

### 1. For AI Coding Agents (Claude, Cursor, etc.)
Use the **MCP Server**.
- `recommend_design`: Get tailored stacks based on developer level.
- `analyze_design`: Get visual feedback on URLs/Screenshots.
- `get_latest_audit`: Check for design trends and gaps.

### 2. For Web Developers
Use the **Web Dashboard** or **CLI**.
- `dashboard.uiarchitect.ai`: Visual generation and discovery.
- `uia recommend ...`: Fast terminal-based lookup.

### 3. For Integrated Editing
Use the **VS Code Extension**.
- Sidebar discovery and command-palette recommendations.

## 🎯 Developer Level Personalization
- **Beginner:** Focuses on "Easy-to-use", "Simple", and "Starter" resources.
- **Intermediate:** Standard professional design stacks.
- **Advanced:** Focuses on "Customizable", "3D", "Physics-based", and "Complex" engines.
