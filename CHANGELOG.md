# Changelog

## [v9.0] — 2026-12-25
### Added
- **Shri Krishna 108 Sacred Names (`src/core/krishna108Names.ts`)**: 108 unique entries (`48` verbatim `gita_canonical` + `60` `puranic_tradition`) with BN/EN/HI meanings, Devanagari/Bengali/IAST script purity, and provenance-filtered searchable **108 Names** tab inside `GitaAtlasView.tsx`.
- **Factual & Single-Name Routing**: `krishna_108_names` factual Q&A entry, phonetic normalization for `108 / ১০৮ / অষ্টোত্তর / শতনাম / নাম`, and single-name lookup preserving `kind: 'epithet'` for the 16 canonical Gita epithets.
- **4-Layer Deep Knowledge Engine**: Search-only BN/Banglish/HI study & pain phonetics (`textNormalize.ts`, `concepts.ts`), Layer 2 verse suitability filter (`verseSuitability.ts`), and 3 Mon-Tripti playbooks (`emotional_pain_comfort`, `study_exam_failure`, `daily_action_plan` — total `81` playbooks).
- **Kurukshetra Chariot Centerpiece**: Photorealistic devotional artwork of Lord Shri Krishna & Arjuna (`103.1 KB` desktop WebP, `41.3 KB` mobile WebP, JPG fallback) integrated into `AskKrishnaChat.tsx`.
- **Forensic Documentation**: Added `AUDIT_REPORT.md`, `IMPLEMENTATION_STATUS.md`, `BUG_REGISTER.md`, `KNOWLEDGE_VERIFICATION_REPORT.md`, `RED_TEAM_REPORT.md`, `PERFORMANCE_REPORT.md`, `DEPLOYMENT_READINESS.md`, and `LIVE_PRODUCTION_VERIFICATION.md`.

### Security & Privacy
- Replaced non-atomic D1 rate-limiter check with atomic `INSERT ... ON CONFLICT DO UPDATE ... RETURNING` in `worker/src/index.ts`.
- Added `containsAnyCrisisSignal()` redaction to `POST /api/v1/reports` (zero crisis text persistence in `content_reports`).
- Added `Strict-Transport-Security`, `Permissions-Policy`, and strict `Content-Security-Policy` headers on API responses.
- Enforced true UTF-8 byte lengths (`TextEncoder`) for `/api/v1/ask` (16 KB) and `/api/v1/ask/feedback` (4 KB).

### Performance
- Added Rolldown code splitting in `vite.config.ts`: entry JS bundle reduced from `7,007.19 kB` (`1,886.47 kB` gzip) to **`591.52 kB` (`160.92 kB` gzip)** (`-91.5%`).
- Converted large banner JPGs to WebP (`-88%` to `-91%` size).
- Bumped Service Worker cache name in `public/sw.js` to `gitaclarity-core-v9`.

### Fixed
- Fixed stray Bengali chars (`িক`) in `daily_action_plan.opening.hi` (`0` script leaks across all `81` playbooks & `37` doubts).
- Fixed Devanagari typo in `#103 anandamurti` (`krishna108Names.ts`).
