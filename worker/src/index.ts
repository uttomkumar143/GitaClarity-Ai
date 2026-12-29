import { Hono } from 'hono';
import {
  normalizeCanonicalVerseId,
  parseAllowedOrigins,
  parseAskFeedbackBody,
  parseAskRequestBody,
  parseAudioObjectParams,
  parseChapterQuery,
  parseLanguageQuery,
  parseSinceCursor,
  parseTopicQuery,
  safeJsonParseStringArray,
  sanitizeReportReason,
  sha256Hex,
  type InterpretationLens,
  type SupportedLanguage,
} from './validation';
import { runAskKrishnaEngine, type AuthoritativeVerse } from '../../src/core/gitaIntelligence';
import { containsAnyCrisisSignal } from '../../src/core/safetyShield';
import { tokenize } from '../../src/core/textNormalize';
import { SEMANTIC_INDEX } from '../../src/data/semanticIndex';
import { computeVerseIntegrityV2, type CanonicalizableVerse } from '../../src/utils/checksum';
import { isValidCorpusVersion } from '../../src/utils/ed25519Signing';
import { chunkSqlInParams, DEFAULT_D1_PARAM_BUDGET, parsePaginationQuery } from './dbChunking';
import { createAuthRouter } from './routes/auth';
import { signSyncEnvelope } from './syncSigning';

export interface Env {
  DB: D1Database;
  AUDIO_BUCKET?: R2Bucket;
  ALLOWED_ORIGINS?: string;
  RATE_LIMIT_MAX_REPORTS?: string;
  RATE_LIMIT_MAX_ASK?: string;
  RATE_LIMIT_WINDOW_SECONDS?: string;
  /** Secret-only PKCS#8 base64 Ed25519 private key (set via wrangler secret put, NEVER in wrangler.toml). */
  SYNC_SIGNING_PRIVATE_KEY_PKCS8?: string;
  /** Active Ed25519 key identifier matching client pinset (set via wrangler secret put). */
  SYNC_SIGNING_KEY_ID?: string;
  /** Optional envelope TTL in seconds (bounded 60..86400, default 900). */
  SYNC_SIGNATURE_TTL_SECONDS?: string;
  /** Optional transactional email provider secret for 6-digit account verification codes. */
  RESEND_API_KEY?: string;
  /** Optional verified sender address for account verification emails. */
  AUTH_EMAIL_FROM?: string;
  /** Optional server-side pepper mixed into SHA-256 verification code hashes. */
  AUTH_OTP_PEPPER?: string;
  /** Strictly local-dev opt-in to preview OTP codes on localhost/127.0.0.1 when RESEND_API_KEY is absent. */
  ALLOW_DEV_OTP_PREVIEW?: string;
}

interface VerseRow {
  id: string;
  edition_id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  context_bn: string;
  context_en: string;
  context_hi: string;
  why_bn: string;
  why_en: string;
  why_hi: string;
  not_mean_bn: string;
  not_mean_en: string;
  not_mean_hi: string;
  keywords_json: string;
  source_attribution: string;
  status: 'PUBLISHED' | 'WITHDRAWN';
  version: number;
  checksum: string;
  updated_at: string;
  withdrawn_at: string | null;
}

interface TranslationRow {
  verse_id: string;
  language: SupportedLanguage;
  text: string;
  translator: string;
  license: string;
}

interface InterpretationRow {
  verse_id: string;
  lens: InterpretationLens;
  language: SupportedLanguage;
  content: string;
}

interface TagRow {
  verse_id: string;
  topic_id: string;
}

interface CorpusVersionRow {
  version: string;
  edition_id: string;
  published_count: number;
  corpus_checksum: string;
  release_notes: string;
  published_at: string;
}

interface SyncEventRow {
  seq: number;
  event_type: 'INSERT' | 'UPDATE' | 'WITHDRAW';
  verse_id: string;
  version: number;
  checksum: string;
  created_at: string;
}

const app = new Hono<{ Bindings: Env }>();

// Security headers, request correlation & strict origin-allowlist CORS middleware (no wildcard '*')
app.use('*', async (c, next) => {
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();
  const allowedOrigins = parseAllowedOrigins(c.env.ALLOWED_ORIGINS);
  const rawOrigin = c.req.header('Origin');
  const origin = rawOrigin?.replace(/\/+$/, '');
  const isAllowed = Boolean(origin && allowedOrigins.has(origin));

  if (c.req.method === 'OPTIONS') {
    if (isAllowed && origin) {
      c.header('Access-Control-Allow-Origin', origin);
      c.header('Access-Control-Allow-Credentials', 'true');
    }
    if (rawOrigin) {
      c.header('Vary', 'Origin');
    }
    c.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    c.header('Access-Control-Allow-Headers', 'Content-Type, Range, Authorization');
    c.header('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range, ETag, X-Request-Id');
    c.header('Access-Control-Max-Age', '600');
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Request-Id', requestId);
    return c.body(null, 204);
  }

  c.header('X-Request-Id', requestId);
  await next();

  if (isAllowed && origin) {
    c.header('Access-Control-Allow-Origin', origin);
    c.header('Access-Control-Allow-Credentials', 'true');
  }
  if (rawOrigin) {
    c.header('Vary', 'Origin');
  }
  c.header('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range, ETag, X-Request-Id');
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'no-referrer');
  c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  c.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  // Never allow caching of error responses (4xx/5xx)
  if (c.res.status >= 400) {
    c.header('Cache-Control', 'no-store');
    console.warn(
      JSON.stringify({
        level: 'warn',
        requestId,
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        durationMs: Date.now() - startedAt,
      })
    );
  } else if (!c.res.headers.has('Cache-Control')) {
    c.header('Cache-Control', c.req.method === 'GET' ? 'public, max-age=60' : 'no-store');
  }
});

