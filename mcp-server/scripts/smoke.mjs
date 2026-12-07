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
  console.log(`\n== ${name} ${JSON.stringify(args)} -> ${text.slice(0, 200).replace(/\n/g, " ")}`);
  return JSON.parse(text);
}
const eq = (a, b, msg) => { if (a !== b) throw new Error(`${msg}: got ${a}, want ${b}`); };

// study tools (G dataset)
const search = await call("search_terms", { query: "探索", dataset: "g", limit: 5 });
if (!search.results.length) throw new Error("search_terms(g) no hits");
const got = await call("get_term", { term: search.results[0].term, dataset: "g" });
if (!got.found) throw new Error("get_term(g) failed");
const quiz = await call("make_quiz", { count: 3, dataset: "g" });
eq(quiz.quiz.length, 3, "make_quiz count");

// study tools (genai dataset)
const gs = await call("search_terms", { query: "AI", dataset: "genai", limit: 5 });
if (!gs.results.length) throw new Error("search_terms(genai) no hits");

// csv tools
const dirtyCsv = "日付,商品,金額\n２０２６／１０／３,りんご,\"￥1,200\"\n2026-10-03,りんご,1200\n2026年9月1日,みかん,800円\n";
const cleaned = await call("csv_clean", { csv_text: dirtyCsv });
eq(cleaned.rows_out, 2, "csv_clean rows_out");
eq(cleaned.duplicates_removed, 1, "csv_clean dedupe");
const salesCsv = "日付,商品,数量,単価\n2026-09-01,りんご,2,500\n2026-09-15,みかん,1,800\n2026-10-03,りんご,3,500\n";
const summary = await call("sales_summary", { csv_text: salesCsv });
eq(summary.total_amount, 3300, "sales_summary total");

// rename plan
const rp = await call("rename_plan", { files: ["IMG_92.jpg", "DSC0003.jpg"], prefix: "写真" });
eq(rp.plan[0].to, "写真_001.jpg", "rename_plan first");
eq(rp.plan[1].from, "IMG_92.jpg", "rename_plan sort");

// jp text check
const tc = await call("jp_text_check", { text: "これはテストです。確認を行うことができます。そうだ。" });
if (!tc.issues.some((i) => i.type === "style_mixing")) throw new Error("jp_text_check style_mixing not detected");
if (!tc.issues.some((i) => i.type === "redundant_phrase")) throw new Error("jp_text_check redundant not detected");

// jp calendar
const h1 = await call("jp_holiday", { date: "2026-01-01" });
eq(h1.holiday_name, "元日", "jp_holiday new year");
const h2 = await call("jp_holiday", { date: "2026-05-06" });
eq(h2.holiday_name, "振替休日", "jp_holiday substitute");
const bd = await call("jp_business_days", { start: "2026-12-24", end: "2026-12-28" });
eq(bd.business_days, 3, "jp_business_days"); // 24,25,28 (26/27 weekend)
const ab = await call("jp_add_business_days", { date: "2026-12-25", days: 1 });
eq(ab.result, "2026-12-28", "jp_add_business_days");

// wareki
const w1 = await call("wareki_convert", { date: "2026-12-07" });
eq(w1.wareki, "令和8年12月7日", "wareki forward");
const w2 = await call("wareki_convert", { era: "令和", year: 8, month: 12, day: 7 });
eq(w2.date, "2026-12-07", "wareki reverse");

// mahjong
const m1 = await call("mahjong_score", { han: 3, fu: 40, dealer: false, tsumo: false });
eq(m1.from_discarder, 5200, "mahjong 3han40 ron");
const m2 = await call("mahjong_score", { han: 5, fu: 30, dealer: true, tsumo: true });
eq(m2.each_from_all, 4000, "mahjong dealer mangan tsumo");
const m3 = await call("mahjong_score", { han: 1, fu: 30, dealer: false, tsumo: false });
eq(m3.from_discarder, 1000, "mahjong 1han30 ron");

// crispi
const cp = await call("crispi_plan", { food: "鶏の唐揚げ" });
eq(cp.mode, "ベイク・ロースト", "crispi karaage mode");
const cp2 = await call("crispi_plan", { food: "謎の食材" });
eq(cp2.found, false, "crispi unknown");

// pricing
const pricing = await call("pricing", {});
eq(pricing.version, "0.3.0", "pricing version");

console.log("\nSMOKE PASS");
await client.close();
process.exit(0);
