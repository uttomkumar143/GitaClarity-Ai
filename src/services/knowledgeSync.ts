import { CHAPTERS, CORPUS_VERSION } from '../data/chapters';
import { PINNED_SYNC_PUBLIC_KEYS } from '../config/syncTrustKeys';
import {
  computeVerseChecksum,
  computeVerseIntegrityV2,
  isCanonicalVerseId,
  sha256HexSync,
} from '../utils/checksum';
import {
  MAX_SEEN_NONCES,
  verifySignedSyncEnvelope,
  type PinnedPublicKey,
  type SignatureFailureReason,
  type SignedSyncEnvelope,
} from '../utils/ed25519Signing';
import { containsAnyCrisisSignal } from '../core/safetyShield';
import type { Language, TopicId, VerseRecord } from '../types/gita';

const SYNC_CACHE_KEY = 'gitaclarity_knowledge_overlay_v1';
const CHAPTER_MAX_VERSES = new Map<number, number>(CHAPTERS.map((c) => [c.number, c.verseCount]));
const VALID_TOPIC_IDS = new Set<TopicId>([
  'anxiety',
  'duty',
  'grief',
  'anger',
  'purpose',
  'relationships',
  'self_control',
  'work',
]);

export interface SyncedVerseOverlay {
  cursor: number;
  corpusVersion: string;
  updatedAt: string;
  upsertedVerses: Record<string, VerseRecord>;
  withdrawnIds: string[];
  /** Per-verse canonical SHA-256 v2 digests recomputed locally (never blindly trusted from client input). */
  integrityV2ById?: Record<string, string>;
  /** Full-envelope SHA-256 seal protecting cursor, withdrawnIds, anti-replay state, and upsertedVerses in localStorage. */
  overlaySealV2?: string;
  /** Ed25519 signing metadata from the last accepted remote envelope. */
  signingKid?: string;
  lastEnvelopeIssuedAt?: string;
  seenNonces?: string[];
  lastSignatureEnvelope?: SignedSyncEnvelope;
}

export interface SyncEventPayload {
  seq: number;
  type: 'INSERT' | 'UPDATE' | 'WITHDRAW';
  verseId: string;
  version: number;
  checksum: string;
  integrityV2?: string;
  createdAt: string;
  verse?: unknown;
}

export interface SyncResponsePayload {
  corpusVersion?: string;
  corpusChecksum?: string;
  cursor?: number;
  events?: SyncEventPayload[];
  signatureEnvelope?: SignedSyncEnvelope | null;
  signatureStatus?: 'signed' | 'unsigned_key_not_configured';
}

export function computeOverlaySealV2(overlay: Pick<
  SyncedVerseOverlay,
  | 'cursor'
  | 'corpusVersion'
  | 'withdrawnIds'
  | 'upsertedVerses'
  | 'integrityV2ById'
  | 'signingKid'
  | 'lastEnvelopeIssuedAt'
  | 'seenNonces'
>): string {
  const sortedIds = Object.keys(overlay.upsertedVerses).sort();
  const entries = sortedIds.map((id) => `${id}:${computeVerseIntegrityV2(overlay.upsertedVerses[id])}`);
  const sealedMapEntries = Object.keys(overlay.integrityV2ById ?? {})
    .sort()
    .map((id) => `${id}:${overlay.integrityV2ById?.[id] ?? ''}`);
  const withdrawnSorted = [...overlay.withdrawnIds].sort();
  const nonces = Array.isArray(overlay.seenNonces) ? [...overlay.seenNonces] : [];
  const payload = JSON.stringify({
    corpusVersion: overlay.corpusVersion,
    cursor: overlay.cursor,
    entries,
    integrityV2ById: sealedMapEntries,
    lastEnvelopeIssuedAt: overlay.lastEnvelopeIssuedAt ?? '',
    seenNonces: nonces,
    signingKid: overlay.signingKid ?? '',
    version: 'overlay-sha256-v2',
    withdrawnIds: withdrawnSorted,
  });
  return `overlay-sha256-v2:${sha256HexSync(payload)}`;
}

