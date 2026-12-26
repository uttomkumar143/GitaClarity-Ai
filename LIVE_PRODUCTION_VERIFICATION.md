# GitaClarity AI — Live Production Verification Log

- **Verified At:** `2026-12-26T03:28Z`
- **Frontend Worker (`gitaclarity-ai`):** `https://gitaclarity-ai.uttombarmon45.workers.dev`
  - Commit: `626b6294f7582c6fc5af75bcca4f7387f7a77d81` (`626b629`)
  - Version ID: `fc6720d2-b625-46b7-95a9-daea5abb79f5` (Deployment `3aa14203-b6bd-4fbc-936c-4035847b14e0`)
  - Deployed: `2026-12-26T03:23:43.983088Z`
  - Live bundle: `assets/index-BxbqJlik.js`, `assets/index-BGxkeG8w.css`, `sw.js` `gitaclarity-core-v11`
  - Preloads verified: `rolldown-runtime`, `vendor-react`, `vendor-icons`, `vendor-motion`, `core-meta`, `hero_krishna_arjuna.webp` (`0` `corpus-verses`/`knowledge-core`/`vendor-three`/`semanticIndex` preloads)
- **Backend Worker (`gitaclarity-api`):** `https://gitaclarity-api.uttombarmon45.workers.dev`
  - Version ID: `cfc60703-2930-4347-80f8-a8ce8d758cab` (Deployment `d8e1b487-f695-47a7-9c4e-62e168a56fac`, deployed `2026-12-25T13:01:03.104523Z` from `5b47d8b`)
  - Redeployment status: **`BLOCKED`** (`CLOUDFLARE_API_TOKEN` unset; awaiting exposed-token rotation)
  - D1 (`gitaclarity-prod`) & R2 (`gitaclarity-assets`): **Unmodified (READ-ONLY)**

## 1. Live Infrastructure, Audio & Security Audit (`2026-12-26T03:18Z–03:28Z`)
| Check | Endpoint | Observed Result | Status |
| --- | --- | --- | --- |
| Frontend availability | `GET https://gitaclarity-ai.uttombarmon45.workers.dev/` | `HTTP 200` (`assets/index-BxbqJlik.js`) | `PASS` |
| Web App Manifest | `GET /manifest.webmanifest` | `HTTP 200` | `PASS` |
| Robots.txt | `GET /robots.txt` | `HTTP 200` (`User-agent: * / Allow: /`) | `PASS` |
| Service Worker | `GET /sw.js` | `HTTP 200` (`gitaclarity-core-v11`) | `PASS` |
| API health | `GET /api/v1/health` | `HTTP 200`, `publishedVerses: 700` | `PASS` |
| Corpus version | `GET /api/v1/corpus/version` | `HTTP 200`, `2026.12.v9`, `standard-700`, `corpusChecksum: 3af73a8b1a7bf90c` | `PASS` |
| Incremental sync (`since=0`) | `GET /api/v1/sync?since=0` | **`HTTP 500`** `{"error":"Service temporarily unavailable."}` *(needs `BUG-API-01` deploy)* | **`BLOCKED`** |
| Full verses listing | `GET /api/v1/verses` | **`HTTP 500`** `{"error":"Service temporarily unavailable."}` *(needs `BUG-API-01` deploy)* | **`BLOCKED`** |
| Single canonical verse | `GET /api/v1/verses/BG-2.47` | `HTTP 200`, `PUBLISHED`, `standard-700`, checksum `360e8c09a5a4c6a5` | `PASS` |
| Invalid verse allowlist | `GET /api/v1/verses/BG-19.1` | `HTTP 400` | `PASS` |
| Security headers | `HEAD /api/v1/health` | `HSTS`, `CSP: default-src 'none'; frame-ancestors 'none'`, `Permissions-Policy`, `nosniff`, `DENY`, `no-referrer` | `PASS` |
| CORS allowlist (allowed) | `OPTIONS /api/v1/ask` (`gitaclarity-ai`) | `HTTP 204`, `access-control-allow-origin: https://gitaclarity-ai.uttombarmon45.workers.dev` | `PASS` |
| CORS allowlist (blocked) | `OPTIONS /api/v1/ask` (`evil.example.com`) | `HTTP 204`, no `access-control-allow-origin` header | `PASS` |
| R2 audio streaming | `GET /api/v1/audio/bn/2-47.mp3` | `HTTP 200`, `audio/mpeg`, `244605` bytes | `PASS` |
| R2 byte-range request | `GET /api/v1/audio/bn/2-47.mp3` (`Range: bytes=0-1023`) | `HTTP 206`, `1024` bytes | `PASS` |

## 2. Prior `POST /api/v1/ask` Matrix Verified Live on Unchanged `cfc60703` (`2026-12-25T13:02Z`)
All 12 functional/safety cases (`108_NAMES_BN`, `108_NAMES_BANGLISH`, `SINGLE_KESHAVA`, `SINGLE_DAMODARA`, `PAIN_COMFORT`, `SIMPLIFY_FOLLOWUP`, `ACTION_PLAN`, `STUDY_EXAM`, `AVATAR_FACTUAL`, `CRISIS_ABUSE`/`OBFUSCATED` with `verses: []`, `INJECTION`, UTF-8 > 16 KB `413`) plus 5-language checks (`BN`, `EN`, `HI`, `Banglish`, `Hinglish`) passed on `cfc60703`, which remains the live Worker revision.

## 3. Live `626b629` Emulated Browser Regression Pass (`2026-12-26T03:28Z`)
- **Desktop `1280×720` Home & Golden Seal:** `PASS` (`BG-2.47`, `700/700`, HTML overlay `VERIFIED / GITA / WISDOM` centered cleanly without overlapping wreath/lotus, Sources modal opens & closes, `0` horizontal overflow).
- **Mobile `360×800` Home & Ask Krishna:** `PASS` (`0` overflow, lazy `AskKrishnaChat` loaded & answered `"অনেক কষ্টে আছি"` with Krishna-primary `BG 2.14` & `BG 6.5`, collapsed header bar, `"Safety & Boundaries"` unclipped above bottom nav; minor note: pre-chat uncollapsed welcome header leaves a narrow ~30–40 px slit for chariot banner).
- **108 Sacred Names ASCII Search:** `PASS` (`"Gopala"` → `#49 Gopāla`, `"Keshava"` → `#2 Keśava` citing `1.31`, `2.54`, `3.1`).
- **Library (`VerseReader`):** `PASS` (`18 Chapters · 700 Verses · 700 Verified`, `BG-1.28` loads cleanly after leaving Home).
- **Tablet `768×1024` Drawer:** `PASS` (hamburger opens, tapping `Daily 5 Verses` navigates & auto-closes drawer).
- **Console Errors:** `0` JS runtime errors (only expected `HTTP 500` from `/api/v1/sync`).

## 4. Not Tested
- Physical Android Chrome, iPhone Safari, and iPad Safari hardware (`NOT TESTED — Physical hardware unavailable.`).
- Regional helpline phone numbers remain marked `needsVerification: true`.
