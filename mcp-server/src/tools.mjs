// Shared tool registrations for the noatmark agent tools MCP server.
// Used by the stdio build (src/index.mjs, datasets loaded from disk) and
// the remote Cloudflare Workers build (remote/worker.mjs, datasets bundled
// as JSON imports). Callers pass DATASETS = { g: {label, terms, full_terms},
// genai: {...} }.

import { z } from "zod";
import { describeShape, annotationsFor } from "./tool-meta.mjs";

const PRICING = {
  server: "noatmark-terms-mcp",
  version: "0.13.0",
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
      "jidousha_zei", "kougaku_ryouyouhi", "jidou_teate", "shussan_cost", "inshi_zei", "souzoku_kiso", "kotei_shisan", "nenkin_estimate", "ikuji_benefit", "koujo_lookup", "iryouhi_koujo", "jutaku_loan_koujo", "calorie_needs", "protein_target", "water_target", "body_fat_estimate", "caffeine_clear", "oven_temp_convert", "rice_water", "seasoning_salt", "standard_weight", "tobacco_cost", "cron_explain", "regex_replace", "text_template", "levenshtein", "zenkaku_convert", "kana_convert", "unicode_info", "punycode_convert", "json_escape", "url_query", "color_contrast", "color_mix", "aspect_ratio", "uuid_parse", "ulid_parse", "dice_roll", "password_strength", "json_to_yaml", "tsv_csv_convert", "markdown_to_text", "stats_calc", "combination_calc", "prime_factor", "gcd_lcm", "quadratic", "triangle_area", "circle_calc", "zodiac_sign", "school_grade_jp", "eto_lookup", "cookie_parse", "semver_sort", "ip_to_int", "loan_early_repay", "baggage_size", "tire_size_parse", "gacha_probability", "life_insurance_deduction", "earthquake_insurance_deduction", "donation_credit_estimate", "furusato_limit_estimate", "national_health_insurance_estimate", "kaigo_insurance_estimate", "kouki_koureisha_estimate", "jidou_fuyou_teate_estimate", "medical_expense_summary", "aoiro_deduction_check", "corporate_number_check", "invoice_number_check", "my_number_check", "social_insurance_estimate", "koyou_benefit_estimate", "work_hours_calc", "nenmatsu_chosei_estimate", "juminzei_estimate", "retirement_income_tax", "gift_tax_calc", "inheritance_tax_quick", "real_estate_acquisition_tax_estimate", "kei_vehicle_tax", "depreciation_schedule", "corporation_tax_estimate", "simplified_consumption_tax", "shussan_teatekin", "shoubyou_teatekin", "gensenshu_monthly_approx", "income_wall_check", "salary_deduction_calc", "spouse_deduction_calc", "loan_amortization_yearly", "nenkin_premium_calc", "voluntary_health_continuation", "json_pointer_get", "json_sort_keys", "csv_rename_column", "line_shuffle_seeded", "word_frequency", "ngram_generate", "base32_codec", "base58_codec", "url_normalize", "domain_parts", "email_validate", "phone_intl_format", "color_name_nearest", "css_unit_convert", "font_scale_calc", "semver_diff_explain", "git_conflict_scan", "env_parse", "toml_parse_simple", "moving_average", "exponential_smoothing", "linear_regression", "correlation_calc", "percentile_calc", "outlier_iqr", "apr_convert", "fx_convert_fee", "compound_yearly_schedule", "binomial_probability", "poisson_probability", "trapezoid_calc", "ellipse_calc", "sphere_calc", "cylinder_calc", "cone_calc", "pythagoras_calc", "angle_convert", "moving_cost_estimate", "rent_total_cost", "deposit_settlement_estimate", "mobile_plan_compare", "gas_bill_estimate", "water_bill_estimate", "fuel_total_cost", "recipe_scale", "baking_pan_convert", "fermentation_time_adjust", "salt_dilution_calc", "heart_rate_zones", "one_rep_max_estimate", "race_time_predict", "sleep_debt_calc", "kanji_number_convert", "amount_japanese_format", "date_japanese_format", "time_japanese_format", "katakana_long_vowel", "text_char_type_stats", "shoe_size_convert", "bill_split_weighted", "subscription_cost_summary", "display_size_calc", "print_size_calc", "recording_storage_estimate", "roi_calc", "cagr_calc", "breakeven_calc", "margin_markup_calc", "simple_interest_calc", "odds_convert", "z_score_calc", "weighted_average", "geometric_mean", "sector_calc", "regular_polygon_calc", "distance_points", "baker_percent_calc", "paint_coverage_calc", "pressure_convert", "speed_convert", "energy_convert", "char_frequency", "text_remove_accents", "unicode_normalize_text", "word_wrap_text", "acronym_make", "http_headers_parse", "json_diff_paths", "csv_transpose", "vo2max_cooper_estimate", "coffee_ratio_calc", "isbn_validate", "luhn_check", "dew_point_calc", "weather_feels_like", "npv_calc", "triangle_angles", "dice_sum_probability", "log_calc", "prime_list", "fibonacci_sequence", "kazoe_age_calc", "loan_principal_from_payment", "rhombus_calc", "mad_calc", "csv_to_markdown_table", "point_reward_calc", "battery_runtime_calc",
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

  // Route every registration through the tool-meta helpers so all tools
  // get argument descriptions + annotations (see src/tool-meta.mjs).
  const tool = (name, description, shape, cb) =>
    server.tool(name, description, describeShape(name, shape), annotationsFor(name), cb);

// ---------- Study tools (term cards) ----------
tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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
tool(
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

tool(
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

tool(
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

tool(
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
tool(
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
tool(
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
tool(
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

tool(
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

tool(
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
tool(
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

tool(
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

tool(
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

tool(
  "hash_text",
  "SHA family hash of a text (UTF-8): sha1, sha256, sha384, or sha512, returned as hex.",
  { text: z.string(), algorithm: z.enum(["sha1", "sha256", "sha384", "sha512"]).default("sha256") },
  async ({ text, algorithm }) => {
    const name = { sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" }[algorithm];
    const buf = await crypto.subtle.digest(name, new TextEncoder().encode(text));
    return asText({ algorithm, hex: [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("") });
  },
);

tool(
  "uuid_generate",
  "Generate random UUID v4 values (1-20 at a time).",
  { count: z.number().int().min(1).max(20).default(1) },
  async ({ count }) => asText({ uuids: Array.from({ length: count }, () => crypto.randomUUID()) }),
);

tool(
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

tool(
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
tool(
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

tool(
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
tool(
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

tool(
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
tool(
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

tool(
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

tool(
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

tool(
  "char_count",
  "Count characters in a text: total chars (with/without whitespace and newlines), lines, Japanese manuscript paper (原稿用紙 400 chars) pages, and estimated reading time in Japanese (~500 chars/min).",
  { text: z.string() },
  async ({ text }) => {
    const noWs = text.replace(/\s/g, "");
    return asText({ chars_total: [...text].length, chars_no_whitespace: [...noWs].length, lines: text === "" ? 0 : text.split("\n").length, genko_pages_400: Math.ceil([...noWs].length / 400), reading_minutes_ja: +([...noWs].length / 500).toFixed(1) });
  },
);

tool(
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

tool(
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
tool(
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

tool(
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
tool(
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

tool(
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

tool(
  "roman_numeral",
  "Convert between integers (1-3999) and Roman numerals.",
  { value: z.string() },
  async ({ value }) => {
    const v = value.trim();
    if (/^\d+$/.test(v)) { let n = +v; if (n < 1 || n > 3999) return asText({ ok: false, error: "range is 1-3999" }); const T = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]]; let out = ""; for (const [num, sym] of T) { while (n >= num) { out += sym; n -= num; } } return asText({ ok: true, input: +v, roman: out }); }
    const T = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }; const s = v.toUpperCase(); if (!/^[MDCLXVI]+$/.test(s)) return asText({ ok: false, error: "not a number or roman numeral" }); let total = 0; for (let i = 0; i < s.length; i++) { const cur = T[s[i]], nxt = T[s[i + 1]] || 0; total += cur < nxt ? -cur : cur; } return asText({ ok: true, input: s, value: total });
  },
);

tool(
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

tool(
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
tool(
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
tool(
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

tool(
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

tool(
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
tool(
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

tool(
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
tool(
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

tool(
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

tool(
  "url_parse",
  "Parse a URL into protocol, host, port, path, query parameters (decoded), and fragment.",
  { url: z.string() },
  async ({ url }) => {
    try { const u = new URL(url); const params = {}; for (const [k, v] of u.searchParams.entries()) params[k] = v; return asText({ ok: true, protocol: u.protocol, host: u.hostname, port: u.port || "(default)", path: u.pathname, query: params, fragment: u.hash }); }
    catch { return asText({ ok: false, error: "invalid URL" }); }
  },
);

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
  "overtime_calc",
  "Japanese overtime pay estimate (残業代): hourly base from monthly salary and scheduled hours, with statutory multipliers (overtime 1.25x, over 60h/month 1.5x, late-night 1.25x, holiday 1.35x; combined where applicable).",
  { monthly_salary: z.number().positive(), scheduled_hours_per_month: z.number().positive().default(160), overtime_hours: z.number().nonnegative().default(0), overtime_over60_hours: z.number().nonnegative().default(0), late_night_hours: z.number().nonnegative().default(0), holiday_hours: z.number().nonnegative().default(0) },
  async ({ monthly_salary, scheduled_hours_per_month, overtime_hours, overtime_over60_hours, late_night_hours, holiday_hours }) => {
    const base = monthly_salary / scheduled_hours_per_month;
    const total = Math.floor(base * (overtime_hours * 1.25 + overtime_over60_hours * 1.5 + late_night_hours * 1.25 + holiday_hours * 1.35));
    return asText({ ok: true, hourly_base: Math.round(base * 100) / 100, overtime_pay_total: total, note: "late-night hours here are counted as standalone late-night premium (0.25x on top of base is included via 1.25x for non-overtime late night). If late-night overlaps overtime, add both premiums." });
  },
);

tool(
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

tool(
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

tool(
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
tool(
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

tool(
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
tool(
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
tool(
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

tool(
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

tool(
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

tool(
  "html_escape",
  "Escape or unescape HTML entities (&, <, >, quotes, and numeric character references on unescape).",
  { text: z.string(), mode: z.enum(["escape", "unescape"]) },
  async ({ text, mode }) => {
    if (mode === "escape") return asText({ ok: true, result: text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;") });
    const named = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&nbsp;": " " };
    return asText({ ok: true, result: text.replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&[a-z]+;|&#39;/g, (m) => named[m] ?? m) });
  },
);

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
  "duration_convert",
  "Convert a duration given in seconds, minutes, hours, or days into all units plus a human-readable breakdown.",
  { value: z.number().nonnegative(), unit: z.enum(["seconds", "minutes", "hours", "days"]) },
  async ({ value, unit }) => {
    const sec = value * { seconds: 1, minutes: 60, hours: 3600, days: 86400 }[unit];
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
    return asText({ ok: true, seconds: sec, minutes: +(sec / 60).toFixed(3), hours: +(sec / 3600).toFixed(4), days: +(sec / 86400).toFixed(5), breakdown: { days: d, hours: h, minutes: m, seconds: s }, human: [d && d + "d", h && h + "h", m && m + "m", s + "s"].filter(Boolean).join(" ") });
  },
);

tool(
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

tool(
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

tool(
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

tool(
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
tool(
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
tool(
  "port_lookup",
  "Look up a well-known TCP/UDP port's service, or find the port for a service name. Omit both to list all known ports.",
  { port: z.number().int().min(0).max(65535).optional(), service: z.string().optional() },
  async ({ port, service }) => {
    if (port != null) return asText({ ok: true, port, service: WELL_KNOWN_PORTS[port] || "not a well-known port in this table" });
    if (service) { const q = service.toLowerCase(); const hits = Object.entries(WELL_KNOWN_PORTS).filter(([, v]) => v.toLowerCase().includes(q)).map(([p, v]) => ({ port: +p, service: v })); return asText({ ok: true, results: hits }); }
    return asText({ ok: true, ports: WELL_KNOWN_PORTS });
  },
);

tool(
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

tool(
  "hmac_hash",
  "Compute HMAC (SHA-256 or SHA-512) of a text with a key, returned as hex.",
  { key: z.string(), text: z.string(), algorithm: z.enum(["SHA-256", "SHA-512"]).default("SHA-256") },
  async ({ key, text, algorithm }) => {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: algorithm }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text));
    return asText({ ok: true, algorithm, hex: [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("") });
  },
);

tool(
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

tool(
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

tool(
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

tool(
  "unit_price",
  "Compare products by unit price (price per 1 unit and per 100 units of amount) and rank them cheapest first. Items: name, price, amount (e.g. grams or ml).",
  { items: z.array(z.object({ name: z.string(), price: z.number().positive(), amount: z.number().positive() })).min(2).max(20) },
  async ({ items }) => {
    const ranked = items.map((it) => ({ name: it.name, price: it.price, amount: it.amount, per_unit: +(it.price / it.amount).toFixed(4), per_100: +((it.price / it.amount) * 100).toFixed(2) })).sort((a, b) => a.per_unit - b.per_unit);
    const worst = ranked[ranked.length - 1];
    return asText({ ok: true, cheapest: ranked[0].name, ranked, saving_vs_most_expensive_percent: +(((worst.per_unit - ranked[0].per_unit) / worst.per_unit) * 100).toFixed(1) });
  },
);

tool(
  "pace_calc",
  "Running pace calculator: from distance (km) and time (minutes) get pace (min/km) and speed (km/h); or from pace and distance predict finish time.",
  { distance_km: z.number().positive(), time_min: z.number().positive().optional(), pace_min_per_km: z.number().positive().optional() },
  async ({ distance_km, time_min, pace_min_per_km }) => {
    if (time_min) { const pace = time_min / distance_km; const pm = Math.floor(pace), ps = Math.round((pace - pm) * 60); return asText({ ok: true, distance_km, time_min, pace: `${pm}:${String(ps).padStart(2, "0")} /km`, speed_kmh: +(distance_km / (time_min / 60)).toFixed(2) }); }
    if (pace_min_per_km) { const total = pace_min_per_km * distance_km; return asText({ ok: true, distance_km, pace_min_per_km, predicted_time_min: +total.toFixed(1), predicted_time: `${Math.floor(total / 60)}:${String(Math.floor(total % 60)).padStart(2, "0")}:${String(Math.round((total % 1) * 60)).padStart(2, "0")}` }); }
    return asText({ ok: false, error: "give time_min or pace_min_per_km" });
  },
);

tool(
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

tool(
  "electric_estimate",
  "Simple electricity bill estimate: basic fee + kWh usage x unit price (optionally two-tier). Rates vary by contract; supply your own unit price.",
  { kwh: z.number().nonnegative(), basic_fee: z.number().nonnegative().default(0), rate_per_kwh: z.number().positive(), tier2_threshold_kwh: z.number().positive().optional(), tier2_rate_per_kwh: z.number().positive().optional() },
  async ({ kwh, basic_fee, rate_per_kwh, tier2_threshold_kwh, tier2_rate_per_kwh }) => {
    let energy = kwh * rate_per_kwh;
    if (tier2_threshold_kwh && tier2_rate_per_kwh && kwh > tier2_threshold_kwh) energy = tier2_threshold_kwh * rate_per_kwh + (kwh - tier2_threshold_kwh) * tier2_rate_per_kwh;
    return asText({ ok: true, kwh, basic_fee, energy_charge: Math.round(energy), total: Math.round(basic_fee + energy), note: "Fuel-cost adjustments and renewable surcharges are not included." });
  },
);

tool(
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

tool(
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
tool(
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
tool(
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
tool(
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
tool(
  "nato_phonetic",
  "Spell text with the NATO phonetic alphabet (A -> Alfa, B -> Bravo, ...).",
  { text: z.string() },
  async ({ text }) => asText({ ok: true, words: text.toUpperCase().split("").map((c) => NATO[c] || c) }),
);

tool(
  "text_reverse",
  "Reverse text by characters, by words, or by lines.",
  { text: z.string(), by: z.enum(["chars", "words", "lines"]).default("chars") },
  async ({ text, by }) => {
    if (by === "chars") return asText({ ok: true, result: [...text].reverse().join("") });
    if (by === "words") return asText({ ok: true, result: text.split(/\s+/).reverse().join(" ") });
    return asText({ ok: true, result: text.split("\n").reverse().join("\n") });
  },
);

tool(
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
tool(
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

tool(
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

tool(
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

tool(
  "pet_age",
  "Convert a dog's or cat's age to a rough human-equivalent age. Dogs: size matters (small/medium/large). Rule of thumb, not veterinary data.",
  { species: z.enum(["dog", "cat"]), age_years: z.number().min(0).max(30), size: z.enum(["small", "medium", "large"]).default("medium") },
  async ({ species, age_years, size }) => {
    const per = species === "cat" ? 4 : size === "small" ? 4 : size === "large" ? 6 : 5;
    let human; if (age_years <= 1) human = 15 * age_years; else if (age_years <= 2) human = 15 + 9 * (age_years - 1); else human = 24 + per * (age_years - 2);
    return asText({ ok: true, species, age_years, human_equivalent_years: Math.round(human), note: "Common rule of thumb (15/9/per-year); actual aging varies by breed and health." });
  },
);

tool(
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

tool(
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
tool(
  "jidousha_zei",
  "Japanese automobile tax (自動車税種別割) for a private passenger car by engine displacement in cc (rates for cars first registered after 2019-10-01).",
  { displacement_cc: z.number().int().min(1) },
  async ({ displacement_cc }) => {
    const row = AUTO_TAX_TABLE.find(([max]) => displacement_cc <= max);
    return asText({ ok: true, displacement_cc, annual_tax_jpy: row[1], note: "Private passenger car, post-2019 rates. Kei cars and pre-2019 registrations differ." });
  },
);

tool(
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

tool(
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

tool(
  "shussan_cost",
  "Japan childbirth lump-sum allowance (出産育児一時金, 500,000 JPY) vs an actual delivery bill: returns the allowance, your out-of-pocket, and any excess returned via the direct payment system difference claim.",
  { delivery_cost: z.number().min(0) },
  async ({ delivery_cost }) => asText({ ok: true, allowance_jpy: 500000, delivery_cost, out_of_pocket_jpy: Math.max(0, delivery_cost - 500000), excess_jpy: Math.max(0, 500000 - delivery_cost), note: "Excess is claimable when using the direct payment system (直接支払制度). Obstetric compensation system premium (12,000 JPY) is included in the 500,000." }),
);

tool(
  "inshi_zei",
  "Japanese revenue stamp tax (印紙税) for a No.1 document (e.g. real-estate sale or construction contract) by the stated contract amount, standard table (reductions for qualifying contracts not applied).",
  { contract_amount: z.number().min(0) },
  async ({ contract_amount }) => {
    const T = [[10000, 0], [100000, 200], [500000, 400], [1000000, 1000], [5000000, 2000], [10000000, 10000], [50000000, 20000], [100000000, 60000], [500000000, 160000], [1000000000, 220000], [5000000000, 320000], [Infinity, 540000]];
    const tax = contract_amount < 10000 ? 0 : T.find(([max]) => contract_amount <= max)[1];
    return asText({ ok: true, contract_amount, stamp_tax_jpy: tax, note: "Standard table for No.1 documents. Reduced rates apply to many real-estate/construction contracts through 2027-03-31; check before paying." });
  },
);

tool(
  "souzoku_kiso",
  "Japan inheritance tax basic deduction (相続税の基礎控除): 30,000,000 + 6,000,000 x number of statutory heirs.",
  { statutory_heirs: z.number().int().min(0) },
  async ({ statutory_heirs }) => asText({ ok: true, statutory_heirs, basic_deduction_jpy: 30000000 + 6000000 * statutory_heirs }),
);

tool(
  "kotei_shisan",
  "Japan fixed asset tax (固定資産税) estimate: assessed value x 1.4%, plus optional city planning tax (都市計画税) up to 0.3%.",
  { assessed_value: z.number().min(0), city_planning: z.boolean().default(false) },
  async ({ assessed_value, city_planning }) => asText({ ok: true, assessed_value, fixed_asset_tax_jpy: Math.round(assessed_value * 0.014), city_planning_tax_jpy: city_planning ? Math.round(assessed_value * 0.003) : 0, total_jpy: Math.round(assessed_value * (city_planning ? 0.017 : 0.014)), note: "Residential land reductions (住宅用地特例) not applied." }),
);

tool(
  "nenkin_estimate",
  "Japan national pension (老齢基礎年金) estimate: full amount 816,000 JPY/year at 480 paid months (FY2024 figure), prorated by paid months. Excludes employees' pension (厚生年金).",
  { paid_months: z.number().int().min(0).max(480) },
  async ({ paid_months }) => asText({ ok: true, paid_months, annual_pension_jpy: Math.round(816000 * paid_months / 480), monthly_equivalent_jpy: Math.round(816000 * paid_months / 480 / 12), note: "Basic pension only, FY2024 full amount. Exemption periods count partially; this prorate assumes fully paid months." }),
);

tool(
  "ikuji_benefit",
  "Japan childcare leave benefit (育児休業給付金): 67% of monthly wage for the first 180 days, then 50%, before tax/social insurance (which are exempt during leave).",
  { monthly_wage: z.number().min(0) },
  async ({ monthly_wage }) => asText({ ok: true, monthly_wage, first_180_days_monthly_jpy: Math.floor(monthly_wage * 0.67), after_180_days_monthly_jpy: Math.floor(monthly_wage * 0.5), note: "Caps apply (upper limits revised periodically). Wage here is the monthly amount used for benefit calculation (賃金月額)." }),
);

tool(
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

tool(
  "iryouhi_koujo",
  "Japan medical expense deduction (医療費控除): deductible amount = paid - insurance reimbursements - threshold, where threshold is the smaller of 100,000 JPY or 5% of income (floor 0).",
  { paid: z.number().min(0), reimbursed: z.number().min(0).default(0), income: z.number().min(0) },
  async ({ paid, reimbursed, income }) => {
    const threshold = Math.min(100000, Math.floor(income * 0.05));
    return asText({ ok: true, paid, reimbursed, threshold_jpy: threshold, deductible_jpy: Math.max(0, paid - reimbursed - threshold), note: "This is the deduction amount, not the refund; refund = deductible x your marginal tax rate." });
  },
);

tool(
  "jutaku_loan_koujo",
  "Japan housing loan deduction (住宅ローン控除): year-end loan balance x 0.7%, capped by the borrowing limit for the home category.",
  { year_end_balance: z.number().min(0), limit: z.number().min(0).default(30000000) },
  async ({ year_end_balance, limit }) => asText({ ok: true, year_end_balance, limit, deduction_jpy: Math.floor(Math.min(year_end_balance, limit) * 0.007), note: "Limit depends on home type and move-in year (e.g. 30M general existing, up to 50M for certified new builds). Pass the applicable limit." }),
);

tool(
  "calorie_needs",
  "Daily calorie needs via Mifflin-St Jeor: BMR and TDEE by activity level (sedentary 1.2, light 1.375, moderate 1.55, active 1.725, athlete 1.9).",
  { sex: z.enum(["male", "female"]), age: z.number().int().min(1).max(120), weight_kg: z.number().min(1), height_cm: z.number().min(50), activity: z.enum(["sedentary", "light", "moderate", "active", "athlete"]).default("sedentary") },
  async ({ sex, age, weight_kg, height_cm, activity }) => {
    const bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + (sex === "male" ? 5 : -161);
    const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9 }[activity];
    return asText({ ok: true, bmr_kcal: Math.round(bmr), tdee_kcal: Math.round(bmr * mult), activity });
  },
);

tool(
  "protein_target",
  "Daily protein target in grams: body weight x factor by goal (maintain 1.2, muscle 1.8, diet 2.0 g/kg).",
  { weight_kg: z.number().min(1), goal: z.enum(["maintain", "muscle", "diet"]).default("maintain") },
  async ({ weight_kg, goal }) => asText({ ok: true, weight_kg, goal, protein_g: Math.round(weight_kg * { maintain: 1.2, muscle: 1.8, diet: 2.0 }[goal]) }),
);

tool(
  "water_target",
  "Daily water intake guide: body weight x 35 ml (a common adult guideline), in ml and in 500ml bottles.",
  { weight_kg: z.number().min(1) },
  async ({ weight_kg }) => { const ml = Math.round(weight_kg * 35); return asText({ ok: true, weight_kg, water_ml: ml, bottles_500ml: +(ml / 500).toFixed(1), note: "Guideline only; adjust for exercise, heat, and medical advice." }); },
);

tool(
  "body_fat_estimate",
  "Body fat percentage estimate (Deurenberg formula) from BMI, age, and sex. Estimate only, not a measurement.",
  { bmi: z.number().min(5).max(80), age: z.number().int().min(1).max(120), sex: z.enum(["male", "female"]) },
  async ({ bmi, age, sex }) => asText({ ok: true, body_fat_percent: +(1.2 * bmi + 0.23 * age - 10.8 * (sex === "male" ? 1 : 0) - 5.4).toFixed(1), note: "Deurenberg et al. estimate; individual error can be several points." }),
);

tool(
  "caffeine_clear",
  "Remaining caffeine after N hours (half-life model, default 5h): remaining = dose x 0.5^(hours / half_life).",
  { dose_mg: z.number().min(0), hours: z.number().min(0), half_life_hours: z.number().min(0.5).default(5) },
  async ({ dose_mg, hours, half_life_hours }) => asText({ ok: true, dose_mg, hours, remaining_mg: +(dose_mg * Math.pow(0.5, hours / half_life_hours)).toFixed(1) }),
);

tool(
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

tool(
  "rice_water",
  "Japanese rice cooking amounts: for N go (合) of uncooked rice, returns rice weight (1 go = 150g), water (about 180ml per go for standard white rice), and expected cooked weight (about 2.2x).",
  { go: z.number().min(0.1).max(30) },
  async ({ go }) => asText({ ok: true, go, rice_g: Math.round(150 * go), water_ml: Math.round(180 * go), cooked_g: Math.round(150 * go * 2.2), note: "Standard white rice in a rice cooker; new-crop rice needs slightly less water." }),
);

tool(
  "seasoning_salt",
  "Convert a target salt amount (g) into the amount of a seasoning that provides it: soy sauce (16% salt), miso (12%), mentsuyu 3x concentrate (about 10% per undiluted volume, by weight approx), table salt (100%), shio-koji (about 8%).",
  { salt_g: z.number().min(0), seasoning: z.enum(["shoyu", "miso", "mentsuyu3", "salt", "shio_koji"]) },
  async ({ salt_g, seasoning }) => {
    const P = { shoyu: 0.16, miso: 0.12, mentsuyu3: 0.10, salt: 1, shio_koji: 0.08 };
    return asText({ ok: true, salt_g, seasoning, amount_g: +(salt_g / P[seasoning]).toFixed(1), note: "Salt percentages are typical values; check the product label for precision." });
  },
);

tool(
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

tool(
  "tobacco_cost",
  "Cigarette spending: packs per period and cost, from cigarettes per day and pack price (20 per pack).",
  { per_day: z.number().min(0), pack_price: z.number().min(0), days: z.number().int().min(1).default(365) },
  async ({ per_day, pack_price, days }) => { const packs = per_day * days / 20; return asText({ ok: true, per_day, days, cigarettes: Math.round(per_day * days), packs: +packs.toFixed(1), cost_jpy: Math.round(packs * pack_price) }); },
);

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
  "unicode_info",
  "Unicode information for a string: per-character code points (U+XXXX), UTF-8 byte length, and total characters.",
  { text: z.string().min(1) },
  async ({ text }) => {
    const chars = [...text].map((ch) => ({ char: ch, codepoint: "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"), utf8_bytes: new TextEncoder().encode(ch).length }));
    return asText({ ok: true, characters: chars.length, utf8_bytes_total: new TextEncoder().encode(text).length, details: chars.slice(0, 50) });
  },
);

tool(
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

tool(
  "json_escape",
  "Escape a string as a JSON string literal (returns the quoted, escaped form), or unescape a JSON string literal back to raw text.",
  { text: z.string(), mode: z.enum(["escape", "unescape"]).default("escape") },
  async ({ text, mode }) => {
    try { return asText({ ok: true, result: mode === "escape" ? JSON.stringify(text) : JSON.parse(text.startsWith("\"") ? text : "\"" + text + "\"") }); }
    catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  },
);

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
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

tool(
  "gcd_lcm",
  "Greatest common divisor and least common multiple of two integers.",
  { a: z.number().int(), b: z.number().int() },
  async ({ a, b }) => {
    const g = (x, y) => y ? g(y, x % y) : Math.abs(x);
    const gcd = g(a, b);
    return asText({ ok: true, a, b, gcd, lcm: Math.abs(a * b) / gcd });
  },
);

tool(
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

tool(
  "triangle_area",
  "Triangle area from three side lengths (Heron's formula), with a validity check.",
  { a: z.number().min(0), b: z.number().min(0), c: z.number().min(0) },
  async ({ a, b, c }) => {
    if (a + b <= c || a + c <= b || b + c <= a) return asText({ ok: false, error: "not a valid triangle" });
    const s = (a + b + c) / 2;
    return asText({ ok: true, area: +Math.sqrt(s * (s - a) * (s - b) * (s - c)).toFixed(6), perimeter: a + b + c });
  },
);

tool(
  "circle_calc",
  "Circle values from radius: area, circumference, and diameter.",
  { radius: z.number().min(0) },
  async ({ radius }) => asText({ ok: true, radius, diameter: radius * 2, circumference: +(2 * Math.PI * radius).toFixed(4), area: +(Math.PI * radius * radius).toFixed(4) }),
);

tool(
  "zodiac_sign",
  "Western zodiac sign for a month/day (returns the sign in English and Japanese).",
  { month: z.number().int().min(1).max(12), day: z.number().int().min(1).max(31) },
  async ({ month, day }) => {
    const T = [[1, 19, "Capricorn", "山羊座"], [2, 18, "Aquarius", "水瓶座"], [3, 20, "Pisces", "魚座"], [4, 19, "Aries", "牡羊座"], [5, 20, "Taurus", "牡牛座"], [6, 21, "Gemini", "双子座"], [7, 22, "Cancer", "蟹座"], [8, 22, "Leo", "獅子座"], [9, 22, "Virgo", "乙女座"], [10, 23, "Libra", "天秤座"], [11, 22, "Scorpio", "蠍座"], [12, 21, "Sagittarius", "射手座"], [12, 31, "Capricorn", "山羊座"]];
    const row = T.find(([m, d]) => month < m || (month === m && day <= d));
    return asText({ ok: true, month, day, sign: row[2], sign_ja: row[3] });
  },
);

tool(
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

tool(
  "eto_lookup",
  "Japanese zodiac (干支) animal for a year, with the sexagenary cycle name (十干十二支) — note the animal changes at Lunar New Year / Risshun, this returns the year-based value.",
  { year: z.number().int().min(1) },
  async ({ year }) => {
    const animals = ["申", "酉", "戌", "亥", "子", "丑", "寅", "卯", "辰", "巳", "午", "未"];
    const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
    return asText({ ok: true, year, animal: animals[year % 12], kanji_cycle: stems[(year - 4) % 10] + animals[year % 12] });
  },
);

tool(
  "cookie_parse",
  "Parse an HTTP Cookie header into name/value pairs.",
  { header: z.string() },
  async ({ header }) => {
    const cookies = {};
    for (const part of header.split(";")) { const i = part.indexOf("="); if (i > 0) cookies[part.slice(0, i).trim()] = part.slice(i + 1).trim(); }
    return asText({ ok: true, cookies, count: Object.keys(cookies).length });
  },
);

tool(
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

tool(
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

tool(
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

tool(
  "baggage_size",
  "Airline baggage size check (Japan domestic rules of thumb): from the three side lengths and weight, returns total linear size and whether it fits typical cabin (total <= 115cm and <= 10kg) and free checked (total <= 203cm and <= 20kg) limits.",
  { length_cm: z.number().min(0), width_cm: z.number().min(0), height_cm: z.number().min(0), weight_kg: z.number().min(0) },
  async ({ length_cm, width_cm, height_cm, weight_kg }) => {
    const total = length_cm + width_cm + height_cm;
    return asText({ ok: true, total_cm: total, cabin_ok: total <= 115 && weight_kg <= 10, checked_free_ok: total <= 203 && weight_kg <= 20, note: "Typical JAL/ANA domestic limits; LCCs are stricter. Always confirm with your airline." });
  },
);

tool(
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

tool(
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



// ---------- Wave 1 chunk 1: JP admin / tax / social insurance ----------
const fl = (x) => Math.floor(x + 1e-9);
function jpIncomeTax(taxable) { // progressive tax on taxable income (JPY), before reconstruction surtax
  const B = [[1950000,0.05,0],[3300000,0.10,97500],[6950000,0.20,427500],[9000000,0.23,636000],[18000000,0.33,1536000],[40000000,0.40,2796000],[Infinity,0.45,4796000]];
  const row = B.find(([max]) => taxable <= max); return fl(taxable * row[1] - row[2]);
}
function salaryDeductionOf(salary) {
  if (salary <= 550000) return 0;
  if (salary <= 1625000) return salary - 550000 >= 0 ? 550000 : salary;
  if (salary <= 1800000) return fl(salary * 0.4) - 100000;
  if (salary <= 3600000) return fl(salary * 0.3) + 80000;
  if (salary <= 6600000) return fl(salary * 0.2) + 440000;
  if (salary <= 8500000) return fl(salary * 0.1) + 1100000;
  return 1950000;
}

tool("life_insurance_deduction",
  "Japan year-end adjustment life insurance premium deduction (生命保険料控除): new-system premiums per category (general / nursing-care medical / personal pension) use the 20k/40k/80k formula capped at 40,000 each and 120,000 total; old-system general/pension premiums use the 25k/50k/100k formula capped at 50,000 each. When both systems exist for a category, the better result is used (combined cap 40,000 for that category).",
  { general_new: z.number().min(0).default(0), nursing_new: z.number().min(0).default(0), pension_new: z.number().min(0).default(0), general_old: z.number().min(0).default(0), pension_old: z.number().min(0).default(0) },
  async (a) => {
    const newF = (p) => p <= 0 ? 0 : p <= 20000 ? p : p <= 40000 ? p / 2 + 10000 : p <= 80000 ? p / 4 + 20000 : 40000;
    const oldF = (p) => p <= 0 ? 0 : p <= 25000 ? p : p <= 50000 ? p / 2 + 12500 : p <= 100000 ? p / 4 + 25000 : 50000;
    const cat = (n, o) => (n > 0 && o > 0) ? Math.min(40000, Math.max(newF(n), oldF(o))) : (n > 0 ? newF(n) : oldF(o));
    const general = cat(a.general_new, a.general_old), nursing = newF(a.nursing_new), pension = cat(a.pension_new, a.pension_old);
    return asText({ ok: true, general_jpy: fl(general), nursing_jpy: fl(nursing), pension_jpy: fl(pension), total_jpy: Math.min(120000, fl(general + nursing + pension)), note: "Income-tax deduction amounts. Resident-tax caps differ (28,000 per category, 70,000 total)." });
  });

tool("earthquake_insurance_deduction",
  "Japan earthquake insurance premium deduction (地震保険料控除) for income tax and resident tax, including the old long-term casualty insurance (旧長期損害保険) transitional rules and combined caps.",
  { earthquake_premium: z.number().min(0).default(0), old_longterm_premium: z.number().min(0).default(0) },
  async ({ earthquake_premium, old_longterm_premium }) => {
    const ltShotoku = old_longterm_premium <= 0 ? 0 : old_longterm_premium <= 10000 ? old_longterm_premium : old_longterm_premium <= 20000 ? old_longterm_premium / 2 + 5000 : 15000;
    const ltJumin = old_longterm_premium <= 0 ? 0 : old_longterm_premium <= 5000 ? old_longterm_premium : old_longterm_premium <= 15000 ? old_longterm_premium / 2 + 2500 : 10000;
    const eqS = Math.min(earthquake_premium, 50000), eqJ = Math.min(earthquake_premium, 25000);
    return asText({ ok: true, income_tax_jpy: Math.min(50000, fl(eqS + ltShotoku)), resident_tax_jpy: Math.min(30000, fl(eqJ + ltJumin)), earthquake_income_tax_jpy: fl(eqS), longterm_income_tax_jpy: fl(ltShotoku), note: "Combined caps: 50,000 (income tax) / 30,000 (resident tax)." });
  });

tool("donation_credit_estimate",
  "Estimate the tax effect of donations in Japan: the income-deduction base (total donations minus 2,000 JPY) and, for the furusato nozei portion, the three-part tax credit (income tax credit + resident basic 10% + resident special credit capped at 20% of the resident-tax income levy).",
  { total_donation: z.number().min(0), furusato_amount: z.number().min(0), marginal_income_tax_percent: z.number().min(0).max(60), resident_tax_income_levy: z.number().min(0) },
  async ({ total_donation, furusato_amount, marginal_income_tax_percent, resident_tax_income_levy }) => {
    const base = Math.max(0, total_donation - 2000), fb = Math.max(0, Math.min(furusato_amount, total_donation) - 2000);
    const incomeCredit = fl(fb * marginal_income_tax_percent / 100 * 1.021);
    const basicCredit = fl(fb * 0.10);
    const specialRaw = fb - incomeCredit - basicCredit;
    const specialCap = fl(resident_tax_income_levy * 0.20);
    const special = Math.max(0, Math.min(specialRaw, specialCap));
    return asText({ ok: true, income_deduction_base_jpy: base, furusato_base_jpy: fb, income_tax_credit_jpy: incomeCredit, resident_basic_credit_jpy: basicCredit, resident_special_credit_jpy: special, special_credit_cap_jpy: specialCap, furusato_total_credit_jpy: incomeCredit + basicCredit + special, effective_self_payment_jpy: Math.min(furusato_amount, total_donation) - (incomeCredit + basicCredit + special), note: "Estimate. The special credit uses the standard formula approximation; exact amounts depend on the final resident tax assessment." });
  });

tool("furusato_limit_estimate",
  "Rough furusato nozei (ふるさと納税) donation limit where the self-payment stays at 2,000 JPY: limit = resident-tax income levy x 20% / (90% - marginal income tax rate x 1.021) + 2,000. Estimate only; family composition and other deductions move the real limit.",
  { resident_tax_income_levy: z.number().min(0), marginal_income_tax_percent: z.number().min(0).max(60) },
  async ({ resident_tax_income_levy, marginal_income_tax_percent }) => {
    const denom = 0.90 - marginal_income_tax_percent / 100 * 1.021;
    const limit = denom <= 0 ? null : fl(resident_tax_income_levy * 0.20 / denom) + 2000;
    return asText({ ok: true, estimated_limit_jpy: limit, note: "Standard approximation used by donation portal sites. Confirm with a detailed simulator or your tax notice before donating large amounts." });
  });

tool("national_health_insurance_estimate",
  "National Health Insurance (国民健康保険) annual premium estimate from income-based, per-capita and per-household parts for the medical / support / long-term-care components, with FY2024-style caps. Rates and flat amounts are inputs because they differ by municipality.",
  { income: z.number().min(0), members: z.number().int().min(1), care_members: z.number().int().min(0).default(0), medical_rate_percent: z.number().default(7.5), medical_per_capita: z.number().default(35000), medical_per_household: z.number().default(25000), support_rate_percent: z.number().default(2.5), support_per_capita: z.number().default(12000), support_per_household: z.number().default(8000), care_rate_percent: z.number().default(2.0), care_per_capita: z.number().default(15000) },
  async (a) => {
    const comp = (rate, pc, ph, n, cap) => Math.min(cap, fl(a.income * rate / 100) + pc * n + ph);
    const medical = comp(a.medical_rate_percent, a.medical_per_capita, a.medical_per_household, a.members, 650000);
    const support = comp(a.support_rate_percent, a.support_per_capita, a.support_per_household, a.members, 240000);
    const care = a.care_members > 0 ? comp(a.care_rate_percent, a.care_per_capita, 0, a.care_members, 170000) : 0;
    return asText({ ok: true, medical_jpy: medical, support_jpy: support, care_jpy: care, total_annual_jpy: medical + support + care, note: "Estimate with the supplied (or default sample) rates. Reductions for low-income households and the actual municipal rates are not applied." });
  });

tool("kaigo_insurance_estimate",
  "Long-term care insurance (介護保険) annual premium estimate for Category-1 insured (age 65+): municipal base amount multiplied by the standard 13-tier income multiplier (tier 1 = 0.285 up to tier 13 = 2.5).",
  { tier: z.number().int().min(1).max(13), base_amount: z.number().min(0).default(60000) },
  async ({ tier, base_amount }) => {
    const M = [0.285, 0.485, 0.685, 0.9, 1.0, 1.2, 1.4, 1.7, 1.9, 2.1, 2.3, 2.4, 2.5];
    return asText({ ok: true, tier, multiplier: M[tier - 1], annual_premium_jpy: fl(base_amount * M[tier - 1]), note: "Standard national tier multipliers; the base amount and exact tier boundaries are set by each municipality." });
  });

tool("kouki_koureisha_estimate",
  "Late-stage elderly medical care (後期高齢者医療) annual premium estimate: flat per-capita levy (with an optional reduction percent) plus income levy (income x rate), capped.",
  { income: z.number().min(0), per_capita: z.number().default(47000), income_rate_percent: z.number().default(9.5), per_capita_reduction_percent: z.number().min(0).max(100).default(0), cap: z.number().default(730000) },
  async ({ income, per_capita, income_rate_percent, per_capita_reduction_percent, cap }) => {
    const flatPart = fl(per_capita * (1 - per_capita_reduction_percent / 100));
    const incomePart = fl(income * income_rate_percent / 100);
    return asText({ ok: true, per_capita_jpy: flatPart, income_levy_jpy: incomePart, total_annual_jpy: Math.min(cap, flatPart + incomePart), cap_jpy: cap, note: "Rates and caps differ by prefectural union and fiscal year; defaults are sample values." });
  });

tool("jidou_fuyou_teate_estimate",
  "Single-parent child-rearing allowance (児童扶養手当) estimate: eligibility band (full / partial / none) from a simplified FY2024 income-limit table by number of dependents, and the monthly amount for the full band (first child 45,500, second +10,750, third and later +6,450 each). Partial-band amounts are a linear approximation.",
  { income: z.number().min(0), dependents: z.number().int().min(0).max(5), children: z.number().int().min(1) },
  async ({ income, dependents, children }) => {
    const FULL = [690000, 1220000, 1600000, 1980000, 2360000, 2740000];
    const PART = [3650000, 4180000, 4560000, 4940000, 5320000, 5700000];
    const fullAmt = 45500 + (children >= 2 ? 10750 : 0) + (children >= 3 ? 6450 * (children - 2) : 0);
    let band = "none", monthly = 0;
    if (income < FULL[dependents]) { band = "full"; monthly = fullAmt; }
    else if (income < PART[dependents]) { band = "partial"; monthly = Math.max(0, fl((fullAmt - (income - FULL[dependents]) * 0.018) / 10) * 10); }
    return asText({ ok: true, band, monthly_jpy: monthly, full_limit_jpy: FULL[dependents], partial_limit_jpy: PART[dependents], note: "Simplified table (recipient income including 80% of child support received). Partial amounts use an approximation coefficient; the official formula is income-band based." });
  });

tool("medical_expense_summary",
  "Aggregate a list of medical expenses (paid amount and insurance reimbursement per item) into totals and the medical-expense deduction base (net paid minus the 100,000 JPY / 5%-of-income threshold). Aggregation companion to iryouhi_koujo, which starts from totals.",
  { items: z.array(z.object({ paid: z.number().min(0), reimbursement: z.number().min(0).default(0), label: z.string().optional() })).min(1), income: z.number().min(0) },
  async ({ items, income }) => {
    const paid = items.reduce((s, i) => s + i.paid, 0), reimb = items.reduce((s, i) => s + i.reimbursement, 0);
    const net = paid - reimb, threshold = Math.min(100000, fl(income * 0.05));
    return asText({ ok: true, item_count: items.length, total_paid_jpy: paid, total_reimbursement_jpy: reimb, net_paid_jpy: net, threshold_jpy: threshold, deduction_base_jpy: Math.max(0, net - threshold), note: "Transport costs to medical facilities and other eligible items follow the standard medical-expense deduction rules." });
  });

tool("aoiro_deduction_check",
  "Blue-return special deduction (青色申告特別控除) checker: 650,000 with e-Tax (or electronic books), 550,000 with double-entry bookkeeping + balance sheet + on-time filing, 100,000 with on-time filing only, otherwise 0. Returns the checklist result for each requirement.",
  { e_tax_or_electronic_books: z.boolean(), double_entry: z.boolean(), balance_sheet_attached: z.boolean(), filed_on_time: z.boolean() },
  async (a) => {
    let amount = 0, level = "none";
    if (a.double_entry && a.balance_sheet_attached && a.filed_on_time && a.e_tax_or_electronic_books) { amount = 650000; level = "full_65"; }
    else if (a.double_entry && a.balance_sheet_attached && a.filed_on_time) { amount = 550000; level = "standard_55"; }
    else if (a.filed_on_time) { amount = 100000; level = "basic_10"; }
    return asText({ ok: true, deduction_jpy: amount, level, checklist: a, note: "Prior approval application (青色申告承認申請) is also required; this tool checks only the return-side requirements." });
  });

tool("corporate_number_check",
  "Validate a Japanese corporate number (法人番号, 13 digits): format plus the official NTA check digit (from the 12-digit base number, digits counted from the right with weights 1,2,1,2..., check = 9 - (sum mod 9)). Format/check only; it does not confirm the entity exists. Worked example from the NTA document: base 700110005901 gives check digit 8.",
  { number: z.string() },
  async ({ number }) => {
    const n = number.replace(/[\s-]/g, "");
    if (!/^\d{13}$/.test(n)) return asText({ ok: true, valid: false, format_ok: false, check_digit_ok: false, error: "must be 13 digits" });
    const base = n.slice(1); let sum = 0;
    for (let i = 0; i < 12; i++) { const d = +base[11 - i]; sum += d * (i % 2 === 0 ? 1 : 2); }
    const expected = 9 - (sum % 9);
    return asText({ ok: true, valid: expected === +n[0], format_ok: true, check_digit_ok: expected === +n[0], expected_check_digit: expected, note: "Format and check-digit validation only; existence must be confirmed on the NTA corporate number publication site." });
  });

tool("invoice_number_check",
  "Validate a Japanese qualified invoice registration number (インボイス登録番号): the letter T followed by 13 digits whose check digit follows the corporate-number rule. Format/check only; it does not confirm the registration is active.",
  { number: z.string() },
  async ({ number }) => {
    const n = number.replace(/[\s-]/g, "").toUpperCase();
    if (!/^T\d{13}$/.test(n)) return asText({ ok: true, valid: false, format_ok: false, check_digit_ok: false, error: "must be T + 13 digits" });
    const digits = n.slice(1), base = digits.slice(1); let sum = 0;
    for (let i = 0; i < 12; i++) { const d = +base[11 - i]; sum += d * (i % 2 === 0 ? 1 : 2); }
    const expected = 9 - (sum % 9);
    return asText({ ok: true, valid: expected === +digits[0], format_ok: true, check_digit_ok: expected === +digits[0], expected_check_digit: expected, note: "Format and check-digit validation only; registration status must be confirmed on the NTA publication site." });
  });

tool("my_number_check",
  "Validate the FORMAT of a Japanese Individual Number (マイナンバー, 12 digits) including its check digit (weights from the right: n+1 for n<=6, n-5 for n>=7; check = 0 when sum mod 11 <= 1, else 11 - remainder). Format only: this does not verify that the number exists or belongs to anyone, and numbers must never be collected or stored beyond the immediate validation need.",
  { number: z.string() },
  async ({ number }) => {
    const n = number.replace(/[\s-]/g, "");
    if (!/^\d{12}$/.test(n)) return asText({ ok: true, valid: false, format_ok: false, check_digit_ok: false, error: "must be 12 digits" });
    let sum = 0;
    for (let i = 0; i < 11; i++) { const pos = i + 1; const d = +n[10 - i]; sum += d * (pos <= 6 ? pos + 1 : pos - 5); }
    const rem = sum % 11, expected = rem <= 1 ? 0 : 11 - rem;
    return asText({ ok: true, valid: expected === +n[11], format_ok: true, check_digit_ok: expected === +n[11], expected_check_digit: expected, note: "Format/check-digit validation only. Handling real Individual Numbers is restricted by law; do not store them." });
  });

tool("social_insurance_estimate",
  "Monthly employee social insurance premiums estimate (health insurance, employees' pension, employment insurance, plus long-term care premium for ages 40-64): employee shares are half of health/pension/care and the worker rate for employment insurance. Rates are inputs with Tokyo association-health defaults.",
  { monthly_salary: z.number().min(0), age: z.number().int().min(0).max(120), health_rate_percent: z.number().default(9.91), pension_rate_percent: z.number().default(18.3), employment_rate_percent: z.number().default(0.6), care_rate_percent: z.number().default(1.59) },
  async (a) => {
    const health = fl(a.monthly_salary * a.health_rate_percent / 100 / 2);
    const pension = fl(a.monthly_salary * a.pension_rate_percent / 100 / 2);
    const employment = fl(a.monthly_salary * a.employment_rate_percent / 100);
    const care = (a.age >= 40 && a.age < 65) ? fl(a.monthly_salary * a.care_rate_percent / 100 / 2) : 0;
    return asText({ ok: true, health_jpy: health, pension_jpy: pension, employment_jpy: employment, care_jpy: care, total_employee_jpy: health + pension + employment + care, note: "Calculated on the given salary as if it were the standard monthly remuneration (標準報酬月額); grade tables and caps are not applied." });
  });

tool("koyou_benefit_estimate",
  "Unemployment benefit (雇用保険 基本手当) daily amount estimate: daily wage = monthly wage / 30; benefit rate slides from 80% (low wages) to 50% (daily wage 4,930-9,990) with the standard linear segment, and the daily amount is capped by an age-band maximum (sample FY2024 caps).",
  { monthly_wage: z.number().min(0), age: z.number().int().min(15).max(80) },
  async ({ monthly_wage, age }) => {
    const w = fl(monthly_wage / 30);
    let rate;
    if (w <= 2470) rate = 0.8; else if (w < 4930) rate = 0.8 - (w - 2470) * (0.30 / 2460); else rate = 0.5;
    const cap = age < 30 ? 6855 : age < 45 ? 7620 : age < 60 ? 8380 : age < 65 ? 7190 : 7190;
    const daily = Math.min(fl(w * rate), cap);
    return asText({ ok: true, daily_wage_jpy: w, benefit_rate_percent: +(rate * 100).toFixed(1), daily_benefit_jpy: daily, monthly_equivalent_28days_jpy: daily * 28, cap_jpy: cap, note: "Estimate using the standard rate formula and sample caps; the official calculation uses total wages over the last 6 months / 180 and the caps of the applicable fiscal year." });
  });

tool("work_hours_calc",
  "Work time calculation from start / end / break minutes: gross hours, net work hours, overtime beyond 8 hours, and late-night hours (22:00-05:00) worked. Handles overnight shifts (end <= start means next day).",
  { start: z.string().regex(/^\d{2}:\d{2}$/), end: z.string().regex(/^\d{2}:\d{2}$/), break_minutes: z.number().int().min(0).default(0) },
  async ({ start, end, break_minutes }) => {
    const mins = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
    let span = mins(end) - mins(start); if (span <= 0) span += 1440;
    const net = span - break_minutes;
    let night = 0;
    for (let t = 0; t < span; t++) { const clock = (mins(start) + t) % 1440; if (clock >= 1320 || clock < 300) night++; }
    const nightNet = Math.max(0, night - 0); // break timing unknown; night is gross-window minutes
    return asText({ ok: true, span_minutes: span, net_work_minutes: net, net_work_hours: +(net / 60).toFixed(2), overtime_minutes: Math.max(0, net - 480), late_night_window_minutes: nightNet, note: "Late-night minutes are counted over the whole shift window because break timing is not specified; subtract break minutes taken inside 22:00-05:00 if any." });
  });

tool("nenmatsu_chosei_estimate",
  "Year-end adjustment (年末調整) refund / shortfall estimate: derives employment income with the salary deduction table, subtracts social insurance, the basic deduction (480,000) and other deductions given, applies the progressive tax plus 2.1% reconstruction surtax, and compares with tax already withheld.",
  { annual_salary: z.number().min(0), social_insurance_paid: z.number().min(0), other_deductions: z.number().min(0).default(0), tax_withheld: z.number().min(0) },
  async (a) => {
    const ded = salaryDeductionOf(a.annual_salary), income = a.annual_salary - ded;
    let taxable = income - a.social_insurance_paid - 480000 - a.other_deductions;
    taxable = Math.max(0, fl(taxable / 1000) * 1000);
    const tax = fl(jpIncomeTax(taxable) * 1.021);
    return asText({ ok: true, salary_deduction_jpy: ded, employment_income_jpy: income, taxable_income_jpy: taxable, annual_tax_jpy: tax, tax_withheld_jpy: a.tax_withheld, refund_jpy: Math.max(0, a.tax_withheld - tax), shortfall_jpy: Math.max(0, tax - a.tax_withheld), note: "Estimate: spouse/dependent deductions must be included in other_deductions; the basic deduction phase-out above 24M JPY income is not applied." });
  });

tool("juminzei_estimate",
  "Resident tax (住民税) estimate: 10% income levy on the resident-tax taxable income given, plus the flat per-capita levy (5,000 JPY including the forest environment tax). Adjustment deduction (調整控除) is not applied, so this is an upper-side estimate.",
  { taxable_income_resident: z.number().min(0) },
  async ({ taxable_income_resident }) => {
    const incomeLevy = fl(taxable_income_resident * 0.10);
    return asText({ ok: true, income_levy_jpy: incomeLevy, per_capita_levy_jpy: 5000, total_jpy: incomeLevy + 5000, monthly_equivalent_jpy: fl((incomeLevy + 5000) / 12), note: "Resident-tax deductions differ slightly from income tax (e.g. basic deduction 430,000). Special collection splits the total into 12 monthly payments from June." });
  });

tool("retirement_income_tax",
  "Retirement income (退職金) tax estimate: service-years deduction (400,000/yr up to 20 years, then 700,000/yr, minimum 800,000), half-taxation for service over 5 years, progressive income tax plus reconstruction surtax, and the 10% resident tax on the taxable amount.",
  { years_of_service: z.number().int().min(1), amount: z.number().min(0) },
  async ({ years_of_service, amount }) => {
    const ded = years_of_service <= 20 ? Math.max(800000, 400000 * years_of_service) : 8000000 + 700000 * (years_of_service - 20);
    const excess = Math.max(0, amount - ded);
    const taxable = years_of_service > 5 ? fl(excess / 2 / 1000) * 1000 : fl(excess / 1000) * 1000;
    const incomeTax = fl(jpIncomeTax(taxable) * 1.021);
    const resident = fl(taxable * 0.10);
    return asText({ ok: true, deduction_jpy: ded, taxable_income_jpy: taxable, income_tax_jpy: incomeTax, resident_tax_jpy: resident, total_tax_jpy: incomeTax + resident, net_jpy: amount - incomeTax - resident, note: "Simplified: the special rule for officers with 5 years or less of service and the disability addition are not applied." });
  });

tool("gift_tax_calc",
  "Gift tax (贈与税) estimate after the 1,100,000 JPY basic deduction, using the general rate table or the special table (gifts from lineal ascendants to recipients aged 18+).",
  { amount: z.number().min(0), table: z.enum(["general", "special"]).default("general") },
  async ({ amount, table }) => {
    const taxable = Math.max(0, amount - 1100000);
    const G = [[2000000, 0.10, 0], [3000000, 0.15, 100000], [4000000, 0.20, 250000], [6000000, 0.30, 650000], [10000000, 0.40, 1250000], [15000000, 0.45, 1750000], [30000000, 0.50, 2500000], [Infinity, 0.55, 4000000]];
    const S = [[2000000, 0.10, 0], [4000000, 0.15, 100000], [6000000, 0.20, 300000], [10000000, 0.30, 900000], [15000000, 0.40, 1900000], [20000000, 0.45, 2650000], [30000000, 0.50, 4150000], [Infinity, 0.55, 6400000]];
    const row = (table === "special" ? S : G).find(([max]) => taxable <= max);
    const tax = taxable === 0 ? 0 : fl(taxable * row[1] - row[2]);
    return asText({ ok: true, taxable_jpy: taxable, tax_jpy: tax, net_jpy: amount - tax, note: "Calendar-year aggregation (暦年課税) only; the inheritance-settlement system (相続時精算課税) is not modeled." });
  });

tool("inheritance_tax_quick",
  "Inheritance tax (相続税) quick total: basic deduction (30M + 6M per statutory heir), statutory shares (spouse 1/2, children split the rest equally; children only = equal split), per-share progressive tax, summed to the total tax (before spouse relief and other credits).",
  { estate_value: z.number().min(0), spouse: z.boolean(), children: z.number().int().min(0) },
  async ({ estate_value, spouse, children }) => {
    const heirs = (spouse ? 1 : 0) + children;
    if (heirs === 0) return asText({ ok: false, error: "at least one statutory heir is required" });
    const deduction = 30000000 + 6000000 * heirs;
    const taxableTotal = Math.max(0, estate_value - deduction);
    const shares = [];
    if (spouse) shares.push({ who: "spouse", share_amount_jpy: fl(taxableTotal * 0.5) });
    const childShare = children > 0 ? fl(taxableTotal * (spouse ? 0.5 : 1) / children) : 0;
    for (let i = 0; i < children; i++) shares.push({ who: "child_" + (i + 1), share_amount_jpy: childShare });
    const taxOf = (v) => { const B = [[10000000, 0.10, 0], [30000000, 0.15, 500000], [50000000, 0.20, 2000000], [100000000, 0.30, 7000000], [200000000, 0.40, 17000000], [300000000, 0.45, 27000000], [600000000, 0.50, 42000000], [Infinity, 0.55, 72000000]]; const r = B.find(([m]) => v <= m); return fl(v * r[1] - r[2]); };
    const per = shares.map((s) => ({ ...s, tax_jpy: taxOf(s.share_amount_jpy) }));
    return asText({ ok: true, basic_deduction_jpy: deduction, taxable_total_jpy: taxableTotal, per_statutory_share: per, total_tax_jpy: per.reduce((s, p) => s + p.tax_jpy, 0), note: "Total tax before allocation by actual inheritance shares and before the spouse tax relief (which can zero the spouse portion up to 160M JPY or the statutory share)." });
  });

tool("real_estate_acquisition_tax_estimate",
  "Real estate acquisition tax (不動産取得税) estimate: building at 3% (residential) or 4%, land at 3% on half the assessed value when residential (land reduction), full assessed value otherwise.",
  { assessed_building: z.number().min(0), assessed_land: z.number().min(0), residential: z.boolean().default(true) },
  async ({ assessed_building, assessed_land, residential }) => {
    const buildingTax = fl(assessed_building * (residential ? 0.03 : 0.04));
    const landTax = fl((residential ? assessed_land * 0.5 : assessed_land) * 0.03);
    return asText({ ok: true, building_tax_jpy: buildingTax, land_tax_jpy: landTax, total_jpy: buildingTax + landTax, note: "New-build residential deductions (1,200万円 deduction etc.) and exemption thresholds are not applied." });
  });

tool("kei_vehicle_tax",
  "Light vehicle tax (軽自動車税種別割) annual amounts by category: private passenger kei car 10,800, business passenger 6,900, private cargo 5,000, business cargo 3,800, mopeds and small bikes by displacement (50cc 2,000 / 90cc 2,000 / 125cc 2,400 / mini-car 3,700). Heavy-rate surcharges for older kei cars are noted, not applied.",
  { category: z.enum(["kei_passenger_private", "kei_passenger_business", "kei_cargo_private", "kei_cargo_business", "moped_50", "bike_90", "bike_125", "minicar"]) },
  async ({ category }) => {
    const M = { kei_passenger_private: 10800, kei_passenger_business: 6900, kei_cargo_private: 5000, kei_cargo_business: 3800, moped_50: 2000, bike_90: 2000, bike_125: 2400, minicar: 3700 };
    return asText({ ok: true, category, annual_tax_jpy: M[category], note: "Kei passenger cars first registered over 13 years ago are taxed at the heavy rate (12,900 JPY private passenger)." });
  });

tool("depreciation_schedule",
  "Depreciation schedule (減価償却) for an asset: straight-line (定額法) or 200% declining-balance (定率法), returning the per-year depreciation and book value until the book value reaches the 1 JPY memorandum value.",
  { cost: z.number().min(1), useful_life_years: z.number().int().min(2).max(50), method: z.enum(["straight", "declining"]) },
  async ({ cost, useful_life_years, method }) => {
    const schedule = []; let book = cost;
    for (let y = 1; y <= useful_life_years + 5 && book > 1; y++) {
      let dep;
      if (method === "straight") dep = fl(cost / useful_life_years);
      else dep = fl(book * 2 / useful_life_years);
      if (y === useful_life_years || dep >= book - 1) dep = book - 1;
      if (dep <= 0) break;
      book -= dep; schedule.push({ year: y, depreciation_jpy: dep, book_value_jpy: book });
      if (book <= 1) break;
    }
    return asText({ ok: true, method, schedule, total_depreciation_jpy: cost - book, note: "Simplified schedule: the declining-balance guarantee-rate switch (償却保証額による改定) is approximated by capping the final year at book value minus 1 JPY." });
  });

tool("corporation_tax_estimate",
  "Corporation tax (法人税) estimate for a small corporation (capital <= 100M JPY): 15% on the first 8M JPY of income and 23.2% above, plus the local corporation tax (地方法人税) at 10.3% of the national tax. Enterprise and inhabitant taxes are not included.",
  { income: z.number().min(0), capital: z.number().min(0).default(10000000) },
  async ({ income, capital }) => {
    const small = capital <= 100000000;
    const national = small ? fl(Math.min(income, 8000000) * 0.15 + Math.max(0, income - 8000000) * 0.232) : fl(income * 0.232);
    const local = fl(national * 0.103);
    return asText({ ok: true, national_tax_jpy: national, local_corporation_tax_jpy: local, total_jpy: national + local, note: "National + local corporation tax only. Add enterprise tax (事業税) and corporate inhabitant tax (法人住民税) for the full burden." });
  });

tool("simplified_consumption_tax",
  "Simplified consumption tax (簡易課税) calculation: output tax on tax-excluded sales minus the deemed purchase credit by business category (wholesale 90%, retail 80%, manufacturing 70%, food service 60%, finance/real estate 50%, services 40%... categories 1-6).",
  { taxable_sales_excl_tax: z.number().min(0), category: z.number().int().min(1).max(6), tax_rate_percent: z.number().default(10) },
  async ({ taxable_sales_excl_tax, category, tax_rate_percent }) => {
    const RATES = [0.90, 0.80, 0.70, 0.60, 0.50, 0.40];
    const output = fl(taxable_sales_excl_tax * tax_rate_percent / 100);
    const credit = fl(output * RATES[category - 1]);
    return asText({ ok: true, category, deemed_purchase_rate: RATES[category - 1], output_tax_jpy: output, deemed_credit_jpy: credit, tax_payable_jpy: output - credit, note: "Single-category simplified calculation; mixed businesses must apportion sales by category, and the reduced 8% rate must be calculated separately." });
  });

tool("shussan_teatekin",
  "Childbirth allowance under health insurance (出産手当金): daily amount = standard monthly remuneration / 30 x 2/3 (rounded), paid for 98 days for a standard single birth (42 days before to 56 days after the due date) when the given days are paid days.",
  { standard_monthly_remuneration: z.number().min(0), paid_days: z.number().int().min(0).max(200) },
  async ({ standard_monthly_remuneration, paid_days }) => {
    const daily = Math.round(standard_monthly_remuneration / 30 * 2 / 3);
    return asText({ ok: true, daily_amount_jpy: daily, paid_days, total_jpy: daily * paid_days, note: "Paid only for days not worked and not paid by the employer above the allowance level; multiple births extend the prenatal period to 98 days." });
  });

tool("shoubyou_teatekin",
  "Sickness and injury allowance (傷病手当金): daily amount = standard monthly remuneration / 30 x 2/3 (rounded), payable from the 4th day of absence (3 waiting days), up to 1 year 6 months in total.",
  { standard_monthly_remuneration: z.number().min(0), absent_days: z.number().int().min(0) },
  async ({ standard_monthly_remuneration, absent_days }) => {
    const daily = Math.round(standard_monthly_remuneration / 30 * 2 / 3);
    const payable = Math.max(0, absent_days - 3);
    return asText({ ok: true, daily_amount_jpy: daily, waiting_days: Math.min(3, absent_days), payable_days: payable, total_jpy: daily * payable, note: "Requires medical certification and that the absence is for treatment of a non-work-related illness or injury." });
  });

tool("gensenshu_monthly_approx",
  "Monthly income tax withholding (源泉徴収) APPROXIMATION using the annualized method: annualize the salary, apply the salary deduction table, subtract annualized social insurance, the basic deduction and dependent deductions (380,000 each), compute the annual tax with the reconstruction surtax, and divide by 12. This is an approximation method, not the official monthly tax table (月額表).",
  { monthly_salary: z.number().min(0), monthly_social_insurance: z.number().min(0), dependents: z.number().int().min(0).default(0) },
  async (a) => {
    const annual = a.monthly_salary * 12;
    const income = annual - salaryDeductionOf(annual);
    const taxable = Math.max(0, income - a.monthly_social_insurance * 12 - 480000 - 380000 * a.dependents);
    const annualTax = fl(jpIncomeTax(taxable) * 1.021);
    return asText({ ok: true, method: "annualized approximation (not the official monthly table)", annual_tax_estimate_jpy: annualTax, monthly_withholding_estimate_jpy: fl(annualTax / 12), note: "Actual withholding follows the official monthly table (甲欄/乙欄) and differs; bonuses are withheld separately." });
  });

tool("income_wall_check",
  "Japan 'income wall' (年収の壁) checker for part-time / dependent workers: given annual employment income, reports which of the 1.03M / 1.06M / 1.30M / 1.50M JPY walls are crossed and how much room remains to the next wall, with what each wall means.",
  { annual_income: z.number().min(0) },
  async ({ annual_income }) => {
    const WALLS = [
      { amount: 1030000, name: "103万円の壁", effect: "Income tax starts; the earner can no longer be a tax dependent (general)." },
      { amount: 1060000, name: "106万円の壁", effect: "At larger employers (51+ employees) with 20h+/week and other conditions, the earner must join social insurance." },
      { amount: 1300000, name: "130万円の壁", effect: "Leaves dependent status under a spouse's social insurance in principle (must join national health insurance / pension or own workplace coverage)." },
      { amount: 1500000, name: "150万円の壁", effect: "The spouse special deduction at its maximum starts to phase out." },
      { amount: 2010000, name: "201万円の壁", effect: "The spouse special deduction reaches zero." },
    ];
    const crossed = WALLS.filter((w) => annual_income > w.amount).map((w) => w.name);
    const next = WALLS.find((w) => annual_income <= w.amount) || null;
    return asText({ ok: true, annual_income, crossed_walls: crossed, next_wall: next ? { name: next.name, amount: next.amount, room_jpy: next.amount - annual_income, effect: next.effect } : null, note: "The 106万 wall has additional conditions (company size, weekly hours, monthly wage 88,000+, not a student). Amounts are employment income (給与収入) bases." });
  });

tool("salary_deduction_calc",
  "Employment income deduction (給与所得控除) and employment income (給与所得) for an annual salary, using the current deduction table (550,000 minimum, capped at 1,950,000).",
  { annual_salary: z.number().min(0) },
  async ({ annual_salary }) => {
    const ded = annual_salary <= 550000 ? annual_salary : salaryDeductionOf(annual_salary);
    return asText({ ok: true, annual_salary, deduction_jpy: ded, employment_income_jpy: annual_salary - ded, note: "Salary income only; the income-amount adjustment deduction (所得金額調整控除) for salaries above 8.5M JPY with dependents/disability is not applied." });
  });

tool("spouse_deduction_calc",
  "Spouse deduction / special spouse deduction (配偶者控除・配偶者特別控除) amount from the spouse's income (所得, not revenue) and the taxpayer's income, for the taxpayer income band up to 9M JPY (full amounts). Above that band the amounts step down to 2/3 and 1/3 and reach zero over 10M JPY.",
  { spouse_income: z.number().min(0), taxpayer_income: z.number().min(0) },
  async ({ spouse_income, taxpayer_income }) => {
    if (taxpayer_income > 10000000) return asText({ ok: true, deduction_jpy: 0, kind: "none", note: "Taxpayer income above 10,000,000 JPY: no spouse or special spouse deduction." });
    const scale = taxpayer_income <= 9000000 ? 1 : taxpayer_income <= 9500000 ? 2 / 3 : 1 / 3;
    let base = 0, kind = "none";
    if (spouse_income <= 480000) { base = 380000; kind = "spouse"; }
    else { const T = [[950000, 380000], [1000000, 360000], [1050000, 310000], [1100000, 260000], [1150000, 210000], [1200000, 160000], [1250000, 110000], [1300000, 60000], [1330000, 30000]]; const row = T.find(([m]) => spouse_income <= m); if (row) { base = row[1]; kind = "spouse_special"; } }
    return asText({ ok: true, deduction_jpy: fl(base * scale), kind, note: "Spouse income here is 所得 (after the salary deduction for employment income). Elderly spouse (70+) raises the spouse deduction to 480,000 in the full band." });
  });

tool("loan_amortization_yearly",
  "Yearly amortization summary for an equal-payment loan: monthly payment plus the balance at each year end (loan_calc returns only the payment and totals; this returns the year-by-year balances).",
  { principal: z.number().positive(), annual_rate_percent: z.number().min(0), years: z.number().int().min(1).max(50) },
  async ({ principal, annual_rate_percent, years }) => {
    const n = years * 12, r = annual_rate_percent / 100 / 12;
    const pmt = r === 0 ? principal / n : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    let bal = principal; const yearly = [];
    for (let y = 1; y <= years; y++) { let interestYear = 0; for (let m = 0; m < 12; m++) { const it = bal * r; interestYear += it; bal -= (pmt - it); } yearly.push({ year: y, balance_end_jpy: Math.max(0, Math.round(bal)), interest_year_jpy: Math.round(interestYear) }); }
    return asText({ ok: true, monthly_payment_jpy: Math.round(pmt), yearly, note: "Final month rounding differences are not adjusted; balances are rounded to the yen." });
  });

tool("nenkin_premium_calc",
  "National pension (国民年金) premiums owed: FY2024 monthly premium 16,980 JPY times months, reduced by the exemption level (full exemption 0, three-quarter exemption pay 1/4, half pay 1/2, quarter exemption pay 3/4).",
  { months: z.number().int().min(1).max(480), exemption: z.enum(["none", "full", "three_quarter", "half", "quarter"]).default("none") },
  async ({ months, exemption }) => {
    const PAY = { none: 1, full: 0, three_quarter: 0.25, half: 0.5, quarter: 0.75 };
    const monthly = Math.round(16980 * PAY[exemption]);
    return asText({ ok: true, monthly_premium_jpy: monthly, months, total_jpy: monthly * months, note: "FY2024 premium (16,980 JPY/month). Unpaid exempt months still count partially toward the pension amount; unpaid non-exempt months do not." });
  });

tool("voluntary_health_continuation",
  "Voluntary continuation health insurance (任意継続) monthly premium estimate: standard monthly remuneration x the association health rate (the insured pays the full amount, capped at the average standard remuneration level), compared against a given national health insurance monthly estimate.",
  { standard_monthly_remuneration: z.number().min(0), health_rate_percent: z.number().default(9.91), kokumin_monthly_estimate: z.number().min(0).optional() },
  async ({ standard_monthly_remuneration, health_rate_percent, kokumin_monthly_estimate }) => {
    const capped = Math.min(standard_monthly_remuneration, 300000);
    const monthly = fl(capped * health_rate_percent / 100);
    const out = { ok: true, continuation_monthly_jpy: monthly, basis_remuneration_jpy: capped, note: "Continuation lasts up to 2 years and the premium is the full employer+employee amount on the capped remuneration (sample cap 300,000 JPY)." };
    if (kokumin_monthly_estimate != null) { out.kokumin_monthly_jpy = kokumin_monthly_estimate; out.cheaper = monthly <= kokumin_monthly_estimate ? "continuation" : "kokumin"; out.difference_jpy = Math.abs(monthly - kokumin_monthly_estimate); }
    return asText(out);
  });

// ---------- Wave 1 chunk 2: developer utilities + data / math ----------
const w2r = (n, d = 6) => { const f = 10 ** d; return Math.round(n * f) / f; };
const w2r4 = (n) => Math.round(n * 10000) / 10000;

tool("json_pointer_get",
  "Get a value from JSON text by an RFC 6901 JSON Pointer (e.g. '/a/0/b'; '~1' means '/', '~0' means '~'; empty pointer returns the whole document).",
  { json_text: z.string().min(1), pointer: z.string() },
  async ({ json_text, pointer }) => {
    let doc; try { doc = JSON.parse(json_text); } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
    if (pointer === "") return asText({ ok: true, found: true, value: doc });
    if (!pointer.startsWith("/")) return asText({ ok: false, error: "pointer must be empty or start with '/'" });
    let cur = doc;
    for (const raw of pointer.slice(1).split("/")) {
      const key = raw.replace(/~1/g, "/").replace(/~0/g, "~");
      if (Array.isArray(cur)) { const i = Number(key); if (!Number.isInteger(i) || i < 0 || i >= cur.length) return asText({ ok: true, found: false, pointer }); cur = cur[i]; }
      else if (cur && typeof cur === "object" && Object.prototype.hasOwnProperty.call(cur, key)) cur = cur[key];
      else return asText({ ok: true, found: false, pointer });
    }
    return asText({ ok: true, found: true, value: cur });
  });

tool("json_sort_keys",
  "Parse JSON text and re-emit it with object keys sorted alphabetically at every depth (array order is preserved). Useful for canonical comparisons and diffs.",
  { json_text: z.string().min(1) },
  async ({ json_text }) => {
    let doc; try { doc = JSON.parse(json_text); } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
    const sort = (v) => Array.isArray(v) ? v.map(sort) : (v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v);
    return asText({ ok: true, output: JSON.stringify(sort(doc)) });
  });

tool("csv_rename_column",
  "Rename CSV header columns using a mapping object (old name -> new name). Rows are unchanged; headers not in the mapping keep their names.",
  { csv_text: z.string().min(1), renames: z.record(z.string(), z.string()) },
  async ({ csv_text, renames }) => {
    const rows = parseCsv(csv_text);
    if (!rows.length) return asText({ ok: false, error: "no rows parsed" });
    const header = rows[0].map((h) => renames[h] ?? h);
    return asText({ ok: true, columns: header, csv: toCsv([header, ...rows.slice(1)]) });
  });

tool("line_shuffle_seeded",
  "Shuffle the lines of a text deterministically with a seed (same seed always gives the same order). Useful for reproducible sampling, quiz order, and test fixtures.",
  { text: z.string().min(1), seed: z.number().int().default(42) },
  async ({ text, seed }) => {
    const arr = text.split("\n");
    let s = seed;
    for (let i = arr.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return asText({ ok: true, seed, result: arr.join("\n"), lines: arr });
  });

tool("word_frequency",
  "Count word frequencies in a text (Latin words/numbers and Japanese kana/kanji runs, case-insensitive for Latin). Returns the top entries sorted by count, then alphabetically.",
  { text: z.string().min(1), limit: z.number().int().min(1).max(100).default(10) },
  async ({ text, limit }) => {
    const tokens = text.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?|[ぁ-んァ-ヶ一-龯]+/g) || [];
    const counts = new Map();
    for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);
    const frequencies = [...counts.entries()].map(([word, count]) => ({ word, count })).sort((x, y) => y.count - x.count || (x.word < y.word ? -1 : 1)).slice(0, limit);
    return asText({ ok: true, total_words: tokens.length, unique_words: counts.size, frequencies });
  });

tool("ngram_generate",
  "Generate n-grams from a text: word n-grams (whitespace tokenized) or character n-grams (whitespace removed first).",
  { text: z.string().min(1), n: z.number().int().min(1).max(10).default(2), mode: z.enum(["word", "char"]).default("word") },
  async ({ text, n, mode }) => {
    const units = mode === "word" ? text.split(/\s+/).filter(Boolean) : [...text.replace(/\s+/g, "")];
    const grams = [];
    for (let i = 0; i + n <= units.length; i++) grams.push(mode === "word" ? units.slice(i, i + n).join(" ") : units.slice(i, i + n).join(""));
    return asText({ ok: true, mode, n, count: grams.length, ngrams: grams });
  });

const B32A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
tool("base32_codec",
  "Encode text (UTF-8) to Base32 (RFC 4648, with padding) or decode Base32 back to text.",
  { text: z.string(), action: z.enum(["encode", "decode"]) },
  async ({ text, action }) => {
    try {
      if (action === "encode") {
        const bytes = new TextEncoder().encode(text);
        let out = "", buf = 0, bits = 0;
        for (const b of bytes) { buf = (buf << 8) | b; bits += 8; while (bits >= 5) { out += B32A[(buf >> (bits - 5)) & 31]; bits -= 5; } }
        if (bits > 0) out += B32A[(buf << (5 - bits)) & 31];
        while (out.length % 8) out += "=";
        return asText({ ok: true, output: out });
      }
      const clean = text.toUpperCase().replace(/=+$/, "").replace(/\s/g, "");
      const bytes = []; let buf = 0, bits = 0;
      for (const ch of clean) { const v = B32A.indexOf(ch); if (v < 0) throw new Error("invalid base32 character: " + ch); buf = (buf << 5) | v; bits += 5; if (bits >= 8) { bytes.push((buf >> (bits - 8)) & 255); bits -= 8; } }
      return asText({ ok: true, output: new TextDecoder().decode(new Uint8Array(bytes)) });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  });

const B58A = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
tool("base58_codec",
  "Encode text (UTF-8 bytes) to Base58 (Bitcoin alphabet) or decode Base58 back to text.",
  { text: z.string(), action: z.enum(["encode", "decode"]) },
  async ({ text, action }) => {
    try {
      if (action === "encode") {
        const bytes = [...new TextEncoder().encode(text)];
        if (!bytes.length) return asText({ ok: true, output: "" });
        const digits = [0];
        for (const b of bytes) { let carry = b; for (let i = 0; i < digits.length; i++) { carry += digits[i] << 8; digits[i] = carry % 58; carry = Math.floor(carry / 58); } while (carry) { digits.push(carry % 58); carry = Math.floor(carry / 58); } }
        let out = ""; for (const b of bytes) { if (b === 0) out += "1"; else break; }
        return asText({ ok: true, output: out + digits.reverse().map((d) => B58A[d]).join("") });
      }
      if (!text.length) return asText({ ok: true, output: "" });
      const bytes = [0];
      for (const ch of text) { const v = B58A.indexOf(ch); if (v < 0) throw new Error("invalid base58 character: " + ch); let carry = v; for (let i = 0; i < bytes.length; i++) { carry += bytes[i] * 58; bytes[i] = carry & 255; carry >>= 8; } while (carry) { bytes.push(carry & 255); carry >>= 8; } }
      let zeros = 0; for (const ch of text) { if (ch === "1") zeros++; else break; }
      const body = bytes.reverse().filter((b, i, a) => !(i === 0 && b === 0 && a.length > 1));
      return asText({ ok: true, output: new TextDecoder().decode(new Uint8Array([...Array(zeros).fill(0), ...body])) });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  });

tool("url_normalize",
  "Normalize a URL for comparison/deduplication: lowercase scheme and host, drop the default port, resolve dot segments, sort query parameters, and drop the fragment (unless keep_fragment is true).",
  { url: z.string().min(1), keep_fragment: z.boolean().default(false) },
  async ({ url, keep_fragment }) => {
    try {
      const u = new URL(url);
      const params = [...u.searchParams.entries()].sort((x, y) => x[0] === y[0] ? (x[1] < y[1] ? -1 : 1) : (x[0] < y[0] ? -1 : 1));
      u.search = ""; for (const [k, v] of params) u.searchParams.append(k, v);
      if (!keep_fragment) u.hash = "";
      return asText({ ok: true, normalized: u.toString() });
    } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
  });

const SUFFIXES = ["co.jp", "ne.jp", "or.jp", "ac.jp", "go.jp", "co.uk", "com.au", "com", "net", "org", "info", "io", "dev", "app", "jp", "uk", "au"];
tool("domain_parts",
  "Split a hostname or URL into subdomain, registrable domain, and public suffix (common multi-label suffixes such as co.jp are handled).",
  { host: z.string().min(1) },
  async ({ host }) => {
    let h = host.trim().toLowerCase();
    try { if (/^[a-z][a-z0-9+.-]*:\/\//.test(h)) h = new URL(h).hostname; } catch { /* keep raw */ }
    h = h.split("/")[0].split(":")[0].replace(/\.$/, "");
    const labels = h.split(".").filter(Boolean);
    const suffix = SUFFIXES.find((s) => h === s || h.endsWith("." + s)) || labels[labels.length - 1];
    const suffixLabels = suffix.split(".").length;
    const registrable = labels.length > suffixLabels ? labels.slice(-(suffixLabels + 1)).join(".") : h;
    const subdomain = labels.length > suffixLabels + 1 ? labels.slice(0, -(suffixLabels + 1)).join(".") : "";
    return asText({ ok: true, host: h, labels, subdomain, registrable_domain: registrable, suffix });
  });

tool("email_validate",
  "Validate an email address format (practical RFC 5322 subset: one @, dot rules, label rules, length limits). Format only; it does not check that the mailbox exists.",
  { email: z.string().min(3) },
  async ({ email }) => {
    const reasons = [];
    const e = email.trim();
    if (e.length > 254) reasons.push("address longer than 254 characters");
    const parts = e.split("@");
    if (parts.length !== 2) reasons.push("must contain exactly one @");
    let local = null, domain = null;
    if (parts.length === 2) {
      [local, domain] = parts;
      if (!local || local.length > 64) reasons.push("local part empty or longer than 64 characters");
      if (local && (local.startsWith(".") || local.endsWith(".") || local.includes(".."))) reasons.push("local part has leading/trailing/consecutive dots");
      if (local && !/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(local)) reasons.push("local part contains invalid characters");
      if (!domain || !domain.includes(".")) reasons.push("domain must contain a dot");
      if (domain) {
        const labels = domain.split(".");
        if (labels.some((l) => !/^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(l))) reasons.push("domain has an invalid label");
        if (!/^[A-Za-z]{2,}$/.test(labels[labels.length - 1])) reasons.push("top-level domain must be at least 2 letters");
      }
    }
    return asText({ ok: true, valid: reasons.length === 0, email: e, local, domain, reasons });
  });

tool("phone_intl_format",
  "Convert a phone number to international E.164 format (e.g. a Japanese 090-1234-5678 becomes +819012345678). Domestic trunk 0 is replaced by the country code (default 81 for Japan).",
  { number: z.string().min(5), country_code: z.string().regex(/^\d{1,3}$/).default("81") },
  async ({ number, country_code }) => {
    const raw = number.replace(/[\s\-()]/g, "");
    if (!/^\+?\d+$/.test(raw)) return asText({ ok: false, error: "number must be digits with an optional leading +" });
    let e164;
    if (raw.startsWith("+")) e164 = raw;
    else if (raw.startsWith("0")) e164 = "+" + country_code + raw.slice(1);
    else if (raw.startsWith(country_code)) e164 = "+" + raw;
    else e164 = "+" + country_code + raw;
    const digits = e164.slice(1);
    if (digits.length < 8 || digits.length > 15) return asText({ ok: false, error: "E.164 number must be 8-15 digits", e164 });
    return asText({ ok: true, e164, country_code, national_number: digits.slice(country_code.length) });
  });

const COLOR_NAMES = [["black", 0, 0, 0], ["silver", 192, 192, 192], ["gray", 128, 128, 128], ["white", 255, 255, 255], ["maroon", 128, 0, 0], ["red", 255, 0, 0], ["purple", 128, 0, 128], ["fuchsia", 255, 0, 255], ["green", 0, 128, 0], ["lime", 0, 255, 0], ["olive", 128, 128, 0], ["yellow", 255, 255, 0], ["navy", 0, 0, 128], ["blue", 0, 0, 255], ["teal", 0, 128, 128], ["aqua", 0, 255, 255], ["orange", 255, 165, 0], ["pink", 255, 192, 203], ["brown", 165, 42, 42]];
tool("color_name_nearest",
  "Find the nearest basic color name for a color (#rgb, #rrggbb or rgb(r,g,b)) by RGB distance against the CSS basic color table plus orange, pink and brown.",
  { color: z.string().min(4) },
  async ({ color }) => {
    let r, g, b;
    const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    const rgb = color.trim().match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
    if (hex) { let h = hex[1]; if (h.length === 3) h = [...h].map((c) => c + c).join(""); r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); }
    else if (rgb) { [r, g, b] = [+rgb[1], +rgb[2], +rgb[3]]; }
    else return asText({ ok: false, error: "unsupported color format (use #rrggbb or rgb(r,g,b))" });
    let best = null;
    for (const [name, cr, cg, cb] of COLOR_NAMES) { const d = Math.sqrt((r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2); if (!best || d < best.distance) best = { name, distance: w2r(d, 2) }; }
    return asText({ ok: true, rgb: { r, g, b }, nearest_name: best.name, distance: best.distance });
  });

const CSS_FACTORS = { px: 1, pt: 96 / 72, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4 };
tool("css_unit_convert",
  "Convert between CSS absolute units (px, pt, pc, in, cm, mm) and relative rem/em using a base font size (default 16px = 1rem).",
  { value: z.number(), from: z.string(), to: z.string(), base_px: z.number().positive().default(16) },
  async ({ value, from, to, base_px }) => {
    const f = from.toLowerCase(), t = to.toLowerCase();
    const toPx = (v, u) => (u === "rem" || u === "em") ? v * base_px : (CSS_FACTORS[u] != null ? v * CSS_FACTORS[u] : null);
    const fromPx = (px, u) => (u === "rem" || u === "em") ? px / base_px : (CSS_FACTORS[u] != null ? px / CSS_FACTORS[u] : null);
    const px = toPx(value, f); if (px == null) return asText({ ok: false, error: "unknown unit: " + from, supported: [...Object.keys(CSS_FACTORS), "rem", "em"] });
    const out = fromPx(px, t); if (out == null) return asText({ ok: false, error: "unknown unit: " + to, supported: [...Object.keys(CSS_FACTORS), "rem", "em"] });
    return asText({ ok: true, result: w2r(out), from: f, to: t, base_px });
  });

const FONT_SCALES = { golden: 1.618, perfect_fifth: 1.5, perfect_fourth: 1.333, major_third: 1.25, minor_third: 1.2, major_second: 1.125, octave: 2 };
tool("font_scale_calc",
  "Build a modular font-size scale from a base size and a ratio (named musical/geometric scales or a custom ratio): sizes for steps below and above the base, in px rounded to 2 decimals.",
  { base_px: z.number().positive().default(16), scale_name: z.enum(["golden", "perfect_fifth", "perfect_fourth", "major_third", "minor_third", "major_second", "octave"]).default("golden"), ratio: z.number().positive().optional(), steps_up: z.number().int().min(0).max(10).default(4), steps_down: z.number().int().min(0).max(5).default(1) },
  async ({ base_px, scale_name, ratio, steps_up, steps_down }) => {
    const r = ratio ?? FONT_SCALES[scale_name];
    const sizes = [];
    for (let s = -steps_down; s <= steps_up; s++) sizes.push({ step: s, px: w2r(base_px * Math.pow(r, s), 2) });
    return asText({ ok: true, base_px, ratio: r, scale_name: ratio ? "custom" : scale_name, sizes });
  });

tool("semver_diff_explain",
  "Explain the difference between two semantic versions: which component changed (major/minor/patch/prerelease), whether it is an upgrade or downgrade, and whether the change is potentially breaking.",
  { from_version: z.string(), to_version: z.string() },
  async ({ from_version, to_version }) => {
    const a = parseSemver(from_version), b = parseSemver(to_version);
    if (!a || !b) return asText({ ok: false, error: "unparsable semver (expected e.g. '1.2.3')" });
    const c = cmpSemver(b, a);
    let bump = "none";
    if (c !== 0) {
      if (a.nums[0] !== b.nums[0]) bump = "major";
      else if (a.nums[1] !== b.nums[1]) bump = "minor";
      else if (a.nums[2] !== b.nums[2]) bump = "patch";
      else bump = "prerelease";
    }
    const breaking = bump === "major" || (bump === "minor" && a.nums[0] === 0);
    return asText({ ok: true, from_version, to_version, bump, direction: c === 0 ? "same" : c > 0 ? "upgrade" : "downgrade", potentially_breaking: breaking, note: bump === "major" ? "Major change: incompatible API changes are allowed." : bump === "minor" ? (a.nums[0] === 0 ? "Pre-1.0 minor changes may be breaking." : "Minor change: backwards-compatible features.") : bump === "patch" ? "Patch change: backwards-compatible fixes." : bump === "prerelease" ? "Only the prerelease part changed." : "Versions are equal." });
  });

tool("git_conflict_scan",
  "Scan text (e.g. a source file) for Git merge conflict markers (<<<<<<<, =======, >>>>>>>) and report each conflict's line range. A file with unresolved markers should not be committed or deployed.",
  { text: z.string() },
  async ({ text }) => {
    const lines = text.split("\n");
    const conflicts = []; let cur = null;
    lines.forEach((line, i) => {
      if (/^<{7}(\s|$)/.test(line)) cur = { start_line: i + 1, separator_line: null, end_line: null };
      else if (cur && /^={7}$/.test(line.trim())) cur.separator_line = i + 1;
      else if (cur && /^>{7}(\s|$)/.test(line)) { cur.end_line = i + 1; conflicts.push(cur); cur = null; }
    });
    return asText({ ok: true, has_conflicts: conflicts.length > 0, conflict_count: conflicts.length, conflicts, unterminated_conflict: !!cur });
  });

tool("env_parse",
  "Parse .env file text into key/value pairs: handles comments, blank lines, an optional 'export ' prefix, and single/double quotes (with \\n, \\t and \\\\ escapes in double quotes). Reports duplicate keys.",
  { text: z.string() },
  async ({ text }) => {
    const values = {}; const duplicates = [];
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const m = line.replace(/^export\s+/, "").match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*=\s*(.*)$/);
      if (!m) continue;
      let v = m[2].trim();
      if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) v = v.slice(1, -1).replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\");
      else if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) v = v.slice(1, -1);
      else v = v.replace(/\s+#.*$/, "").trim();
      if (Object.prototype.hasOwnProperty.call(values, m[1])) duplicates.push(m[1]);
      values[m[1]] = v;
    }
    return asText({ ok: true, count: Object.keys(values).length, values, duplicates });
  });

tool("toml_parse_simple",
  "Parse simple TOML: [section] and [a.b] headers, key = value lines with string / integer / float / boolean / array-of-scalars values, and # comments. No inline tables, dates, or multi-line strings.",
  { text: z.string() },
  async ({ text }) => {
    const data = {}; let cur = data;
    const parseVal = (v) => {
      v = v.trim();
      if (v.startsWith("[") && v.endsWith("]")) { const inner = v.slice(1, -1).trim(); return inner ? inner.split(",").map((x) => parseVal(x)) : []; }
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
      if (v === "true") return true; if (v === "false") return false;
      if (/^[+-]?\d+$/.test(v.replace(/_/g, ""))) return parseInt(v.replace(/_/g, ""), 10);
      if (/^[+-]?(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)$/.test(v) || /^[+-]?\d+\.\d+$/.test(v)) return parseFloat(v);
      return v;
    };
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const sec = line.match(/^\[([^\]]+)\]$/);
      if (sec) { cur = data; for (const part of sec[1].split(".").map((s) => s.trim())) { cur[part] = cur[part] || {}; cur = cur[part]; } continue; }
      const kv = line.match(/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/);
      if (kv) cur[kv[1]] = parseVal(kv[2].replace(/\s+#.*$/, (m, off, s) => ""));
    }
    return asText({ ok: true, data });
  });

tool("moving_average",
  "Simple moving average of a numeric series with a given window size. Returns one average per full window, rounded to 6 decimals.",
  { values: z.array(z.number()).min(1), window: z.number().int().min(1) },
  async ({ values, window }) => {
    if (window > values.length) return asText({ ok: false, error: "window larger than the series" });
    const out = [];
    for (let i = 0; i + window <= values.length; i++) out.push(w2r(values.slice(i, i + window).reduce((s, v) => s + v, 0) / window));
    return asText({ ok: true, window, count: out.length, averages: out });
  });

tool("exponential_smoothing",
  "Single exponential smoothing of a series with smoothing factor alpha (0-1): returns the smoothed series and the next-period forecast (the last smoothed value).",
  { values: z.array(z.number()).min(1), alpha: z.number().min(0).max(1) },
  async ({ values, alpha }) => {
    const series = [values[0]];
    for (let i = 1; i < values.length; i++) series.push(alpha * values[i] + (1 - alpha) * series[i - 1]);
    return asText({ ok: true, alpha, series: series.map((v) => w2r(v)), next_forecast: w2r(series[series.length - 1]) });
  });

function w2linreg(xs, ys) {
  const n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  return { n, mx, my, sxy, sxx, syy };
}
tool("linear_regression",
  "Least-squares linear regression y = slope*x + intercept for paired x/y series: slope, intercept, R-squared, and an optional prediction for predict_x.",
  { x_values: z.array(z.number()).min(2), y_values: z.array(z.number()).min(2), predict_x: z.number().optional() },
  async ({ x_values, y_values, predict_x }) => {
    if (x_values.length !== y_values.length) return asText({ ok: false, error: "x_values and y_values must have the same length" });
    const { sxy, sxx, syy, my, mx } = w2linreg(x_values, y_values);
    if (sxx === 0) return asText({ ok: false, error: "x values have zero variance" });
    const slope = sxy / sxx, intercept = my - slope * mx;
    const out = { ok: true, slope: w2r(slope), intercept: w2r(intercept), r_squared: syy === 0 ? 1 : w2r((sxy * sxy) / (sxx * syy)) };
    if (predict_x != null) out.prediction = w2r(slope * predict_x + intercept);
    return asText(out);
  });

tool("correlation_calc",
  "Pearson correlation coefficient between two paired numeric series (-1 to 1), with a plain-language strength label.",
  { x_values: z.array(z.number()).min(2), y_values: z.array(z.number()).min(2) },
  async ({ x_values, y_values }) => {
    if (x_values.length !== y_values.length) return asText({ ok: false, error: "x_values and y_values must have the same length" });
    const { sxy, sxx, syy } = w2linreg(x_values, y_values);
    if (sxx === 0 || syy === 0) return asText({ ok: false, error: "zero variance in one of the series" });
    const r = sxy / Math.sqrt(sxx * syy);
    const a = Math.abs(r);
    return asText({ ok: true, correlation: w2r(r), strength: a >= 0.9 ? "very strong" : a >= 0.7 ? "strong" : a >= 0.5 ? "moderate" : a >= 0.3 ? "weak" : "very weak / none", direction: r > 0 ? "positive" : r < 0 ? "negative" : "none" });
  });

function w2pct(sorted, p) {
  const rank = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(rank), hi = Math.ceil(rank);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
}
tool("percentile_calc",
  "Percentile of a numeric series (linear interpolation between closest ranks, the common spreadsheet method): e.g. percentile 50 is the median.",
  { values: z.array(z.number()).min(1), percentile: z.number().min(0).max(100) },
  async ({ values, percentile }) => {
    const sorted = [...values].sort((x, y) => x - y);
    return asText({ ok: true, percentile, value: w2r(w2pct(sorted, percentile)), count: values.length, method: "linear interpolation (inclusive)" });
  });

tool("outlier_iqr",
  "Detect outliers with the IQR method: quartiles Q1/Q3, IQR, the 1.5*IQR fences, and the values outside them.",
  { values: z.array(z.number()).min(4) },
  async ({ values }) => {
    const sorted = [...values].sort((x, y) => x - y);
    const q1 = w2pct(sorted, 25), q3 = w2pct(sorted, 75), iqr = q3 - q1;
    const lower = q1 - 1.5 * iqr, upper = q3 + 1.5 * iqr;
    return asText({ ok: true, q1: w2r(q1), q3: w2r(q3), iqr: w2r(iqr), lower_fence: w2r(lower), upper_fence: w2r(upper), outliers: values.filter((v) => v < lower || v > upper) });
  });

tool("apr_convert",
  "Convert between a nominal annual rate (APR) compounded N times a year and the effective annual rate: mode 'to_effective' (nominal -> effective) or 'to_nominal' (effective -> nominal).",
  { nominal_percent: z.number().min(0), compounds_per_year: z.number().int().min(1).max(365).default(12), mode: z.enum(["to_effective", "to_nominal"]).default("to_effective") },
  async ({ nominal_percent, compounds_per_year, mode }) => {
    const m = compounds_per_year;
    if (mode === "to_effective") return asText({ ok: true, mode, nominal_percent, compounds_per_year: m, effective_percent: w2r4(((1 + nominal_percent / 100 / m) ** m - 1) * 100) });
    return asText({ ok: true, mode, effective_percent: nominal_percent, compounds_per_year: m, nominal_percent_result: w2r4(m * ((1 + nominal_percent / 100) ** (1 / m) - 1) * 100) });
  });

tool("fx_convert_fee",
  "Convert a money amount at a given exchange rate and subtract exchange fees (a percentage of the converted amount plus an optional fixed fee in the target currency): gross, fee, and net received.",
  { amount: z.number().min(0), rate: z.number().positive(), fee_percent: z.number().min(0).max(100).default(0), fixed_fee: z.number().min(0).default(0) },
  async ({ amount, rate, fee_percent, fixed_fee }) => {
    const gross = amount * rate;
    const fee = gross * fee_percent / 100 + fixed_fee;
    const r2 = (n) => Math.round(n * 100) / 100;
    return asText({ ok: true, gross: r2(gross), fee: r2(fee), net: r2(gross - fee), effective_rate: amount ? r2((gross - fee) / amount * 10000) / 10000 : rate });
  });

tool("compound_yearly_schedule",
  "Year-by-year compound growth schedule for an initial amount plus a fixed monthly deposit (monthly compounding, deposits at month end): each year's end balance, cumulative contributions, and cumulative interest. compound_calc returns only the final value; this returns the full schedule.",
  { initial_amount: z.number().min(0), monthly_deposit: z.number().min(0).default(0), annual_rate_percent: z.number().min(0), years: z.number().int().min(1).max(50) },
  async ({ initial_amount, monthly_deposit, annual_rate_percent, years }) => {
    const r = annual_rate_percent / 100 / 12;
    let bal = initial_amount; const schedule = [];
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) { bal = bal * (1 + r) + monthly_deposit; }
      const contributions = initial_amount + monthly_deposit * 12 * y;
      schedule.push({ year: y, end_balance_jpy: Math.round(bal), contributions_jpy: contributions, interest_jpy: Math.round(bal) - contributions });
    }
    return asText({ ok: true, schedule, final_balance_jpy: schedule[schedule.length - 1].end_balance_jpy });
  });

function w2logFact(k) { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s; }
tool("binomial_probability",
  "Binomial distribution: probability of exactly k successes in n independent trials with success probability p, plus the cumulative probability of k or fewer successes.",
  { n: z.number().int().min(1).max(1000), k: z.number().int().min(0), success_probability: z.number().min(0).max(1) },
  async ({ n, k, success_probability: p }) => {
    if (k > n) return asText({ ok: false, error: "k must be <= n" });
    const pmf = (i) => Math.exp(w2logFact(n) - w2logFact(i) - w2logFact(n - i) + i * Math.log(p || 1e-300) + (n - i) * Math.log(1 - p || 1e-300));
    const exact = p === 0 ? (k === 0 ? 1 : 0) : p === 1 ? (k === n ? 1 : 0) : pmf(k);
    let cum = 0; for (let i = 0; i <= k; i++) cum += p === 0 ? (i === 0 ? 1 : 0) : p === 1 ? (i === n ? 1 : 0) : pmf(i);
    return asText({ ok: true, n, k, p, probability_exactly_k: w2r(exact), probability_at_most_k: w2r(Math.min(1, cum)) });
  });

tool("poisson_probability",
  "Poisson distribution: probability of exactly k events when the average rate is lambda, plus the cumulative probability of k or fewer events.",
  { lambda: z.number().positive().max(1000), k: z.number().int().min(0).max(10000) },
  async ({ lambda, k }) => {
    const pmf = (i) => Math.exp(-lambda + i * Math.log(lambda) - w2logFact(i));
    let cum = 0; for (let i = 0; i <= k; i++) cum += pmf(i);
    return asText({ ok: true, lambda, k, probability_exactly_k: w2r(pmf(k)), probability_at_most_k: w2r(Math.min(1, cum)) });
  });

tool("trapezoid_calc",
  "Trapezoid values from the two parallel sides (upper_base, lower_base) and height: area, plus the perimeter when both legs are given.",
  { upper_base: z.number().min(0), lower_base: z.number().min(0), height: z.number().min(0), leg_a: z.number().min(0).optional(), leg_b: z.number().min(0).optional() },
  async ({ upper_base, lower_base, height, leg_a, leg_b }) => {
    const out = { ok: true, area: w2r4((upper_base + lower_base) / 2 * height) };
    if (leg_a != null && leg_b != null) out.perimeter = w2r4(upper_base + lower_base + leg_a + leg_b);
    return asText(out);
  });

tool("ellipse_calc",
  "Ellipse values from the semi-major axis a and semi-minor axis b: area and circumference (Ramanujan's second approximation).",
  { semi_major: z.number().positive(), semi_minor: z.number().positive() },
  async ({ semi_major: a, semi_minor: b }) => {
    const h = ((a - b) / (a + b)) ** 2;
    const circ = Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
    return asText({ ok: true, area: w2r4(Math.PI * a * b), circumference: w2r4(circ) });
  });

tool("sphere_calc",
  "Sphere values from radius: surface area and volume.",
  { radius: z.number().min(0) },
  async ({ radius: r }) => asText({ ok: true, radius: r, surface_area: w2r4(4 * Math.PI * r * r), volume: w2r4(4 / 3 * Math.PI * r ** 3) }));

tool("cylinder_calc",
  "Closed cylinder values from radius and height: volume, total surface area, and lateral (side) area.",
  { radius: z.number().min(0), height: z.number().min(0) },
  async ({ radius: r, height: h }) => asText({ ok: true, volume: w2r4(Math.PI * r * r * h), surface_area: w2r4(2 * Math.PI * r * (r + h)), lateral_area: w2r4(2 * Math.PI * r * h) }));

tool("cone_calc",
  "Cone values from radius and height: slant height, volume, and total surface area (base + lateral).",
  { radius: z.number().min(0), height: z.number().min(0) },
  async ({ radius: r, height: h }) => {
    const slant = Math.sqrt(r * r + h * h);
    return asText({ ok: true, slant_height: w2r4(slant), volume: w2r4(Math.PI * r * r * h / 3), surface_area: w2r4(Math.PI * r * (r + slant)) });
  });

tool("pythagoras_calc",
  "Right-triangle solver: give exactly two of the three sides (a, b legs; c hypotenuse) and get the third side plus the two acute angles in degrees.",
  { a: z.number().positive().optional(), b: z.number().positive().optional(), c: z.number().positive().optional() },
  async ({ a, b, c }) => {
    const given = [a, b, c].filter((v) => v != null).length;
    if (given !== 2) return asText({ ok: false, error: "give exactly two of a, b, c" });
    if (c == null) c = Math.sqrt(a * a + b * b);
    else if (a == null) { if (c <= b) return asText({ ok: false, error: "hypotenuse c must be longer than leg b" }); a = Math.sqrt(c * c - b * b); }
    else { if (c <= a) return asText({ ok: false, error: "hypotenuse c must be longer than leg a" }); b = Math.sqrt(c * c - a * a); }
    const deg = (rad) => w2r4(rad * 180 / Math.PI);
    return asText({ ok: true, a: w2r(a), b: w2r(b), c: w2r(c), angle_opposite_a_deg: deg(Math.asin(a / c)), angle_opposite_b_deg: deg(Math.asin(b / c)) });
  });

tool("angle_convert",
  "Convert an angle between degrees, radians, gradians (gon) and turns (full rotations): returns the value in all four units.",
  { value: z.number(), from: z.enum(["degree", "radian", "gradian", "turn"]) },
  async ({ value, from }) => {
    const turns = from === "turn" ? value : from === "degree" ? value / 360 : from === "radian" ? value / (2 * Math.PI) : value / 400;
    return asText({ ok: true, degrees: w2r(turns * 360), radians: w2r(turns * 2 * Math.PI), gradians: w2r(turns * 400), turns: w2r(turns) });
  });


// ---------- Wave 1 chunk 3: life / money / cooking / health / Japanese language ----------
const w3r2 = (n) => Math.round(n * 100) / 100;

tool("moving_cost_estimate",
"Estimate the upfront cost of moving into a Japanese rental: deposit (敷金), key money (礼金), agency fee (仲介手数料, months of rent + 10% tax), guarantee company fee (% of rent), fire insurance, optional lock-change / cleaning fees, and advance rent. Returns each line and the total.",
{ monthly_rent: z.number().min(0), deposit_months: z.number().min(0).default(1), key_money_months: z.number().min(0).default(1), agency_fee_months: z.number().min(0).default(1), guarantee_rate_percent: z.number().min(0).default(50), fire_insurance_jpy: z.number().min(0).default(15000), lock_change_jpy: z.number().min(0).default(0), cleaning_jpy: z.number().min(0).default(0), advance_months: z.number().min(0).default(1)},
async (a) => {
const items = {
deposit_jpy: Math.round(a.monthly_rent * a.deposit_months),
key_money_jpy: Math.round(a.monthly_rent * a.key_money_months),
agency_fee_jpy: Math.round(a.monthly_rent * a.agency_fee_months * 1.1),
guarantee_fee_jpy: Math.round(a.monthly_rent * a.guarantee_rate_percent / 100),
fire_insurance_jpy: a.fire_insurance_jpy,
lock_change_jpy: a.lock_change_jpy,
cleaning_jpy: a.cleaning_jpy,
advance_rent_jpy: Math.round(a.monthly_rent * a.advance_months),
};
const total = Object.values(items).reduce((s, v) => s + v, 0);
return asText({ ok: true,...items, total_jpy: total, note: "Common-area fees (共益費), prorated first-month rent, and moving company costs are not included; add them via the fee fields if known."});
});

tool("rent_total_cost",
"Total housing cost over a stay: (rent + common-area fee) for the whole period plus renewal fees (更新料) charged at each renewal inside the period. Renewal at the exact end of the period is not counted.",
{ monthly_rent: z.number().min(0), common_fee_jpy: z.number().min(0).default(0), years: z.number().int().min(1).max(50), renewal_fee_months: z.number().min(0).default(1), renewal_interval_years: z.number().int().min(1).default(2)},
async (a) => {
const months = a.years * 12;
const renewals = Math.floor((months - 1) / (a.renewal_interval_years * 12));
const rentTotal = (a.monthly_rent + a.common_fee_jpy) * months;
const renewalTotal = Math.round(a.monthly_rent * a.renewal_fee_months) * renewals;
return asText({ ok: true, months, renewals, rent_and_common_jpy: rentTotal, renewal_fees_jpy: renewalTotal, total_jpy: rentTotal + renewalTotal});
});

tool("deposit_settlement_estimate",
"Estimate a Japanese rental deposit (敷金) settlement: deposit minus a cleaning fee and tenant-borne restoration items (each item's cost x the tenant's share %). A negative refund means an additional charge.",
{ deposit_jpy: z.number().min(0), cleaning_jpy: z.number().min(0).default(0), items: z.array(z.object({ label: z.string().default("item"), cost_jpy: z.number().min(0), tenant_share_percent: z.number().min(0).max(100).default(100)})).default([])},
async (a) => {
const restoration = a.items.reduce((s, it) => s + Math.round(it.cost_jpy * it.tenant_share_percent / 100), 0);
const deductions = a.cleaning_jpy + restoration;
return asText({ ok: true, deposit_jpy: a.deposit_jpy, cleaning_jpy: a.cleaning_jpy, restoration_jpy: restoration, deductions_jpy: deductions, refund_jpy: a.deposit_jpy - deductions, additional_charge_jpy: Math.max(0, deductions - a.deposit_jpy), note: "Estimate only. Actual settlements follow the lease and the MLIT restoration guidelines (wear from normal use and ageing is generally the landlord's cost)."});
});

tool("mobile_plan_compare",
"Compare mobile phone plans by data unit price: for each plan (name, monthly fee, included GB) returns the fee per GB and per MB, sorted cheapest first. Calls/SMS and campaign discounts are not modeled.",
{ plans: z.array(z.object({ name: z.string(), monthly_fee_jpy: z.number().min(0), data_gb: z.number().positive()})).min(1)},
async ({ plans}) => {
const rows = plans.map((p) => ({ name: p.name, monthly_fee_jpy: p.monthly_fee_jpy, data_gb: p.data_gb, per_gb_jpy: w3r2(p.monthly_fee_jpy / p.data_gb), per_mb_jpy: w3r2(p.monthly_fee_jpy / (p.data_gb * 1024))})).sort((x, y) => x.per_gb_jpy - y.per_gb_jpy);
return asText({ ok: true, cheapest: rows[0].name, plans: rows});
});

tool("gas_bill_estimate",
"Estimate a gas bill from usage with caller-supplied rates (base fee + per-m3 unit price), as used by Japanese city-gas / LP-gas bills whose rates differ by provider and plan. Returns the total and the effective per-m3 price.",
{ usage_m3: z.number().min(0), base_fee_jpy: z.number().min(0), unit_price_per_m3_jpy: z.number().min(0)},
async (a) => {
const usageCharge = Math.floor(a.usage_m3 * a.unit_price_per_m3_jpy);
const total = Math.floor(a.base_fee_jpy) + usageCharge;
return asText({ ok: true, base_fee_jpy: Math.floor(a.base_fee_jpy), usage_charge_jpy: usageCharge, total_jpy: total, effective_per_m3_jpy: a.usage_m3? w3r2(total / a.usage_m3): null});
});

tool("water_bill_estimate",
"Estimate a combined water + sewer bill (typically billed every 2 months in Japan) from usage with caller-supplied rates for each service (base fee + per-m3 unit price). Rates differ by municipality, so pass the rates from the local bill.",
{ usage_m3: z.number().min(0), water_base_jpy: z.number().min(0), water_unit_per_m3_jpy: z.number().min(0), sewer_base_jpy: z.number().min(0), sewer_unit_per_m3_jpy: z.number().min(0)},
async (a) => {
const water = Math.floor(a.water_base_jpy + a.usage_m3 * a.water_unit_per_m3_jpy);
const sewer = Math.floor(a.sewer_base_jpy + a.usage_m3 * a.sewer_unit_per_m3_jpy);
return asText({ ok: true, water_jpy: water, sewer_jpy: sewer, total_jpy: water + sewer});
});

tool("fuel_total_cost",
"Fuel cost over time from a monthly driving distance: litres used and cost per month and per year. fuel_calc covers a single trip; this aggregates a commuting-style monthly pattern.",
{ monthly_distance_km: z.number().min(0), efficiency_km_per_l: z.number().positive(), price_per_liter: z.number().min(0)},
async (a) => {
const liters = a.monthly_distance_km / a.efficiency_km_per_l;
const monthly = liters * a.price_per_liter;
return asText({ ok: true, monthly_liters: w3r2(liters), monthly_cost_jpy: Math.round(monthly), annual_liters: w3r2(liters * 12), annual_cost_jpy: Math.round(monthly * 12)});
});

tool("recipe_scale",
"Scale recipe ingredient amounts between serving counts: each ingredient amount is multiplied by target_servings / base_servings (rounded to 2 decimals).",
{ ingredients: z.array(z.object({ name: z.string(), amount: z.number().min(0), unit: z.string().default("")})).min(1), base_servings: z.number().positive(), target_servings: z.number().positive()},
async (a) => {
const factor = a.target_servings / a.base_servings;
return asText({ ok: true, factor: w3r2(factor), ingredients: a.ingredients.map((i) => ({ name: i.name, amount: w3r2(i.amount * factor), unit: i.unit}))});
});

tool("baking_pan_convert",
"Convert between baking pans: volume of a round pan (diameter x height) and a square pan (side x height), the volume ratio, and the ingredient scale factor to fill the target pan to the same depth.",
{ from_shape: z.enum(["round", "square"]), from_size_cm: z.number().positive(), from_height_cm: z.number().positive(), to_shape: z.enum(["round", "square"]), to_size_cm: z.number().positive(), to_height_cm: z.number().positive()},
async (a) => {
const vol = (shape, size, h) => shape === "round"? Math.PI * (size / 2) ** 2 * h: size * size * h;
const from = vol(a.from_shape, a.from_size_cm, a.from_height_cm), to = vol(a.to_shape, a.to_size_cm, a.to_height_cm);
return asText({ ok: true, from_volume_ml: w3r2(from), to_volume_ml: w3r2(to), ratio: Math.round(to / from * 10000) / 10000, note: "Scale all ingredients by 'ratio' to keep the same batter depth."});
});

tool("fermentation_time_adjust",
"Adjust bread-dough fermentation time for a different room temperature using the Q10=2 rule of thumb: the time doubles for every 10C colder and halves for every 10C warmer than the base temperature.",
{ base_minutes: z.number().positive(), base_temp_c: z.number().default(30), target_temp_c: z.number()},
async (a) => {
const adjusted = a.base_minutes * Math.pow(2, (a.base_temp_c - a.target_temp_c) / 10);
return asText({ ok: true, adjusted_minutes: Math.round(adjusted), factor: w3r2(Math.pow(2, (a.base_temp_c - a.target_temp_c) / 10)), note: "Rule of thumb for yeast dough; dough condition (rise, finger test) decides in practice."});
});

tool("salt_dilution_calc",
"Dilute a salt solution (e.g. a brine / 塩水) from a current concentration to a target one: how much water to add and the final volume. If the target is stronger, returns the approximate salt to add instead.",
{ volume_ml: z.number().positive(), current_percent: z.number().min(0).max(100), target_percent: z.number().min(0).max(100)},
async (a) => {
if (a.target_percent === a.current_percent) return asText({ ok: true, water_to_add_ml: 0, final_volume_ml: a.volume_ml, salt_to_add_g: 0});
if (a.target_percent < a.current_percent) {
if (a.target_percent === 0) return asText({ ok: false, error: "cannot dilute to exactly 0%"});
const add = a.volume_ml * (a.current_percent / a.target_percent - 1);
return asText({ ok: true, water_to_add_ml: w3r2(add), final_volume_ml: w3r2(a.volume_ml + add), salt_to_add_g: 0});
}
const salt = a.volume_ml * (a.target_percent - a.current_percent) / 100;
return asText({ ok: true, water_to_add_ml: 0, final_volume_ml: a.volume_ml, salt_to_add_g: w3r2(salt), note: "Salt amount is an approximation that ignores the small volume change from dissolving salt."});
});

tool("heart_rate_zones",
"Heart-rate training zones from age: maximum heart rate by the Fox formula (220 - age) or the Tanaka formula (208 - 0.7 x age), and zones 1-5 as % of max. When resting_hr is given, zone ranges use the Karvonen (heart-rate reserve) method.",
{ age: z.number().int().min(1).max(120), formula: z.enum(["fox", "tanaka"]).default("fox"), resting_hr: z.number().int().min(30).max(120).optional()},
async (a) => {
const maxHr = Math.round(a.formula === "fox"? 220 - a.age: 208 - 0.7 * a.age);
const bounds = [[0.5, 0.6], [0.6, 0.7], [0.7, 0.8], [0.8, 0.9], [0.9, 1.0]];
const zones = bounds.map(([lo, hi], i) => {
const f = (p) => a.resting_hr!= null? Math.round(a.resting_hr + (maxHr - a.resting_hr) * p): Math.round(maxHr * p);
return { zone: i + 1, min_bpm: f(lo), max_bpm: f(hi)};
});
return asText({ ok: true, max_hr: maxHr, formula: a.formula, method: a.resting_hr!= null? "karvonen": "percent_of_max", zones});
});

tool("one_rep_max_estimate",
"Estimate a one-rep maximum (1RM) from a submaximal set (weight x reps) with the Epley and Brzycki formulas and their average. Most reliable for 2-10 reps.",
{ weight_kg: z.number().positive(), reps: z.number().int().min(1).max(36)},
async (a) => {
const epley = a.weight_kg * (1 + a.reps / 30);
const brzycki = a.weight_kg * 36 / (37 - a.reps);
return asText({ ok: true, epley_kg: w3r2(epley), brzycki_kg: w3r2(brzycki), average_kg: w3r2((epley + brzycki) / 2)});
});

tool("race_time_predict",
"Predict race times at other distances from one race result using Riegel's formula (T2 = T1 x (D2/D1)^1.06). pace_calc gives pace for one distance; this projects equivalent performances across distances.",
{ distance_km: z.number().positive(), time_min: z.number().positive(), target_distances_km: z.array(z.number().positive()).default([5, 10, 21.0975, 42.195])},
async (a) => {
const predictions = a.target_distances_km.map((d) => {
const t = a.time_min * Math.pow(d / a.distance_km, 1.06);
return { distance_km: d, time_min: w3r2(t), pace_min_per_km: w3r2(t / d)};
});
return asText({ ok: true, base: { distance_km: a.distance_km, time_min: a.time_min}, predictions, note: "Riegel projections assume comparable training and conditions; marathon projections from short races tend to be optimistic."});
});

tool("sleep_debt_calc",
"Sleep debt over several nights: total shortfall against a nightly target, the average sleep, and how many nights fell short.",
{ nightly_hours: z.array(z.number().min(0).max(24)).min(1), target_hours: z.number().positive().default(8)},
async (a) => {
const debt = a.nightly_hours.reduce((s, h) => s + Math.max(0, a.target_hours - h), 0);
const avg = a.nightly_hours.reduce((s, h) => s + h, 0) / a.nightly_hours.length;
return asText({ ok: true, nights: a.nightly_hours.length, target_hours: a.target_hours, total_debt_hours: w3r2(debt), average_hours: w3r2(avg), nights_short: a.nightly_hours.filter((h) => h < a.target_hours).length});
});

const KANJI_DIGITS = { "〇": 0, "零": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9};
const KANJI_SMALL = { "十": 10, "百": 100, "千": 1000};
const KANJI_BIG = { "万": 10000, "億": 100000000, "兆": 1000000000000};
tool("kanji_number_convert",
"Convert between kanji numerals (漢数字, e.g. 三千五百 / 一億二千三百四十五万) and Arabic numbers. to_kanji omits a leading 一 before 十/百/千 (十, 百二十三 style).",
{ value: z.string().min(1), mode: z.enum(["to_arabic", "to_kanji"])},
async ({ value, mode}) => {
if (mode === "to_arabic") {
let total = 0, section = 0, num = 0;
for (const ch of value.trim()) {
if (ch in KANJI_DIGITS) num = KANJI_DIGITS[ch];
else if (ch in KANJI_SMALL) { section += (num || 1) * KANJI_SMALL[ch]; num = 0;}
else if (ch in KANJI_BIG) { section = (section + num) || 1; total += section * KANJI_BIG[ch]; section = 0; num = 0;}
else return asText({ ok: false, error: "unsupported character: " + ch});
}
return asText({ ok: true, value: total + section + num});
}
let n = Number(value);
if (!Number.isInteger(n) || n < 0 || n >= 1e16) return asText({ ok: false, error: "give an integer between 0 and 10^16 - 1"});
if (n === 0) return asText({ ok: true, result: "〇"});
const D = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const sectionStr = (s) => {
let out = "";
const th = Math.floor(s / 1000), hu = Math.floor(s / 100) % 10, te = Math.floor(s / 10) % 10, on = s % 10;
if (th) out += (th === 1? "": D[th]) + "千";
if (hu) out += (hu === 1? "": D[hu]) + "百";
if (te) out += (te === 1? "": D[te]) + "十";
if (on) out += D[on];
return out;
};
let out = "";
const cho = Math.floor(n / 1e12); n %= 1e12;
const oku = Math.floor(n / 1e8); n %= 1e8;
const man = Math.floor(n / 1e4); const rest = n % 1e4;
if (cho) out += sectionStr(cho) + "兆";
if (oku) out += sectionStr(oku) + "億";
if (man) out += sectionStr(man) + "万";
if (rest) out += sectionStr(rest);
return asText({ ok: true, result: out});
});

tool("amount_japanese_format",
"Format a JPY amount in the Japanese invoice style with 億/万 grouping (e.g. 123450000 -> 1億2345万円, 50000 -> 5万円, 5000 -> 5,000円).",
{ amount: z.number().int().min(0)},
async ({ amount}) => {
if (amount < 10000) return asText({ ok: true, formatted: amount.toLocaleString("en-US") + "円"});
const oku = Math.floor(amount / 1e8), man = Math.floor(amount / 1e4) % 10000, rest = amount % 10000;
let s = "";
if (oku) s += oku + "億";
if (man) s += man + "万";
if (rest) s += rest;
return asText({ ok: true, formatted: s + "円"});
});

tool("date_japanese_format",
"Format a date (YYYY-MM-DD) as full Japanese text: Gregorian (2026年12月8日), with weekday, and the wareki (和暦) form. wareki_convert converts era years; this renders a complete date string.",
{ date: dateRe},
async ({ date}) => {
const dt = new Date(date + "T00:00:00Z");
const wd = ["日", "月", "火", "水", "木", "金", "土"][dt.getUTCDay()];
const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
const e = ERAS.find((x) => date >= x.start);
const eraYear = e? y - Number(e.start.slice(0, 4)) + 1: null;
return asText({ ok: true, gregorian_jp: `${y}年${m}月${d}日`, weekday_ja: wd, full_jp: `${y}年${m}月${d}日（${wd}）`, wareki_jp: e? `${e.name}${eraYear === 1? "元": eraYear}年${m}月${d}日`: null});
});

tool("time_japanese_format",
"Format a time (HH:MM, 24-hour) as Japanese text: 午前/午後 12-hour form and the plain 24-hour form (e.g. 15:25 -> 午後3時25分 / 15時25分). Seconds are included when given (HH:MM:SS).",
{ time: z.string().regex(/^\d{1,2}:\d{2}(:\d{2})?$/)},
async ({ time}) => {
const [h, m, s] = time.split(":").map(Number);
if (h > 23 || m > 59 || (s!= null && s > 59)) return asText({ ok: false, error: "invalid time"});
const ampm = h < 12? "午前": "午後";
const h12 = h % 12;
const sec = s!= null? `${s}秒`: "";
return asText({ ok: true, jp_12h: `${ampm}${h12}時${m}分${sec}`, jp_24h: `${h}時${m}分${sec}`});
});

const KANA_VOWEL = {};
const KANA_ROWS = [["あかさたなはまやらわがざだばぱ", "あ"], ["いきしちにひみりゐぎじぢびぴ", "い"], ["うくすつぬふむゆるぐずづぶぷ", "う"], ["えけせてねへめれゑげぜでべぺ", "え"], ["おこそとのほもよろをごぞどぼぽ", "お"]];
for (const [rowStr, vowel] of KANA_ROWS) {
  const vKata = String.fromCharCode(vowel.charCodeAt(0) + 0x60);
  for (const ch of rowStr) KANA_VOWEL[String.fromCharCode(ch.charCodeAt(0) + 0x60)] = vKata;
}
Object.assign(KANA_VOWEL, { "ャ": "ア", "ュ": "ウ", "ョ": "オ", "ァ": "ア", "ィ": "イ", "ゥ": "ウ", "ェ": "エ", "ォ": "オ", "ッ": "ウ", "ン": "ン"});
tool("katakana_long_vowel",
"Process the katakana long-vowel mark (ー): mode 'strip' removes it (サーバー -> サーバ, for search normalization), mode 'expand' replaces it with the vowel kana of the preceding character (サーバー -> サアバア, a phonetic spelling).",
{ text: z.string().min(1), mode: z.enum(["strip", "expand"]).default("strip")},
async ({ text, mode}) => {
if (mode === "strip") return asText({ ok: true, result: text.replace(/ー/g, "")});
let out = "";
for (const ch of text) {
if (ch === "ー") { const prev = [...out].pop(); out += prev && KANA_VOWEL[prev]? KANA_VOWEL[prev]: "ー";}
else out += ch;
}
return asText({ ok: true, result: out});
});

tool("text_char_type_stats",
"Count the character types in a text (kanji, hiragana, katakana, Latin letters, digits, punctuation, whitespace, other) with each type's share of the total. Useful for readability and input-method analysis.",
{ text: z.string()},
async ({ text}) => {
const counts = { kanji: 0, hiragana: 0, katakana: 0, latin: 0, digits: 0, punctuation: 0, whitespace: 0, other: 0};
const chars = [...text];
for (const ch of chars) {
if (/\s/.test(ch)) counts.whitespace++;
else if (/[一-龯々]/.test(ch)) counts.kanji++;
else if (/[ぁ-ん]/.test(ch)) counts.hiragana++;
else if (/[ァ-ヶー]/.test(ch)) counts.katakana++;
else if (/[A-Za-zＡ-Ｚａ-ｚ]/.test(ch)) counts.latin++;
else if (/[0-9０-９]/.test(ch)) counts.digits++;
else if (/[、。・,.!?！？「」『』()（）[\]:;：；'"-]/.test(ch)) counts.punctuation++;
else counts.other++;
}
const total = chars.length;
const percent = {}; for (const [k, v] of Object.entries(counts)) percent[k] = total? Math.round(v / total * 10000) / 100: 0;
return asText({ ok: true, total_chars: total, counts, percent});
});

tool("shoe_size_convert",
"Convert shoe sizes from Japanese centimetres to US men's, US women's, and EU sizes (standard approximation formulas; brands differ, so treat results as a starting point).",
{ jp_cm: z.number().min(15).max(35)},
async ({ jp_cm}) => {
const r1 = (n) => Math.round(n * 2) / 2;
return asText({ ok: true, jp_cm, us_men: r1(jp_cm - 18), us_women: r1(jp_cm - 16.5), eu: r1(jp_cm * 1.5 + 2), note: "Approximations from the common conversion tables; always confirm with the maker's size chart."});
});

tool("bill_split_weighted",
"Split a bill by weights (e.g. a manager pays double): each member's share is proportional to their weight, rounded to yen with the remainder adjusted on the first member so the shares sum exactly to the total.",
{ total_jpy: z.number().int().min(0), members: z.array(z.object({ name: z.string(), weight: z.number().positive()})).min(1)},
async (a) => {
const wsum = a.members.reduce((s, m) => s + m.weight, 0);
const shares = a.members.map((m) => ({ name: m.name, weight: m.weight, share_jpy: Math.floor(a.total_jpy * m.weight / wsum)}));
const remainder = a.total_jpy - shares.reduce((s, x) => s + x.share_jpy, 0);
shares[0].share_jpy += remainder;
return asText({ ok: true, total_jpy: a.total_jpy, shares});
});

tool("subscription_cost_summary",
"Summarize subscription costs: each item's price and billing cycle (monthly or yearly) converted to a monthly-equivalent and a yearly total, plus the combined totals.",
{ items: z.array(z.object({ name: z.string(), price_jpy: z.number().min(0), cycle: z.enum(["monthly", "yearly"])})).min(1)},
async ({ items}) => {
const rows = items.map((i) => ({ name: i.name, price_jpy: i.price_jpy, cycle: i.cycle, monthly_equiv_jpy: w3r2(i.cycle === "monthly"? i.price_jpy: i.price_jpy / 12), yearly_jpy: i.cycle === "monthly"? i.price_jpy * 12: i.price_jpy}));
return asText({ ok: true, items: rows, monthly_total_jpy: w3r2(rows.reduce((s, r) => s + r.monthly_equiv_jpy, 0)), yearly_total_jpy: rows.reduce((s, r) => s + r.yearly_jpy, 0)});
});

tool("display_size_calc",
"Display dimensions from a diagonal size in inches and an aspect ratio (e.g. '16:9'): width/height in inches and cm, and PPI when a pixel resolution is given.",
{ diagonal_inch: z.number().positive(), aspect: z.string().regex(/^\d+(\.\d+)?:\d+(\.\d+)?$/).default("16:9"), resolution_width_px: z.number().int().positive().optional()},
async (a) => {
const [aw, ah] = a.aspect.split(":").map(Number);
const f = Math.sqrt(aw * aw + ah * ah);
const wIn = a.diagonal_inch * aw / f, hIn = a.diagonal_inch * ah / f;
const out = { ok: true, width_inch: w3r2(wIn), height_inch: w3r2(hIn), width_cm: w3r2(wIn * 2.54), height_cm: w3r2(hIn * 2.54)};
if (a.resolution_width_px) out.ppi = w3r2(a.resolution_width_px / wIn);
return asText(out);
});

tool("print_size_calc",
"Maximum print size for an image at a target DPI: from pixel dimensions, the printable width/height in inches and cm, plus the megapixel count.",
{ width_px: z.number().int().positive(), height_px: z.number().int().positive(), dpi: z.number().positive().default(300)},
async (a) => {
const wIn = a.width_px / a.dpi, hIn = a.height_px / a.dpi;
return asText({ ok: true, megapixels: w3r2(a.width_px * a.height_px / 1e6), width_inch: w3r2(wIn), height_inch: w3r2(hIn), width_cm: w3r2(wIn * 2.54), height_cm: w3r2(hIn * 2.54)});
});

tool("recording_storage_estimate",
"How many days of security-camera / stream recording fit in a storage size: from a bitrate (Mbps), storage (GB, decimal), and recording hours per day (24 = continuous).",
{ bitrate_mbps: z.number().positive(), storage_gb: z.number().positive(), hours_per_day: z.number().positive().max(24).default(24)},
async (a) => {
const gbPerDay = a.bitrate_mbps / 8 * 3600 * a.hours_per_day / 1000;
return asText({ ok: true, gb_per_day: w3r2(gbPerDay), days: w3r2(a.storage_gb / gbPerDay), note: "Uses decimal GB (1 GB = 1000 MB) and the average bitrate; VBR footage varies."});
});


// ---------- Wave 1 chunk 4: finance / stats / geometry / units / text ----------
const w4r = (n, d = 6) => { const f = 10 ** d; return Math.round(n * f) / f; };
const w4r4 = (n) => Math.round(n * 10000) / 10000;

tool("roi_calc",
  "Return on investment: total ROI % from an initial and final value, plus the annualized return when the holding period in years is given.",
  { initial_value: z.number().positive(), final_value: z.number().min(0), years: z.number().positive().optional() },
  async (a) => {
    const roi = (a.final_value - a.initial_value) / a.initial_value * 100;
    const out = { ok: true, profit: w4r(a.final_value - a.initial_value, 2), roi_percent: w4r4(roi) };
    if (a.years) out.annualized_percent = w4r4(((a.final_value / a.initial_value) ** (1 / a.years) - 1) * 100);
    return asText(out);
  });

tool("cagr_calc",
  "Compound annual growth rate (CAGR) between a start value and an end value over a number of years, in percent.",
  { start_value: z.number().positive(), end_value: z.number().positive(), years: z.number().positive() },
  async (a) => asText({ ok: true, cagr_percent: w4r4(((a.end_value / a.start_value) ** (1 / a.years) - 1) * 100) }));

tool("breakeven_calc",
  "Break-even point for a product: fixed costs divided by the per-unit contribution margin (price - variable cost). Returns the break-even units and sales revenue.",
  { fixed_costs_jpy: z.number().min(0), price_per_unit_jpy: z.number().positive(), variable_cost_per_unit_jpy: z.number().min(0) },
  async (a) => {
    const margin = a.price_per_unit_jpy - a.variable_cost_per_unit_jpy;
    if (margin <= 0) return asText({ ok: false, error: "price must exceed the variable cost per unit, otherwise no break-even point exists" });
    const units = Math.ceil(a.fixed_costs_jpy / margin);
    return asText({ ok: true, contribution_margin_jpy: margin, breakeven_units: units, breakeven_revenue_jpy: units * a.price_per_unit_jpy });
  });

tool("margin_markup_calc",
  "Profit, gross margin % (profit as a share of the selling price) and markup % (profit as a share of the cost) from a cost and a selling price. The two percentages are often confused; this returns both.",
  { cost_jpy: z.number().positive(), price_jpy: z.number().min(0) },
  async (a) => {
    const profit = a.price_jpy - a.cost_jpy;
    return asText({ ok: true, profit_jpy: profit, margin_percent: a.price_jpy ? w4r4(profit / a.price_jpy * 100) : null, markup_percent: w4r4(profit / a.cost_jpy * 100) });
  });

tool("simple_interest_calc",
  "Simple (non-compounding) interest: interest and final amount for a principal, annual rate %, and years. For compound growth use compound_calc.",
  { principal: z.number().min(0), annual_rate_percent: z.number().min(0), years: z.number().positive() },
  async (a) => {
    const interest = a.principal * a.annual_rate_percent / 100 * a.years;
    return asText({ ok: true, interest_jpy: Math.round(interest), final_amount_jpy: Math.round(a.principal + interest) });
  });

tool("odds_convert",
  "Convert between a probability (0-1) and decimal odds (e.g. probability 0.25 <-> odds 4.0). Give exactly one of probability / decimal_odds.",
  { probability: z.number().min(0).max(1).optional(), decimal_odds: z.number().min(1).optional() },
  async (a) => {
    if ((a.probability == null) === (a.decimal_odds == null)) return asText({ ok: false, error: "give exactly one of probability / decimal_odds" });
    if (a.probability != null) {
      if (a.probability === 0) return asText({ ok: false, error: "probability 0 has no finite odds" });
      return asText({ ok: true, probability: a.probability, decimal_odds: w4r4(1 / a.probability), implied_losing_probability: w4r4(1 - a.probability) });
    }
    return asText({ ok: true, probability: w4r4(1 / a.decimal_odds), decimal_odds: a.decimal_odds });
  });

function w4Phi(z) { // standard normal CDF via erf approximation
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const p = 1 - Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * poly;
  return z >= 0 ? p : 1 - p;
}
tool("z_score_calc",
  "Z-score of a value within a normal distribution (mean, standard deviation): how many SDs from the mean, and the approximate percentile (normal CDF).",
  { value: z.number(), mean: z.number(), stddev: z.number().positive() },
  async (a) => {
    const z = (a.value - a.mean) / a.stddev;
    return asText({ ok: true, z_score: w4r4(z), percentile: Math.round(w4Phi(z) * 10000) / 100 });
  });

tool("weighted_average",
  "Weighted average of values with weights (e.g. grades weighted by credits). Returns the weighted mean and the weight total.",
  { values: z.array(z.number()).min(1), weights: z.array(z.number().min(0)).min(1) },
  async (a) => {
    if (a.values.length !== a.weights.length) return asText({ ok: false, error: "values and weights must have the same length" });
    const ws = a.weights.reduce((s, v) => s + v, 0);
    if (ws === 0) return asText({ ok: false, error: "weights must not all be zero" });
    return asText({ ok: true, weighted_average: w4r(a.values.reduce((s, v, i) => s + v * a.weights[i], 0) / ws), weight_total: ws });
  });

tool("geometric_mean",
  "Geometric mean of positive values (the right average for growth rates and ratios), with the arithmetic mean for comparison.",
  { values: z.array(z.number().positive()).min(1) },
  async (a) => {
    const gm = Math.exp(a.values.reduce((s, v) => s + Math.log(v), 0) / a.values.length);
    return asText({ ok: true, geometric_mean: w4r(gm), arithmetic_mean: w4r(a.values.reduce((s, v) => s + v, 0) / a.values.length) });
  });

tool("sector_calc",
  "Circle sector values from radius and the central angle in degrees: arc length, sector area, and chord length.",
  { radius: z.number().min(0), angle_deg: z.number().min(0).max(360) },
  async (a) => {
    const rad = a.angle_deg * Math.PI / 180;
    return asText({ ok: true, arc_length: w4r4(a.radius * rad), sector_area: w4r4(0.5 * a.radius * a.radius * rad), chord_length: w4r4(2 * a.radius * Math.sin(rad / 2)) });
  });

tool("regular_polygon_calc",
  "Regular polygon values from the number of sides and the side length: perimeter, apothem, area, and interior angle.",
  { sides: z.number().int().min(3).max(100), side_length: z.number().positive() },
  async (a) => {
    const apothem = a.side_length / (2 * Math.tan(Math.PI / a.sides));
    return asText({ ok: true, perimeter: w4r4(a.sides * a.side_length), apothem: w4r4(apothem), area: w4r4(0.5 * a.sides * a.side_length * apothem), interior_angle_deg: w4r4((a.sides - 2) * 180 / a.sides) });
  });

tool("distance_points",
  "Distance between two points (x1,y1) and (x2,y2), their midpoint, and the slope of the line through them (null when vertical).",
  { x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number() },
  async (a) => asText({ ok: true, distance: w4r(Math.hypot(a.x2 - a.x1, a.y2 - a.y1)), midpoint: { x: w4r((a.x1 + a.x2) / 2), y: w4r((a.y1 + a.y2) / 2) }, slope: a.x2 === a.x1 ? null : w4r((a.y2 - a.y1) / (a.x2 - a.x1)) }));

tool("baker_percent_calc",
  "Baker's percentages: every ingredient expressed as a percentage of the flour weight (flour = 100%), plus the total dough weight. The standard notation for bread recipes.",
  { flour_g: z.number().positive(), ingredients: z.array(z.object({ name: z.string().describe("Ingredient name (flour itself is not included)."), weight_g: z.number().min(0).describe("Ingredient weight in grams.") })).min(1) },
  async (a) => {
    const rows = a.ingredients.map((i) => ({ name: i.name, weight_g: i.weight_g, percent_of_flour: Math.round(i.weight_g / a.flour_g * 10000) / 100 }));
    return asText({ ok: true, flour_g: a.flour_g, ingredients: rows, total_dough_g: a.flour_g + a.ingredients.reduce((s, i) => s + i.weight_g, 0) });
  });

tool("paint_coverage_calc",
  "Paint needed for an area: litres required from the area, number of coats, and the paint's coverage (m2 per litre), plus how many cans of a given size to buy.",
  { area_m2: z.number().positive(), coats: z.number().int().min(1).default(2), coverage_m2_per_liter: z.number().positive().default(10), can_size_liters: z.number().positive().default(4) },
  async (a) => {
    const liters = a.area_m2 * a.coats / a.coverage_m2_per_liter;
    return asText({ ok: true, liters_needed: Math.round(liters * 100) / 100, cans_needed: Math.ceil(liters / a.can_size_liters), can_size_liters: a.can_size_liters });
  });

const PRESSURE_PA = { pa: 1, hpa: 100, kpa: 1000, mpa: 1e6, bar: 1e5, atm: 101325, psi: 6894.757, mmhg: 133.322 };
tool("pressure_convert",
  "Convert pressure between Pa, hPa, kPa, MPa, bar, atm, psi and mmHg.",
  { value: z.number(), from: z.string(), to: z.string() },
  async ({ value, from, to }) => {
    const f = PRESSURE_PA[from.toLowerCase()], t = PRESSURE_PA[to.toLowerCase()];
    if (f == null || t == null) return asText({ ok: false, error: "unknown unit", supported: Object.keys(PRESSURE_PA) });
    return asText({ ok: true, result: w4r4(value * f / t), from: from.toLowerCase(), to: to.toLowerCase() });
  });

const SPEED_MS = { ms: 1, kmh: 1 / 3.6, mph: 0.44704, knot: 0.514444, fts: 0.3048 };
tool("speed_convert",
  "Convert speed between m/s, km/h, mph, knots and ft/s.",
  { value: z.number(), from: z.string(), to: z.string() },
  async ({ value, from, to }) => {
    const f = SPEED_MS[from.toLowerCase()], t = SPEED_MS[to.toLowerCase()];
    if (f == null || t == null) return asText({ ok: false, error: "unknown unit", supported: Object.keys(SPEED_MS) });
    return asText({ ok: true, result: w4r4(value * f / t), from: from.toLowerCase(), to: to.toLowerCase() });
  });

const ENERGY_J = { j: 1, kj: 1000, cal: 4.184, kcal: 4184, wh: 3600, kwh: 3600000, btu: 1055.056 };
tool("energy_convert",
  "Convert energy between joules (J, kJ), calories (cal, kcal), watt-hours (Wh, kWh) and BTU.",
  { value: z.number(), from: z.string(), to: z.string() },
  async ({ value, from, to }) => {
    const f = ENERGY_J[from.toLowerCase()], t = ENERGY_J[to.toLowerCase()];
    if (f == null || t == null) return asText({ ok: false, error: "unknown unit", supported: Object.keys(ENERGY_J) });
    return asText({ ok: true, result: w4r4(value * f / t), from: from.toLowerCase(), to: to.toLowerCase() });
  });

tool("char_frequency",
  "Count how often each character occurs in a text (including spaces and Japanese characters), sorted by count then character. word_frequency counts words; this counts characters.",
  { text: z.string().min(1), limit: z.number().int().min(1).max(200).default(20) },
  async ({ text, limit }) => {
    const counts = new Map();
    for (const ch of text) counts.set(ch, (counts.get(ch) || 0) + 1);
    const frequencies = [...counts.entries()].map(([char, count]) => ({ char, count })).sort((x, y) => y.count - x.count || (x.char < y.char ? -1 : 1)).slice(0, limit);
    return asText({ ok: true, total_chars: [...text].length, unique_chars: counts.size, frequencies });
  });

tool("text_remove_accents",
  "Remove accent marks / diacritics from text (cafe with an acute accent becomes cafe) by Unicode NFD decomposition and stripping combining marks. Japanese dakuten are also separated by NFD and stripped, so use it only for Latin-script text.",
  { text: z.string() },
  async ({ text }) => asText({ ok: true, result: text.normalize("NFD").replace(/[̀-ͯ]/g, "") }));

tool("unicode_normalize_text",
  "Apply a Unicode normalization form (NFC, NFD, NFKC or NFKD) to a text and report the result and the character-count change. NFKC folds compatibility characters such as half-width katakana and full-width digits.",
  { text: z.string(), form: z.enum(["NFC", "NFD", "NFKC", "NFKD"]).default("NFKC") },
  async ({ text, form }) => {
    const out = text.normalize(form);
    return asText({ ok: true, form, result: out, chars_before: [...text].length, chars_after: [...out].length });
  });

tool("word_wrap_text",
  "Wrap text to a maximum line width (in characters), breaking at spaces; words longer than the width are kept on their own line unbroken.",
  { text: z.string().min(1), width: z.number().int().min(1).max(500).default(80) },
  async ({ text, width }) => {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = []; let cur = "";
    for (const w of words) {
      if (!cur) cur = w;
      else if ([...cur].length + 1 + [...w].length <= width) cur += " " + w;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return asText({ ok: true, result: lines.join("\n"), lines: lines.length });
  });

tool("acronym_make",
  "Make an acronym from a phrase: the first letter of each word, uppercased (optionally keeping digits and skipping small stop words like 'of', 'the', 'and').",
  { text: z.string().min(1), skip_stop_words: z.boolean().default(true) },
  async ({ text, skip_stop_words }) => {
    const STOP = new Set(["of", "the", "and", "a", "an", "in", "on", "for", "to"]);
    const words = text.split(/[\s-]+/).filter(Boolean);
    const letters = words.filter((w) => !(skip_stop_words && STOP.has(w.toLowerCase()))).map((w) => [...w][0].toUpperCase());
    return asText({ ok: true, acronym: letters.join(""), words_used: letters.length });
  });

tool("http_headers_parse",
  "Parse a raw HTTP header block (as copied from dev tools or a curl dump) into an object. Repeated headers become arrays. A leading status line (HTTP/1.1 200 OK) is reported separately.",
  { text: z.string().min(1) },
  async ({ text }) => {
    const headers = {}; let status = null;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (/^HTTP\/\d/.test(line)) { status = line; continue; }
      const i = line.indexOf(":");
      if (i < 1) continue;
      const key = line.slice(0, i).trim(), val = line.slice(i + 1).trim();
      if (key in headers) headers[key] = Array.isArray(headers[key]) ? [...headers[key], val] : [headers[key], val];
      else headers[key] = val;
    }
    return asText({ ok: true, status, headers, count: Object.keys(headers).length });
  });

tool("json_diff_paths",
  "Structural diff of two JSON documents: the list of paths that were added, removed, or changed (with old and new values), instead of a line-based text diff.",
  { a: z.string().min(1), b: z.string().min(1) },
  async ({ a, b }) => {
    let da, db;
    try { da = JSON.parse(a); db = JSON.parse(b); } catch (e) { return asText({ ok: false, error: String(e.message || e) }); }
    const changes = [];
    const walk = (x, y, path) => {
      if (JSON.stringify(x) === JSON.stringify(y)) return;
      const bothObj = x && y && typeof x === "object" && typeof y === "object" && Array.isArray(x) === Array.isArray(y);
      if (!bothObj) { changes.push({ path: path || "(root)", type: "changed", old_value: x, new_value: y }); return; }
      const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
      for (const k of keys) {
        const p = Array.isArray(x) ? `${path}[${k}]` : (path ? `${path}.${k}` : k);
        if (!(k in x)) changes.push({ path: p, type: "added", new_value: y[k] });
        else if (!(k in y)) changes.push({ path: p, type: "removed", old_value: x[k] });
        else walk(x[k], y[k], p);
      }
    };
    walk(da, db, "");
    return asText({ ok: true, identical: changes.length === 0, change_count: changes.length, changes });
  });

tool("csv_transpose",
  "Transpose CSV text: rows become columns and columns become rows (missing cells become empty strings).",
  { csv_text: z.string().min(1) },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (!rows.length) return asText({ ok: false, error: "no rows parsed" });
    const w = Math.max(...rows.map((r) => r.length));
    const out = [];
    for (let c = 0; c < w; c++) out.push(rows.map((r) => r[c] ?? ""));
    return asText({ ok: true, csv: toCsv(out) });
  });

tool("vo2max_cooper_estimate",
  "Estimate VO2max from a Cooper 12-minute run: VO2max = (distance_m - 504.9) / 44.73 (ml/kg/min).",
  { distance_m: z.number().min(600) },
  async ({ distance_m }) => asText({ ok: true, vo2max: Math.round((distance_m - 504.9) / 44.73 * 100) / 100, note: "Cooper's formula estimate; lab measurement and other protocols (e.g. 1.5-mile run) differ." }));

tool("coffee_ratio_calc",
  "Coffee brewing ratio math: from coffee grounds and a ratio (1:N) get the water amount, or from water and a ratio get the grounds. Give exactly one of coffee_g / water_ml.",
  { coffee_g: z.number().positive().optional(), water_ml: z.number().positive().optional(), ratio: z.number().positive().default(15) },
  async (a) => {
    if ((a.coffee_g == null) === (a.water_ml == null)) return asText({ ok: false, error: "give exactly one of coffee_g / water_ml" });
    if (a.coffee_g != null) return asText({ ok: true, coffee_g: a.coffee_g, ratio: a.ratio, water_ml: Math.round(a.coffee_g * a.ratio * 10) / 10 });
    return asText({ ok: true, coffee_g: Math.round(a.water_ml / a.ratio * 10) / 10, ratio: a.ratio, water_ml: a.water_ml });
  });


// ---------- Wave 1 chunk 5: validators / weather / finance / math ----------
const w5r = (n, d = 6) => { const f = 10 ** d; return Math.round(n * f) / f; };
const w5r2 = (n) => Math.round(n * 100) / 100;
const w5r4 = (n) => Math.round(n * 10000) / 10000;

tool("isbn_validate",
  "Validate an ISBN-10 or ISBN-13 by its check digit (hyphens are ignored). Format/checksum only; it does not look the book up.",
  { isbn: z.string().min(10) },
  async ({ isbn }) => {
    const s = isbn.replace(/[-\s]/g, "").toUpperCase();
    if (/^\d{13}$/.test(s)) {
      const sum = [...s.slice(0, 12)].reduce((acc, d, i) => acc + Number(d) * (i % 2 ? 3 : 1), 0);
      const check = (10 - sum % 10) % 10;
      return asText({ ok: true, type: "ISBN-13", valid: check === Number(s[12]), check_digit_expected: check });
    }
    if (/^\d{9}[\dX]$/.test(s)) {
      const sum = [...s.slice(0, 9)].reduce((acc, d, i) => acc + Number(d) * (10 - i), 0);
      const check = (11 - sum % 11) % 11;
      const expected = check === 10 ? "X" : String(check);
      return asText({ ok: true, type: "ISBN-10", valid: expected === s[9], check_digit_expected: expected });
    }
    return asText({ ok: true, valid: false, type: null, error: "not 10 or 13 digits after removing hyphens" });
  });

tool("luhn_check",
  "Validate a number string with the Luhn checksum (used by card numbers and some IDs). Checksum only: a valid result does not mean a card is real or chargeable.",
  { number: z.string().min(2) },
  async ({ number }) => {
    const s = number.replace(/[\s-]/g, "");
    if (!/^\d+$/.test(s)) return asText({ ok: false, error: "digits only (spaces and hyphens are stripped)" });
    let sum = 0;
    [...s].reverse().forEach((d, i) => { let v = Number(d); if (i % 2 === 1) { v *= 2; if (v > 9) v -= 9; } sum += v; });
    return asText({ ok: true, valid: sum % 10 === 0, digits: s.length });
  });

tool("dew_point_calc",
  "Dew point from air temperature and relative humidity (Magnus formula): the temperature at which condensation starts. Useful for condensation (結露) risk checks.",
  { temp_c: z.number().min(-50).max(60), humidity_percent: z.number().min(1).max(100) },
  async (a) => {
    const alpha = (17.27 * a.temp_c) / (237.7 + a.temp_c) + Math.log(a.humidity_percent / 100);
    const dew = 237.7 * alpha / (17.27 - alpha);
    return asText({ ok: true, dew_point_c: w5r2(dew), spread_c: w5r2(a.temp_c - dew), condensation_risk: a.temp_c - dew <= 2.5 ? "high (surfaces near air temperature will condense)" : a.temp_c - dew <= 5 ? "moderate" : "low" });
  });

tool("weather_feels_like",
  "Feels-like temperature: mode 'wind_chill' (Environment Canada formula, for cold + wind) or 'heat_index' (Rothfusz regression, for heat + humidity). Wind speed is in m/s, humidity in %.",
  { temp_c: z.number().min(-60).max(60), mode: z.enum(["wind_chill", "heat_index"]), wind_speed_ms: z.number().min(0).default(0), humidity_percent: z.number().min(0).max(100).default(50) },
  async (a) => {
    if (a.mode === "wind_chill") {
      const v = a.wind_speed_ms * 3.6;
      const wc = 13.12 + 0.6215 * a.temp_c - 11.37 * Math.pow(v, 0.16) + 0.3965 * a.temp_c * Math.pow(v, 0.16);
      return asText({ ok: true, mode: a.mode, feels_like_c: w5r2(wc), note: "Wind chill is defined for temperatures at or below about 10C and wind above about 1.3 m/s." });
    }
    const T = a.temp_c * 9 / 5 + 32, R = a.humidity_percent;
    const hiF = -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R - 0.00683783 * T * T - 0.05481717 * R * R + 0.00122874 * T * T * R + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
    return asText({ ok: true, mode: a.mode, feels_like_c: w5r2((hiF - 32) * 5 / 9), note: "Heat index is defined for hot conditions (about 27C and above)." });
  });

tool("npv_calc",
  "Net present value of a series of cash flows (the first entry is usually the initial investment at time 0) discounted at a per-period rate in percent, plus the undiscounted total.",
  { cashflows: z.array(z.number()).min(1), discount_rate_percent: z.number().min(-99) },
  async (a) => {
    const r = a.discount_rate_percent / 100;
    const npv = a.cashflows.reduce((s, cf, t) => s + cf / Math.pow(1 + r, t), 0);
    return asText({ ok: true, npv: w5r2(npv), undiscounted_total: w5r2(a.cashflows.reduce((s, v) => s + v, 0)), profitable_at_this_rate: npv > 0 });
  });

tool("triangle_angles",
  "Angles of a triangle from its three side lengths (law of cosines), in degrees. triangle_area gives the area from the same inputs; this gives the angles.",
  { a: z.number().positive(), b: z.number().positive(), c: z.number().positive() },
  async ({ a, b, c }) => {
    if (a + b <= c || a + c <= b || b + c <= a) return asText({ ok: false, error: "not a valid triangle (triangle inequality)" });
    const ang = (x, y, z) => Math.acos(Math.min(1, Math.max(-1, (y * y + z * z - x * x) / (2 * y * z)))) * 180 / Math.PI;
    return asText({ ok: true, angle_opposite_a_deg: w5r4(ang(a, b, c)), angle_opposite_b_deg: w5r4(ang(b, a, c)), angle_opposite_c_deg: w5r4(ang(c, a, b)) });
  });

tool("dice_sum_probability",
  "Exact probability of rolling a target sum (or a sum at least / at most the target) with N dice of S sides, computed by exact counting (not simulation). dice_roll rolls dice; this gives the odds.",
  { dice: z.number().int().min(1).max(20), sides: z.number().int().min(2).max(100).default(6), target: z.number().int().min(1), mode: z.enum(["exactly", "at_least", "at_most"]).default("exactly") },
  async (a) => {
    let dist = new Map([[0, 1]]);
    for (let d = 0; d < a.dice; d++) {
      const next = new Map();
      for (const [sum, count] of dist) for (let face = 1; face <= a.sides; face++) next.set(sum + face, (next.get(sum + face) || 0) + count);
      dist = next;
    }
    const total = a.sides ** a.dice;
    let favorable = 0;
    for (const [sum, count] of dist) {
      if (a.mode === "exactly" && sum === a.target) favorable += count;
      if (a.mode === "at_least" && sum >= a.target) favorable += count;
      if (a.mode === "at_most" && sum <= a.target) favorable += count;
    }
    return asText({ ok: true, probability: w5r(favorable / total), favorable_outcomes: favorable, total_outcomes: total });
  });

tool("log_calc",
  "Logarithms of a positive value: natural log, log10, log2, and the log in a custom base when given.",
  { value: z.number().positive(), base: z.number().positive().optional() },
  async (a) => {
    const out = { ok: true, ln: w5r(Math.log(a.value)), log10: w5r(Math.log10(a.value)), log2: w5r(Math.log2(a.value)) };
    if (a.base != null && a.base !== 1) out["log_base_" + a.base] = w5r(Math.log(a.value) / Math.log(a.base));
    return asText(out);
  });

tool("prime_list",
  "List all prime numbers up to a limit (sieve of Eratosthenes) with their count. prime_factor analyzes one number; this enumerates primes in a range.",
  { limit: z.number().int().min(2).max(100000) },
  async ({ limit }) => {
    const sieve = new Uint8Array(limit + 1).fill(1); sieve[0] = 0; sieve[1] = 0;
    for (let i = 2; i * i <= limit; i++) if (sieve[i]) for (let j = i * i; j <= limit; j += i) sieve[j] = 0;
    const primes = []; for (let i = 2; i <= limit; i++) if (sieve[i]) primes.push(i);
    return asText({ ok: true, count: primes.length, primes });
  });

tool("fibonacci_sequence",
  "The first N Fibonacci numbers (starting 0, 1) as an exact sequence (values beyond 78 terms exceed the safe integer range and are returned as strings).",
  { count: z.number().int().min(1).max(200) },
  async ({ count }) => {
    let a = 0n, b = 1n; const seq = [];
    for (let i = 0; i < count; i++) { seq.push(a.toString()); const t = a + b; a = b; b = t; }
    return asText({ ok: true, count, sequence: seq, last: seq[seq.length - 1] });
  });

tool("kazoe_age_calc",
  "Japanese traditional age reckoning: 数え年 (kazoe: 1 at birth, +1 every New Year) alongside the modern full age (満年齢) for a birth date on a reference date.",
  { birth_date: dateRe, on_date: dateRe.optional() },
  async ({ birth_date, on_date }) => {
    const on = on_date || new Date().toISOString().slice(0, 10);
    const [by, bm, bd] = birth_date.split("-").map(Number);
    const [oy, om, od] = on.split("-").map(Number);
    let man = oy - by; if (om < bm || (om === bm && od < bd)) man--;
    return asText({ ok: true, full_age: man, kazoe_age: oy - by + 1, note: "Kazoe age was the official system until 1950 and is still used for traditional observances (e.g. 七五三, 厄年)." });
  });

tool("loan_principal_from_payment",
  "Reverse loan calculation: the principal you can borrow for a given monthly payment, annual rate %, and term in years (equal payments). loan_calc goes the other way (principal -> payment).",
  { monthly_payment: z.number().positive(), annual_rate_percent: z.number().min(0), years: z.number().int().min(1).max(50) },
  async (a) => {
    const n = a.years * 12, r = a.annual_rate_percent / 100 / 12;
    const principal = r === 0 ? a.monthly_payment * n : a.monthly_payment * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
    return asText({ ok: true, principal_jpy: Math.round(principal), total_payment_jpy: Math.round(a.monthly_payment * n), total_interest_jpy: Math.round(a.monthly_payment * n - principal) });
  });

tool("rhombus_calc",
  "Rhombus values from its two diagonals: area, side length, and perimeter.",
  { diagonal_a: z.number().positive(), diagonal_b: z.number().positive() },
  async (a) => {
    const side = Math.hypot(a.diagonal_a / 2, a.diagonal_b / 2);
    return asText({ ok: true, area: w5r4(a.diagonal_a * a.diagonal_b / 2), side: w5r4(side), perimeter: w5r4(4 * side) });
  });

tool("mad_calc",
  "Median absolute deviation (MAD) of a series: the median of the absolute deviations from the median. A robust spread measure that outliers barely move (unlike standard deviation).",
  { values: z.array(z.number()).min(1) },
  async ({ values }) => {
    const sorted = [...values].sort((x, y) => x - y);
    const med = (arr) => arr.length % 2 ? arr[Math.floor(arr.length / 2)] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2;
    const median = med(sorted);
    const deviations = values.map((v) => Math.abs(v - median)).sort((x, y) => x - y);
    return asText({ ok: true, median: w5r(median), mad: w5r(med(deviations)) });
  });

tool("csv_to_markdown_table",
  "Convert CSV text to a GitHub-flavored Markdown table (first row becomes the header). markdown_table converts JSON; this one takes CSV directly.",
  { csv_text: z.string().min(1) },
  async ({ csv_text }) => {
    const rows = parseCsv(csv_text);
    if (!rows.length) return asText({ ok: false, error: "no rows parsed" });
    const esc = (v) => String(v).replace(/\|/g, "\\|");
    const head = rows[0];
    const lines = ["| " + head.map(esc).join(" | ") + " |", "| " + head.map(() => "---").join(" | ") + " |", ...rows.slice(1).map((r) => "| " + head.map((_, i) => esc(r[i] ?? "")).join(" | ") + " |")];
    return asText({ ok: true, markdown: lines.join("\n") });
  });

tool("point_reward_calc",
  "Loyalty point economics: points earned on a purchase (amount x earn rate), their cash value at a yen-per-point rate, and the effective return percentage.",
  { amount_jpy: z.number().min(0), earn_rate_percent: z.number().min(0), yen_per_point: z.number().positive().default(1) },
  async (a) => {
    const points = Math.floor(a.amount_jpy * a.earn_rate_percent / 100);
    const value = points * a.yen_per_point;
    return asText({ ok: true, points, value_jpy: value, effective_return_percent: a.amount_jpy ? w5r4(value / a.amount_jpy * 100) : 0 });
  });

tool("battery_runtime_calc",
  "Battery runtime estimate: usable energy (capacity in Wh, or mAh x voltage) times an efficiency factor, divided by the load in watts. For power banks, UPS units, and portable power stations.",
  { capacity_wh: z.number().positive().optional(), capacity_mah: z.number().positive().optional(), voltage: z.number().positive().optional(), load_w: z.number().positive(), efficiency_percent: z.number().min(1).max(100).default(85) },
  async (a) => {
    let wh = a.capacity_wh;
    if (wh == null) {
      if (a.capacity_mah == null || a.voltage == null) return asText({ ok: false, error: "give capacity_wh, or capacity_mah + voltage" });
      wh = a.capacity_mah / 1000 * a.voltage;
    }
    const hours = wh * (a.efficiency_percent / 100) / a.load_w;
    return asText({ ok: true, capacity_wh: w5r2(wh), runtime_hours: w5r2(hours), runtime_minutes: Math.round(hours * 60) });
  });


tool(
  "pricing",
  "Pricing and usage model for this server: what is free, what is paid, and how agents pay (x402 pay-per-call).",
  {},
  async () => asText(PRICING),
);



}