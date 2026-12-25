/**
 * Local-only Swadhyaya Journal & Dhyana session storage with mandatory
 * pre-save Safety Shield screening (Tier 1 / Tier 1B crisis text is NEVER persisted).
 */
import { isValidCanonicalVerseId } from '../core/gitaIntelligence';
import { evaluateSafetyShield, type SafetyShieldResult } from '../core/safetyShield';
import type { Language } from '../types/gita';

export const SWADHYAYA_JOURNAL_STORAGE_KEY = 'gitaclarity_journal_v1';
export const DHYANA_SESSIONS_STORAGE_KEY = 'gitaclarity_dhyana_sessions_v1';

export type DhyanaModeId = 'advaita_witness' | 'bhakti_remembrance' | 'modern_grounding';

export const DHYANA_CANONICAL_VERSE_IDS = [
  'BG-6.5',
  'BG-6.11',
  'BG-6.12',
  'BG-6.13',
  'BG-6.14',
  'BG-6.17',
  'BG-6.25',
  'BG-6.26',
  'BG-6.35',
  'BG-9.22',
  'BG-12.8',
] as const;

export interface SwadhyayaJournalEntry {
  id: string;
  prompt: string;
  text: string;
  linkedVerseId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DhyanaSessionRecord {
  id: string;
  mode: DhyanaModeId;
  durationMin: number;
  completedAt: string;
}

export interface SaveJournalResult {
  ok: boolean;
  safety: SafetyShieldResult;
  entries: SwadhyayaJournalEntry[];
  entry: SwadhyayaJournalEntry | null;
}

const MAX_JOURNAL_ENTRIES = 200;
const MAX_DHYANA_SESSIONS = 120;

export function normalizeLinkedVerseRef(raw: string): string | undefined {
  const trimmed = (raw || '').trim().toUpperCase();
  if (!trimmed) return undefined;
  const candidate = trimmed.startsWith('BG-')
    ? trimmed
    : /^(\d+)[.:](\d+)$/.test(trimmed)
      ? `BG-${trimmed.replace(':', '.')}`
      : trimmed;
  return isValidCanonicalVerseId(candidate) ? candidate : undefined;
}

export function loadSwadhyayaEntries(): SwadhyayaJournalEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SWADHYAYA_JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is SwadhyayaJournalEntry =>
          Boolean(e) &&
          typeof e === 'object' &&
          typeof (e as SwadhyayaJournalEntry).id === 'string' &&
          typeof (e as SwadhyayaJournalEntry).text === 'string'
      )
      .slice(0, MAX_JOURNAL_ENTRIES);
  } catch {
    return [];
  }
}

function persistSwadhyayaEntries(entries: SwadhyayaJournalEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SWADHYAYA_JOURNAL_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_JOURNAL_ENTRIES))
    );
  } catch {
    // Gracefully skip if device storage is restricted
  }
}

/**
 * Screens text with the unified Safety Shield BEFORE writing anything.
 * Tier 1 / Tier 1B crisis, self-harm, abuse, violence, or medical emergency text
 * is immediately rejected with zero persistence.
 */
export function saveSwadhyayaEntry(input: {
  id?: string;
  prompt?: string;
  text: string;
  linkedVerseRef?: string;
}): SaveJournalResult {
  const cleanText = (input.text || '').trim().slice(0, 4000);
  const cleanPrompt = (input.prompt || '').trim().slice(0, 300);
  const current = loadSwadhyayaEntries();

  const safety = evaluateSafetyShield(`${cleanPrompt}\n${cleanText}`);
  if (safety.triggered) {
    return { ok: false, safety, entries: current, entry: null };
  }

  if (!cleanText) {
    return { ok: false, safety, entries: current, entry: null };
  }

  const now = new Date().toISOString();
  const linkedVerseId = input.linkedVerseRef
    ? normalizeLinkedVerseRef(input.linkedVerseRef)
    : undefined;

  let saved: SwadhyayaJournalEntry;
  let next: SwadhyayaJournalEntry[];

  if (input.id && current.some((e) => e.id === input.id)) {
    next = current.map((e) => {
      if (e.id !== input.id) return e;
      saved = {
        ...e,
        prompt: cleanPrompt || e.prompt,
        text: cleanText,
        linkedVerseId,
        updatedAt: now,
      };
      return saved;
    });
    saved = next.find((e) => e.id === input.id)!;
  } else {
    saved = {
      id: `sw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      prompt: cleanPrompt,
      text: cleanText,
      linkedVerseId,
      createdAt: now,
      updatedAt: now,
    };
    next = [saved, ...current].slice(0, MAX_JOURNAL_ENTRIES);
  }

  persistSwadhyayaEntries(next);
  return { ok: true, safety, entries: next, entry: saved };
}

export function deleteSwadhyayaEntry(id: string): SwadhyayaJournalEntry[] {
  const next = loadSwadhyayaEntries().filter((e) => e.id !== id);
  persistSwadhyayaEntries(next);
  return next;
}

export function loadDhyanaSessions(): DhyanaSessionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DHYANA_SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (s): s is DhyanaSessionRecord =>
          Boolean(s) &&
          typeof s === 'object' &&
          typeof (s as DhyanaSessionRecord).id === 'string' &&
          typeof (s as DhyanaSessionRecord).durationMin === 'number'
      )
      .slice(0, MAX_DHYANA_SESSIONS);
  } catch {
    return [];
  }
}

export function saveDhyanaSession(
  mode: DhyanaModeId,
  durationMin: number
): DhyanaSessionRecord[] {
  const current = loadDhyanaSessions();
  const record: DhyanaSessionRecord = {
    id: `dh-${Date.now()}`,
    mode,
    durationMin: Math.max(1, Math.min(60, Math.round(durationMin))),
    completedAt: new Date().toISOString(),
  };
  const next = [record, ...current].slice(0, MAX_DHYANA_SESSIONS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DHYANA_SESSIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  }
  return next;
}

export function formatJournalExportText(
  entries: SwadhyayaJournalEntry[],
  lang: Language
): string {
  const title =
    lang === 'bn'
      ? 'GitaClarity AI — ব্যক্তিগত স্বাধ্যায় জার্নাল'
      : lang === 'hi'
        ? 'GitaClarity AI — व्यक्तिगत स्वाध्याय जर्नल'
        : 'GitaClarity AI — Personal Swadhyaya Journal';
  const lines: string[] = [title, '═'.repeat(42), ''];
  for (const e of entries) {
    lines.push(e.createdAt.slice(0, 10) + (e.linkedVerseId ? ` · ${e.linkedVerseId}` : ''));
    if (e.prompt) lines.push(`> ${e.prompt}`);
    lines.push(e.text, '', '─'.repeat(30), '');
  }
  return lines.join('\n');
}

export function formatJournalBackupPayload(entries: SwadhyayaJournalEntry[]): string {
  return JSON.stringify(
    {
      format: 'gitaclarity-swadhyaya-backup-v1',
      exportedAt: new Date().toISOString(),
      entries,
    },
    null,
    2
  );
}
