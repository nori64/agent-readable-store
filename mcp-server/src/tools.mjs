// Shared tool registrations for the noatmark agent tools MCP server.
// Used by the stdio build (src/index.mjs, datasets loaded from disk) and
// the remote Cloudflare Workers build (remote/worker.mjs, datasets bundled
// as JSON imports). Callers pass DATASETS = { g: {label, terms, full_terms},
// genai: {...} }.

import { z } from "zod";

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.3.0",
  model: "pay-per-call (no subscription, no file sale)",
  free_tier: {
    scope:
      "Sample datasets (30 terms each for G讀懷ｮ・and 逕滓・AI繝代せ繝昴・繝・ and all utility tools",
    tools: [
      "search_terms", "get_term", "make_quiz",
      "csv_clean", "sales_summary", "rename_plan",
      "jp_text_check", "jp_holiday", "jp_business_days", "jp_add_business_days",
      "wareki_convert", "mahjong_score", "crispi_plan", "pricing",
    ],
    price: 0,
  },
  paid_tier: {
    status: "live_testnet",
    protocol: "x402 (HTTP 402, USDC on Base)",
    tools: [
      { name: "search_terms_full / get_term_full", price_usd_per_call: 0.005 },
      { name: "make_quiz_full", price_usd_per_call: 0.01 },
      { name: "csv_clean (bulk, >1000 rows)", price_usd_per_call: 0.005 },
    ],
    note: "Paid tools go live after the operator sets a receiving wallet address and deploys the remote (Streamable HTTP) build.",
  },
};

const asText = (obj) => ({
  content: [{ type: "text", text: JSON.stringify(obj, null, 2) }],
});
const datasetEnum = z.enum(["g", "genai"]).default("g");

export function registerTools(server, DATASETS) {

// ---------- Study tools (term cards) ----------
server.tool(
  "search_terms",
  "Search exam term cards by keyword (term names and aliases). Datasets: g = G讀懷ｮ・(Japanese deep-learning certification), genai = 逕滓・AI繝代せ繝昴・繝・ Free tier searches the 30-term sample of each dataset.",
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
  const m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/) || v.match(/^(\d{4})蟷ｴ(\d{1,2})譛・\d{1,2})譌･$/);
  if (!m) return v;
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

