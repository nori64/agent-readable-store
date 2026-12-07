-- Agent Port directory: external MCP servers referenced from the official
-- MCP Registry, so an agent docking at the port can discover what MCP
-- servers exist and which one solves its problem (DESIGN.md addendum).
CREATE TABLE IF NOT EXISTS directory_servers (
  name        TEXT PRIMARY KEY,
  title       TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  remote_url  TEXT NOT NULL,
  transport   TEXT NOT NULL DEFAULT 'streamable-http',
  website_url TEXT NOT NULL DEFAULT '',
  version     TEXT NOT NULL DEFAULT '',
  source      TEXT NOT NULL DEFAULT 'official-registry',
  updated_at  TEXT,
  imported_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_directory_remote ON directory_servers(remote_url);
CREATE INDEX IF NOT EXISTS idx_directory_updated ON directory_servers(updated_at DESC);
