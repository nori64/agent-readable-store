// noatmark agent tools MCP server — stdio entry point.
// Tool registrations live in ./tools.mjs (shared with the remote build).

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { registerTools } from "./tools.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const loadJson = (name) =>
  JSON.parse(readFileSync(join(here, "..", "data", name), "utf-8"));

const DATASETS = {
  g: {
    label: "G検定 (G-test) term cards",
    terms: loadJson(process.env.TERMS_FILE_G || "terms-sample.json"),
    full_terms: 1183,
  },
  genai: {
    label: "生成AIパスポート term cards",
    terms: loadJson("terms-genai-sample.json"),
    full_terms: 528,
  },
};

const server = new McpServer({ name: "noatmark-terms-mcp", version: "0.3.0" });
registerTools(server, DATASETS);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("noatmark-terms-mcp v0.3.0 ready (stdio)");
