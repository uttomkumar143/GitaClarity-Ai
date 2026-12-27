/**
 * GitaClarity AI — Optional User Accounts & Custom 6-Digit Verification Code Routes.
 * Mounted at `/api/v1/auth/*`.
 *
 * Security invariants:
 *  - Guest-first: ZERO impact on AskKrishnaChat, library, atlas, 108 names, dhyana, or journal.
 *  - PBKDF2-SHA256 (100k iterations, random 16-byte per-user salt, constant-time verify).
 *  - Unbiased 6-digit OTP stored strictly as SHA-256 hash (10 min expiry, max 5 attempts, single-use).
 *  - Raw OTP is NEVER returned in production responses. Dev preview requires BOTH
 *    ALLOW_DEV_OTP_PREVIEW === 'true' AND localhost/127.0.0.1 hostname AND no RESEND_API_KEY.
 *  - Session tokens stored strictly as SHA-256 hashes in D1; supports Authorization Bearer
 *    and HttpOnly Secure SameSite=None cookie for cross-origin SPA compatibility.
 *  - Forgot-password is always non-enumerating. Reset-password revokes all prior sessions.
 *  - Zero passwords, OTPs, tokens, or crisis strings ever logged.
 */

import { Hono, type Context } from 'hono';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  extractSessionToken,
  generateSessionToken,
  generateSixDigitCode,
  hashPassword,
  hashSessionToken,
  hashVerificationCode,
  isValidOtpCode,
  isValidPasswordInput,
  normalizeEmail,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  sanitizeDisplayName,
  SESSION_TTL_SECONDS,
  sha256Hex,
  timingSafeEqualHex,
  verifyPassword,
} from '../authCrypto';

export interface AuthEnv {
  DB: D1Database;
  RESEND_API_KEY?: string;
  AUTH_EMAIL_FROM?: string;
  AUTH_OTP_PEPPER?: string;
  ALLOW_DEV_OTP_PREVIEW?: string;
  RATE_LIMIT_WINDOW_SECONDS?: string;
}

export type AuthLang = 'bn' | 'en' | 'hi';

export interface PublicUserProfile {
  id: string;
  email: string;
  displayName: string;
  isVerified: boolean;
  createdAt: string;
}

interface UserRow {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  password_salt: string;
  is_verified: number;
  created_at: string;
  updated_at: string;
}

interface VerificationCodeRow {
  id: string;
  email: string;
  purpose: 'verify_email' | 'reset_password';
  code_hash: string;
  expires_at: string;
  attempts: number;
  consumed_at: string | null;
  created_at: string;
}

interface SessionUserRow {
  session_id: string;
  expires_at: string;
  user_id: string;
  email: string;
  display_name: string;
  is_verified: number;
  created_at: string;
}

type RateLimitFn = (
  db: D1Database,
  clientHash: string,
  maxRequests: number,
  windowSeconds: number,
  namespace: string
) => Promise<boolean>;

type ClientIpFn = (c: { req: { header: (name: string) => string | undefined } }) => string;

function toPublicUser(row: {
  id: string;
  email: string;
  display_name: string;
  is_verified: number;
  created_at: string;
}): PublicUserProfile {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name || '',
    isVerified: Number(row.is_verified) === 1,
    createdAt: row.created_at,
  };
}

function parseLang(raw: unknown): AuthLang {
  if (raw === 'bn' || raw === 'hi' || raw === 'en') return raw;
  return 'en';
}

