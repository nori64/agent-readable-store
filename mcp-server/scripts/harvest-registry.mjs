// Harvest remote-capable servers from the official MCP Registry into a
// directory seed (JSON + SQL) for the Agent Port directory.
// Usage: node scripts/harvest-registry.mjs [cap]   (no cap = harvest ALL pages)
import { writeFileSync } from "node:fs";

const CAP = process.argv[2] ? Number(process.argv[2]) : Infinity;
const BASE = "https://registry.modelcontextprotocol.io/v0/servers";
const seen = new Map();
let cursor = null;
let pages = 0;
async function fetchPage(url) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      console.error(`fetch ${res.status} (attempt ${attempt})`);
    } catch (e) {
      console.error(`fetch error (attempt ${attempt}): ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  throw new Error(`registry fetch failed after retries: ${url}`);
}
do {
  const url = cursor ? `${BASE}?limit=100&cursor=${encodeURIComponent(cursor)}` : `${BASE}?limit=100`;
  const data = await fetchPage(url);
  pages++;
  if (pages % 25 === 0) console.log(`page ${pages}: ${seen.size} remote-capable so far`);
  for (const item of data.servers || []) {
    const s = item.server || {};
    const meta = (item._meta || {})["io.modelcontextprotocol.registry/official"] || {};
    if (meta.status !== "active" || meta.isLatest === false) continue;
    const remotes = (s.remotes || []).filter((r) => r.url && /^https:\/\//.test(r.url));
    if (!remotes.length || !s.name) continue;
    if (!seen.has(s.name)) {
      seen.set(s.name, {
        name: s.name,
        title: s.title || "",
        description: (s.description || "").slice(0, 500),
        remote_url: remotes[0].url,
        transport: remotes[0].type || "streamable-http",
        website_url: s.websiteUrl || "",
        version: s.version || "",
        updated_at: meta.updatedAt || "",
      });
    }
  }
  cursor = (data.metadata || {}).nextCursor || null;
} while (cursor);
console.log(`scanned ${pages} pages in total`);

let rows = [...seen.values()];
// Vendor/official-looking namespaces first, then most recently updated.
const VENDOR = /^(io\.github\.(github|microsoft|google|stripe|cloudflare|notion|atlassian|slack|docker|kubernetes|hashicorp|mongodb|supabase|vercel|netlify|figma|sentry|linear|hubspot|salesforce|shopify|paypal|openai|anthropic)|com\.(github|stripe|notion|atlassian|slack|docker|mongodb|supabase|vercel|figma|sentry|linear|hubspot|shopify|paypal|cloudflare|google|microsoft))/i;
rows.sort((a, b) => {
  const av = VENDOR.test(a.name) ? 0 : 1;
  const bv = VENDOR.test(b.name) ? 0 : 1;
  if (av !== bv) return av - bv;
  return (b.updated_at || "").localeCompare(a.updated_at || "");
});
const total = rows.length;
rows = rows.slice(0, CAP);
console.log(`harvested ${total} remote-capable active servers; keeping ${rows.length} (cap ${CAP === Infinity ? "none" : CAP})`);

const esc = (v) => `'${String(v ?? "").replace(/'/g, "''")}'`;
const now = new Date().toISOString();
const sql = [
  "DELETE FROM directory_servers;",
  ...rows.map(
    (r) =>
      `INSERT OR REPLACE INTO directory_servers (name, title, description, remote_url, transport, website_url, version, source, updated_at, imported_at) VALUES (${esc(r.name)}, ${esc(r.title)}, ${esc(r.description)}, ${esc(r.remote_url)}, ${esc(r.transport)}, ${esc(r.website_url)}, ${esc(r.version)}, 'official-registry', ${esc(r.updated_at)}, ${esc(now)});`
  ),
].join("\n");
writeFileSync(new URL("../migrations/seed-directory.sql", import.meta.url), sql);
writeFileSync(
  new URL("../hidden-directory-seed.json", import.meta.url),
  JSON.stringify({ total, kept: rows.length, rows }, null, 1)
);
console.log("wrote migrations/seed-directory.sql and hidden-directory-seed.json");
