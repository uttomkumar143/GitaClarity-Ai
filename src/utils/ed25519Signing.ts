/**
 * GitaClarity AI — Client-Side Verification-Only WebCrypto Ed25519 Module.
 *
 * Works identically across Cloudflare Workers, modern browsers, and Node.js 22+
 * using globalThis.crypto.subtle (Ed25519).
 *
 * SECURITY MODEL:
 *  - ZERO private-key handling or signing functions live here (signing is isolated in
 *    `worker/src/syncSigning.ts` so client bundles never include PKCS#8 or signing code).
 *  - Clients verify envelopes ONLY against pinned public SPKI keys in `src/config/syncTrustKeys.ts`.
 *  - Unkeyed SHA-256 checksums alone NEVER confer origin authenticity.
 *  - Domain-separated canonical payload prevents cross-protocol replay.
 *  - Enforces strict 64-byte signature & 44-byte SPKI lengths (safe before and after
 *    Cloudflare's webcrypto_ed25519_spec_verify compatibility flag).
 *  - Enforces cross-version anti-replay nonces, monotonic timestamps, and version rollback rejection.
 */

import { base64ToBytes, bytesToBase64 } from '../core/textNormalize';
import { computeVerseIntegrityV2, sha256HexSync, type CanonicalizableVerse } from './checksum';

export const SYNC_SIGNATURE_VERSION = 'ed25519-v1' as const;
const DOMAIN_SEPARATOR = 'GitaClarity-Sync-Envelope-v1\n';
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000; // 5 minutes future tolerance
export const MAX_SEEN_NONCES = 256;

export type PinnedKeyStatus = 'active' | 'grace' | 'revoked';

export interface PinnedPublicKey {
  kid: string;
  algorithm: 'Ed25519';
  /** Base64-encoded SubjectPublicKeyInfo (DER, strictly 44 bytes for Ed25519). */
  spkiBase64: string;
  status: PinnedKeyStatus;
  /** Inclusive ISO-8601 UTC activation timestamp. */
  notBefore: string;
  /** Inclusive ISO-8601 UTC expiration timestamp. */
  expiresAt: string;
}

export interface SignedSyncEnvelope {
  version: typeof SYNC_SIGNATURE_VERSION;
  kid: string;
  issuedAt: string;
  expiresAt: string;
  nonce: string;
  corpusVersion: string;
  corpusChecksum: string;
  previousCursor: number;
  cursor: number;
  payloadSha256: string;
  /** Base64-encoded 64-byte Ed25519 signature over DOMAIN_SEPARATOR + canonical JSON. */
  signature: string;
}

export interface SignableSyncEvent {
  seq: number;
  type: 'INSERT' | 'UPDATE' | 'WITHDRAW';
  verseId: string;
  version: number;
  checksum: string;
  integrityV2?: string;
  createdAt: string;
  verse?: unknown;
}

export interface EnvelopeVerificationState {
  cursor: number;
  corpusVersion: string;
  lastEnvelopeIssuedAt?: string;
  seenNonces?: readonly string[];
}

export type SignatureFailureReason =
  | 'missing_envelope'
  | 'invalid_envelope_shape'
  | 'unsupported_version'
  | 'missing_trusted_pinset'
  | 'unknown_key'
  | 'revoked_key'
  | 'invalid_key_algorithm'
  | 'key_not_yet_valid'
  | 'key_expired'
  | 'envelope_invalid_timestamps'
  | 'envelope_from_future'
  | 'envelope_expired'
  | 'invalid_corpus_version'
  | 'version_rollback'
  | 'cursor_rollback'
  | 'previous_cursor_mismatch'
  | 'timestamp_rollback'
  | 'replay_nonce'
  | 'payload_digest_mismatch'
  | 'invalid_public_key_length'
  | 'invalid_signature_length'
  | 'invalid_signature';

export interface EnvelopeVerificationResult {
  valid: boolean;
  reason?: SignatureFailureReason;
  kid?: string;
}

