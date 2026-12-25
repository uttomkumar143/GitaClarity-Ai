# GitaClarity AI v9.0 — Final Production Acceptance & Device QA Report

- **Date:** 2026-12-25
- **Baseline Deployed Backend:** `gitaclarity-api` (`cfc60703-2930-4347-80f8-a8ce8d758cab`)
- **Frontend:** `https://gitaclarity-ai.uttombarmon45.workers.dev` (auto-deploys from `main`)
- **Backend:** `https://gitaclarity-api.uttombarmon45.workers.dev`
- **Docs Baseline Commit:** `b6739e1129ca966a2ad21e0f14631bcec7b6b88b`
- **Production D1 & R2:** **UNMODIFIED (READ-ONLY)**

> **Honest Completion Statement:** Do **not** treat this release as 100% signed off yet: (1) physical Android/iPhone/iPad hardware testing was not run (only emulated browser viewports), (2) Lighthouse Mobile Performance scored `45` (driven by eager parsing of the offline 700-verse bundle), (3) `BUG-API-01` (`HTTP 500` on `GET /api/v1/sync?since=0` & `GET /api/v1/verses`) is fixed locally and awaiting one `gitaclarity-api` redeploy with a **rotated** Cloudflare API token, and (4) the previously exposed Cloudflare API token must be rotated by the account owner in the Cloudflare Dashboard.

---

## 1. Acceptance Category Matrix

| # | Category | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Android small & large screens (`360×800`, `412×915` **emulated**) | `PASS` *(with 1 minor fix)* | Zero horizontal overflow, `44×44` tap targets. Caught & fixed `~6.6px` mobile bottom clipping on `"Safety & Boundaries"` (`h-[calc(100dvh-13.5rem-...)]` in `AskKrishnaChat.tsx`). **Physical Android hardware: `NOT TESTED`.** |
| 2 | iPhone & iPad responsive layouts (`390×844`, `768×1024` **emulated**) | `PASS` *(with 1 fix)* | Zero horizontal overflow; `768×1024` bottom nav hidden, composer `533×44px`. Caught & fixed hamburger menu staying open on route change (`CosmicHeader.tsx`). **Physical iPhone/iPad hardware: `NOT TESTED`.** |
| 3 | Desktop & laptop layouts (`1280×720`, `1440×900` **emulated**) | `PASS` | Clean layout, `73px` header, `916×44px` composer, zero clipping or overflow. |
| 4 | Krishna-Arjuna artwork cropping & visibility | `PASS` *(with polish)* | Confirmed both Lord Shri Krishna (center-left) and Arjuna (right with bow) remain visible on `360×800`, `390×844`, and `1280×720`. Improved mobile crown headroom (`object-[64%_14%] sm:object-[64%_22%]`). Home hero artwork also verified clean. |
| 5 | Chat composer, navigation, scrolling & keyboard | `PASS` | `44×44` Speak/Ask buttons, readable textarea, `"অনেক কষ্টে আছি"` collapsed mobile bar to 1-line summary + returned `BG 2.14` & `BG 6.5`. `108 Names` filter pills verified (`108` / `48` / `60`); **caught & fixed ASCII search bug** (`"Gopala"`/`"Keshava"` returned `0` due to diacritics in `GitaAtlasView.tsx`). On-screen mobile soft-keyboard occlusion: **`NOT TESTED`** (requires physical device). |
| 6 | PWA installation & offline reading | `PARTIAL` | `/manifest.webmanifest` returned `HTTP 200` with valid JSON & 3 icons. Interactive install prompt & airplane-mode offline reading: **`NOT TESTED`** (sandbox lacks SW/network toggle hooks). |
| 7 | Service Worker updates & cache invalidation | `PARTIAL` | `public/sw.js` verified at `gitaclarity-core-v9` (automated test in `tests/security/workerSecurity.test.ts`). Live runtime `navigator.serviceWorker.getRegistrations()` / `caches.keys()`: **`NOT TESTED`** in isolated browser worker (`page.evaluate` unavailable). |
| 8 | Lighthouse Mobile & Desktop audits | `PASS` *(executed — Mobile Perf needs work)* | Ran real **Lighthouse + Google Chrome 158.0.8127.36** against live prod (`https://gitaclarity-ai.uttombarmon45.workers.dev`). See exact scores below. |
| 9 | Core Web Vitals (LCP, INP/FID, CLS, TBT, bundle sizes) | `PASS` *(measured)* | Exact values recorded in Section 2. Live field INP not available (lab Max Potential FID reported instead). |
| 10 | GitHub Actions CI | `PASS` | Added `.github/workflows/ci.yml` (`permissions: contents: read`) running `build:semantic`, root & worker `tsc`, `npm test`, benchmark suite, production `vite build`, `npm audit --omit=dev`, and `dist/` secret scan. |
| 11 | Security regression protection | `PASS` | Added `tests/security/workerSecurity.test.ts` (**7 tests**, wired into `npm test`): atomic rate limiter concurrency burst, `/api/v1/reports` crisis redaction, 6 security headers, UTF-8 multibyte byte caps, CORS allowlist, method/ID guards, crisis/injection shields, SW `v9`, tracked secret scan, and **`BUG-API-01` D1 SQL chunking**. |
| 12 | Accessibility (keyboard nav & reduced-motion) | `PASS` | Lighthouse Accessibility score: **`100 / 100`** (Desktop & Mobile). Keyboard `Tab` focus rings verified visually across header and composer. Fixed `label-content-name-mismatch` on seal button (`aria-hidden="true"` on decorative SVG in `TrustAuthenticity.tsx`). `prefers-reduced-motion` verified in code. |
| 13 | All 5 supported language inputs (live API) | `PASS` | Verified live (`HTTP 200`, all Krishna-primary): Bengali (`BG-2.47, 2.48, 3.19`, doubt `fruit_without_desire`), English (`BG-2.48, 2.38, 4.22`, `self_doubt_failure`), Hindi (`BG-2.62, 2.63, 2.56`, `anger_hurt`), Banglish (`BG-2.14, 9.22, 6.5`, `grief_loss`), Hinglish (`BG-2.47, 6.35, 2.48`, study counsel). |
| 14 | Rotate exposed Cloudflare API token | `BLOCKED` | **Zero** `cfat_` tokens exist in tracked source files (only the literal prefix string appears in `RED_TEAM_REPORT.md` & test regex). Token rotation itself requires the account owner in **Cloudflare Dashboard → Manage Account → API Tokens** (roll/revoke the old token and create a new least-privilege token). |

