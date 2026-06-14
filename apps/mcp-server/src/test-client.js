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
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
function runClientTest() {
    console.log("Starting MCP Server Integration Tests...");
    const serverPath = path.resolve(__dirname, './index.js');
    console.log(`Spawning server process: node ${serverPath}`);
    // Spawn the server process
    const server = (0, child_process_1.spawn)('node', [serverPath], {
        cwd: path.resolve(__dirname, '../..'),
        env: { ...process.env, NODE_ENV: 'test' }
    });
    let hasErrors = false;
    let receivedHandshakeResponse = false;
    let receivedToolCallResponse = false;
    let receivedErrorResponse = false;
    // Listen to standard error logs
    server.stderr.on('data', (data) => {
        console.log(`[Server Log stderr]: ${data.toString().trim()}`);
    });
    // Listen to standard out JSON-RPC responses
    server.stdout.on('data', (data) => {
        const rawOutput = data.toString().trim();
        console.log(`\n[Server Response stdout]:\n${rawOutput}\n`);
        try {
            // Sometimes multiple JSON objects are outputted, parse the lines
            const payloads = rawOutput.split('\n').filter(Boolean);
            for (const rawPayload of payloads) {
                const payload = JSON.parse(rawPayload);
                // Assert initialization response
                if (payload.id === 1 && payload.result && payload.result.protocolVersion) {
                    console.log("✅ PASS: Handshake handshake completed successfully.");
                    receivedHandshakeResponse = true;
                    // Send tools call command
                    sendToolCall();
                }
                // Assert recommend_design tool call result
                if (payload.id === 2 && payload.result && payload.result.content) {
                    const contentText = payload.result.content[0].text;
                    const contentObj = JSON.parse(contentText);
                    // Assert expected category properties
                    if (contentObj.components &&
                        contentObj.animations &&
                        contentObj.icons &&
                        contentObj.typography &&
                        contentObj.colors) {
                        console.log("✅ PASS: Tool recommend_design output contains all required category fields.");
                        receivedToolCallResponse = true;
                    }
                    else {
                        console.error("❌ FAIL: Tool output missing required categories:", contentObj);
                        hasErrors = true;
                    }
                    // Send invalid prompt call
                    sendInvalidToolCall();
                }
                // Assert error handling
                if (payload.id === 3) {
                    const result = payload.result;
                    if (result && result.isError && result.content) {
                        const errText = JSON.parse(result.content[0].text);
                        if (errText.error && errText.error.includes("Missing or invalid")) {
                            console.log("✅ PASS: Tool error handling and input validation succeeded.");
                            receivedErrorResponse = true;
                        }
                        else {
                            console.error("❌ FAIL: Unexpected error response payload:", errText);
                            hasErrors = true;
                        }
                    }
                    else {
                        console.error("❌ FAIL: Expected error block for invalid prompt argument.");
                        hasErrors = true;
                    }
                    // Finish tests
                    finishTests();
                }
            }
        }
        catch (e) {
            console.error("❌ FAIL: Failed to parse JSON-RPC payload:", e.message);
            hasErrors = true;
            finishTests();
        }
    });
    // Send initialization handshake
    const initRequest = {
        jsonrpc: "2.0",
        method: "initialize",
        params: {
            protocolVersion: "2024-11-05",
            capabilities: {},
            clientInfo: { name: "test-client", version: "1.0.0" }
        },
        id: 1
    };
    server.stdin.write(JSON.stringify(initRequest) + '\n');
    function sendToolCall() {
        console.log("Sending recommend_design tool call request...");
        const toolRequest = {
            jsonrpc: "2.0",
            method: "tools/call",
            params: {
                name: "recommend_design",
                arguments: {
                    prompt: "Create premium SaaS dashboard"
                }
            },
            id: 2
        };
        server.stdin.write(JSON.stringify(toolRequest) + '\n');
    }
    function sendInvalidToolCall() {
        console.log("Sending invalid recommend_design tool call request...");
        const toolRequest = {
            jsonrpc: "2.0",
            method: "tools/call",
            params: {
                name: "recommend_design",
                arguments: {
                    prompt: "" // empty prompt to trigger validation error
                }
            },
            id: 3
        };
        server.stdin.write(JSON.stringify(toolRequest) + '\n');
    }
    function finishTests() {
        server.kill();
        console.log("\n--- Verification Summary ---");
        console.log(`Handshake OK: ${receivedHandshakeResponse}`);
        console.log(`Tool Call OK: ${receivedToolCallResponse}`);
        console.log(`Error Handling OK: ${receivedErrorResponse}`);
        if (hasErrors || !receivedHandshakeResponse || !receivedToolCallResponse || !receivedErrorResponse) {
            console.error("\n❌ MCP Server Verification Failed.");
            process.exit(1);
        }
        else {
            console.log("\n🚀 All MCP Server Integration Tests Completed Successfully!");
            process.exit(0);
        }
    }
    // Set timeout to prevent hanging tests
    setTimeout(() => {
        console.error("❌ FAIL: Integration tests timed out after 10 seconds.");
        server.kill();
        process.exit(1);
    }, 10000);
}
runClientTest();
//# sourceMappingURL=test-client.js.map