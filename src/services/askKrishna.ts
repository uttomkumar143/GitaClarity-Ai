import {
  runAskKrishnaEngine,
  type AskHistoryTurn,
  type AskKrishnaResponse,
  type AuthoritativeVerse,
  type ResponseDepth,
} from '../core/gitaIntelligence';
import type { AddressStyle, InterpretationLens } from '../core/discourseTemplates';
import { containsAnyCrisisSignal } from '../core/safetyShield';
import type { SemanticIndexData } from '../data/semanticIndex';
import { resolveApiBaseUrl } from './knowledgeSync';
import type { Language, VerseRecord } from '../types/gita';

export const ASK_HISTORY_STORAGE_KEY = 'gitaclarity_ask_history_v1';
export const ASK_DEPTH_STORAGE_KEY = 'gitaclarity_ask_depth_v1';
const MAX_THREADS = 20;
const MAX_MESSAGES_PER_THREAD = 40;
const MAX_HISTORY_TURNS = 10;

export type AskFeedbackRating = 'helpful' | 'inaccurate' | 'suggestion';

export interface AskChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  response?: AskKrishnaResponse;
  feedbackRating?: AskFeedbackRating;
}

export interface AskChatThread {
  id: string;
  title: string;
  updatedAt: string;
  pinned?: boolean;
  messages: AskChatMessage[];
}

export function formatThreadAsText(thread: AskChatThread, lang: Language): string {
  const header =
    lang === 'bn'
      ? `পার্থসারথি সংবাদ — ${thread.title}\n`
      : lang === 'hi'
        ? `पार्थसारथी संवाद — ${thread.title}\n`
        : `Ask Shri Krishna — ${thread.title}\n`;
  const lines: string[] = [header, '─'.repeat(42), ''];
  for (const m of thread.messages) {
    if (m.role === 'user') {
      const label = lang === 'bn' ? 'প্রশ্ন' : lang === 'hi' ? 'प्रश्न' : 'Question';
      lines.push(`**${label}:** ${m.text}`, '');
    } else if (m.response) {
      const r = m.response;
      lines.push(r.opening);
      if (r.simpleSummary) lines.push('', r.simpleSummary);
      if (r.exampleStory) lines.push('', r.exampleStory);
      if (r.storyParable) lines.push('', r.storyParable);
      if (r.insight) lines.push('', r.insight);
      if (r.verses.length > 0) {
        lines.push('');
        for (const v of r.verses.slice(0, 2)) {
          lines.push(`> ${v.sanskrit}`, `> ${v.meaning}`, `> — ${v.chapter}.${v.verse} (${v.speakerLabel})`, '');
        }
      }
      if (r.steps.length > 0) {
        lines.push(lang === 'bn' ? 'আজকের অনুশীলন:' : lang === 'hi' ? 'आज के अभ्यास:' : 'Today’s practices:');
        r.steps.forEach((st, i) => lines.push(`${i + 1}. ${st}`));
        lines.push('');
      }
      lines.push('─'.repeat(28), '');
    }
  }
  lines.push(
    lang === 'bn'
      ? 'GitaClarity AI · ৭০০টি প্রামাণিক শ্লোকের আলোকে'
      : lang === 'hi'
        ? 'GitaClarity AI · 700 प्रमाणित श्लोकों के प्रकाश में'
        : 'GitaClarity AI · Rooted in the 700 verified verses of the Bhagavad Gita'
  );
  return lines.join('\n');
}

let cachedSemanticIndexPromise: Promise<SemanticIndexData> | null = null;

export async function loadSemanticIndexLazy(): Promise<SemanticIndexData> {
  if (!cachedSemanticIndexPromise) {
    cachedSemanticIndexPromise = import('../data/semanticIndex.json').then(
      (mod) => (mod.default ?? mod) as SemanticIndexData
    );
  }
  return cachedSemanticIndexPromise;
}

function toAuthoritativeVerse(v: VerseRecord): AuthoritativeVerse {
  return {
    id: v.id,
    chapter: v.chapter,
    verse: v.verse,
    sanskrit: v.sanskrit,
    transliteration: v.transliteration,
    translation: v.translation,
    context: v.context,
    whyThisVerse: v.whyThisVerse,
    whatItDoesNotMean: v.whatItDoesNotMean,
    interpretations: v.interpretations,
    topics: v.topics,
    sourceAttribution: v.sourceAttribution,
  };
}

/**
 * Executes Ask Shri Krishna: tries the verified remote endpoint when configured,
 * and smoothly runs the identical shared intelligence core on-device when unavailable.
 */
