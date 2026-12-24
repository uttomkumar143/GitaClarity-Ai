/**
 * Strictly on-device personal study metadata (notes per bookmarked verse,
 * daily mood check-ins, and evening reflection check-ins).
 * Zero external tracking, zero network uploads. Wiped completely by clearAllPersistedState().
 */

export const BOOKMARKS_NOTES_KEY = 'gitaclarity_bookmarks_v1';
export const MOOD_LOG_KEY = 'gitaclarity_mood_log_v1';
export const DAILY_CHECKIN_KEY = 'gitaclarity_daily_checkin_v1';

export interface BookmarkNoteEntry {
  verseId: string;
  note: string;
  updatedAt: string;
}

export interface MoodLogEntry {
  date: string; // YYYY-MM-DD
  mood: string;
  timestamp: string;
}

export interface DailyCheckInEntry {
  date: string; // YYYY-MM-DD
  reflection: string;
  verseId: string;
  timestamp: string;
}

const MAX_NOTES = 200;
const MAX_MOOD_LOGS = 90;
const MAX_CHECKINS = 90;

export function loadBookmarkNotes(): Record<string, BookmarkNoteEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_NOTES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, BookmarkNoteEntry> = {};
    for (const [k, v] of Object.entries(parsed).slice(0, MAX_NOTES)) {
      if (v && typeof v === 'object' && typeof (v as BookmarkNoteEntry).note === 'string') {
        out[k] = {
          verseId: k,
          note: (v as BookmarkNoteEntry).note.slice(0, 600),
          updatedAt: typeof (v as BookmarkNoteEntry).updatedAt === 'string' ? (v as BookmarkNoteEntry).updatedAt : '',
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveBookmarkNote(verseId: string, note: string): Record<string, BookmarkNoteEntry> {
  const current = loadBookmarkNotes();
  const clean = note.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 600);
  if (!clean) {
    delete current[verseId];
  } else {
    current[verseId] = {
      verseId,
      note: clean,
      updatedAt: new Date().toISOString(),
    };
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BOOKMARKS_NOTES_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage quota issues
    }
  }
  return current;
}

export function loadMoodLogs(): MoodLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MOOD_LOG_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is MoodLogEntry =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as MoodLogEntry).mood === 'string' &&
          typeof (x as MoodLogEntry).date === 'string'
      )
      .slice(-MAX_MOOD_LOGS);
  } catch {
    return [];
  }
}

export function logMood(mood: string): MoodLogEntry[] {
  const today = new Date().toISOString().slice(0, 10);
  const next = [...loadMoodLogs(), { date: today, mood: mood.slice(0, 40), timestamp: new Date().toISOString() }].slice(
    -MAX_MOOD_LOGS
  );
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MOOD_LOG_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}

export function loadDailyCheckIns(): DailyCheckInEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DAILY_CHECKIN_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is DailyCheckInEntry =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as DailyCheckInEntry).reflection === 'string'
      )
      .slice(-MAX_CHECKINS);
  } catch {
    return [];
  }
}

export function saveDailyCheckIn(verseId: string, reflection: string): DailyCheckInEntry[] {
  const clean = reflection.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 500);
  const current = loadDailyCheckIns();
  if (!clean) return current;
  const today = new Date().toISOString().slice(0, 10);
  const filtered = current.filter((c) => c.date !== today);
  const next = [
    ...filtered,
    { date: today, reflection: clean, verseId, timestamp: new Date().toISOString() },
  ].slice(-MAX_CHECKINS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DAILY_CHECKIN_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}