export function createEmptyOverlay(corpusVersion = CORPUS_VERSION): SyncedVerseOverlay {
  const base: SyncedVerseOverlay = {
    cursor: 0,
    corpusVersion,
    updatedAt: '',
    upsertedVerses: {},
    withdrawnIds: [],
    integrityV2ById: {},
    seenNonces: [],
  };
  base.overlaySealV2 = computeOverlaySealV2(base);
  return base;
}

/**
 * Resolves the optional remote knowledge service base URL from Vite env.
 * Returns null when unconfigured or invalid so offline-first clients make zero
 * network calls and log zero errors.
 */
export function resolveApiBaseUrl(raw?: string): string | null {
  let value = (raw ?? (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_BASE_URL : '') ?? '').trim();
  if (!value) return null;
  const markdownLink = /^\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/i.exec(value);
  if (markdownLink) {
    value = markdownLink[1].trim();
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export interface SyncRecordValidationOptions {
  /** Expected full-payload SHA-256 v2 digest computed externally (e.g., from baseline corpus or verified envelope). */
  expectedIntegrityV2?: string;
  /** Optional trusted baseline record; if present and no matching expectedIntegrityV2 is supplied, any mutation to protected fields is rejected. */
  trustedBaseline?: VerseRecord;
  /** Optional envelope/event-level integrityV2 digest to cross-check against the locally recomputed digest. */
  claimedIntegrityV2?: string;
}

export function isValidSyncedVerseRecord(
  candidate: unknown,
  options?: SyncRecordValidationOptions
): candidate is VerseRecord {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return false;
  }
  const v = candidate as Record<string, unknown>;
  if (
    typeof v.id !== 'string' ||
    !/^BG-[1-9][0-9]?\.[1-9][0-9]{0,2}$/.test(v.id) ||
    typeof v.chapter !== 'number' ||
    typeof v.verse !== 'number' ||
    v.editionId !== 'standard-700' ||
    v.status !== 'PUBLISHED' ||
    typeof v.sanskrit !== 'string' ||
    !v.sanskrit.trim() ||
    typeof v.transliteration !== 'string' ||
    typeof v.checksum !== 'string' ||
    typeof v.sourceAttribution !== 'string' ||
    !v.sourceAttribution.trim() ||
    !Array.isArray(v.keywords) ||
    !v.keywords.every((k) => typeof k === 'string')
  ) {
    return false;
  }

  const maxVerse = CHAPTER_MAX_VERSES.get(v.chapter);
  if (!maxVerse || v.verse < 1 || v.verse > maxVerse || v.id !== `BG-${v.chapter}.${v.verse}`) {
    return false;
  }

  // Legacy checksum check (editionId|id|sanskrit) — recomputed locally, never trusted blindly
  const expectedLegacy = computeVerseChecksum(v.id, v.sanskrit, 'standard-700');
  if (expectedLegacy !== v.checksum) {
    return false;
  }

  const hasLocalized = (obj: unknown): boolean => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    const rec = obj as Record<string, unknown>;
    return typeof rec.bn === 'string' && typeof rec.en === 'string' && typeof rec.hi === 'string';
  };

  if (
    !hasLocalized(v.translation) ||
    !hasLocalized(v.context) ||
    !hasLocalized(v.whyThisVerse) ||
    !hasLocalized(v.whatItDoesNotMean)
  ) {
    return false;
  }

  const inter = v.interpretations as Record<string, unknown> | undefined;
  if (
    !inter ||
    !hasLocalized(inter.modern) ||
    !hasLocalized(inter.advaita) ||
    !hasLocalized(inter.bhakti)
  ) {
    return false;
  }

  if (!Array.isArray(v.topics) || !v.topics.every((t) => typeof t === 'string' && VALID_TOPIC_IDS.has(t as TopicId))) {
    return false;
  }

  // Optional provenance shape check if present
  if (v.provenance !== undefined) {
    if (!v.provenance || typeof v.provenance !== 'object' || Array.isArray(v.provenance)) {
      return false;
    }
    const prov = v.provenance as Record<string, unknown>;
    for (const key of ['translator', 'license', 'reviewer', 'reviewStatus']) {
      if (prov[key] !== undefined && typeof prov[key] !== 'string') return false;
    }
  }

  // Recompute canonical SHA-256 v2 digest across ALL protected fields locally
  const recomputedV2 = computeVerseIntegrityV2(v as unknown as VerseRecord);

  // If the candidate record itself carries an integrityV2 field, it must match locally recomputed digest
  if (v.integrityV2 !== undefined && (typeof v.integrityV2 !== 'string' || v.integrityV2 !== recomputedV2)) {
    return false;
  }
  if (options?.claimedIntegrityV2 !== undefined && options.claimedIntegrityV2 !== recomputedV2) {
    return false;
  }
  if (options?.expectedIntegrityV2 !== undefined && options.expectedIntegrityV2 !== recomputedV2) {
    return false;
  }
  // If a trusted baseline record exists and no externally verified expectedIntegrityV2 authorizes a revision,
  // reject ANY silent mutation of translation, context, interpretations, sourceAttribution, or provenance.
  if (options?.trustedBaseline) {
    const baselineV2 = computeVerseIntegrityV2(options.trustedBaseline);
    if (recomputedV2 !== baselineV2 && !options.expectedIntegrityV2) {
      return false;
    }
  }

  return true;
}

