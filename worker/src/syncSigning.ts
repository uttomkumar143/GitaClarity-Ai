/**
 * GitaClarity AI — Server-Side Only WebCrypto Ed25519 Sync Envelope Signer.
 *
 * Lives strictly inside worker/src/ so PKCS#8 private-key handling and signing
 * functions are NEVER imported or bundled into frontend assets (`dist/`).
 */

import { bytesToBase64 } from '../../src/core/textNormalize';
import {
  canonicalizeSignedEnvelopePayload,
  computeEventsPayloadSha256,
  decodeStrictBase64,
  SYNC_SIGNATURE_VERSION,
  toArrayBuffer,
  type SignableSyncEvent,
  type SignedSyncEnvelope,
} from '../../src/utils/ed25519Signing';

export function generateEnvelopeNonce(): string {
  if (typeof crypto === 'undefined') {
    throw new Error('WebCrypto API unavailable.');
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Signs a sync batch envelope on the server using a PKCS#8 Ed25519 private key.
 * NEVER call from client code or bundle private keys into client assets.
 */
export async function signSyncEnvelope(params: {
  privateKeyPkcs8Base64: string;
  kid: string;
  corpusVersion: string;
  corpusChecksum: string;
  previousCursor: number;
  cursor: number;
  events: readonly SignableSyncEvent[];
  issuedAt?: string;
  ttlSeconds?: number;
  nonce?: string;
}): Promise<SignedSyncEnvelope> {
  const subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined;
  if (!subtle) {
    throw new Error('WebCrypto subtle API unavailable for Ed25519 signing.');
  }
  const pkcs8Bytes = decodeStrictBase64(params.privateKeyPkcs8Base64.trim());
  if (!pkcs8Bytes || pkcs8Bytes.byteLength < 32) {
    throw new Error('Invalid Ed25519 PKCS#8 private key encoding.');
  }
  const kid = params.kid.trim();
  if (!/^[a-zA-Z0-9._-]{3,64}$/.test(kid)) {
    throw new Error('Invalid signing key identifier.');
  }

  const issuedMs = params.issuedAt ? Date.parse(params.issuedAt) : Date.now();
  if (!Number.isFinite(issuedMs)) {
    throw new Error('Invalid issuedAt timestamp.');
  }
  // Tight transport TTL (default 15m, bounded 60s..24h); verified local cache persists offline via pinned key lifetime.
  const ttlSec = Math.min(86400, Math.max(60, Math.floor(params.ttlSeconds ?? 900)));
  const issuedAt = new Date(issuedMs).toISOString();
  const expiresAt = new Date(issuedMs + ttlSec * 1000).toISOString();
  const nonce = params.nonce ?? generateEnvelopeNonce();
  const payloadSha256 = computeEventsPayloadSha256(params.events);

  const unsigned: Omit<SignedSyncEnvelope, 'signature'> = {
    version: SYNC_SIGNATURE_VERSION,
    kid,
    issuedAt,
    expiresAt,
    nonce,
    corpusVersion: params.corpusVersion,
    corpusChecksum: params.corpusChecksum,
    previousCursor: params.previousCursor,
    cursor: params.cursor,
    payloadSha256,
  };

  const privateKey = await subtle.importKey(
    'pkcs8',
    toArrayBuffer(pkcs8Bytes),
    { name: 'Ed25519' },
    false,
    ['sign']
  );
  const messageBytes = new TextEncoder().encode(canonicalizeSignedEnvelopePayload(unsigned));
  const sigBuffer = await subtle.sign('Ed25519', privateKey, toArrayBuffer(messageBytes));
  const signature = bytesToBase64(new Uint8Array(sigBuffer));

  return {
    ...unsigned,
    signature,
  };
}