---

## 2. Real Lighthouse Audit Results (Google Chrome 158.0.8127.36)

| Metric | Desktop (Live Prod) | Mobile (Live Prod, 4× CPU Throttle) |
| --- | --- | --- |
| **Performance** | **`78 / 100`** | **`45 / 100`** |
| **Accessibility** | **`100 / 100`** | **`100 / 100`** |
| **Best Practices** | **`96 / 100`** | **`96 / 100`** |
| **SEO** | **`92 / 100`** *(before `robots.txt`)* | **`92 / 100`** *(before `robots.txt`)* |
| **FCP** | `0.5 s` | `1.6 s` |
| **LCP** | `1.5 s` | `7.9 s` |
| **TBT** | `370 ms` | `3,100 ms` |
| **CLS** | **`0.005`** | **`0`** |
| **Speed Index** | `1.4 s` | `3.3 s` |
| **TTI** | `1.9 s` | `9.9 s` |
| **Max Potential FID** *(lab proxy; field INP N/A)* | `260 ms` | `1,360 ms` |
| **Total Transfer Weight** | `2,364 KiB` | `2,364 KiB` |

**Why Mobile Performance is `45` (honest root cause):** The app intentionally bundles the verified offline 700-verse corpus (`corpus-verses`: `4,457.31 kB` / `1,178.12 kB` gzip) and `knowledge-core` (`1,002.95 kB` / `279.73 kB` gzip) eagerly on first load so offline reading and Ask Shri Krishna work without network calls. Entry JS chunk is `591.52 kB` (`160.92 kB` gzip). Future optimization: move `corpus-verses` to async dynamic `import()` after first paint.

---

## 3. Defects Caught & Fixed During Final Acceptance QA

| ID | Discovery Source | Severity | Defect | Fix Applied |
| --- | --- | --- | --- | --- |
| `BUG-API-01` | Lighthouse `errors-in-console` + live `curl` | **Critical** | `GET /api/v1/sync?since=0` (`200` rows) and `GET /api/v1/verses` (`700` rows) returned **`HTTP 500`** because SQL `IN (?, ...)` exceeded D1's 100 bound-parameter limit. | Added `chunkArray(items, 80)` in `worker/src/index.ts` (`hydrateVerses` & `/api/v1/sync`) + regression test in `tests/security/workerSecurity.test.ts`. *(Needs `gitaclarity-api` redeploy with rotated token.)* |
| `BUG-SEO-01` | Lighthouse `robots-txt` | Low | `/robots.txt` returned SPA HTML (`40 errors found`). | Added valid `public/robots.txt`. |
| `BUG-A11Y-01` | Lighthouse `label-content-name-mismatch` | Low | Decorative SVG text `"VERIFIED GITA WISDOM"` conflicted with button `aria-label`. | Added `aria-hidden="true"` to decorative `<svg>` in `src/components/trust/TrustAuthenticity.tsx`. |
| `BUG-UI-01` | Browser QA (`108 Names` tab) | Medium | ASCII search `"Gopala"` / `"Keshava"` returned `0` results due to IAST diacritics (`Gopāla`, `Keśava`). | Added NFD diacritic folding + `n.id` matching in `src/components/GitaAtlasView.tsx`. |
| `BUG-UI-02` | Browser QA (`360×800`, `390×844`, `412×915`) | Medium | `"Safety & Boundaries"` line clipped `~6.6px` by fixed mobile bottom nav. | Increased `AskKrishnaChat.tsx` mobile container clearance from `12rem` to `13.5rem`. |
| `BUG-UI-03` | Browser QA (`360×800`, `390×844`) | Low | Tight top headroom above Krishna's crown / Arjuna's head on mobile. | Shifted focal point to `object-[64%_14%] sm:object-[64%_22%]` in `AskKrishnaChat.tsx`. |
| `BUG-UI-04` | Browser QA (`768×1024`) | Low | Mobile/iPad hamburger menu could stay open on route changes. | Added `useEffect(() => { setOpenMenu(null); setMobileOpen(false); }, [route])` in `CosmicHeader.tsx`. |

---

## 4. Remaining Actions Required (Owner)
1. **Rotate the Cloudflare API Token (Mandatory):** Go to **Cloudflare Dashboard → Manage Account → API Tokens**, revoke the previously shared token, create a new Worker-scoped token, and never paste it in plain chat.
2. **Redeploy `gitaclarity-api` with the rotated token** to push the **`BUG-API-01`** D1 chunking fix live, then verify `GET /api/v1/sync?since=0` → `HTTP 200` and `GET /api/v1/verses` → `HTTP 200`.
3. **Physical Device Spot-Check:** Open on real Android/iPhone/iPad hardware to verify soft-keyboard handling, PWA install prompt, and offline reading.
4. **Regional Helplines:** Keep regional numbers marked `needsVerification: true` until independently verified against official government directories.
