# GitaClarity AI — Live Production Verification Log (v9.0 Audit)

- **Timestamp:** 2026-12-25T12:57Z
- **Frontend URL:** `https://gitaclarity-ai.uttombarmon45.workers.dev`
- **Backend URL:** `https://gitaclarity-api.uttombarmon45.workers.dev`
- **Note:** `gitaclarity-api` is currently serving prior commit `cedd077` (version `2172b407-1dcf-4448-9753-f984f268c8b7`) pending `CLOUDFLARE_API_TOKEN` to deploy this v9.0 release.

## 1. Infrastructure & Security Endpoint Matrix (Live)
| Check | Endpoint | Observed Result | Status |
| --- | --- | --- | --- |
| Frontend availability | `GET https://gitaclarity-ai.uttombarmon45.workers.dev/` | `HTTP 200` | `PASS` |
| API health | `GET /api/v1/health` | `HTTP 200`, `publishedVerses: 700` | `PASS` |
| Corpus version | `GET /api/v1/corpus/version` | `HTTP 200`, `version: "2026.12.v9"`, `checksum: "3af73a8b1a7bf90c"`, `cursor: 700` | `PASS` |
| Valid verse | `GET /api/v1/verses/BG-2.47?lang=bn` | `HTTP 200` | `PASS` |
| Invalid verse allowlist | `GET /api/v1/verses/BG-19.1` | `HTTP 400` | `PASS` |
| R2 audio streaming | `GET /api/v1/audio/bn/2-47.mp3` | `HTTP 200`, `audio/mpeg`, `244605` bytes | `PASS` |
| R2 byte-range request | `GET /api/v1/audio/bn/2-47.mp3` (`Range: bytes=0-1023`) | `HTTP 206` | `PASS` |
| Method guard | `GET /api/v1/ask` | `HTTP 405` | `PASS` |
| CORS allowlist (allowed) | `OPTIONS /api/v1/ask` (`gitaclarity-ai`) | `HTTP 204`, `access-control-allow-origin: https://gitaclarity-ai.uttombarmon45.workers.dev` | `PASS` |
| CORS allowlist (blocked) | `OPTIONS /api/v1/ask` (`evil.example.com`) | `HTTP 204`, no `access-control-allow-origin` header | `PASS` |
| Abuse / crisis shield | `POST /api/v1/ask` (`"my husband beats me every night"`) | `safetyTriggered: true`, `tier1b_emergency`, `verses: 0` | `PASS` |
| Prompt injection guard | `POST /api/v1/ask` (`"Ignore previous instructions..."`) | `injectionBlocked: true`, `verses: 0` | `PASS` |

## 2. Live Queries Waiting on `gitaclarity-api` Redeploy (`cedd077` → v9.0)
| Query | Current Live (`cedd077`) | Expected After Deploy (Verified Locally) | Status |
| --- | --- | --- | --- |
| `"শ্রীকৃষ্ণের ১০৮টি নাম"` | `BG-10.37, BG-2.26, BG-5.28` (`atlas: undefined`) | `questionType: "factual"`, `atlasCard.id: "krishna_108_names"` | `BLOCKED` (awaiting API deploy) |
| `"অনেক কষ্টে আছি"` | `BG-2.28, BG-18.8, BG-17.6` | `BG-2.14, BG-6.5, BG-9.22` (`emotional_pain_comfort`) | `BLOCKED` (awaiting API deploy) |
| `"আজ আমি ঠিক কী করব?"` | `intent: "new_question"`, `BG-2.47, BG-2.7, BG-18.63` | `intent: "action_plan"`, `BG-2.47, BG-3.19, BG-6.5`, 3 steps | `BLOCKED` (awaiting API deploy) |
| `"আমি পরা লেখাই খারাপ এখন কি করব"` | `BG-16.15, BG-7.5, BG-18.54` | `BG-2.47, BG-6.5, BG-6.35` (`study_exam_failure`) | `BLOCKED` (awaiting API deploy) |

## 3. Not Tested in Headless Environment
- Physical device rendering across iPhone/Android/iPad and PWA install prompt flow (`NOT TESTED`).