app.onError((err, c) => {
  const requestId = c.res.headers.get('X-Request-Id') ?? crypto.randomUUID();
  console.error(
    JSON.stringify({
      level: 'error',
      requestId,
      method: c.req.method,
      path: c.req.path,
      code: 'INTERNAL_ERROR',
      error: err instanceof Error ? err.name : 'UnknownError',
    })
  );
  c.header('Cache-Control', 'no-store');
  c.header('X-Request-Id', requestId);
  return c.json({ error: 'Service temporarily unavailable.', code: 'INTERNAL_ERROR', requestId }, 500);
});

app.notFound((c) => {
  c.header('Cache-Control', 'no-store');
  return c.json({ error: 'Resource not found.', code: 'NOT_FOUND' }, 404);
});

function getClientIp(c: { req: { header: (name: string) => string | undefined } }): string {
  // Trust only Cloudflare's edge-populated CF-Connecting-IP (never spoofable X-Forwarded-For).
  const cfIp = c.req.header('CF-Connecting-IP')?.trim();
  return cfIp || 'local';
}

async function hydrateVerses(
  db: D1Database,
  rows: VerseRow[],
  langFilter: SupportedLanguage | null
) {
  if (rows.length === 0) return [];
  const idChunks = chunkSqlInParams(
    rows.map((r) => r.id),
    { maxParams: DEFAULT_D1_PARAM_BUDGET, reservedParams: 0, dedupe: true }
  );

  const trRows: TranslationRow[] = [];
  const intRows: InterpretationRow[] = [];
  const tagRows: TagRow[] = [];

  for (const chunk of idChunks) {
    const placeholders = chunk.map(() => '?').join(',');
    const [trRes, intRes, tagRes] = await Promise.all([
      db
        .prepare(
          `SELECT verse_id, language, text, translator, license
           FROM translations
           WHERE review_status = 'PUBLISHED' AND verse_id IN (${placeholders})`
        )
        .bind(...chunk)
        .all<TranslationRow>(),
      db
        .prepare(
          `SELECT verse_id, lens, language, content
           FROM interpretations
           WHERE review_status = 'PUBLISHED' AND verse_id IN (${placeholders})`
        )
        .bind(...chunk)
        .all<InterpretationRow>(),
      db
        .prepare(
          `SELECT verse_id, topic_id
           FROM verse_tags
           WHERE verse_id IN (${placeholders})`
        )
        .bind(...chunk)
        .all<TagRow>(),
    ]);
    trRows.push(...(trRes.results ?? []));
    intRows.push(...(intRes.results ?? []));
    tagRows.push(...(tagRes.results ?? []));
  }

  const trRes = { results: trRows };
  const intRes = { results: intRows };
  const tagRes = { results: tagRows };

  const trMap = new Map<string, { bn: string; en: string; hi: string }>();
  const provAcc = new Map<string, { translators: Set<string>; licenses: Set<string> }>();
  for (const t of trRes.results ?? []) {
    const entry = trMap.get(t.verse_id) ?? { bn: '', en: '', hi: '' };
    entry[t.language] = t.text;
    trMap.set(t.verse_id, entry);
    const tr = typeof t.translator === 'string' ? t.translator.trim() : '';
    const lic = typeof t.license === 'string' ? t.license.trim() : '';
    if (tr || lic) {
      const acc = provAcc.get(t.verse_id) ?? { translators: new Set<string>(), licenses: new Set<string>() };
      if (tr) acc.translators.add(tr);
      if (lic) acc.licenses.add(lic);
      provAcc.set(t.verse_id, acc);
    }
  }

  const intMap = new Map<
    string,
    {
      modern: { bn: string; en: string; hi: string };
      advaita: { bn: string; en: string; hi: string };
      bhakti: { bn: string; en: string; hi: string };
    }
  >();
  for (const item of intRes.results ?? []) {
    const entry = intMap.get(item.verse_id) ?? {
      modern: { bn: '', en: '', hi: '' },
      advaita: { bn: '', en: '', hi: '' },
      bhakti: { bn: '', en: '', hi: '' },
    };
    entry[item.lens][item.language] = item.content;
    intMap.set(item.verse_id, entry);
  }

  const tagMap = new Map<string, string[]>();
  for (const tag of tagRes.results ?? []) {
    const list = tagMap.get(tag.verse_id) ?? [];
    list.push(tag.topic_id);
    tagMap.set(tag.verse_id, list);
  }

  return rows.map((row) => {
    const translation = trMap.get(row.id) ?? { bn: '', en: '', hi: '' };
    const interpretations = intMap.get(row.id) ?? {
      modern: { bn: '', en: '', hi: '' },
      advaita: { bn: '', en: '', hi: '' },
      bhakti: { bn: '', en: '', hi: '' },
    };
    const pAcc = provAcc.get(row.id);
    const provenance = pAcc
      ? {
          translator: Array.from(pAcc.translators).sort().join(' | '),
          license: Array.from(pAcc.licenses).sort().join(' | '),
          reviewStatus: 'PUBLISHED',
        }
      : undefined;

    const base = {
      id: row.id,
      chapter: row.chapter,
      verse: row.verse,
      editionId: row.edition_id,
      status: 'PUBLISHED' as const,
      version: row.version,
      sanskrit: row.sanskrit,
      transliteration: row.transliteration,
      translation,
      context: { bn: row.context_bn, en: row.context_en, hi: row.context_hi },
      whyThisVerse: { bn: row.why_bn, en: row.why_en, hi: row.why_hi },
      whatItDoesNotMean: { bn: row.not_mean_bn, en: row.not_mean_en, hi: row.not_mean_hi },
      interpretations,
      topics: tagMap.get(row.id) ?? [],
      keywords: safeJsonParseStringArray(row.keywords_json),
      sourceAttribution: row.source_attribution,
      checksum: row.checksum,
      ...(provenance ? { provenance } : {}),
      updatedAt: row.updated_at,
    };

    if (!langFilter) return base;
    return {
      ...base,
      activeLanguage: langFilter,
      activeTranslation: translation[langFilter],
      activeContext: base.context[langFilter],
      activeWhyThisVerse: base.whyThisVerse[langFilter],
      activeWhatItDoesNotMean: base.whatItDoesNotMean[langFilter],
      activeInterpretations: {
        modern: interpretations.modern[langFilter],
        advaita: interpretations.advaita[langFilter],
        bhakti: interpretations.bhakti[langFilter],
      },
    };
  });
}

