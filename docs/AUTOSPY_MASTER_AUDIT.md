# GitaClarity AI — AUTOSPY Master Audit Report (Phase 0–2 Baseline & Post-Upgrade)

- **Audit Date:** `2026-12-26T07:22Z`
- **Repository:** `uttomkumar143/GitaClarity-Ai` (branch: `main`)
- **Base Commit Audited:** `898416aeb687b622a3673c9bf5e335cb30b7c842` (`898416a`)
- **Deployment / Push Status:** **NOT pushed, NOT deployed** (strict change control per Section 16; awaiting explicit owner authorization)
- **Production D1 (`gitaclarity-prod`) & R2 (`gitaclarity-assets`):** **UNMODIFIED (READ-ONLY)**

---

## 1. Architecture & Component Status Matrix

| Subsystem | Actual File(s) / Route(s) | Status | Verification Evidence |
| --- | --- | --- | --- |
| **Zero-External-AI Constraint** | `src/`, `worker/src/`, `scripts/`, `worker/wrangler.toml` | **`VERIFIED`** | Zero runtime imports of `@google/genai`, `openai`, `anthropic`, `claude`, `gemini`, `express`, `dotenv`; zero `[ai]` bindings in `worker/wrangler.toml`. *(Unused leftovers in `package.json` flagged under `AUT-DEP-01`.)* |
| **Canonical 700-Verse Corpus** | `src/data/verses.ts`, `src/data/chapters/ch-01..18.ts` (`standard-700`, `2026.12.v9`) | **`TESTED LOCALLY` / `NEEDS HUMAN REVIEW`** | `700/700` verses, `0` duplicates, `0` bad IDs, `0` checksum mismatches, `0` missing localized fields (`700 × 21`). However, all `700` share 1 generic `sourceAttribution` string and lack named per-verse human scholarly reviewers (`AUT-PROV-01`, `AUT-LIC-001`). |
| **Speaker Attribution** | `src/core/speakers.ts` (`getVerifiedVerseSpeaker`, `computeSpeakerCounts`) | **`VERIFIED`** | **59 / 59 sandhi-aware Devanagari `उवाच` transitions match `100%`** with `0` mismatches and `0` unmarked speaker shifts. Actual counts recalculated from corpus: **`krishna: 574`, `arjuna: 85`, `sanjaya: 40`, `dhritarashtra: 1` (`total: 700`)**. |
| **Strict Speaker Lookup** | `src/core/speakers.ts:142` (`getVerifiedVerseSpeaker`) | **`TESTED LOCALLY`** | Legacy `getVerseSpeaker('BG-19.1')` silently returned `'krishna'`. Added strict `getVerifiedVerseSpeaker()` returning `null` for non-canonical IDs and switched runtime retrieval/OOS loops in `src/core/gitaIntelligence.ts`. |
| **Knowledge Modules** | `src/core/{upadeshPlaybooks,doubtResolver,factualKnowledge,krishna108Names,gitaEncyclopedia,krishnaAtlas,sanskritGlossary}.ts` | **`TESTED LOCALLY`** | **`81`** Upadesh playbooks (stale `78` comment fixed), **`37`** doubt resolvers, **`13`** factual Q&A entries, **`108`** sacred names (`48` canonical + `60` Puranic), **`18`** chapter atlas entries, **`44`** tattvas, **`16`** epithets, **`22`** Arjuna Q&As, **`287`** glossary terms. `0` bad refs, `0` non-Krishna primary slots. |
| **Devil's Advocate & 6-Step Mon-Tripti** | `src/core/devilsAdvocate.ts` | **`TESTED LOCALLY`** | Implemented: assumptions, strongest counterarguments, 4-layer interpretation split, 8 cognitive biases, 6-level epistemic judgment, 5 source domains, 6-step Mon-Tripti reasoning. |
| **Epistemic & Red-Team Guards** | `src/core/epistemicGuards.ts`, `src/core/gitaIntelligence.ts` | **`TESTED LOCALLY`** | Guards `RTK-01..RTK-18` (invalid refs, fabrication, fake mantras, prompt injection, bypass attempts, fake translations, speaker manipulation, combined shlokas, forged citations, historical dates, Puranic stories, unpublished probes, revenge premise, broad ambiguity). |
| **5-Domain Source Separation** | `SourceDomain` (`gita_canonical`, `puranic_tradition`, `traditional_commentary`, `modern_interpretation`, `historical_or_academic_research`) | **`TESTED LOCALLY`** | Exposed in `AskKrishnaResponse` and rendered distinctly in `AskKrishnaChat.tsx`. |
| **Safety Shield** | `src/core/safetyShield.ts`, `src/components/SafetyGate.tsx` | **`TESTED LOCALLY` / `NEEDS HUMAN REVIEW`** | Tier 1/1B/2 shield blocks obfuscated crisis/abuse/medical queries with `verses: []` and zero persistence. Regional phone numbers remain flagged `needsVerification: true`. |
| **AskKrishnaChat UI** | `src/components/AskKrishnaChat.tsx` | **`TESTED LOCALLY`** | Added source-domain badge, epistemic accuracy banner (no duplicate opening), expandable Devil's Advocate & 6-step Mon-Tripti card (`aria-expanded`, qualitative verdict, zero fake confidence %). Zero tech-stack leaks in UI copy. |
| **D1 Schema & Seed Provenance** | `worker/migrations/0001_schema.sql`, `0002_seed.sql`, `0003_fts.sql`, `0004_feedback.sql` | **`NEEDS HUMAN REVIEW`** | Normalized schema has foreign keys, `status` CHECK constraints, `review_history`, `sync_events`, `verses_fts`, `ask_feedback`. **Gap:** `0002_seed.sql` stamps uniform `'GitaClarity Editorial Review'` and `'CC-BY-4.0'` across all `2,100` translations and `6,300` interpretations, and `'Initial verified publication'` across all `700` `review_history` rows. |
| **Backend Worker API (`gitaclarity-api`)** | `worker/src/index.ts` (12 routes: `/`, `/api/v1/health`, `/corpus/version`, `/verses`, `/verses/:id`, `/sync`, `/reports`, `/audio/:lang/:filename`, `/ask`, `/ask/feedback`) | **`BLOCKED`** *(live)* / **`TESTED LOCALLY`** | Local `BUG-API-01` D1 chunking (`D1_MAX_IN_PARAMS = 80`) passes `0, 1, 79, 80, 81, 100, 200, 700` boundary tests. Live `gitaclarity-api` (`cfc60703`) still returns `HTTP 500` on `/api/v1/sync?since=0` & `/api/v1/verses` pending exposed token rotation and owner-authorized deploy. |
| **Frontend Deployment (`gitaclarity-ai`)** | `https://gitaclarity-ai.uttombarmon45.workers.dev` | **`VERIFIED LIVE`** *(baseline `898416a`)* | Previous live deploy `c098c92b-7496-45cb-be95-3ed833971d0d` (`gitaclarity-core-v12`). New local upgrade NOT yet pushed/deployed. |
| **AUTOSPY Read-Only Auditor** | `scripts/autopsy-knowledge.ts` (`npm run autopsy`) | **`VERIFIED`** | Runs strictly read-only, outputs structured `AutopsyFinding` JSON with severities and statuses. |
| **Physical Device QA** | Android Chrome, iPhone Safari, iPad Safari | **`NOT IMPLEMENTED` / `NOT TESTED`** | No physical devices available in this remote environment. |

