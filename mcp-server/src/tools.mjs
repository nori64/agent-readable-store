// Shared tool registrations for the noatmark agent tools MCP server.
// Used by the stdio build (src/index.mjs, datasets loaded from disk) and
// the remote Cloudflare Workers build (remote/worker.mjs, datasets bundled
// as JSON imports). Callers pass DATASETS = { g: {label, terms, full_terms},
// genai: {...} }.

import { z } from "zod";

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.4.0",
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

server.tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);



}