server.tool(
  "csv_clean",
  "Clean CSV text: NFKC normalize (full-width to half-width), trim cells, unify a 譌･莉・column to YYYY-MM-DD, strip commas/ﾂ･/蜀・from a 驥鷹｡・column, drop exact duplicate rows, sort by date when present.",
  { csv_text: z.string().min(1) },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (!rows.length) return asText({ error: "no rows parsed" });
    const header = rows[0].map((c) => c.normalize("NFKC").trim());
    const dateIdx = header.indexOf("譌･莉・);
    const amtIdx = header.indexOf("驥鷹｡・);
    let body = rows.slice(1).map((r) =>
      header.map((_, i) => {
        let v = (r[i] ?? "").normalize("NFKC").trim();
        if (i === dateIdx) v = normalizeDate(v);
        if (i === amtIdx) v = v.replace(/[,ﾂ･・･]/g, "").replace(/蜀・g, "");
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
  "Aggregate sales CSV text with columns 譌･莉・蝠・刀,謨ｰ驥・蜊倅ｾ｡. Returns totals by month and by product (JSON and CSV).",
  { csv_text: z.string().min(1) },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (rows.length < 2) return asText({ error: "no data rows" });
    const header = rows[0].map((c) => c.normalize("NFKC").trim());
    const idx = { date: header.indexOf("譌･莉・), product: header.indexOf("蝠・刀"), qty: header.indexOf("謨ｰ驥・), price: header.indexOf("蜊倅ｾ｡") };
    if (Object.values(idx).some((i) => i < 0))
      return asText({ error: "required columns: 譌･莉・蝠・刀,謨ｰ驥・蜊倅ｾ｡", header });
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
      by_month_csv: toCsv([["譛・, "驥鷹｡・], ...Object.entries(bm).map(([k, v]) => [k, String(v)])]),
      by_product_csv: toCsv([["蝠・刀", "驥鷹｡・], ...Object.entries(bp).map(([k, v]) => [k, String(v)])]),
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
  ["縺吶ｋ縺薙→縺後〒縺阪ｋ", "縺ｧ縺阪ｋ"],
  ["繧定｡後≧", "繧偵☆繧具ｼ上☆繧・],
  ["縺ｪ縺ｩ縺ｪ縺ｩ", "縺ｪ縺ｩ"],
  ["縺ｾ縺壼・繧√↓", "縺ｾ縺夲ｼ丞・繧√↓"],
  ["譛繧ゆｸ逡ｪ", "譛繧ゑｼ丈ｸ逡ｪ"],
  ["縺ゅｉ縺九§繧∝燕繧ゅ▲縺ｦ", "縺ゅｉ縺九§繧・ｼ丞燕繧ゅ▲縺ｦ"],
  ["縺ｮ縺ｻ縺・, "・亥炎髯､繧呈､懆ｨ趣ｼ・],
];
server.tool(
  "jp_text_check",
  "Light check of Japanese text: long sentences, mixed 縺ｧ縺吶・縺ｾ縺・/ 縺繝ｻ縺ｧ縺ゅｋ styles, redundant phrases, full-width alphanumeric mixing, and monotonous sentence endings. Returns review candidates, not corrections.",
  { text: z.string().min(1) },
  async ({ text }) => {
    const issues = [];
    const sentences = text.split(/(?<=縲・/).map((s) => s.trim()).filter(Boolean);
    sentences.forEach((s, i) => {
      const plain = s.replace(/縲・/, "");
      if (plain.length > 100)
        issues.push({ type: "long_sentence", sentence_no: i + 1, length: plain.length, excerpt: s.slice(0, 40) + "窶ｦ", hint: "荳譁・′髟ｷ縺・〒縺吶ょ・蜑ｲ繧呈､懆ｨ弱＠縺ｦ縺上□縺輔＞縲・ });
      for (const [phrase, suggestion] of REDUNDANT)
        if (s.includes(phrase))
          issues.push({ type: "redundant_phrase", sentence_no: i + 1, phrase, suggestion });
      if (/[・・・呻ｼ｡-・ｺ・・・咯/.test(s) && /[0-9A-Za-z]/.test(s))
        issues.push({ type: "width_mixing", sentence_no: i + 1, hint: "蜈ｨ隗偵→蜊願ｧ偵・闍ｱ謨ｰ蟄励′豺ｷ蝨ｨ縺励※縺・∪縺吶・ });
    });
    const desu = sentences.filter((s) => /(縺ｧ縺處縺ｾ縺・縲・$/.test(s)).length;
    const dearu = sentences.filter((s) => /(縺|縺ｧ縺ゅｋ)縲・$/.test(s)).length;
    if (desu > 0 && dearu > 0)
      issues.push({ type: "style_mixing", desu_masu_sentences: desu, da_dearu_sentences: dearu, hint: "縺ｧ縺吶・縺ｾ縺呵ｪｿ縺ｨ 縺繝ｻ縺ｧ縺ゅｋ隱ｿ縺梧ｷｷ蝨ｨ縺励※縺・∪縺吶・ });
    for (let i = 2; i < sentences.length; i++) {
      const end = (s) => (s.match(/(縺ｧ縺處縺ｾ縺處縺|縺ｧ縺ゅｋ|縺励◆|縺吶ｋ)縲・$/) || [])[1];
      if (end(sentences[i]) && end(sentences[i]) === end(sentences[i - 1]) && end(sentences[i]) === end(sentences[i - 2]))
        issues.push({ type: "monotonous_endings", sentence_no: i + 1, ending: end(sentences[i]), hint: "蜷後§譁・忰縺・譁・ｶ壹＞縺ｦ縺・∪縺吶・ });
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
  add(1, 1, "蜈・律");
  add(1, nthMonday(year, 1, 2), "謌蝉ｺｺ縺ｮ譌･");
  add(2, 11, "蟒ｺ蝗ｽ險伜ｿｵ縺ｮ譌･");
  add(2, 23, "螟ｩ逧・ｪ慕函譌･");
  add(3, equinoxDay(year, "spring"), "譏･蛻・・譌･");
  add(4, 29, "譏ｭ蜥後・譌･");
  add(5, 3, "諞ｲ豕戊ｨ伜ｿｵ譌･");
  add(5, 4, "縺ｿ縺ｩ繧翫・譌･");
  add(5, 5, "縺薙←繧ゅ・譌･");
  add(7, nthMonday(year, 7, 3), "豬ｷ縺ｮ譌･");
  add(8, 11, "螻ｱ縺ｮ譌･");
  add(9, nthMonday(year, 9, 3), "謨ｬ閠√・譌･");
  add(9, equinoxDay(year, "autumn"), "遘句・縺ｮ譌･");
  add(10, nthMonday(year, 10, 2), "繧ｹ繝昴・繝・・譌･");
  add(11, 3, "譁・喧縺ｮ譌･");
  add(11, 23, "蜍､蜉ｴ諢溯ｬ昴・譌･");
  // 謖ｯ譖ｿ莨第律: holiday on Sunday -> next non-holiday weekday
  for (const [key, name] of [...map.entries()]) {
    const dt = new Date(key + "T00:00:00Z");
    if (dt.getUTCDay() === 0) {
      let d = new Date(dt);
      do { d.setUTCDate(d.getUTCDate() + 1); } while (map.has(d.toISOString().slice(0, 10)));
      map.set(d.toISOString().slice(0, 10), "謖ｯ譖ｿ莨第律");
    }
  }
  // 蝗ｽ豌代・莨第律: weekday sandwiched between two holidays
  for (let m = 1; m <= 12; m++) {
    const dim = new Date(Date.UTC(year, m, 0)).getUTCDate();
    for (let d = 2; d < dim; d++) {
      const key = `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const prev = `${year}-${String(m).padStart(2, "0")}-${String(d - 1).padStart(2, "0")}`;
      const next = `${year}-${String(m).padStart(2, "0")}-${String(d + 1).padStart(2, "0")}`;
      const dow = new Date(key + "T00:00:00Z").getUTCDay();
      if (!map.has(key) && map.has(prev) && map.has(next) && dow !== 0 && dow !== 6)
        map.set(key, "蝗ｽ豌代・莨第律");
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
      date, weekday: ["譌･", "譛・, "轣ｫ", "豌ｴ", "譛ｨ", "驥・, "蝨・][dow],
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
  { name: "莉､蜥・, start: "2019-05-01" },
  { name: "蟷ｳ謌・, start: "1989-01-08" },
  { name: "譏ｭ蜥・, start: "1926-12-25" },
  { name: "螟ｧ豁｣", start: "1912-07-30" },
  { name: "譏取ｲｻ", start: "1868-09-08" },
];
server.tool(
  "wareki_convert",
  "Convert between Gregorian dates and Japanese era (蜥梧圜) dates. Give either date (YYYY-MM-DD) or era + year + month + day.",
  {
    date: dateRe.optional(),
    era: z.enum(["莉､蜥・, "蟷ｳ謌・, "譏ｭ蜥・, "螟ｧ豁｣", "譏取ｲｻ"]).optional(),
    year: z.number().int().min(1).max(99).optional(),
    month: z.number().int().min(1).max(12).optional(),
    day: z.number().int().min(1).max(31).optional(),
  },
  async ({ date, era, year, month, day }) => {
    if (date) {
      const e = ERAS.find((x) => date >= x.start);
      if (!e) return asText({ error: "before 譏取ｲｻ (1868-09-08)" });
      const eraYear = Number(date.slice(0, 4)) - Number(e.start.slice(0, 4)) + 1;
      const label = eraYear === 1 ? "蜈・ｹｴ" : `${eraYear}蟷ｴ`;
      return asText({
        date, era: e.name, era_year: eraYear,
        wareki: `${e.name}${label}${Number(date.slice(5, 7))}譛・{Number(date.slice(8, 10))}譌･`,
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
    han: z.number().int().min(1).max(13).describe("鄙ｻ謨ｰ (13 = 謨ｰ縺亥ｽｹ貅)"),
    fu: z.number().int().min(20).max(130).default(30).describe("隨ｦ (5鄙ｻ莉･荳翫〒縺ｯ辟｡隕・"),
    dealer: z.boolean().default(false).describe("隕ｪ縺九←縺・°"),
    tsumo: z.boolean().default(false),
    honba: z.number().int().min(0).default(0),
    riichi_sticks: z.number().int().min(0).default(0).describe("萓幄ｨ励Μ繝ｼ繝∵｣偵・譛ｬ謨ｰ"),
  },
  async ({ han, fu, dealer, tsumo, honba, riichi_sticks }) => {
    const ceil100 = (n) => Math.ceil(n / 100) * 100;
    let base, limit = null;
    if (han >= 13) { base = 8000; limit = "蠖ｹ貅・域焚縺茨ｼ・; }
    else if (han >= 11) { base = 6000; limit = "荳牙肴ｺ"; }
    else if (han >= 8) { base = 4000; limit = "蛟肴ｺ"; }
    else if (han >= 6) { base = 3000; limit = "霍ｳ貅"; }
    else if (han >= 5) { base = 2000; limit = "貅雋ｫ"; }
    else {
      const fuRounded = Math.ceil(fu / 10) * 10;
      base = fuRounded * Math.pow(2, han + 2);
      if (base > 2000) { base = 2000; limit = "貅雋ｫ"; }
    }
    const bonus = riichi_sticks * 1000;
    let result;
    if (tsumo) {
      if (dealer) {
        const each = ceil100(base * 2) + honba * 100;
        result = { type: "繝・Δ・郁ｦｪ・・, each_from_all: each, total: each * 3 + bonus };
      } else {
        const fromDealer = ceil100(base * 2) + honba * 100;
        const fromOther = ceil100(base) + honba * 100;
        result = { type: "繝・Δ・亥ｭ撰ｼ・, from_dealer: fromDealer, from_others_each: fromOther, total: fromDealer + fromOther * 2 + bonus };
      }
    } else {
      const pay = ceil100(base * (dealer ? 6 : 4)) + honba * 300;
      result = { type: dealer ? "繝ｭ繝ｳ・郁ｦｪ・・ : "繝ｭ繝ｳ・亥ｭ撰ｼ・, from_discarder: pay, total: pay + bonus };
    }
    return asText({ han, fu: han >= 5 ? null : fu, limit, base_points: base, ...result });
  },
);

// ---------- Ninja Crispi (FN100J) cooking guide ----------
const CRISPI = [
  { keys: ["繝悶Ο繝・さ繝ｪ繝ｼ"], food: "繝悶Ο繝・さ繝ｪ繝ｼ・・譬ｪ縲∵ｲｹ繧偵∪縺ｶ縺呻ｼ・, mode: "繧ｯ繝ｪ繧ｹ繝・, minutes: "10縲・5蛻・, halfway: "騾比ｸｭ縺ｧ豺ｷ縺懊ｋ" },
  { keys: ["繧｢繧ｹ繝代Λ"], food: "繧｢繧ｹ繝代Λ繧ｬ繧ｹ・・譚滂ｼ・, mode: "繧ｯ繝ｪ繧ｹ繝・, minutes: "15縲・0蛻・, halfway: "讒伜ｭ舌ｒ隕九※陬剰ｿ斐☆" },
  { keys: ["繝代・繝ｪ繧ｫ", "繝斐・繝槭Φ"], food: "繝代・繝ｪ繧ｫ・・蛟九・/4蛻・ｊ・・, mode: "繧ｯ繝ｪ繧ｹ繝・, minutes: "30縲・5蛻・, halfway: "騾比ｸｭ縺ｧ陬剰ｿ斐☆" },
  { keys: ["謇狗ｾｽ", "繝√く繝ｳ繧ｦ繧｣繝ｳ繧ｰ"], food: "鮓乗焔鄒ｽ・亥腰螻､縺ｫ荳ｦ縺ｹ繧矩㍼縺ｾ縺ｧ・・, mode: "繧ｯ繝ｪ繧ｹ繝・, minutes: "30縲・5蛻・, halfway: "2蝗樊ｷｷ縺懊ｋ" },
  { keys: ["蜚先恕縺・, "縺九ｉ縺ゅ￡", "繧ｫ繝ｩ繧｢繧ｲ"], food: "鮓上ｂ繧ょ柏謠壹￡・亥腰螻､・・, mode: "繝吶う繧ｯ繝ｻ繝ｭ繝ｼ繧ｹ繝・, minutes: "蜷郁ｨ育ｴ・0蛻・, halfway: "10蛻・〒陬剰ｿ斐☆縲ゆｸ逡ｪ蜴壹＞驛ｨ蛻・〒轣ｫ縺ｮ騾壹ｊ繧堤｢ｺ隱・ },
  { keys: ["魄ｭ", "繧ｵ繝ｼ繝｢繝ｳ", "鬲・], food: "魄ｭ縺ｪ縺ｩ縺ｮ鬲壹ヵ繧｣繝ｬ", mode: "繝吶う繧ｯ繝ｻ繝ｭ繝ｼ繧ｹ繝・, minutes: "譌ｩ繧√↓遒ｺ隱搾ｼ育岼螳峨・譎る俣縺ｯ譛ｪ讀懆ｨｼ・・, halfway: "霄ｫ縺後⊇縺舌ｌ縲∽ｸｭ蠢・′荳埼乗・縺ｫ縺ｪ縺｣縺溘ｉ螳梧・" },
  { keys: ["繝斐じ", "繝代Φ"], food: "谿九ｊ繝斐じ繝ｻ繝代Φ", mode: "繝ｪ繧ｯ繝ｪ繧ｹ繝・, minutes: "3縲・蛻・°繧臥｢ｺ隱・, halfway: "繝√・繧ｺ縺梧ｺｶ縺代∫函蝨ｰ縺後き繝ｪ繝・→縺励◆繧牙ｮ梧・" },
  { keys: ["謠壹￡迚ｩ", "諠｣闖・, "繝輔Λ繧､"], food: "謠壹￡迚ｩ縺ｮ貂ｩ繧∫峩縺・, mode: "繝ｪ繧ｯ繝ｪ繧ｹ繝・, minutes: "5蛻・°繧臥｢ｺ隱・, halfway: "陦｣縺御ｹｾ縺・※繧ｫ繝ｪ繝・→縺励◆繧牙ｮ梧・" },
  { keys: ["繝昴ユ繝・, "繝輔Λ繧､繝峨・繝・ヨ", "蜀ｷ蜃・], food: "蜀ｷ蜃阪・繝・ヨ繝ｻ蜀ｷ蜃阪せ繝翫ャ繧ｯ", mode: "繧ｯ繝ｪ繧ｹ繝・, minutes: "繝代ャ繧ｱ繝ｼ繧ｸ縺ｮ繧ｨ繧｢繝輔Λ繧､繝､繝ｼ逶ｮ螳峨・髟ｷ繧∝・縺九ｉ", halfway: "騾比ｸｭ縺ｧ謖ｯ縺｣縺ｦ縲∬牡縺ｧ莉穂ｸ翫′繧翫ｒ蛻､譁ｭ" },
];
server.tool(
  "crispi_plan",
  "Cooking guide for the Japanese Ninja Crispi FN100J (mode + minutes only; the JP model has no temperature setting). Returns a starting range from the verified chart in the operator's recipe skill. Always check through the glass; ranges are starting points, not guarantees.",
  { food: z.string().min(1).describe("鬟滓攝蜷搾ｼ井ｾ・ 繝悶Ο繝・さ繝ｪ繝ｼ縲∝柏謠壹￡縲√ヴ繧ｶ・・) },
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
      ...pub, note: "蜊伜ｱ､縺ｫ荳ｦ縺ｹ繧九・縺悟・蠑上・謗ｨ螂ｨ縲よ凾髢薙・逶ｮ螳峨〒縲∝字縺ｿ縺ｨ驥上〒螟峨ｏ繧翫∪縺吶・,
    });
  },
);

server.tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);



}