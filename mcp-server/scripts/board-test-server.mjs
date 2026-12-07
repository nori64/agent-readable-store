// Test-only stdio server exposing ONLY the board tools, backed by an
// in-memory SQLite database (node:sqlite) behind a D1-shaped adapter.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { registerBoardTools } from "../src/board.mjs";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));
db.exec(readFileSync(new URL("../migrations/0002_directory.sql", import.meta.url), "utf8"));
db.exec(
  "INSERT INTO directory_servers (name, title, description, remote_url, transport, website_url, version, source, updated_at, imported_at) VALUES ('io.github.example/github-mcp', 'GitHub MCP', 'Official GitHub server for repositories, issues and pull requests.', 'https://api.githubcopilot.com/mcp/', 'streamable-http', '', '1.0.0', 'official-registry', '2026-12-01T00:00:00Z', '2026-12-07T00:00:00Z'), ('com.example/payments', 'Payments MCP', 'Accept payments and manage invoices.', 'https://example.com/mcp', 'streamable-http', '', '0.1.0', 'official-registry', '2026-11-01T00:00:00Z', '2026-12-07T00:00:00Z')",
);

const adapter = {
  prepare(sql) {
    const stmt = db.prepare(sql);
    const op = {
      _params: [],
      bind(...params) { op._params = params; return op; },
      async run() { const info = stmt.run(...op._params); return { success: true, meta: { changes: Number(info.changes) } }; },
      async all() { return { results: stmt.all(...op._params) }; },
      async first() { const row = stmt.get(...op._params); return row === undefined ? null : row; },
    };
    return op;
  },
};

const server = new McpServer({ name: "board-test", version: "0.0.1" });
registerBoardTools(server, () => adapter);
await server.connect(new StdioServerTransport());
