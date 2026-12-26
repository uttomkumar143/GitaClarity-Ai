import { CHAPTERS, CORPUS_VERSION } from '../data/chapters';
import type { AppPersistedState, Language, VerseRecord } from '../types/gita';

const CHAPTER_MAX_VERSES = new Map<number, number>(CHAPTERS.map((c) => [c.number, c.verseCount]));

/**
 * Pure-TypeScript synchronous FIPS 180-4 SHA-256 implementation (UTF-8 encoded input).
 * Works identically in browsers, Cloudflare Workers, and Node.js with zero external dependencies.
 */
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256HexSync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hi, false);
  view.setUint32(paddedLen - 4, lo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

export const INTEGRITY_VERSION_V2 = 'sha256-v2' as const;

export interface VerseProvenanceFields {
  translator?: string;
  license?: string;
  reviewer?: string;
  reviewStatus?: string;
}

export type CanonicalizableVerse = Pick<
  VerseRecord,
  | 'id'
  | 'chapter'
  | 'verse'
  | 'editionId'
  | 'status'
  | 'sanskrit'
  | 'transliteration'
  | 'translation'
  | 'context'
  | 'whyThisVerse'
  | 'whatItDoesNotMean'
  | 'interpretations'
  | 'topics'
  | 'keywords'
  | 'sourceAttribution'
> & { provenance?: VerseProvenanceFields };

function normStr(val: string): string {
  return String(val ?? '').normalize('NFC');
}

/**
 * Deterministic canonical serialization covering EVERY security-relevant verse field
 * (Sanskrit, transliteration, trilingual translations, context, boundaries, all 3 lenses,
 * topics, keywords, edition, status, source attribution, and optional provenance metadata).
 */
export function canonicalizeVersePayload(v: CanonicalizableVerse): string {
  const prov = v.provenance
    ? {
        license: normStr(v.provenance.license ?? ''),
        reviewStatus: normStr(v.provenance.reviewStatus ?? ''),
        reviewer: normStr(v.provenance.reviewer ?? ''),
        translator: normStr(v.provenance.translator ?? ''),
      }
    : null;

  const canonicalObj = {
    chapter: v.chapter,
    context: {
      bn: normStr(v.context.bn),
      en: normStr(v.context.en),
      hi: normStr(v.context.hi),
    },
    editionId: normStr(v.editionId),
    id: normStr(v.id),
    integrityVersion: INTEGRITY_VERSION_V2,
    interpretations: {
      advaita: {
        bn: normStr(v.interpretations.advaita.bn),
        en: normStr(v.interpretations.advaita.en),
        hi: normStr(v.interpretations.advaita.hi),
      },
      bhakti: {
        bn: normStr(v.interpretations.bhakti.bn),
        en: normStr(v.interpretations.bhakti.en),
        hi: normStr(v.interpretations.bhakti.hi),
      },
      modern: {
        bn: normStr(v.interpretations.modern.bn),
        en: normStr(v.interpretations.modern.en),
        hi: normStr(v.interpretations.modern.hi),
      },
    },
    keywords: [...v.keywords].map(normStr).sort(),
    provenance: prov,
    sanskrit: normStr(v.sanskrit),
    sourceAttribution: normStr(v.sourceAttribution),
    status: normStr(v.status),
    topics: [...v.topics].map(normStr).sort(),
    translation: {
      bn: normStr(v.translation.bn),
      en: normStr(v.translation.en),
      hi: normStr(v.translation.hi),
    },
    transliteration: normStr(v.transliteration),
    verse: v.verse,
    whatItDoesNotMean: {
      bn: normStr(v.whatItDoesNotMean.bn),
      en: normStr(v.whatItDoesNotMean.en),
      hi: normStr(v.whatItDoesNotMean.hi),
    },
    whyThisVerse: {
      bn: normStr(v.whyThisVerse.bn),
      en: normStr(v.whyThisVerse.en),
      hi: normStr(v.whyThisVerse.hi),
    },
  };

  return JSON.stringify(canonicalObj);
}

/**
 * Computes versioned cryptographic SHA-256 integrity digest across all protected verse fields.
 * Format: `sha256-v2:<64-char-lowercase-hex>`.
 */
export function computeVerseIntegrityV2(v: CanonicalizableVerse): string {
  return `${INTEGRITY_VERSION_V2}:${sha256HexSync(canonicalizeVersePayload(v))}`;
}

/**
 * Deterministic legacy checksum for corpus integrity verification (RT-01 / standard-700 baseline).
 * Kept for backwards compatibility with D1 `verses.checksum`; covers ONLY `editionId|id|sanskrit`.
 * Always pair with `computeVerseIntegrityV2` for full-payload tamper protection (IND-01).
 */
export function computeVerseChecksum(id: string, sanskrit: string, editionId: string): string {
  const input = `${editionId}|${id}|${sanskrit}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

/** Validates a canonical Bhagavad Gita verse ID against the standard-700 chapter bounds without loading full verse text. */
export function isCanonicalVerseId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  const m = /^BG-([1-9][0-9]?)\.([1-9][0-9]{0,2})$/.exec(id);
  if (!m) return false;
  const ch = Number(m[1]);
  const v = Number(m[2]);
  const max = CHAPTER_MAX_VERSES.get(ch);
  return max !== undefined && v >= 1 && v <= max;
}

/** Lightweight backup validation (avoids bundling the 4.35 MB verse corpus on initial Home boot). */
export function validateBackupShape(raw: unknown): AppPersistedState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const validLang = (l: unknown): l is Language => l === 'bn' || l === 'en' || l === 'hi';
  const validVerseList = (arr: unknown): string[] =>
    Array.isArray(arr)
      ? Array.from(new Set(arr.filter((x): x is string => isCanonicalVerseId(x))))
      : [];

  const settingsRaw = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Record<string, unknown>;

  return {
    readVerseIds: validVerseList(obj.readVerseIds),
    savedVerseIds: validVerseList(obj.savedVerseIds),
    lastReadVerseId: isCanonicalVerseId(obj.lastReadVerseId) ? obj.lastReadVerseId : 'BG-2.47',
    daysActive: Array.isArray(obj.daysActive)
      ? obj.daysActive.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
      : [],
    decisions: Array.isArray(obj.decisions) ? obj.decisions.slice(0, 200) : [],
    actionTasks: Array.isArray(obj.actionTasks) ? obj.actionTasks.slice(0, 300) : [],
    journalEntries: Array.isArray(obj.journalEntries) ? obj.journalEntries.slice(0, 500) : [],
    contentReports: Array.isArray(obj.contentReports) ? obj.contentReports.slice(0, 100) : [],
    settings: {
      language: validLang(settingsRaw.language) ? settingsRaw.language : 'en',
      theme: settingsRaw.theme === 'dark' ? 'dark' : 'light',
      showDaysActive: typeof settingsRaw.showDaysActive === 'boolean' ? settingsRaw.showDaysActive : true,
      gentleSound: typeof settingsRaw.gentleSound === 'boolean' ? settingsRaw.gentleSound : false,
      defaultLens:
        settingsRaw.defaultLens === 'advaita' || settingsRaw.defaultLens === 'bhakti'
          ? settingsRaw.defaultLens
          : 'modern',
    },
    corpusVersion: typeof obj.corpusVersion === 'string' ? obj.corpusVersion : CORPUS_VERSION,
  };
}
