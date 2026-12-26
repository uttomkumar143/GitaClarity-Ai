import { CHAPTERS, CORPUS_VERSION } from '../data/chapters';
import type { AppPersistedState, Language } from '../types/gita';

const CHAPTER_MAX_VERSES = new Map<number, number>(CHAPTERS.map((c) => [c.number, c.verseCount]));

/** Deterministic lightweight checksum for corpus integrity verification (RT-01). */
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
