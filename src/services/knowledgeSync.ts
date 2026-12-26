import { CHAPTERS, CORPUS_VERSION } from '../data/chapters';
import { computeVerseChecksum } from '../utils/checksum';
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
}

export interface SyncEventPayload {
  seq: number;
  type: 'INSERT' | 'UPDATE' | 'WITHDRAW';
  verseId: string;
  version: number;
  checksum: string;
  createdAt: string;
  verse?: unknown;
}

export interface SyncResponsePayload {
  corpusVersion?: string;
  corpusChecksum?: string;
  cursor?: number;
  events?: SyncEventPayload[];
}

export function createEmptyOverlay(corpusVersion = CORPUS_VERSION): SyncedVerseOverlay {
  return {
    cursor: 0,
    corpusVersion,
    updatedAt: '',
    upsertedVerses: {},
    withdrawnIds: [],
  };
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

export function isValidSyncedVerseRecord(candidate: unknown): candidate is VerseRecord {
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
    typeof v.transliteration !== 'string' ||
    typeof v.checksum !== 'string' ||
    typeof v.sourceAttribution !== 'string' ||
    !Array.isArray(v.keywords) ||
    !v.keywords.every((k) => typeof k === 'string')
  ) {
    return false;
  }

  const maxVerse = CHAPTER_MAX_VERSES.get(v.chapter);
  if (!maxVerse || v.verse < 1 || v.verse > maxVerse || v.id !== `BG-${v.chapter}.${v.verse}`) {
    return false;
  }

  // Verify deterministic integrity checksum before trusting any remote verse
  const expected = computeVerseChecksum(v.id, v.sanskrit, 'standard-700');
  if (expected !== v.checksum) {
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

  return true;
}

/**
 * Pure helper applying verified server sync events (INSERT / UPDATE / WITHDRAW)
 * onto an existing overlay without mutating inputs.
 */
export function reduceSyncEvents(
  current: SyncedVerseOverlay,
  payload: SyncResponsePayload
): SyncedVerseOverlay {
  const versionChanged =
    typeof payload.corpusVersion === 'string' &&
    payload.corpusVersion.length > 0 &&
    current.corpusVersion.length > 0 &&
    payload.corpusVersion !== current.corpusVersion;

  const base = versionChanged ? createEmptyOverlay(payload.corpusVersion) : current;
  const upsertedVerses: Record<string, VerseRecord> = { ...base.upsertedVerses };
  const withdrawnSet = new Set<string>(base.withdrawnIds);
  let cursor = base.cursor;

  for (const event of payload.events ?? []) {
    if (typeof event.seq === 'number' && event.seq > cursor) {
      cursor = event.seq;
    }
    if (event.type === 'WITHDRAW' && typeof event.verseId === 'string') {
      withdrawnSet.add(event.verseId);
      delete upsertedVerses[event.verseId];
      continue;
    }
    if ((event.type === 'INSERT' || event.type === 'UPDATE') && isValidSyncedVerseRecord(event.verse)) {
      withdrawnSet.delete(event.verse.id);
      upsertedVerses[event.verse.id] = event.verse;
    }
  }

  if (typeof payload.cursor === 'number' && payload.cursor > cursor) {
    cursor = payload.cursor;
  }

  return {
    cursor,
    corpusVersion:
      typeof payload.corpusVersion === 'string' && payload.corpusVersion
        ? payload.corpusVersion
        : base.corpusVersion,
    updatedAt: new Date().toISOString(),
    upsertedVerses,
    withdrawnIds: Array.from(withdrawnSet),
  };
}

/**
 * Merges a verified overlay into the bundled local verses list while honoring
 * WITHDRAW tombstones so retracted verses are safely removed offline too.
 */
export function applySyncedOverlay(baseVerses: VerseRecord[], overlay: SyncedVerseOverlay): VerseRecord[] {
  const withdrawn = new Set<string>(overlay.withdrawnIds);
  const byId = new Map<string, VerseRecord>();

  for (const v of baseVerses) {
    if (!withdrawn.has(v.id) && v.status === 'PUBLISHED') {
      byId.set(v.id, v);
    }
  }

  for (const [id, verse] of Object.entries(overlay.upsertedVerses)) {
    if (!withdrawn.has(id) && isValidSyncedVerseRecord(verse)) {
      byId.set(id, verse);
    }
  }

  return Array.from(byId.values()).sort((a, b) =>
    a.chapter !== b.chapter ? a.chapter - b.chapter : a.verse - b.verse
  );
}

export function loadSyncedOverlay(): SyncedVerseOverlay {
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
    const validUpserts: Record<string, VerseRecord> = {};
    if (rec.upsertedVerses && typeof rec.upsertedVerses === 'object') {
      for (const [id, val] of Object.entries(rec.upsertedVerses)) {
        if (isValidSyncedVerseRecord(val) && val.id === id) {
          validUpserts[id] = val;
        }
      }
    }
    return {
      cursor: typeof rec.cursor === 'number' && Number.isFinite(rec.cursor) ? rec.cursor : 0,
      corpusVersion: typeof rec.corpusVersion === 'string' && rec.corpusVersion ? rec.corpusVersion : CORPUS_VERSION,
      updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : '',
      upsertedVerses: validUpserts,
      withdrawnIds: Array.isArray(rec.withdrawnIds)
        ? rec.withdrawnIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return createEmptyOverlay();
  }
}

export function saveSyncedOverlay(overlay: SyncedVerseOverlay): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SYNC_CACHE_KEY, JSON.stringify(overlay));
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
 * Silently checks for verified corpus updates & withdrawals in the background.
 * Paginates cleanly beyond the API page cap and produces zero console errors when offline.
 */
export async function syncVerifiedKnowledge(options?: {
  baseUrl?: string | null;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<{ status: 'skipped' | 'synced' | 'offline'; overlay: SyncedVerseOverlay }> {
  const current = loadSyncedOverlay();
  const baseUrl = options?.baseUrl !== undefined ? options.baseUrl : resolveApiBaseUrl();
  if (!baseUrl) {
    return { status: 'skipped', overlay: current };
  }

  const fetchFn = options?.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : null);
  if (!fetchFn) {
    return { status: 'offline', overlay: current };
  }

  let workingOverlay = current;
  let pagesFetched = 0;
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
          return pagesFetched > 1
            ? { status: 'synced', overlay: workingOverlay }
            : { status: 'offline', overlay: current };
        }
        payload = (await res.json()) as SyncResponsePayload;
      } finally {
        globalThis.clearTimeout(timer);
      }

      const prevCursor = workingOverlay.cursor;
      workingOverlay = reduceSyncEvents(workingOverlay, payload);
      const batchCount = Array.isArray(payload.events) ? payload.events.length : 0;
      if (batchCount < 200 || workingOverlay.cursor <= prevCursor) {
        break;
      }
    }

    saveSyncedOverlay(workingOverlay);
    return { status: 'synced', overlay: workingOverlay };
  } catch {
    return pagesFetched > 1
      ? { status: 'synced', overlay: workingOverlay }
      : { status: 'offline', overlay: current };
  }
}

/**
 * Sends an anonymous wrong-verse/translation report when the service URL is
 * configured. Never sends journals or private user situations.
 */
export async function submitVerseReportRemote(
  input: { verseId: string; reason: string; language: Language },
  options?: { baseUrl?: string | null; fetchImpl?: typeof fetch; timeoutMs?: number }
): Promise<{ delivered: 'synced' | 'local_only' }> {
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
