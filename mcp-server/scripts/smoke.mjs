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
eq(pricing.version, "0.13.0", "pricing version");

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

// v0.6.0 batch: demand-backed + expansion to 100 free tools
const pg = await call("jp_procedure_guide", { query: "転入" });
eq(pg.name, "転入届", "procedure tennyu");
if (!pg.deadline.includes("14日")) throw new Error("procedure deadline");
const fcp = await call("file_classify_plan", { files: ["a.jpg", "b.mp3", "c.pdf", "d.zip"] });
eq(fcp.plan[0].folder, "images", "classify image");
eq(fcp.plan[2].folder, "documents", "classify pdf");
const bc = await call("base_convert", { value: "255", from_base: 10, to_base: 16 });
eq(bc.result, "ff", "base 255->ff");
const bc2 = await call("base_convert", { value: "ff", from_base: 16, to_base: 10 });
eq(bc2.result, "255", "base ff->255");
const hx = await call("hex_encode", { text: "AB", mode: "to_hex" });
eq(hx.result, "4142", "hex AB");
const he = await call("html_escape", { text: "<a>", mode: "escape" });
eq(he.result, "&lt;a&gt;", "html escape");
const jf2 = await call("json_flatten", { json_text: '{"a":{"b":1}}' });
eq(jf2.flattened["a.b"], 1, "json_flatten");
const lo = await call("list_ops", { json_text: "[3,1,2]", op: "sum" });
eq(lo.value, 6, "list_ops sum");
const sc = await call("string_case", { text: "hello world", to: "snake" });
eq(sc.result, "hello_world", "string_case snake");
const sc2 = await call("string_case", { text: "hello_world", to: "camel" });
eq(sc2.result, "helloWorld", "string_case camel");
const sl = await call("slugify", { text: "Hello World!" });
eq(sl.slug, "hello-world", "slugify");
const ipc = await call("ip_classify", { ip: "192.168.1.1" });
eq(ipc.class, "private", "ip private");
const ipc2 = await call("ip_classify", { ip: "8.8.8.8" });
eq(ipc2.class, "public", "ip public");
const dur = await call("duration_convert", { value: 90061, unit: "seconds" });
eq(dur.breakdown.days, 1, "duration days");
eq(dur.breakdown.hours, 1, "duration hours");
const di = await call("date_info", { date: "2026-12-07" });
eq(di.weekday_ja, "月", "date_info weekday");
eq(di.day_of_year, 341, "date_info doy");
eq(di.iso_week, 50, "date_info iso week");
const csel = await call("csv_select", { csv_text: "a,b,c\n1,2,3", columns: ["a", "c"] });
eq(csel.csv, "a,c\n1,3", "csv_select");
const cst = await call("csv_stats", { csv_text: "x\n1\n2\n3" });
eq(cst.columns.x.sum, 6, "csv_stats sum");
const mac = await call("mac_address", { mac: "aa-bb-cc-dd-ee-ff" });
eq(mac.normalized, "AA:BB:CC:DD:EE:FF", "mac normalize");
const lic = await call("license_lookup", { name: "MIT" });
eq(lic.copyleft, "none", "license MIT");
const pl = await call("port_lookup", { port: 443 });
if (!pl.service.includes("HTTPS")) throw new Error("port 443");
const ul = await call("ulid_gen", { count: 2 });
eq(ul.ulids[0].length, 26, "ulid length");
const hm2 = await call("hmac_hash", { key: "key", text: "The quick brown fox jumps over the lazy dog" });
eq(hm2.hex, "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8", "hmac vector");
const hl = await call("jp_holiday_list", { year: 2026 });
if (!hl.holidays.some((h) => h.date === "2026-05-06" && h.name === "振替休日")) throw new Error("holiday list 2026-05-06");
const sp = await call("savings_plan", { target_amount: 1200000, years: 1, annual_rate_percent: 0 });
eq(sp.monthly_needed, 100000, "savings monthly");
const rr = await call("rent_ratio", { monthly_rent: 110000, monthly_takehome: 200000 });
eq(rr.percent_of_takehome, 55, "rent ratio");
const upr = await call("unit_price", { items: [{ name: "A", price: 500, amount: 200 }, { name: "B", price: 900, amount: 500 }] });
eq(upr.cheapest, "B", "unit price cheapest");
const pc = await call("pace_calc", { distance_km: 10, time_min: 50 });
eq(pc.pace, "5:00 /km", "pace");
eq(pc.speed_kmh, 12, "pace speed");
const fc = await call("fuel_calc", { distance_km: 300, efficiency_km_per_l: 15, price_per_liter: 170 });
eq(fc.fuel_cost, 3400, "fuel cost");
const ee = await call("electric_estimate", { kwh: 300, basic_fee: 1000, rate_per_kwh: 30 });
eq(ee.total, 10000, "electric total");
const pcc = await call("percent_calc", { mode: "percent_of", x: 20, y: 500 });
eq(pcc.result, 100, "percent of");
const slp = await call("sleep_calc", { mode: "wake", time: "07:00" });
if (!slp.options.some((o) => o.time === "21:45")) throw new Error("sleep options: " + JSON.stringify(slp.options));
const pfi = await call("prefecture_info", { query: "東京都" });
eq(pfi.capital, "新宿区", "tokyo seat");
eq(pfi.code, 13, "tokyo code");
const ac = await call("area_code_jp", { query: "東京" });
eq(ac.area_code, "03", "area code tokyo");
const mc = await call("morse_code", { text: "SOS", mode: "encode" });
eq(mc.morse, "... --- ...", "morse SOS");
const mc2 = await call("morse_code", { text: "... --- ...", mode: "decode" });
eq(mc2.text, "SOS", "morse decode");
const np = await call("nato_phonetic", { text: "AB" });
eq(np.words.join(","), "Alfa,Bravo", "nato");
const tr = await call("text_reverse", { text: "abc", by: "chars" });
eq(tr.result, "cba", "text reverse");
const df = await call("duplicate_finder", { text: "a\nb\na", by: "lines" });
eq(df.duplicates[0].count, 2, "dup count");
const el = await call("era_lookup", { query: "2026" });
eq(el.era, "令和", "era 2026");
eq(el.era_year, 8, "era year 2026");
const fy = await call("fiscal_year_jp", { date: "2026-02-01" });
eq(fy.fiscal_year, 2025, "fiscal year Feb");
const ddue = await call("due_date", { lmp: "2026-03-01" });
eq(ddue.due_date, "2026-12-06", "due date");
const pet = await call("pet_age", { species: "dog", age_years: 3, size: "medium" });
eq(pet.human_equivalent_years, 29, "pet age");
const alc = await call("alcohol_calc", { weight_kg: 70, drinks: [{ ml: 500, percent: 5 }] });
if (!(alc.pure_alcohol_g === 20 && alc.hours_to_zero_approx > 2 && alc.hours_to_zero_approx < 3.5)) throw new Error("alcohol calc: " + JSON.stringify(alc));
const sun = await call("sun_times", { lat: 35.68, lng: 139.69, date: "2026-12-07" });
if (!(sun.day_length_hours > 9.5 && sun.day_length_hours < 10.2)) throw new Error("sun day length Tokyo winter: " + sun.day_length_hours);