/**
 * Pure structural + SHA-256 reducer for sync events.
 * NOTE: Unkeyed SHA-256 does NOT prove origin authenticity. For remote payloads,
 * ALWAYS call `verifyAndReduceSignedSyncResponse()` or `syncVerifiedKnowledge()`.
 */
export function reduceSyncEvents(
  current: SyncedVerseOverlay,
  payload: SyncResponsePayload,
  options?: { trustedBaseline?: ReadonlyMap<string, VerseRecord> }
): SyncedVerseOverlay {
  const versionChanged =
    typeof payload.corpusVersion === 'string' &&
    payload.corpusVersion.length > 0 &&
    current.corpusVersion.length > 0 &&
    payload.corpusVersion !== current.corpusVersion;

  const base = versionChanged ? createEmptyOverlay(payload.corpusVersion) : current;
  const upsertedVerses: Record<string, VerseRecord> = { ...base.upsertedVerses };
  const integrityV2ById: Record<string, string> = { ...(base.integrityV2ById ?? {}) };
  const withdrawnSet = new Set<string>(base.withdrawnIds);
  let cursor = base.cursor;

  for (const event of payload.events ?? []) {
    if (typeof event.seq === 'number' && Number.isFinite(event.seq) && event.seq > cursor) {
      cursor = event.seq;
    }
    if (!isCanonicalVerseId(event.verseId)) {
      continue;
    }
    if (event.type === 'WITHDRAW') {
      withdrawnSet.add(event.verseId);
      delete upsertedVerses[event.verseId];
      delete integrityV2ById[event.verseId];
      continue;
    }
    if (event.type === 'INSERT' || event.type === 'UPDATE') {
      const verseCandidate = event.verse;
      const trustedBase = options?.trustedBaseline?.get(event.verseId);
      if (
        !isValidSyncedVerseRecord(verseCandidate, {
          trustedBaseline: trustedBase,
          claimedIntegrityV2: event.integrityV2,
        })
      ) {
        continue;
      }
      if (verseCandidate.id !== event.verseId) continue;
      // Never trust incoming event.checksum alone: must equal recomputed legacy checksum
      if (typeof event.checksum === 'string' && event.checksum !== computeVerseChecksum(verseCandidate.id, verseCandidate.sanskrit, 'standard-700')) {
        continue;
      }
      const computedV2 = computeVerseIntegrityV2(verseCandidate);
      withdrawnSet.delete(verseCandidate.id);
      upsertedVerses[verseCandidate.id] = verseCandidate;
      integrityV2ById[verseCandidate.id] = computedV2;
    }
  }

  if (typeof payload.cursor === 'number' && Number.isFinite(payload.cursor) && payload.cursor > cursor) {
    cursor = payload.cursor;
  }

  const next: SyncedVerseOverlay = {
    cursor,
    corpusVersion:
      typeof payload.corpusVersion === 'string' && payload.corpusVersion
        ? payload.corpusVersion
        : base.corpusVersion,
    updatedAt: new Date().toISOString(),
    upsertedVerses,
    withdrawnIds: Array.from(withdrawnSet),
    integrityV2ById,
    signingKid: base.signingKid,
    lastEnvelopeIssuedAt: base.lastEnvelopeIssuedAt,
    seenNonces: base.seenNonces ? [...base.seenNonces] : [],
    lastSignatureEnvelope: base.lastSignatureEnvelope,
  };
  next.overlaySealV2 = computeOverlaySealV2(next);
  return next;
}

