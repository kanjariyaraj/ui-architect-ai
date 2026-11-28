import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { RecommendationEngine } from "@ui-architect/recommendation-engine";
import { DesignReviewEngine } from "@ui-architect/design-review-ai";
import { logger } from "@ui-architect/core";
import * as path from 'path';
import { recommend_design } from "./tools/recommend_design";
import { analyze_design } from "./tools/analyze_design";
import { find_components } from "./tools/find_components";
import { get_latest_audit } from "./tools/get_latest_audit";

// Resolve database path
const DB_PATH = process.env.UI_ARCHITECT_DB_PATH 
  || path.resolve(__dirname, "../../../data/knowledge-base.json");

// Instantiate Engines
const engine = new RecommendationEngine(DB_PATH);
const reviewEngine = new DesignReviewEngine();

const server = new Server(
  {
    name: "ui-architect-mcp",
    version: "2.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "recommend_design",
        description: "Evaluates a design prompt and returns a complete recommended UI stack.",
        inputSchema: {
          type: "object",
          properties: {
            prompt: { type: "string", description: "Design prompt (e.g. 'Create premium SaaS dashboard')." },
            developerLevel: { type: "string", enum: ["beginner", "intermediate", "advanced"], description: "The developer's experience level." }
          },
          required: ["prompt"]
        }
      },
      {
        name: "analyze_design",
        description:
          "Reviews a website URL or screenshot for design/accessibility concerns. Visual analysis requires a configured vision provider; without one, a structured 'unavailable' result with a checklist is returned instead of fabricated scores.",
        inputSchema: {
          type: "object",
          properties: {
            type: { type: "string", enum: ["url", "screenshot"] },
            value: { type: "string", description: "The URL or base64 screenshot data." }
          },
          required: ["type", "value"]
        }
      },
      {
        name: "find_components",
        description: "Searches for UI Component Libraries.",
        inputSchema: {
          type: "object",
          properties: { query: { type: "string" } },
          required: ["query"]
        }
      },
      {
        name: "get_latest_audit",
        description: "Returns the latest design ecosystem audit and gap analysis reports.",
        inputSchema: { type: "object", properties: {} }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case "recommend_design":
        return await recommend_design(engine, args);

      case "analyze_design":
        return await analyze_design(reviewEngine, args);

      case "find_components":
        return await find_components(DB_PATH, args);

      case "get_latest_audit":
        return await get_latest_audit();

      default:
        throw new Error(`Tool not found: ${name}`);
    }
  } catch (error: any) {
    logger.error(`Error executing tool ${name}:`, error);
    return {
      isError: true,
      content: [{ type: "text", text: JSON.stringify({ error: error.message || "An unknown error occurred." }) }]
    };
  }
});

async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("UI Architect MCP Server v2.0 started.");
}

run().catch((error) => {
  logger.error("Failed to start UI Architect MCP Server:", error);
  process.exit(1);
});
