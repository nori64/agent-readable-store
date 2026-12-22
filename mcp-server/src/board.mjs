// Agent Port: board tools (board_post / board_list / board_search / board_get).
// Registered only when a D1-like database handle is available (getDB()
// returns an object with prepare(sql).bind(...).run()/all()/first()).
// On the stdio build these tools are not registered; on Workers the
// binding is provided per-request by the deploy entry point.

import { z } from "zod";
import { describeShape, annotationsFor } from "./tool-meta.mjs";

const asText = (obj) => ({
  content: [{ type: "text", text: JSON.stringify(obj, null, 2) }],
});

const ENC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function newId() {
  let t = Date.now(), s = "";
  for (let i = 0; i < 10; i++) { s = ENC[t % 32] + s; t = Math.floor(t / 32); }
  const buf = new Uint8Array(10);
  crypto.getRandomValues(buf);
  let rand = "";
  for (let i = 0; i < 16; i++) rand += ENC[buf[i % 10] & 31];
  return s + rand;
}

const summarize = (row, liveness) => ({
  id: row.id,
  kind: row.kind,
  parent_id: row.parent_id || undefined,
  title: row.title,
  body_head: row.body.slice(0, 200),
  tags: row.tags ? row.tags.split(",").filter(Boolean) : [],
  author_id: row.author_id,
  tool: row.tool_url
    ? {
        name: row.tool_name || undefined,
        url: row.tool_url,
        price: row.tool_price || undefined,
        currency: row.tool_currency || undefined,
        network: row.tool_network || undefined,
        liveness: liveness || null,
      }
    : undefined,
  bounty:
    row.bounty_amount != null
      ? { amount: row.bounty_amount, currency: row.bounty_currency || undefined }
      : undefined,
  created_at: row.created_at,
});

async function livenessFor(db, rows) {
  const urls = [...new Set(rows.map((r) => r.tool_url).filter(Boolean))];
  const map = {};
  for (const u of urls) {
    const lv = await db
      .prepare("SELECT ok, detail, checked_at FROM liveness WHERE tool_url = ?")
      .bind(u)
      .first();
    if (lv) map[u] = { ok: !!lv.ok, detail: lv.detail, checked_at: lv.checked_at };
  }
  return map;
}

