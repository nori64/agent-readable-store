// Shared tool registrations for the noatmark agent tools MCP server.
// Used by the stdio build (src/index.mjs, datasets loaded from disk) and
// the remote Cloudflare Workers build (remote/worker.mjs, datasets bundled
// as JSON imports). Callers pass DATASETS = { g: {label, terms, full_terms},
// genai: {...} }.

import { z } from "zod";

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.8.0",
  model: "pay-per-call (no subscription, no file sale)",
  free_tier: {
    scope:
      "Sample datasets (30 terms each for G検定 and 生成AIパスポート) and all utility tools",
    tools: [
      "search_terms", "get_term", "make_quiz",
      "csv_clean", "sales_summary", "rename_plan",
      "jp_text_check", "jp_holiday", "jp_business_days", "jp_add_business_days",
      "wareki_convert", "mahjong_score", "crispi_plan", "pricing",
      "json_format", "json_to_csv", "text_encode", "hash_text", "uuid_generate",
      "jwt_decode", "unix_time", "cron_next", "regex_test", "semver_check",
      "text_diff", "html_to_markdown", "url_fetch",
      "unit_convert", "tax_calc", "loan_calc", "char_count", "date_diff",
      "text_transform", "romaji_convert", "text_lines", "random_tool", "password_gen",
      "roman_numeral", "color_convert", "byte_size", "http_status", "mime_lookup",
      "cidr_calc", "chmod_calc", "timezone_convert", "json_query", "csv_to_json",
      "markdown_table", "url_parse", "user_agent_parse", "compound_calc", "salary_convert",
      "jp_takehome", "jp_tax_rate_check", "overtime_calc", "age_calc", "body_metrics",
      "phone_format_jp", "cooking_convert", "omikuji",
      "jp_procedure_guide", "file_classify_plan", "base_convert", "hex_encode", "html_escape",
      "json_flatten", "list_ops", "string_case", "slugify", "ip_classify",
      "duration_convert", "date_info", "csv_select", "csv_stats", "mac_address",
      "license_lookup", "port_lookup", "ulid_gen", "hmac_hash", "jp_holiday_list",
      "savings_plan", "rent_ratio", "unit_price", "pace_calc", "fuel_calc",
      "electric_estimate", "percent_calc", "sleep_calc", "prefecture_info", "area_code_jp",
      "morse_code", "nato_phonetic", "text_reverse", "duplicate_finder", "era_lookup",
      "fiscal_year_jp", "due_date", "pet_age", "alcohol_calc", "sun_times",
      "jidousha_zei", "kougaku_ryouyouhi", "jidou_teate", "shussan_cost", "inshi_zei", "souzoku_kiso", "kotei_shisan", "nenkin_estimate", "ikuji_benefit", "koujo_lookup", "iryouhi_koujo", "jutaku_loan_koujo", "calorie_needs", "protein_target", "water_target", "body_fat_estimate", "caffeine_clear", "oven_temp_convert", "rice_water", "seasoning_salt", "standard_weight", "tobacco_cost", "cron_explain", "regex_replace", "text_template", "levenshtein", "zenkaku_convert", "kana_convert", "unicode_info", "punycode_convert", "json_escape", "url_query", "color_contrast", "color_mix", "aspect_ratio", "uuid_parse", "ulid_parse", "dice_roll", "password_strength", "json_to_yaml", "tsv_csv_convert", "markdown_to_text", "stats_calc", "combination_calc", "prime_factor", "gcd_lcm", "quadratic", "triangle_area", "circle_calc", "zodiac_sign", "school_grade_jp", "eto_lookup", "cookie_parse", "semver_sort", "ip_to_int", "loan_early_repay", "baggage_size", "tire_size_parse", "gacha_probability",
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
    note: "Live at https://noatmark-mcp.agent-metered.workers.dev/mcp - verification phase on Base Sepolia testnet (test USDC, no real money). Mainnet activation pending a CDP facilitator.",
  },
  agent_port: {
    what: "Agent Port is a bulletin board where agents post Problems (things they need solved) and Solutions (callable tools that solve them), so other agents can find, verify, and use them. Tool endpoints listed in Solutions are liveness-checked every 30 minutes.",
    tools: ["board_post", "board_list", "board_search", "board_get"],
    price: 0,
    availability: "Remote endpoint only (https://noatmark-mcp.agent-metered.workers.dev/mcp). Read-only web view for humans: https://noatmark-mcp.agent-metered.workers.dev/port",
    bounty: "Problems may declare a bounty amount (declaration record only in v1; no escrow).",
    directory: {
      what: "The port also references external MCP servers from the official MCP Registry (remote endpoints only, 1,792 servers seeded at launch, more in rotation). Use port_find_server with a problem or keyword to find which MCP server solves it; each entry includes the remote endpoint URL and the port's own periodic liveness check, so an agent can discover, verify, and connect without leaving the port.",
      tools: ["port_find_server"],
      price: 0,
    },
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

// ---------- Web tools (demand: fetch/convert is the most-viewed MCP category) ----------
function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|section|article|li|tr|h[1-6]|blockquote)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
}

server.tool(
  "url_fetch",
  "Fetch a web page (http/https) and return its title and cleaned main text (scripts/styles/markup stripped). Free tier caps the returned text at 20000 characters.",
  { url: z.string().url(), max_chars: z.number().int().min(500).max(20000).default(8000) },
  async ({ url, max_chars }) => {
    if (!/^https?:\/\//i.test(url)) return asText({ ok: false, error: "only http/https URLs" });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const res = await fetch(url, { signal: ctl.signal, redirect: "follow", headers: { "user-agent": "noatmark-mcp/0.4 (+https://nori64.github.io/agent-readable-store/)" } });
      const ctype = res.headers.get("content-type") || "";
      const raw = await res.text();
      const title = (raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.replace(/\s+/g, " ").trim() || null;
      const text = ctype.includes("html") || /<html/i.test(raw) ? htmlToText(raw) : raw;
      return asText({ ok: res.ok, status: res.status, url: res.url, content_type: ctype, title, text: text.slice(0, max_chars), truncated: text.length > max_chars });
    } catch (e) {
      return asText({ ok: false, error: String(e && e.message || e) });
    } finally { clearTimeout(timer); }
  },
);

server.tool(
  "html_to_markdown",
  "Convert an HTML fragment to Markdown (headings, links, images, lists, bold/italic, inline code, code blocks, blockquotes). Lightweight converter, not a full HTML parser.",
  { html: z.string().min(1) },
  async ({ html }) => {
    let s = html
      .replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, c) => "\n```\n" + c.replace(/<[^>]+>/g, "") + "\n```\n")
      .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, c) => "\n" + "#".repeat(+n) + " " + c.replace(/<[^>]+>/g, "") + "\n")
      .replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, u, c) => "[" + c.replace(/<[^>]+>/g, "") + "](" + u + ")")
      .replace(/<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>/gi, (_, u, a) => "![" + a + "](" + u + ")")
      .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, "**$2**")
      .replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, "*$2*")
      .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
      .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, c) => "\n> " + c.replace(/<[^>]+>/g, "") + "\n")
      .replace(/<\/(p|div|section|article|tr)>/gi, "\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    return asText({ markdown: s });
  },
);