// ---- Wave A expansion tests (2026-12-07) ----
const wa = async (name, args) => call(name, args);
eq((await wa("jidousha_zei", { displacement_cc: 1500 })).annual_tax_jpy, 30500, "jidousha_zei 1500cc");
eq((await wa("kougaku_ryouyouhi", { category: "u", total_medical_cost: 1000000 })).cap_jpy, 87430, "kougaku cap u");
eq((await wa("jidou_teate", { age_years: 5, birth_order: 1 })).monthly_jpy, 10000, "jidou_teate 5yo 1st");
eq((await wa("jidou_teate", { age_years: 2, birth_order: 3 })).monthly_jpy, 30000, "jidou_teate 2yo 3rd");
eq((await wa("shussan_cost", { delivery_cost: 550000 })).out_of_pocket_jpy, 50000, "shussan oop");
eq((await wa("inshi_zei", { contract_amount: 3000000 })).stamp_tax_jpy, 2000, "inshi 3M");
eq((await wa("souzoku_kiso", { statutory_heirs: 2 })).basic_deduction_jpy, 42000000, "souzoku kiso");
eq((await wa("kotei_shisan", { assessed_value: 20000000 })).fixed_asset_tax_jpy, 280000, "kotei shisan");
eq((await wa("nenkin_estimate", { paid_months: 480 })).annual_pension_jpy, 816000, "nenkin full");
eq((await wa("nenkin_estimate", { paid_months: 240 })).annual_pension_jpy, 408000, "nenkin half");
eq((await wa("ikuji_benefit", { monthly_wage: 300000 })).first_180_days_monthly_jpy, 201000, "ikuji 67%");
eq((await wa("koujo_lookup", { kind: "specific_dependent" })).deduction_jpy, 630000, "koujo specific");
eq((await wa("iryouhi_koujo", { paid: 300000, income: 4000000 })).deductible_jpy, 200000, "iryouhi koujo");
eq((await wa("jutaku_loan_koujo", { year_end_balance: 30000000 })).deduction_jpy, 210000, "jutaku loan koujo");
const cal = await wa("calorie_needs", { sex: "male", age: 30, weight_kg: 70, height_cm: 175, activity: "sedentary" });
eq(cal.bmr_kcal, 1649, "calorie bmr"); eq(cal.tdee_kcal, 1979, "calorie tdee");
eq((await wa("protein_target", { weight_kg: 70, goal: "muscle" })).protein_g, 126, "protein");
eq((await wa("water_target", { weight_kg: 70 })).water_ml, 2450, "water");
eq((await wa("body_fat_estimate", { bmi: 22, age: 30, sex: "male" })).body_fat_percent, 17.1, "body fat");
eq((await wa("caffeine_clear", { dose_mg: 200, hours: 5 })).remaining_mg, 100, "caffeine");
eq((await wa("oven_temp_convert", { value: 180, from: "c" })).fahrenheit, 356, "oven 180c");
eq((await wa("rice_water", { go: 2 })).water_ml, 360, "rice water");
eq((await wa("seasoning_salt", { salt_g: 8, seasoning: "shoyu" })).amount_g, 50, "shoyu salt");
eq((await wa("standard_weight", { height_cm: 175 })).standard_weight_kg, 67.4, "standard weight");
eq((await wa("tobacco_cost", { per_day: 20, pack_price: 600, days: 365 })).cost_jpy, 219000, "tobacco cost");
const cronex = await wa("cron_explain", { expression: "0 9 * * 1" });
eq(cronex.fields.length, 5, "cron_explain fields");
eq((await wa("regex_replace", { text: "a1b22c", pattern: "\\d+", replacement: "#" })).result, "a#b#c", "regex_replace");
eq((await wa("text_template", { template: "Hello {{name}}", variables: { name: "Nero" } })).result, "Hello Nero", "text_template");
eq((await wa("levenshtein", { a: "kitten", b: "sitting" })).distance, 3, "levenshtein");
eq((await wa("zenkaku_convert", { text: "ＡＢＣ１２３" })).result, "ABC123", "zenkaku");
eq((await wa("kana_convert", { text: "あいうえお" })).result, "アイウエオ", "kana");
const uni = await wa("unicode_info", { text: "あ" });
eq(uni.details[0].codepoint, "U+3042", "unicode cp"); eq(uni.utf8_bytes_total, 3, "unicode bytes");
eq((await wa("punycode_convert", { domain: "例え.jp" })).hostname, "xn--r8jz45g.jp", "punycode");
eq(JSON.parse((await wa("json_escape", { text: "a\"b" })).result), "a\"b", "json_escape roundtrip");
eq((await wa("url_query", { mode: "parse", query: "a=1&b=2" })).params.b, "2", "url_query parse");
eq((await wa("color_contrast", { fg: "#000000", bg: "#ffffff" })).ratio, 21, "contrast bw");
eq((await wa("color_mix", { a: "#000000", b: "#ffffff", ratio: 0.5 })).result, "#808080", "color mix");
eq((await wa("aspect_ratio", { width: 1920, height: 1080 })).ratio, "16:9", "aspect");
eq((await wa("uuid_parse", { uuid: "550e8400-e29b-41d4-a716-446655440000" })).version, 4, "uuid v4");
eq((await wa("ulid_parse", { ulid: "00000000000000000000000000" })).timestamp_ms, 0, "ulid zero");
const dice = await wa("dice_roll", { notation: "2d6+3" });
eq(dice.min, 5, "dice min"); eq(dice.max, 15, "dice max");
eq((await wa("password_strength", { password: "password" })).entropy_bits, 37.6, "password entropy");
const jt = await wa("json_to_yaml", { value: { a: 1, b: "x" } });
if (!jt.yaml.includes("a: 1")) throw new Error("json_to_yaml content");
eq((await wa("tsv_csv_convert", { text: "a\tb", direction: "tsv_to_csv" })).result, "a,b", "tsv to csv");
eq((await wa("markdown_to_text", { text: "# Hi **there**" })).result, "Hi there", "md to text");
const st = await wa("stats_calc", { values: [1, 2, 3, 4] });
eq(st.mean, 2.5, "stats mean"); eq(st.median, 2.5, "stats median");
eq((await wa("combination_calc", { n: 10, r: 3, op: "combination" })).result, "120", "10C3");
eq((await wa("prime_factor", { n: 360 })).is_prime, false, "360 not prime");
eq((await wa("prime_factor", { n: 360 })).factors["2"], 3, "360 factor 2^3");
eq((await wa("gcd_lcm", { a: 48, b: 36 })).gcd, 12, "gcd");
eq((await wa("gcd_lcm", { a: 48, b: 36 })).lcm, 144, "lcm");
eq((await wa("quadratic", { a: 1, b: -5, c: 6 })).roots.join(","), "3,2", "quadratic roots");
eq((await wa("triangle_area", { a: 3, b: 4, c: 5 })).area, 6, "heron");
eq((await wa("circle_calc", { radius: 1 })).area, 3.1416, "circle area");
eq((await wa("zodiac_sign", { month: 1, day: 15 })).sign, "Capricorn", "zodiac");
eq((await wa("school_grade_jp", { birth_date: "2018-05-01", on_date: "2026-04-01" })).grade_label, "小学2年", "school grade");
eq((await wa("eto_lookup", { year: 2026 })).animal, "午", "eto 2026");
eq((await wa("eto_lookup", { year: 2026 })).kanji_cycle, "丙午", "eto cycle 2026");
eq((await wa("cookie_parse", { header: "a=1; b=2" })).count, 2, "cookie parse");
eq((await wa("semver_sort", { versions: ["1.2.0", "1.10.0", "1.9.0"] })).sorted.join(","), "1.2.0,1.9.0,1.10.0", "semver sort");
eq((await wa("ip_to_int", { value: "192.168.0.1" })).integer, 3232235521, "ip to int");
const repay = await wa("loan_early_repay", { principal: 1200000, annual_rate_percent: 0, years: 1, repay_month: 6, repay_amount: 100000 });
eq(repay.monthly_payment_jpy, 100000, "repay pmt"); eq(repay.months_saved, 1, "repay months saved");
const bag = await wa("baggage_size", { length_cm: 55, width_cm: 40, height_cm: 25, weight_kg: 8 });
eq(bag.total_cm, 120, "baggage total"); eq(bag.cabin_ok, false, "baggage cabin");
eq((await wa("tire_size_parse", { size: "195/65R15" })).sidewall_mm, 126.8, "tire sidewall");
eq((await wa("gacha_probability", { rate: 0.03, pulls: 100 })).at_least_one, 0.9524, "gacha prob");
console.log("\nWAVE A TESTS PASS");


