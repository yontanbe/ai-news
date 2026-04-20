-- AI News schema. Safe to run repeatedly.

CREATE TABLE IF NOT EXISTS articles (
  id              BIGSERIAL PRIMARY KEY,
  url             TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL,
  summary         TEXT,
  ai_summary      TEXT,
  source          TEXT NOT NULL,
  source_category TEXT NOT NULL,
  author          TEXT,
  image_url       TEXT,
  tags            TEXT[] DEFAULT '{}',
  published_at    TIMESTAMPTZ NOT NULL,
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS articles_published_at_idx ON articles (published_at DESC);
CREATE INDEX IF NOT EXISTS articles_source_idx       ON articles (source);
CREATE INDEX IF NOT EXISTS articles_category_idx     ON articles (source_category);
CREATE INDEX IF NOT EXISTS articles_tags_idx         ON articles USING GIN (tags);

CREATE TABLE IF NOT EXISTS ingest_runs (
  id            BIGSERIAL PRIMARY KEY,
  started_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at   TIMESTAMPTZ,
  sources_ok    INT DEFAULT 0,
  sources_fail  INT DEFAULT 0,
  new_articles  INT DEFAULT 0,
  error         TEXT
);
