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
eq(pricing.version, "0.5.0", "pricing version");

// v0.4.0 web + engineer + general tools
const jf = await call("json_format", { text: '{"a":1}' });
eq(jf.valid, true, "json_format valid");
const ht = await call("hash_text", { text: "abc", algorithm: "sha256" });
eq(ht.hex, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", "sha256 abc");
const te = await call("text_encode", { text: "hello", format: "base64", action: "encode" });
eq(te.output, "aGVsbG8=", "base64 hello");
const cn = await call("cron_next", { expression: "0 9 * * 1", count: 3 });
eq(cn.next.length, 3, "cron_next count");
const uc = await call("unit_convert", { value: 1, from: "mile", to: "km" });
eq(uc.result, 1.609344, "mile->km");
const uc2 = await call("unit_convert", { value: 10, from: "tsubo", to: "m2" });
eq(uc2.result, 33.05785, "tsubo->m2");
const tx = await call("tax_calc", { amount: 1000, mode: "add_tax", tax_rate: "10" });
eq(tx.tax_included, 1100, "tax add 10%");
const ln = await call("loan_calc", { principal: 35000000, annual_rate_percent: 1, years: 35 });
if (!(ln.monthly_payment > 98000 && ln.monthly_payment < 99500)) throw new Error("loan monthly out of range: " + ln.monthly_payment);
const sv = await call("semver_check", { version: "1.4.2", range: "^1.2.0" });
eq(sv.satisfies, true, "semver caret");
const dd = await call("date_diff", { from: "2026-12-25", to: "2026-12-28" });
eq(dd.days, 3, "date_diff days");
const cc = await call("char_count", { text: "あいうえお" });
eq(cc.chars_total, 5, "char_count");
const jw = await call("jwt_decode", { token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.c2ln" });
eq(jw.payload.sub, "1234567890", "jwt sub");
const hm = await call("html_to_markdown", { html: "<h1>Hi</h1><p>a <b>bold</b></p>" });
if (!hm.markdown.includes("# Hi") || !hm.markdown.includes("**bold**")) throw new Error("html_to_markdown mismatch: " + hm.markdown);
const uf = await call("url_fetch", { url: "https://example.com", max_chars: 2000 });
if (!uf.ok && uf.error === "fetch failed") console.log("NOTE: url_fetch skipped (sandbox network); verified live after deploy");
else eq(uf.ok, true, "url_fetch ok");

// v0.5.0 batch: text / dev / finance / Japan-life
const tt = await call("text_transform", { text: "ＡＢＣあ", mode: "to_halfwidth" });
eq(tt.result, "ABCあ", "text_transform halfwidth");
const tt2 = await call("text_transform", { text: "あ", mode: "to_katakana" });
eq(tt2.result, "ア", "text_transform katakana");
const rk = await call("romaji_convert", { text: "toukyou" });
eq(rk.result, "とうきょう", "romaji to kana");
const rk2 = await call("romaji_convert", { text: "すし" });
eq(rk2.result, "sushi", "romaji to romaji");
const tl = await call("text_lines", { text: "b\na", op: "sort_asc" });
eq(tl.result, "a\nb", "text_lines sort");
const rn = await call("roman_numeral", { value: "2026" });
eq(rn.roman, "MMXXVI", "roman to");
const rn2 = await call("roman_numeral", { value: "XLII" });
eq(rn2.value, 42, "roman from");
const col = await call("color_convert", { value: "#FF0000" });
eq(col.hsl, "hsl(0, 100%, 50%)", "color hsl");
const bs = await call("byte_size", { bytes: 1048576 });
eq(bs.MB, 1, "byte_size MB");
const hs = await call("http_status", { code: 402 });
eq(hs.name, "Payment Required", "http_status 402");
const mm = await call("mime_lookup", { query: "photo.JPG" });
eq(mm.mime, "image/jpeg", "mime jpg");
const cidr = await call("cidr_calc", { cidr: "192.168.1.10/24" });
eq(cidr.network, "192.168.1.0", "cidr network");
eq(cidr.usable_hosts, 254, "cidr hosts");
const chm = await call("chmod_calc", { value: "755" });
eq(chm.symbolic, "rwxr-xr-x", "chmod 755");
const tzc = await call("timezone_convert", { datetime: "2026-12-07 12:00", from_zone: "Asia/Tokyo", to_zones: ["UTC"] });
eq(tzc.results.UTC, "2026-12-07 03:00", "tz tokyo->utc");
const jq = await call("json_query", { json_text: '{"a":{"b":[1,2,3]}}', path: "a.b.1" });
eq(jq.value, 2, "json_query path");
const c2j = await call("csv_to_json", { csv_text: "a,b\n1,2" });
eq(c2j.data[0].a, 1, "csv_to_json");
const mdt = await call("markdown_table", { json_text: '[{"a":1,"b":2}]' });
if (!mdt.markdown.includes("| a | b |")) throw new Error("markdown_table header");
const up = await call("url_parse", { url: "https://example.com/p?q=1" });
eq(up.host, "example.com", "url_parse host");
eq(up.query.q, "1", "url_parse query");
const uap = await call("user_agent_parse", { ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36" });
eq(uap.browser, "Chrome", "ua browser");
const comp = await call("compound_calc", { principal: 10000, monthly: 0, annual_rate_percent: 12, years: 1 });
eq(comp.future_value, 11268, "compound 1y");
const sal = await call("salary_convert", { hourly: 1200, hours_per_day: 8, days_per_month: 20, bonus_months: 0 });
eq(sal.monthly, 192000, "salary monthly");
eq(sal.annual, 2304000, "salary annual");
const th = await call("jp_takehome", { annual_salary: 5000000, age: 30 });
if (!(th.takehome_annual > 3700000 && th.takehome_annual < 4300000)) throw new Error("jp_takehome out of range: " + th.takehome_annual);
if (!(th.furusato_limit_approx > 2000 && th.furusato_limit_approx < 200000)) throw new Error("furusato out of range: " + th.furusato_limit_approx);
const trc = await call("jp_tax_rate_check", { category: "food_drink", takeout: true });
eq(trc.rate_percent, 8, "tax rate takeout");
const trc2 = await call("jp_tax_rate_check", { category: "alcohol" });
eq(trc2.rate_percent, 10, "tax rate alcohol");
const ot = await call("overtime_calc", { monthly_salary: 320000, scheduled_hours_per_month: 160, overtime_hours: 10 });
eq(ot.overtime_pay_total, 25000, "overtime pay");
const ag = await call("age_calc", { birthdate: "2000-04-01", on: "2026-12-07" });
eq(ag.age, 26, "age");
eq(ag.school_entry_year, 2006, "school entry Apr1 rule");
eq(ag.chinese_zodiac, "辰", "eto 2000");
eq(ag.star_sign, "牡羊座", "star sign Apr 1");
const bm2 = await call("body_metrics", { height_cm: 170, weight_kg: 65 });
eq(bm2.bmi, 22.49, "bmi");
const pf = await call("phone_format_jp", { number: "09012345678" });
eq(pf.formatted, "090-1234-5678", "phone format");
eq(pf.kind, "mobile", "phone kind");
const ck = await call("cooking_convert", { ingredient: "小麦粉", amount: 1, from: "tbsp" });
eq(ck.grams, 9, "cooking flour tbsp");
const okj = await call("omikuji", { seed: 42 });
if (!["大吉","中吉","小吉","吉","末吉","凶","大凶"].includes(okj.fortune)) throw new Error("omikuji value");
const rt = await call("random_tool", { mode: "dice", count: 3, sides: 6, seed: 1 });
eq(rt.rolls.length, 3, "dice count");
if (rt.rolls.some((r) => r < 1 || r > 6)) throw new Error("dice range");
const pw = await call("password_gen", { length: 12, count: 1 });
eq(pw.passwords[0].length, 12, "password length");

console.log("\nSMOKE PASS");
await client.close();
process.exit(0);