// ---- Wave 1 chunk 1 tests ----
eq((await wa("life_insurance_deduction", { general_new: 80000, nursing_new: 20000 })).total_jpy, 60000, "life ins deduction");
eq((await wa("earthquake_insurance_deduction", { earthquake_premium: 60000, old_longterm_premium: 20000 })).income_tax_jpy, 50000, "quake ded cap");
eq((await wa("earthquake_insurance_deduction", { earthquake_premium: 60000, old_longterm_premium: 20000 })).resident_tax_jpy, 30000, "quake ded resident");
eq((await wa("donation_credit_estimate", { total_donation: 52000, furusato_amount: 52000, marginal_income_tax_percent: 20, resident_tax_income_levy: 300000 })).furusato_total_credit_jpy, 50000, "donation credit");
eq((await wa("donation_credit_estimate", { total_donation: 52000, furusato_amount: 52000, marginal_income_tax_percent: 20, resident_tax_income_levy: 300000 })).effective_self_payment_jpy, 2000, "donation self pay");
eq((await wa("furusato_limit_estimate", { resident_tax_income_levy: 200000, marginal_income_tax_percent: 20 })).estimated_limit_jpy, 59487, "furusato limit");
eq((await wa("national_health_insurance_estimate", { income: 3000000, members: 2, care_members: 1 })).total_annual_jpy, 502000, "kokumin hoken");
eq((await wa("kaigo_insurance_estimate", { tier: 1, base_amount: 72000 })).annual_premium_jpy, 20520, "kaigo tier1");
eq((await wa("kouki_koureisha_estimate", { income: 2000000 })).total_annual_jpy, 237000, "kouki");
eq((await wa("jidou_fuyou_teate_estimate", { income: 500000, dependents: 1, children: 2 })).monthly_jpy, 56250, "fuyou teate full");
eq((await wa("jidou_fuyou_teate_estimate", { income: 5000000, dependents: 1, children: 1 })).band, "none", "fuyou teate none");
eq((await wa("medical_expense_summary", { items: [{ paid: 120000, reimbursement: 20000 }, { paid: 50000 }], income: 4000000 })).deduction_base_jpy, 50000, "medical summary");
eq((await wa("aoiro_deduction_check", { e_tax_or_electronic_books: true, double_entry: true, balance_sheet_attached: true, filed_on_time: true })).deduction_jpy, 650000, "aoiro 65");
eq((await wa("aoiro_deduction_check", { e_tax_or_electronic_books: false, double_entry: false, balance_sheet_attached: false, filed_on_time: true })).deduction_jpy, 100000, "aoiro 10");
eq((await wa("corporate_number_check", { number: "8700110005901" })).valid, true, "corp number NTA example");
eq((await wa("corporate_number_check", { number: "8700110005902" })).valid, false, "corp number bad");
eq((await wa("invoice_number_check", { number: "T8700110005901" })).valid, true, "invoice number");
eq((await wa("my_number_check", { number: "123456789018" })).valid, true, "my number format");
eq((await wa("my_number_check", { number: "123456789019" })).valid, false, "my number bad");
eq((await wa("social_insurance_estimate", { monthly_salary: 300000, age: 35 })).total_employee_jpy, 44115, "social insurance");
eq((await wa("social_insurance_estimate", { monthly_salary: 300000, age: 45 })).care_jpy, 2385, "social care");
eq((await wa("koyou_benefit_estimate", { monthly_wage: 300000, age: 35 })).daily_benefit_jpy, 5000, "koyou benefit");
eq((await wa("work_hours_calc", { start: "09:00", end: "18:00", break_minutes: 60 })).net_work_hours, 8, "work hours");
eq((await wa("work_hours_calc", { start: "22:00", end: "06:00", break_minutes: 60 })).overtime_minutes, 0, "night shift net 7h");
eq((await wa("nenmatsu_chosei_estimate", { annual_salary: 5000000, social_insurance_paid: 700000, tax_withheld: 200000 })).refund_jpy, 56550, "nenmatsu refund");
eq((await wa("juminzei_estimate", { taxable_income_resident: 2380000 })).total_jpy, 243000, "juminzei");
eq((await wa("retirement_income_tax", { years_of_service: 30, amount: 20000000 })).income_tax_jpy, 155702, "retirement tax");
eq((await wa("gift_tax_calc", { amount: 5000000 })).tax_jpy, 530000, "gift tax general");
eq((await wa("inheritance_tax_quick", { estate_value: 100000000, spouse: true, children: 2 })).total_tax_jpy, 6300000, "inheritance total");
eq((await wa("real_estate_acquisition_tax_estimate", { assessed_building: 10000000, assessed_land: 20000000, residential: true })).total_jpy, 600000, "fudousan shutokuzei");
eq((await wa("kei_vehicle_tax", { category: "kei_passenger_private" })).annual_tax_jpy, 10800, "kei tax");
eq((await wa("depreciation_schedule", { cost: 1000000, useful_life_years: 5, method: "straight" })).schedule[0].depreciation_jpy, 200000, "depreciation straight");
eq((await wa("depreciation_schedule", { cost: 1000000, useful_life_years: 5, method: "declining" })).schedule[0].depreciation_jpy, 400000, "depreciation declining");
eq((await wa("corporation_tax_estimate", { income: 10000000, capital: 50000000 })).total_jpy, 1835392, "corp tax");
eq((await wa("simplified_consumption_tax", { taxable_sales_excl_tax: 10000000, category: 2 })).tax_payable_jpy, 200000, "kan-i kazei");
eq((await wa("shussan_teatekin", { standard_monthly_remuneration: 300000, paid_days: 98 })).total_jpy, 653366, "shussan teate");
eq((await wa("shoubyou_teatekin", { standard_monthly_remuneration: 300000, absent_days: 10 })).total_jpy, 46669, "shoubyou teate");
eq((await wa("gensenshu_monthly_approx", { monthly_salary: 300000, monthly_social_insurance: 45000, dependents: 0 })).monthly_withholding_estimate_jpy, 6040, "gensen approx");
eq((await wa("income_wall_check", { annual_income: 1200000 })).next_wall.amount, 1300000, "wall next");
eq((await wa("salary_deduction_calc", { annual_salary: 5000000 })).deduction_jpy, 1440000, "salary deduction");
eq((await wa("spouse_deduction_calc", { spouse_income: 980000, taxpayer_income: 5000000 })).deduction_jpy, 360000, "spouse special");
eq((await wa("loan_amortization_yearly", { principal: 1200000, annual_rate_percent: 0, years: 1 })).yearly[0].balance_end_jpy, 0, "amort yearly");
eq((await wa("nenkin_premium_calc", { months: 12, exemption: "none" })).total_jpy, 203760, "nenkin premium");
eq((await wa("nenkin_premium_calc", { months: 12, exemption: "half" })).total_jpy, 101880, "nenkin premium half");
eq((await wa("voluntary_health_continuation", { standard_monthly_remuneration: 300000, kokumin_monthly_estimate: 35000 })).continuation_monthly_jpy, 29730, "nini keizoku");
console.log("\nWAVE1 CHUNK1 TESTS PASS");


