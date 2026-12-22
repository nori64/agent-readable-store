-- Agent Port directory: carry the icon and source/package links from the
-- registry listing, so a directory entry can show its logo and where its
-- code and package live (requested by a listed developer, 2026-12-22).
ALTER TABLE directory_servers ADD COLUMN icon TEXT;
ALTER TABLE directory_servers ADD COLUMN repository_url TEXT;
ALTER TABLE directory_servers ADD COLUMN package_url TEXT;
