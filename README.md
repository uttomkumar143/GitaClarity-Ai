# GitaClarity AI

A calm, privacy-first, trilingual (**বাংলা | English | हिन्दी**) Bhagavad Gita companion built with React, Vite, TypeScript, Three.js, Web Audio synthesis, and an optional Cloudflare Workers + D1 backend.

## Architecture

- **Frontend (repo root):** React 19 + Vite + TypeScript + Tailwind CSS v4
  - Preserves Obsidian Dark (`#070B14`), Sacred Gold (`#F5C563`), Electric Cyan (`#22D3EE`), glassmorphism, 3D glowing lotus (`CosmicLotusCanvas`), animated `MemoryGraph`, breathing timer, and Vedic recitation + peaceful ambience (`Tanpura` / `Soft Rain` / `River Breeze`).
  - **Offline-first:** Ships with 18 lazy-loaded chapter modules (`src/data/chapters/ch-01.ts` .. `ch-18.ts`) summing to the canonical **700-verse** edition, with **20 verified trilingual verses** (`BN / EN / HI`) and **680 pending/locked slots** (zero fabricated verses, zero noisy OCR imports).
  - **Strict privacy:** User journals, situations, saved verses, and action logs stay strictly on the user's device, with Export / Import / Delete All Data controls.
  - **Silent sync (`src/services/knowledgeSync.ts`):** Syncs verified verse updates/withdrawals only when `VITE_API_BASE_URL` is configured, and falls back smoothly to the bundled local modules when offline.
- **Backend (`worker/`):** Hono + Cloudflare D1 (`gitaclarity-api` / `gitaclarity-prod`)
  - `worker/migrations/0001_schema.sql`: Normalized D1 schema (`editions`, `chapters`, `verses`, `translations`, `interpretations`, `topics`, `verse_tags`, `corpus_versions`, `review_history`, `sync_events`, `content_reports`, `rate_limits`).
  - `worker/migrations/0002_seed.sql`: Idempotent seed generated from verified data (`ON CONFLICT ... DO UPDATE` / `WHERE NOT EXISTS`).
  - Endpoints: `GET /api/v1/health`, `GET /api/v1/corpus/version`, `GET /api/v1/verses?chapter=&topic=&lang=`, `GET /api/v1/verses/:id`, `GET /api/v1/sync?since=`, `POST /api/v1/reports` (rate-limited, anonymous, never logs private journals/situations).

## Local Verification Commands

```bash
# Frontend typecheck, build, and tests
npm install
npx tsc --noEmit
npm run build
npm test

# Worker typecheck
cd worker
npm install
npx tsc --noEmit
```

## Cloudflare Deployment

### 1. Cloudflare Pages (Frontend)
- **Framework preset:** Vite
- **Root directory:** `/` (repo root)
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Optional environment variable:** `VITE_API_BASE_URL=https://gitaclarity-api.<your-subdomain>.workers.dev` (leave empty for 100% offline local mode)

### 2. Cloudflare D1 + Worker (`worker/`)
```bash
cd worker
npx wrangler login
npx wrangler d1 create gitaclarity-prod
# Paste the returned database_id into worker/wrangler.toml

npm run db:migrate:remote
npm run db:seed:remote
npx wrangler deploy
```

Update `ALLOWED_ORIGINS` in `worker/wrangler.toml` with your final Pages URL (and any custom domain) before deploying.