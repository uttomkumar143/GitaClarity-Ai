# GitaClarity AI — Production Security & Scalability Audit Register

- **Date:** 2026-12-26
- **Repository:** `uttomkumar143/GitaClarity-Ai` (`main`)
- **HEAD:** `898416aeb687b622a3673c9bf5e335cb30b7c842` *(unchanged; zero commits/pushes/deploys)*
- **Corpus:** `standard-700` (`2026.12.v9`) — `700/700` verified verses, `0` external generative AI APIs
- **Scope:** Local remediation & evidence-based audit (`F-01`, `F-03`, `F-05`, 20 Security Shields, 3 Scalability Layers, preserving `F-02`, `F-09`, `F-10`, `F-11`)
- **Deployment Gate:** **BLOCKED** *(no live deployment, credential rotation, D1/R2 writes, or signing key provisioning performed)*

---

## 1. 20 Security Shields Evidence Register

| ID | Shield | Applicability | Status | Evidence | Remaining Risk |
| --- | --- | --- | --- | --- | --- |
| 01 | SQL Injection | Applicable (D1/SQLite + FTS5) | **FIXED LOCALLY** | Parameterized SQL across all queries in `worker/src/index.ts`; allowlists in `worker/src/validation.ts` (`VALID_TOPICS`, `VALID_LANGUAGES`, canonical verse regex); reusable budget-aware `chunkSqlInParams` (`worker/src/dbChunking.ts`, default `80`, hard cap `90`, dedupe, reserved-param support) applied to `hydrateVerses`, `/api/v1/sync`, and `/api/v1/ask`; FTS5 query strips non-alphanumeric/Indic chars and quotes tokens (`"t"`). Real in-memory SQLite (`700` verses, `duty=205`, max chunk `80`) & `workerSecurity.test.ts` pass. | Live Worker (`cfc60703`) still runs older unchunked code until authorized deploy (`F-01`). |
| 02 | XSS | Applicable (React + user text + Canvas) | **FIXED LOCALLY** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval`, or `new Function` in `src/`, `index.html`, `public/sw.js`. Removed inline `onload` handler from `index.html`. Strict `script-src 'self'` (no `'unsafe-inline'`, no `'unsafe-eval'`) in `public/_headers`. `sanitizeUserText` strips angle brackets & control chars (`logic.test.ts` RT-06). `resolveApiBaseUrl` blocks `javascript:`/`data:` schemes. | `style-src` retains `'unsafe-inline'` for Framer Motion & 12 React components' dynamic `style={{...}}`. Live frontend headers not yet deployed (`F-05`); headless/physical browser CSP runtime check still pending. |
| 03 | CSRF | Not applicable (anonymous, no cookie auth) | **NOT APPLICABLE** | Zero cookies, sessions, or auth tokens exist in `worker/src/` (`cookie|csrf` grep = `0` hits); all API endpoints are anonymous or read-only. | Re-evaluate if user accounts/cookies are ever added. |
| 04 | File Upload | Not applicable (no upload endpoint) | **NOT APPLICABLE** | Zero `multipart`/`formData` upload handlers exist in `worker/src/index.ts` (all 12 routes inspected). | Re-evaluate if upload features are introduced. |
| 05 | SSRF | Not applicable (no server-side user URL fetch) | **NOT APPLICABLE** | Zero outbound `fetch()` calls exist inside `worker/src/`. | Re-evaluate if webhook/remote-fetch features are added. |
| 06 | BOLA / IDOR | Not applicable (no multi-user accounts/private server rows) | **NOT APPLICABLE** | All server-stored data is public canonical corpus (`status='PUBLISHED' AND withdrawn_at IS NULL`) plus anonymous `content_reports`/`ask_feedback` write-only tables (no GET read endpoints expose them). Personal journals/mood/dhyana/chats stay strictly on-device. | Re-evaluate if authenticated user accounts are introduced. |
| 07 | API Rate Limiting | Applicable (`reports`, `ask`, `feedback`) | **FIXED LOCALLY** | Atomic D1 upsert (`INSERT ... ON CONFLICT DO UPDATE ... RETURNING request_count`) verified under concurrent burst (`BUG-SEC-01`, `3/3` allowed & `3/3` 429). Removed spoofable `X-Forwarded-For` fallback in `getClientIp()` (uses Cloudflare-populated `CF-Connecting-IP` only). Added `Retry-After` header on `429`. Added missing `4096`-byte UTF-8 cap on `POST /api/v1/reports`. | Read endpoints (`/api/v1/verses`, `/api/v1/sync`, `/api/v1/audio/*`) have no D1 rate limiter; Cloudflare edge WAF/rate-limiting rules require owner activation (`BLOCKED` remotely). |
| 08 | Password Hashing | Not applicable (no passwords) | **NOT APPLICABLE** | Zero account/password routes or hashing libraries exist. | Re-evaluate if accounts are added. |
| 09 | MFA | Not applicable (no privileged accounts) | **NOT APPLICABLE** | Zero admin login routes or privileged UI flows exist. | Future admin publishing console must enforce MFA & RBAC before launch. |
| 10 | Server-Side RBAC | Not applicable (no write/admin API routes) | **NOT APPLICABLE** | Zero public endpoints mutate `verses`, `translations`, `interpretations`, or `corpus_versions`; all read queries enforce `status = 'PUBLISHED' AND withdrawn_at IS NULL`. | Keep D1 schema/admin publishing strictly out-of-band (CLI/CI with least-privilege tokens). |
| 11 | Database Row Isolation | Applicable (application-enforced; **no native D1 RLS**) | **PARTIAL** | Cloudflare D1/SQLite does **not** provide PostgreSQL-style native RLS. Isolation is enforced at the query layer: prepared statements, `status = 'PUBLISHED' AND withdrawn_at IS NULL`, `review_status = 'PUBLISHED'`, strict allowlists, and write-only anonymous feedback/report tables. | No native DB-enforced RLS exists. Production D1 FTS trigger migration (`0005_fts_triggers.sql`) remains unapplied (`F-08`). |
| 12 | Strong Cryptographic Secrets | Applicable (Ed25519 sync signing) | **BLOCKED** | Signing logic isolated in `worker/src/syncSigning.ts` (`64`-byte Ed25519, `44`-byte SPKI, domain-separated canonical JSON, nonce anti-replay, TTL, `isValidCorpusVersion` fail-closed). Server `/api/v1/sync` now fails closed with `503` when signing keys are absent/incomplete/invalid. **However:** `src/config/syncTrustKeys.ts` pinset is empty and production `SYNC_SIGNING_PRIVATE_KEY_PKCS8` / `SYNC_SIGNING_KEY_ID` are unprovisioned (`F-04`), and previous Cloudflare token rotation confirmation is still pending. | Owner must confirm old token revocation, generate Ed25519 keypair offline, store private key in Worker secrets, and pin public SPKI. |
| 13 | Server-Side API Key Isolation | Applicable (`VITE_*`, Worker secrets, `dist/`) | **PASS** | Only `VITE_API_BASE_URL` (public URL) is read via `import.meta.env`. Redacted scan of `193` repo files + `git diff` + `dist/` returned `0` secrets and `0` signing/PKCS#8 leaks. | Legacy `.env.example` still lists unused template placeholders `GEMINI_API_KEY` / `APP_URL` (non-secret placeholders; recommended cleanup). |
| 14 | Secure Browser Storage | Applicable (`localStorage`, `sessionStorage`, SW cache) | **FIXED LOCALLY** | Zero auth tokens or private keys stored in browser storage. `gitaclarity_knowledge_overlay_v1` sealed with SHA-256 + Ed25519 verification (`trustSecurity.test.ts`). `F-02` guarantees zero persistence + load-time scrubbing of crisis messages. `clearAllPersistedState()` removes all 10 `APP_STORAGE_KEYS` and `gitaclarity_*` `sessionStorage` keys. `public/sw.js` excludes cross-origin and same-origin `/api/` paths. | Personal journals/notes/chat history remain unencrypted plaintext in device `localStorage` by design (no login/passphrase; documented in privacy modal). |
| 15 | Default Credentials | Not applicable (no accounts) | **NOT APPLICABLE** | Zero default passwords, usernames, or bootstrap admin secrets in code or configs. | Clean up placeholder `GEMINI_API_KEY` / `APP_URL` lines from `.env.example` during release hygiene. |
| 16 | Strict CORS | Applicable (all Worker routes) | **FIXED LOCALLY** | Explicit origin allowlist in `worker/src/validation.ts` (`parseAllowedOrigins` strips `*`). No credentials header enabled. Added unconditional `Vary: Origin` whenever `Origin` header is present (including `OPTIONS` preflight) and `X-Content-Type-Options: nosniff` on `OPTIONS` (`workerSecurity.test.ts`). | Verify live CORS headers post-deployment. |
| 17 | Webhook HMAC | Not applicable (no webhooks) | **NOT APPLICABLE** | Zero webhook endpoints exist in `worker/src/`. | Re-evaluate if webhooks are added. |
| 18 | Source Map Protection | Applicable (`vite.config.ts`, `dist/`) | **FIXED LOCALLY** | Explicit `build.sourcemap: false` added to `vite.config.ts`. Production build verified: `0` `.map` files and `0` `sourceMappingURL` markers in `dist/`. | Re-verify after CI/CD builds. |
| 19 | Production Log Sanitization | Applicable (Worker middleware, error handler, routes) | **FIXED LOCALLY** | Middleware logs only `{ level, requestId, method, path, status, durationMs }` on `>= 400` and `{ level, requestId, method, path, code, error }` on unhandled exceptions — zero request bodies, zero SQL text, zero crisis strings, zero secrets. `X-Request-Id` added for correlation; error responses forced to `Cache-Control: no-store`. | Review live Worker observability log sampling post-deployment. |
| 20 | Dependency Security | Applicable (root + `worker/`) | **PASS** | `npm audit --omit=dev --audit-level=high` (`0`), `npm --prefix worker audit --omit=dev --audit-level=high` (`0`), and full `npm audit --json` for both root and worker reported `{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`. | Lockfiles unchanged and reproducible; schedule periodic audits in CI. |

---

## 2. Three Scalability Layers Assessment

### SCALE 01 — Load Balancing & Distribution
- **Current architecture:** Cloudflare edge routes both `gitaclarity-ai` (Workers Static Assets) and `gitaclarity-api` (stateless Hono Worker) globally with zero external generative AI calls, single D1 database (`gitaclarity-prod`), and R2 bucket (`gitaclarity-assets`, `120` `.mp3` studio tracks).
- **Current bottlenecks:** Single D1 primary handles all reads/writes (hydration issues `3` queries per `80`-verse chunk — unpaginated `/api/v1/verses` runs `27` D1 queries per request!). Heavy read traffic on unpaginated `/api/v1/verses` will hit D1 CPU/read pressure first.
- **Recommended future changes (NOT implemented — require approval):** Enforce default pagination on `/api/v1/verses` for new clients, consider D1 Read Replicas once read load justifies, or serve immutable bulk corpus JSON snapshots directly from R2/static assets.

### SCALE 02 — Caching Strategy
| Content Class | Local Policy | Notes |
| --- | --- | --- |
| A. Immutable hashed assets (`/assets/*`) | `public, max-age=31536000, immutable` (`public/_headers`) | Cache-first in `public/sw.js` |
| B. Public verified verses (`/api/v1/verses*`) | `public, max-age=60` (2xx only); `no-store` on `4xx/5xx` | Versioned ETag / Cache API recommended for `>= 10k` DAU |
| C. Corpus metadata (`/api/v1/corpus/version`) | `public, max-age=60` | Short TTL respects withdrawals/updates |
| D. Studio audio (`/api/v1/audio/:lang/:file.mp3`) | `public, max-age=31536000, immutable` + `ETag` + `Range` | Supports byte-range streaming from R2 |
| E. Ask / semantic search (`POST /api/v1/ask`) | `no-store` | Prevents caching user queries |
| F. User-specific writes (`reports`, `feedback`) | `no-store` | Anonymous write-only |
| G. Signed sync (`GET /api/v1/sync`) | `no-store` (always, including errors) | Preserves anti-replay freshness & nonce uniqueness |
| H. Admin endpoints | Not present | N/A |
- **Asset hygiene note:** `public/assets/aistudio/file_00000000a7d082a7bdf7d05d58ef627f_e0853c7c.png` (`2.3 MB`) is **unreferenced** in `src/`, `index.html`, and `public/`, inflating `dist/` (`13M`). Recommend owner review before removal.
- **SW safety:** `public/sw.js` (`gitaclarity-core-v12`) excludes cross-origin and same-origin `/api/` paths, uses network-first for HTML navigations (`max-age=0, must-revalidate` in `_headers`).

### SCALE 03 — Auto Scaling & Traffic Scenario Estimates *(ESTIMATES — NOT load-test measurements)*
- **Measured bundle/data footprint:** `src/data/semanticIndex.json` `251 KB`; `worker/migrations/0002_seed.sql` `8.3 MB`; `dist/assets/index-*.js` `225.79 kB` (`62.97 kB` gzip); `dist/assets/corpus-verses-*.js` `4,456.99 kB` (`1,177.94 kB` gzip, lazy-loaded); `dist/assets/vendor-three-*.js` `573.97 kB` (`143.24 kB` gzip, lazy-loaded); `120` R2 MP3 tracks.
- **Traffic estimates (require real load testing before relying on them):**
  - **1,000 DAU:** Easily fits stateless Workers + single D1 + R2 free/entry tiers *(estimate; main risk is unpaginated `/api/v1/verses` bursts)*.
  - **10,000 DAU:** Likely manageable with current architecture **after** deploying `F-01` chunking + adding edge caching / default pagination on `/api/v1/verses` and monitoring D1 row-read volume *(estimate; requires load test)*.
  - **100,000 DAU:** Likely hits single-D1 concurrency/write contention on `rate_limits` table (`INSERT ... ON CONFLICT ...` + opportunistic `DELETE` on every `ask`/`report`/`feedback` request!) and high bandwidth on `corpus-verses` (`1.18 MB` gzip) + R2 audio egress *(estimate; recommend Cloudflare edge Rate Limiting binding + R2/CDN caching of versioned corpus snapshot + load testing)*.
  - **1,000,000 DAU:** Requires architectural review before commit — dedicated edge rate-limiting rules (removing D1 write hot-path), D1 read replicas or serving canonical verses from static R2 JSON bundles, strict Worker CPU profiling on `runAskKrishnaEngine` + `SEMANTIC_INDEX`, and real synthetic load testing *(estimate; do not claim readiness without load tests)*.

---

## 3. Future Deployment Gate Checklist *(DO NOT EXECUTE WITHOUT APPROVAL)*
1. Owner confirmation that the previously exposed Cloudflare API token has been revoked.
2. Fresh least-privilege `CLOUDFLARE_API_TOKEN` provisioned securely via environment/secret manager.
3. Explicit owner approval to deploy `gitaclarity-api` and `gitaclarity-ai`.
4. Offline Ed25519 keypair generation (`worker/scripts/generate-sync-keypair.mjs`), secret upload (`SYNC_SIGNING_PRIVATE_KEY_PKCS8`, `SYNC_SIGNING_KEY_ID`), and public SPKI pinning in `src/config/syncTrustKeys.ts`.
5. Production D1 backup taken prior to any migration.
6. Approval & execution of `worker/migrations/0005_fts_triggers.sql` (`F-08`).
7. Human Sanskrit editorial & license reconciliation (`CC-BY-4.0` vs `GPL-3.0`, `F-07`).
8. Official government/directory verification of regional helpline numbers (`F-06`).
9. Physical Android & iOS QA (layout, PWA install, offline shell, CSP console check, Web Speech dictation).
10. Cleanup decision on tracked `gitaclarity-ai-full-project.zip` (`4.2 MB`), unreferenced `2.3 MB` PNG, and placeholder `.env.example` keys (`F-03`).
11. Live smoke-test plan: `/api/v1/health`, `/api/v1/verses`, `/api/v1/verses?topic=duty`, `/api/v1/sync?since=0` (`signed` 200 or fail-closed 503), frontend CSP/HSTS/XFO/NOSNIFF headers, CORS `Vary: Origin`, and R2 Range audio playback.
12. Rollback plan (previous Worker version rollback IDs + D1 backup restore).
13. Post-deployment observability check (`observability.enabled` + `traces.enabled` verified in `worker/wrangler.toml`).
