import { CORPUS_VERSION } from '../data/chapters';
import type { AppPersistedState } from '../types/gita';
import { validateBackupShape as validateImportedBackup } from './checksum';

const STORAGE_KEY = 'gitaclarity_state_v5';

export const APP_STORAGE_KEYS = [
  STORAGE_KEY,
  'gitaclarity_ambience_v1',
  'gitaclarity_knowledge_overlay_v1',
  'gitaclarity_ask_history_v1',
  'gitaclarity_ask_depth_v1',
  'gitaclarity_bookmarks_v1',
  'gitaclarity_mood_log_v1',
  'gitaclarity_daily_checkin_v1',
  'gitaclarity_journal_v1',
  'gitaclarity_dhyana_sessions_v1',
] as const;

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialState(): AppPersistedState {
  const today = getTodayIsoDate();
  return {
    readVerseIds: ['BG-2.47'],
    savedVerseIds: ['BG-2.47', 'BG-6.26'],
    lastReadVerseId: 'BG-2.47',
    daysActive: [today],
    decisions: [],
    actionTasks: [
      {
        id: 'seed-task-1',
        title: 'Take a quiet 60-second breath before replying to your hardest message today',
        duration: '1 min',
        priority: 'high',
        completed: false,
        createdAt: new Date().toISOString(),
        sourceVerseId: 'BG-12.15',
      },
      {
        id: 'seed-task-2',
        title: 'Write down one thing within your control and one thing to let go',
        duration: '5 min',
        priority: 'medium',
        completed: false,
        createdAt: new Date().toISOString(),
        sourceVerseId: 'BG-2.47',
      },
    ],
    journalEntries: [],
    contentReports: [],
    settings: {
      language: 'en',
      theme: 'dark',
      showDaysActive: true,
      gentleSound: false,
      defaultLens: 'modern',
    },
    corpusVersion: CORPUS_VERSION,
  };
}

export function loadPersistedState(): AppPersistedState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const validated = validateImportedBackup(parsed);
    if (!validated) return createInitialState();

    // Ensure today is logged in daysActive (no-guilt tracker)
    const today = getTodayIsoDate();
    if (!validated.daysActive.includes(today)) {
      validated.daysActive = [...validated.daysActive, today].slice(-365);
    }
    return validated;
  } catch {
    return createInitialState();
  }
}

export function savePersistedState(state: AppPersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or blocked — fail gracefully without crashing UI
  }
}

export function clearAllPersistedState(): AppPersistedState {
  if (typeof window !== 'undefined') {
    try {
      for (const key of APP_STORAGE_KEYS) {
        window.localStorage.removeItem(key);
      }
      if (typeof window.sessionStorage !== 'undefined') {
        const toRemove: string[] = [];
        for (let i = 0; i < window.sessionStorage.length; i++) {
          const k = window.sessionStorage.key(i);
          if (k && k.startsWith('gitaclarity_')) toRemove.push(k);
        }
        for (const k of toRemove) window.sessionStorage.removeItem(k);
      }
    } catch {
      // Ignore storage error
    }
  }
  const fresh = createInitialState();
  fresh.readVerseIds = [];
  fresh.savedVerseIds = [];
  fresh.daysActive = [];
  fresh.lastReadVerseId = 'BG-2.47';
  fresh.actionTasks = [];
  fresh.decisions = [];
  fresh.journalEntries = [];
  fresh.contentReports = [];
  return fresh;
}

export async function clearAppCachesAsync(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const keys = await window.caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('gitaclarity-'))
        .map((k) => window.caches.delete(k))
    );
  } catch {
    // Ignore cache API restrictions
  }
}

export function exportStateAsJson(state: AppPersistedState): void {
  let askChats: unknown = [];
  let askDepth: string = 'full';
  let bookmarkNotes: unknown = {};
  let moodLogs: unknown = [];
  let dailyCheckIns: unknown = [];
  if (typeof window !== 'undefined') {
    try {
      askChats = JSON.parse(window.localStorage.getItem('gitaclarity_ask_history_v1') || '[]');
      askDepth = window.localStorage.getItem('gitaclarity_ask_depth_v1') || 'full';
      bookmarkNotes = JSON.parse(window.localStorage.getItem('gitaclarity_bookmarks_v1') || '{}');
      moodLogs = JSON.parse(window.localStorage.getItem('gitaclarity_mood_log_v1') || '[]');
      dailyCheckIns = JSON.parse(window.localStorage.getItem('gitaclarity_daily_checkin_v1') || '[]');
    } catch {
      // Keep safe defaults
    }
  }
  const payload = JSON.stringify(
    { ...state, askChats, askDepth, bookmarkNotes, moodLogs, dailyCheckIns },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gitaclarity-backup-${getTodayIsoDate()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
