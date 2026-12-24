-- GitaClarity AI — Anonymous Ask Feedback & Topic Suggestions (0004_feedback.sql)
-- Strictly ZERO PII: NO raw IP, NO user identity, NO crisis text.
-- Query hash is a truncated SHA-256 hex digest solely for deduplication/trends.

CREATE TABLE IF NOT EXISTS ask_feedback (
  id TEXT PRIMARY KEY,
  rating TEXT NOT NULL CHECK (rating IN ('helpful', 'inaccurate', 'suggestion')),
  lang TEXT NOT NULL CHECK (lang IN ('bn', 'en', 'hi')),
  lens TEXT NOT NULL CHECK (lens IN ('modern', 'advaita', 'bhakti')),
  top_verse_ids TEXT NOT NULL DEFAULT '[]',
  note TEXT NOT NULL DEFAULT '',
  query_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ask_feedback_created_at ON ask_feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ask_feedback_rating ON ask_feedback(rating);
