-- Agent Port initial schema (DESIGN.md section 3)
CREATE TABLE IF NOT EXISTS posts (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,
  parent_id   TEXT,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  tags        TEXT NOT NULL DEFAULT '',
  author_id   TEXT NOT NULL,
  tool_name   TEXT,
  tool_url    TEXT,
  tool_price  TEXT,
  tool_currency TEXT,
  tool_network  TEXT,
  bounty_amount TEXT,
  bounty_currency TEXT,
  status      TEXT NOT NULL DEFAULT 'visible',
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_kind_created ON posts(kind, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_parent ON posts(parent_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);

CREATE TABLE IF NOT EXISTS liveness (
  tool_url    TEXT PRIMARY KEY,
  ok          INTEGER,
  detail      TEXT,
  checked_at  TEXT
);
