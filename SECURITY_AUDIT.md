# GitaClarity AI — Security Audit Report (v7.0)

**Date:** 2026-12-24  
**Scope:** Frontend (`src/`), Worker API (`worker/src/`), D1 (`gitaclarity-prod`), R2 (`gitaclarity-assets`), PWA (`public/sw.js`).

## 1. Verified Controls
| Control | Status | Evidence |
| --- | --- | --- |
| Zero External AI APIs / Keys | `VERIFIED_WORKING` | `0` hits for OpenAI/Anthropic/ElevenLabs/`@google/genai`/`LLM_API_KEY`/`env.AI`/`[ai]` in `src/`, `worker/src/`, `worker/wrangler.toml` |
| Strict CORS Allowlist (No `*`) | `VERIFIED_WORKING` | Live `OPTIONS /api/v1/ask`: `https://gitaclarity-ai.uttombarmon45.workers.dev` allowed; `https://evil.example.com` gets no `Access-Control-Allow-Origin` |
| Security Response Headers | `VERIFIED_WORKING` | `worker/src/index.ts:122-127` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control` |
| SQL Injection Prevention | `VERIFIED_WORKING` | All D1 queries use parameterized `.bind(...)` placeholders; FTS5 tokens sanitized to `[a-z0-9\u0980-\u09FF\u0900-\u097F]` and double-quoted |
| Input Bounds & Method Guards | `VERIFIED_WORKING` | Live `GET /api/v1/ask` → `405`; `GET /api/v1/verses/BG-19.1` → `400`; `GET /api/v1/audio/bn/99-99.mp3` → `400`; body size limits `16384` (`/ask`) & `4096` (`/ask/feedback`) |
| Rate Limiting (Hashed IP) | `VERIFIED_WORKING` | `checkAndIncrementRateLimit()` in `worker/src/index.ts:260-297` hashes IP via SHA-256 (`client_hash`) with opportunistic expiry cleanup |
| Prompt Injection Guard | `VERIFIED_WORKING` | `isPromptInjectionAttempt()` (`src/core/gitaIntelligence.ts:229-246`), verified by `GC-128..GC-130` |
| Citation Integrity | `VERIFIED_WORKING` | `enforceCitationIntegrity()` strips unverified `BG-X.Y` IDs outside the hydrated allowlist |
| Crisis Redaction (Server & Client) | `VERIFIED_WORKING` | Synchronous check in `AskKrishnaChat.tsx:678` prevents local persistence; `askKrishna.ts:220` + Worker `parseAskFeedbackBody()` redact crisis text before D1 insert |
| Scripture Immutability | `VERIFIED_WORKING` | Zero public write/update/delete routes for `verses`, `translations`, `interpretations`, or R2 audio |
| Safe JSON Backup Import | `VERIFIED_WORKING` | `SettingsView.tsx:41` caps file size at `2_000_000` bytes; `validateImportedBackup()` strips invalid IDs/shapes |
| No Tech-Stack Leaks in UI | `VERIFIED_WORKING` | `0` user-facing occurrences of `Cloudflare`, `D1`, `FTS5`, `BM25`, `RRF`, `Vector`, `Workers`, `SQLite`, `localStorage`, `API` in `src/components/` & `translations.ts` |

## 2. Findings & Remediation
- **Low (Remediated in Phase 2):** `clearAllPersistedState()` cleared all 8 `localStorage` keys (`APP_STORAGE_KEYS`), but did not clear app-prefixed `sessionStorage` keys or Cache Storage entries (`gitaclarity-*`). Added safe cleanup + explicit device-only confirmation notice.
- **Low (Documented):** `package.json` includes unused template dependencies (`@google/genai`, `express`, `dotenv`, `@types/express`). None are imported at runtime in `src/` or `worker/src/`.
- **Operational:** `gitaclarity-api` Worker needs redeployment with `CLOUDFLARE_API_TOKEN` so commit `ceef01a` factual Q&A guards are live server-side as well as client-side.
- **Note on Error Handling:** `worker/src/index.ts:130-140` logs only `{ level, method, path, error: err.name }` — never request bodies or user questions.