async function checkAndIncrementRateLimit(
  db: D1Database,
  clientHash: string,
  maxRequests: number,
  windowSeconds: number,
  namespace = 'reports'
): Promise<boolean> {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowSec / windowSeconds) * windowSeconds;
  const bucketKey = `${namespace}:${clientHash}:${windowStart}`;

  const row = await db
    .prepare(
      `INSERT INTO rate_limits (bucket_key, window_start, request_count)
       VALUES (?, ?, 1)
       ON CONFLICT(bucket_key) DO UPDATE SET request_count = request_count + 1
       RETURNING request_count`
    )
    .bind(bucketKey, windowStart)
    .first<{ request_count: number }>();

  const count = row?.request_count ?? 1;

  // Opportunistic cleanup of expired buckets (> 2 windows old)
  if (count === 1 || count % 10 === 0) {
    const expiryCutoff = windowStart - windowSeconds * 2;
    await db
      .prepare('DELETE FROM rate_limits WHERE window_start < ?')
      .bind(expiryCutoff)
      .run();
  }

  return count <= maxRequests;
}

// 0. Root API Summary
app.get('/', async (c) => {
  const [countRow, versionRow] = await Promise.all([
    c.env.DB.prepare(
      "SELECT COUNT(*) AS published_count FROM verses WHERE status = 'PUBLISHED' AND withdrawn_at IS NULL"
    ).first<{ published_count: number }>(),
    c.env.DB.prepare(
      'SELECT version FROM corpus_versions ORDER BY published_at DESC LIMIT 1'
    ).first<{ version: string }>(),
  ]);

  return c.json({
    status: 'ok',
    service: 'gitaclarity-api',
    version: versionRow?.version ?? '2026.12.v9',
    publishedVerses: countRow?.published_count ?? 0,
    endpoints: [
      '/api/v1/health',
      '/api/v1/corpus/version',
      '/api/v1/verses?chapter=2&lang=bn',
      '/api/v1/verses/BG-2.47?lang=bn',
      '/api/v1/ask',
      '/api/v1/ask/feedback',
      '/api/v1/audio/bn/2-47.mp3',
      '/api/v1/sync?since=0',
    ],
  });
});

// 1. Health Check
app.get('/api/v1/health', async (c) => {
  const row = await c.env.DB.prepare(
    "SELECT COUNT(*) AS published_count FROM verses WHERE status = 'PUBLISHED' AND withdrawn_at IS NULL"
  ).first<{ published_count: number }>();

  const publishedCount = row?.published_count ?? 0;

  return c.json({
    ok: true,
    status: 'ok',
    service: 'gitaclarity-api',
    publishedVerses: publishedCount,
    publishedCount,
    timestamp: new Date().toISOString(),
  });
});

