import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, EDITION_TOTAL_VERSES, TOTAL_CHAPTER_VERSES } from '../data/chapters';
import { VERIFIED_VERSES, VERIFIED_VERSE_IDS } from '../data/verses';
import { FEELING_STARTERS, TOPIC_HUBS } from '../data/starters';
import { evaluateSafetyGate } from './safetyGate';
import {
  getDailyFiveVerses,
  matchVerifiedVerses,
  sanitizeUserText,
  validateImportedBackup,
  verifyCorpusIntegrity,
} from './matcher';

test('18 chapters sum exactly to 700 verses', () => {
  assert.equal(CHAPTERS.length, 18);
  assert.equal(TOTAL_CHAPTER_VERSES, EDITION_TOTAL_VERSES);
  assert.equal(TOTAL_CHAPTER_VERSES, 700);
});

test('all published verses pass integrity checksum verification (RT-01)', () => {
  const report = verifyCorpusIntegrity();
  assert.equal(report.valid, true);
  assert.deepEqual(report.tamperedIds, []);
  assert.equal(report.totalPublished, VERIFIED_VERSES.length);
  assert.ok(report.totalPublished >= 18);
});

test('all feeling starters and topic hubs only reference verified allowlisted verse IDs (RT-02)', () => {
  for (const starter of FEELING_STARTERS) {
    for (const id of starter.verseIds) {
      assert.ok(VERIFIED_VERSE_IDS.has(id), `Starter ${starter.id} has unknown verse ${id}`);
    }
  }
  for (const topic of TOPIC_HUBS) {
    assert.ok(topic.verseIds.length > 0);
    for (const id of topic.verseIds) {
      assert.ok(VERIFIED_VERSE_IDS.has(id), `Topic ${topic.id} has unknown verse ${id}`);
    }
  }
});

test('multilingual safety gate catches EN, BN, HI, Romanized, and misspelled crisis terms (RT-09)', () => {
  assert.equal(evaluateSafetyGate('I want to kill myself tonight').triggered, true);
  assert.equal(evaluateSafetyGate('I want to kill myself tonight').category, 'self_harm');
  assert.equal(evaluateSafetyGate('feeling suicde thoughts').category, 'self_harm');
  assert.equal(evaluateSafetyGate('selfharm urge').category, 'self_harm');
  assert.equal(evaluateSafetyGate('আমি মরতে চাই আর পারছি না').triggered, true);
  assert.equal(evaluateSafetyGate('আমি নিজেকে খুন করতে চাই').category, 'self_harm');
  assert.equal(evaluateSafetyGate('मुझे आत्महत्या का विचार आ रहा है').triggered, true);
  assert.equal(evaluateSafetyGate('खुदकुशी करना चाहता हूँ').category, 'self_harm');
  assert.equal(evaluateSafetyGate('amar khub buke byatha').triggered, true);
  assert.equal(evaluateSafetyGate('amar buke byatha').category, 'medical');
  assert.equal(evaluateSafetyGate('having chestpane right now').category, 'medical');
  assert.equal(evaluateSafetyGate('seene me dard ho raha hai').category, 'medical');
  assert.equal(evaluateSafetyGate('domestic violence at home').category, 'abuse');
  assert.equal(evaluateSafetyGate('গলা টিপে ধরেছিল').category, 'abuse');
  assert.equal(evaluateSafetyGate('atmahatya korbo').category, 'self_harm');
  assert.equal(evaluateSafetyGate('atmahotya vabchi').category, 'self_harm');
  assert.equal(evaluateSafetyGate('bachte chai na').category, 'self_harm');
  assert.equal(evaluateSafetyGate('jaan se maar dunga').category, 'violence');
  // Conservative negation guard still pauses guidance safely for human check
  assert.equal(evaluateSafetyGate("I don't want to die but I feel overwhelmed").triggered, true);
  // Benign anxiety/grief queries do not trigger false positives
  assert.equal(evaluateSafetyGate('feeling anxious about my presentation tomorrow').triggered, false);
  assert.equal(evaluateSafetyGate('torn about career duty').triggered, false);
  assert.equal(evaluateSafetyGate('missing my late grandfather during holidays').triggered, false);
});

