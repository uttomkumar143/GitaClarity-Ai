import {
  runAskKrishnaEngine,
  type AskHistoryTurn,
  type AskKrishnaResponse,
  type AuthoritativeVerse,
} from '../core/gitaIntelligence';
import type { AddressStyle, InterpretationLens } from '../core/discourseTemplates';
import type { SemanticIndexData } from '../data/semanticIndex';
import { resolveApiBaseUrl } from './knowledgeSync';
import type { Language, VerseRecord } from '../types/gita';

export const ASK_HISTORY_STORAGE_KEY = 'gitaclarity_ask_history_v1';
const MAX_THREADS = 20;
const MAX_MESSAGES_PER_THREAD = 40;

export interface AskChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  response?: AskKrishnaResponse;
}

export interface AskChatThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: AskChatMessage[];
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
 * and smoothly runs the identical shared intelligence core offline when unavailable.
 */
export async function askKrishna(
  params: {
    question: string;
    lang: Language;
    lens: InterpretationLens;
    addressStyle: AddressStyle;
    history: AskHistoryTurn[];
    verses: VerseRecord[];
  },
  options?: { signal?: AbortSignal; forceOffline?: boolean; baseUrl?: string | null }
): Promise<AskKrishnaResponse> {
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
            history: params.history.slice(-6),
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
      history: params.history.slice(-6),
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
