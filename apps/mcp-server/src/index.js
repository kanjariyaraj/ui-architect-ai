"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const recommendation_engine_1 = require("@ui-architect/recommendation-engine");
const core_1 = require("@ui-architect/core");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
// Resolve database path (fallback)
const DB_PATH = path.resolve(process.cwd(), "../../phase_1_research/unified_knowledge.json");
// Instantiate Recommendation Engine with local json database path
const engine = new recommendation_engine_1.RecommendationEngine(DB_PATH);
// Helper function to read raw resources (for simple search tools)
function getRawResources() {
    try {
        if (fs.existsSync(DB_PATH)) {
            const data = fs.readFileSync(DB_PATH, 'utf8');
            return JSON.parse(data);
        }
    }
    catch (err) {
        core_1.logger.error("Error reading JSON database:", err);
    }
    return [];
}
// Instantiate the MCP Server
const server = new index_js_1.Server({
    name: "ui-architect-mcp",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Register tools definitions
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "recommend_design",
                description: "Evaluates a design prompt and returns a complete recommended UI stack (components, animations, icons, typography, colors).",
                inputSchema: {
                    type: "object",
                    properties: {
                        prompt: {
                            type: "string",
                            description: "The design prompt describing the project (e.g. 'Create premium SaaS dashboard')."
                        }
                    },
                    required: ["prompt"]
                }
            },
            {
                name: "find_components",
                description: "Searches the directory for UI Component Libraries matching a specific query.",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Keyword to search for."
                        }
                    },
                    required: ["query"]
                }
            },
            {
                name: "find_animations",
                description: "Searches the directory for motion and animation libraries matching a specific query.",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Keyword to search for."
                        }
                    },
                    required: ["query"]
                }
            },
            {
                name: "find_icons",
                description: "Searches the directory for SVG or font icon libraries matching a specific query.",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Keyword to search for."
                        }
                    },
                    required: ["query"]
                }
            },
            {
                name: "find_typography",
                description: "Searches the directory for typography, font foundries, or design variables matching a specific query.",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Keyword to search for."
                        }
                    },
                    required: ["query"]
                }
            },
            {
                name: "find_mobile_ui",
                description: "Searches the directory for Mobile UI resources and kits matching a specific query.",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Keyword to search for."
                        }
                    },
                    required: ["query"]
                }
            },
            {
                name: "find_inspiration",
                description: "Searches the directory for live websites and design showcases matching a specific query.",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Keyword to search for."
                        }
                    },
                    required: ["query"]
                }
            }
        ]
    };
});
// Handle tools execution
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "recommend_design": {
                const prompt = args?.prompt;
                if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
                    throw new Error("Missing or invalid 'prompt' argument.");
                }
                const recommendations = engine.generateRecommendations(prompt);
                // Format exactly as requested: {"components": [], "animations": [], "icons": [], "typography": [], "colors": []}
                const responseData = {
                    components: recommendations.components,
                    animations: recommendations.animations,
                    icons: recommendations.icons,
                    typography: recommendations.typography,
                    colors: recommendations.colors
                };
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(responseData, null, 2)
                        }
                    ]
                };
            }
            case "find_components":
            case "find_animations":
            case "find_icons":
            case "find_typography":
            case "find_mobile_ui":
            case "find_inspiration": {
                const query = args?.query;
                if (!query || typeof query !== "string" || query.trim() === "") {
                    throw new Error("Missing or invalid 'query' argument.");
                }
                const normalizedQuery = query.toLowerCase();
                // Map tool to database category keywords
                const categoryMap = {
                    find_components: ["component", "ui kit", "web ui frameworks"],
                    find_animations: ["animation", "motion"],
                    find_icons: ["icon"],
                    find_typography: ["typography", "fonts"],
                    find_mobile_ui: ["mobile app design", "mobile ui"],
                    find_inspiration: ["inspiration", "galleries", "resource hubs"]
                };
                const targetCategories = categoryMap[name];
                const allResources = getRawResources();
                const matches = allResources.filter((res) => {
                    const category = res.category.toLowerCase();
                    const categoryMatch = targetCategories.some(cat => category.includes(cat));
                    if (!categoryMatch)
                        return false;
                    const textMatch = res.name.toLowerCase().includes(normalizedQuery) ||
                        res.description.toLowerCase().includes(normalizedQuery);
                    return textMatch;
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(matches, null, 2)
                        }
                    ]
                };
            }
            default:
                throw new Error(`Tool not found: ${name}`);
        }
    }
    catch (error) {
        core_1.logger.error(`Error executing tool ${name}:`, error);
        return {
            isError: true,
            content: [
                {
                    type: "text",
                    text: JSON.stringify({ error: error.message || "An unknown error occurred." })
                }
            ]
        };
    }
});
// Start the server using stdio transport
async function run() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    core_1.logger.info("UI Architect MCP Server successfully started in Stdio mode.");
}
run().catch((error) => {
    core_1.logger.error("Failed to start UI Architect MCP Server:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map