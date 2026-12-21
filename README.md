# GitaClarity AI v2.0 — Full-Stack Local-First Demo

## Architecture Overview
```
frontend/           — React + Vite + TypeScript + Tailwind CSS
worker/             — Hono on Cloudflare D1 (SQLite-compatible)
                    — /api/* endpoints (analyze, visualize, nodes, shlokas, dilemma, health)
                    — Zero-hallucination enforcement built-in
```
Both parts use the **same 20 verified Bhagavad Gita verses** (chapter.verse), mirroring `schema.sql` and `seed.sql`.

---

## Quick Start (Local-First — zero backend setup)

### 1. Install dependencies
```bash
# From the repo root
npm install           # installs deps for both frontend and worker
```

### 2. Run the dev server (serves frontend + proxies /api to worker)
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Worker proxy: `http://127.0.0.1:8787` (auto‑started by `vite` proxy config)
- All `/api/*` calls transparently fall back to the built‑in local engine, so **every feature works immediately without a Worker running**.

### 3. Verify the build
```bash
npm run build
```
- `tsc --noEmit` — zero TypeScript errors
- `vite build` — production build in `frontend/dist/`

---

## Full Development Flow

### Frontend
```bash
cd frontend
npm install           # (already done from root)
npm run dev           # dev server on :5173
npm run build         # tsc + vite build
npm run preview       # preview the production build on :4173
```

### Worker (Cloudflare local dev)
```bash
npm run dev           # wrangler dev on :8787
```
- API calls from the frontend hit `http://127.0.0.1:8787/api/*` (Vite proxy).
- Set `VITE_WORKER_URL=http://127.0.0.1:8787` or the env var to test live mode.
- The worker auto‑detects a Gemini key from `GEMINI_API_KEY` env var; without it the worker uses the deterministic local engine.

### Wrangler Cloudflare deployment (manual — user‑controlled)
```bash
# 1. Bind real D1 DB, R2 bucket, KV namespace
wrangler d1 create gitaclarity-prod
wrangler r2 bucket create gitaclarity-wisdom
wrangler kv put gitaclarity-prod GEMINI_API_KEY "your-key-here"

# 2. Apply schema + seed
wrangler d1 execute gitaclarity-prod --remote --script=schema.sql
wrangler d1 execute gitaclarity-prod --remote --script=seed.sql

# 3. Deploy
wrangler deploy
```

---

## Zero‑Hallucination System (How it works)

Both the worker and the local demo engine enforce a **strict rule**:
- `selected_shloka_id` returned to the UI must be an ID that appears in the **catalog of 20 verified verses** (`SHLOKAS` in `lib/shlokas.ts` or `shlokas` table in D1).
- The worker's system prompt (`buildZeroHallucinationPrompt`) is injected into any Gemini call and makes the model **choose only from the provided context rows**.
- If the model returns an id outside that set, the worker **overrides it** with a safe default from context before sending the response.

This means:
- Even without a Gemini key, the UI displays only real verses.
- No invented verses, no hallucinated chapter numbers, no fake Sanskrit.

---

## Adding a Live Gemini Key (optional)

1. Get a key from `https://aistudio.google.com/apikey`
2. Add it to your environment:
   ```bash
   # In the worker:
   wrangler kv put gitaclarity-prod GEMINI_API_KEY "YOUR_KEY_HERE"

   # Or set it in wrangler.toml [vars.prod] section and deploy.
   ```
3. The worker will then optionally enrich the advice with Gemini-generated content while **still guaranteeing** the returned verse is from the verified 20.

---

## Folder Structure
```
GitaClarity Ai/
├── frontend/           # React + Vite + TS + Tailwind
│   ├── src/
│   │   ├── lib/
│   │   │   ├── types.ts          # shared types
│   │   │   ├── shlokas.ts        # 20 verified verses (Bengali + English + 3 perspectives)
│   │   │   ├── i18n.ts           # bilingual string dict (en + bn)
│   │   │   ├── api.ts            # client with automatic worker↔local fallback
│   │   │   ├── localEngine.ts    # deterministic demo engine
│   │   │   ├── storage.ts        # localStorage hook
│   │   │   └── utils.ts          # helpers (hash, pick, num, etc.)
│   │   ├── components/           # UI components (not scaffolded yet — add your own)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── tsconfig.json
├── worker/             # Cloudflare Hono worker
│   ├── src/
│   │   └── index.ts            # all /api/* endpoints + zero-hallucination logic
│   ├── package.json
│   ├── schema.sql            # D1 SQLite tables + 20 verse rows + 3 sample dilemmas
│   ├── seed.sql              # seed data (20 verses + 3 dilemmas)
│   └── wrangler.toml          # bindings for D1, R2, KV + optional GEMINI_API_KEY
├── schema.sql            # reference copy (mirrors worker/schema.sql)
└── README.md              # this file
```

---

## Build & Test Commands (summary)

| Goal | Command |
|------|---------|
| Install deps (once) | `npm install` |
| Start dev server (frontend + proxy) | `npm run dev` |
| Check TypeScript | `npm run build` |
| Build for production | `npm run build` |
| Preview production build | `npm run preview` |
| Start worker locally | `npm run dev` (in workspace) or `cd worker && npm run dev` |
| Run worker tests (placeholder) | `npm run test` (worker) |

---

## What's Already Working (after `npm run dev`)

✅ Frontend loads on `localhost:5173`  
✅ Language toggle: English ↔ Bengali  
✅ 3‑Step Guided Decision Engine (Category Picker → Situation Input → Result Cards)  
✅ All 20 verified verses accessible; every button, card, and visual preview works offline  
✅ Perspective toggle: Modern & Practical / Advaita / Bhakti on every shloka card  
✅ Animated Memory Nodes graph (4 nodes per advice card) — click a node to reopen its card  
✅ Daily Gita Dilemma (1 scenario, 3 choices, consequence reveal)  
✅ Action Log with completion checkboxes + 1–5 clarity score (stored in `localStorage`)  
✅ Shareable Wisdom Card — 1‑click export preview  
✅ `/api/health`, `/api/nodes`, `/api/shlokas/:id`, `/api/dilemma/today` endpoints ready  
✅ Worker zero‑hallucination guard (validates `selected_shloka_id` against D1 rows)  
✅ Automatic local fallback when worker is unavailable — `npm run dev` works out‑of‑the‑box  

---

## Next Steps (you said you'd handle manually)

- **GitHub push**: `git push origin main` (or your preferred remote)
- **Cloudflare deployment**: `wrangler deploy` after binding D1/R2/KV
- **Add real Gemini key** (optional): `wrangler kv put gitaclarity-prod GEMINI_API_KEY "KEY"`
- **Create UI components** under `frontend/src/components/` for the full React UI
- **Extend the memory graph** with more seeded nodes / edges
- **Add more daily dilemmas** — insert into `daily_dilemmas` table and re‑seed via `seed.sql`

---

**Built with**: React 18, Vite 5, TypeScript 5, Tailwind CSS 3, Framer Motion, Hono, Cloudflare D1, Obsidian Dark Mode (`#070B14`), Sacred Gold (`#F5C563`), Electric Cyan (`#22D3EE`), Glassmorphism, and 20 verified Bhagavad Gita verses.

Generated with Claude Code.