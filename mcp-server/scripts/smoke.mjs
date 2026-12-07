// Smoke test: connect to the MCP server over stdio, list tools, call each one.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["src/index.mjs"],
});
const client = new Client({ name: "smoke-test", version: "0.0.1" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log("TOOLS:", tools.map((t) => t.name).join(", "));

async function call(name, args) {
  const res = await client.callTool({ name, arguments: args });
  const text = res.content.map((c) => c.text || "").join("");
  console.log(`\n== ${name} ${JSON.stringify(args)}`);
  console.log(text.slice(0, 600));
  return JSON.parse(text);
}

const search = await call("search_terms", { query: "探索", limit: 5 });
if (!search.results.length) throw new Error("search_terms returned no hits");

const first = search.results[0].term;
const got = await call("get_term", { term: first });
if (!got.found) throw new Error("get_term did not find " + first);

const quiz = await call("make_quiz", { count: 3 });
if (quiz.quiz.length !== 3) throw new Error("make_quiz count mismatch");
if (quiz.quiz.some((q) => typeof q.answer_is_true !== "boolean"))
  throw new Error("quiz answer key missing");

const pricing = await call("pricing", {});
if (pricing.paid_tier.protocol !== "x402 (HTTP 402, USDC on Base)")
  throw new Error("pricing manifest mismatch");

console.log("\nSMOKE PASS");
await client.close();
process.exit(0);