/**
 * Verifies the Ed25519 signature envelope (key pinning, lifecycle, freshness,
 * anti-replay nonce, anti-rollback cursor/timestamp, and SHA-256 event digest)
 * BEFORE accepting any remote sync event into the offline overlay.
 */
export async function verifyAndReduceSignedSyncResponse(
  current: SyncedVerseOverlay,
  payload: SyncResponsePayload,
  options?: {
    trustedKeys?: readonly PinnedPublicKey[];
    trustedBaseline?: ReadonlyMap<string, VerseRecord>;
    requirePreviousCursorMatch?: boolean;
    nowMs?: number;
  }
): Promise<{
  accepted: boolean;
  overlay: SyncedVerseOverlay;
  reason?: SignatureFailureReason;
  kid?: string;
}> {
  const trustedKeys = options?.trustedKeys ?? PINNED_SYNC_PUBLIC_KEYS;
  const events = Array.isArray(payload.events) ? payload.events : [];

  const versionChanged =
    typeof payload.corpusVersion === 'string' &&
    payload.corpusVersion.length > 0 &&
    current.corpusVersion.length > 0 &&
    payload.corpusVersion !== current.corpusVersion;

  const verification = await verifySignedSyncEnvelope({
    envelope: payload.signatureEnvelope,
    events,
    trustedKeys,
    expectedCorpusVersion: payload.corpusVersion,
    bundledCorpusVersion: CORPUS_VERSION,
    currentState: {
      cursor: current.cursor,
      corpusVersion: current.corpusVersion,
      lastEnvelopeIssuedAt: current.lastEnvelopeIssuedAt,
      seenNonces: current.seenNonces,
    },
    requirePreviousCursorMatch: options?.requirePreviousCursorMatch,
    nowMs: options?.nowMs,
  });

  if (!verification.valid) {
    return {
      accepted: false,
      overlay: current,
      reason: verification.reason,
      kid: verification.kid,
    };
  }

  const envelope = payload.signatureEnvelope!;
  // Authorized signed updates may revise translations/attributes against the bundled baseline
  // ONLY because the Ed25519 signature over every event's integrityV2 passed above.
  const reduced = reduceSyncEvents(current, payload, {
    trustedBaseline: undefined,
  });

  // Ensure monotonic cursor matches the signed envelope cursor (never allow unsigned cursor inflation)
  const boundedCursor = Math.min(reduced.cursor, envelope.cursor);
  const nextNonces = [...(versionChanged ? [] : (current.seenNonces ?? [])), envelope.nonce].slice(-MAX_SEEN_NONCES);

  const sealedOverlay: SyncedVerseOverlay = {
    ...reduced,
    cursor: boundedCursor,
    signingKid: envelope.kid,
    lastEnvelopeIssuedAt: envelope.issuedAt,
    seenNonces: nextNonces,
    lastSignatureEnvelope: envelope,
  };
  sealedOverlay.overlaySealV2 = computeOverlaySealV2(sealedOverlay);

  return {
    accepted: true,
    overlay: sealedOverlay,
    kid: envelope.kid,
  };
}

/**
 * Merges a verified overlay into the bundled local verses list while honoring
 * WITHDRAW tombstones and verifying full-payload SHA-256 v2 integrity + envelope seal.
 */
