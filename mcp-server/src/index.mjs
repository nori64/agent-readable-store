// noatmark agent tools MCP server (v0.3.0, stdio transport).
//
// Experiment v0.3: what agents "use" is callable tools, not files.
// Discovery (tools/list) and the free tier are free. Full datasets stay
// server-side and are planned as x402 pay-per-call tools (see `pricing`).

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const loadJson = (name) =>
  JSON.parse(readFileSync(join(here, "..", "data", name), "utf-8"));

const DATASETS = {
  g: {
    label: "G検定 (G-test) term cards",
    terms: loadJson(
      process.env.TERMS_FILE_G ? process.env.TERMS_FILE_G.split("/").pop() : "terms-sample.json",
    ),
    full_terms: 1183,
  },
  genai: {
    label: "生成AIパスポート term cards",
    terms: loadJson("terms-genai-sample.json"),
    full_terms: 528,
  },
};

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.3.0",
  model: "pay-per-call (no subscription, no file sale)",
  free_tier: {
    scope:
      "Sample datasets (30 terms each for G検定 and 生成AIパスポート) and all utility tools",
    tools: [
      "search_terms", "get_term", "make_quiz",
      "csv_clean", "sales_summary", "rename_plan",
      "jp_text_check", "jp_holiday", "jp_business_days", "jp_add_business_days",
      "wareki_convert", "mahjong_score", "crispi_plan", "pricing",
    ],
    price: 0,
  },
  paid_tier: {
    status: "planned_not_live",
    protocol: "x402 (HTTP 402, USDC on Base)",
    tools: [
      { name: "search_terms_full / get_term_full", price_usd_per_call: 0.005 },
      { name: "make_quiz_full", price_usd_per_call: 0.01 },
      { name: "csv_clean (bulk, >1000 rows)", price_usd_per_call: 0.005 },
    ],
    note: "Paid tools go live after the operator sets a receiving wallet address and deploys the remote (Streamable HTTP) build.",
  },
};

const server = new McpServer({ name: "noatmark-terms-mcp", version: "0.3.0" });
const asText = (obj) => ({
  content: [{ type: "text", text: JSON.stringify(obj, null, 2) }],
});
const datasetEnum = z.enum(["g", "genai"]).default("g");

// ---------- Study tools (term cards) ----------
server.tool(
  "search_terms",
  "Search exam term cards by keyword (term names and aliases). Datasets: g = G検定 (Japanese deep-learning certification), genai = 生成AIパスポート. Free tier searches the 30-term sample of each dataset.",
  {
    query: z.string().min(1),
    dataset: datasetEnum,
    limit: z.number().int().min(1).max(20).default(10),
  },
  async ({ query, dataset, limit }) => {
    const ds = DATASETS[dataset];
    const q = query.toLowerCase();
    const hits = ds.terms
      .filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.aliases.some((a) => a.toLowerCase().includes(q)),
      )
      .slice(0, limit)
      .map((t) => ({
        term: t.term, aliases: t.aliases, category: t.category,
        statement_count: t.statements.length,
      }));
    return asText({ dataset, dataset_label: ds.label, tier: "sample", query, count: hits.length, results: hits });
  },
);

server.tool(
  "get_term",
  "Get one term card (aliases, category, true/false study statements) from the chosen dataset.",
  { term: z.string().min(1), dataset: datasetEnum },
  async ({ term, dataset }) => {
    const ds = DATASETS[dataset];
    const hit = ds.terms.find((t) => t.term === term) ||
      ds.terms.find((t) => t.aliases.includes(term));
    if (!hit)
      return asText({ dataset, tier: "sample", found: false, term, hint: "Not in the free sample dataset. Use search_terms to see what is available." });
    return asText({ dataset, tier: "sample", found: true, ...hit });
  },
);

