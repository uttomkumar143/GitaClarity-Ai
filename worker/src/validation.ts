export type SupportedLanguage = 'bn' | 'en' | 'hi';
export type InterpretationLens = 'modern' | 'advaita' | 'bhakti';

// Exact canonical 700-verse edition counts (index = chapter number 1..18)
export const CHAPTER_VERSE_COUNTS: Readonly<Record<number, number>> = {
  1: 47,
  2: 72,
  3: 43,
  4: 42,
  5: 29,
  6: 47,
  7: 30,
  8: 28,
  9: 34,
  10: 42,
  11: 55,
  12: 20,
  13: 34,
  14: 27,
  15: 20,
  16: 24,
  17: 28,
  18: 78,
};

export const VALID_TOPICS = new Set<string>([
  'anxiety',
  'duty',
  'grief',
  'anger',
  'purpose',
  'relationships',
  'self_control',
  'work',
]);

export const VALID_LANGUAGES = new Set<SupportedLanguage>(['bn', 'en', 'hi']);

/**
 * Normalizes and strictly validates a canonical Bhagavad Gita verse ID.
 * Accepts "BG-2.47" or "2.47". Rejects out-of-range IDs such as "19.1", "2.99",
 * "BG-0.1", malformed strings, or injection attempts.
 */
export function normalizeCanonicalVerseId(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toUpperCase();
  const match = /^(?:BG-)?([1-9][0-9]?)\.([1-9][0-9]{0,2})$/.exec(trimmed);
  if (!match) return null;

  const chapter = Number(match[1]);
  const verse = Number(match[2]);
  const maxVerse = CHAPTER_VERSE_COUNTS[chapter];
  if (!maxVerse || verse < 1 || verse > maxVerse) {
    return null;
  }
  return `BG-${chapter}.${verse}`;
}

export function parseChapterQuery(raw: string | undefined): number | null {
  if (raw === undefined || raw === '') return null;
  if (!/^[1-9][0-9]?$/.test(raw.trim())) return -1;
  const num = Number(raw.trim());
  if (!CHAPTER_VERSE_COUNTS[num]) return -1;
  return num;
}

export function parseLanguageQuery(raw: string | undefined): SupportedLanguage | null {
  if (raw === undefined || raw === '') return null;
  const val = raw.trim().toLowerCase() as SupportedLanguage;
  return VALID_LANGUAGES.has(val) ? val : null;
}

export function parseTopicQuery(raw: string | undefined): string | null {
  if (raw === undefined || raw === '') return null;
  const val = raw.trim().toLowerCase();
  return VALID_TOPICS.has(val) ? val : '__INVALID__';
}

export function parseSinceCursor(raw: string | undefined): { seq: number; iso: string | null } | null {
  if (raw === undefined || raw === '') {
    return { seq: 0, iso: null };
  }
  const trimmed = raw.trim();
  if (/^\d{1,12}$/.test(trimmed)) {
    return { seq: Number(trimmed), iso: null };
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(trimmed)) {
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
      return { seq: 0, iso: new Date(parsed).toISOString() };
    }
  }
  return null;
}

export function sanitizeReportReason(raw: unknown, maxLen = 400): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function parseAllowedOrigins(raw: string | undefined): Set<string> {
  const defaults = [
    'https://gitaclarity-frontend.pages.dev',
    'https://gitaclarity-ai.pages.dev',
    'https://gitaclarity-ai.uttombarmon45.workers.dev',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];
  const source = raw ? raw.split(',') : defaults;
  const origins = new Set<string>();
  for (const item of source) {
    const clean = item.trim().replace(/\/+$/, '');
    if (clean && clean !== '*') {
      origins.add(clean);
    }
  }
  return origins;
}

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

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function safeJsonParseStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    return [];
  }
}

export type AudioLanguage = 'sa' | 'bn' | 'hi' | 'en';
const VALID_AUDIO_LANGS = new Set<AudioLanguage>(['sa', 'bn', 'hi', 'en']);

export interface ParsedAudioObject {
  lang: AudioLanguage;
  chapter: number;
  verse: number;
  filename: string;
  key: string;
}

/**
 * Strictly validates `/api/v1/audio/:lang/:filename` params against allowed
 * languages and canonical 700-verse Bhagavad Gita boundaries.
 */
export function parseAudioObjectParams(
  langRaw: string | undefined,
  filenameRaw: string | undefined
): ParsedAudioObject | null {
  if (!langRaw || !filenameRaw) return null;
  const lang = langRaw.trim().toLowerCase() as AudioLanguage;
  if (!VALID_AUDIO_LANGS.has(lang)) return null;

  const trimmedFile = filenameRaw.trim();
  const dashMatch = /^([1-9][0-9]?)-([1-9][0-9]{0,2})\.mp3$/i.exec(trimmedFile);
  const bgMatch = !dashMatch
    ? /^BG-([1-9][0-9]?)\.([1-9][0-9]{0,2})\.mp3$/i.exec(trimmedFile)
    : null;
  const match = dashMatch ?? bgMatch;
  if (!match) return null;

  const chapter = Number(match[1]);
  const verse = Number(match[2]);
  const maxVerse = CHAPTER_VERSE_COUNTS[chapter];
  if (!maxVerse || verse < 1 || verse > maxVerse) {
    return null;
  }

  const filename = `${chapter}-${verse}.mp3`;
  return {
    lang,
    chapter,
    verse,
    filename,
    key: `audio/${lang}/${filename}`,
  };
}

