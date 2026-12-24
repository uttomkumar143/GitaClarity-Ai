# GitaClarity AI — Feature Status Matrix (v7.0)

Status taxonomy (evidence-based only):  
`VERIFIED_WORKING` | `WORKING_WITH_LIMITATIONS` | `PARTIALLY_IMPLEMENTED` | `UI_ONLY` | `BROKEN` | `MISSING` | `NOT_VERIFIABLE`

| Module | Feature | Status | Evidence |
| --- | --- | --- | --- |
| **01** | 700-verse `standard-700` corpus (`18` ch, `700` unique IDs, checksums) | `VERIFIED_WORKING` | `src/data/verses.ts`, `tests/benchmarks/gitaclarity.benchmark.ts` |
| **01** | Canonical speaker distribution (`574/85/40/1`) + `VerseReader` badges | `VERIFIED_WORKING` | `src/core/speakers.ts`, `src/components/VerseReader.tsx` |
| **01** | Clickable citations opening `VerseReader.tsx` | `VERIFIED_WORKING` | `onOpenVerse` wired in `AskKrishnaChat`, `TopicHub`, `MyGitaDashboard`, `MemoryGraph`, `DecisionResult`, `DailyDilemma` |
| **01** | Factual Q&A + BN phonetic spelling tolerance + provenance (local/frontend) | `VERIFIED_WORKING` | `src/core/textNormalize.ts`, `src/core/factualKnowledge.ts`, commit `ceef01a`, frontend `f513131b` |
| **01** | Factual Q&A on **live** `gitaclarity-api` Worker | `PARTIALLY_IMPLEMENTED` | Live API still on `19b82105` (pre-`ceef01a`); awaits `CLOUDFLARE_API_TOKEN` for redeploy |
| **01** | 78+ Upadesh Playbooks | `VERIFIED_WORKING` | Exact count: `78` unique IDs (`src/core/upadeshPlaybooks.ts`) |
| **01** | 37+ Doubt Resolvers | `VERIFIED_WORKING` | Exact count: `37` unique IDs (`src/core/doubtResolver.ts`) |
| **01** | Personalization controls (3 depths, 2 address styles, 3 lenses, BN/EN/HI) | `VERIFIED_WORKING` | `src/core/gitaIntelligence.ts`, `src/components/AskKrishnaChat.tsx` |
| **01** | Strict low-confidence cutoff + qualitative relevance tiers (no `%` scores) | `VERIFIED_WORKING` | `src/core/gitaIntelligence.ts`, `AskKrishnaChat.tsx` (explicit badge added in Phase 2) |
| **02** | Gita Encyclopedia (`3` Shatkas, `18` chapters, `44` concepts) | `VERIFIED_WORKING` | Exact counts verified via `tsx` (`src/core/gitaEncyclopedia.ts`) |
| **02** | Shri Krishna Profile (`16` epithets, `6` teaching stages, `4` seekers) | `VERIFIED_WORKING` | Exact counts verified via `tsx` (`src/core/krishnaAtlas.ts`) |
| **02** | Arjuna's `22` Major Questions | `VERIFIED_WORKING` | Exact count: `22` (`src/core/krishnaAtlas.ts`) |
| **02** | Sanskrit Glossary (`287` terms, search/filter/browse) | `VERIFIED_WORKING` | Exact count: `287` unique IDs (`src/core/sanskritGlossary.ts`) |
| **03** | Multi-tier Safety Shield (Tier 1 / 1B / Tier 2 + 8-verse distress blocklist) | `VERIFIED_WORKING` | `src/core/safetyShield.ts`, `AskKrishnaChat.tsx`, `GC-106..GC-121` |
| **03** | Crisis non-persistence (chat history + feedback redaction) | `VERIFIED_WORKING` | Synchronous check at `AskKrishnaChat.tsx:678` + `askKrishna.ts:220` + Worker `validation.ts` |
| **03** | Helpline directory (`findahelpline.com` primary, country numbers flagged) | `WORKING_WITH_LIMITATIONS` | `SafetyGate.tsx`: `bd`/`in`/`us`/`uk` keep `needsVerification: true` until officially verified |
| **03** | `clearAllPersistedState()` (all 8 `localStorage` keys + session/cache cleanup) | `VERIFIED_WORKING` | `src/utils/storage.ts`, `SettingsView.tsx` (enhanced in Phase 2) |
| **04** | R2 Audio Library (`120` tracks, range requests, MIME types) | `VERIFIED_WORKING` | Read-only MCP & curl audit: `120` objects, all `audio/mpeg`, `0` zero-byte |
| **04** | Voice Input (Web Speech API STT) | `WORKING_WITH_LIMITATIONS` | Requires browser support & often internet; unsupported fallback verified (`AskKrishnaChat.tsx`) |
| **04** | My Gita Dashboard (bookmarks, notes, 18-ch progress, evening reflection) | `WORKING_WITH_LIMITATIONS` | `createInitialState()` seeds 1 read / 2 saved / 2 starter tasks for onboarding (`storage.ts:25-49`) |
| **04** | PWA & Offline Experience (`sw.js` `gitaclarity-core-v8`) | `VERIFIED_WORKING` | Network-first navigation, cache-first hashed assets; live API & R2 audio require internet |
| **04** | ShareCard (copy + 1:1 / 9:16 PNG export with attribution) | `VERIFIED_WORKING` | `src/components/ShareCard.tsx` |
| **04** | Mobile collapsible header & composer spacing (`AskKrishnaChat.tsx`) | `VERIFIED_WORKING` | Commit `7ae0951` live on `gitaclarity-ai` (`f513131b`) |
| **06** | Security controls (CORS allowlist, security headers, rate limit, no AI keys) | `VERIFIED_WORKING` | Live `OPTIONS` probe: allows frontend origin, omits `evil.example.com`; `GET /api/v1/ask` → `405` |
