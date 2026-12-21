import test from 'node:test';
import assert from 'node:assert/strict';
import { VERIFIED_VERSES } from '../data/verses';
import {
  applySyncedOverlay,
  createEmptyOverlay,
  reduceSyncEvents,
  resolveApiBaseUrl,
  submitVerseReportRemote,
  syncVerifiedKnowledge,
} from './knowledgeSync';
import {
  normalizeCanonicalVerseId,
  parseAllowedOrigins,
  parseChapterQuery,
  parseSinceCursor,
  sanitizeReportReason,
} from '../../worker/src/validation';

test('resolveApiBaseUrl skips empty or unsafe schemes and normalizes valid URLs', () => {
  assert.equal(resolveApiBaseUrl(''), null);
  assert.equal(resolveApiBaseUrl('   '), null);
  assert.equal(resolveApiBaseUrl('javascript:alert(1)'), null);
  assert.equal(resolveApiBaseUrl('https://gitaclarity-api.example.workers.dev///'), 'https://gitaclarity-api.example.workers.dev');
});

test('reduceSyncEvents rejects tampered remote verses and honors WITHDRAW tombstones', () => {
  const sample = VERIFIED_VERSES[0];
  const tampered = { ...sample, sanskrit: 'tampered text' };

  const afterTampered = reduceSyncEvents(createEmptyOverlay(), {
    corpusVersion: '2026.12.v6',
    cursor: 5,
    events: [
      {
        seq: 5,
        type: 'UPDATE',
        verseId: sample.id,
        version: 2,
        checksum: sample.checksum,
        createdAt: '2026-12-21T01:00:00Z',
        verse: tampered,
      },
    ],
  });
  assert.equal(Object.keys(afterTampered.upsertedVerses).length, 0);
  assert.equal(afterTampered.cursor, 5);

  const afterWithdraw = reduceSyncEvents(afterTampered, {
    cursor: 6,
    events: [
      {
        seq: 6,
        type: 'WITHDRAW',
        verseId: sample.id,
        version: 3,
        checksum: sample.checksum,
        createdAt: '2026-12-21T02:00:00Z',
      },
    ],
  });
  assert.ok(afterWithdraw.withdrawnIds.includes(sample.id));
  const merged = applySyncedOverlay(VERIFIED_VERSES, afterWithdraw);
  assert.equal(merged.some((v) => v.id === sample.id), false);
  assert.equal(merged.length, VERIFIED_VERSES.length - 1);
});

test('syncVerifiedKnowledge and submitVerseReportRemote stay silent and offline-safe when unconfigured', async () => {
  const syncRes = await syncVerifiedKnowledge({ baseUrl: null });
  assert.equal(syncRes.status, 'skipped');

  const reportRes = await submitVerseReportRemote(
    { verseId: 'BG-2.47', reason: 'Spelling note check', language: 'en' },
    { baseUrl: null }
  );
  assert.equal(reportRes.delivered, 'local_only');
});

test('worker validation strictly rejects out-of-range verse IDs and wildcard CORS', () => {
  assert.equal(normalizeCanonicalVerseId('BG-2.47'), 'BG-2.47');
  assert.equal(normalizeCanonicalVerseId('2.47'), 'BG-2.47');
  assert.equal(normalizeCanonicalVerseId('19.1'), null);
  assert.equal(normalizeCanonicalVerseId('BG-19.1'), null);
  assert.equal(normalizeCanonicalVerseId('2.99'), null);
  assert.equal(normalizeCanonicalVerseId("BG-2.47' OR 1=1--"), null);
  assert.equal(parseChapterQuery('18'), 18);
  assert.equal(parseChapterQuery('19'), -1);
  assert.equal(parseSinceCursor('42')?.seq, 42);
  assert.equal(parseSinceCursor('invalid'), null);
  assert.equal(sanitizeReportReason('  <script>typo</script> in verse  '), 'scripttypo/script in verse');
  assert.equal(parseAllowedOrigins('*,https://app.example.com').has('*'), false);
  assert.equal(parseAllowedOrigins('*,https://app.example.com').has('https://app.example.com'), true);
});
