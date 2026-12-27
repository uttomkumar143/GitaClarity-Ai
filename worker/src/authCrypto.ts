/**
 * GitaClarity AI — Web Crypto Password Hashing (PBKDF2-SHA256), Constant-Time Compare,
 * Unbiased Custom 6-Digit OTP Generation/Hashing, and Session Token Utilities.
 *
 * Uses ONLY standard Web Crypto APIs (Cloudflare Workers + Node.js 22+ compatible).
 * Zero external auth dependencies, zero plaintext passwords, zero plaintext OTP/session storage.
 */

export const PBKDF2_ITERATIONS = 100_000; // Cloudflare Workers WebCrypto cap
export const PASSWORD_HASH_PREFIX = 'pbkdf2_sha256';
export const OTP_TTL_SECONDS = 600; // 10 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const SESSION_COOKIE_NAME = 'gc_session';

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[a-f0-9]+$/i.test(hex) || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Constant-time byte array comparison (XOR accumulator, never short-circuits on mismatch).
 */
export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const ab = hexToBytes(a);
  const bb = hexToBytes(b);
  if (!ab || !bb) return false;
  return timingSafeEqualBytes(ab, bb);
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim().toLowerCase();
  if (clean.length < 5 || clean.length > 254) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) return null;
  return clean;
}

export function sanitizeDisplayName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

export function isValidPasswordInput(raw: unknown): raw is string {
  return typeof raw === 'string' && raw.length >= 8 && raw.length <= 128;
}

export function isValidOtpCode(raw: unknown): raw is string {
  return typeof raw === 'string' && /^\d{6}$/.test(raw.trim());
}

/**
 * Derives a PBKDF2-SHA256 hash using a random 16-byte per-user salt.
 * Stored format: `pbkdf2_sha256$<iterations>$<64-hex-hash>` + separate `password_salt` hex.
 */
export async function hashPassword(
  password: string,
  saltHex?: string,
  iterations = PBKDF2_ITERATIONS
): Promise<{ hash: string; salt: string }> {
  const safeIter = Math.min(PBKDF2_ITERATIONS, Math.max(10_000, Math.floor(iterations)));
  const saltBytes = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  if (!saltBytes || saltBytes.length < 16) {
    throw new Error('Invalid password salt.');
  }
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: safeIter,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return {
    hash: `${PASSWORD_HASH_PREFIX}$${safeIter}$${bytesToHex(new Uint8Array(derived))}`,
    salt: bytesToHex(saltBytes),
  };
}

/**
 * Constant-time password verification against stored `pbkdf2_sha256$<iter>$<hex>`.
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
  saltHex: string
): Promise<boolean> {
  if (!password || !storedHash || !saltHex) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== PASSWORD_HASH_PREFIX) return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > PBKDF2_ITERATIONS) {
    return false;
  }
  const expectedHex = parts[2];
  try {
    const computed = await hashPassword(password, saltHex, iterations);
    const computedHex = computed.hash.split('$')[2] ?? '';
    return timingSafeEqualHex(computedHex, expectedHex);
  } catch {
    return false;
  }
}

/**
 * Generates an unbiased cryptographically random 6-digit verification code via rejection sampling.
 */
export function generateSixDigitCode(): string {
  const buf = new Uint32Array(1);
  const limit = 4_294_000_000; // Largest multiple of 1,000,000 <= 2^32 - 1
  let val = limit;
  while (val >= limit) {
    crypto.getRandomValues(buf);
    val = buf[0];
  }
  return String(val % 1_000_000).padStart(6, '0');
}

export async function hashVerificationCode(
  code: string,
  email: string,
  purpose: 'verify_email' | 'reset_password',
  pepper = ''
): Promise<string> {
  return sha256Hex(`gc-otp-v1:${purpose}:${email.trim().toLowerCase()}:${code.trim()}:${pepper}`);
}

export function generateSessionToken(): string {
  return bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
}

export async function hashSessionToken(token: string): Promise<string> {
  return sha256Hex(`gc-session-v1:${token.trim()}`);
}

export function buildSessionCookie(token: string, maxAgeSeconds: number): string {
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=${maxAgeSeconds}`;
}

export function buildClearSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0`;
}

export function extractSessionToken(
  authHeader: string | undefined,
  cookieHeader: string | undefined
): string | null {
  if (authHeader && /^Bearer\s+/i.test(authHeader)) {
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (token.length >= 24 && token.length <= 256) return token;
  }
  if (cookieHeader) {
    const pairs = cookieHeader.split(';');
    for (const pair of pairs) {
      const idx = pair.indexOf('=');
      if (idx < 0) continue;
      const name = pair.slice(0, idx).trim();
      if (name === SESSION_COOKIE_NAME) {
        try {
          const val = decodeURIComponent(pair.slice(idx + 1).trim());
          if (val.length >= 24 && val.length <= 256) return val;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