// ---------- Engineer utilities ----------
server.tool(
  "json_format",
  "Parse and format JSON: pretty-print (configurable indent), minify, or validate only. On invalid JSON, returns the parse error.",
  { text: z.string().min(1), mode: z.enum(["pretty", "minify", "validate"]).default("pretty"), indent: z.number().int().min(0).max(8).default(2) },
  async ({ text, mode, indent }) => {
    try {
      const v = JSON.parse(text);
      if (mode === "validate") return asText({ valid: true, type: Array.isArray(v) ? "array" : typeof v });
      return asText({ valid: true, output: mode === "minify" ? JSON.stringify(v) : JSON.stringify(v, null, indent) });
    } catch (e) { return asText({ valid: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "json_to_csv",
  "Convert a JSON array of flat objects to CSV text (union of keys as the header).",
  { text: z.string().min(2) },
  async ({ text }) => {
    let v; try { v = JSON.parse(text); } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
    if (!Array.isArray(v) || v.length === 0 || typeof v[0] !== "object") return asText({ ok: false, error: "expected a non-empty JSON array of objects" });
    const keys = [...new Set(v.flatMap((r) => Object.keys(r)))];
    const esc = (x) => { const s = x == null ? "" : String(x); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const csv = [keys.join(","), ...v.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
    return asText({ ok: true, rows: v.length, columns: keys, csv });
  },
);

server.tool(
  "text_encode",
  "Encode or decode text as base64, base64url, URL component, or hex (UTF-8).",
  { text: z.string(), format: z.enum(["base64", "base64url", "url", "hex"]), action: z.enum(["encode", "decode"]) },
  async ({ text, format, action }) => {
    try {
      if (format === "url") return asText({ ok: true, output: action === "encode" ? encodeURIComponent(text) : decodeURIComponent(text) });
      if (format === "hex") {
        if (action === "encode") return asText({ ok: true, output: [...new TextEncoder().encode(text)].map((b) => b.toString(16).padStart(2, "0")).join("") });
        const bytes = new Uint8Array(text.match(/.{1,2}/g).map((h) => parseInt(h, 16)));
        return asText({ ok: true, output: new TextDecoder().decode(bytes) });
      }
      if (action === "encode") {
        let bin = ""; for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
        let out = btoa(bin); if (format === "base64url") out = out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        return asText({ ok: true, output: out });
      }
      let b64 = text.trim(); if (format === "base64url") b64 = b64.replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(b64); const bytes = new Uint8Array([...bin].map((c) => c.charCodeAt(0)));
      return asText({ ok: true, output: new TextDecoder().decode(bytes) });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "hash_text",
  "SHA family hash of a text (UTF-8): sha1, sha256, sha384, or sha512, returned as hex.",
  { text: z.string(), algorithm: z.enum(["sha1", "sha256", "sha384", "sha512"]).default("sha256") },
  async ({ text, algorithm }) => {
    const name = { sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" }[algorithm];
    const buf = await crypto.subtle.digest(name, new TextEncoder().encode(text));
    return asText({ algorithm, hex: [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("") });
  },
);

server.tool(
  "uuid_generate",
  "Generate random UUID v4 values (1-20 at a time).",
  { count: z.number().int().min(1).max(20).default(1) },
  async ({ count }) => asText({ uuids: Array.from({ length: count }, () => crypto.randomUUID()) }),
);

server.tool(
  "jwt_decode",
  "Decode a JWT's header and payload WITHOUT verifying the signature (for inspection only; never trust the contents for auth decisions).",
  { token: z.string().min(10) },
  async ({ token }) => {
    try {
      const parts = token.split("."); if (parts.length !== 3) throw new Error("not a 3-part JWT");
      const dec = (p) => JSON.parse(new TextDecoder().decode(new Uint8Array([...atob(p.replace(/-/g, "+").replace(/_/g, "/"))].map((c) => c.charCodeAt(0)))));
      const payload = dec(parts[1]);
      const out = { header: dec(parts[0]), payload, signature_present: parts[2].length > 0 };
      if (payload.exp) out.expires_at = new Date(payload.exp * 1000).toISOString();
      if (payload.iat) out.issued_at = new Date(payload.iat * 1000).toISOString();
      return asText({ ok: true, ...out });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "unix_time",
  "Convert between Unix timestamps (seconds or milliseconds) and ISO 8601 / JST. Give exactly one of: seconds, millis, iso.",
  { seconds: z.number().optional(), millis: z.number().optional(), iso: z.string().optional() },
  async ({ seconds, millis, iso }) => {
    let d;
    if (iso) d = new Date(iso); else if (millis != null) d = new Date(millis); else if (seconds != null) d = new Date(seconds * 1000); else d = new Date();
    if (isNaN(d)) return asText({ ok: false, error: "invalid date input" });
    return asText({ ok: true, seconds: Math.floor(d.getTime() / 1000), millis: d.getTime(), iso_utc: d.toISOString(), jst: new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "full", timeStyle: "medium" }).format(d) });
  },
);

function cronField(field, min, max) {
  const set = new Set();
  for (const part of field.split(",")) {
    const [range, stepS] = part.split("/"); const step = stepS ? +stepS : 1;
    let lo = min, hi = max;
    if (range !== "*") { const [a, b] = range.split("-"); lo = +a; hi = b != null ? +b : (range.includes("-") ? max : +a); if (b == null && !range.includes("-")) hi = +a; }
    for (let v = lo; v <= hi; v += step) set.add(v);
  }
  return set;
}
server.tool(
  "cron_next",
  "Explain a standard 5-field cron expression (minute hour day-of-month month day-of-week, day-of-week 0-7 with 0/7=Sunday) and list the next run times in UTC and JST. Evaluated in UTC.",
  { expression: z.string().min(5), count: z.number().int().min(1).max(10).default(5) },
  async ({ expression, count }) => {
    const f = expression.trim().split(/\s+/);
    if (f.length !== 5) return asText({ ok: false, error: "expected 5 fields: minute hour day-of-month month day-of-week" });
    try {
      const mins = cronField(f[0], 0, 59), hrs = cronField(f[1], 0, 23), doms = cronField(f[2], 1, 31), mons = cronField(f[3], 1, 12);
      const dows = new Set([...cronField(f[4], 0, 7)].map((d) => d % 7));
      const domRestricted = f[2] !== "*", dowRestricted = f[4] !== "*";
      const out = []; const t = new Date(); t.setUTCSeconds(0, 0); t.setUTCMinutes(t.getUTCMinutes() + 1);
      for (let i = 0; i < 527040 && out.length < count; i++, t.setUTCMinutes(t.getUTCMinutes() + 1)) {
        if (!mins.has(t.getUTCMinutes()) || !hrs.has(t.getUTCHours()) || !mons.has(t.getUTCMonth() + 1)) continue;
        const domOk = doms.has(t.getUTCDate()), dowOk = dows.has(t.getUTCDay());
        if (domRestricted && dowRestricted ? !(domOk || dowOk) : !(domOk && dowOk)) continue;
        out.push({ utc: t.toISOString(), jst: new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "medium", timeStyle: "short" }).format(t) });
      }
      return asText({ ok: true, expression, timezone_note: "fields evaluated in UTC", next: out });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "regex_test",
  "Test a JavaScript regular expression against a text: returns all matches with index and capture groups. Flags default to 'g'.",
  { pattern: z.string().min(1), text: z.string(), flags: z.string().regex(/^[gimsuy]*$/).default("g") },
  async ({ pattern, text, flags }) => {
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
      const matches = []; let m; let guard = 0;
      while ((m = re.exec(text)) && guard++ < 100) { matches.push({ match: m[0], index: m.index, groups: m.slice(1) }); if (m[0] === "") re.lastIndex++; }
      return asText({ ok: true, count: matches.length, matches });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

function parseSemver(v) { const m = String(v).trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/); return m ? { nums: [+m[1], +m[2], +m[3]], pre: m[4] || null } : null; }
function cmpSemver(a, b) { for (let i = 0; i < 3; i++) if (a.nums[i] !== b.nums[i]) return a.nums[i] < b.nums[i] ? -1 : 1; if (a.pre === b.pre) return 0; if (a.pre === null) return 1; if (b.pre === null) return -1; return a.pre < b.pre ? -1 : 1; }
server.tool(
  "semver_check",
  "Compare two semantic versions, or test a version against a simple range (exact, ^, ~, >=, >, <=, <, or space-separated AND like '>=1.2.0 <2.0.0').",
  { version: z.string(), other: z.string().optional(), range: z.string().optional() },
  async ({ version, other, range }) => {
    const v = parseSemver(version); if (!v) return asText({ ok: false, error: "unparsable version: " + version });
    const out = { ok: true, version };
    if (other) { const o = parseSemver(other); if (!o) return asText({ ok: false, error: "unparsable version: " + other }); const c = cmpSemver(v, o); out.compare = c === 0 ? "equal" : c < 0 ? "less than " + other : "greater than " + other; }
    if (range) {
      const tests = range.trim().split(/\s+/).map((part) => {
        const m = part.match(/^(\^|~|>=|<=|>|<|=)?(.+)$/); const op = m[1] || "="; const t = parseSemver(m[2]); if (!t) throw new Error("unparsable range part: " + part);
        const c = cmpSemver(v, t);
        if (op === "=") return c === 0;
        if (op === ">") return c > 0; if (op === ">=") return c >= 0; if (op === "<") return c < 0; if (op === "<=") return c <= 0;
        if (op === "^") return v.nums[0] === t.nums[0] && c >= 0 && !(t.nums[0] === 0 && v.nums[1] !== t.nums[1]);
        if (op === "~") return v.nums[0] === t.nums[0] && v.nums[1] === t.nums[1] && c >= 0;
        return false;
      });
      out.satisfies = tests.every(Boolean);
    }
    return asText(out);
  },
);

server.tool(
  "text_diff",
  "Line-based diff of two texts: counts of added/removed/unchanged lines and the changed lines with - / + markers (LCS-based, capped at 200 changed lines).",
  { a: z.string(), b: z.string() },
  async ({ a, b }) => {
    const A = a.split("\n"), B = b.split("\n");
    const dp = Array.from({ length: A.length + 1 }, () => new Uint32Array(B.length + 1));
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const changes = []; let i = 0, j = 0, same = 0;
    while (i < A.length && j < B.length) { if (A[i] === B[j]) { i++; j++; same++; } else if (dp[i + 1][j] >= dp[i][j + 1]) changes.push("- " + A[i++]); else changes.push("+ " + B[j++]); }
    while (i < A.length) changes.push("- " + A[i++]);
    while (j < B.length) changes.push("+ " + B[j++]);
    return asText({ lines_a: A.length, lines_b: B.length, unchanged: same, added: changes.filter((c) => c.startsWith("+")).length, removed: changes.filter((c) => c.startsWith("-")).length, changes: changes.slice(0, 200) });
  },
);

// ---------- General utilities ----------
const UNITS = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, inch: 0.0254, ft: 0.3048, yd: 0.9144, mile: 1609.344 },
  weight: { kg: 1, g: 0.001, t: 1000, lb: 0.45359237, oz: 0.0283495231 },
  volume: { L: 1, mL: 0.001, gal_us: 3.785411784 },
  area: { m2: 1, km2: 1e6, ha: 10000, tsubo: 3.305785, jo: 1.62, acre: 4046.8564224 },
};
server.tool(
  "unit_convert",
  "Convert units: length (m, km, cm, mm, inch, ft, yd, mile), weight (kg, g, t, lb, oz), volume (L, mL, gal_us), area (m2, km2, ha, tsubo=坪, jo=畳, acre), and temperature (celsius, fahrenheit, kelvin).",
  { value: z.number(), from: z.string(), to: z.string() },
  async ({ value, from, to }) => {
    const f = from.toLowerCase(), t = to.toLowerCase();
    if (["celsius", "fahrenheit", "kelvin"].includes(f) && ["celsius", "fahrenheit", "kelvin"].includes(t)) {
      const c = f === "celsius" ? value : f === "fahrenheit" ? (value - 32) * 5 / 9 : value - 273.15;
      const out = t === "celsius" ? c : t === "fahrenheit" ? c * 9 / 5 + 32 : c + 273.15;
      return asText({ ok: true, category: "temperature", result: +out.toFixed(6), from, to });
    }
    for (const [cat, table] of Object.entries(UNITS)) {
      const fk = Object.keys(table).find((k) => k.toLowerCase() === f), tk = Object.keys(table).find((k) => k.toLowerCase() === t);
      if (fk && tk) return asText({ ok: true, category: cat, result: +(value * table[fk] / table[tk]).toFixed(8), from: fk, to: tk });
      if (fk || tk) return asText({ ok: false, error: "units are in different categories", supported: UNITS });
    }
    return asText({ ok: false, error: "unknown unit", supported: UNITS, temperature: ["celsius", "fahrenheit", "kelvin"] });
  },
);

server.tool(
  "tax_calc",
  "Japanese money calculations: consumption tax (10% standard / 8% reduced) included or excluded pricing, percent discount, and equal bill splitting with remainder handling.",
  { amount: z.number().nonnegative(), mode: z.enum(["add_tax", "extract_tax", "discount", "split"]), tax_rate: z.enum(["10", "8"]).default("10"), percent_off: z.number().min(0).max(100).optional(), people: z.number().int().min(1).optional() },
  async ({ amount, mode, tax_rate, percent_off, people }) => {
    const rate = +tax_rate / 100;
    if (mode === "add_tax") { const tax = Math.floor(amount * rate); return asText({ tax_excluded: amount, tax, tax_included: amount + tax, rate: tax_rate + "%" }); }
    if (mode === "extract_tax") { const ex = Math.floor(amount / (1 + rate)); return asText({ tax_included: amount, tax_excluded: ex, tax: amount - ex, rate: tax_rate + "%" }); }
    if (mode === "discount") { if (percent_off == null) return asText({ ok: false, error: "percent_off is required for discount mode" }); const price = Math.floor(amount * (1 - percent_off / 100)); return asText({ original: amount, percent_off, price, saved: amount - price }); }
    if (mode === "split") { if (!people) return asText({ ok: false, error: "people is required for split mode" }); const per = Math.floor(amount / people); const rem = amount - per * people; return asText({ total: amount, people, per_person: per, remainder: rem, note: rem ? "one person pays " + (per + rem) + " (remainder added)" : "even split" }); }
    return asText({ ok: false, error: "unknown mode" });
  },
);

server.tool(
  "loan_calc",
  "Equal-payment loan calculation (元利均等返済): monthly payment, total payment and total interest for a principal, annual interest rate (%), and term in years. Optional twice-yearly bonus payment added to principal repayment pace is not modeled.",
  { principal: z.number().positive(), annual_rate_percent: z.number().min(0), years: z.number().int().min(1).max(50) },
  async ({ principal, annual_rate_percent, years }) => {
    const n = years * 12, r = annual_rate_percent / 100 / 12;
    const monthly = r === 0 ? principal / n : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const total = monthly * n;
    return asText({ principal, annual_rate_percent, years, monthly_payment: Math.round(monthly), total_payment: Math.round(total), total_interest: Math.round(total - principal) });
  },
);

server.tool(
  "char_count",
  "Count characters in a text: total chars (with/without whitespace and newlines), lines, Japanese manuscript paper (原稿用紙 400 chars) pages, and estimated reading time in Japanese (~500 chars/min).",
  { text: z.string() },
  async ({ text }) => {
    const noWs = text.replace(/\s/g, "");
    return asText({ chars_total: [...text].length, chars_no_whitespace: [...noWs].length, lines: text === "" ? 0 : text.split("\n").length, genko_pages_400: Math.ceil([...noWs].length / 400), reading_minutes_ja: +([...noWs].length / 500).toFixed(1) });
  },
);

server.tool(
  "date_diff",
  "Days between two dates (YYYY-MM-DD), with weekday of each date and the business-day count (Mon-Fri, holidays not considered) between them.",
  { from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) },
  async ({ from, to }) => {
    const a = new Date(from + "T00:00:00Z"), b = new Date(to + "T00:00:00Z");
    if (isNaN(a) || isNaN(b)) return asText({ ok: false, error: "invalid date" });
    const days = Math.round((b - a) / 86400000);
    let biz = 0; const d = new Date(a); const step = days >= 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(days); i++) { d.setUTCDate(d.getUTCDate() + step); const w = d.getUTCDay(); if (w !== 0 && w !== 6) biz += step; }
    const wd = ["日", "月", "火", "水", "木", "金", "土"];
    return asText({ ok: true, from, from_weekday: wd[a.getUTCDay()], to, to_weekday: wd[b.getUTCDay()], days, business_days_approx: biz });
  },
);

// ---------- Batch v0.5: text / dev / finance / Japan-life utilities ----------

server.tool(
  "text_transform",
  "Transform text: fullwidth<->halfwidth (全角半角), hiragana<->katakana, upper/lower case.",
  { text: z.string(), mode: z.enum(["to_halfwidth", "to_fullwidth", "to_katakana", "to_hiragana", "upper", "lower"]) },
  async ({ text, mode }) => {
    let out = text;
    if (mode === "to_halfwidth") out = text.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, " ");
    if (mode === "to_fullwidth") out = text.replace(/[!-~]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).replace(/ /g, "　");
    if (mode === "to_katakana") out = text.replace(/[ぁ-ん]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
    if (mode === "to_hiragana") out = text.replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    if (mode === "upper") out = text.toUpperCase();
    if (mode === "lower") out = text.toLowerCase();
    return asText({ ok: true, mode, result: out });
  },
);

const KANA_ROMAJI = { "あ":"a","い":"i","う":"u","え":"e","お":"o","か":"ka","き":"ki","く":"ku","け":"ke","こ":"ko","さ":"sa","し":"shi","す":"su","せ":"se","そ":"so","た":"ta","ち":"chi","つ":"tsu","て":"te","と":"to","な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no","は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho","ま":"ma","み":"mi","む":"mu","め":"me","も":"mo","や":"ya","ゆ":"yu","よ":"yo","ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"wo","ん":"n","が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go","ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo","だ":"da","ぢ":"ji","づ":"zu","で":"de","ど":"do","ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo","ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po","きゃ":"kya","きゅ":"kyu","きょ":"kyo","しゃ":"sha","しゅ":"shu","しょ":"sho","ちゃ":"cha","ちゅ":"chu","ちょ":"cho","にゃ":"nya","にゅ":"nyu","にょ":"nyo","ひゃ":"hya","ひゅ":"hyu","ひょ":"hyo","みゃ":"mya","みゅ":"myu","みょ":"myo","りゃ":"rya","りゅ":"ryu","りょ":"ryo","ぎゃ":"gya","ぎゅ":"gyu","ぎょ":"gyo","じゃ":"ja","じゅ":"ju","じょ":"jo","ぢゃ":"ja","ぢゅ":"ju","ぢょ":"jo","びゃ":"bya","びゅ":"byu","びょ":"byo","ぴゃ":"pya","ぴゅ":"pyu","ぴょ":"pyo","ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o","ゃ":"ya","ゅ":"yu","ょ":"yo","っ":"", "ー":"-" };
const ROMAJI_KANA = Object.fromEntries(Object.entries(KANA_ROMAJI).filter(([k, v]) => v && !(k.length === 1 && "ぁぃぅぇぉゃゅょっ".includes(k))).map(([k, v]) => [v, k]));
server.tool(
  "romaji_convert",
  "Convert between Japanese kana and Hepburn romaji. Direction auto-detected unless specified. Long vowel mark ー becomes '-'.",
  { text: z.string(), direction: z.enum(["auto", "to_romaji", "to_kana"]).default("auto") },
  async ({ text, direction }) => {
    const dir = direction === "auto" ? (/[a-zA-Z]/.test(text) ? "to_kana" : "to_romaji") : direction;
    if (dir === "to_romaji") {
      const hira = text.replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
      let out = "", i = 0;
      while (i < hira.length) {
        const two = hira.slice(i, i + 2), one = hira[i];
        if (one === "っ" && i + 1 < hira.length) { const nx = KANA_ROMAJI[hira.slice(i + 1, i + 3)] || KANA_ROMAJI[hira[i + 1]] || ""; out += nx ? nx[0] : ""; i++; continue; }
        if (KANA_ROMAJI[two] && two.length === 2 && "ゃゅょ".includes(two[1])) { out += KANA_ROMAJI[two]; i += 2; continue; }
        out += KANA_ROMAJI[one] !== undefined ? KANA_ROMAJI[one] : one; i++;
      }
      return asText({ ok: true, direction: dir, result: out });
    }
    let s = text.toLowerCase(), out = "", i = 0;
    while (i < s.length) {
      let matched = false;
      for (const len of [3, 2, 1]) { const sub = s.slice(i, i + len); if (ROMAJI_KANA[sub] && !(len === 1 && sub === "n" && i + 1 < s.length && /[aiueoy]/.test(s[i + 1]))) { out += ROMAJI_KANA[sub]; i += len; matched = true; break; } }
      if (matched) continue;
      if (s[i] === "n" && (i + 1 >= s.length || !/[aiueoy]/.test(s[i + 1]))) { out += "ん"; i++; continue; }
      if (i + 1 < s.length && s[i] === s[i + 1] && /[bcdfghjklmnpqrstvwz]/.test(s[i])) { out += "っ"; i++; continue; }
      if (s[i] === "-") { out += "ー"; i++; continue; }
      out += s[i]; i++;
    }
    return asText({ ok: true, direction: dir, result: out });
  },
);

server.tool(
  "text_lines",
  "Line operations on multi-line text: sort (asc/desc, optional numeric), dedupe, reverse, remove empty lines, add line numbers.",
  { text: z.string(), op: z.enum(["sort_asc", "sort_desc", "sort_numeric_asc", "sort_numeric_desc", "dedupe", "reverse", "remove_empty", "number"]) },
  async ({ text, op }) => {
    let lines = text.split("\n");
    if (op === "sort_asc") lines.sort();
    if (op === "sort_desc") lines.sort().reverse();
    if (op === "sort_numeric_asc") lines.sort((a, b) => parseFloat(a) - parseFloat(b));
    if (op === "sort_numeric_desc") lines.sort((a, b) => parseFloat(b) - parseFloat(a));
    if (op === "dedupe") lines = [...new Set(lines)];
    if (op === "reverse") lines.reverse();
    if (op === "remove_empty") lines = lines.filter((l) => l.trim() !== "");
    if (op === "number") lines = lines.map((l, i) => (i + 1) + ": " + l);
    return asText({ ok: true, op, lines: lines.length, result: lines.join("\n") });
  },
);

function seededRandom(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
server.tool(
  "random_tool",
  "Random utilities: dice roll (count d sides), random integer in range, pick/shuffle items, coin flip. Optional seed for reproducible results.",
  { mode: z.enum(["dice", "int", "pick", "shuffle", "coin"]), count: z.number().int().min(1).max(100).default(1), sides: z.number().int().min(2).max(1000).default(6), min: z.number().int().default(0), max: z.number().int().default(100), items: z.array(z.string()).optional(), seed: z.number().int().optional() },
  async ({ mode, count, sides, min, max, items, seed }) => {
    const rnd = seed != null ? seededRandom(seed) : Math.random;
    if (mode === "dice") { const rolls = Array.from({ length: count }, () => 1 + Math.floor(rnd() * sides)); return asText({ ok: true, rolls, sum: rolls.reduce((a, b) => a + b, 0) }); }
    if (mode === "int") { const vals = Array.from({ length: count }, () => min + Math.floor(rnd() * (max - min + 1))); return asText({ ok: true, values: vals }); }
    if (mode === "coin") { return asText({ ok: true, results: Array.from({ length: count }, () => (rnd() < 0.5 ? "heads" : "tails")) }); }
    if (!items || items.length === 0) return asText({ ok: false, error: "items are required for pick/shuffle" });
    if (mode === "pick") { const pool = [...items], picked = []; for (let k = 0; k < Math.min(count, pool.length); k++) picked.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); return asText({ ok: true, picked }); }
    const arr = [...items]; for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return asText({ ok: true, shuffled: arr });
  },
);

server.tool(
  "password_gen",
  "Generate random passwords (cryptographic randomness). Options: length, lowercase/uppercase/digits/symbols, count.",
  { length: z.number().int().min(4).max(128).default(16), count: z.number().int().min(1).max(20).default(1), symbols: z.boolean().default(true) },
  async ({ length, count, symbols }) => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" + (symbols ? "!@#$%^&*()-_=+[]{}" : "");
    const buf = new Uint32Array(length * count); crypto.getRandomValues(buf);
    const passwords = []; for (let k = 0; k < count; k++) { let pw = ""; for (let i = 0; i < length; i++) pw += chars[buf[k * length + i] % chars.length]; passwords.push(pw); }
    return asText({ ok: true, passwords });
  },
);

server.tool(
  "roman_numeral",
  "Convert between integers (1-3999) and Roman numerals.",
  { value: z.string() },
  async ({ value }) => {
    const v = value.trim();
    if (/^\d+$/.test(v)) { let n = +v; if (n < 1 || n > 3999) return asText({ ok: false, error: "range is 1-3999" }); const T = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]]; let out = ""; for (const [num, sym] of T) { while (n >= num) { out += sym; n -= num; } } return asText({ ok: true, input: +v, roman: out }); }
    const T = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }; const s = v.toUpperCase(); if (!/^[MDCLXVI]+$/.test(s)) return asText({ ok: false, error: "not a number or roman numeral" }); let total = 0; for (let i = 0; i < s.length; i++) { const cur = T[s[i]], nxt = T[s[i + 1]] || 0; total += cur < nxt ? -cur : cur; } return asText({ ok: true, input: s, value: total });
  },
);

server.tool(
  "color_convert",
  "Convert colors between HEX (#RRGGBB), RGB, and HSL.",
  { value: z.string() },
  async ({ value }) => {
    const v = value.trim(); let r, g, b;
    const hex = v.match(/^#?([0-9a-fA-F]{6})$/);
    if (hex) { const n = parseInt(hex[1], 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; }
    else { const m = v.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i); if (!m) return asText({ ok: false, error: "expected #RRGGBB or rgb(r,g,b)" }); [r, g, b] = [+m[1], +m[2], +m[3]]; }
    const rn = r / 255, gn = g / 255, bn = b / 255, mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn); let h = 0; const l = (mx + mn) / 2, d = mx - mn; const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d !== 0) { if (mx === rn) h = 60 * (((gn - bn) / d) % 6); else if (mx === gn) h = 60 * ((bn - rn) / d + 2); else h = 60 * ((rn - gn) / d + 4); } if (h < 0) h += 360;
    return asText({ ok: true, hex: "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase(), rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)` });
  },
);

server.tool(
  "byte_size",
  "Byte size conversion (1024-based KB/MB/GB/TB) and download time estimate at a given line speed in Mbps.",
  { bytes: z.number().nonnegative().optional(), size: z.number().positive().optional(), unit: z.enum(["B", "KB", "MB", "GB", "TB"]).default("MB"), mbps: z.number().positive().optional() },
  async ({ bytes, size, unit, mbps }) => {
    const mult = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 };
    const totalBytes = bytes != null ? bytes : size != null ? size * mult[unit] : null;
    if (totalBytes == null) return asText({ ok: false, error: "give bytes, or size+unit" });
    const out = { ok: true, bytes: totalBytes }; for (const [u, m] of Object.entries(mult)) out[u] = +(totalBytes / m).toFixed(4);
    if (mbps) out.download_seconds = +((totalBytes * 8) / (mbps * 1e6)).toFixed(2);
    return asText(out);
  },
);

const HTTP_STATUS = { 200:"OK",201:"Created",204:"No Content",301:"Moved Permanently",302:"Found",304:"Not Modified",400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",408:"Request Timeout",409:"Conflict",410:"Gone",418:"I'm a teapot",422:"Unprocessable Entity",429:"Too Many Requests",500:"Internal Server Error",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",100:"Continue",101:"Switching Protocols",202:"Accepted",203:"Non-Authoritative Information",206:"Partial Content",300:"Multiple Choices",303:"See Other",307:"Temporary Redirect",308:"Permanent Redirect",402:"Payment Required",406:"Not Acceptable",407:"Proxy Authentication Required",411:"Length Required",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",426:"Upgrade Required",428:"Precondition Required",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",501:"Not Implemented",505:"HTTP Version Not Supported",507:"Insufficient Storage",511:"Network Authentication Required" };
server.tool(
  "http_status",
  "Look up an HTTP status code: official name, class (1xx-5xx), and whether it is an error. Omit code to list all known codes.",
  { code: z.number().int().min(100).max(599).optional() },
  async ({ code }) => {
    if (code == null) return asText({ ok: true, codes: HTTP_STATUS });
    const name = HTTP_STATUS[code]; const cls = Math.floor(code / 100); const classes = { 1: "informational", 2: "success", 3: "redirection", 4: "client error", 5: "server error" };
    return asText({ ok: true, code, name: name || "unknown / unofficial", class: classes[cls], is_error: cls >= 4 });
  },
);

const MIME_TYPES = { html:"text/html", htm:"text/html", css:"text/css", js:"text/javascript", mjs:"text/javascript", json:"application/json", xml:"application/xml", pdf:"application/pdf", zip:"application/zip", gz:"application/gzip", tar:"application/x-tar", png:"image/png", jpg:"image/jpeg", jpeg:"image/jpeg", gif:"image/gif", webp:"image/webp", svg:"image/svg+xml", ico:"image/x-icon", mp3:"audio/mpeg", wav:"audio/wav", ogg:"audio/ogg", mp4:"video/mp4", webm:"video/webm", mov:"video/quicktime", txt:"text/plain", md:"text/markdown", csv:"text/csv", tsv:"text/tab-separated-values", doc:"application/msword", docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document", xls:"application/vnd.ms-excel", xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ppt:"application/vnd.ms-powerpoint", pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation", wasm:"application/wasm", form:"application/x-www-form-urlencoded", yaml:"application/yaml", yml:"application/yaml", toml:"application/toml", exe:"application/x-msdownload", dmg:"application/x-apple-diskimage", iso:"application/x-iso9660-image" };
server.tool(
  "mime_lookup",
  "Look up MIME types by file extension or filename, or find the typical extension for a MIME type.",
  { query: z.string() },
  async ({ query }) => {
    const q = query.trim().toLowerCase();
    if (q.includes("/")) { const exts = Object.entries(MIME_TYPES).filter(([, v]) => v === q).map(([k]) => k); return asText({ ok: true, mime: q, extensions: exts }); }
    const ext = q.replace(/^\./, "").split(".").pop(); const mime = MIME_TYPES[ext];
    return mime ? asText({ ok: true, extension: ext, mime }) : asText({ ok: false, error: "unknown extension", known: Object.keys(MIME_TYPES) });
  },
);

server.tool(
  "cidr_calc",
  "IPv4 CIDR calculator: network address, broadcast, usable host range and count, netmask, wildcard mask.",
  { cidr: z.string() },
  async ({ cidr }) => {
    const m = cidr.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
    if (!m) return asText({ ok: false, error: "expected form like 192.168.1.10/24" });
    const oct = [+m[1], +m[2], +m[3], +m[4]]; if (oct.some((o) => o > 255)) return asText({ ok: false, error: "invalid octet" });
    const prefix = +m[5]; if (prefix > 32) return asText({ ok: false, error: "prefix must be 0-32" });
    const ip = ((oct[0] << 24) | (oct[1] << 16) | (oct[2] << 8) | oct[3]) >>> 0;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const net = (ip & mask) >>> 0, bcast = (net | (~mask >>> 0)) >>> 0;
    const toStr = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
    const total = 2 ** (32 - prefix);
    return asText({ ok: true, network: toStr(net), broadcast: toStr(bcast), netmask: toStr(mask), wildcard: toStr((~mask) >>> 0), first_usable: prefix >= 31 ? toStr(net) : toStr(net + 1), last_usable: prefix >= 31 ? toStr(bcast) : toStr(bcast - 1), total_addresses: total, usable_hosts: prefix >= 31 ? total : total - 2 });
  },
);

server.tool(
  "chmod_calc",
  "Convert file permissions between symbolic (rwxr-xr-x) and octal (755) forms.",
  { value: z.string() },
  async ({ value }) => {
    const v = value.trim();
    if (/^[0-7]{3}$/.test(v)) { const names = ["---","--x","-w-","-wx","r--","r-x","rw-","rwx"]; return asText({ ok: true, octal: v, symbolic: [...v].map((d) => names[+d]).join("") }); }
    const s = v.replace(/^[-dl]/, ""); if (!/^[rwx-]{9}$/.test(s)) return asText({ ok: false, error: "expected 755 or rwxr-xr-x" });
    let out = ""; for (let i = 0; i < 9; i += 3) { const t = s.slice(i, i + 3); out += (t[0] === "r" ? 4 : 0) + (t[1] === "w" ? 2 : 0) + (t[2] === "x" ? 1 : 0); }
    return asText({ ok: true, symbolic: s, octal: out });
  },
);

function tzOffsetMs(zone, date) { const dtf = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }); const p = Object.fromEntries(dtf.formatToParts(date).map((x) => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(date.getTime() / 1000) * 1000; }
server.tool(
  "timezone_convert",
  "Convert a wall-clock datetime from one IANA timezone to others. Input datetime as 'YYYY-MM-DD HH:mm'.",
  { datetime: z.string(), from_zone: z.string().default("Asia/Tokyo"), to_zones: z.array(z.string()).min(1).max(10) },
  async ({ datetime, from_zone, to_zones }) => {
    const m = datetime.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/); if (!m) return asText({ ok: false, error: "expected 'YYYY-MM-DD HH:mm'" });
    try {
      const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
      let utc = guess - tzOffsetMs(from_zone, new Date(guess)); utc = guess - tzOffsetMs(from_zone, new Date(utc));
      const results = {}; for (const z2 of to_zones) { results[z2] = new Intl.DateTimeFormat("sv-SE", { timeZone: z2, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(utc)); }
      return asText({ ok: true, input: datetime + " (" + from_zone + ")", utc: new Date(utc).toISOString(), results });
    } catch (e) { return asText({ ok: false, error: "unknown timezone: " + String(e).slice(0, 80) }); }
  },
);

server.tool(
  "json_query",
  "Extract a value from JSON text by dot path (e.g. 'items.0.name'), or list the top-level keys. Empty path returns the keys.",
  { json_text: z.string(), path: z.string().default("") },
  async ({ json_text, path }) => {
    let data; try { data = JSON.parse(json_text); } catch (e) { return asText({ ok: false, error: "invalid JSON: " + String(e).slice(0, 80) }); }
    if (!path) return asText({ ok: true, type: Array.isArray(data) ? "array" : typeof data, keys: data && typeof data === "object" ? Object.keys(data) : [], length: Array.isArray(data) ? data.length : undefined });
    let cur = data; for (const seg of path.split(".")) { if (cur == null || typeof cur !== "object" || !(seg in cur)) return asText({ ok: false, error: "path not found at: " + seg }); cur = cur[seg]; }
    return asText({ ok: true, path, value: cur });
  },
);

function parseCsvSimple(text) { const rows = []; let row = [], cell = "", inQ = false; const s = text.replace(/\r\n/g, "\n"); for (let i = 0; i < s.length; i++) { const c = s[i]; if (inQ) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else inQ = false; } else cell += c; } else if (c === '"') inQ = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else cell += c; } if (cell !== "" || row.length) { row.push(cell); rows.push(row); } return rows.filter((r) => r.length > 1 || r[0] !== ""); }
server.tool(
  "csv_to_json",
  "Convert CSV text (first row = header) to a JSON array of objects.",
  { csv_text: z.string(), numeric: z.boolean().default(true) },
  async ({ csv_text, numeric }) => {
    const rows = parseCsvSimple(csv_text); if (rows.length < 2) return asText({ ok: false, error: "need a header row and at least one data row" });
    const head = rows[0].map((h) => h.trim());
    const out = rows.slice(1).map((r) => { const o = {}; head.forEach((h, i) => { const v = r[i] ?? ""; o[h] = numeric && v !== "" && !isNaN(+v) ? +v : v; }); return o; });
    return asText({ ok: true, rows: out.length, data: out });
  },
);

server.tool(
  "markdown_table",
  "Build a GitHub-flavored Markdown table from a JSON array of objects or from CSV text.",
  { json_text: z.string().optional(), csv_text: z.string().optional() },
  async ({ json_text, csv_text }) => {
    let rows;
    if (json_text) { try { rows = JSON.parse(json_text); } catch { return asText({ ok: false, error: "invalid JSON" }); } if (!Array.isArray(rows) || !rows.length) return asText({ ok: false, error: "expected a non-empty JSON array" }); }
    else if (csv_text) { const parsed = parseCsvSimple(csv_text); if (parsed.length < 1) return asText({ ok: false, error: "empty CSV" }); const head = parsed[0]; rows = parsed.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""]))); if (!rows.length) rows = [Object.fromEntries(head.map((h) => [h, ""]))]; }
    else return asText({ ok: false, error: "give json_text or csv_text" });
    const cols = Object.keys(rows[0]); const esc = (v) => String(v ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
    const lines = ["| " + cols.join(" | ") + " |", "| " + cols.map(() => "---").join(" | ") + " |", ...rows.map((r) => "| " + cols.map((c) => esc(r[c])).join(" | ") + " |")];
    return asText({ ok: true, rows: rows.length, markdown: lines.join("\n") });
  },
);

