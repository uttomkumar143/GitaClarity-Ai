/**
 * GitaClarity AI — Pinned Ed25519 Public Verification Keys for Remote Sync.
 *
 * ZERO PRIVATE KEYS. ZERO FABRICATED PRODUCTION KEYS.
 *
 * Operational policy:
 *  - This pinset is intentionally empty until the repository owner generates a real
 *    Ed25519 keypair offline (via worker/scripts/generate-sync-keypair.mjs), stores
 *    the PKCS#8 private key exclusively in Cloudflare Worker secrets:
 *      npx wrangler secret put SYNC_SIGNING_PRIVATE_KEY_PKCS8
 *      npx wrangler secret put SYNC_SIGNING_KEY_ID
 *    and commits ONLY the public SPKI metadata below.
 *  - While empty, remote sync overlays fail closed (rejected safely without accepting
 *    unsigned remote records), while offline reading of the bundled 700 verified
 *    canonical verses remains 100% available.
 *  - Key rotation flow:
 *      1. Add the new public key entry with status: 'active' and move the old entry to 'grace'.
 *      2. Deploy the frontend carrying both pinned public keys.
 *      3. Update Worker secrets to sign with the new private key + new kid.
 *      4. After clients rotate, set the old key to status: 'revoked' (or remove after expiry).
 *  - Never fetch client trust anchor public keys from the same origin being verified.
 */

import type { PinnedPublicKey } from '../utils/ed25519Signing';

export const PINNED_SYNC_PUBLIC_KEYS: readonly PinnedPublicKey[] = [
  // Example format (replace ONLY with owner-generated public SPKI):
  // {
  //   kid: 'gc-sync-2027-01',
  //   algorithm: 'Ed25519',
  //   spkiBase64: '<44-byte-DER-SPKI-base64>',
  //   status: 'active',
  //   notBefore: '2027-01-01T00:00:00Z',
  //   expiresAt: '2028-01-01T00:00:00Z',
  // },
];
