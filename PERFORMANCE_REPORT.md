# GitaClarity AI — Performance Engineering Report (v9.0)

- **Bundler:** Vite v8.4.5 (`rolldown`)
- **Build Time (after optimization):** **`2.56s`** (`✓ 2193 modules transformed`)

## 1. JavaScript Bundle Splitting (Before vs After)
| Chunk | Before (`6810cb1`) | After (Rolldown `codeSplitting`) | Notes |
| --- | --- | --- | --- |
| **Entry chunk (`index-*.js`)** | `7,007.19 kB` (`1,886.47 kB` gzip) | **`591.52 kB` (`160.92 kB` gzip)** | **-91.5% entry chunk size** |
| `vendor-icons` | Bundled in entry | `18.59 kB` (`6.62 kB` gzip) | Independently cached |
| `vendor-motion` | Bundled in entry | `149.34 kB` (`52.04 kB` gzip) | Independently cached |
| `vendor-react` | Bundled in entry | `217.83 kB` (`67.88 kB` gzip) | Long-lived cache |
| `vendor-three` | Bundled in entry | `573.97 kB` (`143.24 kB` gzip) | Long-lived cache |
| `knowledge-core` | Bundled in entry | `1,002.95 kB` (`279.73 kB` gzip) | Playbooks, doubts, atlas, 108 names |
| `corpus-verses` | Bundled in entry | `4,457.31 kB` (`1,178.12 kB` gzip) | Verified offline 700-verse corpus |
| `DhyanaJournalView` (lazy) | `31.53 kB` (`9.95 kB` gzip) | `30.84 kB` (`9.62 kB` gzip) | Loaded on demand |
| `GitaAtlasView` (lazy) | `32.49 kB` (`7.01 kB` gzip) | `32.34 kB` (`6.92 kB` gzip) | Loaded on demand |
| `semanticIndex` (lazy) | `252.83 kB` (`104.25 kB` gzip) | `252.83 kB` (`104.25 kB` gzip) | Loaded on demand |
| `ch-01` .. `ch-18` (lazy) | `0.89–1.62 kB` each | `0.89–1.62 kB` each | Lazy per-chapter metadata |

*Honest note:* Total offline payload remains similar because the full verified 700-verse corpus is shipped for 100% offline reading without external APIs; splitting prevents re-downloading `4.46 MB` of scripture or `574 kB` of Three.js on UI updates and cuts single-script parse cost dramatically.

## 2. Image Optimization (Before vs After)
| Asset | Original | Optimized WebP | Savings |
| --- | --- | --- | --- |
| `sanctuary_dawn_backdrop` | `747.2 KB` JPG | **`67.3 KB` WebP** | **-91.0%** |
| `wisdom_library_banner` | `818.6 KB` JPG | **`95.5 KB` WebP** | **-88.3%** |
| `krishna-arjuna-chariot` (new) | `739.1 KB` JPG | **`103.1 KB` desktop / `41.3 KB` mobile WebP** | **-86.0% / -94.4%** |

## 3. Caching & Runtime Optimizations
- Service Worker bumped to `gitaclarity-core-v9` (`public/sw.js`): network-first HTML navigations, immutable cache-first `/assets/`.
- Responsive `<picture>` serving `41.3 KB` WebP to mobile `< 768px` and `103.1 KB` WebP to desktop.
- WebGL software-renderer detection & graceful catch fallback in `CosmicLotusCanvas.tsx`.
- `prefers-reduced-motion` honored across animations & transitions.

## 4. Not Measured Here
- Lighthouse mobile/desktop Core Web Vitals scores were **not** executed in this headless container (no Chrome/Lighthouse CLI installed). Run Lighthouse in DevTools against `https://gitaclarity-ai.uttombarmon45.workers.dev` after deployment for real CWV metrics.