// ---- Wave 1 chunk 2 tests ----
eq((await wa("json_pointer_get", { json_text: '{"a":[{"b":42}]}', pointer: "/a/0/b" })).value, 42, "json_pointer");
eq((await wa("json_pointer_get", { json_text: '{"a":1}', pointer: "/x" })).found, false, "json_pointer missing");
eq((await wa("json_sort_keys", { json_text: '{"b":1,"a":{"d":4,"c":3}}' })).output, '{"a":{"c":3,"d":4},"b":1}', "json_sort_keys");
eq((await wa("csv_rename_column", { csv_text: "x,y\n1,2", renames: { y: "z" } })).csv.trim(), "x,z\n1,2", "csv_rename");
eq((await wa("line_shuffle_seeded", { text: "a\nb\nc\nd\ne", seed: 42 })).result, "b\ne\nd\na\nc", "shuffle seed42");
const wf = await wa("word_frequency", { text: "Dog cat dog bird cat dog", limit: 2 });
eq(wf.frequencies[0].word, "dog", "word_freq top"); eq(wf.frequencies[0].count, 3, "word_freq count"); eq(wf.total_words, 6, "word_freq total");
eq((await wa("ngram_generate", { text: "a b c", n: 2, mode: "word" })).ngrams.join("|"), "a b|b c", "ngram word");
eq((await wa("ngram_generate", { text: "abcd", n: 2, mode: "char" })).ngrams.join("|"), "ab|bc|cd", "ngram char");
eq((await wa("base32_codec", { text: "hello", action: "encode" })).output, "NBSWY3DP", "base32 enc");
eq((await wa("base32_codec", { text: "NBSWY3DP", action: "decode" })).output, "hello", "base32 dec");
eq((await wa("base58_codec", { text: "hello world", action: "encode" })).output, "StV1DL6CwTryKyV", "base58 enc");
eq((await wa("base58_codec", { text: "StV1DL6CwTryKyV", action: "decode" })).output, "hello world", "base58 dec");
eq((await wa("url_normalize", { url: "HTTP://Example.COM:80/a/../b?z=1&a=2#frag" })).normalized, "http://example.com/b?a=2&z=1", "url_normalize");
const dp = await wa("domain_parts", { host: "www.example.co.jp" });
eq(dp.subdomain, "www", "domain subdomain"); eq(dp.registrable_domain, "example.co.jp", "domain registrable"); eq(dp.suffix, "co.jp", "domain suffix");
eq((await wa("email_validate", { email: "user.name+tag@example.co.jp" })).valid, true, "email valid");
eq((await wa("email_validate", { email: "a..b@x" })).valid, false, "email invalid");
eq((await wa("phone_intl_format", { number: "090-1234-5678" })).e164, "+819012345678", "phone intl");
eq((await wa("color_name_nearest", { color: "#FF0000" })).nearest_name, "red", "color name red");
eq((await wa("color_name_nearest", { color: "#FEFEFE" })).nearest_name, "white", "color name white");
eq((await wa("css_unit_convert", { value: 12, from: "pt", to: "px" })).result, 16, "css pt->px");
eq((await wa("css_unit_convert", { value: 16, from: "px", to: "rem" })).result, 1, "css px->rem");
const fs2 = await wa("font_scale_calc", { base_px: 16, scale_name: "golden", steps_up: 2, steps_down: 1 });
eq(fs2.sizes.find((s) => s.step === 1).px, 25.89, "font scale golden step1");
eq(fs2.sizes.find((s) => s.step === 0).px, 16, "font scale base");
const svd = await wa("semver_diff_explain", { from_version: "1.2.3", to_version: "2.0.0" });
eq(svd.bump, "major", "semver diff major"); eq(svd.direction, "upgrade", "semver diff dir"); eq(svd.potentially_breaking, true, "semver diff breaking");
const gcs = await wa("git_conflict_scan", { text: "a\n<<<<<<< HEAD\nx\n=======\ny\n>>>>>>> branch\nb" });
eq(gcs.conflict_count, 1, "conflict count"); eq(gcs.conflicts[0].start_line, 2, "conflict start"); eq(gcs.conflicts[0].end_line, 6, "conflict end");
const envp = await wa("env_parse", { text: "A=1\nB=\"x y\"\n# comment\nexport C=3" });
eq(envp.values.A, "1", "env A"); eq(envp.values.B, "x y", "env B"); eq(envp.values.C, "3", "env C"); eq(envp.count, 3, "env count");
eq((await wa("toml_parse_simple", { text: "[server]\nport = 8080\nhost = \"localhost\"" })).data.server.port, 8080, "toml port");
eq((await wa("moving_average", { values: [1, 2, 3, 4], window: 2 })).averages.join(","), "1.5,2.5,3.5", "moving avg");
const es = await wa("exponential_smoothing", { values: [10, 12], alpha: 0.5 });
eq(es.series.join(","), "10,11", "exp smoothing series"); eq(es.next_forecast, 11, "exp smoothing next");
const lr = await wa("linear_regression", { x_values: [1, 2, 3], y_values: [2, 4, 6] });
eq(lr.slope, 2, "linreg slope"); eq(lr.intercept, 0, "linreg intercept"); eq(lr.r_squared, 1, "linreg r2");
eq((await wa("correlation_calc", { x_values: [1, 2, 3], y_values: [3, 2, 1] })).correlation, -1, "correlation -1");
eq((await wa("percentile_calc", { values: [1, 2, 3, 4], percentile: 50 })).value, 2.5, "percentile 50");
eq((await wa("percentile_calc", { values: [1, 2, 3, 4], percentile: 25 })).value, 1.75, "percentile 25");
const oi = await wa("outlier_iqr", { values: [1, 2, 3, 4, 100] });
eq(oi.q1, 2, "iqr q1"); eq(oi.q3, 4, "iqr q3"); eq(oi.outliers.join(","), "100", "iqr outliers");
eq((await wa("apr_convert", { nominal_percent: 12, compounds_per_year: 12, mode: "to_effective" })).effective_percent, 12.6825, "apr effective");
const fx = await wa("fx_convert_fee", { amount: 100, rate: 150, fee_percent: 1, fixed_fee: 0 });
eq(fx.gross, 15000, "fx gross"); eq(fx.fee, 150, "fx fee"); eq(fx.net, 14850, "fx net");
const cs = await wa("compound_yearly_schedule", { initial_amount: 10000, monthly_deposit: 0, annual_rate_percent: 12, years: 1 });
eq(cs.schedule[0].end_balance_jpy, 11268, "compound schedule y1"); eq(cs.schedule[0].interest_jpy, 1268, "compound schedule interest");
const bin = await wa("binomial_probability", { n: 10, k: 3, success_probability: 0.5 });
eq(bin.probability_exactly_k, 0.117188, "binomial pmf"); eq(bin.probability_at_most_k, 0.171875, "binomial cum");
const poi = await wa("poisson_probability", { lambda: 2, k: 0 });
eq(poi.probability_exactly_k, 0.135335, "poisson pmf");
eq((await wa("trapezoid_calc", { upper_base: 2, lower_base: 4, height: 3 })).area, 9, "trapezoid area");
const ell = await wa("ellipse_calc", { semi_major: 2, semi_minor: 1 });
eq(ell.area, 6.2832, "ellipse area"); eq(ell.circumference, 9.6884, "ellipse circ");
const sph = await wa("sphere_calc", { radius: 1 });
eq(sph.surface_area, 12.5664, "sphere surface"); eq(sph.volume, 4.1888, "sphere volume");
const cyl = await wa("cylinder_calc", { radius: 1, height: 2 });
eq(cyl.volume, 6.2832, "cylinder volume"); eq(cyl.surface_area, 18.8496, "cylinder surface");
const cone = await wa("cone_calc", { radius: 3, height: 4 });
eq(cone.slant_height, 5, "cone slant"); eq(cone.volume, 37.6991, "cone volume"); eq(cone.surface_area, 75.3982, "cone surface");
const pyt = await wa("pythagoras_calc", { a: 3, b: 4 });
eq(pyt.c, 5, "pythagoras c"); eq(pyt.angle_opposite_a_deg, 36.8699, "pythagoras angle");
const ang = await wa("angle_convert", { value: 180, from: "degree" });
eq(ang.radians, 3.141593, "angle rad"); eq(ang.gradians, 200, "angle grad"); eq(ang.turns, 0.5, "angle turns");
console.log("\nWAVE1 CHUNK2 TESTS PASS");

