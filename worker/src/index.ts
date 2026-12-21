import { Hono } from 'hono';
import { z } from 'zod';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';

/**
 * GitaClarity AI Worker — Hono on Cloudflare.
 *
 * Environment bindings (see wrangler.toml):
 *   DB        — D1 database (shlokas, memory_nodes, daily_dilemmas)
 *   ASSETS    — R2 bucket (wisdom-card images / exported cards)
 *   KVF       — KV namespace (short-lived cache)
 *   GEMINI_API_KEY — optional live Gemini key for AI generation
 *
 * Zero-Hallucination rule (enforced in /api/analyze):
 *   The worker only ever returns verse IDs drawn from D1 rows it fetched
 *   in the same request. The system prompt passed to any generative model
 *   is explicit: choose selected_shloka_id ONLY from the provided context
 *   rows. The worker then validates the returned id against those rows
 *   before responding.
 */

type Bindings = {
  DB: D1Database;
  ASSETS: R2Bucket;
  KVF: KVNamespace;
  GEMINI_API_KEY?: string;
};

/* ---------- schemas ---------- */

const AnalyzeSchema = z.object({
  category: z.string().min(1),
  situation: z.string().min(3).max(3000),
  lang: z.enum(['en', 'bn']),
  perspective: z.enum(['modern', 'advaita', 'bhakti']),
  chainedCategory: z.string().optional(),
});

const VisualizeSchema = z.object({
  shlokaId: z.string().min(1),
  category: z.string().min(1),
});

/* ---------- zero-hallucination system prompt ---------- */

/**
 * Strict system prompt injected into any generative call. It binds the
 * model to the exact verse rows the worker fetched from D1 — it may not
 * invent a verse, invent a number, or return an id absent from context.
 */
function buildZeroHallucinationPrompt(
  shlokas: Array<{ id: string; chapter: number; verse: number; sanskrit: string; tags: string[] }>,
): string {
  const verseList = shlokas
    .map((s) => `- ${s.id} (${s.chapter}.${s.verse}): ${s.sanskrit.slice(0, 80).replace(/\s+/g, ' ')} [tags: ${s.tags.join(', ')}]`)
    .join('\n');

  return `You are the GitaClarity analyzer. STRICT ZERO-HALLUCINATION RULE:

You must select exactly one verse from the CONTEXT VERSES below and return its exact id as "selected_shloka_id".
You must NOT invent verse numbers, chapter numbers, Sanskrit text, or any verse id not present in CONTEXT VERSES.
If none of the context verses is relevant, choose the closest match among them — never create a new one.
Perspective is one of: modern, advaita, bhakti.

CONTEXT VERSES (these are the ONLY ids allowed as selected_shloka_id):
${verseList}

Return JSON only, matching the AdviceResult schema, with selected_shloka_id taken verbatim from CONTEXT VERSES.`;
}

/* ---------- local fallback generation (worker-side, no API key needed) ---------- */

const TAGS_KEYWORDS: Record<string, string[]> = {
  indecision: ['decide', 'decision', 'choose', 'choice', 'stuck', 'confused', 'paralysis', 'সিদ্ধান্ত', 'দ্বিধা'],
  anger: ['angry', 'anger', 'rage', 'irritated', 'snapped', 'ক্রোধ', 'রাগ', 'বিরক্ত'],
  fear: ['fear', 'afraid', 'scared', 'anxious', 'worry', 'panic', 'ভয়', 'উদ্বেগ'],
  relationship: ['relationship', 'partner', 'friend', 'family', 'বন্ধু', 'পরিবার', 'সম্পর্ক'],
  focus: ['focus', 'distract', 'procrastinate', 'phone', 'attention', 'মনোযোগ', 'মোবাইল'],
  career: ['career', 'job', 'work', 'boss', 'promotion', 'কাজ', 'ক্যারিয়ার', 'চাকরি'],
};