function isLocalDevPreviewAllowed(env: AuthEnv, reqUrl: string): boolean {
  if (env.RESEND_API_KEY?.trim()) return false;
  if (env.ALLOW_DEV_OTP_PREVIEW !== 'true') return false;
  try {
    const hostname = new URL(reqUrl).hostname;
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function isMissingTableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /no such table/i.test(msg);
}

async function readJsonCapped(c: Context): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: 400 | 413; error: string; code: string }> {
  const len = Number(c.req.header('Content-Length') ?? '0');
  if (Number.isFinite(len) && len > 4096) {
    return { ok: false, status: 413, error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' };
  }
  try {
    const text = await c.req.text();
    if (new TextEncoder().encode(text).byteLength > 4096) {
      return { ok: false, status: 413, error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' };
    }
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Invalid request body.', code: 'INVALID_REQUEST' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: 'Invalid request format.', code: 'INVALID_REQUEST' };
  }
}

async function sendOtpEmail(
  env: AuthEnv,
  toEmail: string,
  code: string,
  purpose: 'verify_email' | 'reset_password',
  lang: AuthLang
): Promise<'sent' | 'not_configured' | 'failed'> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) return 'not_configured';

  const from = env.AUTH_EMAIL_FROM?.trim() || 'GitaClarity <noreply@gitaclarity.org>';
  const isReset = purpose === 'reset_password';

  const subject =
    lang === 'bn'
      ? isReset
        ? 'GitaClarity — পাসওয়ার্ড পরিবর্তনের যাচাই কোড'
        : 'GitaClarity — ইমেইল যাচাই কোড'
      : lang === 'hi'
        ? isReset
          ? 'GitaClarity — पासवर्ड रीसेट सत्यापन कोड'
          : 'GitaClarity — ईमेल सत्यापन कोड'
        : isReset
          ? 'GitaClarity — Password reset verification code'
          : 'GitaClarity — Email verification code';

  const heading =
    lang === 'bn'
      ? isReset
        ? 'পাসওয়ার্ড রিসেট কোড'
        : 'আপনার ইমেইল যাচাই করুন'
      : lang === 'hi'
        ? isReset
          ? 'पासवर्ड रीसेट कोड'
          : 'अपना ईमेल सत्यापित करें'
        : isReset
          ? 'Your password reset code'
          : 'Verify your email address';

  const note =
    lang === 'bn'
      ? 'এই ৬-অঙ্কের কোডটি আগামী ১০ মিনিট কার্যকর থাকবে। আপনি এটি অনুরোধ না করে থাকলে ইমেইলটি উপেক্ষা করুন।'
      : lang === 'hi'
        ? 'यह 6-अंकीय कोड अगले 10 मिनट तक मान्य है। यदि आपने यह अनुरोध नहीं किया है, तो इस संदेश को अनदेखा करें।'
        : 'This 6-digit code expires in 10 minutes. If you did not request this, you can safely ignore this message.';

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;background:#070B14;color:#F8FAFC;padding:28px;border-radius:12px;max-width:480px;margin:0 auto;border:1px solid rgba(200,155,60,0.35);">
      <h2 style="margin:0 0 12px;color:#E9C87A;font-size:20px;">GitaClarity AI</h2>
      <p style="margin:0 0 16px;font-size:15px;color:#E2E8F0;">${heading}</p>
      <div style="font-family:ui-monospace,monospace;font-size:32px;letter-spacing:10px;font-weight:700;color:#F7CE68;background:#0F173A;padding:16px 20px;border-radius:10px;text-align:center;border:1px solid rgba(245,199,94,0.4);">${code}</div>
      <p style="margin:18px 0 0;font-size:13px;line-height:1.5;color:#94A3B8;">${note}</p>
    </div>`;

  const text = `${heading}\n\n${code}\n\n${note}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject,
        html,
        text,
      }),
    });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