// ---- Wave 1 chunk 2 metadata gate: every new tool has argument descriptions + annotations ----
const CHUNK2_TOOLS = ["json_pointer_get", "json_sort_keys", "csv_rename_column", "line_shuffle_seeded", "word_frequency", "ngram_generate", "base32_codec", "base58_codec", "url_normalize", "domain_parts", "email_validate", "phone_intl_format", "color_name_nearest", "css_unit_convert", "font_scale_calc", "semver_diff_explain", "git_conflict_scan", "env_parse", "toml_parse_simple", "moving_average", "exponential_smoothing", "linear_regression", "correlation_calc", "percentile_calc", "outlier_iqr", "apr_convert", "fx_convert_fee", "compound_yearly_schedule", "binomial_probability", "poisson_probability", "trapezoid_calc", "ellipse_calc", "sphere_calc", "cylinder_calc", "cone_calc", "pythagoras_calc", "angle_convert"];
for (const name2 of CHUNK2_TOOLS) {
  const t2 = tools.find((x) => x.name === name2);
  if (!t2) throw new Error("chunk2 tool missing from tools/list: " + name2);
  if (!t2.annotations || t2.annotations.readOnlyHint !== true) throw new Error("chunk2 tool missing annotations: " + name2);
  for (const [k2, v2] of Object.entries(t2.inputSchema.properties || {})) {
    if (!v2.description) throw new Error(`chunk2 tool argument missing description: ${name2}.${k2}`);
  }
}
console.log("WAVE1 CHUNK2 METADATA GATE PASS");