export async function askKrishna(
  params: {
    question: string;
    lang: Language;
    lens: InterpretationLens;
    addressStyle: AddressStyle;
    depth?: ResponseDepth;
    history: AskHistoryTurn[];
    verses: VerseRecord[];
  },
  options?: { signal?: AbortSignal; forceOffline?: boolean; baseUrl?: string | null }
): Promise<AskKrishnaResponse> {
  const depth: ResponseDepth = params.depth ?? 'full';
  const baseUrl = options?.forceOffline
    ? null
    : options?.baseUrl !== undefined
      ? options.baseUrl
      : resolveApiBaseUrl();

  if (baseUrl) {
    try {
      const controller = new AbortController();
      const timeout = globalThis.setTimeout(() => controller.abort(), 8000);
      const onExternalAbort = () => controller.abort();
      options?.signal?.addEventListener('abort', onExternalAbort, { once: true });

      try {
        const res = await fetch(`${baseUrl}/api/v1/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            question: params.question,
            lang: params.lang,
            lens: params.lens,
            addressStyle: params.addressStyle,
            depth,
            history: params.history.slice(-MAX_HISTORY_TURNS),
          }),
          signal: controller.signal,
        });

        if (res.ok) {
          const data = (await res.json()) as AskKrishnaResponse;
          if (data && data.ok === true && Array.isArray(data.verses)) {
            return data;
          }
        }
      } finally {
        globalThis.clearTimeout(timeout);
        options?.signal?.removeEventListener('abort', onExternalAbort);
      }
    } catch (err) {
      if (options?.signal?.aborted) {
        throw err;
      }
      // Network unreachable — continue seamlessly on-device below
    }
  }

  if (options?.signal?.aborted) {
    throw new DOMException('Request aborted', 'AbortError');
  }

  const index = await loadSemanticIndexLazy();
  const verseById = new Map<string, AuthoritativeVerse>();
  for (const v of params.verses) {
    if (v.status === 'PUBLISHED') {
      verseById.set(v.id, toAuthoritativeVerse(v));
    }
  }

  return runAskKrishnaEngine(
    {
      question: params.question,
      lang: params.lang,
      lens: params.lens,
      addressStyle: params.addressStyle,
      depth,
      history: params.history.slice(-MAX_HISTORY_TURNS),
    },
    index,
    async (ids: string[]) => {
      const out = new Map<string, AuthoritativeVerse>();
      for (const id of ids) {
        const found = verseById.get(id);
        if (found) out.set(id, found);
      }
      return out;
    }
  );
}

/**
 * Submits anonymous quality feedback or topic suggestion without storing PII or crisis text.
 * Gracefully returns `{ ok: true, savedRemote: false }` when offline.
 */
export async function submitAskFeedback(params: {
  rating: AskFeedbackRating;
  lang: Language;
  lens: InterpretationLens;
  topVerseIds?: string[];
  note?: string;
  queryText?: string;
}): Promise<{ ok: boolean; savedRemote: boolean; noteRedacted?: boolean }> {
  const rawNote = (params.note ?? '').trim().slice(0, 300);
  const rawQuery = (params.queryText ?? '').trim().slice(0, 400);
  const noteHasCrisis = rawNote ? containsAnyCrisisSignal(rawNote) : false;
  const queryHasCrisis = rawQuery ? containsAnyCrisisSignal(rawQuery) : false;
  const safeNote = noteHasCrisis ? '' : rawNote;
  const safeQuery = queryHasCrisis ? '' : rawQuery;

  const baseUrl = resolveApiBaseUrl();
  if (!baseUrl) {
    return { ok: true, savedRemote: false, noteRedacted: noteHasCrisis };
  }

  try {
    const controller = new AbortController();
    const timeout = globalThis.setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(`${baseUrl}/api/v1/ask/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          rating: params.rating,
          lang: params.lang,
          lens: params.lens,
          topVerseIds: (params.topVerseIds ?? []).slice(0, 5),
          note: safeNote,
          queryText: safeQuery,
        }),
        signal: controller.signal,
      });
      if (res.ok) {
        return { ok: true, savedRemote: true, noteRedacted: noteHasCrisis };
      }
      return { ok: false, savedRemote: false, noteRedacted: noteHasCrisis };
    } finally {
      globalThis.clearTimeout(timeout);
    }
  } catch {
    return { ok: true, savedRemote: false, noteRedacted: noteHasCrisis };
  }
}

export function loadAskDepth(): ResponseDepth {
  if (typeof window === 'undefined') return 'full';
  try {
    const v = window.localStorage.getItem(ASK_DEPTH_STORAGE_KEY);
    if (v === 'concise' || v === 'full' || v === 'detailed') return v;
    return 'full';
  } catch {
    return 'full';
  }
}

export function saveAskDepth(depth: ResponseDepth): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ASK_DEPTH_STORAGE_KEY, depth);
  } catch {
    // Gracefully skip if device storage is restricted
  }
}

export function loadAskThreads(): AskChatThread[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ASK_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (t): t is AskChatThread =>
          Boolean(t) &&
          typeof t === 'object' &&
          typeof (t as AskChatThread).id === 'string' &&
          Array.isArray((t as AskChatThread).messages)
      )
      .slice(0, MAX_THREADS)
      .map((t) => ({
        ...t,
        messages: t.messages.slice(-MAX_MESSAGES_PER_THREAD),
      }));
  } catch {
    return [];
  }
}

export function saveAskThreads(threads: AskChatThread[]): void {
  if (typeof window === 'undefined') return;
  try {
    const bounded = threads.slice(0, MAX_THREADS).map((t) => ({
      ...t,
      messages: t.messages.slice(-MAX_MESSAGES_PER_THREAD),
    }));
    window.localStorage.setItem(ASK_HISTORY_STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // Gracefully skip persistence if device storage is restricted
  }
}

export function clearAskHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ASK_HISTORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
