// Remote (Cloudflare Workers) entry point for the noatmark agent tools
// MCP server. Serves the free tier over Streamable HTTP at /mcp.
//
// Paid tools (full datasets, x402) are added here once the operator sets
// the PAYTO wallet address as a Worker secret/var; see README.md.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createMcpHandler } from "agents/mcp";
import { registerTools } from "../src/tools.mjs";
import termsG from "../data/terms-sample.json";
import termsGenai from "../data/terms-genai-sample.json";

const DATASETS = {
  g: { label: "G検定 (G-test) term cards", terms: termsG, full_terms: 1183 },
  genai: { label: "生成AIパスポート term cards", terms: termsGenai, full_terms: 528 },
};

function createServer() {
  const server = new McpServer({ name: "noatmark-terms-mcp", version: "0.3.0" });
  registerTools(server, DATASETS);
  return server;
}

const mcpHandler = createMcpHandler(createServer);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      return mcpHandler(request, env, ctx);
    }
    if (url.pathname === "/") {
      return new Response(
        "noatmark agent tools MCP server\nEndpoint: /mcp (Streamable HTTP)\nCatalog: https://nori64.github.io/agent-readable-store/\n",
        { headers: { "content-type": "text/plain; charset=utf-8" } },
      );
    }
    return new Response("not found", { status: 404 });
  },
};
