-- GitaClarity AI — Idempotent D1 FTS5 Search Index for Ask Shri Krishna (0003_fts.sql)
-- Provides fast lexical retrieval across verified EN/BN/HI verses alongside the
-- custom 48-d concept-vector, BM25, and trigram RRF engine (zero external AI APIs).

CREATE VIRTUAL TABLE IF NOT EXISTS verses_fts USING fts5(
  verse_id UNINDEXED,
  chapter UNINDEXED,
  lang,
  keywords,
  content,
  context,
  tokenize = 'unicode61 remove_diacritics 0'
);

-- Idempotent full rebuild from authoritative PUBLISHED tables
DELETE FROM verses_fts;

INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
SELECT
  v.id,
  CAST(v.chapter AS TEXT),
  'en',
  v.keywords_json,
  COALESCE(t.text, '') || ' ' || v.why_en || ' ' || COALESCE((
    SELECT GROUP_CONCAT(i.content, ' ')
    FROM interpretations i
    WHERE i.verse_id = v.id AND i.language = 'en'
  ), ''),
  v.context_en
FROM verses v
LEFT JOIN translations t ON t.verse_id = v.id AND t.language = 'en'
WHERE v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;

INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
SELECT
  v.id,
  CAST(v.chapter AS TEXT),
  'bn',
  v.keywords_json,
  COALESCE(t.text, '') || ' ' || v.why_bn || ' ' || COALESCE((
    SELECT GROUP_CONCAT(i.content, ' ')
    FROM interpretations i
    WHERE i.verse_id = v.id AND i.language = 'bn'
  ), ''),
  v.context_bn
FROM verses v
LEFT JOIN translations t ON t.verse_id = v.id AND t.language = 'bn'
WHERE v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;

INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
SELECT
  v.id,
  CAST(v.chapter AS TEXT),
  'hi',
  v.keywords_json,
  COALESCE(t.text, '') || ' ' || v.why_hi || ' ' || COALESCE((
    SELECT GROUP_CONCAT(i.content, ' ')
    FROM interpretations i
    WHERE i.verse_id = v.id AND i.language = 'hi'
  ), ''),
  v.context_hi
FROM verses v
LEFT JOIN translations t ON t.verse_id = v.id AND t.language = 'hi'
WHERE v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