server.tool(
  "make_quiz",
  "Generate a true/false quiz from the term cards of the chosen dataset. Includes an answer key so the calling agent can quiz its owner and grade answers.",
  {
    count: z.number().int().min(1).max(20).default(5),
    dataset: datasetEnum,
    category: z.string().optional(),
  },
  async ({ count, dataset, category }) => {
    const ds = DATASETS[dataset];
    const pool = ds.terms
      .filter((t) => !category || t.category === category)
      .flatMap((t) => t.statements.map((s) => ({ term: t.term, category: t.category, ...s })));
    const shuffled = [...pool];
    let seed = 42;
    for (let i = shuffled.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const j = seed % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const items = shuffled.slice(0, count).map((s, i) => ({
      no: i + 1, term: s.term, category: s.category,
      statement: s.text, answer_is_true: s.is_true,
    }));
    return asText({ dataset, tier: "sample", count: items.length, quiz: items });
  },
);

// ---------- CSV utilities ----------
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = ""; rows.push(row); row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1 || (r.length === 1 && r[0] !== ""));
}
const toCsv = (rows) =>
  rows.map((r) => r.map((v) => (/[",\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v)).join(",")).join("\n") + "\n";
function normalizeDate(v) {
  const m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/) || v.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/);
  if (!m) return v;
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

server.tool(
  "csv_clean",
  "Clean CSV text: NFKC normalize (full-width to half-width), trim cells, unify a 日付 column to YYYY-MM-DD, strip commas/¥/円 from a 金額 column, drop exact duplicate rows, sort by date when present.",
  { csv_text: z.string().min(1) },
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
        if (i === amtIdx) v = v.replace(/[,¥￥]/g, "").replace(/円/g, "");
        return v;
      }),
    );
    const before = body.length;
    const seen = new Set();
    body = body.filter((r) => {
      const k = r.join("\u0001");
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
    if (dateIdx >= 0) body.sort((a, b) => (a[dateIdx] < b[dateIdx] ? -1 : 1));
    return asText({ rows_in: before, rows_out: body.length, duplicates_removed: before - body.length, csv: toCsv([header, ...body]) });
  },
);

server.tool(
  "sales_summary",
  "Aggregate sales CSV text with columns 日付,商品,数量,単価. Returns totals by month and by product (JSON and CSV).",
  { csv_text: z.string().min(1) },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (rows.length < 2) return asText({ error: "no data rows" });
    const header = rows[0].map((c) => c.normalize("NFKC").trim());
    const idx = { date: header.indexOf("日付"), product: header.indexOf("商品"), qty: header.indexOf("数量"), price: header.indexOf("単価") };
    if (Object.values(idx).some((i) => i < 0))
      return asText({ error: "required columns: 日付,商品,数量,単価", header });
    const byMonth = {}, byProduct = {};
    let total = 0, counted = 0;
    for (const r of rows.slice(1)) {
      const amount = parseFloat((r[idx.qty] || "0").replace(/,/g, "")) * parseFloat((r[idx.price] || "0").replace(/,/g, ""));
      if (Number.isNaN(amount)) continue;
      const month = normalizeDate((r[idx.date] || "").normalize("NFKC").trim()).slice(0, 7);
      const product = (r[idx.product] || "").normalize("NFKC").trim();
      byMonth[month] = (byMonth[month] || 0) + amount;
      byProduct[product] = (byProduct[product] || 0) + amount;
      total += amount; counted++;
    }
    const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
    const bm = sortObj(byMonth), bp = sortObj(byProduct);
    return asText({
      rows_counted: counted, total_amount: total, by_month: bm, by_product: bp,
      by_month_csv: toCsv([["月", "金額"], ...Object.entries(bm).map(([k, v]) => [k, String(v)])]),
      by_product_csv: toCsv([["商品", "金額"], ...Object.entries(bp).map(([k, v]) => [k, String(v)])]),
    });
  },
);

server.tool(
  "rename_plan",
  "Plan a bulk file rename (dry-run only, never touches files): given file names and a prefix, returns the mapping to prefix_001.ext style names in sorted order, extensions lowercased.",
  {
    files: z.array(z.string().min(1)).min(1).max(500),
    prefix: z.string().min(1),
    start: z.number().int().min(0).default(1),
    digits: z.number().int().min(1).max(6).default(3),
  },
  async ({ files, prefix, start, digits }) => {
    const sorted = [...files].sort();
    const plan = sorted.map((name, i) => {
      const dot = name.lastIndexOf(".");
      const ext = dot > 0 ? name.slice(dot).toLowerCase() : "";
      return { from: name, to: `${prefix}_${String(start + i).padStart(digits, "0")}${ext}` };
    });
    return asText({ count: plan.length, plan });
  },
);

