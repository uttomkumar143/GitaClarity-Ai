# GitaClarity AI — Test Results (v7.0)

**Execution Date:** 2026-12-24  
**Command:** `npm run build:semantic && npx tsc --noEmit && (cd worker && npx tsc --noEmit) && npm test && npx tsx --test tests/benchmarks/gitaclarity.benchmark.ts && VITE_API_BASE_URL="https://gitaclarity-api.uttombarmon45.workers.dev" npm run build`  
**Exit Code:** **`0`**

## Executed Results
| Check | Result | Details |
| --- | --- | --- |
| `npm run build:semantic` | PASS | `ok: true`, `corpusVersion: "2026.12.v9"`, `700` verses, `64` dims, `vocabSize: 1400`, `250.7 KB` raw (`99.7 KB` gzip), deterministic (0 diff) |
| `npx tsc --noEmit` (root) | PASS | `0` errors |
| `npx tsc --noEmit` (`worker/`) | PASS | `0` errors |
| `npm test` | PASS | **42 / 42 passed**, `0` failed (`4489.30 ms`) |
| `tests/benchmarks/gitaclarity.benchmark.ts` | PASS | **3 / 3 test suites passed** (`136` uniquely ID'd benchmark cases + canonical integrity/speakers/atlas/storage/crisis-redaction + factual Q&A/spelling/provenance/boundary/script-isolation, `3907.14 ms`) |
| `vite build` (`VITE_API_BASE_URL=...`) | PASS | Built in **`2.38s`** (`index-DmaifnwT.js`, `GitaAtlasView-B5hp27z5.js`, `semanticIndex-V47XIh3Z.js`) |

## Live Read-Only HTTP & Cloudflare Verification
- `GET https://gitaclarity-api.uttombarmon45.workers.dev/` → `200`
- `GET /api/v1/health` → `200` (`publishedVerses: 700`)
- `GET /api/v1/ask` → `405`
- `GET /api/v1/verses/BG-19.1` → `400`
- `GET /api/v1/verses/BG-2.47` → `200`
- `OPTIONS /api/v1/ask` (`Origin: https://evil.example.com`) → `204`, **no** `Access-Control-Allow-Origin`
- `OPTIONS /api/v1/ask` (`Origin: https://gitaclarity-ai.uttombarmon45.workers.dev`) → `204`, exact origin echoed
- `GET /api/v1/audio/bn/2-47.mp3` → `200`, `audio/mpeg`, `244605` bytes
- `GET /api/v1/audio/bn/2-47.mp3` (`Range: bytes=0-1023`) → `206`, `audio/mpeg`, `1024` bytes
- `GET /api/v1/audio/sa/2-47.mp3` → `200`, `audio/mpeg`
- `GET /api/v1/audio/bn/99-99.mp3` → `400`
- `POST /api/v1/ask` (`"শ্রি কৃষ্ণ কত তম আবতার"`) → still returned pre-`ceef01a` response (`emotion: "devotion_longing"`) because `gitaclarity-api` awaits redeploy with `CLOUDFLARE_API_TOKEN`.
