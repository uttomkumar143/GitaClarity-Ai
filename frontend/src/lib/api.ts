import type {
  AdviceResult,
  CategoryId,
  Lang,
  PerspectiveId,
  VisualThemeKey,
} from './types';
import { localAnalyze, LOCAL_ENGINE_INFO } from './localEngine';

/**
 * API client for GitaClarity AI.
 *
 * Modes:
 *  - 'worker': calls /api/* (proxied to wrangler dev on :8787 in dev).
 *  - 'local':  built-in verified verse engine — works offline with zero config.
 *
 * In dev the Vite dev server proxies /api to http://127.0.0.1:8787. If the
 * worker is not running, requests fail and the client transparently falls back
 * to the local engine so `npm run dev` always works immediately.
 */

const WORKER_BASE = typeof import.meta.env.VITE_WORKER_URL === 'string'
  ? import.meta.env.VITE_WORKER_URL
  : '/api';

let cacheWorkerFail = false;

export interface AnalyzeRequest {
  category: CategoryId;
  situation: string;
  lang: Lang;
  perspective: PerspectiveId;
  chainedCategory?: CategoryId;
}

export interface AnalyzeResponse {
  ok: true;
  result: AdviceResult;
  worker?: string;
}

export interface VisualizeRequest {
  shlokaId: string;
  category: CategoryId;
}

export interface VisualizeResponse {
  ok: true;
  theme: VisualThemeKey;
  caption: { en: string; bn: string };
  shlokaId: string;
}

export interface NodesResponse {
  ok: true;
  nodes: Array<{
    id: string;
    label: { en: string; bn: string };
    kind: string;
    x: number;
    y: number;
    linksTo: string[];
    shlokaId?: string;
    hasAdvice: boolean;
  }>;
}

export interface ShlokaResponse {
  ok: true;
  shloka: {
    id: string;
    chapter: number;
    verse: number;
    sanskrit: string;
    transliteration: string;
    meaning: { en: string; bn: string };
    tags: string[];
  };
}

export interface DilemmaResponse {
  ok: true;
  dilemma: {
    id: string;
    dateKey: string;
    title: { en: string; bn: string };
    scenario: { en: string; bn: string };
    choices: Array<{
      id: string;
      tone: string;
      text: { en: string; bn: string };
      consequence: { en: string; bn: string };
      shlokaId: string;
    }>;
  };
}

export interface HealthResponse {
  ok: true;
  engines: { local: string; worker: boolean };
}

export function engineInfo() {
  return LOCAL_ENGINE_INFO;
}

export async function analyze(req: AnalyzeRequest): Promise<AnalyzeResponse> {
  if (!cacheWorkerFail) {
    try {
      const res = await fetch(`${WORKER_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = (await res.json()) as { result: AdviceResult };
        return { ok: true, result: data.result, worker: WORKER_BASE };
      }
    } catch {
      // fall through to local
    }
    cacheWorkerFail = true;
  }

  const result = localAnalyze(req);
  return { ok: true, result, worker: 'local' };
}

export async function visualize(req: VisualizeRequest): Promise<VisualizeResponse> {
  if (!cacheWorkerFail) {
    try {
      const res = await fetch(`${WORKER_BASE}/visualize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        return (await res.json()) as VisualizeResponse;
      }
    } catch {
      // fall through
    }
    cacheWorkerFail = true;
  }

  const { localVisualFor } = await import('./localEngine');
  const out = localVisualFor(req);
  if (!out) {
    throw new Error('No visual available for that shloka.');
  }
  return { ok: true, theme: out.theme, caption: out.caption, shlokaId: req.shlokaId };
}

export async function getNodes(): Promise<NodesResponse> {
  if (!cacheWorkerFail) {
    try {
      const res = await fetch(`${WORKER_BASE}/nodes`, { signal: AbortSignal.timeout(5000) });
      if (res.ok) return (await res.json()) as NodesResponse;
    } catch {
      // fall through
    }
    cacheWorkerFail = true;
  }
  return { ok: true, nodes: [] };
}

export async function getShloka(id: string): Promise<ShlokaResponse> {
  if (!cacheWorkerFail) {
    try {
      const res = await fetch(`${WORKER_BASE}/shlokas/${encodeURIComponent(id)}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) return (await res.json()) as ShlokaResponse;
    } catch {
      // fall through
    }
    cacheWorkerFail = true;
  }
  const { localShloka } = await import('./localEngine');
  const shloka = localShloka(id);
  if (!shloka) throw new Error('Shloka not found.');
  return {
    ok: true,
    shloka: {
      id: shloka.id,
      chapter: shloka.chapter,
      verse: shloka.verse,
      sanskrit: shloka.sanskrit,
      transliteration: shloka.transliteration,
      meaning: shloka.meaning,
      tags: shloka.tags,
    },
  };
}

export async function getDilemma(): Promise<DilemmaResponse> {
  if (!cacheWorkerFail) {
    try {
      const res = await fetch(`${WORKER_BASE}/dilemma/today`, { signal: AbortSignal.timeout(5000) });
      if (res.ok) return (await res.json()) as DilemmaResponse;
    } catch {
      // fall through
    }
    cacheWorkerFail = true;
  }
  const { localDilemma } = await import('./localEngine');
  const d = localDilemma();
  return {
    ok: true,
    dilemma: {
      id: d.id,
      dateKey: d.dateKey,
      title: d.title,
      scenario: d.scenario,
      choices: d.choices.map((c) => ({
        id: c.id,
        tone: c.tone,
        text: c.text,
        consequence: c.consequence,
        shlokaId: c.shlokaId,
      })),
    },
  };
}

export async function health(): Promise<HealthResponse> {
  let workerOk = false;
  if (!cacheWorkerFail) {
    try {
      const res = await fetch(`${WORKER_BASE}/health`, { signal: AbortSignal.timeout(3000) });
      workerOk = res.ok;
    } catch {
      workerOk = false;
    }
  }
  return {
    ok: true,
    engines: { local: LOCAL_ENGINE_INFO.engine, worker: workerOk },
  };
}