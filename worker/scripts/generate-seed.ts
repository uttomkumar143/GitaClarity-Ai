import fs from 'node:fs';
import path from 'node:path';
import { CHAPTERS, CORPUS_VERSION, EDITION_ID } from '../../src/data/chapters';
import { TOPIC_HUBS } from '../../src/data/starters';
import { VERIFIED_VERSES, computeVerseChecksum } from '../../src/data/verses';

const PUBLISHED_AT = '2026-12-22T02:50:00Z';

function sqlStr(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function computeCorpusChecksum(): string {
  const joined = VERIFIED_VERSES.map((v) => `${v.id}:${v.checksum}`).sort().join('|');
  return computeVerseChecksum('CORPUS', joined, `${EDITION_ID}@${CORPUS_VERSION}`);
}

const lines: string[] = [];

lines.push(`-- GitaClarity AI — Idempotent Verified Knowledge Base Seed (${VERIFIED_VERSES.length} Canonical Verses)`);
lines.push('-- Generated directly from src/data/verses.ts, src/data/chapters.ts, and src/data/starters.ts');
lines.push('-- Safe to re-run without creating duplicate rows or altering unrelated data.');
lines.push('PRAGMA foreign_keys = ON;');
lines.push('');

// 1. Canonical Edition
lines.push(
  `INSERT INTO editions (id, name, version, source_reference, is_canonical) VALUES (${sqlStr(EDITION_ID)}, ${sqlStr('Bhagavad Gita — Standard 700-Verse Edition')}, ${sqlStr(CORPUS_VERSION)}, ${sqlStr('Critical / Traditional 18-Chapter 700-Verse Recension')}, 1) ` +
    `ON CONFLICT(id) DO UPDATE SET name = excluded.name, version = excluded.version, source_reference = excluded.source_reference, is_canonical = excluded.is_canonical;`
);
lines.push('');

// 2. All 18 Chapters (sum = 700 verses)
for (const ch of CHAPTERS) {
  lines.push(
    `INSERT INTO chapters (number, edition_id, verse_count, sanskrit_name, title_bn, title_en, title_hi, summary_bn, summary_en, summary_hi) VALUES (` +
      `${ch.number}, ${sqlStr(EDITION_ID)}, ${ch.verseCount}, ${sqlStr(ch.sanskritName)}, ` +
      `${sqlStr(ch.title.bn)}, ${sqlStr(ch.title.en)}, ${sqlStr(ch.title.hi)}, ` +
      `${sqlStr(ch.summary.bn)}, ${sqlStr(ch.summary.en)}, ${sqlStr(ch.summary.hi)}` +
      `) ON CONFLICT(number) DO UPDATE SET ` +
      `verse_count = excluded.verse_count, sanskrit_name = excluded.sanskrit_name, ` +
      `title_bn = excluded.title_bn, title_en = excluded.title_en, title_hi = excluded.title_hi, ` +
      `summary_bn = excluded.summary_bn, summary_en = excluded.summary_en, summary_hi = excluded.summary_hi;`
  );
}
lines.push('');

// 3. Topic Hubs (8)
for (const topic of TOPIC_HUBS) {
  lines.push(
    `INSERT INTO topics (id, title_bn, title_en, title_hi, subtitle_bn, subtitle_en, subtitle_hi, description_bn, description_en, description_hi) VALUES (` +
      `${sqlStr(topic.id)}, ` +
      `${sqlStr(topic.title.bn)}, ${sqlStr(topic.title.en)}, ${sqlStr(topic.title.hi)}, ` +
      `${sqlStr(topic.subtitle.bn)}, ${sqlStr(topic.subtitle.en)}, ${sqlStr(topic.subtitle.hi)}, ` +
      `${sqlStr(topic.description.bn)}, ${sqlStr(topic.description.en)}, ${sqlStr(topic.description.hi)}` +
      `) ON CONFLICT(id) DO UPDATE SET ` +
      `title_bn = excluded.title_bn, title_en = excluded.title_en, title_hi = excluded.title_hi, ` +
      `subtitle_bn = excluded.subtitle_bn, subtitle_en = excluded.subtitle_en, subtitle_hi = excluded.subtitle_hi, ` +
      `description_bn = excluded.description_bn, description_en = excluded.description_en, description_hi = excluded.description_hi;`
  );
}
lines.push('');

// 4. Verified Verses, Translations, Interpretations, Tags, Review History & Initial Sync Events
const langs: Array<'bn' | 'en' | 'hi'> = ['bn', 'en', 'hi'];
const lenses: Array<'modern' | 'advaita' | 'bhakti'> = ['modern', 'advaita', 'bhakti'];

for (const v of VERIFIED_VERSES) {
  if (v.status !== 'PUBLISHED') {
    throw new Error(`Refusing to seed non-PUBLISHED verse ${v.id}`);
  }
  const expected = computeVerseChecksum(v.id, v.sanskrit, EDITION_ID);
  if (expected !== v.checksum) {
    throw new Error(`Checksum mismatch on verse ${v.id}`);
  }

  lines.push(
    `INSERT INTO verses (id, edition_id, chapter, verse, sanskrit, transliteration, context_bn, context_en, context_hi, why_bn, why_en, why_hi, not_mean_bn, not_mean_en, not_mean_hi, keywords_json, source_attribution, status, version, checksum, created_at, updated_at, withdrawn_at) VALUES (` +
      `${sqlStr(v.id)}, ${sqlStr(EDITION_ID)}, ${v.chapter}, ${v.verse}, ` +
      `${sqlStr(v.sanskrit)}, ${sqlStr(v.transliteration)}, ` +
      `${sqlStr(v.context.bn)}, ${sqlStr(v.context.en)}, ${sqlStr(v.context.hi)}, ` +
      `${sqlStr(v.whyThisVerse.bn)}, ${sqlStr(v.whyThisVerse.en)}, ${sqlStr(v.whyThisVerse.hi)}, ` +
      `${sqlStr(v.whatItDoesNotMean.bn)}, ${sqlStr(v.whatItDoesNotMean.en)}, ${sqlStr(v.whatItDoesNotMean.hi)}, ` +
      `${sqlStr(JSON.stringify(v.keywords))}, ${sqlStr(v.sourceAttribution)}, 'PUBLISHED', 1, ${sqlStr(v.checksum)}, ` +
      `${sqlStr(PUBLISHED_AT)}, ${sqlStr(PUBLISHED_AT)}, NULL` +
      `) ON CONFLICT(id) DO UPDATE SET ` +
      `sanskrit = excluded.sanskrit, transliteration = excluded.transliteration, ` +
      `context_bn = excluded.context_bn, context_en = excluded.context_en, context_hi = excluded.context_hi, ` +
      `why_bn = excluded.why_bn, why_en = excluded.why_en, why_hi = excluded.why_hi, ` +
      `not_mean_bn = excluded.not_mean_bn, not_mean_en = excluded.not_mean_en, not_mean_hi = excluded.not_mean_hi, ` +
      `keywords_json = excluded.keywords_json, source_attribution = excluded.source_attribution, ` +
      `status = excluded.status, version = excluded.version, checksum = excluded.checksum, ` +
      `updated_at = excluded.updated_at, withdrawn_at = excluded.withdrawn_at;`
  );

  for (const lang of langs) {
    const trId = `tr-${v.id}-${lang}`;
    lines.push(
      `INSERT INTO translations (id, verse_id, language, text, translator, license, review_status) VALUES (` +
        `${sqlStr(trId)}, ${sqlStr(v.id)}, ${sqlStr(lang)}, ${sqlStr(v.translation[lang])}, ` +
        `${sqlStr('GitaClarity Editorial Review')}, ${sqlStr('CC-BY-4.0')}, 'PUBLISHED'` +
        `) ON CONFLICT(verse_id, language) DO UPDATE SET text = excluded.text, review_status = excluded.review_status;`
    );
  }

  for (const lens of lenses) {
    for (const lang of langs) {
      const intId = `int-${v.id}-${lens}-${lang}`;
      lines.push(
        `INSERT INTO interpretations (id, verse_id, lens, language, author, source, content, license, review_status) VALUES (` +
          `${sqlStr(intId)}, ${sqlStr(v.id)}, ${sqlStr(lens)}, ${sqlStr(lang)}, ` +
          `${sqlStr('GitaClarity Editorial Review')}, ${sqlStr(`Tradition Lens: ${lens}`)}, ` +
          `${sqlStr(v.interpretations[lens][lang])}, ${sqlStr('CC-BY-4.0')}, 'PUBLISHED'` +
          `) ON CONFLICT(verse_id, lens, language) DO UPDATE SET content = excluded.content, review_status = excluded.review_status;`
      );
    }
  }

  for (const topicId of v.topics) {
    lines.push(
      `INSERT OR IGNORE INTO verse_tags (verse_id, topic_id) VALUES (${sqlStr(v.id)}, ${sqlStr(topicId)});`
    );
  }

  const revId = `rev-${v.id}-v1-publish`;
  lines.push(
    `INSERT OR IGNORE INTO review_history (id, verse_id, action, previous_status, new_status, version, reviewer_note, created_at) VALUES (` +
      `${sqlStr(revId)}, ${sqlStr(v.id)}, 'PUBLISH', 'VERIFIED', 'PUBLISHED', 1, ${sqlStr('Initial verified publication')}, ${sqlStr(PUBLISHED_AT)});`
  );

  lines.push(
    `INSERT INTO sync_events (event_type, verse_id, version, checksum, created_at) ` +
      `SELECT 'INSERT', ${sqlStr(v.id)}, 1, ${sqlStr(v.checksum)}, ${sqlStr(PUBLISHED_AT)} ` +
      `WHERE NOT EXISTS (SELECT 1 FROM sync_events WHERE verse_id = ${sqlStr(v.id)} AND version = 1 AND event_type = 'INSERT');`
  );
  lines.push('');
}

// 5. Corpus Version Registry
const corpusChecksum = computeCorpusChecksum();
lines.push(
  `INSERT INTO corpus_versions (version, edition_id, published_count, corpus_checksum, release_notes, published_at) VALUES (` +
    `${sqlStr(CORPUS_VERSION)}, ${sqlStr(EDITION_ID)}, ${VERIFIED_VERSES.length}, ${sqlStr(corpusChecksum)}, ` +
    `${sqlStr(`${VERIFIED_VERSES.length} verified canonical verses across trilingual bn/en/hi editions.`)}, ${sqlStr(PUBLISHED_AT)}` +
    `) ON CONFLICT(version) DO UPDATE SET ` +
    `published_count = excluded.published_count, corpus_checksum = excluded.corpus_checksum, ` +
    `release_notes = excluded.release_notes, published_at = excluded.published_at;`
);
lines.push('');

const outPath = path.resolve(process.cwd(), 'worker/migrations/0002_seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} with ${VERIFIED_VERSES.length} verified verses, checksum=${corpusChecksum}`);
