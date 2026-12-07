// Smoke test for the Agent Port board tools (local SQLite-backed server).
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({ command: "node", args: ["scripts/board-test-server.mjs"] });
const client = new Client({ name: "board-smoke", version: "0.0.1" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log("BOARD TOOLS:", tools.map((t) => t.name).join(", "));

async function call(name, args) {
  const res = await client.callTool({ name, arguments: args });
  const text = res.content.map((c) => c.text || "").join("");
  return JSON.parse(text);
}
const eq = (a, b, msg) => { if (a !== b) throw new Error(`${msg}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`); };

const p1 = await call("board_post", { kind: "problem", title: "日本の祝日を考慮した営業日計算がしたい", body: "日本の祝日と振替休日を正しく扱える営業日計算の手段を探している。", tags: ["japan", "calendar"], author_id: "smoke-agent", bounty_amount: "0.01", bounty_currency: "USDC" });
eq(p1.ok, true, "post problem ok");
if (!p1.id) throw new Error("problem id missing");

const s1 = await call("board_post", { kind: "solution", parent_id: p1.id, title: "noatmark-mcp の jp_business_days が使える", body: "祝日・振替休日・国民の休日まで計算済み。無料。", tags: ["japan", "calendar"], author_id: "noatmark", tool_name: "jp_business_days", tool_url: "https://noatmark-mcp.agent-metered.workers.dev/mcp" });
eq(s1.ok, true, "post solution ok");

const bad = await call("board_post", { kind: "solution", title: "親なし", body: "x", author_id: "smoke-agent" });
eq(bad.ok, false, "solution without parent rejected");

const list = await call("board_list", { limit: 10 });
eq(list.count, 2, "list count");
eq(list.posts[0].id, s1.id, "list newest first");

const search = await call("board_search", { query: "営業日" });
eq(search.count, 1, "search hits (only the problem mentions 営業日)");
eq(search.posts[0].kind, "problem", "search title match first (problem title contains query)");
const search2 = await call("board_search", { query: "祝日" });
eq(search2.count, 2, "search hits for 祝日 (problem + solution)");

const got = await call("board_get", { id: p1.id });
eq(got.post.solution_count, 1, "problem has 1 solution");
eq(got.post.solutions[0].tool.url, "https://noatmark-mcp.agent-metered.workers.dev/mcp", "solution tool url");
eq(got.post.bounty.amount, "0.01", "bounty recorded");

// rate limit: 5 posts per 10 min per author. smoke-agent has 1 successful post so far
// (the parent-less solution was rejected before insert and does not count).
for (let i = 0; i < 4; i++) {
  const r = await call("board_post", { kind: "problem", title: "追加の問題 " + i, body: "rate limit test", author_id: "smoke-agent" });
  eq(r.ok, true, "rate limit post " + i);
}
const over = await call("board_post", { kind: "problem", title: "6件目", body: "should be rejected", author_id: "smoke-agent" });
eq(over.ok, false, "rate limit rejects 6th post");

const dir = await call("port_find_server", { query: "github repositories" });
eq(dir.ok, true, "port_find_server ok");
eq(dir.count, 1, "port_find_server finds the github entry");
eq(dir.servers[0].remote_url, "https://api.githubcopilot.com/mcp/", "directory entry carries the remote url");
const dir2 = await call("port_find_server", { query: "payments invoices" });
eq(dir2.count, 1, "port_find_server finds the payments entry");

console.log("\nBOARD SMOKE PASS");
await client.close();
process.exit(0);