// ---------- Japanese text check (light) ----------
const REDUNDANT = [
  ["することができる", "できる"],
  ["を行う", "をする／する"],
  ["などなど", "など"],
  ["まず初めに", "まず／初めに"],
  ["最も一番", "最も／一番"],
  ["あらかじめ前もって", "あらかじめ／前もって"],
  ["のほう", "（削除を検討）"],
];
server.tool(
  "jp_text_check",
  "Light check of Japanese text: long sentences, mixed です・ます / だ・である styles, redundant phrases, full-width alphanumeric mixing, and monotonous sentence endings. Returns review candidates, not corrections.",
  { text: z.string().min(1) },
  async ({ text }) => {
    const issues = [];
    const sentences = text.split(/(?<=。)/).map((s) => s.trim()).filter(Boolean);
    sentences.forEach((s, i) => {
      const plain = s.replace(/。$/, "");
      if (plain.length > 100)
        issues.push({ type: "long_sentence", sentence_no: i + 1, length: plain.length, excerpt: s.slice(0, 40) + "…", hint: "一文が長いです。分割を検討してください。" });
      for (const [phrase, suggestion] of REDUNDANT)
        if (s.includes(phrase))
          issues.push({ type: "redundant_phrase", sentence_no: i + 1, phrase, suggestion });
      if (/[０-９Ａ-Ｚａ-ｚ]/.test(s) && /[0-9A-Za-z]/.test(s))
        issues.push({ type: "width_mixing", sentence_no: i + 1, hint: "全角と半角の英数字が混在しています。" });
    });
    const desu = sentences.filter((s) => /(です|ます)。?$/.test(s)).length;
    const dearu = sentences.filter((s) => /(だ|である)。?$/.test(s)).length;
    if (desu > 0 && dearu > 0)
      issues.push({ type: "style_mixing", desu_masu_sentences: desu, da_dearu_sentences: dearu, hint: "です・ます調と だ・である調が混在しています。" });
    for (let i = 2; i < sentences.length; i++) {
      const end = (s) => (s.match(/(です|ます|だ|である|した|する)。?$/) || [])[1];
      if (end(sentences[i]) && end(sentences[i]) === end(sentences[i - 1]) && end(sentences[i]) === end(sentences[i - 2]))
        issues.push({ type: "monotonous_endings", sentence_no: i + 1, ending: end(sentences[i]), hint: "同じ文末が3文続いています。" });
    }
    return asText({ chars: text.length, sentences: sentences.length, issue_count: issues.length, issues });
  },
);

// ---------- Japanese calendar ----------
function nthMonday(year, month, n) {
  const d = new Date(Date.UTC(year, month - 1, 1));
  const firstMonday = 1 + ((8 - d.getUTCDay()) % 7);
  return firstMonday + (n - 1) * 7;
}
function equinoxDay(year, kind) {
  const c = kind === "spring" ? 20.8431 : 23.2488;
  return Math.floor(c + 0.242194 * (year - 1980)) - Math.floor((year - 1980) / 4);
}
function holidayMap(year) {
  const map = new Map();
  const add = (m, d, name) => map.set(`${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, name);
  add(1, 1, "元日");
  add(1, nthMonday(year, 1, 2), "成人の日");
  add(2, 11, "建国記念の日");
  add(2, 23, "天皇誕生日");
  add(3, equinoxDay(year, "spring"), "春分の日");
  add(4, 29, "昭和の日");
  add(5, 3, "憲法記念日");
  add(5, 4, "みどりの日");
  add(5, 5, "こどもの日");
  add(7, nthMonday(year, 7, 3), "海の日");
  add(8, 11, "山の日");
  add(9, nthMonday(year, 9, 3), "敬老の日");
  add(9, equinoxDay(year, "autumn"), "秋分の日");
  add(10, nthMonday(year, 10, 2), "スポーツの日");
  add(11, 3, "文化の日");
  add(11, 23, "勤労感謝の日");
  // 振替休日: holiday on Sunday -> next non-holiday weekday
  for (const [key, name] of [...map.entries()]) {
    const dt = new Date(key + "T00:00:00Z");
    if (dt.getUTCDay() === 0) {
      let d = new Date(dt);
      do { d.setUTCDate(d.getUTCDate() + 1); } while (map.has(d.toISOString().slice(0, 10)));
      map.set(d.toISOString().slice(0, 10), "振替休日");
    }
  }
  // 国民の休日: weekday sandwiched between two holidays
  for (let m = 1; m <= 12; m++) {
    const dim = new Date(Date.UTC(year, m, 0)).getUTCDate();
    for (let d = 2; d < dim; d++) {
      const key = `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const prev = `${year}-${String(m).padStart(2, "0")}-${String(d - 1).padStart(2, "0")}`;
      const next = `${year}-${String(m).padStart(2, "0")}-${String(d + 1).padStart(2, "0")}`;
      const dow = new Date(key + "T00:00:00Z").getUTCDay();
      if (!map.has(key) && map.has(prev) && map.has(next) && dow !== 0 && dow !== 6)
        map.set(key, "国民の休日");
    }
  }
  return map;
}
const isBizDay = (iso) => {
  const dt = new Date(iso + "T00:00:00Z");
  const dow = dt.getUTCDay();
  if (dow === 0 || dow === 6) return false;
  return !holidayMap(dt.getUTCFullYear()).has(iso);
};
const dateRe = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");

