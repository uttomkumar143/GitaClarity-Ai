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
  assert.equal(
    resolveApiBaseUrl('[https://gitaclarity-api.example.workers.dev](https://gitaclarity-api.example.workers.dev)'),
    'https://gitaclarity-api.example.workers.dev'
  );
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

test('syncVerifiedKnowledge paginates across 200-event pages and resets overlay on corpusVersion bump', async () => {
  const sample = VERIFIED_VERSES[0];
  const calls: string[] = [];
  const fakeFetch: typeof fetch = async (input) => {
    const url = String(input);
    calls.push(url);
    if (url.endsWith('since=0')) {
      const page1 = Array.from({ length: 200 }, (_, idx) => ({
        seq: idx + 1,
        type: 'INSERT' as const,
        verseId: sample.id,
        version: 1,
        checksum: sample.checksum,
        createdAt: '2026-12-22T00:00:00Z',
        verse: sample,
      }));
      return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', cursor: 200, events: page1 }), {
        status: 200,
      });
    }
    return new Response(
      JSON.stringify({
        corpusVersion: '2026.12.v9',
        cursor: 205,
        events: [
          {
            seq: 205,
            type: 'INSERT' as const,
            verseId: VERIFIED_VERSES[1].id,
            version: 1,
            checksum: VERIFIED_VERSES[1].checksum,
            createdAt: '2026-12-22T00:01:00Z',
            verse: VERIFIED_VERSES[1],
          },
        ],
      }),
      { status: 200 }
    );
  };

  const res = await syncVerifiedKnowledge({
    baseUrl: 'https://gitaclarity-api.example.workers.dev',
    fetchImpl: fakeFetch,
  });
  assert.equal(res.status, 'synced');
  assert.equal(calls.length, 2);
  assert.equal(res.overlay.cursor, 205);

  const nextOverlay = reduceSyncEvents(res.overlay, {
    corpusVersion: '2026.12.v10',
    cursor: 1,
    events: [],
  });
  assert.equal(nextOverlay.corpusVersion, '2026.12.v10');
  assert.equal(Object.keys(nextOverlay.upsertedVerses).length, 0);
});
