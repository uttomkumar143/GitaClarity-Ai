# GitaClarity AI

A calm, privacy-first, trilingual (**বাংলা | English | हिन्दी**) Bhagavad Gita companion built with React, Vite, TypeScript, Three.js, Web Audio synthesis, and a Cloudflare Workers + D1 + R2 backend — with **zero external AI APIs**.

## What's Inside (v9.0)

- **Ask Shri Krishna (পার্থসারথি সংবাদ):** Zero-API deterministic semantic & discourse engine (`src/core/*`) grounded in the verified **`standard-700`** canonical corpus (`2026.12.v9`: `574` Krishna, `85` Arjuna, `40` Sanjaya, `1` Dhritarashtra). Features a dignified Kurukshetra chariot centerpiece, collapsible mobile controls, 3 philosophical lenses (`Modern`, `Advaita`, `Bhakti`), 3 depth modes, 10-turn follow-ups, `81` Mon-Tripti playbooks, `37` doubt resolvers, Layer 2 verse suitability filtering, and `13` provenance-labeled factual Q&As.
- **Complete Gita & Krishna Atlas:** `3` Shatkas, `18` chapter summaries, `44` Tattvas, `16` verified Gita epithets, `22` Arjuna Q&As, `287` Sanskrit glossary terms, and **`108` Sacred Names (`Ashtottara Shatanama`)** strictly labeled **`48` Canonical Gita** vs **`60` Puranic Tradition**.
- **Dhyana & Swadhyaya Journal:** Chapter 6 meditation modes (`Advaita`, `Bhakti`, `Modern`), `3 / 5 / 10 / 15` min timer, synthesized local Web Audio temple chime, local-only journal (`gitaclarity_journal_v1`), and mandatory pre-save Safety Shield check.
- **Elder-Sage Studio Audio:** `120` mastered MP3 tracks served from Cloudflare R2 (`gitaclarity-assets`) with HTTP byte-range streaming (`206`).
- **Safety & Privacy First:** Multi-tier crisis/abuse/medical shield (`safetyShield.ts`), zero crisis persistence, `findahelpline.com` primary directory, atomic D1 rate limiting, strict CORS allowlist, and one-tap app-owned data wipe.
- **Offline-First & Fast:** Vite/Rolldown code splitting (`160.92 kB` gzip entry chunk), WebP artwork, `public/sw.js` (`gitaclarity-core-v9`), and full offline corpus support.

## Local Release Gates

```bash
npm run build:semantic
npx tsc --noEmit
(cd worker && npx tsc --noEmit)
npm test
npx tsx --test tests/benchmarks/gitaclarity.benchmark.ts
VITE_API_BASE_URL="https://gitaclarity-api.uttombarmon45.workers.dev" npm run build
```

## Live URLs
- **Frontend:** `https://gitaclarity-ai.uttombarmon45.workers.dev`
- **API:** `https://gitaclarity-api.uttombarmon45.workers.dev`

## Forensic Reports
See [AUDIT_REPORT.md](AUDIT_REPORT.md), [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md), [BUG_REGISTER.md](BUG_REGISTER.md), [KNOWLEDGE_VERIFICATION_REPORT.md](KNOWLEDGE_VERIFICATION_REPORT.md), [RED_TEAM_REPORT.md](RED_TEAM_REPORT.md), [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md), [DEPLOYMENT_READINESS.md](DEPLOYMENT_READINESS.md), and [LIVE_PRODUCTION_VERIFICATION.md](LIVE_PRODUCTION_VERIFICATION.md).