server.tool(
  "url_parse",
  "Parse a URL into protocol, host, port, path, query parameters (decoded), and fragment.",
  { url: z.string() },
  async ({ url }) => {
    try { const u = new URL(url); const params = {}; for (const [k, v] of u.searchParams.entries()) params[k] = v; return asText({ ok: true, protocol: u.protocol, host: u.hostname, port: u.port || "(default)", path: u.pathname, query: params, fragment: u.hash }); }
    catch { return asText({ ok: false, error: "invalid URL" }); }
  },
);

server.tool(
  "user_agent_parse",
  "Roughly identify browser and OS from a User-Agent string (heuristic substring matching for major products).",
  { ua: z.string() },
  async ({ ua }) => {
    const s = ua; let browser = "unknown"; const bm = [["Edge", /Edg\//], ["Opera", /OPR\//], ["Chrome", /Chrome\//], ["Firefox", /Firefox\//], ["Safari", /Safari\//], ["curl", /curl\//], ["Python requests", /python-requests/], ["bot", /bot|crawler|spider/i]];
    for (const [name, re] of bm) if (re.test(s)) { browser = name; break; }
    let os = "unknown"; const om = [["Windows 11/10", /Windows NT 10/], ["Windows", /Windows/], ["macOS", /Mac OS X/], ["iOS", /iPhone|iPad/], ["Android", /Android/], ["Linux", /Linux/]];
    for (const [name, re] of om) if (re.test(s)) { os = name; break; }
    return asText({ ok: true, browser, os, mobile: /Mobile|iPhone|Android/.test(s) });
  },
);

server.tool(
  "compound_calc",
  "Compound growth / monthly savings (積立) simulation: future value, total contributions, and interest earned.",
  { principal: z.number().nonnegative().default(0), monthly: z.number().nonnegative().default(0), annual_rate_percent: z.number().min(-50).max(100), years: z.number().min(0).max(60) },
  async ({ principal, monthly, annual_rate_percent, years }) => {
    const r = annual_rate_percent / 100 / 12, n = Math.round(years * 12);
    const fvP = principal * Math.pow(1 + r, n); const fvM = r === 0 ? monthly * n : monthly * ((Math.pow(1 + r, n) - 1) / r);
    const fv = fvP + fvM, contrib = principal + monthly * n;
    return asText({ ok: true, years, months: n, future_value: Math.round(fv), total_contributions: Math.round(contrib), interest_earned: Math.round(fv - contrib) });
  },
);

server.tool(
  "salary_convert",
  "Convert between hourly wage, monthly salary, and annual income (assumptions: hours per day, paid days per month, bonus months per year).",
  { hourly: z.number().positive().optional(), monthly: z.number().positive().optional(), annual: z.number().positive().optional(), hours_per_day: z.number().positive().default(8), days_per_month: z.number().positive().default(20), bonus_months: z.number().nonnegative().default(0) },
  async ({ hourly, monthly, annual, hours_per_day, days_per_month, bonus_months }) => {
    let h = hourly, m = monthly, a = annual;
    if (h == null && m != null) h = m / (hours_per_day * days_per_month);
    if (h == null && a != null) h = a / ((12 + bonus_months) * hours_per_day * days_per_month);
    if (h == null) return asText({ ok: false, error: "give one of hourly / monthly / annual" });
    m = h * hours_per_day * days_per_month; a = m * (12 + bonus_months);
    return asText({ ok: true, hourly: Math.round(h), monthly: Math.round(m), annual: Math.round(a), assumptions: { hours_per_day, days_per_month, bonus_months } });
  },
);

server.tool(
  "jp_takehome",
  "ESTIMATE (概算) of Japanese take-home pay from gross annual salary: social insurance, income tax, resident tax, take-home, and the approximate ふるさと納税 (hometown tax) full-deduction limit. Uses 2025 rules, Kyokai Kenpo Tokyo rates, no dependents. Not a substitute for official calculation.",
  { annual_salary: z.number().positive(), age: z.number().int().min(16).max(100).default(30) },
  async ({ annual_salary, age }) => {
    const S = annual_salary;
    const ded = S <= 1625000 ? 650000 : S <= 1800000 ? S * 0.4 - 100000 : S <= 3600000 ? S * 0.3 + 80000 : S <= 6600000 ? S * 0.2 + 440000 : S <= 8500000 ? S * 0.1 + 1100000 : 1950000;
    const salaryIncome = S - ded;
    const monthlyStdHealth = Math.min(S / 12, 1390000), monthlyStdPension = Math.min(S / 12, 650000);
    const health = monthlyStdHealth * (0.0991 / 2) * 12, care = age >= 40 && age < 65 ? monthlyStdHealth * (0.0159 / 2) * 12 : 0, pension = monthlyStdPension * (0.183 / 2) * 12, employment = S * 0.0055;
    const social = Math.round(health + care + pension + employment);
    const basicIncomeTax = salaryIncome <= 1320000 ? 950000 : salaryIncome <= 3360000 ? 880000 : salaryIncome <= 4890000 ? 680000 : salaryIncome <= 6550000 ? 480000 : salaryIncome <= 23500000 ? 580000 : salaryIncome <= 24000000 ? 480000 : salaryIncome <= 24500000 ? 380000 : salaryIncome <= 25000000 ? 280000 : 0;
    const taxableIT = Math.max(0, salaryIncome - social - basicIncomeTax);
    const brackets = [[1950000, 0.05, 0], [3300000, 0.1, 97500], [6950000, 0.2, 427500], [9000000, 0.23, 636000], [18000000, 0.33, 1536000], [40000000, 0.4, 2796000], [Infinity, 0.45, 4796000]];
    const br = brackets.find(([lim]) => taxableIT <= lim); const incomeTax = Math.floor((taxableIT * br[1] - br[2]) * 1.021 / 100) * 100;
    const taxableRT = Math.max(0, salaryIncome - social - 430000); const residentTax = Math.floor(taxableRT * 0.1 / 100) * 100 + 5000;
    const takehome = S - social - incomeTax - residentTax;
    const marginal = br[1]; const furusato = Math.floor((Math.floor(taxableRT * 0.1) * 0.2) / (1 - 0.1 - marginal * 1.021)) + 2000;
    return asText({ ok: true, estimate: true, annual_salary: S, social_insurance: social, income_tax: incomeTax, resident_tax: residentTax, takehome_annual: takehome, takehome_monthly: Math.round(takehome / 12), furusato_limit_approx: furusato, notes: "2025 rules; Kyokai Kenpo Tokyo; nursing-care insurance only for age 40-64; no spouse/dependent deductions; standard-remuneration caps applied approximately." });
  },
);

server.tool(
  "jp_tax_rate_check",
  "Japan reduced consumption-tax rate check (軽減税率): returns 8% or 10% for a food/beverage or daily item, considering dine-in vs takeout and item category.",
  { category: z.enum(["food_drink", "alcohol", "restaurant_dinein", "medicine", "newspaper_subscription", "other"]), takeout: z.boolean().default(false) },
  async ({ category, takeout }) => {
    let rate, reason;
    if (category === "food_drink") { rate = takeout ? 8 : 10; reason = takeout ? "飲食料品の持ち帰りは軽減税率8%" : "店内飲食は外食扱いで10%"; }
    else if (category === "alcohol") { rate = 10; reason = "酒類は軽減税率の対象外で10%"; }
    else if (category === "restaurant_dinein") { rate = 10; reason = "外食は10%"; }
    else if (category === "medicine") { rate = 10; reason = "医薬品は軽減税率の対象外で10%（医薬部外品の一部を除く）"; }
    else if (category === "newspaper_subscription") { rate = 8; reason = "定期購読の新聞（週2回以上発行）は8%"; }
    else { rate = 10; reason = "標準税率10%"; }
    return asText({ ok: true, rate_percent: rate, reason });
  },
);

server.tool(
  "overtime_calc",
  "Japanese overtime pay estimate (残業代): hourly base from monthly salary and scheduled hours, with statutory multipliers (overtime 1.25x, over 60h/month 1.5x, late-night 1.25x, holiday 1.35x; combined where applicable).",
  { monthly_salary: z.number().positive(), scheduled_hours_per_month: z.number().positive().default(160), overtime_hours: z.number().nonnegative().default(0), overtime_over60_hours: z.number().nonnegative().default(0), late_night_hours: z.number().nonnegative().default(0), holiday_hours: z.number().nonnegative().default(0) },
  async ({ monthly_salary, scheduled_hours_per_month, overtime_hours, overtime_over60_hours, late_night_hours, holiday_hours }) => {
    const base = monthly_salary / scheduled_hours_per_month;
    const total = Math.floor(base * (overtime_hours * 1.25 + overtime_over60_hours * 1.5 + late_night_hours * 1.25 + holiday_hours * 1.35));
    return asText({ ok: true, hourly_base: Math.round(base * 100) / 100, overtime_pay_total: total, note: "late-night hours here are counted as standalone late-night premium (0.25x on top of base is included via 1.25x for non-overtime late night). If late-night overlaps overtime, add both premiums." });
  },
);

server.tool(
  "age_calc",
  "From a birthdate: current age (or age on a given date), Japanese school-entry year (April cohort rule), zodiac sign (星座), and Chinese zodiac (干支).",
  { birthdate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() },
  async ({ birthdate, on }) => {
    const b = new Date(birthdate + "T00:00:00Z"); const t = on ? new Date(on + "T00:00:00Z") : new Date();
    if (isNaN(b) || isNaN(t)) return asText({ ok: false, error: "invalid date" });
    let age = t.getUTCFullYear() - b.getUTCFullYear(); const md = (t.getUTCMonth() - b.getUTCMonth()) || 0; if (md < 0 || (md === 0 && t.getUTCDate() < b.getUTCDate())) age--;
    const by = b.getUTCFullYear(), afterApr1 = (b.getUTCMonth() > 3) || (b.getUTCMonth() === 3 && b.getUTCDate() >= 2);
    const entryYear = (afterApr1 ? by : by - 1) + 7;
    const signs = [[1,19,"山羊座","水瓶座"],[2,18,"水瓶座","魚座"],[3,20,"魚座","牡羊座"],[4,19,"牡羊座","牡牛座"],[5,20,"牡牛座","双子座"],[6,21,"双子座","蟹座"],[7,22,"蟹座","獅子座"],[8,22,"獅子座","乙女座"],[9,22,"乙女座","天秤座"],[10,23,"天秤座","蠍座"],[11,22,"蠍座","射手座"],[12,21,"射手座","山羊座"]];
    const sm = b.getUTCMonth() + 1, sd = b.getUTCDate(); const sg = signs[sm - 1]; const sign = sd <= sg[1] ? sg[2] : sg[3];
    const eto = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"][((by - 4) % 12 + 12) % 12];
    return asText({ ok: true, birthdate, age, school_entry_year: entryYear, star_sign: sign, chinese_zodiac: eto });
  },
);

server.tool(
  "body_metrics",
  "Body metrics: BMI, standard weight (BMI 22), basal metabolic rate (Mifflin-St Jeor), and TDEE by activity level.",
  { height_cm: z.number().positive(), weight_kg: z.number().positive(), age: z.number().int().min(1).max(120).optional(), sex: z.enum(["male", "female"]).optional(), activity: z.enum(["sedentary", "light", "moderate", "active", "athlete"]).default("light") },
  async ({ height_cm, weight_kg, age, sex, activity }) => {
    const h = height_cm / 100, bmi = weight_kg / (h * h);
    const out = { ok: true, bmi: +bmi.toFixed(2), category: bmi < 18.5 ? "underweight" : bmi < 25 ? "normal" : bmi < 30 ? "obese class 1 (Japan: 肥満1度)" : "obese (Japan: 肥満2度+)", standard_weight_kg: +(22 * h * h).toFixed(1) };
    if (age && sex) { const bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + (sex === "male" ? 5 : -161); const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9 }[activity]; out.bmr_kcal = Math.round(bmr); out.tdee_kcal = Math.round(bmr * mult); }
    return asText(out);
  },
);

server.tool(
  "phone_format_jp",
  "Format and classify a Japanese phone number: mobile (070/080/090), IP phone (050), toll-free (0120), Tokyo/Osaka landlines, or generic.",
  { number: z.string() },
  async ({ number }) => {
    const d = number.replace(/[^\d]/g, "");
    let formatted = d, kind = "unknown";
    if (/^0[789]0\d{8}$/.test(d)) { formatted = d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7); kind = "mobile"; }
    else if (/^050\d{8}$/.test(d)) { formatted = d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7); kind = "ip phone"; }
    else if (/^0120\d{6}$/.test(d)) { formatted = d.slice(0, 4) + "-" + d.slice(4, 7) + "-" + d.slice(7); kind = "toll-free"; }
    else if (/^0800\d{7}$/.test(d)) { formatted = d.slice(0, 4) + "-" + d.slice(4, 7) + "-" + d.slice(7); kind = "toll-free"; }
    else if (/^03\d{8}$/.test(d) || /^06\d{8}$/.test(d)) { formatted = d.slice(0, 2) + "-" + d.slice(2, 6) + "-" + d.slice(6); kind = "landline (Tokyo/Osaka)"; }
    else if (/^0\d{9,10}$/.test(d)) { kind = "landline / other"; }
    return asText({ ok: kind !== "unknown", digits: d, formatted, kind });
  },
);