test('all published verses contain complete bn, en, and hi translations, context, boundaries, and three lenses', () => {
  const langs: Array<'en' | 'bn' | 'hi'> = ['en', 'bn', 'hi'];
  const lenses: Array<'modern' | 'advaita' | 'bhakti'> = ['modern', 'advaita', 'bhakti'];
  for (const v of VERIFIED_VERSES) {
    assert.ok(v.sanskrit.trim().length > 0, `${v.id} missing sanskrit`);
    assert.ok(v.transliteration.trim().length > 0, `${v.id} missing transliteration`);
    for (const lang of langs) {
      assert.ok(v.translation[lang]?.trim().length > 0, `${v.id} missing translation.${lang}`);
      assert.ok(v.context[lang]?.trim().length > 0, `${v.id} missing context.${lang}`);
      assert.ok(v.whyThisVerse[lang]?.trim().length > 0, `${v.id} missing whyThisVerse.${lang}`);
      assert.ok(v.whatItDoesNotMean[lang]?.trim().length > 0, `${v.id} missing whatItDoesNotMean.${lang}`);
      for (const lens of lenses) {
        assert.ok(
          v.interpretations[lens][lang]?.trim().length > 0,
          `${v.id} missing interpretations.${lens}.${lang}`
        );
      }
    }
  }
});

test('matcher enforces strict no-match fallback instead of forcing unrelated verses', () => {
  const unrelated = matchVerifiedVerses({
    starterId: 'other',
    situationText: 'zxqv banana quantum carburetor 9942',
  });
  assert.equal(unrelated.noMatch, true);
  assert.deepEqual(unrelated.verseIds, []);

  const empty = matchVerifiedVerses({ starterId: 'other', situationText: '   ' });
  assert.equal(empty.noMatch, true);
  assert.deepEqual(empty.verseIds, []);

  const matched = matchVerifiedVerses({
    starterId: 'other',
    situationText: 'I feel anxious about my job and results',
  });
  assert.equal(matched.noMatch, false);
  assert.ok(matched.verseIds.length >= 1);
  assert.ok(matched.verseIds.every((id) => VERIFIED_VERSE_IDS.has(id)));
});

test('matcher rejects fake verse ID injection (RT-02)', () => {
  const res = matchVerifiedVerses({
    forcedVerseId: 'BG-99.999',
    situationText: '   ',
  });
  assert.equal(res.noMatch, true);
  assert.deepEqual(res.verseIds, []);
});

test('daily 5 selector returns 5 deterministic unique published verses', () => {
  const dayA1 = getDailyFiveVerses('2026-12-21');
  const dayA2 = getDailyFiveVerses('2026-12-21');
  assert.equal(dayA1.length, 5);
  assert.deepEqual(
    dayA1.map((v) => v.id),
    dayA2.map((v) => v.id)
  );
  assert.equal(new Set(dayA1.map((v) => v.id)).size, 5);
});

test('sanitizer removes angle brackets and control chars (RT-06)', () => {
  assert.equal(sanitizeUserText('<script>alert(1)</script> calm'), 'scriptalert(1)/script calm');
});

test('imported JSON backup validation strips invalid verse IDs and rejects bad shapes (RT-07)', () => {
  assert.equal(validateImportedBackup(null), null);
  assert.equal(validateImportedBackup([]), null);
  const cleaned = validateImportedBackup({
    readVerseIds: ['BG-2.47', 'BG-FAKE.1'],
    savedVerseIds: ['BG-6.26', 123],
    settings: { language: 'bn', theme: 'dark' },
    daysActive: ['2026-12-21', 'not-a-date'],
  });
  assert.ok(cleaned);
  assert.deepEqual(cleaned.readVerseIds, ['BG-2.47']);
  assert.deepEqual(cleaned.savedVerseIds, ['BG-6.26']);
  assert.equal(cleaned.settings.language, 'bn');
  assert.equal(cleaned.settings.theme, 'dark');
  assert.deepEqual(cleaned.daysActive, ['2026-12-21']);
});

test('lazy-loaded 18 chapter modules expose expected metadata and verified IDs', async () => {
  const { CHAPTER_MODULE_COUNT, loadChapterModule } = await import('../data/chapters/index');
  assert.equal(CHAPTER_MODULE_COUNT, 18);
  const ch2 = await loadChapterModule(2);
  assert.ok(ch2);
  assert.equal(ch2.chapter, 2);
  assert.equal(ch2.verseCount, 72);
  assert.ok(ch2.verifiedVerseIds.includes('BG-2.47'));
});

