# GitaClarity AI — Project Audit Report (v7.0)

**Date:** 2026-12-24  
**Repository:** `uttomkumar143/GitaClarity-Ai` (branch: `main`)  
**Audited HEAD:** `ceef01a` (`fix(core): add phonetic BN normalization, provenance-labeled factual Q&A, and strict factual lowConfidence cutoff`)  
**Live Frontend:** `https://gitaclarity-ai.uttombarmon45.workers.dev` (Version `f513131b-44d0-400a-8466-5f278290742a`, deployed `2026-12-24T18:37:07Z` — auto-built from `ceef01a`)  
**Live API:** `https://gitaclarity-api.uttombarmon45.workers.dev` (Version `19b82105-86fd-46b4-a7de-478e47f4af94`, deployed `2026-12-24T18:09:12Z` — **pre-`ceef01a`**, awaiting `CLOUDFLARE_API_TOKEN` for Wrangler redeploy)  

## 1. Architecture Summary
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Framer Motion + Three.js (`CosmicLotusCanvas`), offline-first PWA (`public/sw.js` `gitaclarity-core-v8`, `public/manifest.webmanifest`).
- **Deterministic Wisdom Engine (`src/core/*`):** Zero external AI APIs. Pure TypeScript NLP, trilingual text normalization, phonetic BN/Banglish/HI spelling tolerance, provenance-labeled factual Q&A (`factualKnowledge.ts`), knowledge router (`knowledgeRouter.ts`), 48-d concept vectors + BM25 + trigram fuzzy retrieval + RRF (`gitaIntelligence.ts`, `semanticIndex.json`), multi-tier Safety Shield (`safetyShield.ts`), and Discourse Planner (`discourseTemplates.ts`).
- **Backend API (`worker/`):** Hono on Cloudflare Workers (`gitaclarity-api`), backed by D1 (`gitaclarity-prod`, `a4c0caef-2099-47a8-a817-bbb31da34850`) and read-only R2 (`gitaclarity-assets`, 120 MP3 tracks).
- **Zero External AI Compliance:** Verified via `rg` scan across `src/`, `worker/src/`, and `worker/wrangler.toml` — `0` references to OpenAI, Anthropic, ElevenLabs, `@google/genai`, `LLM_API_KEY`, `env.AI`, or `[ai]`.

## 2. Production Database Inventory (Read-Only D1 Query)
| Table | Row Count | Notes |
| --- | ---: | --- |
| `verses` | 700 | Canonical `standard-700` edition (`2026.12.v9`) |
| `translations` | 2,100 | 700 × 3 languages (`bn`, `en`, `hi`) |
| `interpretations` | 6,300 | 700 × 3 lenses × 3 languages |
| `verses_fts` | 2,100 | FTS5 lexical index (700 × 3 languages) |
| `chapters` | 18 | Chapters 1–18 |
| `topics` | 8 | Canonical topic hubs |
| `verse_tags` | 1,763 | Cross-chapter tags |
| `sync_events` | 700 | Delta sync event log |
| `corpus_versions` | 5 | Latest: `2026.12.v9` (`3af73a8b1a7bf90c`) |
| `content_reports` | 0 | Anonymous issue reports |
| `ask_feedback` | 0 | Crisis-redacted feedback/suggestions |

## 3. Production Asset Inventory (Read-Only R2 Audit)
- Bucket: `gitaclarity-assets`
- Object count: **`120`** (`audio/{bn,en,hi,sa}/*.mp3`, 30 verses × 4 languages)
- MIME audit: `0` non-`audio/mpeg` objects
- Integrity audit: `0` zero-byte objects
- Live HTTP spot-checks:
  - `GET /api/v1/audio/bn/2-47.mp3` → `200`, `audio/mpeg`, `244605` bytes
  - `GET /api/v1/audio/bn/2-47.mp3` (`Range: bytes=0-1023`) → `206`, `audio/mpeg`, `1024` bytes
  - `GET /api/v1/audio/sa/2-47.mp3` → `200`, `audio/mpeg`
  - `GET /api/v1/audio/bn/99-99.mp3` → `400`
- Manifest parity: `GENERATED_STUDIO_AUDIO` has **`120`** entries matching the exact `120` R2 object keys.

## 4. Key Gaps Identified in Phase 0–1
1. **Live API Drift (`gitaclarity-api`):** Live Worker is still on `19b82105-86fd-46b4-a7de-478e47f4af94` (pre-`ceef01a`), so live `POST /api/v1/ask` for `"শ্রি কৃষ্ণ কত তম আবতার"` still returns the old playbook response until redeployed with `CLOUDFLARE_API_TOKEN`.
2. **Cache/Session Wipe in `clearAllPersistedState()`:** `src/utils/storage.ts` removes all 8 `APP_STORAGE_KEYS` from `localStorage`, but does not clear `gitaclarity_*` keys in `sessionStorage` or Cache Storage (`gitaclarity-*`). Fixed in Phase 2.
3. **Low-Confidence Visual Badge & Factual Provenance Pill:** `AskKrishnaChat.tsx` displays `res.opening` and `res.clarifySuggestions`, plus `res.atlasCard`, but lacks an explicit localized `"নিশ্চিত উত্তর পাইনি"` badge on `lowConfidence` replies and an explicit provenance pill on `atlasCard.kind === 'factual'`. Improved in Phase 2.
4. **Voice Input Disclosure:** `AskKrishnaChat.tsx` microphone control works via Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) with unsupported fallback, but lacks a concise disclosure that browser speech recognition may require internet access. Improved in Phase 2.
5. **Unused Root Dependencies:** `package.json` still lists unused template dependencies (`@google/genai`, `express`, `dotenv`, `@types/express`) with `0` imports in `src/` or `worker/src/`. Logged in `TECHNICAL_DEBT.md` (not removed in this pass to preserve lockfile stability).