function detectCategory(situation: string): string {
  const lower = situation.toLowerCase();
  let best = 'indecision';
  let bestScore = 0;
  for (const [cat, kws] of Object.entries(TAGS_KEYWORDS)) {
    const score = kws.filter((kw) => lower.includes(kw.toLowerCase())).length;
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }
  return best;
}

function deterministicAdvice({
  shlokas,
  category,
  situation,
  lang,
  perspective,
}: {
  shlokas: any[];
  category: string;
  situation: string;
  lang: string;
  perspective: string;
}) {
  const pool =
    shlokas.filter((s: any) => s.tags && s.tags.includes(category)).length > 0
      ? shlokas.filter((s: any) => s.tags && s.tags.includes(category))
      : shlokas;
  let seed = 0;
  for (let i = 0; i < situation.length; i++) seed = (seed * 31 + situation.charCodeAt(i)) | 0;
  const shloka = pool[Math.abs(seed) % pool.length];

  const egoPattern =
    lang === 'bn'
      ? 'অহংকার পরিস্থিতির নিচে লুকিয়ে আছে, এবং একটি ক্ষुद्र পছন্দের আশায় তোমাকে ধরে রাখে।'
      : 'The ego is hiding beneath the situation, keeping you safe in a small choice.';
  const hiddenFear =
    lang === 'bn'
      ? 'ভয় যে সিদ্ধান্তটি তোমার মূল্য définisce করবে।'
      : 'Fear that this decision will define your worth.';

  const stepTemplates = [
    lang === 'bn' ? 'প্রদত্ত পরিস্থিতির পরিষ্কার রূপ লিখো।' : 'Write the situation plainly, in one sentence.',
    lang === 'bn' ? 'একটি ছোট পদক্ষেপ নাও যা আজই করা সম্ভব।' : 'Take one small step you can do today.',
    lang === 'bn' ? 'যে ফলাফল তুমি চাও তারপরিবর্তন effort保持 করো।' : 'Keep effort on the action, not the outcome.',
  ];

  const plan = stepTemplates.map((text, i) => ({
    id: `step_${i + 1}`,
    text,
    done: false,
  }));

  const visualThemes: Record<string, { theme: string; caption_en: string; caption_bn: string }> = {
    indecision: { theme: 'mountain-path', caption_en: 'See only the next step.', caption_bn: 'শুধু পরের ধাপ দেখো।' },
    anger: { theme: 'storm-ocean', caption_en: 'The wave passes; the ocean remains.', caption_bn: 'তরঙ্গ যায়, সমুদ্র থাকে।' },
    fear: { theme: 'lotus-pond', caption_en: 'Clarity in muddy water.', caption_bn: 'কাদায় স্পষ্টতা।' },
    relationship: { theme: 'lotus-pond', caption_en: 'Gentleness makes room.', caption_bn: 'নম্রতা জায়গা করে।' },
    focus: { theme: 'chariot-dawn', caption_en: 'Take the reins.', caption_bn: 'বলগা হাতে নাও।' },
    career: { theme: 'kalpavriksha', caption_en: 'Water what you want to grow.', caption_bn: 'যাকে জল দাও, সে বাড়ে।' },
  };
  const visual = visualThemes[category] ?? visualThemes.indecision;

  return {
    selected_shloka_id: shloka.id,
    shloka,
    innerMirror: { egoPattern, hiddenFear },
    actionPlan: plan,
    warning: {
      title: lang === 'bn' ? 'সতর্কতা' : 'Caution',
      body:
        lang === 'bn'
          ? 'অতিরিক্ত চিন্তা পক্ষাঘাত নন—একটি ছোট পদক্ষেপ নাও।'
          : 'Overthinking is not paralysis—take one small step.',
    },
    visual: {
      theme: visual.theme,
      caption: { en: visual.caption_en, bn: visual.caption_bn },
    },
  };
}

/* ---------- app ---------- */

