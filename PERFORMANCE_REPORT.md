# GitaClarity AI — Performance Engineering Report (v11 / `626b629`)

- **Bundler:** Vite v8.4.5 (`rolldown`)
- **Build Time (`626b629`):** **`5.99s`** (`✓ 2195 modules transformed`)
- **Service Worker:** `gitaclarity-core-v11` (`public/sw.js`)
- **Live Frontend Deployment:** `fc6720d2-b625-46b7-95a9-daea5abb79f5` (`2026-12-26T03:23:43.983088Z`, `assets/index-BxbqJlik.js`)

## 1. Critical Path & Code Splitting (`6810cb1` → `626b629`)
- **Original monolith entry (`6810cb1`):** `7,007.19 kB` (`1,886.47 kB` gzip)
- **Current initial critical JS preloaded on Home (`626b629`):** **`196.31 kB` gzip (-89.6% total initial JS; entry chunk `-96.6%`)**
  - `index-*.js`: `225.99 kB` (`63.89 kB` gzip)
  - `rolldown-runtime-*.js`: `0.59 kB` (`0.35 kB` gzip)
  - `vendor-react-*.js`: `217.83 kB` (`67.88 kB` gzip)
  - `vendor-icons-*.js`: `18.59 kB` (`6.62 kB` gzip)
  - `vendor-motion-*.js`: `149.34 kB` (`52.04 kB` gzip)
  - `core-meta-*.js` (`chapters.ts` + `checksum.ts`, `priority: 35`): `16.08 kB` (`5.53 kB` gzip)
- **Deferred off initial Home critical path (zero features removed):**
  - `corpus-verses-*.js` (verified `700`-verse offline corpus): `4,456.99 kB` (`1,177.93 kB` gzip) — loaded on `load` + idle (`startTransition`, no unnecessary Home re-render) or immediately upon non-home route navigation.
  - `knowledge-core-*.js` (playbooks, doubts, atlas, 108 names): `1,002.95 kB` (`279.73 kB` gzip) — lazy-loaded via `React.lazy()` views.
  - `vendor-three-*.js` + `CosmicLotusCanvas-*.js`: `573.97 kB` (`143.24 kB` gzip) + `5.14 kB` (`2.42 kB` gzip) — mounted after `load` + idle or first interaction.
  - `semanticIndex-*.js`: `252.83 kB` (`104.25 kB` gzip) — lazy-loaded on demand.
  - `AskKrishnaChat`, `VerseReader`, `DhyanaJournalView`, `GitaAtlasView`, `DecisionEngine`, `TopicHub`, `DailySwipeDeck`, `DailyDilemma`, `MemoryGraph`, `ActionLog`, `MyGitaDashboard`, `SettingsView`, `ShareCard`, `InfoModal`: all `React.lazy()`.

## 2. Key Root-Cause Fixes Enabling Mobile `45 → 99` & TBT `3,100ms → 130ms`
1. **`src/utils/checksum.ts` & `src/data/featuredVerse.ts` (`76beb44`):** Decoupled pure checksum/validation helpers and Home's verbatim `BG-2.47` preview from `src/data/verses.ts`, plus `core-meta` (`priority: 35`) in `vite.config.ts`, removing `4.46 MB` of scripture from initial Home boot.
2. **`src/components/3d/CosmicLotusCanvas.tsx` (`626b629`):** Replaced the continuous `8ms`/`90ms` software-WebGL polling loop with a single crisp static frame when `isSoftwareGl === true` (preserving full 60 FPS animated WebGL on hardware GPUs) and added `IntersectionObserver` + `visibilitychange` pausing.
3. **`src/components/hero/CosmicHero.tsx` & `src/App.tsx` (`626b629`):** Deferred 3D canvas mounting and background corpus prefetch until after `window.load` + idle (or immediate user interaction/navigation), wrapped state commits in `startTransition`, and avoided redundant full-Home re-renders when `BG-2.47` and `700`-verse count are unchanged.
4. **Assets & Images (`4a158a0`, `626b629`):** Preloaded `hero_krishna_arjuna.webp` (`38.0 KB`, `fetchpriority="high"`), non-blocking Google Fonts preload, WebP conversions (`-86%` to `-94%`), and explicit `width`/`height` + `loading="lazy"` + `decoding="async"` on below-the-fold crops (`ValueCards`, `DashboardPreview`, `CosmicFooter`).
5. **Accessibility (`626b629`):** Converted golden laurel seal text in `TrustAuthenticity.tsx` from SVG `<text>` + `aria-label` to centered HTML `<span>` overlay + `sr-only` suffix, clearing `label-content-name-mismatch`.

## 3. Real Chrome `158.0.8127.36` Lighthouse Results (Live Prod)
| Metric | Desktop Base → `4a158a0` → `76beb44` → **`626b629`** | Mobile Base → `4a158a0` → `76beb44` → **`626b629`** |
| --- | --- | --- |
| **Performance** | `78 → 88 → 93 →` **`100`** | `45 → 46 → 70 →` **`99`** |
| **Accessibility** | `100 → 100 → 100 →` **`100`** | `100 → 100 → 100 →` **`100`** |
| **Best Practices** | `96 → 96 → 96 →` **`100`** | `96 → 96 → 96 →` **`100`** |
| **SEO** | `92 → 100 → 100 →` **`100`** | `92 → 100 → 100 →` **`100`** |
| **LCP** | `1.5s → 1.5s → 0.3s →` **`0.4s`** | `7.9s → 7.8s → 1.3s →` **`1.4s`** |
| **TBT** | `370ms → 200ms → 210ms →` **`20ms`** | `3,100ms → 1,820ms → 3,060ms →` **`130ms`** |
| **CLS** | `0.005 → 0 → 0.005 →` **`0.005`** | `0 → 0 → 0 →` **`0`** |
| **Transfer Size** | `2,364 → 2,363 → 640 →` **`643 KiB`** | `2,364 → 2,364 → 640 →` **`627 KiB`** |

*Remaining minor opportunity:* `CosmicHeader.tsx` `cta_lotus.jpg` lacks explicit `width`/`height` (`unsized-images: 0.5`, zero CLS impact). Field INP on real devices is not measured here (`max-potential-fid`: Desktop `60 ms`, Mobile `260 ms`).