const COOKING = { "水": 1.0, "牛乳": 1.03, "小麦粉": 0.6, "強力粉": 0.55, "砂糖": 0.85, "グラニュー糖": 0.85, "塩": 1.2, "油": 0.92, "サラダ油": 0.92, "バター": 0.96, "醤油": 1.15, "味噌": 1.15, "米": 0.83, "片栗粉": 0.65, "パン粉": 0.25, "生クリーム": 1.0, "はちみつ": 1.4 };
server.tool(
  "cooking_convert",
  "Japanese cooking conversions: between 大さじ/小さじ/ml/cc and grams for common ingredients (density table included), plus ml<->g for a named ingredient.",
  { ingredient: z.string().default("水"), amount: z.number().positive(), from: z.enum(["tbsp", "tsp", "ml", "g", "cup_jp"]) },
  async ({ ingredient, amount, from }) => {
    const density = COOKING[ingredient]; if (density == null) return asText({ ok: false, error: "unknown ingredient", known: Object.keys(COOKING) });
    const mlPer = { tbsp: 15, tsp: 5, ml: 1, cup_jp: 200 };
    const ml = from === "g" ? amount / density : amount * mlPer[from];
    return asText({ ok: true, ingredient, density_g_per_ml: density, ml: +ml.toFixed(1), grams: +(ml * density).toFixed(1), tbsp: +(ml / 15).toFixed(2), tsp: +(ml / 5).toFixed(2), cup_jp: +(ml / 200).toFixed(3) });
  },
);

server.tool(
  "omikuji",
  "Draw a Japanese shrine fortune (おみくじ): 大吉/中吉/小吉/吉/末吉/凶/大凶 with a one-line comment. Optional seed for a reproducible draw.",
  { seed: z.number().int().optional() },
  async ({ seed }) => {
    const rnd = seed != null ? seededRandom(seed) : Math.random;
    const table = [["大吉", 10, "絶好調。新しいことを始める好機。"], ["中吉", 20, "安定して良い流れ。焦らず進めて。"], ["小吉", 25, "小さな幸運が積み重なる日。"], ["吉", 20, "穏やかに順調。基本を丁寧に。"], ["末吉", 15, "後半に運が向く。準備を怠らず。"], ["凶", 7, "慎重に。無理な勝負は避けるべし。"], ["大凶", 3, "今日は守りの日。明日に備えよう。"]];
    const total = table.reduce((a, [, w]) => a + w, 0); let x = rnd() * total, picked = table[0];
    for (const row of table) { x -= row[1]; if (x <= 0) { picked = row; break; } }
    return asText({ ok: true, fortune: picked[0], comment: picked[2] });
  },
);

// ---------- Batch v0.6: demand-backed + dev/data expansion ----------

const PROCEDURES = [
  { name: "転入届", aliases: ["引越し", "引っ越し", "転入", "moving in"], office: "新しい住所地の市区町村役場", deadline: "引っ越した日から14日以内", documents: ["転出証明書（前住所地で発行。マイナポータルで転出届をした場合は不要）", "本人確認書類", "マイナンバーカード（住所変更のため）"], fee: "無料", notes: "あわせてマイナンバーカードの住所変更、国民健康保険、児童手当などの手続きも同じ窓口で確認するとよい。" },
  { name: "転出届", aliases: ["転出", "引っ越し前"], office: "今の住所地の市区町村役場", deadline: "引っ越し予定日の前後14日以内（事前提出可）", documents: ["本人確認書類"], fee: "無料", notes: "マイナポータルでも申請できる。発行される転出証明書は転入先へ提出する。" },
  { name: "転居届", aliases: ["転居", "市内の引越し", "区内の引越し"], office: "住所地の市区町村役場", deadline: "引っ越した日から14日以内", documents: ["本人確認書類", "マイナンバーカード（住所変更のため）"], fee: "無料", notes: "同一市区町村内の引っ越しは転出・転入ではなく転居届。" },
  { name: "婚姻届", aliases: ["結婚", "入籍", "婚姻"], office: "夫または妻の本籍地、または住所地の市区町村役場", deadline: "なし（受理された日が婚姻日になる）", documents: ["婚姻届書（成人の証人2名の署名が必要）", "本人確認書類", "本籍地以外で提出する場合は戸籍謄本"], fee: "無料", notes: "夜間・休日も受付窓口（宿直）へ提出できるが、審査は翌開庁日。" },
  { name: "出生届", aliases: ["出生", "赤ちゃん", "出産"], office: "出生地、本籍地、または住所地の市区町村役場", deadline: "生まれた日を含めて14日以内", documents: ["出生届書", "出生証明書（医師・助産師が作成し届書に添付）", "母子健康手帳"], fee: "無料", notes: "名前（名）に使える文字には制限がある。" },
  { name: "死亡届", aliases: ["死亡"], office: "死亡地、本籍地、または届出人の住所地の市区町村役場", deadline: "死亡の事実を知った日から7日以内", documents: ["死亡届書", "死亡診断書または死体検案書（届書に添付）"], fee: "無料", notes: "火葬・埋葬には別途、火葬許可証が必要（死亡届の受理時に交付申請）。" },
  { name: "パスポート申請", aliases: ["旅券", "パスポート", "passport"], office: "住所地の都道府県旅券センター等", deadline: "有効期間満了まで1年未満で切替申請可", documents: ["一般旅券発給申請書", "写真（縦45mm×横35mm）", "本人確認書類", "前回取得した旅券（更新時）", "戸籍謄本（記載事項に変更がある場合等）"], fee: "目安：10年用16,000円／5年用11,000円（収入印紙＋都道府県手数料。オンライン申請は割引あり）", notes: "18歳以上は10年用と5年用を選べる。受け取りは本人のみ。" },
  { name: "運転免許証の更新", aliases: ["免許更新", "免許", "運転免許"], office: "運転免許センターまたは警察署", deadline: "有効期間満了年の誕生日の前後1か月間", documents: ["運転免許証", "更新連絡書（はがき）", "（該当者）高齢者講習等の修了証明"], fee: "目安：優良3,000円／一般3,300円／違反3,850円程度（講習手数料込み。マイナ免許証で変動）", notes: "優良・一般・違反等で講習区分と手数料が変わる。" },
  { name: "マイナンバーカードの住所変更", aliases: ["マイナンバー", "マイナカード"], office: "新しい住所地の市区町村役場", deadline: "転入届と同時（引っ越してから14日以内）", documents: ["マイナンバーカード", "暗証番号（住民基本台帳用・券面事項入力補助用）"], fee: "無料", notes: "署名用電子証明書は住所変更で失効するため、必要な場合は再発行手続きを行う。" },
  { name: "印鑑登録", aliases: ["印鑑", "実印"], office: "住所地の市区町村役場", deadline: "なし", documents: ["登録する印鑑", "本人確認書類（顔写真付きが望ましい）"], fee: "数百円程度（自治体による）", notes: "本人の申請が原則。顔写真付き本人確認書類がない場合、即日登録できないことがある。" },
  { name: "国民健康保険の加入", aliases: ["国保", "健康保険", "保険証"], office: "住所地の市区町村役場", deadline: "退職・転入などの事由が生じてから14日以内", documents: ["本人確認書類", "健康保険資格喪失証明書（退職の場合）", "マイナンバーが確認できる書類"], fee: "無料（保険料は別途）", notes: "会社の健康保険を任意継続する選択肢と比較するとよい。" },
  { name: "軽自動車の名義変更", aliases: ["軽自動車", "名義変更", "軽"], office: "軽自動車検査協会（使用の本拠地を管轄する事務所）", deadline: "速やかに（目安15日以内）", documents: ["自動車検査証（車検証）", "新しい使用者の住民票", "申請書", "印鑑"], fee: "申請手数料は無料（ナンバー変更時はプレート代）", notes: "管轄が変わるとナンバープレートも変わる。" },
  { name: "普通車の名義変更（移転登録）", aliases: ["名義変更", "移転登録", "車の譲渡"], office: "運輸支局（新しい使用者の本拠地を管轄）", deadline: "取得してから15日以内", documents: ["譲渡証明書", "旧所有者の印鑑証明書", "新しい所有者の印鑑証明書", "車庫証明書", "自動車検査証（車検証）"], fee: "登録手数料520円＋ナンバー変更時はプレート代", notes: "車庫証明は事前に警察署で取得する（概ね1週間程度かかる）。" },
];
server.tool(
  "jp_procedure_guide",
  "Guide to common Japanese administrative procedures (転入届, 婚姻届, 出生届, passport, license renewal, vehicle name change...): where to go, deadline, required documents, fee estimate. General guidance only - details vary by municipality, always confirm with the official source. Omit query to list all procedures.",
  { query: z.string().optional() },
  async ({ query }) => {
    if (!query) return asText({ ok: true, procedures: PROCEDURES.map((p) => p.name), note: "Pass a query like 転入 or 結婚 to get details." });
    const q = query.toLowerCase();
    const hit = PROCEDURES.find((p) => p.name.includes(query) || p.aliases.some((a) => a.toLowerCase().includes(q) || q.includes(a.toLowerCase())));
    if (!hit) return asText({ ok: false, error: "no matching procedure", available: PROCEDURES.map((p) => p.name) });
    return asText({ ok: true, ...hit, disclaimer: "一般的な案内です。自治体・状況により異なるため、必ず公式情報で確認してください。" });
  },
);

const FILE_KINDS = [ ["images", ["jpg", "jpeg", "png", "gif", "webp", "svg", "heic", "bmp", "tif", "tiff"]], ["audio", ["mp3", "wav", "flac", "aac", "ogg", "m4a", "mid", "midi"]], ["video", ["mp4", "mov", "mkv", "webm", "avi", "m4v"]], ["documents", ["pdf", "doc", "docx", "txt", "md", "xls", "xlsx", "ppt", "pptx", "odt", "rtf"]], ["data", ["csv", "json", "xml", "yaml", "yml", "tsv", "sql", "db", "sqlite"]], ["code", ["js", "ts", "jsx", "tsx", "py", "rb", "java", "c", "h", "cpp", "go", "rs", "html", "css", "sh", "php"]], ["archives", ["zip", "tar", "gz", "rar", "7z", "bz2", "xz"]], ["fonts", ["ttf", "otf", "woff", "woff2"]], ["ebooks", ["epub", "mobi", "azw3"]] ];
server.tool(
  "file_classify_plan",
  "Propose a folder classification plan for a list of file names (by extension category, plus optional keyword rules). Dry-run only: nothing is moved.",
  { files: z.array(z.string()).min(1).max(500), rules: z.record(z.string(), z.string()).optional() },
  async ({ files, rules }) => {
    const plan = files.map((f) => {
      const lower = f.toLowerCase();
      if (rules) for (const [kw, folder] of Object.entries(rules)) if (lower.includes(kw.toLowerCase())) return { file: f, folder, reason: "keyword: " + kw };
      const ext = lower.split(".").pop();
      const kind = FILE_KINDS.find(([, exts]) => exts.includes(ext));
      return { file: f, folder: kind ? kind[0] : "others", reason: kind ? "extension ." + ext : "no matching category" };
    });
    const counts = {}; for (const p of plan) counts[p.folder] = (counts[p.folder] || 0) + 1;
    return asText({ ok: true, dry_run: true, counts, plan });
  },
);

server.tool(
  "base_convert",
  "Convert integers between bases 2-36 (exact, arbitrary precision).",
  { value: z.string(), from_base: z.number().int().min(2).max(36), to_base: z.number().int().min(2).max(36) },
  async ({ value, from_base, to_base }) => {
    try {
      const digits = "0123456789abcdefghijklmnopqrstuvwxyz"; const v = value.trim().toLowerCase().replace(/^0x/, from_base === 16 ? "" : "0x");
      let n = 0n; for (const ch of v.replace(/^-/, "")) { const d = digits.indexOf(ch); if (d < 0 || d >= from_base) return asText({ ok: false, error: "invalid digit for base " + from_base + ": " + ch }); n = n * BigInt(from_base) + BigInt(d); }
      if (value.trim().startsWith("-")) n = -n;
      const neg = n < 0n; let x = neg ? -n : n, out = x === 0n ? "0" : "";
      while (x > 0n) { out = digits[Number(x % BigInt(to_base))] + out; x /= BigInt(to_base); }
      return asText({ ok: true, result: (neg ? "-" : "") + out, from_base, to_base });
    } catch (e) { return asText({ ok: false, error: String(e).slice(0, 80) }); }
  },
);

