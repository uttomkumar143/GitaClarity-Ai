# GitaClarity AI — Forensic Repository Audit Report (v9.0)

- **Repository:** `uttomkumar143/GitaClarity-Ai`
- **Branch:** `main`
- **Pre-Audit HEAD:** `6810cb11110c6f7ea45920e00178dbd087f180c9` (`6810cb1`)
- **Audit Date:** 2026-12-25
- **Frontend URL:** `https://gitaclarity-ai.uttombarmon45.workers.dev`
- **Backend API URL:** `https://gitaclarity-api.uttombarmon45.workers.dev`
- **Canonical Corpus:** `standard-700`, version `2026.12.v9`
- **Production DB / R2 Posture:** **READ-ONLY** (no mutations performed during audit)

## 1. Repository Architecture & Inventory
- **Frontend (`src/`):** React 19, Vite 8 (`rolldown`), TypeScript, Tailwind CSS v4, Three.js (`CosmicLotusCanvas`), Framer Motion, Lucide icons, PWA (`public/sw.js`, `public/manifest.webmanifest`).
- **Deterministic Knowledge Engine (`src/core/`):**
  - `concepts.ts` (64-dim vector space + BN/Banglish/HI/EN lexicons)
  - `textNormalize.ts` (search-only phonetic/spelling/NFC normalization + factual detector)
  - `verseSuitability.ts` (Layer 2 negative-exclusion & Krishna-primary guard)
  - `krishna108Names.ts` (`108` unique sacred names: `48` verbatim `gita_canonical` + `60` `puranic_tradition`)
  - `factualKnowledge.ts` (`13` provenance-labeled factual Q&A entries incl. `krishna_108_names`)
  - `knowledgeRouter.ts` (factual → 108-names → doubt → playbook → atlas/epithet/single-name → glossary router)
  - `upadeshPlaybooks.ts` (`81` trilingual Mon-Tripti playbooks, `100%` Krishna-primary, `0` script leaks)
  - `doubtResolver.ts` (`37` trilingual doubt resolvers, `100%` Krishna-primary, `0` script leaks)
  - `gitaEncyclopedia.ts` (`3` Shatkas, `18` chapters, `44` Tattvas)
  - `krishnaAtlas.ts` (`16` verified Gita epithets, `6` teaching stages, `4` seekers, `22` Arjuna Q&As)
  - `sanskritGlossary.ts` (`287` terms)
  - `speakers.ts` (`krishna: 574`, `arjuna: 85`, `sanjaya: 40`, `dhritarashtra: 1`, `total: 700`)
  - `safetyShield.ts` (Tier 1 / Tier 1B / Tier 2 shield, obfuscation collapser, zero crisis persistence)
  - `gitaIntelligence.ts` (pure-TS shared engine running identically in browser & Worker)
- **Backend (`worker/`):** Hono v4 on Cloudflare Workers with D1 (`gitaclarity-prod`, `a4c0caef-2099-47a8-a817-bbb31da34850`), R2 (`gitaclarity-assets`, `120` audio MP3s), migrations `0001_schema.sql`–`0004_feedback.sql`.
- **External AI APIs:** **None.** Zero OpenAI, Gemini, Claude, ElevenLabs, `LLM_API_KEY`, or `[ai]` bindings wired anywhere in `src/` or `worker/`.

## 2. Key Findings Summary
1. **Security/Privacy Defects Found & Fixed:**
   - Non-atomic TOCTOU race in `checkAndIncrementRateLimit()` (`worker/src/index.ts`) → replaced with atomic `INSERT ... ON CONFLICT DO UPDATE ... RETURNING`.
   - Crisis text could persist in `content_reports` on `POST /api/v1/reports` → added `containsAnyCrisisSignal()` redaction returning `redacted: true` without DB write.
   - Multibyte UTF-8 payloads could bypass JS `.length` check on `/api/v1/ask` & `/api/v1/ask/feedback` → switched to `TextEncoder().encode(text).byteLength`.
   - Added `Strict-Transport-Security`, `Permissions-Policy`, and `Content-Security-Policy` headers on API responses.
2. **Visual Upgrade Completed:**
   - Generated photorealistic, dignified Kurukshetra chariot artwork featuring Lord Shri Krishna & Arjuna (clearly distinct) optimized to `krishna-arjuna-chariot-desktop.webp` (`105.54 kB`), `krishna-arjuna-chariot-mobile.webp` (`42.26 kB`), and JPG fallback (`154.48 kB`). Integrated into `AskKrishnaChat.tsx` (empty welcome centerpiece + subtle non-obstructive active-chat backdrop).
3. **Performance Transformation Completed:**
   - Converted existing JPG banners to WebP (`wisdom_library_banner`: `818.6 KB → 95.5 KB`; `sanctuary_dawn_backdrop`: `747.2 KB → 67.3 KB`).
   - Added Rolldown code splitting in `vite.config.ts`: entry chunk dropped from **`7,007.19 kB` (`1,886.47 kB` gzip)** to **`591.52 kB` (`160.92 kB` gzip)** (**-91.5%**).
4. **Hygiene / Debt Observed (Non-Blocking):**
   - Unused template dependencies in root `package.json`: `@google/genai`, `express`, `dotenv` (confirmed `0` imports in `src/` and `worker/`).
   - Root `gitaclarity-ai-full-project.zip` (`4.3 MB`) remains tracked as a historical archive.
   - No `.github/workflows/` CI workflow currently present.
5. **Production Deployment Gap:**
   - `gitaclarity-ai` auto-deploys from GitHub `main`.
   - `gitaclarity-api` is still serving prior version `2172b407-1dcf-4448-9753-f984f268c8b7` (`cedd077`) because `CLOUDFLARE_API_TOKEN` is unset in this shell environment.