// 2. Corpus Version & Integrity Metadata
app.get('/api/v1/corpus/version', async (c) => {
  const versionRow = await c.env.DB.prepare(
    `SELECT version, edition_id, published_count, corpus_checksum, release_notes, published_at
     FROM corpus_versions
     ORDER BY published_at DESC
     LIMIT 1`
  ).first<CorpusVersionRow>();

  if (!versionRow) {
    return c.json({ error: 'Corpus metadata unavailable.' }, 404);
  }

  const latestSeq = await c.env.DB.prepare(
    'SELECT COALESCE(MAX(seq), 0) AS cursor FROM sync_events'
  ).first<{ cursor: number }>();

  return c.json({
    version: versionRow.version,
    editionId: versionRow.edition_id,
    publishedCount: versionRow.published_count,
    corpusChecksum: versionRow.corpus_checksum,
    releaseNotes: versionRow.release_notes,
    publishedAt: versionRow.published_at,
    cursor: latestSeq?.cursor ?? 0,
  });
});

// 3. Verified Verses Query (?chapter=&topic=&lang=&limit=&offset=)
app.get('/api/v1/verses', async (c) => {
  const chapter = parseChapterQuery(c.req.query('chapter'));
  if (chapter === -1) {
    return c.json({ error: 'Invalid chapter number. Expected 1 through 18.', code: 'INVALID_CHAPTER' }, 400);
  }

  const rawLang = c.req.query('lang');
  const lang = parseLanguageQuery(rawLang);
  if (rawLang && !lang) {
    return c.json({ error: 'Unsupported language code. Expected bn, en, or hi.', code: 'INVALID_LANGUAGE' }, 400);
  }

  const topic = parseTopicQuery(c.req.query('topic'));
  if (topic === '__INVALID__') {
    return c.json({ error: 'Unknown topic identifier.', code: 'INVALID_TOPIC' }, 400);
  }

  const pagination = parsePaginationQuery(c.req.query('limit'), c.req.query('offset'));
  if (!pagination) {
    return c.json({ error: 'Invalid pagination parameters. Expected limit 1-700 and offset 0-700.', code: 'INVALID_PAGINATION' }, 400);
  }

  const whereParts: string[] = ["v.status = 'PUBLISHED'", 'v.withdrawn_at IS NULL'];
  const params: Array<string | number> = [];

  if (chapter !== null) {
    whereParts.push('v.chapter = ?');
    params.push(chapter);
  }

  let joinClause = '';
  if (topic !== null) {
    joinClause = 'INNER JOIN verse_tags vt ON vt.verse_id = v.id';
    whereParts.push('vt.topic_id = ?');
    params.push(topic);
  }

  const baseFromWhere = `
    FROM verses v
    ${joinClause}
    WHERE ${whereParts.join(' AND ')}
  `;

  let total = 0;
  let result;
  if (pagination.limit !== null) {
    const [countRow, pageRes] = await Promise.all([
      c.env.DB.prepare(`SELECT COUNT(*) AS total ${baseFromWhere}`)
        .bind(...params)
        .first<{ total: number }>(),
      c.env.DB.prepare(
        `SELECT v.* ${baseFromWhere} ORDER BY v.chapter ASC, v.verse ASC LIMIT ? OFFSET ?`
      )
        .bind(...params, pagination.limit, pagination.offset)
        .all<VerseRow>(),
    ]);
    total = Number(countRow?.total ?? 0);
    result = pageRes;
  } else {
    result = await c.env.DB.prepare(
      `SELECT v.* ${baseFromWhere} ORDER BY v.chapter ASC, v.verse ASC`
    )
      .bind(...params)
      .all<VerseRow>();
    total = result.results?.length ?? 0;
  }

  const verses = await hydrateVerses(c.env.DB, result.results ?? [], lang);

  return c.json({
    count: verses.length,
    total,
    ...(pagination.limit !== null ? { limit: pagination.limit, offset: pagination.offset } : {}),
    verses,
  });
});

// 4. Single Verified Verse Lookup (Strict Canonical Allowlist Validation)
app.get('/api/v1/verses/:id', async (c) => {
  const canonicalId = normalizeCanonicalVerseId(c.req.param('id'));
  if (!canonicalId) {
    return c.json({ error: 'Invalid Bhagavad Gita verse reference.', code: 'INVALID_VERSE_REF' }, 400);
  }

  const rawLang = c.req.query('lang');
  const lang = parseLanguageQuery(rawLang);
  if (rawLang && !lang) {
    return c.json({ error: 'Unsupported language code. Expected bn, en, or hi.', code: 'INVALID_LANGUAGE' }, 400);
  }

  const row = await c.env.DB.prepare(
    `SELECT * FROM verses
     WHERE id = ? AND status = 'PUBLISHED' AND withdrawn_at IS NULL
     LIMIT 1`
  )
    .bind(canonicalId)
    .first<VerseRow>();

  if (!row) {
    return c.json({ error: 'Verified verse not yet published for this reference.', code: 'VERSE_NOT_FOUND' }, 404);
  }

  const [verse] = await hydrateVerses(c.env.DB, [row], lang);
  return c.json({ verse });
});

