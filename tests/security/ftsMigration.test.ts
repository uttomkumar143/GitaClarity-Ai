/**
 * GitaClarity AI — Phase 2/3 Real Disposable SQLite FTS5 Migration & Trigger Test.
 * Tests worker/migrations/0001..0005 directly on an in-memory SQLite FTS5 database
 * via Python's stdlib sqlite3 (never touches production D1).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const PY_SCRIPT = String.raw`
import json, sqlite3, sys

repo = sys.argv[1]
con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON;")

def run_sql_file(rel):
    with open(f"{repo}/{rel}", "r", encoding="utf-8") as f:
        con.executescript(f.read())

# 1. Apply real migrations 0001..0004 (full 700-verse seed)
run_sql_file("worker/migrations/0001_schema.sql")
run_sql_file("worker/migrations/0002_seed.sql")
run_sql_file("worker/migrations/0003_fts.sql")
run_sql_file("worker/migrations/0004_feedback.sql")

initial_count = con.execute("SELECT COUNT(*) FROM verses_fts").fetchone()[0]
assert initial_count == 2100, f"expected 2100, got {initial_count}"

# Inject a DRAFT translation word BEFORE 0005 to confirm 0005 scrubs unpublished child text
con.execute("UPDATE translations SET text = 'UNPUBSCRUBTOKEN', review_status = 'DRAFT' WHERE verse_id = 'BG-2.47' AND language = 'en'")
# Also leave a stale withdrawn row in verses_fts (simulating IND-10 pre-0005)
con.execute("UPDATE verses SET status = 'WITHDRAWN', withdrawn_at = '2026-12-26T00:00:00Z' WHERE id = 'BG-1.1'")
stale_before = con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-1.1'").fetchone()[0]
assert stale_before == 3, f"expected 3 stale rows before 0005, got {stale_before}"

# 2. Apply 0005_fts_triggers.sql TWICE (idempotency check)
run_sql_file("worker/migrations/0005_fts_triggers.sql")
run_sql_file("worker/migrations/0005_fts_triggers.sql")

stale_after = con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-1.1'").fetchone()[0]
assert stale_after == 0, f"expected 0 stale rows after 0005, got {stale_after}"
scrub_hit = con.execute("SELECT COUNT(*) FROM verses_fts WHERE verses_fts MATCH '\"UNPUBSCRUBTOKEN\"'").fetchone()[0]
assert scrub_hit == 0, f"draft translation text leaked into FTS: {scrub_hit}"

# Restore BG-1.1 & BG-2.47 to clean published baseline for remaining checks
con.execute("UPDATE verses SET status = 'PUBLISHED', withdrawn_at = NULL WHERE id = 'BG-1.1'")
con.execute("UPDATE translations SET text = 'You have a right to action alone', review_status = 'PUBLISHED' WHERE verse_id = 'BG-2.47' AND language = 'en'")
assert con.execute("SELECT COUNT(*) FROM verses_fts").fetchone()[0] == 2100

def fts_hits(token, lang=None):
    if lang:
        return [r[0] for r in con.execute("SELECT verse_id FROM verses_fts WHERE verses_fts MATCH ? AND lang = ?", (f'"{token}"', lang)).fetchall()]
    return [r[0] for r in con.execute("SELECT verse_id FROM verses_fts WHERE verses_fts MATCH ?", (f'"{token}"',)).fetchall()]

# 3. Verse INSERT: DRAFT excluded, PUBLISHED included
con.execute("""INSERT INTO verses (id, edition_id, chapter, verse, sanskrit, transliteration,
  context_bn, context_en, context_hi, why_bn, why_en, why_hi,
  not_mean_bn, not_mean_en, not_mean_hi, keywords_json, source_attribution, status, version, checksum)
  VALUES ('BG-18.99', 'standard-700', 18, 99, 'test', 'test',
  'ctxbn', 'DRAFTINSERTTEST', 'ctxhi', 'whybn', 'whyen', 'whyhi',
  'nmbn', 'nmen', 'nmhi', '[]', 'test', 'DRAFT', 1, '0000000000000000')""")
assert fts_hits("DRAFTINSERTTEST") == [], "DRAFT insert leaked into FTS"
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 0

# 4. Publication (DRAFT -> PUBLISHED)
con.execute("UPDATE verses SET status = 'PUBLISHED', why_en = 'PUBNOWTOKEN' WHERE id = 'BG-18.99'")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 3
assert fts_hits("PUBNOWTOKEN", "en") == ["BG-18.99"]

# 5. Verse content UPDATE (old token removed, new token searchable)
con.execute("UPDATE verses SET why_en = 'UPDATEDWHYTOKEN' WHERE id = 'BG-18.99'")
assert fts_hits("PUBNOWTOKEN", "en") == []
assert fts_hits("UPDATEDWHYTOKEN", "en") == ["BG-18.99"]

# 6. Translation INSERT (DRAFT ignored) -> PUBLISH -> UPDATE -> WITHDRAW -> DELETE
con.execute("INSERT INTO translations (id, verse_id, language, text, translator, license, review_status) VALUES ('tr-test-en', 'BG-18.99', 'en', 'TRDRAFTTOKEN', 't', 'l', 'DRAFT')")
assert fts_hits("TRDRAFTTOKEN", "en") == []
con.execute("UPDATE translations SET review_status = 'PUBLISHED', text = 'TRPUBTOKEN' WHERE id = 'tr-test-en'")
assert fts_hits("TRPUBTOKEN", "en") == ["BG-18.99"]
con.execute("UPDATE translations SET text = 'TREDITEDTOKEN' WHERE id = 'tr-test-en'")
assert fts_hits("TRPUBTOKEN", "en") == []
assert fts_hits("TREDITEDTOKEN", "en") == ["BG-18.99"]
con.execute("UPDATE translations SET review_status = 'WITHDRAWN' WHERE id = 'tr-test-en'")
assert fts_hits("TREDITEDTOKEN", "en") == []
assert fts_hits("UPDATEDWHYTOKEN", "en") == ["BG-18.99"]
con.execute("UPDATE translations SET review_status = 'PUBLISHED', text = 'TRDELETECHECK' WHERE id = 'tr-test-en'")
assert fts_hits("TRDELETECHECK", "en") == ["BG-18.99"]
con.execute("DELETE FROM translations WHERE id = 'tr-test-en'")
assert fts_hits("TRDELETECHECK", "en") == []

# 7. Interpretation INSERT (DRAFT ignored) -> PUBLISH -> UPDATE -> WITHDRAW -> DELETE
con.execute("INSERT INTO interpretations (id, verse_id, lens, language, author, source, content, license, review_status) VALUES ('int-test-en', 'BG-18.99', 'modern', 'en', 'a', 's', 'INTDRAFTTOKEN', 'l', 'DRAFT')")
assert fts_hits("INTDRAFTTOKEN", "en") == []
con.execute("UPDATE interpretations SET review_status = 'PUBLISHED', content = 'INTPUBTOKEN' WHERE id = 'int-test-en'")
assert fts_hits("INTPUBTOKEN", "en") == ["BG-18.99"]
con.execute("UPDATE interpretations SET content = 'INTEDITEDTOKEN' WHERE id = 'int-test-en'")
assert fts_hits("INTPUBTOKEN", "en") == []
assert fts_hits("INTEDITEDTOKEN", "en") == ["BG-18.99"]
con.execute("UPDATE interpretations SET review_status = 'WITHDRAWN' WHERE id = 'int-test-en'")
assert fts_hits("INTEDITEDTOKEN", "en") == []
con.execute("UPDATE interpretations SET review_status = 'PUBLISHED', content = 'INTDELCHECK' WHERE id = 'int-test-en'")
assert fts_hits("INTDELCHECK", "en") == ["BG-18.99"]
con.execute("DELETE FROM interpretations WHERE id = 'int-test-en'")
assert fts_hits("INTDELCHECK", "en") == []

# 8. Withdrawal (via status AND via withdrawn_at) & Republishing
con.execute("UPDATE verses SET status = 'WITHDRAWN' WHERE id = 'BG-18.99'")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 0
assert fts_hits("UPDATEDWHYTOKEN", "en") == []
con.execute("UPDATE verses SET status = 'PUBLISHED', withdrawn_at = NULL WHERE id = 'BG-18.99'")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 3
assert fts_hits("UPDATEDWHYTOKEN", "en") == ["BG-18.99"]
con.execute("UPDATE verses SET withdrawn_at = '2026-12-26T00:00:00Z' WHERE id = 'BG-18.99'")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 0
con.execute("UPDATE verses SET withdrawn_at = NULL WHERE id = 'BG-18.99'")
assert fts_hits("UPDATEDWHYTOKEN", "en") == ["BG-18.99"]

# 9. Transaction rollback atomicity
con.commit()
con.execute("BEGIN")
con.execute("UPDATE verses SET status = 'WITHDRAWN' WHERE id = 'BG-18.99'")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 0
con.execute("ROLLBACK")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 3
assert fts_hits("UPDATEDWHYTOKEN", "en") == ["BG-18.99"]

# 10. Foreign-key enforcement (invalid verse_id rejected, FTS intact)
fk_failed = False
try:
    con.execute("INSERT INTO translations (id, verse_id, language, text, translator, license, review_status) VALUES ('bad-fk', 'BG-99.99', 'en', 'BADFKTOKEN', 't', 'l', 'PUBLISHED')")
except sqlite3.IntegrityError:
    fk_failed = True
assert fk_failed, "foreign key constraint failed to fire"
assert fts_hits("BADFKTOKEN") == []

# 11b. Bengali & Hindi translation/interpretation updates + withdrawal check
orig_bn = con.execute("SELECT text FROM translations WHERE verse_id = 'BG-2.47' AND language = 'bn'").fetchone()[0]
orig_hi = con.execute("SELECT content FROM interpretations WHERE verse_id = 'BG-2.47' AND lens = 'modern' AND language = 'hi'").fetchone()[0]
con.execute("UPDATE translations SET text = 'শ্রীকৃষ্ণের বাংলাপরীক্ষাপদ' WHERE verse_id = 'BG-2.47' AND language = 'bn'")
assert fts_hits("বাংলাপরীক্ষাপদ", "bn") == ["BG-2.47"]
con.execute("UPDATE interpretations SET content = 'हिन्दीसन्दर्भपरीक्षा' WHERE verse_id = 'BG-2.47' AND lens = 'modern' AND language = 'hi'")
assert fts_hits("हिन्दीसन्दर्भपरीक्षा", "hi") == ["BG-2.47"]
con.execute("UPDATE verses SET status = 'WITHDRAWN' WHERE id = 'BG-2.47'")
assert fts_hits("বাংলাপরীক্ষাপদ", "bn") == []
assert fts_hits("हिन्दीसन्दर्भपरीक्षा", "hi") == []
con.execute("UPDATE verses SET status = 'PUBLISHED', withdrawn_at = NULL WHERE id = 'BG-2.47'")
con.execute("UPDATE translations SET text = ? WHERE verse_id = 'BG-2.47' AND language = 'bn'", (orig_bn,))
con.execute("UPDATE interpretations SET content = ? WHERE verse_id = 'BG-2.47' AND lens = 'modern' AND language = 'hi'", (orig_hi,))

# 12. Verse DELETE removes FTS rows cleanly
con.execute("DELETE FROM verses WHERE id = 'BG-18.99'")
assert con.execute("SELECT COUNT(*) FROM verses_fts WHERE verse_id = 'BG-18.99'").fetchone()[0] == 0
assert fts_hits("UPDATEDWHYTOKEN") == []

# 13. Verify final count exact 2100 and bm25 search works on canonical BG-2.47
final_count = con.execute("SELECT COUNT(*) FROM verses_fts").fetchone()[0]
assert final_count == 2100, f"expected 2100, got {final_count}"
bm25_rows = con.execute("SELECT verse_id, bm25(verses_fts) AS r FROM verses_fts WHERE verses_fts MATCH '\"action\"' AND lang = 'en' ORDER BY r ASC LIMIT 5").fetchall()
assert len(bm25_rows) >= 1

print(json.dumps({
    "ok": True,
    "sqliteVersion": sqlite3.sqlite_version,
    "initialRows": initial_count,
    "finalRows": final_count,
    "bm25SampleCount": len(bm25_rows),
    "triggersCount": con.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='trigger' AND name LIKE '%fts%'").fetchone()[0],
}))
`;

test('IND-10: 0005_fts_triggers.sql passes full disposable SQLite FTS5 lifecycle, FK, rollback, and idempotency checks', () => {
  const repoRoot = path.resolve(process.cwd());
  const out = execFileSync('python3', ['-c', PY_SCRIPT, repoRoot], {
    encoding: 'utf8',
    timeout: 20000,
  });
  const parsed = JSON.parse(out.trim()) as {
    ok: boolean;
    initialRows: number;
    finalRows: number;
    triggersCount: number;
    bm25SampleCount: number;
  };
  assert.equal(parsed.ok, true);
  assert.equal(parsed.initialRows, 2100);
  assert.equal(parsed.finalRows, 2100);
  assert.equal(parsed.triggersCount, 10);
  assert.ok(parsed.bm25SampleCount >= 1);
});