export function isStrictBase64(val: unknown): val is string {
  if (typeof val !== 'string' || val.length === 0) return false;
  return /^[A-Za-z0-9+/]+={0,2}$/.test(val) && val.length % 4 === 0;
}

export function decodeStrictBase64(val: string): Uint8Array | null {
  if (!isStrictBase64(val)) return null;
  try {
    const bytes = base64ToBytes(val);
    if (bytesToBase64(bytes) !== val) return null;
    return bytes;
  } catch {
    return null;
  }
}

/**
 * Ensures WebCrypto receives a clean standalone ArrayBuffer (never a SharedArrayBuffer view).
 */
export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * Parses canonical corpus versions like `2026.12.v9` -> [2026, 12, 9] for monotonic checks.
 * Rejects malformed months (outside 1..12) or non-matching strings.
 */
export function parseCorpusVersionTuple(ver: string): readonly [number, number, number] | null {
  const m = /^(\d{4})\.(\d{1,2})\.v(\d+)$/.exec((ver || '').trim());
  if (!m) return null;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return [Number(m[1]), month, Number(m[3])];
}

export function isValidCorpusVersion(ver: string): boolean {
  return parseCorpusVersionTuple(ver) !== null;
}

export function isCorpusVersionOlder(candidate: string, reference: string): boolean {
  const a = parseCorpusVersionTuple(candidate);
  const b = parseCorpusVersionTuple(reference);
  if (!a || !b) return false;
  if (a[0] !== b[0]) return a[0] < b[0];
  if (a[1] !== b[1]) return a[1] < b[1];
  return a[2] < b[2];
}

/**
 * Computes deterministic SHA-256 hex digest over sync events, binding every
 * canonical verse field via locally recomputed `computeVerseIntegrityV2`.
 */
export function computeEventsPayloadSha256(events: readonly SignableSyncEvent[]): string {
  const canonicalEvents = events.map((e) => {
    let computedV2: string | null = null;
    if (
      (e.type === 'INSERT' || e.type === 'UPDATE') &&
      e.verse &&
      typeof e.verse === 'object' &&
      !Array.isArray(e.verse)
    ) {
      try {
        computedV2 = computeVerseIntegrityV2(e.verse as CanonicalizableVerse);
      } catch {
        computedV2 = null;
      }
    }
    return {
      checksum: String(e.checksum ?? ''),
      createdAt: String(e.createdAt ?? ''),
      integrityV2: computedV2,
      seq: Number(e.seq),
      type: String(e.type),
      verseId: String(e.verseId),
      version: Number(e.version),
    };
  });
  canonicalEvents.sort((a, b) =>
    a.seq !== b.seq ? a.seq - b.seq : a.verseId !== b.verseId ? a.verseId.localeCompare(b.verseId) : a.type.localeCompare(b.type)
  );
  return sha256HexSync(JSON.stringify(canonicalEvents));
}

export function canonicalizeSignedEnvelopePayload(
  envelope: Omit<SignedSyncEnvelope, 'signature'>
): string {
  const canonicalObj = {
    corpusChecksum: String(envelope.corpusChecksum ?? ''),
    corpusVersion: String(envelope.corpusVersion ?? ''),
    cursor: envelope.cursor,
    expiresAt: String(envelope.expiresAt ?? ''),
    issuedAt: String(envelope.issuedAt ?? ''),
    kid: String(envelope.kid ?? ''),
    nonce: String(envelope.nonce ?? ''),
    payloadSha256: String(envelope.payloadSha256 ?? ''),
    previousCursor: envelope.previousCursor,
    version: envelope.version,
  };
  return `${DOMAIN_SEPARATOR}${JSON.stringify(canonicalObj)}`;
}

/**
 * Verifies a SignedSyncEnvelope against pinned public keys, key lifecycle state,
 * envelope freshness, replay nonces, cross-version monotonicity, cursor continuity,
 * and SHA-256 event payload digest. Fails closed on any error.
 */