async function createOtpRecord(
  db: D1Database,
  email: string,
  purpose: 'verify_email' | 'reset_password',
  pepper: string
): Promise<{ ok: true; code: string; expiresAt: string } | { ok: false; retryAfterSeconds: number }> {
  const nowMs = Date.now();
  const latest = await db
    .prepare(
      `SELECT created_at FROM verification_codes
       WHERE email = ? AND purpose = ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .bind(email, purpose)
    .first<{ created_at: string }>();

  if (latest?.created_at) {
    const elapsedSec = Math.floor((nowMs - Date.parse(latest.created_at)) / 1000);
    if (Number.isFinite(elapsedSec) && elapsedSec >= 0 && elapsedSec < OTP_RESEND_COOLDOWN_SECONDS) {
      return { ok: false, retryAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS - elapsedSec };
    }
  }

  // Invalidate any previous unconsumed codes for same email + purpose
  const nowIso = new Date(nowMs).toISOString();
  await db
    .prepare(
      `UPDATE verification_codes
       SET consumed_at = ?
       WHERE email = ? AND purpose = ? AND consumed_at IS NULL`
    )
    .bind(nowIso, email, purpose)
    .run();

  const code = generateSixDigitCode();
  const codeHash = await hashVerificationCode(code, email, purpose, pepper);
  const expiresAt = new Date(nowMs + OTP_TTL_SECONDS * 1000).toISOString();
  const id = `vc-${crypto.randomUUID()}`;

  await db
    .prepare(
      `INSERT INTO verification_codes (id, email, purpose, code_hash, expires_at, attempts, consumed_at, created_at)
       VALUES (?, ?, ?, ?, ?, 0, NULL, ?)`
    )
    .bind(id, email, purpose, codeHash, expiresAt, nowIso)
    .run();

  return { ok: true, code, expiresAt };
}

async function verifyAndConsumeOtp(
  db: D1Database,
  email: string,
  purpose: 'verify_email' | 'reset_password',
  code: string,
  pepper: string
): Promise<{ ok: true } | { ok: false; status: 400 | 429; code: string; error: string }> {
  const row = await db
    .prepare(
      `SELECT id, email, purpose, code_hash, expires_at, attempts, consumed_at, created_at
       FROM verification_codes
       WHERE email = ? AND purpose = ? AND consumed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`
    )
    .bind(email, purpose)
    .first<VerificationCodeRow>();

  if (!row) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_OR_EXPIRED_CODE',
      error: 'Verification code is invalid or expired. Please request a new code.',
    };
  }

  if (row.attempts >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      status: 429,
      code: 'CODE_LOCKED',
      error: 'Too many incorrect attempts. Please request a new verification code.',
    };
  }

  const nowMs = Date.now();
  if (Date.parse(row.expires_at) <= nowMs) {
    await db
      .prepare('UPDATE verification_codes SET consumed_at = ? WHERE id = ?')
      .bind(new Date(nowMs).toISOString(), row.id)
      .run();
    return {
      ok: false,
      status: 400,
      code: 'CODE_EXPIRED',
      error: 'This verification code has expired. Please request a new code.',
    };
  }

  const candidateHash = await hashVerificationCode(code, email, purpose, pepper);
  const matches = timingSafeEqualHex(candidateHash, row.code_hash);
  if (!matches) {
    const nextAttempts = row.attempts + 1;
    await db
      .prepare('UPDATE verification_codes SET attempts = ? WHERE id = ?')
      .bind(nextAttempts, row.id)
      .run();
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      return {
        ok: false,
        status: 429,
        code: 'CODE_LOCKED',
        error: 'Too many incorrect attempts. Please request a new verification code.',
      };
    }
    return {
      ok: false,
      status: 400,
      code: 'INVALID_CODE',
      error: `Incorrect code. ${OTP_MAX_ATTEMPTS - nextAttempts} attempts remaining.`,
    };
  }

  // Atomic single-use consume
  const consumedIso = new Date(nowMs).toISOString();
  const res = await db
    .prepare(
      `UPDATE verification_codes
       SET consumed_at = ?
       WHERE id = ? AND consumed_at IS NULL`
    )
    .bind(consumedIso, row.id)
    .run();

  if ((res.meta?.changes ?? 0) === 0) {
    return {
      ok: false,
      status: 400,
      code: 'CODE_ALREADY_USED',
      error: 'This verification code has already been used.',
    };
  }

  return { ok: true };
}

async function createSession(
  db: D1Database,
  userId: string
): Promise<{ token: string; expiresAt: string }> {
  const token = generateSessionToken();
  const tokenHash = await hashSessionToken(token);
  const nowMs = Date.now();
  const createdAt = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + SESSION_TTL_SECONDS * 1000).toISOString();
  const id = `sess-${crypto.randomUUID()}`;

  await db
    .prepare(
      `INSERT INTO auth_sessions (id, user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(id, userId, tokenHash, expiresAt, createdAt)
    .run();

  // Opportunistic expired-session cleanup
  await db
    .prepare('DELETE FROM auth_sessions WHERE expires_at <= ?')
    .bind(createdAt)
    .run()
    .catch(() => {});

  return { token, expiresAt };
}

async function resolveAuthenticatedSession(
  db: D1Database,
  authHeader: string | undefined,
  cookieHeader: string | undefined
): Promise<{ sessionId: string; tokenHash: string; user: PublicUserProfile } | null> {
  const rawToken = extractSessionToken(authHeader, cookieHeader);
  if (!rawToken) return null;
  const tokenHash = await hashSessionToken(rawToken);
  const row = await db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, u.id AS user_id, u.email, u.display_name, u.is_verified, u.created_at
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .bind(tokenHash)
    .first<SessionUserRow>();

  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    await db.prepare('DELETE FROM auth_sessions WHERE id = ?').bind(row.session_id).run().catch(() => {});
    return null;
  }

  return {
    sessionId: row.session_id,
    tokenHash,
    user: toPublicUser({
      id: row.user_id,
      email: row.email,
      display_name: row.display_name,
      is_verified: row.is_verified,
      created_at: row.created_at,
    }),
  };
}

export function createAuthRouter<E extends { Bindings: AuthEnv }>(deps: {
  checkRateLimit: RateLimitFn;
  getClientIp: ClientIpFn;
}) {
  const auth = new Hono<E>();

  auth.onError((err, c) => {
    c.header('Cache-Control', 'no-store');
    if (isMissingTableError(err)) {
      return c.json(
        {
          error: 'Account service is being prepared. You can continue using all features without an account.',
          code: 'AUTH_SCHEMA_PENDING',
        },
        503
      );
    }
    throw err;
  });

  auth.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    try {
      await next();
      if (c.error && isMissingTableError(c.error)) {
        c.res = c.json(
          {
            error: 'Account service is being prepared. You can continue using all features without an account.',
            code: 'AUTH_SCHEMA_PENDING',
          },
          503
        );
        c.header('Cache-Control', 'no-store');
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        return c.json(
          {
            error: 'Account service is being prepared. You can continue using all features without an account.',
            code: 'AUTH_SCHEMA_PENDING',
          },
          503
        );
      }
      throw err;
    }
  });

  // 1. Register (creates unverified user + hashed 6-digit OTP)
  auth.post('/register', async (c) => {
    const ipHash = (await sha256Hex(`gc-auth-reg:${deps.getClientIp(c)}`)).slice(0, 24);
    const allowed = await deps.checkRateLimit(c.env.DB, ipHash, 10, 600, 'auth_reg');
    if (!allowed) {
      c.header('Retry-After', '600');
      return c.json({ error: 'Too many account attempts. Please wait a few minutes.', code: 'RATE_LIMITED' }, 429);
    }

    const parsed = await readJsonCapped(c);
    if (!parsed.ok) {
      return c.json({ error: parsed.error, code: parsed.code }, parsed.status);
    }

    const email = normalizeEmail(parsed.data.email);
    if (!email) {
      return c.json({ error: 'Please enter a valid email address.', code: 'INVALID_EMAIL' }, 400);
    }
    if (!isValidPasswordInput(parsed.data.password)) {
      return c.json({ error: 'Password must be between 8 and 128 characters.', code: 'WEAK_PASSWORD' }, 400);
    }
    const displayName = sanitizeDisplayName(parsed.data.displayName);
    const lang = parseLang(parsed.data.lang);

    const existing = await c.env.DB
      .prepare('SELECT id, is_verified FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: string; is_verified: number }>();

    if (existing) {
      if (Number(existing.is_verified) === 1) {
        return c.json(
          { error: 'An account with this email already exists. Please sign in.', code: 'EMAIL_EXISTS' },
          409
        );
      }
      // Refresh unverified account password only? No — safer not to overwrite existing pending password.
      // Simply allow OTP resend with cooldown so account takeover of pending registration isn't possible.
      const otp = await createOtpRecord(c.env.DB, email, 'verify_email', c.env.AUTH_OTP_PEPPER ?? '');
      if (!otp.ok) {
        c.header('Retry-After', String(otp.retryAfterSeconds));
        return c.json(
          { error: 'Please wait before requesting another verification code.', code: 'RESEND_COOLDOWN', retryAfterSeconds: otp.retryAfterSeconds },
          429
        );
      }
      const delivery = await sendOtpEmail(c.env, email, otp.code, 'verify_email', lang);
      const allowDevPreview = isLocalDevPreviewAllowed(c.env, c.req.url);
      return c.json(
        {
          ok: true,
          verificationRequired: true,
          email,
          emailDelivered: delivery === 'sent',
          deliveryStatus: delivery,
          expiresInSeconds: OTP_TTL_SECONDS,
          ...(allowDevPreview ? { devOtpPreview: otp.code } : {}),
        },
        200
      );
    }

    const { hash, salt } = await hashPassword(parsed.data.password);
    const userId = `usr-${crypto.randomUUID()}`;
    const nowIso = new Date().toISOString();

    await c.env.DB
      .prepare(
        `INSERT INTO users (id, email, display_name, password_hash, password_salt, is_verified, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 0, ?, ?)`
      )
      .bind(userId, email, displayName, hash, salt, nowIso, nowIso)
      .run();

    const otp = await createOtpRecord(c.env.DB, email, 'verify_email', c.env.AUTH_OTP_PEPPER ?? '');
    if (!otp.ok) {
      return c.json({ error: 'Unable to issue verification code.', code: 'OTP_ERROR' }, 500);
    }

    const delivery = await sendOtpEmail(c.env, email, otp.code, 'verify_email', lang);
    const allowDevPreview = isLocalDevPreviewAllowed(c.env, c.req.url);

    return c.json(
      {
        ok: true,
        verificationRequired: true,
        email,
        emailDelivered: delivery === 'sent',
        deliveryStatus: delivery,
        expiresInSeconds: OTP_TTL_SECONDS,
        ...(allowDevPreview ? { devOtpPreview: otp.code } : {}),
      },
      201
    );
  });

  // 2. Verify 6-digit email verification code -> mark verified & issue session
  auth.post('/verify-code', async (c) => {
    const ipHash = (await sha256Hex(`gc-auth-verify:${deps.getClientIp(c)}`)).slice(0, 24);
    const allowed = await deps.checkRateLimit(c.env.DB, ipHash, 15, 600, 'auth_otp');
    if (!allowed) {
      c.header('Retry-After', '600');
      return c.json({ error: 'Too many verification attempts. Please try again later.', code: 'RATE_LIMITED' }, 429);
    }

    const parsed = await readJsonCapped(c);
    if (!parsed.ok) {
      return c.json({ error: parsed.error, code: parsed.code }, parsed.status);
    }

    const email = normalizeEmail(parsed.data.email);
    const code = typeof parsed.data.code === 'string' ? parsed.data.code.trim() : '';
    if (!email || !isValidOtpCode(code)) {
      return c.json({ error: 'Please enter a valid email and 6-digit code.', code: 'INVALID_CODE_INPUT' }, 400);
    }

    const check = await verifyAndConsumeOtp(c.env.DB, email, 'verify_email', code, c.env.AUTH_OTP_PEPPER ?? '');
    if (!check.ok) {
      return c.json({ error: check.error, code: check.code }, check.status);
    }

    const nowIso = new Date().toISOString();
    await c.env.DB
      .prepare('UPDATE users SET is_verified = 1, updated_at = ? WHERE email = ?')
      .bind(nowIso, email)
      .run();

    const userRow = await c.env.DB
      .prepare('SELECT id, email, display_name, is_verified, created_at FROM users WHERE email = ?')
      .bind(email)
      .first<Omit<UserRow, 'password_hash' | 'password_salt' | 'updated_at'>>();

    if (!userRow) {
      return c.json({ error: 'Account not found.', code: 'USER_NOT_FOUND' }, 404);
    }

    const session = await createSession(c.env.DB, userRow.id);
    c.header('Set-Cookie', buildSessionCookie(session.token, SESSION_TTL_SECONDS));

    return c.json({
      ok: true,
      user: toPublicUser(userRow),
      sessionToken: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // 3. Resend custom 6-digit code (60s cooldown)
  auth.post('/resend-code', async (c) => {
    const ipHash = (await sha256Hex(`gc-auth-resend:${deps.getClientIp(c)}`)).slice(0, 24);
    const allowed = await deps.checkRateLimit(c.env.DB, ipHash, 8, 600, 'auth_resend');
    if (!allowed) {
      c.header('Retry-After', '600');
      return c.json({ error: 'Too many code requests. Please wait a few minutes.', code: 'RATE_LIMITED' }, 429);
    }

    const parsed = await readJsonCapped(c);
    if (!parsed.ok) {
      return c.json({ error: parsed.error, code: parsed.code }, parsed.status);
    }

    const email = normalizeEmail(parsed.data.email);
    const purpose = parsed.data.purpose === 'reset_password' ? 'reset_password' : 'verify_email';
    const lang = parseLang(parsed.data.lang);
    if (!email) {
      return c.json({ error: 'Please enter a valid email address.', code: 'INVALID_EMAIL' }, 400);
    }

    const userRow = await c.env.DB
      .prepare('SELECT id, is_verified FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: string; is_verified: number }>();

    // Non-enumerating generic response when missing or already verified for verify_email
    if (!userRow || (purpose === 'verify_email' && Number(userRow.is_verified) === 1)) {
      return c.json({
        ok: true,
        emailDelivered: false,
        deliveryStatus: 'processed',
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      });
    }

    const otp = await createOtpRecord(c.env.DB, email, purpose, c.env.AUTH_OTP_PEPPER ?? '');
    if (!otp.ok) {
      c.header('Retry-After', String(otp.retryAfterSeconds));
      return c.json(
        {
          error: 'Please wait before requesting another verification code.',
          code: 'RESEND_COOLDOWN',
          retryAfterSeconds: otp.retryAfterSeconds,
        },
        429
      );
    }

    const delivery = await sendOtpEmail(c.env, email, otp.code, purpose, lang);
    const allowDevPreview = isLocalDevPreviewAllowed(c.env, c.req.url);

    return c.json({
      ok: true,
      emailDelivered: delivery === 'sent',
      deliveryStatus: delivery,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      expiresInSeconds: OTP_TTL_SECONDS,
      ...(allowDevPreview ? { devOtpPreview: otp.code } : {}),
    });
  });

  // 4. Login (constant-time PBKDF2-SHA256 verification)
  auth.post('/login', async (c) => {
    const ipHash = (await sha256Hex(`gc-auth-login:${deps.getClientIp(c)}`)).slice(0, 24);
    const allowed = await deps.checkRateLimit(c.env.DB, ipHash, 12, 600, 'auth_login');
    if (!allowed) {
      c.header('Retry-After', '600');
      return c.json({ error: 'Too many sign-in attempts. Please wait a few minutes.', code: 'RATE_LIMITED' }, 429);
    }

    const parsed = await readJsonCapped(c);
    if (!parsed.ok) {
      return c.json({ error: parsed.error, code: parsed.code }, parsed.status);
    }

    const email = normalizeEmail(parsed.data.email);
    const password = typeof parsed.data.password === 'string' ? parsed.data.password : '';
    if (!email || !password || password.length > 128) {
      return c.json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' }, 401);
    }

    const userRow = await c.env.DB
      .prepare(
        `SELECT id, email, display_name, password_hash, password_salt, is_verified, created_at, updated_at
         FROM users WHERE email = ?`
      )
      .bind(email)
      .first<UserRow>();

    if (!userRow) {
      // Equalize work slightly on unknown email
      await hashPassword(password, '00000000000000000000000000000000');
      return c.json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' }, 401);
    }

    const valid = await verifyPassword(password, userRow.password_hash, userRow.password_salt);
    if (!valid) {
      return c.json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' }, 401);
    }

    if (Number(userRow.is_verified) !== 1) {
      return c.json(
        {
          error: 'Please verify your email with the 6-digit code before signing in.',
          code: 'EMAIL_NOT_VERIFIED',
          verificationRequired: true,
          email: userRow.email,
        },
        403
      );
    }

    const session = await createSession(c.env.DB, userRow.id);
    c.header('Set-Cookie', buildSessionCookie(session.token, SESSION_TTL_SECONDS));

    return c.json({
      ok: true,
      user: toPublicUser(userRow),
      sessionToken: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // 5. Forgot password (always generic non-enumerating success response)
  auth.post('/forgot-password', async (c) => {
    const ipHash = (await sha256Hex(`gc-auth-forgot:${deps.getClientIp(c)}`)).slice(0, 24);
    const allowed = await deps.checkRateLimit(c.env.DB, ipHash, 8, 600, 'auth_forgot');
    if (!allowed) {
      c.header('Retry-After', '600');
      return c.json({ error: 'Too many reset requests. Please wait a few minutes.', code: 'RATE_LIMITED' }, 429);
    }

    const parsed = await readJsonCapped(c);
    if (!parsed.ok) {
      return c.json({ error: parsed.error, code: parsed.code }, parsed.status);
    }

    const email = normalizeEmail(parsed.data.email);
    const lang = parseLang(parsed.data.lang);
    if (!email) {
      return c.json({ error: 'Please enter a valid email address.', code: 'INVALID_EMAIL' }, 400);
    }

    const genericMsg = 'If an account matches that email, a 6-digit reset code has been prepared.';
    const userRow = await c.env.DB
      .prepare('SELECT id FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: string }>();

    if (!userRow) {
      return c.json({
        ok: true,
        message: genericMsg,
        expiresInSeconds: OTP_TTL_SECONDS,
      });
    }

    const otp = await createOtpRecord(c.env.DB, email, 'reset_password', c.env.AUTH_OTP_PEPPER ?? '');
    if (!otp.ok) {
      // Still non-enumerating 200 without revealing account existence
      return c.json({
        ok: true,
        message: genericMsg,
        expiresInSeconds: OTP_TTL_SECONDS,
      });
    }

    const delivery = await sendOtpEmail(c.env, email, otp.code, 'reset_password', lang);
    const allowDevPreview = isLocalDevPreviewAllowed(c.env, c.req.url);

    return c.json({
      ok: true,
      message: genericMsg,
      deliveryStatus: delivery,
      expiresInSeconds: OTP_TTL_SECONDS,
      ...(allowDevPreview ? { devOtpPreview: otp.code } : {}),
    });
  });

  // 6. Reset password (verifies OTP, updates PBKDF2 hash, revokes ALL prior sessions)
  auth.post('/reset-password', async (c) => {
    const ipHash = (await sha256Hex(`gc-auth-reset:${deps.getClientIp(c)}`)).slice(0, 24);
    const allowed = await deps.checkRateLimit(c.env.DB, ipHash, 10, 600, 'auth_reset');
    if (!allowed) {
      c.header('Retry-After', '600');
      return c.json({ error: 'Too many reset attempts. Please try again later.', code: 'RATE_LIMITED' }, 429);
    }

    const parsed = await readJsonCapped(c);
    if (!parsed.ok) {
      return c.json({ error: parsed.error, code: parsed.code }, parsed.status);
    }

    const email = normalizeEmail(parsed.data.email);
    const code = typeof parsed.data.code === 'string' ? parsed.data.code.trim() : '';
    const newPassword = parsed.data.newPassword;
    if (!email || !isValidOtpCode(code)) {
      return c.json({ error: 'Please enter a valid email and 6-digit code.', code: 'INVALID_CODE_INPUT' }, 400);
    }
    if (!isValidPasswordInput(newPassword)) {
      return c.json({ error: 'New password must be between 8 and 128 characters.', code: 'WEAK_PASSWORD' }, 400);
    }

    const check = await verifyAndConsumeOtp(c.env.DB, email, 'reset_password', code, c.env.AUTH_OTP_PEPPER ?? '');
    if (!check.ok) {
      return c.json({ error: check.error, code: check.code }, check.status);
    }

    const userRow = await c.env.DB
      .prepare('SELECT id FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: string }>();

    if (!userRow) {
      return c.json({ error: 'Unable to reset password for this code.', code: 'INVALID_OR_EXPIRED_CODE' }, 400);
    }

    const { hash, salt } = await hashPassword(newPassword);
    const nowIso = new Date().toISOString();

    await c.env.DB
      .prepare(
        `UPDATE users
         SET password_hash = ?, password_salt = ?, is_verified = 1, updated_at = ?
         WHERE id = ?`
      )
      .bind(hash, salt, nowIso, userRow.id)
      .run();

    // Revoke ALL prior sessions for this user
    await c.env.DB
      .prepare('DELETE FROM auth_sessions WHERE user_id = ?')
      .bind(userRow.id)
      .run();

    c.header('Set-Cookie', buildClearSessionCookie());
    return c.json({ ok: true, message: 'Password updated. Please sign in with your new password.' });
  });

  // 7. Logout (revokes current session)
  auth.post('/logout', async (c) => {
    const rawToken = extractSessionToken(c.req.header('Authorization'), c.req.header('Cookie'));
    if (rawToken) {
      const tokenHash = await hashSessionToken(rawToken);
      await c.env.DB
        .prepare('DELETE FROM auth_sessions WHERE token_hash = ?')
        .bind(tokenHash)
        .run()
        .catch(() => {});
    }
    c.header('Set-Cookie', buildClearSessionCookie());
    return c.json({ ok: true });
  });

  // 8. Active user session (401 when guest — never breaks guest mode)
  auth.get('/me', async (c) => {
    const session = await resolveAuthenticatedSession(
      c.env.DB,
      c.req.header('Authorization'),
      c.req.header('Cookie')
    );
    if (!session) {
      return c.json({ error: 'Not signed in.', code: 'UNAUTHORIZED' }, 401);
    }
    return c.json({ ok: true, user: session.user });
  });

  // 9. Self-service account deletion (cascades sessions & verification codes)
  auth.delete('/account', async (c) => {
    const session = await resolveAuthenticatedSession(
      c.env.DB,
      c.req.header('Authorization'),
      c.req.header('Cookie')
    );
    if (!session) {
      return c.json({ error: 'Authentication required to delete an account.', code: 'UNAUTHORIZED' }, 401);
    }

    await c.env.DB
      .prepare('DELETE FROM verification_codes WHERE email = ?')
      .bind(session.user.email)
      .run();
    await c.env.DB
      .prepare('DELETE FROM auth_sessions WHERE user_id = ?')
      .bind(session.user.id)
      .run();
    await c.env.DB
      .prepare('DELETE FROM users WHERE id = ?')
      .bind(session.user.id)
      .run();

    c.header('Set-Cookie', buildClearSessionCookie());
    return c.json({ ok: true, deleted: true });
  });

  return auth;
}
