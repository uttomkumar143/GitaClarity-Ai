/**
 * Offline Ed25519 Sync Keypair Generator (Operator Runbook Tool).
 *
 * Usage (run locally by the repository owner — NEVER commit private keys):
 *   node worker/scripts/generate-sync-keypair.mjs --kid gc-sync-2027-01 --out-priv /secure/path/gc-sync.pkcs8.b64
 *
 * Outputs:
 *   - Writes the base64 PKCS#8 private key ONLY to --out-priv (mode 0600, refusing repo paths).
 *   - Prints the public SPKI pin entry to stdout to paste into src/config/syncTrustKeys.ts.
 *   - Prints exact wrangler secret commands without storing secrets in files or git.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

const kid = getArg('--kid') ?? `gc-sync-${new Date().toISOString().slice(0, 7)}`;
const outPriv = getArg('--out-priv');

if (!/^[a-zA-Z0-9._-]{3,64}$/.test(kid)) {
  console.error('Invalid --kid (expected 3..64 alphanumeric/._- chars).');
  process.exit(1);
}

if (!outPriv) {
  console.error('Refusing to print private key to stdout. Pass --out-priv /path/outside/repo/key.pkcs8.b64');
  process.exit(1);
}

const resolvedPriv = path.resolve(outPriv);
const scriptRepoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (resolvedPriv === scriptRepoRoot || resolvedPriv.startsWith(scriptRepoRoot + path.sep)) {
  console.error('Refusing to write private key inside the repository directory.');
  process.exit(1);
}

const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
const spkiB64 = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
const pkcs8B64 = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');

fs.writeFileSync(resolvedPriv, pkcs8B64 + '\n', { encoding: 'utf8', mode: 0o600 });

const now = new Date();
const expires = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
const fingerprint = crypto.createHash('sha256').update(`spki:${spkiB64}`).digest('hex').slice(0, 16);

console.log(JSON.stringify({
  kid,
  algorithm: 'Ed25519',
  spkiBase64: spkiB64,
  fingerprint,
  status: 'active',
  notBefore: now.toISOString(),
  expiresAt: expires.toISOString(),
}, null, 2));
console.error(`Private key written with mode 0600 to: ${resolvedPriv}`);
console.error('Next steps (manual, owner-approved only):');
console.error(`  1. Add the JSON object above to src/config/syncTrustKeys.ts`);
console.error(`  2. cd worker && npx wrangler secret put SYNC_SIGNING_KEY_ID  (value: ${kid})`);
console.error(`  3. cd worker && npx wrangler secret put SYNC_SIGNING_PRIVATE_KEY_PKCS8 < ${resolvedPriv}`);
console.error(`  4. Securely shred/store offline backup of ${resolvedPriv}`);
