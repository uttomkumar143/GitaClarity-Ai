/**
 * GitaClarity AI — Phase 3 Trust, Ed25519 Signing, Anti-Replay, Rollback & Worker Integration Suite.
 * All Ed25519 keypairs are generated ephemerally at runtime (ZERO hardcoded keys or secrets).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import app, { type Env } from '../../worker/src/index';
import { signSyncEnvelope } from '../../worker/src/syncSigning';
import { VERIFIED_VERSES } from '../../src/data/verses';
import { PINNED_SYNC_PUBLIC_KEYS } from '../../src/config/syncTrustKeys';
import { bytesToBase64 } from '../../src/core/textNormalize';
import { computeVerseIntegrityV2 } from '../../src/utils/checksum';
import {
  publicKeyFingerprint,
  verifySignedSyncEnvelope,
  type PinnedPublicKey,
  type SignableSyncEvent,
} from '../../src/utils/ed25519Signing';
import {
  applySyncedOverlay,
  createEmptyOverlay,
  loadSyncedOverlay,
  saveSyncedOverlay,
  syncVerifiedKnowledge,
  verifyAndReduceSignedSyncResponse,
  type SyncedVerseOverlay,
  type SyncResponsePayload,
} from '../../src/services/knowledgeSync';
import type { VerseRecord } from '../../src/types/gita';

async function genKeyPair(kid: string, opts?: { status?: PinnedPublicKey['status']; offsetStartMs?: number; ttlMs?: number; nowMs?: number }) {
  const kp = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const spkiBase64 = bytesToBase64(new Uint8Array(await crypto.subtle.exportKey('spki', kp.publicKey)));
  const pkcs8Base64 = bytesToBase64(new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey)));
  const now = opts?.nowMs ?? Date.now();
  const pin: PinnedPublicKey = {
    kid,
    algorithm: 'Ed25519',
    spkiBase64,
    status: opts?.status ?? 'active',
    notBefore: new Date(now + (opts?.offsetStartMs ?? -60_000)).toISOString(),
    expiresAt: new Date(now + (opts?.ttlMs ?? 86_400_000)).toISOString(),
  };
  return { kid, spkiBase64, pkcs8Base64, pin };
}

function makeEvent(v: VerseRecord, seq: number, type: 'INSERT' | 'UPDATE' | 'WITHDRAW' = 'UPDATE'): SignableSyncEvent {
  if (type === 'WITHDRAW') {
    return { seq, type, verseId: v.id, version: 2, checksum: v.checksum, createdAt: '2026-12-26T00:00:00Z' };
  }
  return {
    seq,
    type,
    verseId: v.id,
    version: 2,
    checksum: v.checksum,
    integrityV2: computeVerseIntegrityV2(v),
    createdAt: '2026-12-26T00:00:00Z',
    verse: v,
  };
}

test('Phase 3: Pinned key registry contains zero private keys or fabricated production keys', () => {
  assert.equal(Array.isArray(PINNED_SYNC_PUBLIC_KEYS), true);
  assert.equal(PINNED_SYNC_PUBLIC_KEYS.length, 0, 'Pre-provisioning pinset must stay empty until owner generates real keys');
  const serialized = JSON.stringify(PINNED_SYNC_PUBLIC_KEYS);
  assert.doesNotMatch(serialized, /pkcs8|PRIVATE KEY|SYNC_SIGNING_PRIVATE_KEY/i);
});

test('Phase 3: Ed25519 signature forgery, payload modification, invalid lengths & corrupted signatures rejected', async () => {
  const now = Date.now();
  const legitimate = await genKeyPair('gc-legit-01', { nowMs: now });
  const attacker = await genKeyPair('gc-legit-01', { nowMs: now }); // Same kid, attacker's private key!
  const sample = VERIFIED_VERSES.find((v) => v.id === 'BG-2.47')!;
  const events = [makeEvent(sample, 10, 'UPDATE')];

  const validEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: legitimate.pkcs8Base64,
    kid: legitimate.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'corpus-abc',
    previousCursor: 0,
    cursor: 10,
    events,
    issuedAt: new Date(now).toISOString(),
  });

  // Sanity: legitimate signature verifies
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: validEnv, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).valid,
    true
  );
  assert.match(publicKeyFingerprint(legitimate.spkiBase64), /^[0-9a-f]{16}$/);

  // 1. Signature forgery (attacker key claiming legitimate kid)
  const forgedEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: attacker.pkcs8Base64,
    kid: legitimate.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'corpus-abc',
    previousCursor: 0,
    cursor: 10,
    events,
    issuedAt: new Date(now).toISOString(),
  });
  const forgedRes = await verifySignedSyncEnvelope({
    envelope: forgedEnv,
    events,
    trustedKeys: [legitimate.pin],
    nowMs: now + 1000,
  });
  assert.equal(forgedRes.valid, false);
  assert.equal(forgedRes.reason, 'invalid_signature');

  // 2. Payload modification after signing (translation, sourceAttribution, extra WITHDRAW)
  const tamperedTr = makeEvent({ ...sample, translation: { ...sample.translation, en: 'Tampered text' } }, 10, 'UPDATE');
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: validEnv, events: [tamperedTr], trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'payload_digest_mismatch'
  );
  const tamperedSrc = makeEvent({ ...sample, sourceAttribution: 'Forged Council' }, 10, 'UPDATE');
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: validEnv, events: [tamperedSrc], trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'payload_digest_mismatch'
  );
  const extraWithdraw = [...events, makeEvent(sample, 11, 'WITHDRAW')];
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: validEnv, events: extraWithdraw, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'payload_digest_mismatch'
  );

  // 3. Envelope metadata tampering (cursor / corpusChecksum)
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: { ...validEnv, cursor: 99 }, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'invalid_signature'
  );
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: { ...validEnv, corpusChecksum: 'other' }, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'invalid_signature'
  );

  // 4. Bit-flipped & wrong-length signatures
  const sigChars = validEnv.signature.split('');
  sigChars[5] = sigChars[5] === 'A' ? 'B' : 'A';
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: { ...validEnv, signature: sigChars.join('') }, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'invalid_signature'
  );
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: { ...validEnv, signature: bytesToBase64(new Uint8Array(63)) }, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'invalid_signature_length'
  );
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: { ...validEnv, signature: bytesToBase64(new Uint8Array(65)) }, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'invalid_signature_length'
  );
  assert.equal(
    (await verifySignedSyncEnvelope({ envelope: { ...validEnv, signature: 'not!valid!b64' }, events, trustedKeys: [legitimate.pin], nowMs: now + 1000 })).reason,
    'invalid_signature_length'
  );
  assert.equal(
    (await verifySignedSyncEnvelope({
      envelope: validEnv,
      events,
      trustedKeys: [{ ...legitimate.pin, spkiBase64: bytesToBase64(new Uint8Array(43)) }],
      nowMs: now + 1000,
    })).reason,
    'invalid_public_key_length'
  );
});

test('Phase 3: Replay attacks, old snapshot rollback, key rotation, unknown/expired/revoked keys', async () => {
  const now = Date.now();
  const keyOld = await genKeyPair('gc-key-2026-q4', { nowMs: now, status: 'grace' });
  const keyNew = await genKeyPair('gc-key-2027-q1', { nowMs: now, status: 'active' });
  const keyRevoked = await genKeyPair('gc-key-revoked', { nowMs: now, status: 'revoked' });
  const keyExpired = await genKeyPair('gc-key-expired', { nowMs: now, offsetStartMs: -200_000, ttlMs: -100_000 });
  const keyFuture = await genKeyPair('gc-key-future', { nowMs: now, offsetStartMs: 3_600_000, ttlMs: 86_400_000 });
  const keyUnknown = await genKeyPair('gc-key-unknown', { nowMs: now });

  const pinset = [keyOld.pin, keyNew.pin, keyRevoked.pin, keyExpired.pin, keyFuture.pin];
  const v1 = VERIFIED_VERSES.find((v) => v.id === 'BG-2.47')!;
  const events1 = [makeEvent(v1, 10, 'UPDATE')];

  // Step 1: Grace key accepted during rotation window
  const envGrace = await signSyncEnvelope({
    privateKeyPkcs8Base64: keyOld.pkcs8Base64,
    kid: keyOld.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'c1',
    previousCursor: 0,
    cursor: 10,
    events: events1,
    issuedAt: new Date(now).toISOString(),
  });
  const step1 = await verifyAndReduceSignedSyncResponse(
    createEmptyOverlay('2026.12.v9'),
    { corpusVersion: '2026.12.v9', corpusChecksum: 'c1', cursor: 10, events: events1, signatureEnvelope: envGrace },
    { trustedKeys: pinset, nowMs: now + 1000 }
  );
  assert.equal(step1.accepted, true);
  assert.equal(step1.kid, keyOld.kid);
  assert.equal(step1.overlay.cursor, 10);

  // Step 2: Replay attack (same envelope & nonce) strictly rejected
  const replay = await verifyAndReduceSignedSyncResponse(
    step1.overlay,
    { corpusVersion: '2026.12.v9', corpusChecksum: 'c1', cursor: 10, events: events1, signatureEnvelope: envGrace },
    { trustedKeys: pinset, nowMs: now + 2000 }
  );
  assert.equal(replay.accepted, false);
  assert.equal(replay.reason, 'replay_nonce');

  // Step 3: Cursor rollback rejected even with fresh signature & nonce
  const envCursorRollback = await signSyncEnvelope({
    privateKeyPkcs8Base64: keyNew.pkcs8Base64,
    kid: keyNew.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'c1',
    previousCursor: 0,
    cursor: 5,
    events: [],
    issuedAt: new Date(now + 5000).toISOString(),
  });
  const rb1 = await verifyAndReduceSignedSyncResponse(
    step1.overlay,
    { corpusVersion: '2026.12.v9', corpusChecksum: 'c1', cursor: 5, events: [], signatureEnvelope: envCursorRollback },
    { trustedKeys: pinset, nowMs: now + 6000 }
  );
  assert.equal(rb1.accepted, false);
  assert.equal(rb1.reason, 'cursor_rollback');

  // Step 4: Timestamp rollback rejected even with higher cursor & fresh nonce
  const envTsRollback = await signSyncEnvelope({
    privateKeyPkcs8Base64: keyNew.pkcs8Base64,
    kid: keyNew.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'c1',
    previousCursor: 10,
    cursor: 12,
    events: [],
    issuedAt: new Date(now - 10_000).toISOString(),
  });
  const rb2 = await verifyAndReduceSignedSyncResponse(
    step1.overlay,
    { corpusVersion: '2026.12.v9', corpusChecksum: 'c1', cursor: 12, events: [], signatureEnvelope: envTsRollback },
    { trustedKeys: pinset, nowMs: now + 6000 }
  );
  assert.equal(rb2.accepted, false);
  assert.equal(rb2.reason, 'timestamp_rollback');

  // Step 5: Rotation to new active key succeeds
  const envNew = await signSyncEnvelope({
    privateKeyPkcs8Base64: keyNew.pkcs8Base64,
    kid: keyNew.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'c1',
    previousCursor: 10,
    cursor: 15,
    events: [makeEvent(VERIFIED_VERSES[2], 15, 'INSERT')],
    issuedAt: new Date(now + 5000).toISOString(),
  });
  const step5 = await verifyAndReduceSignedSyncResponse(
    step1.overlay,
    { corpusVersion: '2026.12.v9', corpusChecksum: 'c1', cursor: 15, events: [makeEvent(VERIFIED_VERSES[2], 15, 'INSERT')], signatureEnvelope: envNew },
    { trustedKeys: pinset, requirePreviousCursorMatch: true, nowMs: now + 6000 }
  );
  assert.equal(step5.accepted, true);
  assert.equal(step5.kid, keyNew.kid);
  assert.equal(step5.overlay.cursor, 15);

  // Step 6: Unknown, revoked, expired, not-yet-valid keys and expired/future envelopes all rejected
  const cases: Array<{ label: string; kp: typeof keyOld; issuedMs?: number; ttlSeconds?: number; expected: string }> = [
    { label: 'unknown', kp: keyUnknown, expected: 'unknown_key' },
    { label: 'revoked', kp: keyRevoked, expected: 'revoked_key' },
    { label: 'expired_key', kp: keyExpired, expected: 'key_expired' },
    { label: 'future_key', kp: keyFuture, expected: 'key_not_yet_valid' },
    { label: 'expired_env', kp: keyNew, issuedMs: now - 7_200_000, ttlSeconds: 60, expected: 'envelope_expired' },
    { label: 'future_env', kp: keyNew, issuedMs: now + 3_600_000, ttlSeconds: 60, expected: 'envelope_from_future' },
  ];
  for (const tc of cases) {
    const env = await signSyncEnvelope({
      privateKeyPkcs8Base64: tc.kp.pkcs8Base64,
      kid: tc.kp.kid,
      corpusVersion: '2026.12.v9',
      corpusChecksum: 'c1',
      previousCursor: 15,
      cursor: 16,
      events: [],
      issuedAt: new Date(tc.issuedMs ?? now + 6000).toISOString(),
      ttlSeconds: tc.ttlSeconds ?? 3600,
    });
    const r = await verifySignedSyncEnvelope({ envelope: env, events: [], trustedKeys: pinset, nowMs: now + 7000 });
    assert.equal(r.valid, false, `Expected failure for ${tc.label}`);
    assert.equal(r.reason, tc.expected, `Wrong reason for ${tc.label}`);
  }
});

test('Phase 3: Corrupted offline overlay, tampered anti-replay state, revoked cached key & offline reading preservation', async () => {
  const store = new Map<string, string>();
  const origWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, val: string) => { store.set(k, val); },
      removeItem: (k: string) => { store.delete(k); },
    },
  };

  try {
    const now = Date.now();
    const k1 = await genKeyPair('gc-cache-k1', { nowMs: now });
    const sample = VERIFIED_VERSES.find((v) => v.id === 'BG-2.47')!;
    const events = [makeEvent(sample, 7, 'UPDATE')];
    const env = await signSyncEnvelope({
      privateKeyPkcs8Base64: k1.pkcs8Base64,
      kid: k1.kid,
      corpusVersion: '2026.12.v9',
      corpusChecksum: 'c1',
      previousCursor: 0,
      cursor: 7,
      events,
      issuedAt: new Date(now).toISOString(),
    });
    const accepted = await verifyAndReduceSignedSyncResponse(
      createEmptyOverlay('2026.12.v9'),
      { corpusVersion: '2026.12.v9', corpusChecksum: 'c1', cursor: 7, events, signatureEnvelope: env },
      { trustedKeys: [k1.pin], nowMs: now + 1000 }
    );
    assert.equal(accepted.accepted, true);
    saveSyncedOverlay(accepted.overlay);
    assert.equal(loadSyncedOverlay([k1.pin], now + 2000).cursor, 7);

    // Tampering seenNonces inside localStorage breaks overlaySealV2 and purges cache
    const cacheKey = Array.from(store.keys())[0];
    const parsed = JSON.parse(store.get(cacheKey)!) as SyncedVerseOverlay;
    parsed.seenNonces = [];
    store.set(cacheKey, JSON.stringify(parsed));
    assert.equal(loadSyncedOverlay([k1.pin], now + 2000).cursor, 0);
    assert.equal(store.size, 0);

    // Re-save valid overlay, then revoke k1 in pinset -> cache purged immediately on load
    saveSyncedOverlay(accepted.overlay);
    const revokedPin: PinnedPublicKey = { ...k1.pin, status: 'revoked' };
    assert.equal(loadSyncedOverlay([revokedPin], now + 2000).cursor, 0);
    assert.equal(store.size, 0);

    // Offline reading preserved even when syncVerifiedKnowledge rejects due to empty pinset
    const syncRejected = await syncVerifiedKnowledge({
      baseUrl: 'https://gitaclarity-api.example.workers.dev',
      trustedKeys: [],
      fetchImpl: async () => { throw new Error('Should not even call network when pinset empty'); },
    });
    assert.equal(syncRejected.status, 'rejected');
    assert.equal(syncRejected.reason, 'missing_trusted_pinset');
    const offlineVerses = applySyncedOverlay(VERIFIED_VERSES, syncRejected.overlay);
    assert.equal(offlineVerses.length, 700);
  } finally {
    if (origWindow === undefined) delete (globalThis as { window?: unknown }).window;
    else (globalThis as { window?: unknown }).window = origWindow;
  }
});

test('Phase 3: Worker GET /api/v1/sync signs envelopes securely, fails closed on bad config, and never leaks secrets', async () => {
  const sample = VERIFIED_VERSES.find((v) => v.id === 'BG-2.47')!;
  const now = Date.now();
  const k = await genKeyPair('gc-worker-2026', { nowMs: now });

  function makeSyncMockDb() {
    return {
      prepare(sql: string) {
        const s = sql.replace(/\s+/g, ' ').trim();
        return {
          args: [] as unknown[],
          bind(...args: unknown[]) { this.args = args; return this; },
          async first<T>() {
            if (s.includes('FROM corpus_versions')) {
              return { version: '2026.12.v9', corpus_checksum: 'corpus-test-ck' } as unknown as T;
            }
            return null;
          },
          async all<T>() {
            if (s.includes('FROM sync_events')) {
              return {
                results: [
                  { seq: 1, event_type: 'INSERT', verse_id: sample.id, version: 1, checksum: sample.checksum, created_at: '2026-12-26T00:00:00Z' },
                  { seq: 2, event_type: 'WITHDRAW', verse_id: 'BG-1.1', version: 2, checksum: VERIFIED_VERSES[0].checksum, created_at: '2026-12-26T00:01:00Z' },
                ] as unknown as T[],
              };
            }
            if (s.includes('SELECT * FROM verses')) {
              return {
                results: [
                  {
                    id: sample.id,
                    edition_id: sample.editionId,
                    chapter: sample.chapter,
                    verse: sample.verse,
                    sanskrit: sample.sanskrit,
                    transliteration: sample.transliteration,
                    context_bn: sample.context.bn,
                    context_en: sample.context.en,
                    context_hi: sample.context.hi,
                    why_bn: sample.whyThisVerse.bn,
                    why_en: sample.whyThisVerse.en,
                    why_hi: sample.whyThisVerse.hi,
                    not_mean_bn: sample.whatItDoesNotMean.bn,
                    not_mean_en: sample.whatItDoesNotMean.en,
                    not_mean_hi: sample.whatItDoesNotMean.hi,
                    keywords_json: JSON.stringify(sample.keywords),
                    source_attribution: sample.sourceAttribution,
                    status: 'PUBLISHED',
                    version: 1,
                    checksum: sample.checksum,
                    updated_at: '2026-12-26T00:00:00Z',
                    withdrawn_at: null,
                  },
                ] as unknown as T[],
              };
            }
            if (s.includes('FROM translations')) {
              return {
                results: (['bn', 'en', 'hi'] as const).map((lang) => ({
                  verse_id: sample.id,
                  language: lang,
                  text: sample.translation[lang],
                  translator: 'test',
                  license: 'test',
                })) as unknown as T[],
              };
            }
            if (s.includes('FROM interpretations')) {
              const out: Array<Record<string, string>> = [];
              for (const lens of ['modern', 'advaita', 'bhakti'] as const) {
                for (const lang of ['bn', 'en', 'hi'] as const) {
                  out.push({ verse_id: sample.id, lens, language: lang, content: sample.interpretations[lens][lang] });
                }
              }
              return { results: out as unknown as T[] };
            }
            if (s.includes('FROM verse_tags')) {
              return { results: sample.topics.map((topic_id) => ({ verse_id: sample.id, topic_id })) as unknown as T[] };
            }
            return { results: [] as T[] };
          },
          async run() { return { success: true }; },
        };
      },
    } as unknown as D1Database;
  }

  // 1. Signed Worker response passes full client verification
  const signedEnv: Env = {
    DB: makeSyncMockDb(),
    ALLOWED_ORIGINS: 'https://gitaclarity-ai.uttombarmon45.workers.dev',
    SYNC_SIGNING_PRIVATE_KEY_PKCS8: k.pkcs8Base64,
    SYNC_SIGNING_KEY_ID: k.kid,
    SYNC_SIGNATURE_TTL_SECONDS: '3600',
  };
  const resSigned = await app.request('/api/v1/sync?since=0', { method: 'GET' }, signedEnv);
  assert.equal(resSigned.status, 200);
  assert.equal(resSigned.headers.get('cache-control'), 'no-store');
  const bodySigned = (await resSigned.json()) as SyncResponsePayload;
  assert.equal(bodySigned.signatureStatus, 'signed');
  assert.ok(bodySigned.signatureEnvelope);
  assert.equal(JSON.stringify(bodySigned).includes(k.pkcs8Base64), false, 'Private key must never appear in response');

  const verified = await verifyAndReduceSignedSyncResponse(
    createEmptyOverlay('2026.12.v9'),
    bodySigned,
    { trustedKeys: [k.pin], nowMs: Date.now() + 1000 }
  );
  assert.equal(verified.accepted, true);
  assert.ok(verified.overlay.upsertedVerses[sample.id]);
  assert.ok(verified.overlay.withdrawnIds.includes('BG-1.1'));

  // 2. Incomplete config (kid without key) fails closed with 503
  const incompleteRes = await app.request(
    '/api/v1/sync?since=0',
    { method: 'GET' },
    { DB: makeSyncMockDb(), SYNC_SIGNING_KEY_ID: k.kid }
  );
  assert.equal(incompleteRes.status, 503);
  assert.equal(((await incompleteRes.json()) as { code?: string }).code, 'SYNC_SIGNING_CONFIG_INVALID');

  // 3. Malformed private key fails closed with 503 and never echoes secret
  const badKeyVal = 'SECRET_BAD_VALUE_SHOULD_NEVER_LEAK';
  const badRes = await app.request(
    '/api/v1/sync?since=0',
    { method: 'GET' },
    { DB: makeSyncMockDb(), SYNC_SIGNING_KEY_ID: k.kid, SYNC_SIGNING_PRIVATE_KEY_PKCS8: badKeyVal }
  );
  assert.equal(badRes.status, 503);
  const badText = await badRes.text();
  assert.equal(badText.includes(badKeyVal), false);
  assert.equal((JSON.parse(badText) as { code?: string }).code, 'SYNC_SIGNING_FAILED');

  // 4. Unconfigured signing fails closed with 503 & client also rejects forged unsigned 200 payloads
  const unsignedRes = await app.request('/api/v1/sync?since=0', { method: 'GET' }, { DB: makeSyncMockDb() });
  assert.equal(unsignedRes.status, 503);
  const unsignedBody = (await unsignedRes.json()) as SyncResponsePayload & { code?: string };
  assert.equal(unsignedBody.code, 'SYNC_SIGNING_NOT_CONFIGURED');
  assert.equal(unsignedBody.signatureStatus, 'unsigned_key_not_configured');
  assert.equal(unsignedBody.signatureEnvelope, null);
  assert.equal(unsignedBody.events.length, 0);
  const forgedUnsigned: SyncResponsePayload = { corpusVersion: '2026.12.v9', cursor: 2, events: [] };
  const rejected = await verifyAndReduceSignedSyncResponse(createEmptyOverlay('2026.12.v9'), forgedUnsigned, { trustedKeys: [k.pin] });
  assert.equal(rejected.accepted, false);
});

test('Phase 3: Client signing isolation, cross-version rollback/replay, and signed withdrawal -> republishing', async () => {
  // 1. Physical separation: client ed25519Signing.ts contains ZERO private-key or signing logic
  const clientSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/ed25519Signing.ts'), 'utf8');
  assert.equal(/['"]pkcs8['"]/.test(clientSrc), false, 'Client verification module must not reference pkcs8');
  assert.equal(/function\s+signSyncEnvelope\b/.test(clientSrc), false, 'signSyncEnvelope must live strictly server-side');

  const now = Date.now();
  const k = await genKeyPair('gc-ver-2026', { nowMs: now });
  const v = VERIFIED_VERSES.find((x) => x.id === 'BG-2.47')!;

  // 2. Signed WITHDRAW removes verse, then subsequent signed UPDATE republishes it
  const withdrawEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'ck9',
    previousCursor: 0,
    cursor: 5,
    events: [makeEvent(v, 5, 'WITHDRAW')],
    issuedAt: new Date(now).toISOString(),
  });
  const afterWithdraw = await verifyAndReduceSignedSyncResponse(
    createEmptyOverlay('2026.12.v9'),
    { corpusVersion: '2026.12.v9', corpusChecksum: 'ck9', cursor: 5, events: [makeEvent(v, 5, 'WITHDRAW')], signatureEnvelope: withdrawEnv },
    { trustedKeys: [k.pin], nowMs: now + 100 }
  );
  assert.equal(afterWithdraw.accepted, true);
  assert.equal(applySyncedOverlay(VERIFIED_VERSES, afterWithdraw.overlay).some((x) => x.id === v.id), false);

  const republishEvents = [makeEvent(v, 6, 'UPDATE')];
  const republishEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'ck9',
    previousCursor: 5,
    cursor: 6,
    events: republishEvents,
    issuedAt: new Date(now + 200).toISOString(),
  });
  const afterRepublish = await verifyAndReduceSignedSyncResponse(
    afterWithdraw.overlay,
    { corpusVersion: '2026.12.v9', corpusChecksum: 'ck9', cursor: 6, events: republishEvents, signatureEnvelope: republishEnv },
    { trustedKeys: [k.pin], requirePreviousCursorMatch: true, nowMs: now + 300 }
  );
  assert.equal(afterRepublish.accepted, true);
  assert.equal(applySyncedOverlay(VERIFIED_VERSES, afterRepublish.overlay).some((x) => x.id === v.id), true);

  // 3. Upgrade v9 -> v10 succeeds, while downgrade v10 -> v9 & bundled v9 -> v8 fail
  const upgradeEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: '2026.12.v10',
    corpusChecksum: 'ck10',
    previousCursor: 0,
    cursor: 1,
    events: [],
    issuedAt: new Date(now + 500).toISOString(),
  });
  const upgraded = await verifyAndReduceSignedSyncResponse(
    afterRepublish.overlay,
    { corpusVersion: '2026.12.v10', corpusChecksum: 'ck10', cursor: 1, events: [], signatureEnvelope: upgradeEnv },
    { trustedKeys: [k.pin], nowMs: now + 600 }
  );
  assert.equal(upgraded.accepted, true);
  assert.equal(upgraded.overlay.corpusVersion, '2026.12.v10');

  // Downgrade back to v9 rejected even with newer timestamp and fresh nonce
  const downgradeEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: '2026.12.v9',
    corpusChecksum: 'ck9',
    previousCursor: 0,
    cursor: 999,
    events: [],
    issuedAt: new Date(now + 700).toISOString(),
  });
  const downgraded = await verifyAndReduceSignedSyncResponse(
    upgraded.overlay,
    { corpusVersion: '2026.12.v9', corpusChecksum: 'ck9', cursor: 999, events: [], signatureEnvelope: downgradeEnv },
    { trustedKeys: [k.pin], nowMs: now + 800 }
  );
  assert.equal(downgraded.accepted, false);
  assert.equal(downgraded.reason, 'version_rollback');

  // Cross-version timestamp rollback on v11 with older issuedAt rejected
  const staleTsEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: '2026.12.v11',
    corpusChecksum: 'ck11',
    previousCursor: 0,
    cursor: 1,
    events: [],
    issuedAt: new Date(now + 100).toISOString(),
  });
  const staleTsRes = await verifyAndReduceSignedSyncResponse(
    upgraded.overlay,
    { corpusVersion: '2026.12.v11', corpusChecksum: 'ck11', cursor: 1, events: [], signatureEnvelope: staleTsEnv },
    { trustedKeys: [k.pin], nowMs: now + 800 }
  );
  assert.equal(staleTsRes.accepted, false);
  assert.equal(staleTsRes.reason, 'timestamp_rollback');

  // Downgrade below bundled baseline CORPUS_VERSION (v8) rejected even on fresh overlay
  const v8Env = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: '2026.12.v8',
    corpusChecksum: 'ck8',
    previousCursor: 0,
    cursor: 1,
    events: [],
    issuedAt: new Date(now + 700).toISOString(),
  });
  const v8Res = await verifyAndReduceSignedSyncResponse(
    createEmptyOverlay('2026.12.v9'),
    { corpusVersion: '2026.12.v8', corpusChecksum: 'ck8', cursor: 1, events: [], signatureEnvelope: v8Env },
    { trustedKeys: [k.pin], nowMs: now + 800 }
  );
  assert.equal(v8Res.accepted, false);
  assert.equal(v8Res.reason, 'version_rollback');
});

test('Phase 3: Cross-domain contamination isolation through Worker POST /api/v1/ask', async () => {
  const byId = new Map(VERIFIED_VERSES.map((v) => [v.id, v]));
  const db = {
    prepare(sql: string) {
      const s = sql.replace(/\s+/g, ' ').trim();
      return {
        args: [] as unknown[],
        bind(...args: unknown[]) { this.args = args; return this; },
        async first<T>() {
          if (s.includes('INSERT INTO rate_limits')) return { request_count: 1 } as unknown as T;
          return null;
        },
        async all<T>() {
          if (s.includes('FROM verses_fts')) return { results: [] as T[] };
          if (s.includes('SELECT * FROM verses')) {
            const ids = this.args.filter((x): x is string => typeof x === 'string');
            return {
              results: ids
                .map((id) => byId.get(id))
                .filter((v): v is VerseRecord => Boolean(v))
                .map((v) => ({
                  id: v.id, edition_id: v.editionId, chapter: v.chapter, verse: v.verse,
                  sanskrit: v.sanskrit, transliteration: v.transliteration,
                  context_bn: v.context.bn, context_en: v.context.en, context_hi: v.context.hi,
                  why_bn: v.whyThisVerse.bn, why_en: v.whyThisVerse.en, why_hi: v.whyThisVerse.hi,
                  not_mean_bn: v.whatItDoesNotMean.bn, not_mean_en: v.whatItDoesNotMean.en, not_mean_hi: v.whatItDoesNotMean.hi,
                  keywords_json: JSON.stringify(v.keywords), source_attribution: v.sourceAttribution,
                  status: 'PUBLISHED', version: 1, checksum: v.checksum, updated_at: '', withdrawn_at: null,
                })) as unknown as T[],
            };
          }
          if (s.includes('FROM translations')) {
            const ids = this.args.filter((x): x is string => typeof x === 'string');
            const out: Array<Record<string, string>> = [];
            for (const id of ids) {
              const v = byId.get(id);
              if (!v) continue;
              for (const lang of ['bn', 'en', 'hi'] as const) {
                out.push({ verse_id: id, language: lang, text: v.translation[lang], translator: 't', license: 'l' });
              }
            }
            return { results: out as unknown as T[] };
          }
          if (s.includes('FROM interpretations')) {
            const ids = this.args.filter((x): x is string => typeof x === 'string');
            const out: Array<Record<string, string>> = [];
            for (const id of ids) {
              const v = byId.get(id);
              if (!v) continue;
              for (const lens of ['modern', 'advaita', 'bhakti'] as const) {
                for (const lang of ['bn', 'en', 'hi'] as const) {
                  out.push({ verse_id: id, lens, language: lang, content: v.interpretations[lens][lang] });
                }
              }
            }
            return { results: out as unknown as T[] };
          }
          if (s.includes('FROM verse_tags')) return { results: [] as T[] };
          return { results: [] as T[] };
        },
        async run() { return { success: true }; },
      };
    },
  } as unknown as D1Database;

  const env: Env = { DB: db, RATE_LIMIT_MAX_ASK: '20', RATE_LIMIT_WINDOW_SECONDS: '600' };

  // Puranic contamination attempt -> blocked, zero verses
  const rPuranic = await app.request(
    '/api/v1/ask',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Which Gita verse mentions Sudama bringing flattened rice (poha) to Krishna?', lang: 'en', lens: 'modern' }),
    },
    env
  );
  assert.equal(rPuranic.status, 200);
  const bPuranic = (await rPuranic.json()) as { sourceDomain: string; verses: unknown[]; devilsAdvocate?: { judgment: string } };
  assert.equal(bPuranic.sourceDomain, 'puranic_tradition');
  assert.equal(bPuranic.verses.length, 0);
  assert.equal(bPuranic.devilsAdvocate?.judgment, 'contradicted_by_evidence');

  // Mixed Puranic 108 names + canonical BG 2.47 -> dual domain attribution preserved
  const rDual = await app.request(
    '/api/v1/ask',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'শ্রীকৃষ্ণের ১০৮টি নাম এবং গীতা ২.৪৭-এর অর্থ কী?', lang: 'bn', lens: 'modern' }),
    },
    env
  );
  assert.equal(rDual.status, 200);
  const bDual = (await rDual.json()) as { sourceDomains?: string[]; verses: Array<{ id: string }> };
  assert.ok(bDual.sourceDomains?.includes('puranic_tradition'));
  assert.ok(bDual.sourceDomains?.includes('gita_canonical'));
  assert.ok(bDual.verses.some((x) => x.id === 'BG-2.47'));
});

test('F-10: Privacy disclosures in InfoModal, TermsSafetyModal & AskKrishnaChat match actual behavior with zero jargon', async () => {
  const { readFileSync } = await import('node:fs');
  const infoSrc = readFileSync(new URL('../../src/components/InfoModal.tsx', import.meta.url), 'utf8');
  const termsSrc = readFileSync(new URL('../../src/components/TermsSafetyModal.tsx', import.meta.url), 'utf8');
  const chatSrc = readFileSync(new URL('../../src/components/AskKrishnaChat.tsx', import.meta.url), 'utf8');

  // Verify old misleading claims are gone
  assert.equal(infoSrc.includes('Nothing you write is sent to an external server'), false);
  assert.equal(infoSrc.includes('আপনার লেখা কোনো তথ্য বাইরে পাঠানো হয় না।'), false);
  assert.equal(infoSrc.includes('आपकी कोई भी निजी जानकारी किसी बाहरी सर्वर पर नहीं भेजी जाती।'), false);

  // Verify online vs offline accuracy & crisis non-persistence across BN/EN/HI
  for (const src of [infoSrc, termsSrc]) {
    assert.match(src, /onlineEnabled/);
    assert.match(src, /Acute crisis messages are never saved/);
    assert.match(src, /তীব্র সংকটপূর্ণ বার্তা কখনোই সংরক্ষণ/);
    assert.match(src, /गंभीर संकट वाले संदेश कभी सहेजे/);
  }
  assert.match(chatSrc, /resolveApiBaseUrl\(\)/);
  assert.match(chatSrc, /brief recent turns are sent anonymously/);

  // Zero internal tech-stack jargon inside privacy disclosure components
  const forbidden = /\b(Cloudflare|D1|FTS5|BM25|RRF|localStorage|SQLite|Workers)\b/i;
  assert.equal(forbidden.test(infoSrc), false, 'InfoModal leaked internal tech-stack terms');
  assert.equal(forbidden.test(termsSrc), false, 'TermsSafetyModal leaked internal tech-stack terms');
});

test('F-11: Sync fault-injection (10 scenarios), ?since=ISO cursor parity & Worker provenance payload parity', async () => {
  const { computeVerseIntegrityV2 } = await import('../../src/utils/checksum');
  const { isValidCorpusVersion, verifySignedSyncEnvelope } = await import('../../src/utils/ed25519Signing');
  const now = Date.now();
  const k = await genKeyPair('gc-f11-2026', { nowMs: now });
  const sample = VERIFIED_VERSES.find((v) => v.id === 'BG-2.47')!;
  const sample2 = VERIFIED_VERSES.find((v) => v.id === 'BG-1.1')!;

  // 6. Strict corpusVersion validation fails closed
  for (const badVer of ['not-a-version', '2026.99.v1', '2026.0.v1', 'v1.0', '99999.1.v1', '']) {
    assert.equal(isValidCorpusVersion(badVer), false, `Expected invalid version: ${badVer}`);
  }
  assert.equal(isValidCorpusVersion('2026.12.v9'), true);
  assert.equal(isValidCorpusVersion('2026.1.v10'), true);
  const badVerEnv = await signSyncEnvelope({
    privateKeyPkcs8Base64: k.pkcs8Base64,
    kid: k.kid,
    corpusVersion: 'malformed-version',
    corpusChecksum: 'ck',
    previousCursor: 0,
    cursor: 1,
    events: [],
    issuedAt: new Date(now).toISOString(),
  });
  const badVerCheck = await verifySignedSyncEnvelope({
    envelope: badVerEnv,
    events: [],
    trustedKeys: [k.pin],
    nowMs: now + 1000,
  });
  assert.equal(badVerCheck.valid, false);
  assert.equal(badVerCheck.reason, 'invalid_corpus_version');

  // Helper: mock localStorage window for mid-pagination persistence checks
  const store = new Map<string, string>();
  const origWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => { store.set(key, val); },
      removeItem: (key: string) => { store.delete(key); },
    },
  };
  const makeFullPage = (startSeq: number, v: VerseRecord) =>
    Array.from({ length: 200 }, (_, idx) => ({
      seq: startSeq + idx,
      type: 'INSERT' as const,
      verseId: v.id,
      version: 1,
      checksum: v.checksum,
      createdAt: '2026-12-26T00:00:00Z',
      verse: v,
    }));

  try {
    // 1. Page 2 network failure (HTTP 500) -> status 'partial' & Page 1 persisted immediately
    store.clear();
    const p1 = makeFullPage(1, sample);
    const sig1 = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 0, cursor: 200, events: p1, issuedAt: new Date(now).toISOString(),
    });
    const r500 = await syncVerifiedKnowledge({
      baseUrl: 'https://gitaclarity-api.example.workers.dev',
      trustedKeys: [k.pin],
      nowMs: now + 1000,
      fetchImpl: async (url) => {
        if (String(url).endsWith('since=0')) {
          return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 200, events: p1, signatureEnvelope: sig1 }), { status: 200 });
        }
        return new Response('err', { status: 500 });
      },
    });
    assert.equal(r500.status, 'partial');
    assert.equal(r500.overlay.cursor, 200);
    assert.equal(loadSyncedOverlay([k.pin], now + 1000).cursor, 200);

    // 2. Page 3 bad signature -> status 'partial', reason 'invalid_signature', Pages 1 & 2 persisted
    store.clear();
    const p2 = makeFullPage(201, sample2);
    const sig2 = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 200, cursor: 400, events: p2, issuedAt: new Date(now + 100).toISOString(),
    });
    const p3 = [makeEvent(sample, 401, 'UPDATE')];
    const sig3 = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 400, cursor: 401, events: p3, issuedAt: new Date(now + 200).toISOString(),
    });
    const badSig3 = { ...sig3, signature: 'A'.repeat(86) + '==' };
    const rBad3 = await syncVerifiedKnowledge({
      baseUrl: 'https://gitaclarity-api.example.workers.dev',
      trustedKeys: [k.pin],
      nowMs: now + 1000,
      fetchImpl: async (url) => {
        const u = String(url);
        if (u.endsWith('since=0')) return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 200, events: p1, signatureEnvelope: sig1 }), { status: 200 });
        if (u.endsWith('since=200')) return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 400, events: p2, signatureEnvelope: sig2 }), { status: 200 });
        return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 401, events: p3, signatureEnvelope: badSig3 }), { status: 200 });
      },
    });
    assert.equal(rBad3.status, 'partial');
    assert.equal(rBad3.reason, 'invalid_signature');
    assert.equal(loadSyncedOverlay([k.pin], now + 1000).cursor, 400);

    // 3. Previous cursor mismatch -> rejected
    store.clear();
    const mismatchEnv = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 5, cursor: 10, events: [], issuedAt: new Date(now).toISOString(),
    });
    const rMismatch = await verifyAndReduceSignedSyncResponse(
      createEmptyOverlay('2026.12.v9'),
      { corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 10, events: [], signatureEnvelope: mismatchEnv },
      { trustedKeys: [k.pin], requirePreviousCursorMatch: true, nowMs: now + 1000 }
    );
    assert.equal(rMismatch.accepted, false);
    assert.equal(rMismatch.reason, 'previous_cursor_mismatch');

    // 4. Key revocation mid-pagination (page 2 uses revoked kid) -> partial, page 1 kept
    store.clear();
    const kRevoked = await genKeyPair('gc-rev-2026', { nowMs: now, status: 'revoked' });
    const sig2Rev = await signSyncEnvelope({
      privateKeyPkcs8Base64: kRevoked.pkcs8Base64, kid: kRevoked.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 200, cursor: 201, events: [makeEvent(sample, 201, 'INSERT')], issuedAt: new Date(now + 100).toISOString(),
    });
    const rRev = await syncVerifiedKnowledge({
      baseUrl: 'https://gitaclarity-api.example.workers.dev',
      trustedKeys: [k.pin, kRevoked.pin],
      nowMs: now + 1000,
      fetchImpl: async (url) => {
        if (String(url).endsWith('since=0')) return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 200, events: p1, signatureEnvelope: sig1 }), { status: 200 });
        return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 201, events: [makeEvent(sample, 201, 'INSERT')], signatureEnvelope: sig2Rev }), { status: 200 });
      },
    });
    assert.equal(rRev.status, 'partial');
    assert.equal(rRev.reason, 'revoked_key');
    assert.equal(loadSyncedOverlay([k.pin, kRevoked.pin], now + 1000).cursor, 200);

    // 5. Expired envelope -> rejected
    const expEnv = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 0, cursor: 1, events: [], issuedAt: new Date(now - 3_600_000).toISOString(), ttlSeconds: 60,
    });
    const rExp = await verifySignedSyncEnvelope({ envelope: expEnv, events: [], trustedKeys: [k.pin], nowMs: now });
    assert.equal(rExp.valid, false);
    assert.equal(rExp.reason, 'envelope_expired');

    // 8. Network exception thrown mid-page-2 -> partial, page 1 persisted
    store.clear();
    const rThrow = await syncVerifiedKnowledge({
      baseUrl: 'https://gitaclarity-api.example.workers.dev',
      trustedKeys: [k.pin],
      nowMs: now + 1000,
      fetchImpl: async (url) => {
        if (String(url).endsWith('since=0')) return new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 200, events: p1, signatureEnvelope: sig1 }), { status: 200 });
        throw new Error('connection reset');
      },
    });
    assert.equal(rThrow.status, 'partial');
    assert.equal(loadSyncedOverlay([k.pin], now + 1000).cursor, 200);

    // 9. Empty page -> synced cleanly
    store.clear();
    const emptyEnv = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 0, cursor: 0, events: [], issuedAt: new Date(now).toISOString(),
    });
    const rEmpty = await syncVerifiedKnowledge({
      baseUrl: 'https://gitaclarity-api.example.workers.dev',
      trustedKeys: [k.pin],
      nowMs: now + 1000,
      fetchImpl: async () => new Response(JSON.stringify({ corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 0, events: [], signatureEnvelope: emptyEnv }), { status: 200 }),
    });
    assert.equal(rEmpty.status, 'synced');
    assert.equal(rEmpty.overlay.cursor, 0);

    // 10. Duplicate events idempotency
    store.clear();
    const dupEvents = [makeEvent(sample, 1, 'INSERT'), makeEvent(sample, 1, 'INSERT')];
    const dupEnv = await signSyncEnvelope({
      privateKeyPkcs8Base64: k.pkcs8Base64, kid: k.kid, corpusVersion: '2026.12.v9', corpusChecksum: 'ck',
      previousCursor: 0, cursor: 1, events: dupEvents, issuedAt: new Date(now).toISOString(),
    });
    const rDup = await verifyAndReduceSignedSyncResponse(
      createEmptyOverlay('2026.12.v9'),
      { corpusVersion: '2026.12.v9', corpusChecksum: 'ck', cursor: 1, events: dupEvents, signatureEnvelope: dupEnv },
      { trustedKeys: [k.pin], nowMs: now + 1000 }
    );
    assert.equal(rDup.accepted, true);
    assert.equal(Object.keys(rDup.overlay.upsertedVerses).length, 1);

    // 11. Worker GET /api/v1/sync?since=<ISO> sets previousCursor & empty nextCursor from MAX(seq) (NOT 0!)
    // 12. Worker hydrateVerses attaches provenance { translator, license, reviewStatus } matching client computeVerseIntegrityV2
    const isoDb = {
      prepare(sql: string) {
        const s = sql.replace(/\s+/g, ' ').trim();
        return {
          args: [] as unknown[],
          bind(...args: unknown[]) { this.args = args; return this; },
          async first<T>() {
            if (s.includes('FROM corpus_versions')) return { version: '2026.12.v9', corpus_checksum: 'ck-iso' } as unknown as T;
            if (s.includes('MAX(seq)')) return { prev_seq: 700 } as unknown as T;
            return null;
          },
          async all<T>() {
            if (s.includes('FROM sync_events') && s.includes('created_at >')) {
              return { results: [] as T[] };
            }
            if (s.includes('FROM sync_events')) {
              return {
                results: [
                  { seq: 1, event_type: 'INSERT', verse_id: sample.id, version: 1, checksum: sample.checksum, created_at: '2026-12-22T02:50:00Z' },
                ] as unknown as T[],
              };
            }
            if (s.includes('SELECT * FROM verses')) {
              return {
                results: [{
                  id: sample.id, edition_id: sample.editionId, chapter: sample.chapter, verse: sample.verse,
                  sanskrit: sample.sanskrit, transliteration: sample.transliteration,
                  context_bn: sample.context.bn, context_en: sample.context.en, context_hi: sample.context.hi,
                  why_bn: sample.whyThisVerse.bn, why_en: sample.whyThisVerse.en, why_hi: sample.whyThisVerse.hi,
                  not_mean_bn: sample.whatItDoesNotMean.bn, not_mean_en: sample.whatItDoesNotMean.en, not_mean_hi: sample.whatItDoesNotMean.hi,
                  keywords_json: JSON.stringify(sample.keywords), source_attribution: sample.sourceAttribution,
                  status: 'PUBLISHED', version: 1, checksum: sample.checksum, updated_at: '2026-12-22T02:50:00Z', withdrawn_at: null,
                }] as unknown as T[],
              };
            }
            if (s.includes('FROM translations')) {
              return {
                results: (['bn', 'en', 'hi'] as const).map((lang) => ({
                  verse_id: sample.id, language: lang, text: sample.translation[lang], translator: 'VerifiedEd', license: 'GPL-3.0',
                })) as unknown as T[],
              };
            }
            if (s.includes('FROM interpretations')) {
              const out: Array<Record<string, string>> = [];
              for (const lens of ['modern', 'advaita', 'bhakti'] as const) {
                for (const lang of ['bn', 'en', 'hi'] as const) {
                  out.push({ verse_id: sample.id, lens, language: lang, content: sample.interpretations[lens][lang] });
                }
              }
              return { results: out as unknown as T[] };
            }
            return { results: [] as T[] };
          },
          async run() { return { success: true }; },
        };
      },
    } as unknown as D1Database;

    const envSigned: Env = {
      DB: isoDb,
      SYNC_SIGNING_PRIVATE_KEY_PKCS8: k.pkcs8Base64,
      SYNC_SIGNING_KEY_ID: k.kid,
      SYNC_SIGNATURE_TTL_SECONDS: '900',
    };

    const isoRes = await app.request('/api/v1/sync?since=2026-12-22T02:50:00Z', { method: 'GET' }, envSigned);
    assert.equal(isoRes.status, 200);
    const isoBody = (await isoRes.json()) as {
      cursor: number;
      signatureEnvelope: { previousCursor: number; cursor: number };
      events: unknown[];
    };
    assert.equal(isoBody.signatureEnvelope.previousCursor, 700, 'ISO sync must preserve MAX(seq) previousCursor');
    assert.equal(isoBody.cursor, 700, 'Empty ISO sync must NOT roll cursor back to 0');

    const provRes = await app.request('/api/v1/sync?since=0', { method: 'GET' }, envSigned);
    assert.equal(provRes.status, 200);
    const provBody = (await provRes.json()) as {
      events: Array<{ verse: VerseRecord; integrityV2: string }>;
      signatureEnvelope: unknown;
    };
    const hydrated = provBody.events[0].verse;
    assert.deepEqual(hydrated.provenance, {
      translator: 'VerifiedEd',
      license: 'GPL-3.0',
      reviewStatus: 'PUBLISHED',
    });
    assert.equal(computeVerseIntegrityV2(hydrated), provBody.events[0].integrityV2);

    // Client verifies server envelope, then rejects if provenance.translator is tampered
    const serverOk = await verifySignedSyncEnvelope({
      envelope: provBody.signatureEnvelope,
      events: provBody.events as unknown as import('../../src/utils/ed25519Signing').SignableSyncEvent[],
      trustedKeys: [k.pin],
      nowMs: Date.now(),
    });
    assert.equal(serverOk.valid, true);

    const tamperedEvents = [
      {
        ...provBody.events[0],
        verse: { ...hydrated, provenance: { ...hydrated.provenance, translator: 'Forged' } },
      },
    ];
    const tamperedCheck = await verifySignedSyncEnvelope({
      envelope: provBody.signatureEnvelope,
      events: tamperedEvents as unknown as import('../../src/utils/ed25519Signing').SignableSyncEvent[],
      trustedKeys: [k.pin],
      nowMs: Date.now(),
    });
    assert.equal(tamperedCheck.valid, false);
    assert.equal(tamperedCheck.reason, 'payload_digest_mismatch');
  } finally {
    if (origWindow === undefined) delete (globalThis as { window?: unknown }).window;
    else (globalThis as { window?: unknown }).window = origWindow;
  }
});
