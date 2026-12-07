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

const dirtyCsv =
  "日付,商品,金額\n２０２６／１０／３,りんご,\"￥1,200\"\n2026-10-03,りんご,1200\n2026年9月1日,みかん,800円\n";
const cleaned = await call("csv_clean", { csv_text: dirtyCsv });
if (cleaned.rows_out !== 2 || cleaned.duplicates_removed !== 1)
  throw new Error("csv_clean dedupe failed: " + JSON.stringify(cleaned));
if (!cleaned.csv.includes("2026-09-01"))
  throw new Error("csv_clean date normalize failed");

const salesCsv =
  "日付,商品,数量,単価\n2026-09-01,りんご,2,500\n2026-09-15,みかん,1,800\n2026-10-03,りんご,3,500\n";
const summary = await call("sales_summary", { csv_text: salesCsv });
if (summary.total_amount !== 3300)
  throw new Error("sales_summary total failed: " + summary.total_amount);
if (summary.by_month["2026-09"] !== 1800 || summary.by_month["2026-10"] !== 1500)
  throw new Error("sales_summary by_month failed");

console.log("\nSMOKE PASS");
await client.close();
process.exit(0);