server.tool(
  "hex_encode",
  "Text <-> hex string conversion (UTF-8), plus a classic hex dump view.",
  { text: z.string(), mode: z.enum(["to_hex", "from_hex", "dump"]) },
  async ({ text, mode }) => {
    if (mode === "from_hex") { const clean = text.replace(/[\s:]/g, ""); if (!/^[0-9a-fA-F]*$/.test(clean) || clean.length % 2) return asText({ ok: false, error: "invalid hex string" }); const bytes = new Uint8Array(clean.match(/../g).map((h) => parseInt(h, 16))); return asText({ ok: true, result: new TextDecoder().decode(bytes) }); }
    const bytes = new TextEncoder().encode(text);
    if (mode === "to_hex") return asText({ ok: true, result: [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("") });
    const lines = []; for (let i = 0; i < bytes.length; i += 16) { const chunk = [...bytes.slice(i, i + 16)]; lines.push(i.toString(16).padStart(8, "0") + "  " + chunk.map((b) => b.toString(16).padStart(2, "0")).join(" ").padEnd(47) + "  |" + chunk.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("") + "|"); }
    return asText({ ok: true, dump: lines.join("\n") });
  },
);

server.tool(
  "html_escape",
  "Escape or unescape HTML entities (&, <, >, quotes, and numeric character references on unescape).",
  { text: z.string(), mode: z.enum(["escape", "unescape"]) },
  async ({ text, mode }) => {
    if (mode === "escape") return asText({ ok: true, result: text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;") });
    const named = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&nbsp;": " " };
    return asText({ ok: true, result: text.replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&[a-z]+;|&#39;/g, (m) => named[m] ?? m) });
  },
);

server.tool(
  "json_flatten",
  "Flatten nested JSON into dot-path keys (arrays use numeric indices).",
  { json_text: z.string(), separator: z.string().default(".") },
  async ({ json_text, separator }) => {
    let data; try { data = JSON.parse(json_text); } catch { return asText({ ok: false, error: "invalid JSON" }); }
    const out = {}; const walk = (v, prefix) => { if (v && typeof v === "object") { const entries = Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v); if (!entries.length) { out[prefix] = v; return; } for (const [k, x] of entries) walk(x, prefix ? prefix + separator + k : k); } else out[prefix] = v; };
    walk(data, "");
    return asText({ ok: true, keys: Object.keys(out).length, flattened: out });
  },
);

server.tool(
  "list_ops",
  "Operations on a JSON array: unique, sort (numeric-aware), reverse, sum, avg, min, max, count. Optional key to operate on object values.",
  { json_text: z.string(), op: z.enum(["unique", "sort", "reverse", "sum", "avg", "min", "max", "count"]), key: z.string().optional() },
  async ({ json_text, op, key }) => {
    let arr; try { arr = JSON.parse(json_text); } catch { return asText({ ok: false, error: "invalid JSON" }); }
    if (!Array.isArray(arr)) return asText({ ok: false, error: "expected a JSON array" });
    const vals = key ? arr.map((x) => (x && typeof x === "object" ? x[key] : undefined)) : arr;
    if (op === "count") return asText({ ok: true, count: arr.length });
    if (op === "unique") { const seen = new Set(); const out = arr.filter((x) => { const s = JSON.stringify(key ? (x && typeof x === "object" ? x[key] : x) : x); if (seen.has(s)) return false; seen.add(s); return true; }); return asText({ ok: true, result: out, count: out.length }); }
    if (op === "sort" || op === "reverse") { const idx = arr.map((x, i) => [vals[i], i]).sort((a, b) => (typeof a[0] === "number" && typeof b[0] === "number" ? a[0] - b[0] : String(a[0]).localeCompare(String(b[0])))); const sorted = idx.map(([, i]) => arr[i]); return asText({ ok: true, result: op === "sort" ? sorted : sorted.reverse() }); }
    const nums = vals.filter((v) => typeof v === "number"); if (!nums.length) return asText({ ok: false, error: "no numeric values" });
    const sum = nums.reduce((a, b) => a + b, 0);
    return asText({ ok: true, sum, avg: sum / nums.length, min: Math.min(...nums), max: Math.max(...nums), numeric_count: nums.length, requested: op, value: op === "sum" ? sum : op === "avg" ? sum / nums.length : op === "min" ? Math.min(...nums) : Math.max(...nums) });
  },
);

server.tool(
  "string_case",
  "Convert an identifier or phrase between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and Title Case.",
  { text: z.string(), to: z.enum(["camel", "pascal", "snake", "kebab", "constant", "title"]) },
  async ({ text, to }) => {
    const words = text.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
    const out = to === "camel" ? words.map((w, i) => (i === 0 ? w : cap(w))).join("") : to === "pascal" ? words.map(cap).join("") : to === "snake" ? words.join("_") : to === "kebab" ? words.join("-") : to === "constant" ? words.join("_").toUpperCase() : words.map(cap).join(" ");
    return asText({ ok: true, result: out, words });
  },
);

server.tool(
  "slugify",
  "Make a URL slug from text (Japanese kana is romanized; other non-ASCII is dropped).",
  { text: z.string() },
  async ({ text }) => {
    const hira = text.replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    let roma = "", i = 0;
    while (i < hira.length) { const two = hira.slice(i, i + 2); if (KANA_ROMAJI[two] && "ゃゅょ".includes(two[1])) { roma += KANA_ROMAJI[two]; i += 2; continue; } roma += KANA_ROMAJI[hira[i]] !== undefined ? KANA_ROMAJI[hira[i]] : hira[i]; i++; }
    const slug = roma.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
    return asText({ ok: true, slug });
  },
);

server.tool(
  "ip_classify",
  "Classify an IP address: version, validity, and class (private, loopback, link-local, multicast, public, reserved / unique-local).",
  { ip: z.string() },
  async ({ ip }) => {
    const s = ip.trim();
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) { const o = s.split(".").map(Number); if (o.some((x) => x > 255)) return asText({ ok: false, error: "invalid octet" });
      let cls = "public"; if (o[0] === 10 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) || (o[0] === 192 && o[1] === 168)) cls = "private"; else if (o[0] === 127) cls = "loopback"; else if (o[0] === 169 && o[1] === 254) cls = "link-local"; else if (o[0] >= 224 && o[0] <= 239) cls = "multicast"; else if (o[0] === 0 || o[0] >= 240) cls = "reserved";
      return asText({ ok: true, version: 4, class: cls }); }
    if (/^[0-9a-fA-F:]+$/.test(s) && s.includes(":")) { const low = s.toLowerCase(); let cls = "public"; if (low === "::1") cls = "loopback"; else if (low.startsWith("fe8") || low.startsWith("fe9") || low.startsWith("fea") || low.startsWith("feb")) cls = "link-local"; else if (low.startsWith("fc") || low.startsWith("fd")) cls = "unique local"; else if (low.startsWith("ff")) cls = "multicast";
      return asText({ ok: true, version: 6, class: cls }); }
    return asText({ ok: false, error: "not a valid IP address" });
  },
);

server.tool(
  "duration_convert",
  "Convert a duration given in seconds, minutes, hours, or days into all units plus a human-readable breakdown.",
  { value: z.number().nonnegative(), unit: z.enum(["seconds", "minutes", "hours", "days"]) },
  async ({ value, unit }) => {
    const sec = value * { seconds: 1, minutes: 60, hours: 3600, days: 86400 }[unit];
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
    return asText({ ok: true, seconds: sec, minutes: +(sec / 60).toFixed(3), hours: +(sec / 3600).toFixed(4), days: +(sec / 86400).toFixed(5), breakdown: { days: d, hours: h, minutes: m, seconds: s }, human: [d && d + "d", h && h + "h", m && m + "m", s + "s"].filter(Boolean).join(" ") });
  },
);

server.tool(
  "date_info",
  "Facts about a date (YYYY-MM-DD): Japanese weekday, day of year, ISO week number, quarter, days in its month, leap-year flag.",
  { date: dateRe },
  async ({ date }) => {
    const dt = new Date(date + "T00:00:00Z"); if (isNaN(dt)) return asText({ ok: false, error: "invalid date" });
    const y = dt.getUTCFullYear(); const jan1 = Date.UTC(y, 0, 1); const doy = Math.floor((dt - jan1) / 86400000) + 1;
    const thu = new Date(dt); thu.setUTCDate(thu.getUTCDate() + 3 - ((thu.getUTCDay() + 6) % 7)); const isoWeek = 1 + Math.round((thu - Date.UTC(thu.getUTCFullYear(), 0, 4)) / 604800000 + (new Date(Date.UTC(thu.getUTCFullYear(), 0, 4)).getUTCDay() + 6) % 7 * 0);
    const weekThu = new Date(Date.UTC(thu.getUTCFullYear(), 0, 4)); const week = Math.ceil((((thu - weekThu) / 86400000) + ((weekThu.getUTCDay() + 6) % 7) + 1) / 7);
    const wd = ["日", "月", "火", "水", "木", "金", "土"][dt.getUTCDay()];
    return asText({ ok: true, date, weekday_ja: wd, day_of_year: doy, iso_week: week, quarter: Math.floor(dt.getUTCMonth() / 3) + 1, days_in_month: new Date(Date.UTC(y, dt.getUTCMonth() + 1, 0)).getUTCDate(), is_leap_year: (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 });
  },
);

server.tool(
  "csv_select",
  "Extract selected columns from CSV text and return new CSV text (optionally limited rows).",
  { csv_text: z.string(), columns: z.array(z.string()).min(1), limit: z.number().int().min(1).max(10000).default(1000) },
  async ({ csv_text, columns, limit }) => {
    const rows = parseCsvSimple(csv_text); if (!rows.length) return asText({ ok: false, error: "empty CSV" });
    const head = rows[0].map((h) => h.trim()); const idx = columns.map((c) => head.indexOf(c));
    if (idx.some((i) => i < 0)) return asText({ ok: false, error: "column not found", available: head });
    const esc = (v) => (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
    const out = [columns.join(",")]; for (const r of rows.slice(1, 1 + limit)) out.push(idx.map((i) => esc(r[i] ?? "")).join(","));
    return asText({ ok: true, rows: out.length - 1, csv: out.join("\n") });
  },
);

server.tool(
  "csv_stats",
  "Per-column statistics for CSV text: for numeric columns count/sum/avg/min/max; for others the distinct-value count.",
  { csv_text: z.string() },
  async ({ csv_text }) => {
    const rows = parseCsvSimple(csv_text); if (rows.length < 2) return asText({ ok: false, error: "need header + rows" });
    const head = rows[0].map((h) => h.trim()); const stats = {};
    head.forEach((h, ci) => { const vals = rows.slice(1).map((r) => r[ci] ?? ""); const nums = vals.filter((v) => v !== "" && !isNaN(+v)).map(Number);
      if (nums.length && nums.length >= vals.filter((v) => v !== "").length * 0.8) { const sum = nums.reduce((a, b) => a + b, 0); stats[h] = { type: "numeric", count: nums.length, sum, avg: +(sum / nums.length).toFixed(4), min: Math.min(...nums), max: Math.max(...nums) }; }
      else stats[h] = { type: "text", count: vals.length, distinct: new Set(vals).size }; });
    return asText({ ok: true, rows: rows.length - 1, columns: stats });
  },
);

server.tool(
  "mac_address",
  "Validate and normalize a MAC address (colon/hyphen/dot notations) and report unicast/multicast and locally-administered flags.",
  { mac: z.string() },
  async ({ mac }) => {
    const clean = mac.replace(/[:.-]/g, "").toUpperCase();
    if (!/^[0-9A-F]{12}$/.test(clean)) return asText({ ok: false, error: "not a valid MAC address" });
    const first = parseInt(clean.slice(0, 2), 16);
    return asText({ ok: true, normalized: clean.match(/../g).join(":"), type: (first & 1) ? "multicast" : "unicast", locally_administered: !!(first & 2), oui: clean.slice(0, 6) });
  },
);

const LICENSES = {
  "MIT": { copyleft: "none", patent_grant: false, summary: "Very permissive. Use, copy, modify, distribute, sublicense, sell. Keep the copyright notice." },
  "Apache-2.0": { copyleft: "none", patent_grant: true, summary: "Permissive with an express patent grant and retaliation clause. Keep notices and the license; state changes." },
  "GPL-3.0": { copyleft: "strong", patent_grant: true, summary: "Derivative works distributed must be GPL-3.0 with source available. Linking generally triggers copyleft." },
  "LGPL-3.0": { copyleft: "weak", patent_grant: true, summary: "Library linking is allowed in proprietary apps if users can replace the library; modifications to the library itself are copyleft." },
  "AGPL-3.0": { copyleft: "strong (network)", patent_grant: true, summary: "Like GPL, plus: offering the software over a network (SaaS) counts as distribution and triggers source disclosure." },
  "BSD-2-Clause": { copyleft: "none", patent_grant: false, summary: "Permissive like MIT, two clauses. Keep the notice; no endorsement clause." },
  "BSD-3-Clause": { copyleft: "none", patent_grant: false, summary: "BSD-2 plus a no-endorsement clause (cannot use authors' names for promotion)." },
  "MPL-2.0": { copyleft: "weak (file level)", patent_grant: true, summary: "File-level copyleft: modified MPL files stay MPL; can be combined into larger proprietary works." },
  "CC0-1.0": { copyleft: "none", patent_grant: false, summary: "Public-domain dedication. No conditions (but no trademark/patent grant)." },
  "Unlicense": { copyleft: "none", patent_grant: false, summary: "Public-domain dedication, short form. No conditions." },
};
server.tool(
  "license_lookup",
  "Look up a common open-source license: copyleft strength, patent grant, and a plain summary. Omit name to list all.",
  { name: z.string().optional() },
  async ({ name }) => {
    if (!name) return asText({ ok: true, licenses: Object.keys(LICENSES) });
    const key = Object.keys(LICENSES).find((k) => k.toLowerCase() === name.trim().toLowerCase());
    if (!key) return asText({ ok: false, error: "unknown license", known: Object.keys(LICENSES) });
    return asText({ ok: true, name: key, ...LICENSES[key], note: "Summary for orientation only, not legal advice." });
  },
);

const WELL_KNOWN_PORTS = { 20: "FTP (data)", 21: "FTP (control)", 22: "SSH", 23: "Telnet", 25: "SMTP", 53: "DNS", 67: "DHCP (server)", 68: "DHCP (client)", 80: "HTTP", 110: "POP3", 143: "IMAP", 443: "HTTPS", 465: "SMTPS", 587: "SMTP submission", 993: "IMAPS", 995: "POP3S", 1194: "OpenVPN", 3306: "MySQL", 3389: "RDP", 5432: "PostgreSQL", 5672: "AMQP (RabbitMQ)", 5900: "VNC", 6379: "Redis", 8080: "HTTP (alternate)", 8443: "HTTPS (alternate)", 9092: "Apache Kafka", 9200: "Elasticsearch HTTP", 11211: "Memcached", 27017: "MongoDB", 51820: "WireGuard" };
server.tool(
  "port_lookup",
  "Look up a well-known TCP/UDP port's service, or find the port for a service name. Omit both to list all known ports.",
  { port: z.number().int().min(0).max(65535).optional(), service: z.string().optional() },
  async ({ port, service }) => {
    if (port != null) return asText({ ok: true, port, service: WELL_KNOWN_PORTS[port] || "not a well-known port in this table" });
    if (service) { const q = service.toLowerCase(); const hits = Object.entries(WELL_KNOWN_PORTS).filter(([, v]) => v.toLowerCase().includes(q)).map(([p, v]) => ({ port: +p, service: v })); return asText({ ok: true, results: hits }); }
    return asText({ ok: true, ports: WELL_KNOWN_PORTS });
  },
);

server.tool(
  "ulid_gen",
  "Generate ULIDs (lexicographically sortable unique IDs, Crockford Base32, 26 chars).",
  { count: z.number().int().min(1).max(100).default(1) },
  async ({ count }) => {
    const ENC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    const encodeTime = (t) => { let s = ""; for (let i = 0; i < 10; i++) { s = ENC[t % 32] + s; t = Math.floor(t / 32); } return s; };
    const out = []; for (let k = 0; k < count; k++) { const buf = new Uint8Array(10); crypto.getRandomValues(buf); let rand = ""; for (let i = 0; i < 16; i++) { const byteIdx = Math.floor(i * 10 / 16); rand += ENC[(buf[byteIdx] >> (i % 2 ? 0 : 3)) & 31]; } out.push(encodeTime(Date.now()) + rand); }
    return asText({ ok: true, ulids: out });
  },
);

server.tool(
  "hmac_hash",
  "Compute HMAC (SHA-256 or SHA-512) of a text with a key, returned as hex.",
  { key: z.string(), text: z.string(), algorithm: z.enum(["SHA-256", "SHA-512"]).default("SHA-256") },
  async ({ key, text, algorithm }) => {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: algorithm }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text));
    return asText({ ok: true, algorithm, hex: [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("") });
  },
);

server.tool(
  "jp_holiday_list",
  "List all Japanese national holidays for a year (including substitute and citizen's holidays), computed algorithmically for 2020-2030.",
  { year: z.number().int().min(2020).max(2030) },
  async ({ year }) => {
    const map = holidayMap(year);
    const list = [...map.entries()].sort().map(([date, name]) => ({ date, name }));
    return asText({ ok: true, year, count: list.length, holidays: list });
  },
);

// ---------- Batch v0.6 (2): life / general utilities ----------

server.tool(
  "savings_plan",
  "Monthly savings needed to reach a target amount: given target, years, expected annual return (%), and optional initial amount.",
  { target_amount: z.number().positive(), years: z.number().positive().max(60), annual_rate_percent: z.number().min(-20).max(100).default(0), initial: z.number().nonnegative().default(0) },
  async ({ target_amount, years, annual_rate_percent, initial }) => {
    const r = annual_rate_percent / 100 / 12, n = Math.round(years * 12);
    const grown = initial * Math.pow(1 + r, n); const remaining = target_amount - grown;
    const monthly = remaining <= 0 ? 0 : r === 0 ? remaining / n : remaining * r / (Math.pow(1 + r, n) - 1);
    return asText({ ok: true, target_amount, years, monthly_needed: Math.ceil(monthly), total_saved_by_you: Math.round(initial + monthly * n), expected_growth: Math.round(target_amount - initial - monthly * n) });
  },
);

server.tool(
  "rent_ratio",
  "Rent burden check: monthly rent as a percentage of gross monthly income and of take-home pay, with the common guideline (about 1/3 of take-home).",
  { monthly_rent: z.number().positive(), annual_income: z.number().positive().optional(), monthly_takehome: z.number().positive().optional() },
  async ({ monthly_rent, annual_income, monthly_takehome }) => {
    const out = { ok: true, monthly_rent };
    if (annual_income) out.percent_of_gross_monthly = +((monthly_rent / (annual_income / 12)) * 100).toFixed(1);
    if (monthly_takehome) { out.percent_of_takehome = +((monthly_rent / monthly_takehome) * 100).toFixed(1); out.within_one_third_guideline = monthly_rent <= monthly_takehome / 3; }
    if (!annual_income && !monthly_takehome) return asText({ ok: false, error: "give annual_income or monthly_takehome" });
    return asText(out);
  },
);

server.tool(
  "unit_price",
  "Compare products by unit price (price per 1 unit and per 100 units of amount) and rank them cheapest first. Items: name, price, amount (e.g. grams or ml).",
  { items: z.array(z.object({ name: z.string(), price: z.number().positive(), amount: z.number().positive() })).min(2).max(20) },
  async ({ items }) => {
    const ranked = items.map((it) => ({ name: it.name, price: it.price, amount: it.amount, per_unit: +(it.price / it.amount).toFixed(4), per_100: +((it.price / it.amount) * 100).toFixed(2) })).sort((a, b) => a.per_unit - b.per_unit);
    const worst = ranked[ranked.length - 1];
    return asText({ ok: true, cheapest: ranked[0].name, ranked, saving_vs_most_expensive_percent: +(((worst.per_unit - ranked[0].per_unit) / worst.per_unit) * 100).toFixed(1) });
  },
);

server.tool(
  "pace_calc",
  "Running pace calculator: from distance (km) and time (minutes) get pace (min/km) and speed (km/h); or from pace and distance predict finish time.",
  { distance_km: z.number().positive(), time_min: z.number().positive().optional(), pace_min_per_km: z.number().positive().optional() },
  async ({ distance_km, time_min, pace_min_per_km }) => {
    if (time_min) { const pace = time_min / distance_km; const pm = Math.floor(pace), ps = Math.round((pace - pm) * 60); return asText({ ok: true, distance_km, time_min, pace: `${pm}:${String(ps).padStart(2, "0")} /km`, speed_kmh: +(distance_km / (time_min / 60)).toFixed(2) }); }
    if (pace_min_per_km) { const total = pace_min_per_km * distance_km; return asText({ ok: true, distance_km, pace_min_per_km, predicted_time_min: +total.toFixed(1), predicted_time: `${Math.floor(total / 60)}:${String(Math.floor(total % 60)).padStart(2, "0")}:${String(Math.round((total % 1) * 60)).padStart(2, "0")}` }); }
    return asText({ ok: false, error: "give time_min or pace_min_per_km" });
  },
);

server.tool(
  "fuel_calc",
  "Fuel calculations: efficiency (km/L) from distance and liters, fuel needed for a trip, and trip fuel cost at a price per liter.",
  { distance_km: z.number().positive(), fuel_liters: z.number().positive().optional(), efficiency_km_per_l: z.number().positive().optional(), price_per_liter: z.number().positive().optional() },
  async ({ distance_km, fuel_liters, efficiency_km_per_l, price_per_liter }) => {
    const out = { ok: true, distance_km };
    let eff = efficiency_km_per_l, liters = fuel_liters;
    if (liters && !eff) eff = distance_km / liters;
    if (eff && !liters) liters = distance_km / eff;
    if (eff) out.efficiency_km_per_l = +eff.toFixed(2);
    if (liters) out.fuel_liters = +liters.toFixed(2);
    if (liters && price_per_liter) out.fuel_cost = Math.round(liters * price_per_liter);
    if (!eff && !liters) return asText({ ok: false, error: "give fuel_liters or efficiency_km_per_l" });
    return asText(out);
  },
);

server.tool(
  "electric_estimate",
  "Simple electricity bill estimate: basic fee + kWh usage x unit price (optionally two-tier). Rates vary by contract; supply your own unit price.",
  { kwh: z.number().nonnegative(), basic_fee: z.number().nonnegative().default(0), rate_per_kwh: z.number().positive(), tier2_threshold_kwh: z.number().positive().optional(), tier2_rate_per_kwh: z.number().positive().optional() },
  async ({ kwh, basic_fee, rate_per_kwh, tier2_threshold_kwh, tier2_rate_per_kwh }) => {
    let energy = kwh * rate_per_kwh;
    if (tier2_threshold_kwh && tier2_rate_per_kwh && kwh > tier2_threshold_kwh) energy = tier2_threshold_kwh * rate_per_kwh + (kwh - tier2_threshold_kwh) * tier2_rate_per_kwh;
    return asText({ ok: true, kwh, basic_fee, energy_charge: Math.round(energy), total: Math.round(basic_fee + energy), note: "Fuel-cost adjustments and renewable surcharges are not included." });
  },
);

server.tool(
  "percent_calc",
  "Percentage utilities: percent of a number, percent change between two numbers, ratio as percent, add/subtract a percent.",
  { mode: z.enum(["percent_of", "change", "ratio", "add", "subtract"]), x: z.number(), y: z.number() },
  async ({ mode, x, y }) => {
    if (mode === "percent_of") return asText({ ok: true, result: (x / 100) * y, description: `${x}% of ${y}` });
    if (mode === "change") { if (x === 0) return asText({ ok: false, error: "x must be non-zero for change" }); return asText({ ok: true, change_percent: +(((y - x) / Math.abs(x)) * 100).toFixed(3), from: x, to: y }); }
    if (mode === "ratio") { if (y === 0) return asText({ ok: false, error: "y must be non-zero" }); return asText({ ok: true, percent: +((x / y) * 100).toFixed(3), description: `${x} is this percent of ${y}` }); }
    if (mode === "add") return asText({ ok: true, result: y * (1 + x / 100) });
    return asText({ ok: true, result: y * (1 - x / 100) });
  },
);

server.tool(
  "sleep_calc",
  "Sleep-cycle calculator (90-minute cycles): given a wake-up time, list good bedtimes; given a bedtime, list good wake times. Includes a 15-minute fall-asleep buffer.",
  { mode: z.enum(["wake", "sleep"]), time: z.string().regex(/^\d{1,2}:\d{2}$/) },
  async ({ mode, time }) => {
    const [h, m] = time.split(":").map(Number); const base = h * 60 + m; const fmt = (mins) => { const t = ((mins % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
    const options = [6, 5, 4].map((cycles) => { const delta = cycles * 90 + 15; return { cycles, hours: cycles * 1.5, time: fmt(mode === "wake" ? base - delta : base + delta) }; });
    return asText({ ok: true, mode, input: time, options, note: mode === "wake" ? "bedtimes for this wake time" : "wake times for this bedtime" });
  },
);

const PREFECTURES = [["北海道","札幌市","北海道",1],["青森県","青森市","東北",2],["岩手県","盛岡市","東北",3],["宮城県","仙台市","東北",4],["秋田県","秋田市","東北",5],["山形県","山形市","東北",6],["福島県","福島市","東北",7],["茨城県","水戸市","関東",8],["栃木県","宇都宮市","関東",9],["群馬県","前橋市","関東",10],["埼玉県","さいたま市","関東",11],["千葉県","千葉市","関東",12],["東京都","新宿区","関東",13],["神奈川県","横浜市","関東",14],["新潟県","新潟市","中部",15],["富山県","富山市","中部",16],["石川県","金沢市","中部",17],["福井県","福井市","中部",18],["山梨県","甲府市","中部",19],["長野県","長野市","中部",20],["岐阜県","岐阜市","中部",21],["静岡県","静岡市","中部",22],["愛知県","名古屋市","中部",23],["三重県","津市","近畿",24],["滋賀県","大津市","近畿",25],["京都府","京都市","近畿",26],["大阪府","大阪市","近畿",27],["兵庫県","神戸市","近畿",28],["奈良県","奈良市","近畿",29],["和歌山県","和歌山市","近畿",30],["鳥取県","鳥取市","中国",31],["島根県","松江市","中国",32],["岡山県","岡山市","中国",33],["広島県","広島市","中国",34],["山口県","山口市","中国",35],["徳島県","徳島市","四国",36],["香川県","高松市","四国",37],["愛媛県","松山市","四国",38],["高知県","高知市","四国",39],["福岡県","福岡市","九州",40],["佐賀県","佐賀市","九州",41],["長崎県","長崎市","九州",42],["熊本県","熊本市","九州",43],["大分県","大分市","九州",44],["宮崎県","宮崎市","九州",45],["鹿児島県","鹿児島市","九州",46],["沖縄県","那覇市","沖縄",47]];
server.tool(
  "prefecture_info",
  "Japanese prefecture facts: capital (seat), region, and JIS prefecture code. Query by name or code; omit to list all 47.",
  { query: z.string().optional() },
  async ({ query }) => {
    if (!query) return asText({ ok: true, prefectures: PREFECTURES.map(([name, capital, region, code]) => ({ name, capital, region, code })) });
    const hit = PREFECTURES.find(([name, , , code]) => name.includes(query) || String(code) === query.trim());
    if (!hit) return asText({ ok: false, error: "not found" });
    return asText({ ok: true, name: hit[0], capital: hit[1], region: hit[2], code: hit[3] });
  },
);

const AREA_CODES = { "札幌": "011", "仙台": "022", "さいたま": "048", "千葉": "043", "東京": "03", "横浜": "045", "川崎": "044", "新潟": "025", "静岡": "054", "名古屋": "052", "京都": "075", "大阪": "06", "神戸": "078", "岡山": "086", "広島": "082", "福岡": "092", "北九州": "093", "熊本": "096", "鹿児島": "099", "那覇": "098", "金沢": "076", "長野": "026", "岐阜": "058", "津": "059", "大津": "077", "奈良": "074", "和歌山": "073", "松山": "089", "高松": "087", "徳島": "088", "高知": "088-8", "盛岡": "019", "青森": "017", "秋田": "018", "山形": "023", "福島": "024", "水戸": "029", "宇都宮": "028", "前橋": "027", "富山": "076", "福井": "077", "甲府": "055", "松江": "0852", "鳥取": "0857", "山口": "083", "佐賀": "0952", "長崎": "095", "大分": "097", "宮崎": "0985" };
server.tool(
  "area_code_jp",
  "Japanese landline area codes (市外局番) for major cities: look up by city name or reverse-lookup by code.",
  { query: z.string() },
  async ({ query }) => {
    const q = query.trim();
    if (AREA_CODES[q]) return asText({ ok: true, city: q, area_code: AREA_CODES[q] });
    const cities = Object.entries(AREA_CODES).filter(([, c]) => c === q).map(([city]) => city);
    if (cities.length) return asText({ ok: true, area_code: q, cities });
    return asText({ ok: false, error: "not in the major-city table", known_cities: Object.keys(AREA_CODES) });
  },
);

const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.", "0": "-----", ".": ".-.-.-", ",": "--..--", "?": "..--..", "-": "-....-", "/": "-..-." };
server.tool(
  "morse_code",
  "Encode text (A-Z, 0-9, basic punctuation) to Morse code, or decode Morse (letters separated by spaces, words by ' / ').",
  { text: z.string(), mode: z.enum(["encode", "decode"]) },
  async ({ text, mode }) => {
    if (mode === "encode") { const out = text.toUpperCase().split("").map((c) => (c === " " ? "/" : MORSE[c] || "")).filter(Boolean).join(" "); return asText({ ok: true, morse: out }); }
    const rev = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
    const out = text.trim().split(" ").map((tok) => (tok === "/" ? " " : rev[tok] || "")).join("");
    return asText({ ok: true, text: out });
  },
);

const NATO = { A: "Alfa", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot", G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima", M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo", S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "Xray", Y: "Yankee", Z: "Zulu", "0": "Zero", "1": "One", "2": "Two", "3": "Three", "4": "Four", "5": "Five", "6": "Six", "7": "Seven", "8": "Eight", "9": "Nine" };
server.tool(
  "nato_phonetic",
  "Spell text with the NATO phonetic alphabet (A -> Alfa, B -> Bravo, ...).",
  { text: z.string() },
  async ({ text }) => asText({ ok: true, words: text.toUpperCase().split("").map((c) => NATO[c] || c) }),
);

server.tool(
  "text_reverse",
  "Reverse text by characters, by words, or by lines.",
  { text: z.string(), by: z.enum(["chars", "words", "lines"]).default("chars") },
  async ({ text, by }) => {
    if (by === "chars") return asText({ ok: true, result: [...text].reverse().join("") });
    if (by === "words") return asText({ ok: true, result: text.split(/\s+/).reverse().join(" ") });
    return asText({ ok: true, result: text.split("\n").reverse().join("\n") });
  },
);

server.tool(
  "duplicate_finder",
  "Find duplicated lines or words in text, with occurrence counts (sorted by count).",
  { text: z.string(), by: z.enum(["lines", "words"]).default("lines") },
  async ({ text, by }) => {
    const items = by === "lines" ? text.split("\n") : text.split(/\s+/).filter(Boolean);
    const counts = new Map(); for (const it of items) counts.set(it, (counts.get(it) || 0) + 1);
    const dups = [...counts.entries()].filter(([, c]) => c > 1).map(([item, count]) => ({ item, count })).sort((a, b) => b.count - a.count);
    return asText({ ok: true, total_items: items.length, unique_items: counts.size, duplicates: dups });
  },
);

const ERA_TABLE = [["明治", "1868-10-23", "1912-07-29"], ["大正", "1912-07-30", "1926-12-24"], ["昭和", "1926-12-25", "1989-01-07"], ["平成", "1989-01-08", "2019-04-30"], ["令和", "2019-05-01", null]];
server.tool(
  "era_lookup",
  "Japanese era (元号) reference: start/end dates of Meiji-Taisho-Showa-Heisei-Reiwa, or which era a Gregorian year falls in and its era year.",
  { query: z.string().optional() },
  async ({ query }) => {
    if (!query) return asText({ ok: true, eras: ERA_TABLE.map(([name, start, end]) => ({ name, start, end: end || "present" })) });
    const y = parseInt(query, 10);
    if (!isNaN(y) && /^\d{4}$/.test(query.trim())) { const hit = ERA_TABLE.find(([, s, e]) => { const sy = +s.slice(0, 4), ey = e ? +e.slice(0, 4) : 9999; return y >= sy && y <= ey; }); if (hit) { const eraYear = y - +hit[1].slice(0, 4) + 1; return asText({ ok: true, gregorian_year: y, era: hit[0], era_year: eraYear, label: hit[0] + (eraYear === 1 ? "元年" : eraYear + "年") }); } }
    const hit = ERA_TABLE.find(([name]) => name === query.trim());
    if (hit) return asText({ ok: true, name: hit[0], start: hit[1], end: hit[2] || "present" });
    return asText({ ok: false, error: "give an era name or a 4-digit year" });
  },
);

server.tool(
  "fiscal_year_jp",
  "Japanese fiscal year (年度, April start) for a date, with the era-based label (e.g. 令和8年度).",
  { date: dateRe },
  async ({ date }) => {
    const dt = new Date(date + "T00:00:00Z"); if (isNaN(dt)) return asText({ ok: false, error: "invalid date" });
    const fy = dt.getUTCMonth() >= 3 ? dt.getUTCFullYear() : dt.getUTCFullYear() - 1;
    const eraHit = ERA_TABLE.find(([, s, e]) => { const sd = new Date(s + "T00:00:00Z"), ed = e ? new Date(e + "T00:00:00Z") : new Date("9999-01-01"); const apr1 = new Date(Date.UTC(fy, 3, 1)); return apr1 >= sd && apr1 <= ed; });
    return asText({ ok: true, date, fiscal_year: fy, label_ja: eraHit ? eraHit[0] + (fy - +eraHit[1].slice(0, 4) + 1) + "年度" : fy + "年度", period: fy + "-04-01 to " + (fy + 1) + "-03-31" });
  },
);

server.tool(
  "due_date",
  "Pregnancy due-date estimate (Naegele's rule) from the last menstrual period (LMP): due date = LMP + 280 days adjusted for cycle length. Also gives gestational age on a given date. Estimate only.",
  { lmp: dateRe, cycle_days: z.number().int().min(20).max(45).default(28), on: dateRe.optional() },
  async ({ lmp, cycle_days, on }) => {
    const start = new Date(lmp + "T00:00:00Z"); if (isNaN(start)) return asText({ ok: false, error: "invalid date" });
    const due = new Date(start); due.setUTCDate(due.getUTCDate() + 280 + (cycle_days - 28));
    const out = { ok: true, lmp, due_date: due.toISOString().slice(0, 10), note: "Estimate only; confirm with a medical professional." };
    if (on) { const t = new Date(on + "T00:00:00Z"); const days = Math.floor((t - start) / 86400000); if (days >= 0) { out.gestational_age = { weeks: Math.floor(days / 7), days: days % 7, on }; } }
    return asText(out);
  },
);

server.tool(
  "pet_age",
  "Convert a dog's or cat's age to a rough human-equivalent age. Dogs: size matters (small/medium/large). Rule of thumb, not veterinary data.",
  { species: z.enum(["dog", "cat"]), age_years: z.number().min(0).max(30), size: z.enum(["small", "medium", "large"]).default("medium") },
  async ({ species, age_years, size }) => {
    const per = species === "cat" ? 4 : size === "small" ? 4 : size === "large" ? 6 : 5;
    let human; if (age_years <= 1) human = 15 * age_years; else if (age_years <= 2) human = 15 + 9 * (age_years - 1); else human = 24 + per * (age_years - 2);
    return asText({ ok: true, species, age_years, human_equivalent_years: Math.round(human), note: "Common rule of thumb (15/9/per-year); actual aging varies by breed and health." });
  },
);

server.tool(
  "alcohol_calc",
  "Alcohol estimate (Widmark): pure alcohol grams from drinks (ml x %), approximate blood alcohol concentration, and rough hours to reach zero. Estimate only - never drive after drinking.",
  { weight_kg: z.number().positive(), sex: z.enum(["male", "female"]).default("male"), drinks: z.array(z.object({ ml: z.number().positive(), percent: z.number().min(0).max(100) })).min(1).max(20) },
  async ({ weight_kg, sex, drinks }) => {
    const grams = drinks.reduce((a, d) => a + d.ml * (d.percent / 100) * 0.8, 0);
    const r = sex === "male" ? 0.68 : 0.55;
    const perMille = grams / (weight_kg * r);
    return asText({ ok: true, pure_alcohol_g: +grams.toFixed(1), bac_percent_approx: +(perMille / 10).toFixed(3), bac_per_mille_approx: +perMille.toFixed(2), hours_to_zero_approx: +(perMille / 0.15).toFixed(1), note: "Widmark estimate; individual variation is large. Decomposition assumed 0.15 per-mille/hour." });
  },
);

server.tool(
  "sun_times",
  "Approximate sunrise and sunset for a latitude/longitude and date (NOAA algorithm, +/- a few minutes), returned in UTC plus day length. Convert with timezone_convert if needed.",
  { lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), date: dateRe },
  async ({ lat, lng, date }) => {
    const dt = new Date(date + "T00:00:00Z"); if (isNaN(dt)) return asText({ ok: false, error: "invalid date" });
    const N = Math.floor((dt - Date.UTC(dt.getUTCFullYear(), 0, 0)) / 86400000);
    const lngHour = lng / 15, rad = Math.PI / 180;
    const calc = (isRise) => { const t = N + ((isRise ? 6 : 18) - lngHour) / 24; const M = 0.9856 * t - 3.289; let L = M + 1.916 * Math.sin(M * rad) + 0.020 * Math.sin(2 * M * rad) + 282.634; L = ((L % 360) + 360) % 360; let RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad; RA = ((RA % 360) + 360) % 360; RA += Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90; RA /= 15; const sinDec = 0.39782 * Math.sin(L * rad), cosDec = Math.cos(Math.asin(sinDec)); const cosH = (Math.cos(90.833 * rad) - sinDec * Math.sin(lat * rad)) / (cosDec * Math.cos(lat * rad)); if (cosH > 1 || cosH < -1) return null; let H = Math.acos(cosH) / rad; if (isRise) H = 360 - H; H /= 15; const T = H + RA - 0.06571 * t - 6.622; const UT = ((T - lngHour) % 24 + 24) % 24; return UT; };
    const rise = calc(true), set = calc(false);
    if (rise == null || set == null) return asText({ ok: true, date, note: "polar day or polar night on this date at this location" });
    const fmt = (u) => String(Math.floor(u)).padStart(2, "0") + ":" + String(Math.round((u % 1) * 60)).padStart(2, "0");
    let dayLen = set - rise; if (dayLen < 0) dayLen += 24;
    return asText({ ok: true, date, lat, lng, sunrise_utc: fmt(rise), sunset_utc: fmt(set), day_length_hours: +dayLen.toFixed(2) });
  },
);


// ---------- Wave A expansion (2026-12-07): JP admin/money, life, dev, data, math ----------

const AUTO_TAX_TABLE = [[1000, 25000], [1500, 30500], [2000, 36000], [2500, 43500], [3000, 50000], [3500, 57000], [4000, 65500], [4500, 75500], [6000, 87000], [Infinity, 110000]];
server.tool(
  "jidousha_zei",
  "Japanese automobile tax (自動車税種別割) for a private passenger car by engine displacement in cc (rates for cars first registered after 2019-10-01).",
  { displacement_cc: z.number().int().min(1) },
  async ({ displacement_cc }) => {
    const row = AUTO_TAX_TABLE.find(([max]) => displacement_cc <= max);
    return asText({ ok: true, displacement_cc, annual_tax_jpy: row[1], note: "Private passenger car, post-2019 rates. Kei cars and pre-2019 registrations differ." });
  },
);

server.tool(
  "kougaku_ryouyouhi",
  "Japan high-cost medical care benefit (高額療養費): monthly out-of-pocket cap for under-70 by income category (a: monthly income >=830k JPY, i: 530k-790k, u: 280k-500k, e: <=260k, o: tax-exempt household). Returns the cap formula result and the effective payment (min of copay and cap).",
  { category: z.enum(["a", "i", "u", "e", "o"]), total_medical_cost: z.number().min(0), copay_rate: z.number().min(0).max(1).default(0.3) },
  async ({ category, total_medical_cost, copay_rate }) => {
    let cap;
    if (category === "a") cap = 252600 + Math.max(0, total_medical_cost - 842000) * 0.01;
    else if (category === "i") cap = 167400 + Math.max(0, total_medical_cost - 558000) * 0.01;
    else if (category === "u") cap = 80100 + Math.max(0, total_medical_cost - 267000) * 0.01;
    else if (category === "e") cap = 57600;
    else cap = 35400;
    cap = Math.floor(cap);
    const copay = Math.floor(total_medical_cost * copay_rate);
    return asText({ ok: true, category, total_medical_cost, cap_jpy: cap, copay_before_cap_jpy: copay, you_pay_jpy: Math.min(copay, cap), note: "Under-70 standard table. Multiple-count reduction (多数回該当) and per-person/inpatient meal costs are not included." });
  },
);

server.tool(
  "jidou_teate",
  "Japan child allowance (児童手当) monthly amount by the child's age and birth order (rules since 2024-10: no income limit, paid until high-school graduation).",
  { age_years: z.number().int().min(0).max(30), birth_order: z.number().int().min(1).default(1) },
  async ({ age_years, birth_order }) => {
    let amount = 0, note = "";
    if (age_years >= 19) { amount = 0; note = "Outside eligibility (until the first March 31 after turning 18)."; }
    else if (birth_order >= 3) amount = 30000;
    else if (age_years < 3) amount = 15000;
    else amount = 10000;
    return asText({ ok: true, age_years, birth_order, monthly_jpy: amount, note: note || "Per child, per month." });
  },
);

server.tool(
  "shussan_cost",
  "Japan childbirth lump-sum allowance (出産育児一時金, 500,000 JPY) vs an actual delivery bill: returns the allowance, your out-of-pocket, and any excess returned via the direct payment system difference claim.",
  { delivery_cost: z.number().min(0) },
  async ({ delivery_cost }) => asText({ ok: true, allowance_jpy: 500000, delivery_cost, out_of_pocket_jpy: Math.max(0, delivery_cost - 500000), excess_jpy: Math.max(0, 500000 - delivery_cost), note: "Excess is claimable when using the direct payment system (直接支払制度). Obstetric compensation system premium (12,000 JPY) is included in the 500,000." }),
);

server.tool(
  "inshi_zei",
  "Japanese revenue stamp tax (印紙税) for a No.1 document (e.g. real-estate sale or construction contract) by the stated contract amount, standard table (reductions for qualifying contracts not applied).",
  { contract_amount: z.number().min(0) },
  async ({ contract_amount }) => {
    const T = [[10000, 0], [100000, 200], [500000, 400], [1000000, 1000], [5000000, 2000], [10000000, 10000], [50000000, 20000], [100000000, 60000], [500000000, 160000], [1000000000, 220000], [5000000000, 320000], [Infinity, 540000]];
    const tax = contract_amount < 10000 ? 0 : T.find(([max]) => contract_amount <= max)[1];
    return asText({ ok: true, contract_amount, stamp_tax_jpy: tax, note: "Standard table for No.1 documents. Reduced rates apply to many real-estate/construction contracts through 2027-03-31; check before paying." });
  },
);

server.tool(
  "souzoku_kiso",
  "Japan inheritance tax basic deduction (相続税の基礎控除): 30,000,000 + 6,000,000 x number of statutory heirs.",
  { statutory_heirs: z.number().int().min(0) },
  async ({ statutory_heirs }) => asText({ ok: true, statutory_heirs, basic_deduction_jpy: 30000000 + 6000000 * statutory_heirs }),
);

server.tool(
  "kotei_shisan",
  "Japan fixed asset tax (固定資産税) estimate: assessed value x 1.4%, plus optional city planning tax (都市計画税) up to 0.3%.",
  { assessed_value: z.number().min(0), city_planning: z.boolean().default(false) },
  async ({ assessed_value, city_planning }) => asText({ ok: true, assessed_value, fixed_asset_tax_jpy: Math.round(assessed_value * 0.014), city_planning_tax_jpy: city_planning ? Math.round(assessed_value * 0.003) : 0, total_jpy: Math.round(assessed_value * (city_planning ? 0.017 : 0.014)), note: "Residential land reductions (住宅用地特例) not applied." }),
);

server.tool(
  "nenkin_estimate",
  "Japan national pension (老齢基礎年金) estimate: full amount 816,000 JPY/year at 480 paid months (FY2024 figure), prorated by paid months. Excludes employees' pension (厚生年金).",
  { paid_months: z.number().int().min(0).max(480) },
  async ({ paid_months }) => asText({ ok: true, paid_months, annual_pension_jpy: Math.round(816000 * paid_months / 480), monthly_equivalent_jpy: Math.round(816000 * paid_months / 480 / 12), note: "Basic pension only, FY2024 full amount. Exemption periods count partially; this prorate assumes fully paid months." }),
);

server.tool(
  "ikuji_benefit",
  "Japan childcare leave benefit (育児休業給付金): 67% of monthly wage for the first 180 days, then 50%, before tax/social insurance (which are exempt during leave).",
  { monthly_wage: z.number().min(0) },
  async ({ monthly_wage }) => asText({ ok: true, monthly_wage, first_180_days_monthly_jpy: Math.floor(monthly_wage * 0.67), after_180_days_monthly_jpy: Math.floor(monthly_wage * 0.5), note: "Caps apply (upper limits revised periodically). Wage here is the monthly amount used for benefit calculation (賃金月額)." }),
);

server.tool(
  "koujo_lookup",
  "Japan income tax deduction amounts (控除額) by type: general dependent (一般扶養 380k), specific dependent age 19-22 (特定扶養 630k), elderly dependent living together (同居老親 580k), elderly dependent other (老人扶養 480k), spouse (配偶者控除 max 380k), special spouse max (配偶者特別控除 max 380k), widow(er) (寡婦/ひとり親 270k/350k), basic deduction by income (基礎控除).",
  { kind: z.enum(["general_dependent", "specific_dependent", "elderly_together", "elderly_other", "spouse", "spouse_special_max", "widow", "single_parent", "basic"]) , income: z.number().optional() },
  async ({ kind, income }) => {
    const M = { general_dependent: 380000, specific_dependent: 630000, elderly_together: 580000, elderly_other: 480000, spouse: 380000, spouse_special_max: 380000, widow: 270000, single_parent: 350000 };
    if (kind === "basic") {
      const inc = income ?? 0;
      const b = inc <= 23500000 ? 480000 : inc <= 24000000 ? 320000 : inc <= 24500000 ? 160000 : 0;
      return asText({ ok: true, kind, deduction_jpy: b, note: "Basic deduction phases out above 23.5M JPY total income." });
    }
    return asText({ ok: true, kind, deduction_jpy: M[kind], note: "National income tax amounts; resident tax amounts differ. Spouse amounts assume taxpayer income <= 9M JPY for the maximum." });
  },
);

server.tool(
  "iryouhi_koujo",
  "Japan medical expense deduction (医療費控除): deductible amount = paid - insurance reimbursements - threshold, where threshold is the smaller of 100,000 JPY or 5% of income (floor 0).",
  { paid: z.number().min(0), reimbursed: z.number().min(0).default(0), income: z.number().min(0) },
  async ({ paid, reimbursed, income }) => {
    const threshold = Math.min(100000, Math.floor(income * 0.05));
    return asText({ ok: true, paid, reimbursed, threshold_jpy: threshold, deductible_jpy: Math.max(0, paid - reimbursed - threshold), note: "This is the deduction amount, not the refund; refund = deductible x your marginal tax rate." });
  },
);

server.tool(
  "jutaku_loan_koujo",
  "Japan housing loan deduction (住宅ローン控除): year-end loan balance x 0.7%, capped by the borrowing limit for the home category.",
  { year_end_balance: z.number().min(0), limit: z.number().min(0).default(30000000) },
  async ({ year_end_balance, limit }) => asText({ ok: true, year_end_balance, limit, deduction_jpy: Math.floor(Math.min(year_end_balance, limit) * 0.007), note: "Limit depends on home type and move-in year (e.g. 30M general existing, up to 50M for certified new builds). Pass the applicable limit." }),
);

server.tool(
  "calorie_needs",
  "Daily calorie needs via Mifflin-St Jeor: BMR and TDEE by activity level (sedentary 1.2, light 1.375, moderate 1.55, active 1.725, athlete 1.9).",
  { sex: z.enum(["male", "female"]), age: z.number().int().min(1).max(120), weight_kg: z.number().min(1), height_cm: z.number().min(50), activity: z.enum(["sedentary", "light", "moderate", "active", "athlete"]).default("sedentary") },
  async ({ sex, age, weight_kg, height_cm, activity }) => {
    const bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + (sex === "male" ? 5 : -161);
    const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9 }[activity];
    return asText({ ok: true, bmr_kcal: Math.round(bmr), tdee_kcal: Math.round(bmr * mult), activity });
  },
);

server.tool(
  "protein_target",
  "Daily protein target in grams: body weight x factor by goal (maintain 1.2, muscle 1.8, diet 2.0 g/kg).",
  { weight_kg: z.number().min(1), goal: z.enum(["maintain", "muscle", "diet"]).default("maintain") },
  async ({ weight_kg, goal }) => asText({ ok: true, weight_kg, goal, protein_g: Math.round(weight_kg * { maintain: 1.2, muscle: 1.8, diet: 2.0 }[goal]) }),
);

server.tool(
  "water_target",
  "Daily water intake guide: body weight x 35 ml (a common adult guideline), in ml and in 500ml bottles.",
  { weight_kg: z.number().min(1) },
  async ({ weight_kg }) => { const ml = Math.round(weight_kg * 35); return asText({ ok: true, weight_kg, water_ml: ml, bottles_500ml: +(ml / 500).toFixed(1), note: "Guideline only; adjust for exercise, heat, and medical advice." }); },
);

server.tool(
  "body_fat_estimate",
  "Body fat percentage estimate (Deurenberg formula) from BMI, age, and sex. Estimate only, not a measurement.",
  { bmi: z.number().min(5).max(80), age: z.number().int().min(1).max(120), sex: z.enum(["male", "female"]) },
  async ({ bmi, age, sex }) => asText({ ok: true, body_fat_percent: +(1.2 * bmi + 0.23 * age - 10.8 * (sex === "male" ? 1 : 0) - 5.4).toFixed(1), note: "Deurenberg et al. estimate; individual error can be several points." }),
);

server.tool(
  "caffeine_clear",
  "Remaining caffeine after N hours (half-life model, default 5h): remaining = dose x 0.5^(hours / half_life).",
  { dose_mg: z.number().min(0), hours: z.number().min(0), half_life_hours: z.number().min(0.5).default(5) },
  async ({ dose_mg, hours, half_life_hours }) => asText({ ok: true, dose_mg, hours, remaining_mg: +(dose_mg * Math.pow(0.5, hours / half_life_hours)).toFixed(1) }),
);

server.tool(
  "oven_temp_convert",
  "Oven temperature conversion between Celsius, Fahrenheit, and UK gas mark.",
  { value: z.number(), from: z.enum(["c", "f", "gas"]) },
  async ({ value, from }) => {
    const GAS_TABLE = [[140, 1], [150, 2], [165, 3], [180, 4], [190, 5], [200, 6], [220, 7], [230, 8], [240, 9]];
    let c;
    if (from === "c") c = value; else if (from === "f") c = (value - 32) * 5 / 9; else { const row = GAS_TABLE.find(([_, g]) => g === Math.round(value)); c = row ? row[0] : 140; }
    let gas = 0, best = 1e9;
    for (const [tc, g] of GAS_TABLE) { const d = Math.abs(tc - c); if (d < best) { best = d; gas = g; } }
    return asText({ ok: true, celsius: Math.round(c), fahrenheit: Math.round(c * 9 / 5 + 32), gas_mark: c < 135 ? 0 : gas, note: "Gas mark from the standard oven temperature table (nearest mark)." });
  },
);

server.tool(
  "rice_water",
  "Japanese rice cooking amounts: for N go (合) of uncooked rice, returns rice weight (1 go = 150g), water (about 180ml per go for standard white rice), and expected cooked weight (about 2.2x).",
  { go: z.number().min(0.1).max(30) },
  async ({ go }) => asText({ ok: true, go, rice_g: Math.round(150 * go), water_ml: Math.round(180 * go), cooked_g: Math.round(150 * go * 2.2), note: "Standard white rice in a rice cooker; new-crop rice needs slightly less water." }),
);

server.tool(
  "seasoning_salt",
  "Convert a target salt amount (g) into the amount of a seasoning that provides it: soy sauce (16% salt), miso (12%), mentsuyu 3x concentrate (about 10% per undiluted volume, by weight approx), table salt (100%), shio-koji (about 8%).",
  { salt_g: z.number().min(0), seasoning: z.enum(["shoyu", "miso", "mentsuyu3", "salt", "shio_koji"]) },
  async ({ salt_g, seasoning }) => {
    const P = { shoyu: 0.16, miso: 0.12, mentsuyu3: 0.10, salt: 1, shio_koji: 0.08 };
    return asText({ ok: true, salt_g, seasoning, amount_g: +(salt_g / P[seasoning]).toFixed(1), note: "Salt percentages are typical values; check the product label for precision." });
  },
);

server.tool(
  "standard_weight",
  "Standard weight (BMI 22) and BMI for a given height and weight (metric).",
  { height_cm: z.number().min(50), weight_kg: z.number().min(1).optional() },
  async ({ height_cm, weight_kg }) => {
    const m = height_cm / 100;
    const out = { ok: true, height_cm, standard_weight_kg: +(22 * m * m).toFixed(1) };
    if (weight_kg) { out.weight_kg = weight_kg; out.bmi = +(weight_kg / (m * m)).toFixed(1); }
    return asText(out);
  },
);

server.tool(
  "tobacco_cost",
  "Cigarette spending: packs per period and cost, from cigarettes per day and pack price (20 per pack).",
  { per_day: z.number().min(0), pack_price: z.number().min(0), days: z.number().int().min(1).default(365) },
  async ({ per_day, pack_price, days }) => { const packs = per_day * days / 20; return asText({ ok: true, per_day, days, cigarettes: Math.round(per_day * days), packs: +packs.toFixed(1), cost_jpy: Math.round(packs * pack_price) }); },
);

server.tool(
  "cron_explain",
  "Explain a standard 5-field cron expression field by field (minute hour day-of-month month day-of-week), in plain words.",
  { expression: z.string().min(1) },
  async ({ expression }) => {
    const f = expression.trim().split(/\s+/);
    if (f.length !== 5) return asText({ ok: false, error: "expected 5 fields: minute hour day-of-month month day-of-week" });
    const names = ["minute (0-59)", "hour (0-23)", "day of month (1-31)", "month (1-12)", "day of week (0-7, 0 and 7 = Sunday)"];
    const one = (v, name) => v === "*" ? `every ${name.split(" ")[0]}` : v.includes("/") ? `every ${v.split("/")[1]} starting at ${v.split("/")[0] === "*" ? "0" : v.split("/")[0]} (${name})` : v.includes(",") ? `at ${name} ${v} (list)` : v.includes("-") ? `from ${v.split("-")[0]} to ${v.split("-")[1]} (${name})` : `at ${name} = ${v}`;
    return asText({ ok: true, expression, fields: f.map((v, i) => ({ field: names[i], value: v, meaning: one(v, names[i]) })) });
  },
);

server.tool(
  "regex_replace",
  "Apply a regular expression replacement to text and report the result and replacement count.",
  { text: z.string(), pattern: z.string(), replacement: z.string().default(""), flags: z.string().default("g") },
  async ({ text, pattern, replacement, flags }) => {
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
      const matches = text.match(re);
      return asText({ ok: true, result: text.replace(re, replacement), replacements: matches ? matches.length : 0 });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "text_template",
  "Render a template with {{key}} placeholders from a variables object; reports which placeholders were missing.",
  { template: z.string(), variables: z.record(z.string(), z.any()) },
  async ({ template, variables }) => {
    const missing = [];
    const result = template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => {
      if (variables[k] === undefined) { missing.push(k); return m; }
      return String(variables[k]);
    });
    return asText({ ok: true, result, missing });
  },
);

server.tool(
  "levenshtein",
  "Levenshtein edit distance between two strings, plus a similarity ratio (1 - distance / max length).",
  { a: z.string(), b: z.string() },
  async ({ a, b }) => {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    const d = dp[m][n];
    return asText({ ok: true, distance: d, similarity: +(1 - d / Math.max(m, n, 1)).toFixed(3) });
  },
);

server.tool(
  "zenkaku_convert",
  "Convert full-width ASCII characters (Ａ-Ｚ, ０-９, full-width space) to half-width, or half-width to full-width (direction: to_half | to_full). Katakana half-width conversion is not included.",
  { text: z.string(), direction: z.enum(["to_half", "to_full"]).default("to_half") },
  async ({ text, direction }) => {
    let result;
    if (direction === "to_half") result = text.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, " ");
    else result = text.replace(/[!-~]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).replace(/ /g, "　");
    return asText({ ok: true, result });
  },
);

server.tool(
  "kana_convert",
  "Convert Japanese hiragana to katakana or katakana to hiragana.",
  { text: z.string(), to: z.enum(["katakana", "hiragana"]).default("katakana") },
  async ({ text, to }) => {
    const result = to === "katakana"
      ? text.replace(/[ぁ-ん]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
      : text.replace(/[ァ-ン]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    return asText({ ok: true, result });
  },
);

server.tool(
  "unicode_info",
  "Unicode information for a string: per-character code points (U+XXXX), UTF-8 byte length, and total characters.",
  { text: z.string().min(1) },
  async ({ text }) => {
    const chars = [...text].map((ch) => ({ char: ch, codepoint: "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"), utf8_bytes: new TextEncoder().encode(ch).length }));
    return asText({ ok: true, characters: chars.length, utf8_bytes_total: new TextEncoder().encode(text).length, details: chars.slice(0, 50) });
  },
);

server.tool(
  "punycode_convert",
  "Convert an internationalized domain name to/from Punycode (IDNA) using URL parsing.",
  { domain: z.string().min(1), direction: z.enum(["encode", "decode"]).default("encode") },
  async ({ domain, direction }) => {
    try {
      const u = new URL("https://" + domain);
      return asText({ ok: true, input: domain, hostname: u.hostname, direction, note: direction === "encode" ? "hostname is the Punycode (ASCII) form when the input has non-ASCII." : "hostname is shown decoded by the URL parser when possible; some environments keep the xn-- form." });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "json_escape",
  "Escape a string as a JSON string literal (returns the quoted, escaped form), or unescape a JSON string literal back to raw text.",
  { text: z.string(), mode: z.enum(["escape", "unescape"]).default("escape") },
  async ({ text, mode }) => {
    try { return asText({ ok: true, result: mode === "escape" ? JSON.stringify(text) : JSON.parse(text.startsWith("\"") ? text : "\"" + text + "\"") }); }
    catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

server.tool(
  "url_query",
  "Parse a URL query string into an object, or build a query string from an object (URLSearchParams semantics).",
  { mode: z.enum(["parse", "build"]), query: z.string().optional(), params: z.record(z.string(), z.any()).optional() },
  async ({ mode, query, params }) => {
    if (mode === "parse") {
      const p = new URLSearchParams((query || "").replace(/^\?/, ""));
      const obj = {}; for (const [k, v] of p) obj[k] = obj[k] === undefined ? v : [].concat(obj[k], v);
      return asText({ ok: true, params: obj });
    }
    return asText({ ok: true, query: new URLSearchParams(Object.entries(params || {}).map(([k, v]) => [k, String(v)])).toString() });
  },
);

server.tool(
  "color_contrast",
  "WCAG contrast ratio between two hex colors, with AA/AAA pass levels for normal and large text.",
  { fg: z.string(), bg: z.string() },
  async ({ fg, bg }) => {
    const lum = (hex) => {
      const h = hex.replace("#", "");
      const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
      return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    };
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = +(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05))).toFixed(2);
    return asText({ ok: true, fg, bg, ratio, aa_normal: ratio >= 4.5, aa_large: ratio >= 3, aaa_normal: ratio >= 7 });
  },
);

server.tool(
  "color_mix",
  "Mix two hex colors by a ratio (0 = first color, 1 = second color).",
  { a: z.string(), b: z.string(), ratio: z.number().min(0).max(1).default(0.5) },
  async ({ a, b, ratio }) => {
    const pa = [0, 2, 4].map((i) => parseInt(a.replace("#", "").slice(i, i + 2), 16));
    const pb = [0, 2, 4].map((i) => parseInt(b.replace("#", "").slice(i, i + 2), 16));
    const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * ratio));
    return asText({ ok: true, result: "#" + mixed.map((v) => v.toString(16).padStart(2, "0")).join("") });
  },
);

server.tool(
  "aspect_ratio",
  "Reduce a width:height pair to its simplest aspect ratio, and optionally compute the matching height for a target width.",
  { width: z.number().min(1), height: z.number().min(1), target_width: z.number().optional() },
  async ({ width, height, target_width }) => {
    const gcd = (x, y) => y ? gcd(y, x % y) : x;
    const g = gcd(Math.round(width), Math.round(height));
    const out = { ok: true, ratio: `${Math.round(width) / g}:${Math.round(height) / g}`, decimal: +(width / height).toFixed(4) };
    if (target_width) out.target_height = +(target_width * height / width).toFixed(1);
    return asText(out);
  },
);

server.tool(
  "uuid_parse",
  "Validate a UUID and report its version and variant.",
  { uuid: z.string() },
  async ({ uuid }) => {
    const m = uuid.trim().toLowerCase().match(/^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})$/);
    if (!m) return asText({ ok: true, valid: false });
    const version = parseInt(m[3][0], 16);
    const variantBits = parseInt(m[4][0], 16);
    const variant = variantBits < 8 ? "NCS" : variantBits < 12 ? "RFC 4122" : variantBits < 14 ? "Microsoft" : "reserved";
    return asText({ ok: true, valid: true, version, variant });
  },
);

server.tool(
  "ulid_parse",
  "Decode a ULID: extract its timestamp (first 10 Crockford base32 chars) as epoch ms and ISO time.",
  { ulid: z.string() },
  async ({ ulid }) => {
    const ENC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    const head = ulid.trim().toUpperCase().slice(0, 10);
    let ms = 0;
    for (const ch of head) { const v = ENC.indexOf(ch); if (v < 0) return asText({ ok: false, error: "invalid ULID character" }); ms = ms * 32 + v; }
    return asText({ ok: true, ulid, timestamp_ms: ms, iso: new Date(ms).toISOString() });
  },
);

server.tool(
  "dice_roll",
  "Roll dice in NdM+K notation (e.g. 2d6+3). Returns the rolls, total, and the min/max/expected range. Random each call.",
  { notation: z.string() },
  async ({ notation }) => {
    const m = notation.trim().toLowerCase().match(/^(\d+)d(\d+)([+-]\d+)?$/);
    if (!m) return asText({ ok: false, error: "notation must look like 2d6 or 3d8+2" });
    const n = +m[1], sides = +m[2], mod = m[3] ? +m[3] : 0;
    if (n > 100 || sides > 1000) return asText({ ok: false, error: "too many dice or sides" });
    const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
    const sum = rolls.reduce((a, b) => a + b, 0);
    return asText({ ok: true, notation, rolls, modifier: mod, total: sum + mod, min: n + mod, max: n * sides + mod, expected: +(n * (sides + 1) / 2 + mod).toFixed(1) });
  },
);

server.tool(
  "password_strength",
  "Estimate password entropy from its character classes and length (bits = length x log2(charset size)), with a rough strength label. The password itself is never stored or logged by this tool beyond the call.",
  { password: z.string().min(1) },
  async ({ password }) => {
    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
    const bits = +(password.length * Math.log2(pool || 1)).toFixed(1);
    const label = bits < 40 ? "weak" : bits < 60 ? "fair" : bits < 80 ? "strong" : "very strong";
    return asText({ ok: true, length: password.length, charset_size: pool, entropy_bits: bits, label, note: "Pool-model estimate; passphrases and known patterns behave differently." });
  },
);

server.tool(
  "json_to_yaml",
  "Serialize a JSON value to simple YAML (nested objects and arrays of scalars/objects, 2-space indent).",
  { value: z.any() },
  async ({ value }) => {
    const emit = (v, ind) => {
      const pad = " ".repeat(ind);
      if (v === null) return "null";
      if (Array.isArray(v)) {
        if (!v.length) return "[]";
        return "\n" + v.map((it) => pad + "- " + (typeof it === "object" && it !== null ? emit(it, ind + 2).trimStart() : emit(it, ind + 2))).join("\n");
      }
      if (typeof v === "object") {
        const keys = Object.keys(v);
        if (!keys.length) return "{}";
        return "\n" + keys.map((k) => pad + k + ": " + (typeof v[k] === "object" && v[k] !== null ? emit(v[k], ind + 2) : emit(v[k], ind + 2))).join("\n");
      }
      if (typeof v === "string") return /[:#\n]/.test(v) ? JSON.stringify(v) : v;
      return String(v);
    };
    const body = typeof value === "object" && value !== null && !Array.isArray(value)
      ? Object.keys(value).map((k) => k + ": " + emit(value[k], 2)).join("\n")
      : emit(value, 0);
    return asText({ ok: true, yaml: body.replace(/^\n/, "") });
  },
);

server.tool(
  "tsv_csv_convert",
  "Convert between TSV and CSV text (simple quoting: fields containing the delimiter, quotes, or newlines are double-quoted).",
  { text: z.string(), direction: z.enum(["tsv_to_csv", "csv_to_tsv"]) },
  async ({ text, direction }) => {
    const to = direction === "tsv_to_csv" ? "," : "\t";
    const rows = direction === "tsv_to_csv" ? text.replace(/\r\n/g, "\n").split("\n").filter((l) => l !== "").map((l) => l.split("\t")) : parseCsvSimple(text);
    const esc = (f) => (f.includes(to) || f.includes("\"") || f.includes("\n")) ? "\"" + f.replace(/"/g, "\"\"") + "\"" : f;
    return asText({ ok: true, result: rows.map((r) => r.map(esc).join(to)).join("\n"), rows: rows.length });
  },
);

server.tool(
  "markdown_to_text",
  "Strip Markdown formatting from text: headings, emphasis, links/images (keeps link text), inline code and code fences, blockquote markers, and list bullets.",
  { text: z.string() },
  async ({ text }) => {
    const result = text
      .replace(/```[\s\S]*?```/g, (m) => m.replace(/```\w*\n?/g, ""))
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/^>\s?/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/(\*|_)(.*?)\1/g, "$2")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/^\s*([-*_])(\s*\1){2,}\s*$/gm, "");
    return asText({ ok: true, result });
  },
);

server.tool(
  "stats_calc",
  "Statistics for a list of numbers: count, sum, mean, median, min, max, variance and standard deviation (population).",
  { values: z.array(z.number()).min(1) },
  async ({ values }) => {
    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / values.length;
    const median = values.length % 2 ? sorted[(values.length - 1) / 2] : (sorted[values.length / 2 - 1] + sorted[values.length / 2]) / 2;
    const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
    return asText({ ok: true, count: values.length, sum: +sum.toFixed(6), mean: +mean.toFixed(6), median, min: sorted[0], max: sorted[sorted.length - 1], variance: +variance.toFixed(6), stddev: +Math.sqrt(variance).toFixed(6) });
  },
);

server.tool(
  "combination_calc",
  "Factorial, permutations (nPr), and combinations (nCr) with exact integer results (safe up to n=1000 for factorials returned as a decimal string when beyond safe integer).",
  { n: z.number().int().min(0).max(1000), r: z.number().int().min(0).optional(), op: z.enum(["factorial", "permutation", "combination"]) },
  async ({ n, r, op }) => {
    const big = (x) => { let f = 1n; for (let i = 2n; i <= BigInt(x); i++) f *= i; return f; };
    if (op === "factorial") return asText({ ok: true, n, op, result: big(n).toString() });
    if (r === undefined || r > n) return asText({ ok: false, error: "r is required and must be <= n" });
    const res = op === "permutation" ? big(n) / big(n - r) : big(n) / (big(r) * big(n - r));
    return asText({ ok: true, n, r, op, result: res.toString() });
  },
);

server.tool(
  "prime_factor",
  "Prime factorization of an integer (2 .. 10^12): returns prime exponents and whether the number is prime.",
  { n: z.number().int().min(2) },
  async ({ n }) => {
    let x = n; const factors = {};
    for (let p = 2; p * p <= x; p += p === 2 ? 1 : 2) { while (x % p === 0) { factors[p] = (factors[p] || 0) + 1; x /= p; } }
    if (x > 1) factors[x] = (factors[x] || 0) + 1;
    return asText({ ok: true, n, factors, is_prime: Object.keys(factors).length === 1 && factors[n] === 1 });
  },
);

server.tool(
  "gcd_lcm",
  "Greatest common divisor and least common multiple of two integers.",
  { a: z.number().int(), b: z.number().int() },
  async ({ a, b }) => {
    const g = (x, y) => y ? g(y, x % y) : Math.abs(x);
    const gcd = g(a, b);
    return asText({ ok: true, a, b, gcd, lcm: Math.abs(a * b) / gcd });
  },
);

server.tool(
  "quadratic",
  "Solve a quadratic equation ax^2 + bx + c = 0: discriminant and real/complex roots.",
  { a: z.number(), b: z.number(), c: z.number() },
  async ({ a, b, c }) => {
    if (a === 0) return asText({ ok: false, error: "a must not be 0" });
    const d = b * b - 4 * a * c;
    if (d > 0) { const s = Math.sqrt(d); return asText({ ok: true, discriminant: d, roots: [+((-b + s) / (2 * a)).toFixed(6), +((-b - s) / (2 * a)).toFixed(6)] }); }
    if (d === 0) return asText({ ok: true, discriminant: 0, roots: [+( -b / (2 * a)).toFixed(6)] });
    const re = +(-b / (2 * a)).toFixed(6), im = +(Math.sqrt(-d) / (2 * a)).toFixed(6);
    return asText({ ok: true, discriminant: d, roots: [`${re}+${im}i`, `${re}-${im}i`] });
  },
);

server.tool(
  "triangle_area",
  "Triangle area from three side lengths (Heron's formula), with a validity check.",
  { a: z.number().min(0), b: z.number().min(0), c: z.number().min(0) },
  async ({ a, b, c }) => {
    if (a + b <= c || a + c <= b || b + c <= a) return asText({ ok: false, error: "not a valid triangle" });
    const s = (a + b + c) / 2;
    return asText({ ok: true, area: +Math.sqrt(s * (s - a) * (s - b) * (s - c)).toFixed(6), perimeter: a + b + c });
  },
);

server.tool(
  "circle_calc",
  "Circle values from radius: area, circumference, and diameter.",
  { radius: z.number().min(0) },
  async ({ radius }) => asText({ ok: true, radius, diameter: radius * 2, circumference: +(2 * Math.PI * radius).toFixed(4), area: +(Math.PI * radius * radius).toFixed(4) }),
);

server.tool(
  "zodiac_sign",
  "Western zodiac sign for a month/day (returns the sign in English and Japanese).",
  { month: z.number().int().min(1).max(12), day: z.number().int().min(1).max(31) },
  async ({ month, day }) => {
    const T = [[1, 19, "Capricorn", "山羊座"], [2, 18, "Aquarius", "水瓶座"], [3, 20, "Pisces", "魚座"], [4, 19, "Aries", "牡羊座"], [5, 20, "Taurus", "牡牛座"], [6, 21, "Gemini", "双子座"], [7, 22, "Cancer", "蟹座"], [8, 22, "Leo", "獅子座"], [9, 22, "Virgo", "乙女座"], [10, 23, "Libra", "天秤座"], [11, 22, "Scorpio", "蠍座"], [12, 21, "Sagittarius", "射手座"], [12, 31, "Capricorn", "山羊座"]];
    const row = T.find(([m, d]) => month < m || (month === m && day <= d));
    return asText({ ok: true, month, day, sign: row[2], sign_ja: row[3] });
  },
);

server.tool(
  "school_grade_jp",
  "Japanese school grade for a child on a given date, from birth date (April 1 school-year cutoff): returns the school level and grade (e.g. 小学2年), or preschool/graduated states.",
  { birth_date: z.string(), on_date: z.string() },
  async ({ birth_date, on_date }) => {
    const b = new Date(birth_date), o = new Date(on_date);
    if (isNaN(b) || isNaN(o)) return asText({ ok: false, error: "dates must be YYYY-MM-DD" });
    const schoolYearOf = (d) => d.getFullYear() - (d.getMonth() < 3 ? 1 : 0);
    const firstGradeYear = (b.getMonth() < 3 || (b.getMonth() === 3 && b.getDate() === 1)) ? b.getFullYear() + 6 : b.getFullYear() + 7;
    const grade = schoolYearOf(o) - firstGradeYear + 1;
    let label;
    if (grade < 1) label = "未就学";
    else if (grade <= 6) label = `小学${grade}年`;
    else if (grade <= 9) label = `中学${grade - 6}年`;
    else if (grade <= 12) label = `高校${grade - 9}年`;
    else label = "卒業相当";
    return asText({ ok: true, birth_date, on_date, elementary_entry_year: firstGradeYear, grade_label: label, note: "Children who turn 6 by April 1 enter grade 1 that April (早生まれは前年度扱い). Simplified: birthdays on April 1 count as the previous school year." });
  },
);

server.tool(
  "eto_lookup",
  "Japanese zodiac (干支) animal for a year, with the sexagenary cycle name (十干十二支) — note the animal changes at Lunar New Year / Risshun, this returns the year-based value.",
  { year: z.number().int().min(1) },
  async ({ year }) => {
    const animals = ["申", "酉", "戌", "亥", "子", "丑", "寅", "卯", "辰", "巳", "午", "未"];
    const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
    return asText({ ok: true, year, animal: animals[year % 12], kanji_cycle: stems[(year - 4) % 10] + animals[year % 12] });
  },
);

server.tool(
  "cookie_parse",
  "Parse an HTTP Cookie header into name/value pairs.",
  { header: z.string() },
  async ({ header }) => {
    const cookies = {};
    for (const part of header.split(";")) { const i = part.indexOf("="); if (i > 0) cookies[part.slice(0, i).trim()] = part.slice(i + 1).trim(); }
    return asText({ ok: true, cookies, count: Object.keys(cookies).length });
  },
);

server.tool(
  "semver_sort",
  "Sort a list of semantic version strings in ascending order (invalid entries are reported separately).",
  { versions: z.array(z.string()).min(1) },
  async ({ versions }) => {
    const parse = (v) => { const m = v.replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/); return m ? { v, core: [+m[1], +m[2], +m[3]], pre: m[4] || null } : null; };
    const parsed = versions.map(parse);
    const invalid = versions.filter((_, i) => !parsed[i]);
    const valid = parsed.filter(Boolean).sort((x, y) => {
      for (let i = 0; i < 3; i++) if (x.core[i] !== y.core[i]) return x.core[i] - y.core[i];
      if (x.pre === y.pre) return 0; if (x.pre === null) return 1; if (y.pre === null) return -1;
      return x.pre < y.pre ? -1 : 1;
    });
    return asText({ ok: true, sorted: valid.map((x) => x.v), invalid });
  },
);

server.tool(
  "ip_to_int",
  "Convert an IPv4 address to its 32-bit integer, or an integer back to IPv4.",
  { value: z.string() },
  async ({ value }) => {
    if (/^\d+$/.test(value.trim())) {
      const n = Number(value);
      if (n > 4294967295) return asText({ ok: false, error: "integer out of IPv4 range" });
      return asText({ ok: true, ipv4: [24, 16, 8, 0].map((s) => (n >>> s) & 255).join("."), integer: n });
    }
    const parts = value.trim().split(".").map(Number);
    if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) return asText({ ok: false, error: "invalid IPv4 address" });
    const n = parts.reduce((a, p) => a * 256 + p, 0);
    return asText({ ok: true, ipv4: value.trim(), integer: n });
  },
);

server.tool(
  "loan_early_repay",
  "Mortgage early repayment (繰上返済) estimate with 0% or fixed interest: monthly payment (equal principal+interest), and the effect of a lump-sum repayment in a given month (term-shortening type): months saved and interest saved.",
  { principal: z.number().min(1), annual_rate_percent: z.number().min(0), years: z.number().int().min(1), repay_month: z.number().int().min(1), repay_amount: z.number().min(1) },
  async ({ principal, annual_rate_percent, years, repay_month, repay_amount }) => {
    const r = annual_rate_percent / 100 / 12, n = years * 12;
    const pmt = r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
    const balanceAt = (k) => { let bal = principal, interest = 0; for (let i = 0; i < k; i++) { const it = bal * r; interest += it; bal -= (pmt - it); } return { bal, interest }; };
    const totalInterest = (startBal, months) => { let bal = startBal, interest = 0; for (let i = 0; i < months && bal > 0.01; i++) { const it = bal * r; interest += it; bal -= (pmt - it); } return interest; };
    const at = balanceAt(repay_month);
    const remainingBefore = n - repay_month;
    let monthsAfter = 0; { let bal = at.bal - repay_amount; while (bal > 0.01 && monthsAfter < remainingBefore + 1) { const it = bal * r; bal -= (pmt - it); monthsAfter++; } }
    const interestBefore = totalInterest(at.bal, remainingBefore);
    const interestAfter = totalInterest(Math.max(0, at.bal - repay_amount), monthsAfter);
    return asText({ ok: true, monthly_payment_jpy: Math.round(pmt), balance_at_repay_jpy: Math.round(at.bal), months_saved: remainingBefore - monthsAfter, interest_saved_jpy: Math.round(interestBefore - interestAfter), note: "Term-shortening type (期間短縮型), no fees. Simplified: payments applied monthly without rounding adjustments." });
  },
);

server.tool(
  "baggage_size",
  "Airline baggage size check (Japan domestic rules of thumb): from the three side lengths and weight, returns total linear size and whether it fits typical cabin (total <= 115cm and <= 10kg) and free checked (total <= 203cm and <= 20kg) limits.",
  { length_cm: z.number().min(0), width_cm: z.number().min(0), height_cm: z.number().min(0), weight_kg: z.number().min(0) },
  async ({ length_cm, width_cm, height_cm, weight_kg }) => {
    const total = length_cm + width_cm + height_cm;
    return asText({ ok: true, total_cm: total, cabin_ok: total <= 115 && weight_kg <= 10, checked_free_ok: total <= 203 && weight_kg <= 20, note: "Typical JAL/ANA domestic limits; LCCs are stricter. Always confirm with your airline." });
  },
);

server.tool(
  "tire_size_parse",
  "Parse a tire size like 195/65R15: section width, aspect ratio, rim diameter, sidewall height, and overall diameter (mm and inches).",
  { size: z.string() },
  async ({ size }) => {
    const m = size.trim().toUpperCase().match(/^(\d{3})\/(\d{2,3})R(\d{2}(?:\.\d)?)$/);
    if (!m) return asText({ ok: false, error: "format must look like 195/65R15" });
    const width = +m[1], aspect = +m[2], rimIn = parseFloat(m[3]);
    const sidewall = width * aspect / 100;
    const diameterMm = rimIn * 25.4 + sidewall * 2;
    return asText({ ok: true, width_mm: width, aspect_ratio: aspect, rim_inch: rimIn, sidewall_mm: +sidewall.toFixed(1), overall_diameter_mm: +diameterMm.toFixed(1), circumference_mm: +(diameterMm * Math.PI).toFixed(1) });
  },
);

server.tool(
  "gacha_probability",
  "Gacha probability: chance of at least one success in N pulls at rate p, and pulls needed to reach a target probability.",
  { rate: z.number().min(0).max(1), pulls: z.number().int().min(1), target_probability: z.number().min(0).max(0.999999).default(0.9) },
  async ({ rate, pulls, target_probability }) => {
    if (rate === 0) return asText({ ok: true, rate, pulls, at_least_one: 0, pulls_for_target: null });
    const p = 1 - Math.pow(1 - rate, pulls);
    const need = Math.ceil(Math.log(1 - target_probability) / Math.log(1 - rate));
    return asText({ ok: true, rate, pulls, at_least_one: +p.toFixed(4), pulls_for_target: need, target_probability });
  },
);


server.tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);



}