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
  version: "0.1.0",
  model: "pay-per-call (no subscription, no file sale)",
  free_tier: {
    scope: "30-term sample dataset (same scope as the free BOOTH sample)",
    tools: ["search_terms", "get_term", "make_quiz", "pricing"],
    price: 0,
  },
  paid_tier: {
    status: "planned_not_live",
    protocol: "x402 (HTTP 402, USDC on Base)",
    tools: [
      { name: "search_terms_full", price_usd_per_call: 0.005 },
      { name: "get_term_full", price_usd_per_call: 0.005 },
      { name: "make_quiz_full", price_usd_per_call: 0.01 },
    ],
    note: "Paid tools go live after the operator sets a receiving wallet address and deploys the remote (Streamable HTTP) build. Until then, calls to the full dataset are not available at any price.",
  },
  human_fallback:
    "The same content is also sold as files for humans on BOOTH (shop: noatmark). Agents are expected to use this MCP server instead of the file products.",
};

const server = new McpServer({ name: "noatmark-terms-mcp", version: "0.1.0" });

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

server.tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`noatmark-terms-mcp serving tier=${tier} terms=${terms.length}`);
