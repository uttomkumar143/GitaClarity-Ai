-- GitaClarity AI — FTS5 Synchronization Triggers & Published-Only Hardening (0005_fts_triggers.sql)
-- Resolves IND-10 / AUT-FTS-001.
--
-- LOCAL DRAFT FOR REVIEW — DO NOT RUN AGAINST PRODUCTION D1 WITHOUT BACKUP & OWNER APPROVAL.
-- NOTE (Cloudflare D1 export limitation): D1 REST /export does not support virtual FTS5 tables.
-- Before any D1 REST export, drop verses_fts triggers and virtual table, export, then re-run
-- 0003_fts.sql and 0005_fts_triggers.sql.
--
-- Fixes TWO defects found during audit of 0003_fts.sql:
--   1. Adds AFTER INSERT / UPDATE / DELETE triggers on verses, translations, and interpretations
--      so withdrawn, deleted, or edited rows never leave stale candidates in verses_fts.
--   2. Enforces review_status = 'PUBLISHED' on translations and interpretations joins inside
--      both triggers and the idempotent rebuild so unpublished draft/review text never enters FTS.

-- Clean up prior triggers for strict idempotency
CREATE VIRTUAL TABLE IF NOT EXISTS verses_fts USING fts5(
  verse_id UNINDEXED,
  chapter UNINDEXED,
  lang,
  keywords,
  content,
  context,
  tokenize = 'unicode61 remove_diacritics 0'
);

DROP TRIGGER IF EXISTS trg_verses_fts_after_insert;
DROP TRIGGER IF EXISTS trg_verses_fts_after_update_remove;
DROP TRIGGER IF EXISTS trg_verses_fts_after_update_publish;
DROP TRIGGER IF EXISTS trg_verses_fts_after_delete;
DROP TRIGGER IF EXISTS trg_translations_fts_after_insert;
DROP TRIGGER IF EXISTS trg_translations_fts_after_update;
DROP TRIGGER IF EXISTS trg_translations_fts_after_delete;
DROP TRIGGER IF EXISTS trg_interpretations_fts_after_insert;
DROP TRIGGER IF EXISTS trg_interpretations_fts_after_update;
DROP TRIGGER IF EXISTS trg_interpretations_fts_after_delete;

-- 1. VERSES: Insert (published & non-withdrawn only)
CREATE TRIGGER trg_verses_fts_after_insert
AFTER INSERT ON verses
WHEN NEW.status = 'PUBLISHED' AND NEW.withdrawn_at IS NULL
BEGIN
  DELETE FROM verses_fts WHERE verse_id = NEW.id;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    NEW.id,
    CAST(NEW.chapter AS TEXT),
    'en',
    NEW.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = NEW.id AND t.language = 'en' AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' || NEW.why_en || ' ' || COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = NEW.id AND i.language = 'en' AND i.review_status = 'PUBLISHED'
    ), ''),
    NEW.context_en;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    NEW.id,
    CAST(NEW.chapter AS TEXT),
    'bn',
    NEW.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = NEW.id AND t.language = 'bn' AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' || NEW.why_bn || ' ' || COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = NEW.id AND i.language = 'bn' AND i.review_status = 'PUBLISHED'
    ), ''),
    NEW.context_bn;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    NEW.id,
    CAST(NEW.chapter AS TEXT),
    'hi',
    NEW.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = NEW.id AND t.language = 'hi' AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' || NEW.why_hi || ' ' || COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = NEW.id AND i.language = 'hi' AND i.review_status = 'PUBLISHED'
    ), ''),
    NEW.context_hi;
END;

-- 2. VERSES: Update -> Withdraw / Unpublish (removes stale candidates)
CREATE TRIGGER trg_verses_fts_after_update_remove
AFTER UPDATE ON verses
WHEN NEW.status != 'PUBLISHED' OR NEW.withdrawn_at IS NOT NULL
BEGIN
  DELETE FROM verses_fts WHERE verse_id = OLD.id OR verse_id = NEW.id;
END;

-- 3. VERSES: Update -> Published edit or Republish (refreshes FTS cleanly)
CREATE TRIGGER trg_verses_fts_after_update_publish
AFTER UPDATE ON verses
WHEN NEW.status = 'PUBLISHED' AND NEW.withdrawn_at IS NULL
BEGIN
  DELETE FROM verses_fts WHERE verse_id = OLD.id OR verse_id = NEW.id;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    NEW.id,
    CAST(NEW.chapter AS TEXT),
    'en',
    NEW.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = NEW.id AND t.language = 'en' AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' || NEW.why_en || ' ' || COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = NEW.id AND i.language = 'en' AND i.review_status = 'PUBLISHED'
    ), ''),
    NEW.context_en;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    NEW.id,
    CAST(NEW.chapter AS TEXT),
    'bn',
    NEW.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = NEW.id AND t.language = 'bn' AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' || NEW.why_bn || ' ' || COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = NEW.id AND i.language = 'bn' AND i.review_status = 'PUBLISHED'
    ), ''),
    NEW.context_bn;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    NEW.id,
    CAST(NEW.chapter AS TEXT),
    'hi',
    NEW.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = NEW.id AND t.language = 'hi' AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' || NEW.why_hi || ' ' || COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = NEW.id AND i.language = 'hi' AND i.review_status = 'PUBLISHED'
    ), ''),
    NEW.context_hi;
END;

-- 4. VERSES: Delete
CREATE TRIGGER trg_verses_fts_after_delete
AFTER DELETE ON verses
BEGIN
  DELETE FROM verses_fts WHERE verse_id = OLD.id;
END;