// 5. Delta Sync Endpoint (INSERT / UPDATE / WITHDRAW) — strictly fail-closed & no-store
app.get('/api/v1/sync', async (c) => {
  c.header('Cache-Control', 'no-store');

  const since = parseSinceCursor(c.req.query('since'));
  if (!since) {
    return c.json({ error: 'Invalid sync cursor or timestamp.', code: 'INVALID_CURSOR' }, 400);
  }

  const privKey = c.env.SYNC_SIGNING_PRIVATE_KEY_PKCS8?.trim();
  const kid = c.env.SYNC_SIGNING_KEY_ID?.trim();
  if (!privKey && !kid) {
    return c.json(
      {
        error: 'Synchronization signing is not configured.',
        code: 'SYNC_SIGNING_NOT_CONFIGURED',
        signatureStatus: 'unsigned_key_not_configured',
        signatureEnvelope: null,
        events: [],
      },
      503
    );
  }
  if (!privKey || !kid) {
    console.error(
      JSON.stringify({
        level: 'error',
        method: c.req.method,
        path: c.req.path,
        error: 'SyncSigningIncompleteConfig',
      })
    );
    return c.json(
      { error: 'Synchronization signing configuration is incomplete.', code: 'SYNC_SIGNING_CONFIG_INVALID' },
      503
    );
  }

  const versionRow = await c.env.DB.prepare(
    `SELECT version, corpus_checksum FROM corpus_versions ORDER BY published_at DESC LIMIT 1`
  ).first<{ version: string; corpus_checksum: string }>();

  const corpusVersion = versionRow?.version ?? '';
  const corpusChecksum = versionRow?.corpus_checksum ?? '';
  if (!corpusVersion || !isValidCorpusVersion(corpusVersion)) {
    return c.json(
      { error: 'Corpus metadata unavailable or invalid.', code: 'CORPUS_VERSION_INVALID' },
      503
    );
  }

  let eventsRes;
  let previousCursor = since.seq;
  if (since.iso) {
    const [prevRow, evRes] = await Promise.all([
      c.env.DB.prepare(
        `SELECT COALESCE(MAX(seq), 0) AS prev_seq
         FROM sync_events
         WHERE created_at <= ?`
      )
        .bind(since.iso)
        .first<{ prev_seq: number | null }>(),
      c.env.DB.prepare(
        `SELECT seq, event_type, verse_id, version, checksum, created_at
         FROM sync_events
         WHERE created_at > ?
         ORDER BY seq ASC
         LIMIT 200`
      )
        .bind(since.iso)
        .all<SyncEventRow>(),
    ]);
    previousCursor = Number(prevRow?.prev_seq ?? 0) || 0;
    eventsRes = evRes;
  } else {
    eventsRes = await c.env.DB.prepare(
      `SELECT seq, event_type, verse_id, version, checksum, created_at
       FROM sync_events
       WHERE seq > ?
       ORDER BY seq ASC
       LIMIT 200`
    )
      .bind(since.seq)
      .all<SyncEventRow>();
  }

  const events = eventsRes.results ?? [];
  const activeIds = events
    .filter((e) => e.event_type === 'INSERT' || e.event_type === 'UPDATE')
    .map((e) => e.verse_id);

  const hydratedMap = new Map<string, ReturnType<typeof hydrateVerses> extends Promise<Array<infer U>> ? U : never>();
  if (activeIds.length > 0) {
    const verseRowsAll: VerseRow[] = [];
    for (const chunk of chunkSqlInParams(activeIds, { maxParams: DEFAULT_D1_PARAM_BUDGET, reservedParams: 0, dedupe: true })) {
      const placeholders = chunk.map(() => '?').join(',');
      const verseRows = await c.env.DB.prepare(
        `SELECT * FROM verses
         WHERE id IN (${placeholders}) AND status = 'PUBLISHED' AND withdrawn_at IS NULL`
      )
        .bind(...chunk)
        .all<VerseRow>();
      verseRowsAll.push(...(verseRows.results ?? []));
    }
    const hydrated = await hydrateVerses(c.env.DB, verseRowsAll, null);
    for (const v of hydrated) {
      hydratedMap.set(v.id, v);
    }
  }

  const nextCursor = events.length > 0 ? events[events.length - 1].seq : previousCursor;

  const formattedEvents = events.map((e) => {
    if (e.event_type === 'WITHDRAW') {
      return {
        seq: e.seq,
        type: e.event_type,
        verseId: e.verse_id,
        version: e.version,
        checksum: e.checksum,
        createdAt: e.created_at,
      };
    }
    const hydratedVerse = hydratedMap.get(e.verse_id) ?? null;
    const integrityV2 = hydratedVerse
      ? computeVerseIntegrityV2(hydratedVerse as unknown as CanonicalizableVerse)
      : undefined;
    return {
      seq: e.seq,
      type: e.event_type,
      verseId: e.verse_id,
      version: e.version,
      checksum: e.checksum,
      ...(integrityV2 ? { integrityV2 } : {}),
      createdAt: e.created_at,
      verse: hydratedVerse,
    };
  });

  const rawTtl = Number(c.env.SYNC_SIGNATURE_TTL_SECONDS ?? '900');
  const ttlSeconds = Number.isFinite(rawTtl) && rawTtl >= 60 ? Math.min(rawTtl, 86400) : 900;
  let signatureEnvelope;
  try {
    signatureEnvelope = await signSyncEnvelope({
      privateKeyPkcs8Base64: privKey,
      kid,
      corpusVersion,
      corpusChecksum,
      previousCursor,
      cursor: nextCursor,
      events: formattedEvents,
      ttlSeconds,
    });
  } catch {
    console.error(
      JSON.stringify({
        level: 'error',
        method: c.req.method,
        path: c.req.path,
        error: 'SyncSigningError',
      })
    );
    return c.json(
      { error: 'Synchronization signing failed.', code: 'SYNC_SIGNING_FAILED' },
      503
    );
  }

  return c.json({
    corpusVersion,
    corpusChecksum,
    cursor: nextCursor,
    signatureStatus: 'signed' as const,
    signatureEnvelope,
    events: formattedEvents,
  });
});