export async function verifySignedSyncEnvelope(params: {
  envelope: unknown;
  events: readonly SignableSyncEvent[];
  trustedKeys: readonly PinnedPublicKey[];
  expectedCorpusVersion?: string;
  bundledCorpusVersion?: string;
  currentState?: EnvelopeVerificationState;
  requirePreviousCursorMatch?: boolean;
  nowMs?: number;
}): Promise<EnvelopeVerificationResult> {
  if (!params.trustedKeys || params.trustedKeys.length === 0) {
    return { valid: false, reason: 'missing_trusted_pinset' };
  }
  if (!params.envelope || typeof params.envelope !== 'object' || Array.isArray(params.envelope)) {
    return { valid: false, reason: 'missing_envelope' };
  }

  const env = params.envelope as Record<string, unknown>;
  if (env.version !== SYNC_SIGNATURE_VERSION) {
    return { valid: false, reason: 'unsupported_version' };
  }
  if (
    typeof env.kid !== 'string' ||
    !/^[a-zA-Z0-9._-]{3,64}$/.test(env.kid) ||
    typeof env.issuedAt !== 'string' ||
    typeof env.expiresAt !== 'string' ||
    typeof env.nonce !== 'string' ||
    !/^[a-fA-F0-9]{16,128}$/.test(env.nonce) ||
    typeof env.corpusVersion !== 'string' ||
    env.corpusVersion.length === 0 ||
    typeof env.corpusChecksum !== 'string' ||
    typeof env.previousCursor !== 'number' ||
    !Number.isFinite(env.previousCursor) ||
    env.previousCursor < 0 ||
    typeof env.cursor !== 'number' ||
    !Number.isFinite(env.cursor) ||
    env.cursor < env.previousCursor ||
    typeof env.payloadSha256 !== 'string' ||
    !/^[a-f0-9]{64}$/.test(env.payloadSha256) ||
    typeof env.signature !== 'string'
  ) {
    return { valid: false, reason: 'invalid_envelope_shape' };
  }

  const kid = env.kid;
  const key = params.trustedKeys.find((k) => k.kid === kid);
  if (!key) {
    return { valid: false, reason: 'unknown_key', kid };
  }
  if (key.algorithm !== 'Ed25519') {
    return { valid: false, reason: 'invalid_key_algorithm', kid };
  }
  if (key.status === 'revoked') {
    return { valid: false, reason: 'revoked_key', kid };
  }

  const nowMs = params.nowMs ?? Date.now();
  const keyNotBefore = Date.parse(key.notBefore);
  const keyExpiresAt = Date.parse(key.expiresAt);
  if (!Number.isFinite(keyNotBefore) || !Number.isFinite(keyExpiresAt) || keyExpiresAt <= keyNotBefore) {
    return { valid: false, reason: 'envelope_invalid_timestamps', kid };
  }
  if (nowMs < keyNotBefore) {
    return { valid: false, reason: 'key_not_yet_valid', kid };
  }
  if (nowMs > keyExpiresAt) {
    return { valid: false, reason: 'key_expired', kid };
  }

  const issuedMs = Date.parse(env.issuedAt);
  const expiresMs = Date.parse(env.expiresAt);
  if (!Number.isFinite(issuedMs) || !Number.isFinite(expiresMs) || expiresMs <= issuedMs) {
    return { valid: false, reason: 'envelope_invalid_timestamps', kid };
  }
  if (issuedMs > nowMs + MAX_CLOCK_SKEW_MS) {
    return { valid: false, reason: 'envelope_from_future', kid };
  }
  if (nowMs > expiresMs) {
    return { valid: false, reason: 'envelope_expired', kid };
  }

  // Fail closed on malformed corpusVersion strings so rollback protection can never be bypassed
  if (!isValidCorpusVersion(env.corpusVersion)) {
    return { valid: false, reason: 'invalid_corpus_version', kid };
  }
  if (params.bundledCorpusVersion && !isValidCorpusVersion(params.bundledCorpusVersion)) {
    return { valid: false, reason: 'invalid_corpus_version', kid };
  }
  // Never downgrade below the bundled client baseline corpus version
  if (params.bundledCorpusVersion && isCorpusVersionOlder(env.corpusVersion, params.bundledCorpusVersion)) {
    return { valid: false, reason: 'version_rollback', kid };
  }

  // Anti-rollback & anti-replay guards (replay, timestamp, and version downgrade enforced EVEN across version changes)
  if (params.currentState) {
    if (params.currentState.seenNonces?.includes(env.nonce)) {
      return { valid: false, reason: 'replay_nonce', kid };
    }
    if (params.currentState.corpusVersion && !isValidCorpusVersion(params.currentState.corpusVersion)) {
      return { valid: false, reason: 'invalid_corpus_version', kid };
    }
    if (
      params.currentState.corpusVersion &&
      isCorpusVersionOlder(env.corpusVersion, params.currentState.corpusVersion)
    ) {
      return { valid: false, reason: 'version_rollback', kid };
    }
    if (params.currentState.lastEnvelopeIssuedAt) {
      const lastIssuedMs = Date.parse(params.currentState.lastEnvelopeIssuedAt);
      if (Number.isFinite(lastIssuedMs) && issuedMs < lastIssuedMs) {
        return { valid: false, reason: 'timestamp_rollback', kid };
      }
    }
    const sameCorpus = env.corpusVersion === params.currentState.corpusVersion;
    if (sameCorpus && env.cursor < params.currentState.cursor) {
      return { valid: false, reason: 'cursor_rollback', kid };
    }
    if (params.requirePreviousCursorMatch && sameCorpus && env.previousCursor !== params.currentState.cursor) {
      return { valid: false, reason: 'previous_cursor_mismatch', kid };
    }
  }

  if (params.expectedCorpusVersion && env.corpusVersion !== params.expectedCorpusVersion) {
    return { valid: false, reason: 'payload_digest_mismatch', kid };
  }

  const recomputedDigest = computeEventsPayloadSha256(params.events);
  if (recomputedDigest !== env.payloadSha256) {
    return { valid: false, reason: 'payload_digest_mismatch', kid };
  }

  const sigBytes = decodeStrictBase64(env.signature);
  if (!sigBytes || sigBytes.byteLength !== 64) {
    return { valid: false, reason: 'invalid_signature_length', kid };
  }

  const spkiBytes = decodeStrictBase64(key.spkiBase64);
  if (!spkiBytes || spkiBytes.byteLength !== 44) {
    return { valid: false, reason: 'invalid_public_key_length', kid };
  }

  const subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined;
  if (!subtle) {
    return { valid: false, reason: 'invalid_signature', kid };
  }

  try {
    const publicKey = await subtle.importKey(
      'spki',
      toArrayBuffer(spkiBytes),
      { name: 'Ed25519' },
      false,
      ['verify']
    );
    const unsigned: Omit<SignedSyncEnvelope, 'signature'> = {
      version: SYNC_SIGNATURE_VERSION,
      kid,
      issuedAt: env.issuedAt,
      expiresAt: env.expiresAt,
      nonce: env.nonce,
      corpusVersion: env.corpusVersion,
      corpusChecksum: env.corpusChecksum,
      previousCursor: env.previousCursor,
      cursor: env.cursor,
      payloadSha256: env.payloadSha256,
    };
    const msgBytes = new TextEncoder().encode(canonicalizeSignedEnvelopePayload(unsigned));
    const ok = await subtle.verify('Ed25519', publicKey, toArrayBuffer(sigBytes), toArrayBuffer(msgBytes));
    return ok ? { valid: true, kid } : { valid: false, reason: 'invalid_signature', kid };
  } catch {
    return { valid: false, reason: 'invalid_signature', kid };
  }
}

/**
 * Computes a deterministic key fingerprint (first 16 hex chars of SHA-256 over SPKI)
 * for non-secret audit logging and key-rotation verification.
 */
export function publicKeyFingerprint(spkiBase64: string): string {
  return sha256HexSync(`spki:${spkiBase64}`).slice(0, 16);
}