// ---- Wave 1 chunk 3 tests ----
const mvc3 = await wa("moving_cost_estimate", { monthly_rent: 100000 });
eq(mvc3.agency_fee_jpy, 110000, "moving agency"); eq(mvc3.total_jpy, 475000, "moving total");
const rtc = await wa("rent_total_cost", { monthly_rent: 100000, common_fee_jpy: 5000, years: 2 });
eq(rtc.total_jpy, 2520000, "rent total 2y"); eq(rtc.renewals, 0, "rent renewals 2y");
const rtc4 = await wa("rent_total_cost", { monthly_rent: 100000, common_fee_jpy: 5000, years: 4 });
eq(rtc4.total_jpy, 5140000, "rent total 4y"); eq(rtc4.renewals, 1, "rent renewals 4y");
const dse = await wa("deposit_settlement_estimate", { deposit_jpy: 200000, cleaning_jpy: 30000, items: [{ label: "wallpaper", cost_jpy: 50000, tenant_share_percent: 50 }] });
eq(dse.refund_jpy, 145000, "deposit refund"); eq(dse.deductions_jpy, 55000, "deposit deductions");
const mpc = await wa("mobile_plan_compare", { plans: [{ name: "A", monthly_fee_jpy: 3000, data_gb: 20 }, { name: "B", monthly_fee_jpy: 2000, data_gb: 10 }] });
eq(mpc.cheapest, "A", "mobile cheapest"); eq(mpc.plans[0].per_gb_jpy, 150, "mobile per gb");
const gas = await wa("gas_bill_estimate", { usage_m3: 10, base_fee_jpy: 1000, unit_price_per_m3_jpy: 100 });
eq(gas.total_jpy, 2000, "gas total"); eq(gas.effective_per_m3_jpy, 200, "gas eff");
const wat = await wa("water_bill_estimate", { usage_m3: 20, water_base_jpy: 1000, water_unit_per_m3_jpy: 100, sewer_base_jpy: 800, sewer_unit_per_m3_jpy: 80 });
eq(wat.water_jpy, 3000, "water charge"); eq(wat.sewer_jpy, 2400, "sewer charge"); eq(wat.total_jpy, 5400, "water total");
const ftc = await wa("fuel_total_cost", { monthly_distance_km: 1000, efficiency_km_per_l: 15, price_per_liter: 170 });
eq(ftc.monthly_liters, 66.67, "fuel monthly liters"); eq(ftc.monthly_cost_jpy, 11333, "fuel monthly cost"); eq(ftc.annual_cost_jpy, 136000, "fuel annual cost");
const rs = await wa("recipe_scale", { ingredients: [{ name: "flour", amount: 200, unit: "g" }], base_servings: 2, target_servings: 4 });
eq(rs.ingredients[0].amount, 400, "recipe scale"); eq(rs.factor, 2, "recipe factor");
const pan = await wa("baking_pan_convert", { from_shape: "round", from_size_cm: 15, from_height_cm: 5, to_shape: "square", to_size_cm: 15, to_height_cm: 5 });
eq(pan.from_volume_ml, 883.57, "pan from vol"); eq(pan.ratio, 1.2732, "pan ratio");
eq((await wa("fermentation_time_adjust", { base_minutes: 60, base_temp_c: 30, target_temp_c: 20 })).adjusted_minutes, 120, "ferment adjust");
const sd = await wa("salt_dilution_calc", { volume_ml: 500, current_percent: 3, target_percent: 1 });
eq(sd.water_to_add_ml, 1000, "salt water add"); eq(sd.final_volume_ml, 1500, "salt final vol");
const hrz = await wa("heart_rate_zones", { age: 40, formula: "fox" });
eq(hrz.max_hr, 180, "hr max"); eq(hrz.zones[1].min_bpm, 108, "hr zone2 min"); eq(hrz.zones[1].max_bpm, 126, "hr zone2 max");
const orm = await wa("one_rep_max_estimate", { weight_kg: 100, reps: 10 });
eq(orm.epley_kg, 133.33, "1rm epley"); eq(orm.brzycki_kg, 133.33, "1rm brzycki");
const rtp = await wa("race_time_predict", { distance_km: 10, time_min: 50, target_distances_km: [5] });
eq(rtp.predictions[0].time_min, 23.98, "race predict 5k");
const sdb = await wa("sleep_debt_calc", { nightly_hours: [6, 7, 8], target_hours: 8 });
eq(sdb.total_debt_hours, 3, "sleep debt"); eq(sdb.average_hours, 7, "sleep avg"); eq(sdb.nights_short, 2, "sleep short nights");
eq((await wa("kanji_number_convert", { value: "一億二千三百四十五万", mode: "to_arabic" })).value, 123450000, "kanji to arabic");
eq((await wa("kanji_number_convert", { value: "3500", mode: "to_kanji" })).result, "三千五百", "kanji to kanji");
eq((await wa("kanji_number_convert", { value: "123450000", mode: "to_kanji" })).result, "一億二千三百四十五万", "kanji roundtrip");
eq((await wa("amount_japanese_format", { amount: 123450000 })).formatted, "1億2345万円", "amount jp big");
eq((await wa("amount_japanese_format", { amount: 5000 })).formatted, "5,000円", "amount jp small");
const djf = await wa("date_japanese_format", { date: "2026-12-08" });
eq(djf.full_jp, "2026年12月8日（火）", "date jp full"); eq(djf.wareki_jp, "令和8年12月8日", "date jp wareki");
const tjf = await wa("time_japanese_format", { time: "15:25" });
eq(tjf.jp_12h, "午後3時25分", "time jp 12h"); eq(tjf.jp_24h, "15時25分", "time jp 24h");
eq((await wa("katakana_long_vowel", { text: "サーバー", mode: "strip" })).result, "サバ", "katakana strip");
eq((await wa("katakana_long_vowel", { text: "サーバー", mode: "expand" })).result, "サアバア", "katakana expand");
const tcs = await wa("text_char_type_stats", { text: "あア漢A1" });
eq(tcs.total_chars, 5, "char stats total"); eq(tcs.counts.kanji, 1, "char stats kanji"); eq(tcs.percent.hiragana, 20, "char stats pct");
const shoe = await wa("shoe_size_convert", { jp_cm: 25 });
eq(shoe.us_men, 7, "shoe us men"); eq(shoe.us_women, 8.5, "shoe us women"); eq(shoe.eu, 39.5, "shoe eu");
const bsw = await wa("bill_split_weighted", { total_jpy: 10000, members: [{ name: "a", weight: 1 }, { name: "b", weight: 1 }, { name: "c", weight: 2 }] });
eq(bsw.shares[2].share_jpy, 5000, "bill weighted c"); eq(bsw.shares[0].share_jpy, 2500, "bill weighted a");
const sub = await wa("subscription_cost_summary", { items: [{ name: "Muse", price_jpy: 3499, cycle: "monthly" }, { name: "annual", price_jpy: 12500, cycle: "yearly" }] });
eq(sub.monthly_total_jpy, 4540.67, "sub monthly total"); eq(sub.yearly_total_jpy, 54488, "sub yearly total");
const dsp = await wa("display_size_calc", { diagonal_inch: 27, aspect: "16:9", resolution_width_px: 3840 });
eq(dsp.width_cm, 59.77, "display w cm"); eq(dsp.height_cm, 33.62, "display h cm"); eq(dsp.ppi, 163.18, "display ppi");
const prn = await wa("print_size_calc", { width_px: 6000, height_px: 4000, dpi: 300 });
eq(prn.width_cm, 50.8, "print w cm"); eq(prn.height_cm, 33.87, "print h cm"); eq(prn.megapixels, 24, "print mp");
const rec = await wa("recording_storage_estimate", { bitrate_mbps: 10, storage_gb: 1000, hours_per_day: 24 });
eq(rec.gb_per_day, 108, "rec gb/day"); eq(rec.days, 9.26, "rec days");
console.log("\nWAVE1 CHUNK3 TESTS PASS");

