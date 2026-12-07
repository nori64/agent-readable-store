// Shared tool registrations for the noatmark agent tools MCP server.
// Used by the stdio build (src/index.mjs, datasets loaded from disk) and
// the remote Cloudflare Workers build (remote/worker.mjs, datasets bundled
// as JSON imports). Callers pass DATASETS = { g: {label, terms, full_terms},
// genai: {...} }.

import { z } from "zod";

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.5.0",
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

server.tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);



}