export function applySyncedOverlay(baseVerses: VerseRecord[], overlay: SyncedVerseOverlay): VerseRecord[] {
  const withdrawn = new Set<string>(overlay.withdrawnIds);
  const byId = new Map<string, VerseRecord>();
  const baseById = new Map<string, VerseRecord>();

  for (const v of baseVerses) {
    if (v.status === 'PUBLISHED') {
      baseById.set(v.id, v);
      if (!withdrawn.has(v.id)) {
        byId.set(v.id, v);
      }
    }
  }

  // Verify overlay envelope seal (rejects tampered or seal-stripped overlays when upserts are present)
  const hasUpserts = Object.keys(overlay.upsertedVerses).length > 0;
  if (
    (overlay.overlaySealV2 && overlay.overlaySealV2 !== computeOverlaySealV2(overlay)) ||
    (hasUpserts && !overlay.overlaySealV2)
  ) {
    return Array.from(byId.values()).sort((a, b) =>
      a.chapter !== b.chapter ? a.chapter - b.chapter : a.verse - b.verse
    );
  }

  for (const [id, verse] of Object.entries(overlay.upsertedVerses)) {
    if (withdrawn.has(id) || !isCanonicalVerseId(id)) continue;
    const expectedV2 = overlay.integrityV2ById?.[id];
    const trustedBase = baseById.get(id);
    if (
      isValidSyncedVerseRecord(verse, {
        expectedIntegrityV2: expectedV2,
        trustedBaseline: trustedBase,
      }) &&
      verse.id === id
    ) {
      byId.set(id, verse);
    }
  }

  return Array.from(byId.values()).sort((a, b) =>
    a.chapter !== b.chapter ? a.chapter - b.chapter : a.verse - b.verse
  );
}

function isKeyCurrentlyTrusted(
  kid: string | undefined,
  trustedKeys: readonly PinnedPublicKey[],
  nowMs: number
): boolean {
  if (!kid || trustedKeys.length === 0) return false;
  const entry = trustedKeys.find((k) => k.kid === kid);
  if (!entry || entry.algorithm !== 'Ed25519' || entry.status === 'revoked') return false;
  const nb = Date.parse(entry.notBefore);
  const exp = Date.parse(entry.expiresAt);
  return Number.isFinite(nb) && Number.isFinite(exp) && nowMs >= nb && nowMs <= exp;
}