// ---- Wave 1 chunk 3 metadata gate ----
const CHUNK3_TOOLS = ["moving_cost_estimate", "rent_total_cost", "deposit_settlement_estimate", "mobile_plan_compare", "gas_bill_estimate", "water_bill_estimate", "fuel_total_cost", "recipe_scale", "baking_pan_convert", "fermentation_time_adjust", "salt_dilution_calc", "heart_rate_zones", "one_rep_max_estimate", "race_time_predict", "sleep_debt_calc", "kanji_number_convert", "amount_japanese_format", "date_japanese_format", "time_japanese_format", "katakana_long_vowel", "text_char_type_stats", "shoe_size_convert", "bill_split_weighted", "subscription_cost_summary", "display_size_calc", "print_size_calc", "recording_storage_estimate"];
for (const name3 of CHUNK3_TOOLS) {
  const t3 = tools.find((x) => x.name === name3);
  if (!t3) throw new Error("chunk3 tool missing from tools/list: " + name3);
  if (!t3.annotations || t3.annotations.readOnlyHint !== true) throw new Error("chunk3 tool missing annotations: " + name3);
  for (const [k3, v3] of Object.entries(t3.inputSchema.properties || {})) {
    if (!v3.description) throw new Error(`chunk3 tool argument missing description: ${name3}.${k3}`);
  }
}
console.log("WAVE1 CHUNK3 METADATA GATE PASS");


// ---- Wave 1 chunk 4 tests ----
const roi = await wa("roi_calc", { initial_value: 10000, final_value: 15000, years: 2 });
eq(roi.roi_percent, 50, "roi pct"); eq(roi.annualized_percent, 22.4745, "roi annualized");
eq((await wa("cagr_calc", { start_value: 10000, end_value: 12100, years: 2 })).cagr_percent, 10, "cagr");
const be = await wa("breakeven_calc", { fixed_costs_jpy: 100000, price_per_unit_jpy: 1000, variable_cost_per_unit_jpy: 600 });
eq(be.breakeven_units, 250, "breakeven units"); eq(be.breakeven_revenue_jpy, 250000, "breakeven revenue");
const mmu = await wa("margin_markup_calc", { cost_jpy: 800, price_jpy: 1000 });
eq(mmu.margin_percent, 20, "margin pct"); eq(mmu.markup_percent, 25, "markup pct"); eq(mmu.profit_jpy, 200, "margin profit");
const si = await wa("simple_interest_calc", { principal: 10000, annual_rate_percent: 5, years: 2 });
eq(si.interest_jpy, 1000, "simple interest"); eq(si.final_amount_jpy, 11000, "simple final");
eq((await wa("odds_convert", { probability: 0.25 })).decimal_odds, 4, "odds from prob");
eq((await wa("odds_convert", { decimal_odds: 2.5 })).probability, 0.4, "prob from odds");
const zs = await wa("z_score_calc", { value: 115, mean: 100, stddev: 15 });
eq(zs.z_score, 1, "z score"); eq(zs.percentile, 84.13, "z percentile");
eq((await wa("weighted_average", { values: [80, 90], weights: [1, 3] })).weighted_average, 87.5, "weighted avg");
const gm = await wa("geometric_mean", { values: [2, 8] });
eq(gm.geometric_mean, 4, "geometric mean"); eq(gm.arithmetic_mean, 5, "geometric arith");
const sec = await wa("sector_calc", { radius: 2, angle_deg: 90 });
eq(sec.arc_length, 3.1416, "sector arc"); eq(sec.sector_area, 3.1416, "sector area"); eq(sec.chord_length, 2.8284, "sector chord");
const poly = await wa("regular_polygon_calc", { sides: 4, side_length: 2 });
eq(poly.perimeter, 8, "polygon perimeter"); eq(poly.area, 4, "polygon area"); eq(poly.interior_angle_deg, 90, "polygon angle");
const distp = await wa("distance_points", { x1: 0, y1: 0, x2: 3, y2: 4 });
eq(distp.distance, 5, "distance"); eq(distp.midpoint.x, 1.5, "midpoint x"); eq(distp.slope, 1.333333, "slope");
const bak = await wa("baker_percent_calc", { flour_g: 500, ingredients: [{ name: "water", weight_g: 350 }, { name: "salt", weight_g: 10 }] });
eq(bak.ingredients[0].percent_of_flour, 70, "baker water pct"); eq(bak.total_dough_g, 860, "baker total");
const pnt = await wa("paint_coverage_calc", { area_m2: 50, coats: 2, coverage_m2_per_liter: 10, can_size_liters: 4 });
eq(pnt.liters_needed, 10, "paint liters"); eq(pnt.cans_needed, 3, "paint cans");
eq((await wa("pressure_convert", { value: 1, from: "atm", to: "pa" })).result, 101325, "pressure atm->pa");
eq((await wa("pressure_convert", { value: 1, from: "atm", to: "psi" })).result, 14.6959, "pressure atm->psi");
eq((await wa("speed_convert", { value: 100, from: "kmh", to: "ms" })).result, 27.7778, "speed kmh->ms");
eq((await wa("energy_convert", { value: 1, from: "kwh", to: "j" })).result, 3600000, "energy kwh->j");
eq((await wa("energy_convert", { value: 1, from: "kcal", to: "j" })).result, 4184, "energy kcal->j");
const cfq = await wa("char_frequency", { text: "aab b" });
eq(cfq.frequencies[0].char, "a", "char freq top"); eq(cfq.frequencies[0].count, 2, "char freq count"); eq(cfq.unique_chars, 3, "char freq unique");
eq((await wa("text_remove_accents", { text: "café" })).result, "cafe", "remove accents");
const unorm = await wa("unicode_normalize_text", { text: "ｶﾀｶﾅ", form: "NFKC" });
eq(unorm.result, "カタカナ", "unicode nfkc");
const wrap = await wa("word_wrap_text", { text: "aaa bbb ccc", width: 7 });
eq(wrap.result, "aaa bbb\nccc", "word wrap"); eq(wrap.lines, 2, "word wrap lines");
eq((await wa("acronym_make", { text: "as soon as possible" })).acronym, "ASAP", "acronym");
const hhp = await wa("http_headers_parse", { text: "Content-Type: text/html\nX-A: 1" });
eq(hhp.count, 2, "headers count"); eq(hhp.headers["X-A"], "1", "headers value");
const jd = await wa("json_diff_paths", { a: '{"a":1,"b":2}', b: '{"a":1,"b":3,"c":4}' });
eq(jd.change_count, 2, "json diff count"); eq(jd.changes.find((c) => c.path === "b").type, "changed", "json diff changed");
eq((await wa("csv_transpose", { csv_text: "a,b\n1,2" })).csv.trim(), "a,1\nb,2", "csv transpose");
eq((await wa("vo2max_cooper_estimate", { distance_m: 3000 })).vo2max, 55.78, "vo2max cooper");
eq((await wa("coffee_ratio_calc", { coffee_g: 20, ratio: 15 })).water_ml, 300, "coffee water");
console.log("\nWAVE1 CHUNK4 TESTS PASS");

