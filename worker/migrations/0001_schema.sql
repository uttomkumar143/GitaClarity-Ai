-- GitaClarity AI — Normalized D1 Schema (Verified Knowledge Base)
-- Enforces strict foreign keys, canonical status constraints, and Shloka Lock.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS editions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  version TEXT NOT NULL,
  source_reference TEXT NOT NULL,
  is_canonical INTEGER NOT NULL DEFAULT 1 CHECK (is_canonical IN (0, 1))
);

CREATE TABLE IF NOT EXISTS chapters (
  number INTEGER PRIMARY KEY CHECK (number BETWEEN 1 AND 18),
  edition_id TEXT NOT NULL REFERENCES editions(id) ON DELETE RESTRICT,
  verse_count INTEGER NOT NULL CHECK (verse_count > 0),
  sanskrit_name TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  summary_bn TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_hi TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS verses (
  id TEXT PRIMARY KEY,
  edition_id TEXT NOT NULL REFERENCES editions(id) ON DELETE RESTRICT,
  chapter INTEGER NOT NULL REFERENCES chapters(number) ON DELETE RESTRICT CHECK (chapter BETWEEN 1 AND 18),
  verse INTEGER NOT NULL CHECK (verse > 0),
  sanskrit TEXT NOT NULL,
  transliteration TEXT NOT NULL,
  context_bn TEXT NOT NULL,
  context_en TEXT NOT NULL,
  context_hi TEXT NOT NULL,
  why_bn TEXT NOT NULL,
  why_en TEXT NOT NULL,
  why_hi TEXT NOT NULL,
  not_mean_bn TEXT NOT NULL,
  not_mean_en TEXT NOT NULL,
  not_mean_hi TEXT NOT NULL,
  keywords_json TEXT NOT NULL DEFAULT '[]',
  source_attribution TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (
    status IN ('DRAFT', 'SUBMITTED', 'REVIEW', 'VERIFIED', 'PUBLISHED', 'WITHDRAWN')
  ),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  checksum TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  withdrawn_at TEXT,
  UNIQUE (edition_id, chapter, verse)
);

CREATE INDEX IF NOT EXISTS idx_verses_status_chapter ON verses(status, chapter, verse);
CREATE INDEX IF NOT EXISTS idx_verses_updated_at ON verses(updated_at);

CREATE TABLE IF NOT EXISTS translations (
  id TEXT PRIMARY KEY,
  verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('bn', 'en', 'hi')),
  text TEXT NOT NULL,
  translator TEXT NOT NULL,
  license TEXT NOT NULL,
  review_status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (
    review_status IN ('DRAFT', 'SUBMITTED', 'REVIEW', 'VERIFIED', 'PUBLISHED', 'WITHDRAWN')
  ),
  UNIQUE (verse_id, language)
);

CREATE INDEX IF NOT EXISTS idx_translations_verse_lang ON translations(verse_id, language);

CREATE TABLE IF NOT EXISTS interpretations (
  id TEXT PRIMARY KEY,
  verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
  lens TEXT NOT NULL CHECK (lens IN ('modern', 'advaita', 'bhakti')),
  language TEXT NOT NULL CHECK (language IN ('bn', 'en', 'hi')),
  author TEXT NOT NULL,
  source TEXT NOT NULL,
  content TEXT NOT NULL,
  license TEXT NOT NULL,
  review_status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (
    review_status IN ('DRAFT', 'SUBMITTED', 'REVIEW', 'VERIFIED', 'PUBLISHED', 'WITHDRAWN')
  ),
  UNIQUE (verse_id, lens, language)
);

CREATE INDEX IF NOT EXISTS idx_interpretations_verse ON interpretations(verse_id, language, lens);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  subtitle_bn TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  subtitle_hi TEXT NOT NULL,
  description_bn TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_hi TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS verse_tags (
  verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (verse_id, topic_id)
);

CREATE INDEX IF NOT EXISTS idx_verse_tags_topic ON verse_tags(topic_id);

CREATE TABLE IF NOT EXISTS corpus_versions (
  version TEXT PRIMARY KEY,
  edition_id TEXT NOT NULL REFERENCES editions(id) ON DELETE RESTRICT,
  published_count INTEGER NOT NULL CHECK (published_count >= 0),
  corpus_checksum TEXT NOT NULL,
  release_notes TEXT NOT NULL DEFAULT '',
  published_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS review_history (
  id TEXT PRIMARY KEY,
  verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('CREATE', 'SUBMIT', 'VERIFY', 'PUBLISH', 'UPDATE', 'WITHDRAW')),
  previous_status TEXT,
  new_status TEXT NOT NULL CHECK (
    new_status IN ('DRAFT', 'SUBMITTED', 'REVIEW', 'VERIFIED', 'PUBLISHED', 'WITHDRAWN')
  ),
  version INTEGER NOT NULL DEFAULT 1,
  reviewer_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_review_history_verse ON review_history(verse_id, created_at);

CREATE TABLE IF NOT EXISTS sync_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL CHECK (event_type IN ('INSERT', 'UPDATE', 'WITHDRAW')),
  verse_id TEXT NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  checksum TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sync_events_created_at ON sync_events(created_at, seq);

CREATE TABLE IF NOT EXISTS content_reports (
  id TEXT PRIMARY KEY,
  verse_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (length(reason) BETWEEN 5 AND 400),
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('bn', 'en', 'hi')),
  client_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_content_reports_status ON content_reports(status, created_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1
);
