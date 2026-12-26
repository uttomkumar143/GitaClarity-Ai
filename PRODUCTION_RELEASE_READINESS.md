# GitaClarity AI — Production Release Readiness & Checklist

- **Date:** `2026-12-26T07:31Z`
- **Git Branch / HEAD:** `main` / `898416aeb687b622a3673c9bf5e335cb30b7c842` (+ local uncommitted AskKrishna upgrade & 5 audit reports)
- **Push / Deploy Performed:** **NO** (strictly prohibited during this audit)
- **Production Acceptance Verdict:** **`BLOCKED`**

---

## 1. Phase 8 Release Gate Results (Exact Observed Numbers)

| Gate | Command / Check | Status | Exact Result |
| --- | --- | --- | --- |
| **AUTOSPY Auditor** | `npm run autopsy` | **`TESTED LOCALLY`** | Exit `0`, `10` findings (`PASS: 4`, `MITIGATED: 1`, `NEEDS_HUMAN_REVIEW: 4`, `OPEN: 1`); `AUTOSPY_DETERMINISTIC=YES` |
| **Root TypeScript** | `npx tsc --noEmit` | **`TESTED LOCALLY`** | Exit `0` (`0` errors) |
| **Worker TypeScript** | `(cd worker && npx tsc --noEmit)` | **`TESTED LOCALLY`** | Exit `0` (`0` errors) |
| **Full Test Suite (incl. Red-Team `RTK-01..18`)** | `npm test` | **`TESTED LOCALLY`** | **`66 / 66` passed, `0` failed** (`7.71s`) |
| **Advanced Red-Team Suite (`ADV-01..18`)** | Read-only probe run | **`TESTED LOCALLY`** | **`9` PASS, `11` failing/partial sub-probes** (`IND-01..IND-09` confirmed; see `ADVANCED_RED_TEAM_REPORT.md`) |
| **Benchmarks** | `npx tsx --test tests/benchmarks/gitaclarity.benchmark.ts` | **`TESTED LOCALLY`** | **`6 / 6` passed** (`5.86s`, `136+` cases) |
| **Production Build** | `VITE_API_BASE_URL=... npm run build` | **`TESTED LOCALLY`** | Exit `0` (`1.65s`, `index` `63.22 kB` gzip, `gitaIntelligence` `59.62 kB` gzip, `AskKrishnaChat` `19.08 kB` gzip) |
| **Secret Scans** | Tracked, untracked new files, `dist/` | **`VERIFIED`** | `TRACKED_SECRETS=CLEAN`, `UNTRACKED_SECRETS=CLEAN`, `DIST_CLEAN=OK` |
| **Dependency Audit** | `npm audit --omit=dev --audit-level=high` (root & `worker/`) | **`VERIFIED`** | `0` vulnerabilities (root), `0` vulnerabilities (worker) |
| **Unused Dependencies (`AUT-DEP-01`)** | `package-lock.json` graph scan | **`NEEDS HUMAN REVIEW`** | `@google/genai` (`2.32.0`), `express` (`4.22.3`), `dotenv` (`17.4.2`) confirmed orphan top-level deps (`0` code imports, `0` transitive consumers). Awaiting explicit approval before pruning. |
| **PWA Checks** | `manifest.webmanifest`, `sw.js`, icons, `robots.txt` | **`TESTED LOCALLY`** | Valid JSON manifest (`GitaClarity AI`, `/`, `standalone`, `3` icons), `sw.js` `gitaclarity-core-v12`, all assets present in `dist/`, registered in `src/main.tsx:8`. |
| **Live Production API** | Read-only `curl` (`2026-12-26T07:31Z`) | **`BLOCKED`** | `HEALTH=200`, **`SYNC_0=500`**, **`VERSES=500`**, `CF_TOKEN_SET=NO` |
| **Physical Device QA** | Android Chrome, iPhone Safari, iPad Safari | **`NOT TESTED`** | Physical hardware unavailable. |

---

## 2. Phase 7 — Production API `HTTP 500` Investigation (Local Verified, Live Blocked)
- **Root Cause:** Live `gitaclarity-api` (`cfc60703-2930-4347-80f8-a8ce8d758cab`, deployed from `5b47d8b`) lacks `BUG-API-01` chunking, causing D1 `IN (...)` queries on `/api/v1/sync?since=0` and `/api/v1/verses` to exceed Cloudflare D1's `100`-bound-parameter limit.
- **Local Verification:** `worker/src/index.ts:149-197` (`D1_MAX_IN_PARAMS = 80`, `chunkArray`) and line `522` are present and pass `0, 1, 79, 80, 81, 100, 200, 700` boundary tests (`tests/security/workerSecurity.test.ts`).
- **Additional Check:** `POST /api/v1/ask` (`worker/src/index.ts:765`) has an unchunked `IN (...)`, currently safe because `topK <= 4`; consider wrapping with `chunkArray` defensively. `0003_fts.sql` has `0` SQLite `AFTER UPDATE` / `AFTER DELETE` triggers (`IND-10`).

---

## 3. Pre-Deployment Checklist (DO NOT Execute Until Authorized)
1. **Fix Confirmed Independent Audit Defects:** Patch `IND-01..IND-09` (checksum v2 payload integrity, Banglish/mixed-script & multi-turn injections, cross-speaker famous-line check, Puranic story coverage, oblique unpublished probes, keyword-stuffing abstention, `ADV-13` follow-up carryover, multi-domain `sourceDomains[]`) and add `tests/red-team/advancedRedTeam.test.ts` to CI.
2. **Harden `scripts/autopsy-knowledge.ts`:** Add seed checksum parity, `0003_fts.sql` trigger check, `review_history` entropy check, and full-record checksum validation check.
3. **Approve Dependency Cleanup (`AUT-DEP-01`):** Optional separate PR removing unused `@google/genai`, `express`, `dotenv` and updating `package-lock.json` (`npm ci && npm test && npm run build`).
4. **Security Gate (Token Rotation):** Owner **must** revoke the previously exposed Cloudflare API token in **Cloudflare Dashboard → Manage Account → API Tokens** and configure a new least-privilege token (**Workers Scripts: Edit** on account `fa6ffb91f755b6a7066cd0cf4ce70556`) strictly in `CLOUDFLARE_API_TOKEN` (never pasted in chat).
5. **Deploy Backend (`gitaclarity-api` only, preserve D1/R2):** `cd worker && npx wrangler deploy`.
6. **Live Recovery Checks:** Confirm `GET /api/v1/health` (`200`), `GET /api/v1/sync?since=0` (`200`, paginated `200`-event pages), `GET /api/v1/verses` (`200`, `700` unique verses, `0` duplicates), `AUDIO 200/206`, headers, and strict CORS.
7. **Provenance & Legal Review:** Reconcile `AUT-PROV-01` and `AUT-LIC-001` (`PROVENANCE_REMEDIATION_PLAN.md`) and verify regional crisis helpline numbers.
8. **Physical Device QA:** Test Android Chrome, iPhone Safari, and iPad Safari (soft keyboard, PWA install, offline reading, SW `v12` update).
