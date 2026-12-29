import {
  runAskKrishnaEngine,
  type AskHistoryTurn,
  type AskKrishnaResponse,
  type AuthoritativeVerse,
  type ResponseDepth,
} from '../core/gitaIntelligence';
import type { AddressStyle, InterpretationLens } from '../core/discourseTemplates';
import {
  containsAnyCrisisSignal,
  evaluateSafetyShield,
  getCompassionateTier1Message,
} from '../core/safetyShield';
import type { SemanticIndexData } from '../data/semanticIndex';
import { resolveApiBaseUrl } from './knowledgeSync';
import type { Language, VerseRecord } from '../types/gita';

export const ASK_HISTORY_STORAGE_KEY = 'gitaclarity_ask_history_v1';
export const ASK_DEPTH_STORAGE_KEY = 'gitaclarity_ask_depth_v1';
const MAX_THREADS = 20;
const MAX_MESSAGES_PER_THREAD = 40;
const MAX_HISTORY_TURNS = 20;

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
let cachedExpansionPromise: Promise<{
  extraPlaybooks: typeof import('../core/knowledgeExpansion').EXTRA_PLAYBOOKS;
  extraLexicon: typeof import('../core/knowledgeExpansion').EXTRA_TRANSLITERATION_LEXICON;
}> | null = null;

export async function loadSemanticIndexLazy(): Promise<SemanticIndexData> {
  if (!cachedSemanticIndexPromise) {
    cachedSemanticIndexPromise = import('../data/semanticIndex.json').then(
      (mod) => (mod.default ?? mod) as SemanticIndexData
    );
  }
  return cachedSemanticIndexPromise;
}

export async function loadKnowledgeExpansionLazy() {
  if (!cachedExpansionPromise) {
    cachedExpansionPromise = import('../core/knowledgeExpansion').then((mod) => ({
      extraPlaybooks: mod.EXTRA_PLAYBOOKS,
      extraLexicon: mod.EXTRA_TRANSLITERATION_LEXICON,
    }));
  }
  return cachedExpansionPromise;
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
  // CRITICAL SAFETY INVARIANT (F-02): evaluate crisis shield BEFORE any network request
  const localSafety = evaluateSafetyShield(params.question);
  if (localSafety.triggered) {
    return {
      ok: true,
      corpusVersion: '2026.12.v9',
      safetyTriggered: true,
      safetyTier: localSafety.tier,
      safetyCategory: localSafety.category,
      tier2Banner: null,
      injectionBlocked: false,
      outOfScope: false,
      outOfScopeCategory: null,
      lowConfidence: false,
      clarifySuggestions: [],
      lang: params.lang,
      lens: params.lens,
      addressStyle: params.addressStyle,
      depth,
      emotion: 'neutral',
      intent: 'new_question',
      archetype: 'inner_study',
      opening: getCompassionateTier1Message(params.lang, localSafety.category, localSafety.context),
      insight: '',
      companionInsight: null,
      guardrail: null,
      comparison: null,
      doubtCard: null,
      atlasCard: null,
      glossaryHighlights: [],
      simpleSummary: null,
      exampleStory: null,
      storyParable: null,
      steps: [],
      sankalpaSuggestion: null,
      reflectionQuestions: [],
      verses: [],
      relatedVerseIds: [],
      followUpSuggestions: [],
    };
  }

  // Strip any crisis text out of prior turns before sending over the network or processing locally
  const sanitizedHistory = params.history
    .slice(-MAX_HISTORY_TURNS)
    .filter((turn) => !(turn.role === 'user' && turn.text && containsAnyCrisisSignal(turn.text)));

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
            history: sanitizedHistory,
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

  const [index, expansion] = await Promise.all([
    loadSemanticIndexLazy(),
    loadKnowledgeExpansionLazy(),
  ]);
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
      history: sanitizedHistory,
    },
    index,
    async (ids: string[]) => {
      const out = new Map<string, AuthoritativeVerse>();
      for (const id of ids) {
        const found = verseById.get(id);
        if (found) out.set(id, found);
      }
      return out;
    },
    expansion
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
    let scrubbedAny = false;
    const cleaned = parsed
      .filter(
        (t): t is AskChatThread =>
          Boolean(t) &&
          typeof t === 'object' &&
          typeof (t as AskChatThread).id === 'string' &&
          Array.isArray((t as AskChatThread).messages)
      )
      .slice(0, MAX_THREADS)
      .map((t) => {
        const filteredMessages = t.messages
          .slice(-MAX_MESSAGES_PER_THREAD)
          .filter((m) => {
            if (m?.role === 'user' && typeof m.text === 'string' && evaluateSafetyShield(m.text).triggered) {
              scrubbedAny = true;
              return false;
            }
            if (m?.role === 'assistant' && m.response?.safetyTriggered) {
              scrubbedAny = true;
              return false;
            }
            return true;
          });
        const nextTitle =
          typeof t.title === 'string' && evaluateSafetyShield(t.title).triggered
            ? ''
            : t.title;
        if (nextTitle !== t.title) scrubbedAny = true;
        return {
          ...t,
          title: nextTitle,
          messages: filteredMessages,
        };
      })
      .filter((t) => t.messages.length > 0);
    if (scrubbedAny) {
      try {
        window.localStorage.setItem(ASK_HISTORY_STORAGE_KEY, JSON.stringify(cleaned));
      } catch {
        // Gracefully skip if device storage is restricted
      }
    }
    return cleaned;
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