export function loadSyncedOverlay(
  trustedKeys: readonly PinnedPublicKey[] = PINNED_SYNC_PUBLIC_KEYS,
  nowMs: number = Date.now()
): SyncedVerseOverlay {
  if (typeof window === 'undefined') return createEmptyOverlay();
  try {
    const raw = window.localStorage.getItem(SYNC_CACHE_KEY);
    if (!raw) return createEmptyOverlay();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyOverlay();
    }
    const rec = parsed as Partial<SyncedVerseOverlay>;
    // Reset stale overlay when bundled CORPUS_VERSION advances
    if (rec.corpusVersion && rec.corpusVersion !== CORPUS_VERSION) {
      window.localStorage.removeItem(SYNC_CACHE_KEY);
      return createEmptyOverlay(CORPUS_VERSION);
    }

    const candidateOverlay: SyncedVerseOverlay = {
      cursor: typeof rec.cursor === 'number' && Number.isFinite(rec.cursor) ? rec.cursor : 0,
      corpusVersion: typeof rec.corpusVersion === 'string' && rec.corpusVersion ? rec.corpusVersion : CORPUS_VERSION,
      updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : '',
      upsertedVerses: rec.upsertedVerses && typeof rec.upsertedVerses === 'object' ? rec.upsertedVerses : {},
      withdrawnIds: Array.isArray(rec.withdrawnIds)
        ? rec.withdrawnIds.filter((id): id is string => typeof id === 'string' && isCanonicalVerseId(id))
        : [],
      integrityV2ById: rec.integrityV2ById && typeof rec.integrityV2ById === 'object' ? rec.integrityV2ById : {},
      overlaySealV2: typeof rec.overlaySealV2 === 'string' ? rec.overlaySealV2 : undefined,
      signingKid: typeof rec.signingKid === 'string' ? rec.signingKid : undefined,
      lastEnvelopeIssuedAt: typeof rec.lastEnvelopeIssuedAt === 'string' ? rec.lastEnvelopeIssuedAt : undefined,
      seenNonces: Array.isArray(rec.seenNonces)
        ? rec.seenNonces.filter((n): n is string => typeof n === 'string').slice(-MAX_SEEN_NONCES)
        : [],
      lastSignatureEnvelope: rec.lastSignatureEnvelope,
    };

    // Reject and purge tampered localStorage overlays if envelope seal is missing or invalid
    if (!candidateOverlay.overlaySealV2 || candidateOverlay.overlaySealV2 !== computeOverlaySealV2(candidateOverlay)) {
      window.localStorage.removeItem(SYNC_CACHE_KEY);
      return createEmptyOverlay(CORPUS_VERSION);
    }

    // Reject and purge cached remote overlay entries if signing key is missing, unpinned, expired, or revoked
    const hasRemoteData =
      Object.keys(candidateOverlay.upsertedVerses).length > 0 || candidateOverlay.withdrawnIds.length > 0;
    if (hasRemoteData && !isKeyCurrentlyTrusted(candidateOverlay.signingKid, trustedKeys, nowMs)) {
      window.localStorage.removeItem(SYNC_CACHE_KEY);
      return createEmptyOverlay(CORPUS_VERSION);
    }

    const validUpserts: Record<string, VerseRecord> = {};
    const validDigests: Record<string, string> = {};
    for (const [id, val] of Object.entries(candidateOverlay.upsertedVerses)) {
      const expectedV2 = candidateOverlay.integrityV2ById?.[id];
      if (isCanonicalVerseId(id) && expectedV2 && isValidSyncedVerseRecord(val, { expectedIntegrityV2: expectedV2 }) && val.id === id) {
        validUpserts[id] = val;
        validDigests[id] = expectedV2;
      }
    }

    const cleaned: SyncedVerseOverlay = {
      cursor: candidateOverlay.cursor,
      corpusVersion: candidateOverlay.corpusVersion,
      updatedAt: candidateOverlay.updatedAt,
      upsertedVerses: validUpserts,
      withdrawnIds: candidateOverlay.withdrawnIds,
      integrityV2ById: validDigests,
      signingKid: candidateOverlay.signingKid,
      lastEnvelopeIssuedAt: candidateOverlay.lastEnvelopeIssuedAt,
      seenNonces: candidateOverlay.seenNonces,
      lastSignatureEnvelope: candidateOverlay.lastSignatureEnvelope,
    };
    cleaned.overlaySealV2 = computeOverlaySealV2(cleaned);
    return cleaned;
  } catch {
    return createEmptyOverlay();
  }
}

export function saveSyncedOverlay(overlay: SyncedVerseOverlay): void {
  if (typeof window === 'undefined') return;
  try {
    const sealedDigests: Record<string, string> = {};
    for (const [id, verse] of Object.entries(overlay.upsertedVerses)) {
      if (isCanonicalVerseId(id) && isValidSyncedVerseRecord(verse) && verse.id === id) {
        sealedDigests[id] = computeVerseIntegrityV2(verse);
      }
    }
    const sealed: SyncedVerseOverlay = {
      ...overlay,
      integrityV2ById: sealedDigests,
      seenNonces: Array.isArray(overlay.seenNonces) ? overlay.seenNonces.slice(-MAX_SEEN_NONCES) : [],
    };
    sealed.overlaySealV2 = computeOverlaySealV2(sealed);
    window.localStorage.setItem(SYNC_CACHE_KEY, JSON.stringify(sealed));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearSyncedOverlay(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SYNC_CACHE_KEY);
  } catch {
    // Ignore storage error
  }
}

/**
 * Silently checks for verified, Ed25519-signed corpus updates & withdrawals in the background.
 * Fails closed when pinned keys are absent or signatures fail — offline reading of the
 * bundled 700 verified verses is ALWAYS preserved with zero console errors.
 */