export type AskAddressStyle = 'partha' | 'friend';

export interface AskHistoryEntry {
  role: 'user' | 'assistant';
  text?: string;
  verseIds?: string[];
  archetype?:
    | 'outcome_fear'
    | 'heartbreak_grief'
    | 'anger_cooling'
    | 'career_confusion'
    | 'relationship_boundary'
    | 'self_doubt_failure'
    | 'burnout_reset'
    | 'guilt_healing'
    | 'devotion_calm'
    | 'inner_study';
  emotion?:
    | 'anxiety_fear'
    | 'grief_loss'
    | 'anger_hurt'
    | 'guilt_regret'
    | 'burnout_fatigue'
    | 'confusion_dilemma'
    | 'self_doubt_failure'
    | 'loneliness'
    | 'betrayal_hurt'
    | 'gratitude_contentment'
    | 'purpose_confusion'
    | 'pride_ego'
    | 'devotion_longing'
    | 'curiosity_study'
    | 'neutral';
  lens?: InterpretationLens;
}

export interface ParsedAskRequest {
  question: string;
  lang: SupportedLanguage;
  lens: InterpretationLens;
  addressStyle: AskAddressStyle;
  history: AskHistoryEntry[];
}

const VALID_LENSES = new Set<InterpretationLens>(['modern', 'advaita', 'bhakti']);
const VALID_EMOTIONS = new Set<string>([
  'anxiety_fear',
  'grief_loss',
  'anger_hurt',
  'guilt_regret',
  'burnout_fatigue',
  'confusion_dilemma',
  'self_doubt_failure',
  'loneliness',
  'betrayal_hurt',
  'gratitude_contentment',
  'purpose_confusion',
  'pride_ego',
  'devotion_longing',
  'curiosity_study',
  'neutral',
]);
const VALID_ARCHETYPES = new Set<string>([
  'outcome_fear',
  'heartbreak_grief',
  'anger_cooling',
  'career_confusion',
  'relationship_boundary',
  'self_doubt_failure',
  'burnout_reset',
  'guilt_healing',
  'devotion_calm',
  'inner_study',
]);

/**
 * Strictly validates and sanitizes POST /api/v1/ask payloads.
 * Caps question to 2-800 chars and history to 6 bounded turns.
 */
export function parseAskRequestBody(raw: unknown): { ok: true; data: ParsedAskRequest } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid request format.' };
  }
  const obj = raw as Record<string, unknown>;
  const rawQuestion = typeof obj.question === 'string' ? obj.question : '';
  const question = rawQuestion
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (question.length < 2 || question.length > 800) {
    return { ok: false, error: 'Question must be between 2 and 800 characters.' };
  }

  const lang = parseLanguageQuery(typeof obj.lang === 'string' ? obj.lang : 'en') ?? 'en';
  const lensRaw = typeof obj.lens === 'string' ? obj.lens.trim().toLowerCase() : 'modern';
  const lens: InterpretationLens = VALID_LENSES.has(lensRaw as InterpretationLens)
    ? (lensRaw as InterpretationLens)
    : 'modern';
  const addressStyle: AskAddressStyle = obj.addressStyle === 'friend' ? 'friend' : 'partha';

  const history: AskHistoryEntry[] = [];
  if (Array.isArray(obj.history)) {
    for (const item of obj.history.slice(-6)) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const h = item as Record<string, unknown>;
      const role = h.role === 'user' ? 'user' : h.role === 'assistant' ? 'assistant' : null;
      if (!role) continue;

      const entry: AskHistoryEntry = { role };
      if (typeof h.text === 'string') {
        entry.text = h.text
          .replace(/[\u0000-\u001F\u007F]/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 400);
      }
      if (Array.isArray(h.verseIds)) {
        const cleanIds: string[] = [];
        for (const vid of h.verseIds.slice(0, 6)) {
          if (typeof vid === 'string') {
            const norm = normalizeCanonicalVerseId(vid);
            if (norm && !cleanIds.includes(norm)) cleanIds.push(norm);
          }
        }
        if (cleanIds.length > 0) entry.verseIds = cleanIds;
      }
      if (typeof h.archetype === 'string' && VALID_ARCHETYPES.has(h.archetype)) {
        entry.archetype = h.archetype as AskHistoryEntry['archetype'];
      }
      if (typeof h.emotion === 'string' && VALID_EMOTIONS.has(h.emotion)) {
        entry.emotion = h.emotion as AskHistoryEntry['emotion'];
      }
      if (typeof h.lens === 'string' && VALID_LENSES.has(h.lens as InterpretationLens)) {
        entry.lens = h.lens as InterpretationLens;
      }
      history.push(entry);
    }
  }

  return {
    ok: true,
    data: { question, lang, lens, addressStyle, history },
  };
}


