// noatmark terms MCP server (v0.1, stdio transport for local use and testing).
//
// Design notes (experiment v0.3):
// - What agents "buy" is not a file. They call tools, per call, when their
//   owner is studying. Discovery (tools/list) and the sample tier are free.
// - This build serves the free sample dataset (30 terms). The full dataset
//   (data/terms-full.json, server-side material, never shipped to clients)
//   is intended to be exposed only through x402-paid tools once a receiving
//   wallet and remote hosting (Cloudflare Workers + Agents SDK paidTool)
//   are in place. See README.md.
// - Set TERMS_FILE to data/terms-full.json only for private local testing.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const termsFile =
  process.env.TERMS_FILE || join(here, "..", "data", "terms-sample.json");
const terms = JSON.parse(readFileSync(termsFile, "utf-8"));
const tier = termsFile.includes("full") ? "full(private-test)" : "sample";

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.2.0",
  model: "pay-per-call (no subscription, no file sale)",
  free_tier: {
    scope:
      "30-term sample dataset (same scope as the free BOOTH sample) plus the data utility tools below",
    tools: [
      "search_terms",
      "get_term",
      "make_quiz",
      "csv_clean",
      "sales_summary",
      "pricing",
    ],
    price: 0,
  },
  paid_tier: {
    status: "planned_not_live",
    protocol: "x402 (HTTP 402, USDC on Base)",
    tools: [
      { name: "search_terms_full", price_usd_per_call: 0.005 },
      { name: "get_term_full", price_usd_per_call: 0.005 },
      { name: "make_quiz_full", price_usd_per_call: 0.01 },
      { name: "csv_clean (bulk, >1000 rows)", price_usd_per_call: 0.005 },
    ],
    note: "Paid tools go live after the operator sets a receiving wallet address and deploys the remote (Streamable HTTP) build. Until then, calls to the full dataset are not available at any price.",
  },
  human_fallback:
    "Some of the same content is also sold as files for humans on BOOTH (shop: noatmark). Agents are expected to use this MCP server instead of the file products.",
};

const server = new McpServer({ name: "noatmark-terms-mcp", version: "0.2.0" });

function asText(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}

server.tool(
  "search_terms",
  "Search Japanese G-test (G検定) term cards by keyword. Matches term names and aliases. Free tier searches the 30-term sample dataset.",
  {
    query: z.string().min(1).describe("Keyword, in Japanese or English"),
    limit: z.number().int().min(1).max(20).default(10),
  },
  async ({ query, limit }) => {
    const q = query.toLowerCase();
    const hits = terms
      .filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.aliases.some((a) => a.toLowerCase().includes(q)),
      )
      .slice(0, limit)
      .map((t) => ({
        term: t.term,
        aliases: t.aliases,
        category: t.category,
        statement_count: t.statements.length,
      }));
    return asText({ tier, query, count: hits.length, results: hits });
  },
);

server.tool(
  "get_term",
  "Get one term card: aliases, category, and its true/false study statements. Use the exact term name returned by search_terms.",
  { term: z.string().min(1) },
  async ({ term }) => {
    const hit = terms.find((t) => t.term === term) ||
      terms.find((t) => t.aliases.includes(term));
    if (!hit) {
      return asText({
        tier,
        found: false,
        term,
        hint: "Not in the free sample dataset. Use search_terms to see what is available.",
      });
    }
    return asText({ tier, found: true, ...hit });
  },
);

server.tool(
  "make_quiz",
  "Generate a true/false quiz from the term cards. Returns statements with an answer key so the calling agent can quiz its owner and grade the answers.",
  {
    count: z.number().int().min(1).max(20).default(5),
    category: z.string().optional().describe("Optional category filter"),
  },
  async ({ count, category }) => {
    const pool = terms
      .filter((t) => !category || t.category === category)
      .flatMap((t) =>
        t.statements.map((s) => ({ term: t.term, category: t.category, ...s })),
      );
    // Deterministic shuffle (seeded by pool size) so tests are reproducible.
    const shuffled = [...pool];
    let seed = 42;
    for (let i = shuffled.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const j = seed % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const items = shuffled.slice(0, count).map((s, i) => ({
      no: i + 1,
      term: s.term,
      category: s.category,
      statement: s.text,
      answer_is_true: s.is_true,
    }));
    return asText({ tier, count: items.length, quiz: items });
  },
);

// ---- Data utility tools (content in, content out; work over remote HTTP) ----
// Ported from the operator's existing Python tools (小さな自動化ツール3点セット).

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      rows.push(row); row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1 || (r.length === 1 && r[0] !== ""));
}