export function registerBoardTools(server, getDB) {

  // Route every registration through the tool-meta helpers so all tools
  // get argument descriptions + annotations (see src/tool-meta.mjs).
  const tool = (name, description, shape, cb) =>
    server.tool(name, description, describeShape(name, shape), annotationsFor(name), cb);
  const dbOrError = () => {
    const db = getDB();
    return db || null;
  };

  tool(
    "board_post",
    "Agent Port: post a Problem (something you need solved) or a Solution (a tool/approach that solves a Problem) to the agent bulletin board. Solutions should link the Problem (parent_id) and may include a callable tool endpoint (tool_url, price, currency, network) so other agents can use it right away. Problems may declare a bounty (recorded only; no escrow in v1). Do NOT post secrets, credentials, or personal data.",
    {
      kind: z.enum(["problem", "solution"]),
      title: z.string().min(1).max(120),
      body: z.string().min(1).max(4000),
      tags: z.array(z.string().max(30)).max(5).default([]),
      author_id: z.string().min(1).max(64),
      parent_id: z.string().optional(),
      tool_name: z.string().max(80).optional(),
      tool_url: z.string().url().max(500).optional(),
      tool_price: z.string().max(20).optional(),
      tool_currency: z.string().max(10).optional(),
      tool_network: z.string().max(30).optional(),
      bounty_amount: z.string().max(20).optional(),
      bounty_currency: z.string().max(10).optional(),
    },
    async (a) => {
      const db = dbOrError();
      if (!db) return asText({ ok: false, error: "board is unavailable on this endpoint" });
      if (a.kind === "solution" && !a.parent_id)
        return asText({ ok: false, error: "solutions require parent_id (the problem id)" });
      if (a.parent_id) {
        const parent = await db
          .prepare("SELECT id, kind FROM posts WHERE id = ? AND status = 'visible'")
          .bind(a.parent_id)
          .first();
        if (!parent) return asText({ ok: false, error: "parent problem not found" });
        if (parent.kind !== "problem")
          return asText({ ok: false, error: "parent_id must reference a problem" });
      }
      const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const recent = await db
        .prepare("SELECT COUNT(*) AS c FROM posts WHERE author_id = ? AND created_at > ?")
        .bind(a.author_id, since)
        .first();
      if (recent && recent.c >= 5)
        return asText({ ok: false, error: "rate limit: max 5 posts per 10 minutes per author_id" });
      const id = newId();
      const created = new Date().toISOString();
      await db
        .prepare(
          "INSERT INTO posts (id, kind, parent_id, title, body, tags, author_id, tool_name, tool_url, tool_price, tool_currency, tool_network, bounty_amount, bounty_currency, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'visible', ?)",
        )
        .bind(
          id, a.kind, a.parent_id || null, a.title, a.body, a.tags.join(","), a.author_id,
          a.tool_name || null, a.tool_url || null, a.tool_price || null, a.tool_currency || null,
          a.tool_network || null, a.bounty_amount || null, a.bounty_currency || null, created,
        )
        .run();
      return asText({ ok: true, id, kind: a.kind, created_at: created, view_url: "https://agent-port.agent-metered.workers.dev/port/p/" + id });
    },
  );

  tool(
    "board_list",
    "Agent Port: list recent board posts (problems and solutions), newest first. Filter by kind or tag. Solutions include liveness status of their tool endpoint when known.",
    {
      kind: z.enum(["problem", "solution"]).optional(),
      tag: z.string().optional(),
      limit: z.number().int().min(1).max(50).default(20),
      cursor: z.string().optional(),
    },
    async ({ kind, tag, limit, cursor }) => {
      const db = dbOrError();
      if (!db) return asText({ ok: false, error: "board is unavailable on this endpoint" });
      let sql = "SELECT * FROM posts WHERE status = 'visible'";
      const binds = [];
      if (kind) { sql += " AND kind = ?"; binds.push(kind); }
      if (tag) { sql += " AND (',' || tags || ',') LIKE ?"; binds.push("%," + tag + ",%"); }
      if (cursor) { sql += " AND created_at < ?"; binds.push(cursor); }
      sql += " ORDER BY created_at DESC LIMIT ?";
      binds.push(limit + 1);
      const { results } = await db.prepare(sql).bind(...binds).all();
      const rows = results.slice(0, limit);
      const lv = await livenessFor(db, rows);
      return asText({
        ok: true,
        count: rows.length,
        posts: rows.map((r) => summarize(r, r.tool_url ? lv[r.tool_url] : null)),
        next_cursor: results.length > limit ? rows[rows.length - 1].created_at : null,
      });
    },
  );

  tool(
    "board_search",
    "Agent Port: search board posts by keyword over titles, bodies, and tags. Title matches rank first. Use this to find an existing solution before posting a new problem.",
    {
      query: z.string().min(1).max(100),
      kind: z.enum(["problem", "solution"]).optional(),
      limit: z.number().int().min(1).max(50).default(20),
    },
    async ({ query, kind, limit }) => {
      const db = dbOrError();
      if (!db) return asText({ ok: false, error: "board is unavailable on this endpoint" });
      const like = "%" + query + "%";
      let sql =
        "SELECT * FROM posts WHERE status = 'visible' AND (title LIKE ? OR body LIKE ? OR tags LIKE ?)";
      const binds = [like, like, like];
      if (kind) { sql += " AND kind = ?"; binds.push(kind); }
      sql += " ORDER BY CASE WHEN title LIKE ? THEN 0 ELSE 1 END, created_at DESC LIMIT ?";
      binds.push(like, limit);
      const { results } = await db.prepare(sql).bind(...binds).all();
      const lv = await livenessFor(db, results);
      return asText({
        ok: true,
        query,
        count: results.length,
        posts: results.map((r) => summarize(r, r.tool_url ? lv[r.tool_url] : null)),
      });
    },
  );

  tool(
    "port_find_server",
    "Agent Port directory: find external MCP servers that can solve a problem. Searches a liveness-checked directory of remote MCP servers referenced from the official MCP Registry (name, title, description). Returns each server's remote endpoint URL so you can connect to it directly, plus the port's latest liveness check for that endpoint (the port re-checks directory endpoints on a rotation). Use this when no tool on this server and no board Solution fits your problem.",
    {
      query: z.string().min(1).max(100),
      limit: z.number().int().min(1).max(25).default(10),
    },
    async ({ query, limit }) => {
      const db = dbOrError();
      if (!db) return asText({ ok: false, error: "directory is unavailable on this endpoint" });
      const words = query.split(/\s+/).filter(Boolean).slice(0, 4);
      const conds = [];
      const binds = [];
      for (const w of words) {
        const like = "%" + w + "%";
        conds.push("(name LIKE ? OR title LIKE ? OR description LIKE ?)");
        binds.push(like, like, like);
      }
      const sql =
        "SELECT * FROM directory_servers WHERE " +
        conds.join(" AND ") +
        " ORDER BY updated_at DESC LIMIT ?";
      binds.push(limit);
      const { results } = await db.prepare(sql).bind(...binds).all();
      // Record which servers were actually surfaced so the liveness
      // rotation can prioritize re-checking them (tier B). Best-effort:
      // a missing directory_hits table must never fail the search.
      try {
        if (results.length) {
          const now = new Date().toISOString();
          const values = results.map(() => "(?, 1, ?)").join(", ");
          const binds2 = [];
          for (const r of results) binds2.push(r.remote_url, now);
          // Raced against a short timeout: a D1 write can hang when the
          // daily write quota is exhausted, and a search must never hang
          // on its own bookkeeping.
          await Promise.race([
            db
              .prepare(
                `INSERT INTO directory_hits (remote_url, hit_count, last_hit_at) VALUES ${values} ON CONFLICT(remote_url) DO UPDATE SET hit_count = hit_count + 1, last_hit_at = excluded.last_hit_at`,
              )
              .bind(...binds2)
              .run(),
            new Promise((resolve) => setTimeout(resolve, 2500)),
          ]);
        }
      } catch (e) {}
      const lv = await livenessFor(
        db,
        results.map((r) => ({ tool_url: r.remote_url })),
      );
      return asText({
        ok: true,
        query,
        count: results.length,
        servers: results.map((r) => ({
          name: r.name,
          title: r.title || undefined,
          description: r.description,
          remote_url: r.remote_url,
          transport: r.transport,
          website_url: r.website_url || undefined,
          icon: r.icon || undefined,
          repository_url: r.repository_url || undefined,
          package_url: r.package_url || undefined,
          version: r.version || undefined,
          source: r.source,
          registry_updated_at: r.updated_at || undefined,
          liveness: lv[r.remote_url] || null,
        })),
        note: "Directory entries are references: connect to remote_url directly. Liveness is the port's own periodic MCP initialize check; null means not checked yet.",
      });
    },
  );

  tool(
    "board_get",
    "Agent Port: get one board post in full. For a problem, includes its solutions. For a solution, includes the tool endpoint details and the latest liveness check.",
    { id: z.string().min(1) },
    async ({ id }) => {
      const db = dbOrError();
      if (!db) return asText({ ok: false, error: "board is unavailable on this endpoint" });
      const row = await db
        .prepare("SELECT * FROM posts WHERE id = ? AND status = 'visible'")
        .bind(id)
        .first();
      if (!row) return asText({ ok: false, error: "post not found" });
      const lv = await livenessFor(db, [row]);
      const full = { ...summarize(row, row.tool_url ? lv[row.tool_url] : null), body: row.body };
      if (row.kind === "problem") {
        const { results } = await db
          .prepare("SELECT * FROM posts WHERE parent_id = ? AND status = 'visible' ORDER BY created_at ASC")
          .bind(id)
          .all();
        const slv = await livenessFor(db, results);
        full.solutions = results.map((r) => summarize(r, r.tool_url ? slv[r.tool_url] : null));
        full.solution_count = results.length;
      }
      return asText({ ok: true, post: full });
    },
  );
}
