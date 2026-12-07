// Test-only stdio server exposing ONLY the board tools, backed by an
// in-memory SQLite database (node:sqlite) behind a D1-shaped adapter.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { registerBoardTools } from "../src/board.mjs";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));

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