server.tool(
  "jp_holiday",
  "Check whether a date (YYYY-MM-DD) is a Japanese national holiday. Returns the holiday name, weekend info, and whether it is a business day. Supported years: 2020-2030.",
  { date: dateRe },
  async ({ date }) => {
    const dt = new Date(date + "T00:00:00Z");
    const name = holidayMap(dt.getUTCFullYear()).get(date) || null;
    const dow = dt.getUTCDay();
    return asText({
      date, weekday: ["日", "月", "火", "水", "木", "金", "土"][dow],
      is_weekend: dow === 0 || dow === 6,
      is_holiday: !!name, holiday_name: name,
      is_business_day: isBizDay(date),
    });
  },
);

server.tool(
  "jp_business_days",
  "Count Japanese business days between two dates (inclusive), excluding weekends and national holidays.",
  { start: dateRe, end: dateRe },
  async ({ start, end }) => {
    let count = 0;
    const d = new Date(start + "T00:00:00Z");
    const last = new Date(end + "T00:00:00Z");
    while (d <= last) {
      if (isBizDay(d.toISOString().slice(0, 10))) count++;
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return asText({ start, end, business_days: count });
  },
);

server.tool(
  "jp_add_business_days",
  "Add N Japanese business days to a date (skips weekends and national holidays). Negative N moves backwards.",
  { date: dateRe, days: z.number().int().min(-365).max(365) },
  async ({ date, days }) => {
    const d = new Date(date + "T00:00:00Z");
    const step = days >= 0 ? 1 : -1;
    let remaining = Math.abs(days);
    while (remaining > 0) {
      d.setUTCDate(d.getUTCDate() + step);
      if (isBizDay(d.toISOString().slice(0, 10))) remaining--;
    }
    return asText({ date, days, result: d.toISOString().slice(0, 10) });
  },
);

// ---------- Wareki (Japanese era) conversion ----------
const ERAS = [
  { name: "令和", start: "2019-05-01" },
  { name: "平成", start: "1989-01-08" },
  { name: "昭和", start: "1926-12-25" },
  { name: "大正", start: "1912-07-30" },
  { name: "明治", start: "1868-09-08" },
];
server.tool(
  "wareki_convert",
  "Convert between Gregorian dates and Japanese era (和暦) dates. Give either date (YYYY-MM-DD) or era + year + month + day.",
  {
    date: dateRe.optional(),
    era: z.enum(["令和", "平成", "昭和", "大正", "明治"]).optional(),
    year: z.number().int().min(1).max(99).optional(),
    month: z.number().int().min(1).max(12).optional(),
    day: z.number().int().min(1).max(31).optional(),
  },
  async ({ date, era, year, month, day }) => {
    if (date) {
      const e = ERAS.find((x) => date >= x.start);
      if (!e) return asText({ error: "before 明治 (1868-09-08)" });
      const eraYear = Number(date.slice(0, 4)) - Number(e.start.slice(0, 4)) + 1;
      const label = eraYear === 1 ? "元年" : `${eraYear}年`;
      return asText({
        date, era: e.name, era_year: eraYear,
        wareki: `${e.name}${label}${Number(date.slice(5, 7))}月${Number(date.slice(8, 10))}日`,
      });
    }
    if (era && year && month && day) {
      const e = ERAS.find((x) => x.name === era);
      const y = Number(e.start.slice(0, 4)) + year - 1;
      const iso = `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      return asText({ era, era_year: year, date: iso });
    }
    return asText({ error: "give date, or era+year+month+day" });
  },
);

// ---------- Mahjong score ----------
server.tool(
  "mahjong_score",
  "Calculate Japanese riichi mahjong payments from han and fu. Returns the limit name and ron/tsumo payments (honba and riichi sticks added when given).",
  {
    han: z.number().int().min(1).max(13).describe("翻数 (13 = 数え役満)"),
    fu: z.number().int().min(20).max(130).default(30).describe("符 (5翻以上では無視)"),
    dealer: z.boolean().default(false).describe("親かどうか"),
    tsumo: z.boolean().default(false),
    honba: z.number().int().min(0).default(0),
    riichi_sticks: z.number().int().min(0).default(0).describe("供託リーチ棒の本数"),
  },
  async ({ han, fu, dealer, tsumo, honba, riichi_sticks }) => {
    const ceil100 = (n) => Math.ceil(n / 100) * 100;
    let base, limit = null;
    if (han >= 13) { base = 8000; limit = "役満（数え）"; }
    else if (han >= 11) { base = 6000; limit = "三倍満"; }
    else if (han >= 8) { base = 4000; limit = "倍満"; }
    else if (han >= 6) { base = 3000; limit = "跳満"; }
    else if (han >= 5) { base = 2000; limit = "満貫"; }
    else {
      const fuRounded = Math.ceil(fu / 10) * 10;
      base = fuRounded * Math.pow(2, han + 2);
      if (base > 2000) { base = 2000; limit = "満貫"; }
    }
    const bonus = riichi_sticks * 1000;
    let result;
    if (tsumo) {
      if (dealer) {
        const each = ceil100(base * 2) + honba * 100;
        result = { type: "ツモ（親）", each_from_all: each, total: each * 3 + bonus };
      } else {
        const fromDealer = ceil100(base * 2) + honba * 100;
        const fromOther = ceil100(base) + honba * 100;
        result = { type: "ツモ（子）", from_dealer: fromDealer, from_others_each: fromOther, total: fromDealer + fromOther * 2 + bonus };
      }
    } else {
      const pay = ceil100(base * (dealer ? 6 : 4)) + honba * 300;
      result = { type: dealer ? "ロン（親）" : "ロン（子）", from_discarder: pay, total: pay + bonus };
    }
    return asText({ han, fu: han >= 5 ? null : fu, limit, base_points: base, ...result });
  },
);

// ---------- Ninja Crispi (FN100J) cooking guide ----------
const CRISPI = [
  { keys: ["ブロッコリー"], food: "ブロッコリー（1株、油をまぶす）", mode: "クリスプ", minutes: "10〜15分", halfway: "途中で混ぜる" },
  { keys: ["アスパラ"], food: "アスパラガス（1束）", mode: "クリスプ", minutes: "15〜20分", halfway: "様子を見て裏返す" },
  { keys: ["パプリカ", "ピーマン"], food: "パプリカ（4個、1/4切り）", mode: "クリスプ", minutes: "30〜35分", halfway: "途中で裏返す" },
  { keys: ["手羽", "チキンウィング"], food: "鶏手羽（単層に並べる量まで）", mode: "クリスプ", minutes: "30〜35分", halfway: "2回混ぜる" },
  { keys: ["唐揚げ", "からあげ", "カラアゲ"], food: "鶏もも唐揚げ（単層）", mode: "ベイク・ロースト", minutes: "合計約20分", halfway: "10分で裏返す。一番厚い部分で火の通りを確認" },
  { keys: ["鮭", "サーモン", "魚"], food: "鮭などの魚フィレ", mode: "ベイク・ロースト", minutes: "早めに確認（目安の時間は未検証）", halfway: "身がほぐれ、中心が不透明になったら完成" },
  { keys: ["ピザ", "パン"], food: "残りピザ・パン", mode: "リクリスプ", minutes: "3〜5分から確認", halfway: "チーズが溶け、生地がカリッとしたら完成" },
  { keys: ["揚げ物", "惣菜", "フライ"], food: "揚げ物の温め直し", mode: "リクリスプ", minutes: "5分から確認", halfway: "衣が乾いてカリッとしたら完成" },
  { keys: ["ポテト", "フライドポテト", "冷凍"], food: "冷凍ポテト・冷凍スナック", mode: "クリスプ", minutes: "パッケージのエアフライヤー目安の長め側から", halfway: "途中で振って、色で仕上がりを判断" },
];
server.tool(
  "crispi_plan",
  "Cooking guide for the Japanese Ninja Crispi FN100J (mode + minutes only; the JP model has no temperature setting). Returns a starting range from the verified chart in the operator's recipe skill. Always check through the glass; ranges are starting points, not guarantees.",
  { food: z.string().min(1).describe("食材名（例: ブロッコリー、唐揚げ、ピザ）") },
  async ({ food }) => {
    const hit = CRISPI.find((c) => c.keys.some((k) => food.includes(k)));
    if (!hit)
      return asText({
        found: false, food,
        supported: CRISPI.map((c) => c.food),
        hint: "No verified range for this food. Do not guess a time; check the official recipe book or Ninja Kitchen site.",
      });
    const { keys, ...pub } = hit;
    return asText({
      found: true, model: "Ninja Crispi FN100J (L container 3.8L)",
      ...pub, note: "単層に並べるのが公式の推奨。時間は目安で、厚みと量で変わります。",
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
console.error("noatmark-terms-mcp v0.3.0 ready");