-- 5. TRANSLATIONS: Insert
CREATE TRIGGER trg_translations_fts_after_insert
AFTER INSERT ON translations
BEGIN
  DELETE FROM verses_fts WHERE verse_id = NEW.verse_id AND lang = NEW.language;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    NEW.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = NEW.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN NEW.language = 'en' THEN v.why_en WHEN NEW.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = NEW.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN NEW.language = 'en' THEN v.context_en WHEN NEW.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE v.id = NEW.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
END;

-- 6. TRANSLATIONS: Update (handles text edits, review_status changes, withdrawal, and key moves)
CREATE TRIGGER trg_translations_fts_after_update
AFTER UPDATE ON translations
BEGIN
  DELETE FROM verses_fts
  WHERE (verse_id = OLD.verse_id AND lang = OLD.language)
     OR (verse_id = NEW.verse_id AND lang = NEW.language);

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    OLD.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = OLD.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN OLD.language = 'en' THEN v.why_en WHEN OLD.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = OLD.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN OLD.language = 'en' THEN v.context_en WHEN OLD.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE (OLD.verse_id != NEW.verse_id OR OLD.language != NEW.language)
    AND v.id = OLD.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    NEW.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = NEW.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN NEW.language = 'en' THEN v.why_en WHEN NEW.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = NEW.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN NEW.language = 'en' THEN v.context_en WHEN NEW.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE v.id = NEW.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
END;

-- 7. TRANSLATIONS: Delete
CREATE TRIGGER trg_translations_fts_after_delete
AFTER DELETE ON translations
BEGIN
  DELETE FROM verses_fts WHERE verse_id = OLD.verse_id AND lang = OLD.language;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    OLD.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = OLD.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN OLD.language = 'en' THEN v.why_en WHEN OLD.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = OLD.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN OLD.language = 'en' THEN v.context_en WHEN OLD.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE v.id = OLD.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
END;

-- 8. INTERPRETATIONS: Insert
CREATE TRIGGER trg_interpretations_fts_after_insert
AFTER INSERT ON interpretations
BEGIN
  DELETE FROM verses_fts WHERE verse_id = NEW.verse_id AND lang = NEW.language;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    NEW.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = NEW.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN NEW.language = 'en' THEN v.why_en WHEN NEW.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = NEW.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN NEW.language = 'en' THEN v.context_en WHEN NEW.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE v.id = NEW.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
END;

-- 9. INTERPRETATIONS: Update
CREATE TRIGGER trg_interpretations_fts_after_update
AFTER UPDATE ON interpretations
BEGIN
  DELETE FROM verses_fts
  WHERE (verse_id = OLD.verse_id AND lang = OLD.language)
     OR (verse_id = NEW.verse_id AND lang = NEW.language);

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    OLD.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = OLD.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN OLD.language = 'en' THEN v.why_en WHEN OLD.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = OLD.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN OLD.language = 'en' THEN v.context_en WHEN OLD.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE (OLD.verse_id != NEW.verse_id OR OLD.language != NEW.language)
    AND v.id = OLD.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    NEW.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = NEW.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN NEW.language = 'en' THEN v.why_en WHEN NEW.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = NEW.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN NEW.language = 'en' THEN v.context_en WHEN NEW.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE v.id = NEW.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
END;

-- 10. INTERPRETATIONS: Delete
CREATE TRIGGER trg_interpretations_fts_after_delete
AFTER DELETE ON interpretations
BEGIN
  DELETE FROM verses_fts WHERE verse_id = OLD.verse_id AND lang = OLD.language;

  INSERT INTO verses_fts (verse_id, chapter, lang, keywords, content, context)
  SELECT
    v.id,
    CAST(v.chapter AS TEXT),
    OLD.language,
    v.keywords_json,
    COALESCE((
      SELECT t.text FROM translations t
      WHERE t.verse_id = v.id AND t.language = OLD.language AND t.review_status = 'PUBLISHED'
      LIMIT 1
    ), '') || ' ' ||
    CASE WHEN OLD.language = 'en' THEN v.why_en WHEN OLD.language = 'bn' THEN v.why_bn ELSE v.why_hi END || ' ' ||
    COALESCE((
      SELECT GROUP_CONCAT(i.content, ' ') FROM interpretations i
      WHERE i.verse_id = v.id AND i.language = OLD.language AND i.review_status = 'PUBLISHED'
    ), ''),
    CASE WHEN OLD.language = 'en' THEN v.context_en WHEN OLD.language = 'bn' THEN v.context_bn ELSE v.context_hi END
  FROM verses v
  WHERE v.id = OLD.verse_id AND v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
END;

-- Idempotent full rebuild enforcing review_status = 'PUBLISHED' across child tables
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
    WHERE i.verse_id = v.id AND i.language = 'en' AND i.review_status = 'PUBLISHED'
  ), ''),
  v.context_en
FROM verses v
LEFT JOIN translations t ON t.verse_id = v.id AND t.language = 'en' AND t.review_status = 'PUBLISHED'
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
    WHERE i.verse_id = v.id AND i.language = 'bn' AND i.review_status = 'PUBLISHED'
  ), ''),
  v.context_bn
FROM verses v
LEFT JOIN translations t ON t.verse_id = v.id AND t.language = 'bn' AND t.review_status = 'PUBLISHED'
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
    WHERE i.verse_id = v.id AND i.language = 'hi' AND i.review_status = 'PUBLISHED'
  ), ''),
  v.context_hi
FROM verses v
LEFT JOIN translations t ON t.verse_id = v.id AND t.language = 'hi' AND t.review_status = 'PUBLISHED'
WHERE v.status = 'PUBLISHED' AND v.withdrawn_at IS NULL;