export async function syncVerifiedKnowledge(options?: {
  baseUrl?: string | null;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  trustedKeys?: readonly PinnedPublicKey[];
  trustedBaseline?: ReadonlyMap<string, VerseRecord>;
  nowMs?: number;
}): Promise<{
  status: 'skipped' | 'synced' | 'partial' | 'offline' | 'rejected';
  overlay: SyncedVerseOverlay;
  reason?: SignatureFailureReason;
}> {
  const trustedKeys = options?.trustedKeys ?? PINNED_SYNC_PUBLIC_KEYS;
  const current = loadSyncedOverlay(trustedKeys, options?.nowMs);
  const baseUrl = options?.baseUrl !== undefined ? options.baseUrl : resolveApiBaseUrl();
  if (!baseUrl) {
    return { status: 'skipped', overlay: current };
  }

  // Fail closed before even hitting the network when no pinned Ed25519 public keys exist
  if (!trustedKeys || trustedKeys.length === 0) {
    return { status: 'rejected', reason: 'missing_trusted_pinset', overlay: current };
  }

  const fetchFn = options?.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : null);
  if (!fetchFn) {
    return { status: 'offline', overlay: current };
  }

  let workingOverlay = current;
  let pagesFetched = 0;
  let verifiedPagesCount = 0;
  let reachedEnd = false;
  const maxPages = 20;

  try {
    while (pagesFetched < maxPages) {
      pagesFetched += 1;
      const controller = new AbortController();
      const timer = globalThis.setTimeout(() => controller.abort(), options?.timeoutMs ?? 6000);
      let payload: SyncResponsePayload;
      try {
        const url = `${baseUrl}/api/v1/sync?since=${encodeURIComponent(String(workingOverlay.cursor))}`;
        const res = await fetchFn(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!res.ok) {
          return verifiedPagesCount > 0
            ? { status: 'partial', overlay: workingOverlay }
            : { status: 'offline', overlay: current };
        }
        payload = (await res.json()) as SyncResponsePayload;
      } finally {
        globalThis.clearTimeout(timer);
      }

      const prevCursor = workingOverlay.cursor;
      const verified = await verifyAndReduceSignedSyncResponse(workingOverlay, payload, {
        trustedKeys,
        trustedBaseline: options?.trustedBaseline,
        requirePreviousCursorMatch: true,
        nowMs: options?.nowMs,
      });
      if (!verified.accepted) {
        return verifiedPagesCount > 0
          ? { status: 'partial', overlay: workingOverlay, reason: verified.reason }
          : { status: 'rejected', overlay: current, reason: verified.reason };
      }

      workingOverlay = verified.overlay;
      verifiedPagesCount += 1;
      // Persist every verified page immediately so mid-pagination failure never drops verified progress
      saveSyncedOverlay(workingOverlay);

      const batchCount = Array.isArray(payload.events) ? payload.events.length : 0;
      if (batchCount < 200 || workingOverlay.cursor <= prevCursor) {
        reachedEnd = true;
        break;
      }
    }

    return reachedEnd
      ? { status: 'synced', overlay: workingOverlay }
      : { status: 'partial', overlay: workingOverlay };
  } catch {
    return verifiedPagesCount > 0
      ? { status: 'partial', overlay: workingOverlay }
      : { status: 'offline', overlay: current };
  }
}

/**
 * Sends an anonymous wrong-verse/translation report when the service URL is
 * configured. Never sends journals, private user situations, or crisis text.
 */
export async function submitVerseReportRemote(
  input: { verseId: string; reason: string; language: Language },
  options?: { baseUrl?: string | null; fetchImpl?: typeof fetch; timeoutMs?: number }
): Promise<{ delivered: 'synced' | 'local_only' }> {
  // CRITICAL SAFETY INVARIANT (F-02): never transmit acute crisis/self-harm text remotely
  if (containsAnyCrisisSignal(input.reason)) {
    return { delivered: 'local_only' };
  }

  const baseUrl = options?.baseUrl !== undefined ? options.baseUrl : resolveApiBaseUrl();
  if (!baseUrl) {
    return { delivered: 'local_only' };
  }

  const fetchFn = options?.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : null);
  if (!fetchFn) {
    return { delivered: 'local_only' };
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), options?.timeoutMs ?? 6000);

  try {
    const res = await fetchFn(`${baseUrl}/api/v1/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        verseId: input.verseId,
        reason: input.reason,
        language: input.language,
      }),
      signal: controller.signal,
    });
    return { delivered: res.ok ? 'synced' : 'local_only' };
  } catch {
    return { delivered: 'local_only' };
  } finally {
    globalThis.clearTimeout(timer);
  }
}