// 6. Anonymous Content Report Submission (strictly NO user journals or personal situations)
app.post('/api/v1/reports', async (c) => {
  c.header('Cache-Control', 'no-store');
  const contentLen = Number(c.req.header('Content-Length') ?? '0');
  if (Number.isFinite(contentLen) && contentLen > 4096) {
    return c.json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
  }

  const rawMax = Number(c.env.RATE_LIMIT_MAX_REPORTS ?? '10');
  const rawWindow = Number(c.env.RATE_LIMIT_WINDOW_SECONDS ?? '600');
  const maxReports = Number.isFinite(rawMax) && rawMax > 0 ? Math.min(rawMax, 100) : 10;
  const windowSeconds = Number.isFinite(rawWindow) && rawWindow >= 60 ? rawWindow : 600;

  const clientHash = (await sha256Hex(`gitaclarity-report:${getClientIp(c)}`)).slice(0, 24);

  const allowed = await checkAndIncrementRateLimit(c.env.DB, clientHash, maxReports, windowSeconds);
  if (!allowed) {
    c.header('Retry-After', String(windowSeconds));
    return c.json({ error: 'Too many submissions. Please try again later.', code: 'RATE_LIMITED' }, 429);
  }

  let body: Record<string, unknown>;
  try {
    const text = await c.req.text();
    if (new TextEncoder().encode(text).byteLength > 4096) {
      return c.json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
    }
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return c.json({ error: 'Invalid request format.', code: 'INVALID_REQUEST' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return c.json({ error: 'Invalid request format.', code: 'INVALID_REQUEST' }, 400);
  }

  // Strictly allowlist fields — never store private situations or journal content
  const canonicalId = normalizeCanonicalVerseId(String(body.verseId ?? ''));
  if (!canonicalId) {
    return c.json({ error: 'Invalid Bhagavad Gita verse reference.', code: 'INVALID_VERSE_REF' }, 400);
  }

  const rawReason = sanitizeReportReason(body.reason, 400);
  if (rawReason.length < 5) {
    return c.json({ error: 'Please share a brief note (at least 5 characters).', code: 'INVALID_REASON' }, 400);
  }

  // Zero crisis persistence: never write self-harm/abuse/emergency text into D1 content_reports
  if (containsAnyCrisisSignal(rawReason)) {
    return c.json(
      {
        ok: true,
        redacted: true,
        verseId: canonicalId,
      },
      200
    );
  }

  const reason = rawReason;
  const language = parseLanguageQuery(typeof body.language === 'string' ? body.language : 'en') ?? 'en';
  const reportId = `rep-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO content_reports (id, verse_id, reason, language, client_hash, status, created_at)
     VALUES (?, ?, ?, ?, ?, 'OPEN', ?)`
  )
    .bind(reportId, canonicalId, reason, language, clientHash, createdAt)
    .run();

  return c.json(
    {
      ok: true,
      id: reportId,
      verseId: canonicalId,
      createdAt,
    },
    201
  );
});

// 7. Studio-Mastered Elder-Sage Audio Streaming from R2 (with byte-range support)
app.get('/api/v1/audio/:lang/:filename', async (c) => {
  const parsed = parseAudioObjectParams(c.req.param('lang'), c.req.param('filename'));
  if (!parsed) {
    return c.json({ error: 'Invalid audio resource identifier.', code: 'INVALID_AUDIO_ID' }, 400);
  }

  if (!c.env.AUDIO_BUCKET) {
    return c.json({ error: 'Studio audio storage is not configured.', code: 'AUDIO_UNAVAILABLE' }, 503);
  }

  const rangeHeader = c.req.header('Range');
  const object = rangeHeader
    ? await c.env.AUDIO_BUCKET.get(parsed.key, { range: c.req.raw.headers })
    : await c.env.AUDIO_BUCKET.get(parsed.key);

  if (!object || !('body' in object) || !object.body) {
    return c.json({ error: 'Audio track not found.', code: 'AUDIO_NOT_FOUND' }, 404);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: object.httpEtag,
  };

  if (rangeHeader && object.range) {
    const offset = 'offset' in object.range && typeof object.range.offset === 'number' ? object.range.offset : 0;
    const length =
      'length' in object.range && typeof object.range.length === 'number'
        ? object.range.length
        : Math.max(0, object.size - offset);
    const end = Math.max(offset, offset + length - 1);
    headers['Content-Range'] = `bytes ${offset}-${end}/${object.size}`;
    headers['Content-Length'] = String(length);
    return c.body(object.body, 206, headers);
  }

  headers['Content-Length'] = String(object.size);
  return c.body(object.body, 200, headers);
});

// 8. Ask Shri Krishna — Zero-External-API Custom Semantic & Discourse Endpoint
app.get('/api/v1/ask', (c) => {
  c.header('Allow', 'POST, OPTIONS');
  return c.json({ error: 'Method not allowed. Use POST /api/v1/ask with a JSON question.', code: 'METHOD_NOT_ALLOWED' }, 405);
});

app.post('/api/v1/ask', async (c) => {
  c.header('Cache-Control', 'no-store');
  const contentLen = Number(c.req.header('Content-Length') ?? '0');
  if (Number.isFinite(contentLen) && contentLen > 16384) {
    return c.json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
  }

  const rawMax = Number(c.env.RATE_LIMIT_MAX_ASK ?? '30');
  const rawWindow = Number(c.env.RATE_LIMIT_WINDOW_SECONDS ?? '600');
  const maxAsk = Number.isFinite(rawMax) && rawMax > 0 ? Math.min(rawMax, 120) : 30;
  const windowSeconds = Number.isFinite(rawWindow) && rawWindow >= 60 ? rawWindow : 600;

  const clientHash = (await sha256Hex(`gitaclarity-ask:${getClientIp(c)}`)).slice(0, 24);

  const allowed = await checkAndIncrementRateLimit(c.env.DB, clientHash, maxAsk, windowSeconds, 'ask');
  if (!allowed) {
    c.header('Retry-After', String(windowSeconds));
    return c.json({ error: 'Too many questions. Please pause briefly and try again.', code: 'RATE_LIMITED' }, 429);
  }

  let rawBody: unknown;
  try {
    const text = await c.req.text();
    if (new TextEncoder().encode(text).byteLength > 16384) {
      return c.json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
    }
    rawBody = JSON.parse(text);
  } catch {
    return c.json({ error: 'Invalid request format.', code: 'INVALID_REQUEST' }, 400);
  }

  const parsed = parseAskRequestBody(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error, code: 'INVALID_REQUEST' }, 400);
  }

  const req = parsed.data;

  // Optional D1 FTS5 lexical candidate boost (gracefully skipped if table absent or token unsupported)
  const externalLexicalRanks = new Map<string, number>();
  const ftsTokens = tokenize(req.question, false)
    .map((t) => t.replace(/[^a-z0-9\u0980-\u09FF\u0900-\u097F]/gi, ''))
    .filter((t) => t.length >= 2)
    .slice(0, 8);

  if (ftsTokens.length > 0) {
    const matchExpr = ftsTokens.map((t) => `"${t}"`).join(' OR ');
    try {
      const ftsRes = await c.env.DB.prepare(
        `SELECT verse_id, bm25(verses_fts) AS rank_score
         FROM verses_fts
         WHERE verses_fts MATCH ? AND lang = ?
         ORDER BY rank_score ASC
         LIMIT 25`
      )
        .bind(matchExpr, req.lang)
        .all<{ verse_id: string; rank_score: number }>();

      (ftsRes.results ?? []).forEach((row, i) => {
        const cleanId = normalizeCanonicalVerseId(row.verse_id);
        if (cleanId && !externalLexicalRanks.has(cleanId)) {
          externalLexicalRanks.set(cleanId, i + 1);
        }
      });
    } catch {
      // Custom BM25 + 48-d concept vector + trigram RRF operates identically without FTS table
    }
  }

  const expansionMod = await import('../../src/core/knowledgeExpansion');
  const response = await runAskKrishnaEngine(
    {
      question: req.question,
      lang: req.lang,
      lens: req.lens,
      addressStyle: req.addressStyle,
      depth: req.depth,
      history: req.history,
      externalLexicalRanks,
    },
    SEMANTIC_INDEX,
    async (ids: string[]) => {
      const map = new Map<string, AuthoritativeVerse>();
      const validIds = ids.map((id) => normalizeCanonicalVerseId(id)).filter((x): x is string => Boolean(x));
      if (validIds.length === 0) return map;

      const verseRowsAll: VerseRow[] = [];
      for (const chunk of chunkSqlInParams(validIds, { maxParams: DEFAULT_D1_PARAM_BUDGET, reservedParams: 0, dedupe: true })) {
        const placeholders = chunk.map(() => '?').join(', ');
        const vRes = await c.env.DB.prepare(
          `SELECT * FROM verses
           WHERE id IN (${placeholders}) AND status = 'PUBLISHED' AND withdrawn_at IS NULL`
        )
          .bind(...chunk)
          .all<VerseRow>();
        verseRowsAll.push(...(vRes.results ?? []));
      }

      const hydrated = await hydrateVerses(c.env.DB, verseRowsAll, null);
      for (const h of hydrated) {
        map.set(h.id, {
          id: h.id,
          chapter: h.chapter,
          verse: h.verse,
          sanskrit: h.sanskrit,
          transliteration: h.transliteration,
          translation: h.translation,
          context: h.context,
          whyThisVerse: h.whyThisVerse,
          whatItDoesNotMean: h.whatItDoesNotMean,
          interpretations: h.interpretations,
          topics: h.topics,
          sourceAttribution: h.sourceAttribution,
        });
      }
      return map;
    },
    {
      extraPlaybooks: expansionMod.EXTRA_PLAYBOOKS,
      extraLexicon: expansionMod.EXTRA_TRANSLITERATION_LEXICON,
    }
  );

  return c.json(response, 200);
});