---

## 2. Speaker Attribution Verification (Recalculated Directly from Sanskrit)
- **Method:** Scanned all `700` Devanagari strings in `src/data/verses.ts` for sandhi-aware speaker transition markers (`श्रीभगवानुवाच`, `धृतराष्ट्र उवाच`, `सञ्जय उवाच`, `संजय उवाच`, `अर्जुन उवाच`, and spaced/unspaced variants).
- **Result:**
  - Total `उवाच` speaker transitions found: **`59`**
  - Mismatches against `src/core/speakers.ts`: **`0`**
  - Unmarked speaker range changes: **`0`**
  - **Exact Counts:** Shri Krishna = **`574`**, Arjuna = **`85`**, Sanjaya = **`40`**, Dhritarashtra = **`1`** (Total = **`700`**)
  - Spot checks: `BG-1.1` = `dhritarashtra`, `BG-2.10` = `sanjaya`, `BG-13.1` = `krishna` (`श्रीभगवानुवाच`).
- **Editorial Note:** Independent external Sanskrit scholar sign-off is still recommended before claiming scholarly certification (`AUT-PROV-01`).

---

## 3. Dependency & Provenance Findings
- **`AUT-DEP-01` (`MEDIUM`, `NEEDS_HUMAN_REVIEW`):** `package.json` still lists unused `@google/genai`, `express`, and `dotenv` in `dependencies` (verified `0` runtime imports across `src/`, `worker/src/`, `scripts/`). Preserved here under strict minimal-change control; recommended for a separate dependency-cleanup PR.
- **`AUT-LIC-001` (`HIGH`, `NEEDS_HUMAN_REVIEW`):** `worker/migrations/0002_seed.sql` declares `license = 'CC-BY-4.0'` across all `2,100` translation rows and `6,300` interpretation rows, while repository history cites `vedicscriptures/bhagavad-gita` (**GPL-3.0**) as an upstream reference for canonical Sanskrit/EN/HI. Legal/owner reconciliation is required without mutating production D1 directly.