export default new Hono<{ Bindings: Bindings }>()
  .basePath('/api')
  .use('*', cors())
  .use('*', secureHeaders())

  /* health */
  .get('/health', async (c) => {
    let dbOk = false;
    try {
      const r = await c.env.DB.prepare('SELECT 1 AS ok').first();
      dbOk = !!r;
    } catch {
      dbOk = false;
    }
    return c.json(
      {
        ok: true,
        service: 'gitaclarity-worker',
        version: '2.0.0',
        engines: { worker: true, d1: dbOk },
        gemini: !!c.env.GEMINI_API_KEY,
      },
      200,
    );
  })

  /* get a single shloka by id (e.g. 2.47) */
  .get('/shlokas/:id', async (c) => {
    const id = c.req.param('id');
    const row = await c.env.DB.prepare('SELECT * FROM shlokas WHERE id = ?').bind(id).first();
    if (!row) return c.json({ ok: false, error: 'shloka not found' }, 404);
    return c.json({ ok: true, shloka: row });
  })

  /* list nodes (memory graph) */
  .get('/nodes', async (c) => {
    const rows = await c.env.DB.prepare('SELECT * FROM memory_nodes ORDER BY created_at DESC LIMIT 200').all();
    return c.json({
      ok: true,
      nodes: (rows.results ?? []).map((r: any) => ({
        id: r.id,
        label: { en: r.label_en, bn: r.label_bn },
        kind: r.kind,
        x: r.x,
        y: r.y,
        linksTo: [],
        shlokaId: r.shloka_id,
        hasAdvice: !!r.advice_id,
      })),
    });
  })

  /* today's daily dilemma */
  .get('/dilemma/today', async (c) => {
    const today = new Date().toISOString().slice(0, 10);
    const row = await c.env.DB
      .prepare('SELECT * FROM daily_dilemmas WHERE date_key = ?')
      .bind(today)
      .first();
    if (!row) {
      return c.json({ ok: true, dilemma: null, note: 'No dilemma seeded for today' });
    }
    return c.json({ ok: true, dilemma: row });
  })

  /* analyze — core endpoint with zero-hallucination enforcement */
  .post('/analyze', async (c) => {
    const body = c.req.json();
    const parsed = AnalyzeSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ ok: false, error: 'invalid request', detail: parsed.error.flatten() }, 400);
    }
    const { category, situation, lang, perspective, chainedCategory } = parsed.data;

    // Fetch candidate shlokas for this category (the "context" for zero-hallucination)
    let rows: any[] = [];
    try {
      const res = await c.env.DB
        .prepare(
          'SELECT id, chapter, verse, sanskrit, transliteration, meaning_en, meaning_bn, perspective_modern_en, perspective_advaita_en, perspective_bhakti_en, perspective_bn, tags FROM shlokas WHERE tags LIKE ? LIMIT 50',
        )
        .bind(`%${category}%`)
        .all();
      rows = res.results ?? [];
    } catch {
      rows = [];
    }

    // Build zero-hallucination context
    const contextRows = rows.map((r) => ({
      id: r.id,
      chapter: r.chapter,
      verse: r.verse,
      sanskrit: r.sanskrit,
      tags: typeof r.tags === 'string' ? r.tags.split(',') : (r.tags ?? []),
    }));
    const systemPrompt = buildZeroHallucinationPrompt(contextRows);

    let selected: any = null;
    let usedGemini = false;

    if (c.env.GEMINI_API_KEY) {
      try {
        // Compose user prompt
        const userPrompt = `
TASK: Analyze the situation and return ONE verified Gita verse.

Category: ${category}
Situation: ${situation}
Lang: ${lang}
Perspective: ${perspective}
${chainedCategory ? 'Chained from category: ' + chainedCategory : ''}

Return JSON with fields:
selected_shloka_id (must be one of context verse ids),
innerMirror { egoPattern, hiddenFear } (localized to ${lang}),
actionPlan [{ id, text, done }] (3 items),
warning { title, body } (localized to ${lang}),
visual { theme, caption }.

System rules: ${systemPrompt}
`;
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${c.env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: userPrompt }] }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
            }),
          },
        );
        if (geminiRes.ok) {
          const geminiJson = await geminiRes.json();
          const text = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
          const parsedGemini = JSON.parse(text);
          if (parsedGemini.selected_shloka_id && contextRows.some((r) => r.id === parsedGemini.selected_shloka_id)) {
            usedGemini = true;
            selected = parsedGemini;
          }
        }
      } catch {
        // fall back to deterministic
      }
    }

    if (!selected) {
      // Deterministic local fallback — always valid, always from context
      const chosenShloka = rows.find((r) => r.id === contextRows[Math.abs(hashCode(situation)) % contextRows.length]?.id) ?? contextRows[0];
      selected = deterministicAdvice({
        shlokas: rows,
        category,
        situation,
        lang,
        perspective,
      });
      // override id with a valid context id
      selected.selected_shloka_id = chosenShloka.id;
      selected.shloka = chosenShloka;
    }

    // FINAL ZERO-HALLUCINATION VALIDATION: selected_shloka_id must be in context rows
    const validIds = new Set(contextRows.map((r) => r.id));
    if (!validIds.has(selected.selected_shloka_id)) {
      // force a safe default from context
      selected.selected_shloka_id = contextRows[0]?.id ?? rows[0]?.id;
      selected.shloka = rows.find((r) => r.id === selected.selected_shloka_id) ?? rows[0];
    }

    const result = {
      id: `adv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      lang,
      perspective,
      category,
      situation,
      selected_shloka_id: selected.selected_shloka_id,
      shloka: selected.shloka,
      innerMirror: selected.innerMirror,
      actionPlan: selected.actionPlan,
      warning: selected.warning,
      visual: selected.visual,
      sources: usedGemini ? 'worker' : 'worker-local',
    };

    return c.json({ ok: true, result, worker: c.env.GEMINI_API_KEY ? 'worker+gemini' : 'worker-local' });
  })

  /* visualize — map shloka + category to a visual theme */
  .post('/visualize', async (c) => {
    const body = c.req.json();
    const parsed = VisualizeSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ ok: false, error: 'invalid request', detail: parsed.error.flatten() }, 400);
    }
    const { shlokaId, category } = parsed.data;

    const row = await c.env.DB.prepare('SELECT id, tags FROM shlokas WHERE id = ?').bind(shlokaId).first();
    if (!row) return c.json({ ok: false, error: 'shloka not found' }, 404);

    const themes: Record<string, { theme: string; caption_en: string; caption_bn: string }> = {
      indecision: { theme: 'mountain-path', caption_en: 'See only the next step.', caption_bn: 'শুধু পরের ধাপ দেখো।' },
      anger: { theme: 'storm-ocean', caption_en: 'The wave passes; the ocean remains.', caption_bn: 'তরঙ্গ যায়, সমুদ্র থাকে।' },
      fear: { theme: 'lotus-pond', caption_en: 'Clarity in muddy water.', caption_bn: 'কাদায় স্পষ্টতা।' },
      relationship: { theme: 'lotus-pond', caption_en: 'Gentleness makes room.', caption_bn: 'নম্রতা জায়গা করে।' },
      focus: { theme: 'chariot-dawn', caption_en: 'Take the reins.', caption_bn: 'বলগা হাতে নাও।' },
      career: { theme: 'kalpavriksha', caption_en: 'Water what you want to grow.', caption_bn: 'যাকে জল দাও, সে বাড়ে।' },
    };
    const v = themes[category] ?? themes.indecision;

    return c.json({
      ok: true,
      theme: v.theme as any,
      caption: { en: v.caption_en, bn: v.caption_bn },
      shlokaId,
    });
  });

/* tiny deterministic hash for worker-side selection */
function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return h;
}