// 9. Anonymous Ask Feedback & Topic Suggestions (Zero PII, Zero Raw IP, Crisis-Redacted)
app.get('/api/v1/ask/feedback', (c) => {
  c.header('Allow', 'POST, OPTIONS');
  return c.json({ error: 'Method not allowed. Use POST /api/v1/ask/feedback.', code: 'METHOD_NOT_ALLOWED' }, 405);
});

app.post('/api/v1/ask/feedback', async (c) => {
  c.header('Cache-Control', 'no-store');
  const contentLen = Number(c.req.header('Content-Length') ?? '0');
  if (Number.isFinite(contentLen) && contentLen > 4096) {
    return c.json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
  }

  const rawMax = Number(c.env.RATE_LIMIT_MAX_REPORTS ?? '15');
  const rawWindow = Number(c.env.RATE_LIMIT_WINDOW_SECONDS ?? '600');
  const maxFeedback = Number.isFinite(rawMax) && rawMax > 0 ? Math.min(rawMax, 100) : 15;
  const windowSeconds = Number.isFinite(rawWindow) && rawWindow >= 60 ? rawWindow : 600;

  const clientHash = (await sha256Hex(`gitaclarity-feedback:${getClientIp(c)}`)).slice(0, 24);

  const allowed = await checkAndIncrementRateLimit(
    c.env.DB,
    clientHash,
    maxFeedback,
    windowSeconds,
    'feedback'
  );
  if (!allowed) {
    c.header('Retry-After', String(windowSeconds));
    return c.json({ error: 'Too many feedback submissions. Please try again later.', code: 'RATE_LIMITED' }, 429);
  }

  let rawBody: unknown;
  try {
    const text = await c.req.text();
    if (new TextEncoder().encode(text).byteLength > 4096) {
      return c.json({ error: 'Request payload too large.', code: 'PAYLOAD_TOO_LARGE' }, 413);
    }
    rawBody = JSON.parse(text);
  } catch {
    return c.json({ error: 'Invalid request format.', code: 'INVALID_REQUEST' }, 400);
  }

  const parsed = parseAskFeedbackBody(rawBody);
  if (!parsed.ok) {
    return c.json({ error: parsed.error, code: 'INVALID_REQUEST' }, 400);
  }

  const { rating, lang, lens, topVerseIds, note, noteRedacted, queryText } = parsed.data;
  const queryHash =
    queryText && !containsAnyCrisisSignal(queryText)
      ? (await sha256Hex(`gitaclarity-fbq:${queryText.toLowerCase()}`)).slice(0, 24)
      : '';

  const feedbackId = `fb-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO ask_feedback (id, rating, lang, lens, top_verse_ids, note, query_hash, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      feedbackId,
      rating,
      lang,
      lens,
      JSON.stringify(topVerseIds),
      note,
      queryHash,
      createdAt
    )
    .run();

  return c.json(
    {
      ok: true,
      id: feedbackId,
      rating,
      noteRedacted,
      createdAt,
    },
    201
  );
});

// 9. Optional User Accounts, Sessions & Custom 6-Digit Verification Codes
app.route(
  '/api/v1/auth',
  createAuthRouter<{ Bindings: Env }>({
    checkRateLimit: checkAndIncrementRateLimit,
    getClientIp,
  })
);

export default app;