// ---- Wave 1 chunk 4 metadata gate ----
const CHUNK4_TOOLS = ["roi_calc", "cagr_calc", "breakeven_calc", "margin_markup_calc", "simple_interest_calc", "odds_convert", "z_score_calc", "weighted_average", "geometric_mean", "sector_calc", "regular_polygon_calc", "distance_points", "baker_percent_calc", "paint_coverage_calc", "pressure_convert", "speed_convert", "energy_convert", "char_frequency", "text_remove_accents", "unicode_normalize_text", "word_wrap_text", "acronym_make", "http_headers_parse", "json_diff_paths", "csv_transpose", "vo2max_cooper_estimate", "coffee_ratio_calc"];
for (const name4 of CHUNK4_TOOLS) {
  const t4 = tools.find((x) => x.name === name4);
  if (!t4) throw new Error("chunk4 tool missing from tools/list: " + name4);
  if (!t4.annotations || t4.annotations.readOnlyHint !== true) throw new Error("chunk4 tool missing annotations: " + name4);
  for (const [k4, v4] of Object.entries(t4.inputSchema.properties || {})) {
    if (!v4.description) throw new Error(`chunk4 tool argument missing description: ${name4}.${k4}`);
  }
}
console.log("WAVE1 CHUNK4 METADATA GATE PASS");


// ---- Wave 1 chunk 5 tests ----
eq((await wa("isbn_validate", { isbn: "9780306406157" })).valid, true, "isbn13 valid");
eq((await wa("isbn_validate", { isbn: "0306406152" })).valid, true, "isbn10 valid");
eq((await wa("isbn_validate", { isbn: "9780306406158" })).valid, false, "isbn13 invalid");
eq((await wa("luhn_check", { number: "4242424242424242" })).valid, true, "luhn valid");
eq((await wa("luhn_check", { number: "4242424242424241" })).valid, false, "luhn invalid");
eq((await wa("dew_point_calc", { temp_c: 30, humidity_percent: 50 })).dew_point_c, 18.42, "dew point");
const fl5 = await wa("weather_feels_like", { temp_c: -5, mode: "wind_chill", wind_speed_ms: 10 });
eq(fl5.feels_like_c, -13.68, "wind chill");
const hi5 = await wa("weather_feels_like", { temp_c: 35, mode: "heat_index", humidity_percent: 60 });
eq(hi5.feels_like_c, 45.05, "heat index");
const npv = await wa("npv_calc", { cashflows: [-1000, 600, 600], discount_rate_percent: 10 });
eq(npv.npv, 41.32, "npv"); eq(npv.profitable_at_this_rate, true, "npv profitable");
const ta = await wa("triangle_angles", { a: 3, b: 4, c: 5 });
eq(ta.angle_opposite_a_deg, 36.8699, "triangle angle a"); eq(ta.angle_opposite_c_deg, 90, "triangle angle c");
eq((await wa("dice_sum_probability", { dice: 2, sides: 6, target: 7, mode: "exactly" })).probability, 0.166667, "dice sum 7");
const lg = await wa("log_calc", { value: 1024, base: 2 });
eq(lg.log2, 10, "log2"); eq(lg["log_base_2"], 10, "log base2");
const pl5 = await wa("prime_list", { limit: 20 });
eq(pl5.count, 8, "primes count"); eq(pl5.primes[7], 19, "primes last");
const fib = await wa("fibonacci_sequence", { count: 10 });
eq(fib.last, "34", "fib last"); eq(fib.sequence[0], "0", "fib first");
const kaz = await wa("kazoe_age_calc", { birth_date: "2000-06-15", on_date: "2026-01-01" });
eq(kaz.full_age, 25, "kazoe full age"); eq(kaz.kazoe_age, 27, "kazoe age");
eq((await wa("loan_principal_from_payment", { monthly_payment: 100000, annual_rate_percent: 0, years: 1 })).principal_jpy, 1200000, "loan reverse principal");
const rho = await wa("rhombus_calc", { diagonal_a: 6, diagonal_b: 8 });
eq(rho.area, 24, "rhombus area"); eq(rho.side, 5, "rhombus side"); eq(rho.perimeter, 20, "rhombus perimeter");
const mad = await wa("mad_calc", { values: [1, 2, 3, 4, 100] });
eq(mad.median, 3, "mad median"); eq(mad.mad, 1, "mad value");
eq((await wa("csv_to_markdown_table", { csv_text: "a,b\n1,2" })).markdown, "| a | b |\n| --- | --- |\n| 1 | 2 |", "csv to md");
const prc = await wa("point_reward_calc", { amount_jpy: 10000, earn_rate_percent: 1 });
eq(prc.points, 100, "points earned"); eq(prc.value_jpy, 100, "points value"); eq(prc.effective_return_percent, 1, "points return");
const bat = await wa("battery_runtime_calc", { capacity_wh: 100, load_w: 50, efficiency_percent: 85 });
eq(bat.runtime_hours, 1.7, "battery runtime");
console.log("\nWAVE1 CHUNK5 TESTS PASS");

// ---- Wave 1 chunk 5 metadata gate ----
const CHUNK5_TOOLS = ["isbn_validate", "luhn_check", "dew_point_calc", "weather_feels_like", "npv_calc", "triangle_angles", "dice_sum_probability", "log_calc", "prime_list", "fibonacci_sequence", "kazoe_age_calc", "loan_principal_from_payment", "rhombus_calc", "mad_calc", "csv_to_markdown_table", "point_reward_calc", "battery_runtime_calc"];
for (const name5 of CHUNK5_TOOLS) {
  const t5 = tools.find((x) => x.name === name5);
  if (!t5) throw new Error("chunk5 tool missing from tools/list: " + name5);
  if (!t5.annotations || t5.annotations.readOnlyHint !== true) throw new Error("chunk5 tool missing annotations: " + name5);
  for (const [k5, v5] of Object.entries(t5.inputSchema.properties || {})) {
    if (!v5.description) throw new Error(`chunk5 tool argument missing description: ${name5}.${k5}`);
  }
}
console.log("WAVE1 CHUNK5 METADATA GATE PASS");

console.log("\nSMOKE PASS");
await client.close();
process.exit(0);