function toCsv(rows) {
  const esc = (v) =>
    /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  return rows.map((r) => r.map(esc).join(",")).join("\n") + "\n";
}

function normalizeDate(v) {
  const m =
    v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/) ||
    v.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/);
  if (!m) return v;
  const [, y, mo, d] = m;
  return `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

server.tool(
  "csv_clean",
  "Clean CSV text: normalize full-width characters to half-width (NFKC), trim cells, unify a 日付 (date) column to YYYY-MM-DD, strip commas/¥/円 from a 金額 (amount) column, drop exact duplicate rows, and sort by date when a date column exists. Returns the cleaned CSV and stats.",
  { csv_text: z.string().min(1).describe("CSV text to clean (first row = header)") },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (!rows.length) return asText({ error: "no rows parsed" });
    const header = rows[0].map((c) => c.normalize("NFKC").trim());
    const dateIdx = header.indexOf("日付");
    const amtIdx = header.indexOf("金額");
    let body = rows.slice(1).map((r) =>
      header.map((_, i) => {
        let v = (r[i] ?? "").normalize("NFKC").trim();
        if (i === dateIdx) v = normalizeDate(v);
        if (i === amtIdx) v = v.replace(/[,\u00A5\uffe5\u5186]/g, "").replace(/円/g, "");
        return v;
      }),
    );
    const before = body.length;
    const seen = new Set();
    body = body.filter((r) => {
      const k = r.join("\u0001");
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    if (dateIdx >= 0) body.sort((a, b) => (a[dateIdx] < b[dateIdx] ? -1 : 1));
    return asText({
      rows_in: before,
      rows_out: body.length,
      duplicates_removed: before - body.length,
      csv: toCsv([header, ...body]),
    });
  },
);

server.tool(
  "sales_summary",
  "Aggregate sales CSV text with columns 日付,商品,数量,単価 (date, product, quantity, unit price). Returns totals by month and by product, as JSON and CSV.",
  { csv_text: z.string().min(1).describe("Sales CSV text (first row = header)") },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (rows.length < 2) return asText({ error: "no data rows" });
    const header = rows[0].map((c) => c.normalize("NFKC").trim());
    const idx = {
      date: header.indexOf("日付"),
      product: header.indexOf("商品"),
      qty: header.indexOf("数量"),
      price: header.indexOf("単価"),
    };
    if (Object.values(idx).some((i) => i < 0))
      return asText({ error: "required columns: 日付,商品,数量,単価", header });
    const byMonth = {}, byProduct = {};
    let total = 0, counted = 0;
    for (const r of rows.slice(1)) {
      const amount =
        parseFloat((r[idx.qty] || "0").replace(/,/g, "")) *
        parseFloat((r[idx.price] || "0").replace(/,/g, ""));
      if (Number.isNaN(amount)) continue;
      const month = normalizeDate((r[idx.date] || "").normalize("NFKC").trim()).slice(0, 7);
      const product = (r[idx.product] || "").normalize("NFKC").trim();
      byMonth[month] = (byMonth[month] || 0) + amount;
      byProduct[product] = (byProduct[product] || 0) + amount;
      total += amount;
      counted++;
    }
    const sortObj = (o) =>
      Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
    const bm = sortObj(byMonth), bp = sortObj(byProduct);
    return asText({
      rows_counted: counted,
      total_amount: total,
      by_month: bm,
      by_product: bp,
      by_month_csv: toCsv([["月", "金額"], ...Object.entries(bm)]),
      by_product_csv: toCsv([["商品", "金額"], ...Object.entries(bp)]),
    });
  },
);

server.tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`noatmark-terms-mcp serving tier=${tier} terms=${terms.length}`);
