# GitaClarity AI — Production Baseline Audit (v6.0)

**Date:** 2026-12-24  
**Repository:** `uttomkumar143/GitaClarity-Ai` (`https://github.com/uttomkumar143/GitaClarity-Ai.git`)  
**Branch:** `main`  
**Verified HEAD before v6.0 audit edits:** `1c4fbb3f83d2afa2e876ab6915dcd5fbb9d8e34e` (`1c4fbb3`)  
**Baseline commit `daa7ed8`:** Present in history (`git cat-file -t daa7ed8` → `commit`)

---

## 1. Architecture & Zero-External-AI Compliance
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + Framer Motion + Three.js (`CosmicLotusCanvas.tsx`), deployed as static assets on Cloudflare Workers (`gitaclarity-ai`, Version `fec3e6c5-d6a1-49fa-9986-c290412534a9`).
- **Backend API:** Hono + Cloudflare Workers (`gitaclarity-api`, Version `5b01a12a-96a1-45c4-90af-a6b34a13b7d4`) with D1 (`gitaclarity-prod`, ID `a4c0caef-2099-47a8-a817-bbb31da34850`) and read-only R2 (`gitaclarity-assets`, `120` audio objects untouched).
- **Zero External AI Runtime:** `grep` confirmed **0** imports of `@google/genai`, OpenAI, Anthropic, ElevenLabs, `LLM_API_KEY`, or `[ai]` / `env.AI` in `src/` or `worker/src/`.
- **Risk Note:** `package.json` still lists unused template dependencies (`@google/genai`, `express`, `dotenv`, `@types/express`) from the initial AI Studio scaffold. They are not imported or bundled in runtime code.

---

## 2. Canonical Scripture Integrity (`standard-700 / 2026.12.v9`)
- **Total verses:** `700` | **Unique IDs:** `700` | **Duplicates:** `0`
- **Invalid chapter/verse references:** `0` | **Chapter count mismatches:** `0` (`[]`)
- **Missing required fields (`sanskrit`, `transliteration`, `bn/en/hi` translations, `context`, `whyThisVerse`, `whatItDoesNotMean`):** `0`
- **Checksum mismatches (`computeVerseChecksum`):** `0`
- **Corpus checksum digest (SHA-256 over `id|checksum` lines):** `880a3bb80798023f4f15331ad6b865422c24e0548c9e53bcdbec855208d5776a`
- **Canonical speaker counts (verified from Devanagari `उवाच` transitions + `BG-2.10` Sanjaya bridge):**
  - `krishna`: `574`
  - `arjuna`: `85`
  - `sanjaya`: `40`
  - `dhritarashtra`: `1`
  - **Total:** `700`

---

## 3. Feature & Knowledge Atlas Inventory
- **`src/core/gitaEncyclopedia.ts`:** `3` Shatkas, `18` Chapters (with computed speaker ratios), `44` Tattvas.
- **`src/core/krishnaAtlas.ts`:** `16` Devanagari-verified epithets, `6` teaching psychology stages, `4` seekers (`BG-7.16`), dear devotee qualities (`BG-12.13–20`), Vibhuti/Vishwarupa guides, `22` chronological Arjuna Q&As.
- **`src/core/sanskritGlossary.ts`:** `287` distinct verified terms (`Devanagari`, `IAST`, `BN/EN/HI`, modern examples, verse IDs).
- **`src/core/upadeshPlaybooks.ts`:** `78` distinct trilingual playbooks.
- **`src/core/doubtResolver.ts`:** `37` distinct 6-part persuasive Doubt Resolvers.
- **`src/core/knowledgeRouter.ts`:** Unified deterministic cross-link router.
- **`src/data/semanticIndex.json`:** `version: 2`, `64` dimensions, `700` verses, embedded speakers (`250.7 KB` raw / `99.9 KB` gzipped).
- **UI modules:** `AskKrishnaChat.tsx`, `GitaAtlasView.tsx` (lazy-loaded), `VerseReader.tsx` (upgraded in v6.0 audit to display canonical speaker badge), `TopicHub.tsx`, `SafetyGate.tsx`, `TermsSafetyModal.tsx`, `SettingsView.tsx`, `TrustAuthenticity.tsx`, `DecisionEngine.tsx`, `ShareCard.tsx`, `AudioPlayer.tsx`.

---

## 4. Security, Privacy & Production Data Freeze
- **D1 Migrations present:** `0001_schema.sql`, `0002_seed.sql`, `0003_fts.sql` (`2,100` `verses_fts` rows), `0004_feedback.sql` (`ask_feedback` table, verified empty `0` rows after QA cleanup).
- **R2 Freeze:** `gitaclarity-assets` (`120` tracks) and `src/data/studioAudioManifest.ts` are untouched. Read-only `GET`/`Range` checks verified `200`/`206`.
- **CORS:** Strict origin allowlist (`ALLOWED_ORIGINS`, no wildcard `*`). `evil.example.com` verified blocked.
- **Rate Limiting:** SHA-256 IP bucketed per namespace (`reports`, `ask`, `feedback`).
- **Safety Shield (`src/core/safetyShield.ts`):** Runs prior to retrieval, roleplay, persistence, and feedback. Enforces `CRISIS_BLOCKED_VERSE_IDS` (`BG-2.13`, `BG-2.20`, `BG-2.22`, `BG-2.27`, `BG-8.5`, `BG-8.6`, `BG-11.32`, `BG-18.66`) on Tier 1, Tier 1B, and Tier 2. Tier 1/1B crisis text is never persisted locally or in `ask_feedback`.
- **Centralized Storage Keys (`APP_STORAGE_KEYS` in `src/utils/storage.ts`):** `gitaclarity_state_v5`, `gitaclarity_ambience_v1`, `gitaclarity_knowledge_overlay_v1`, `gitaclarity_ask_history_v1`, `gitaclarity_ask_depth_v1`, `gitaclarity_bookmarks_v1`, `gitaclarity_mood_log_v1`, `gitaclarity_daily_checkin_v1`. `clearAllPersistedState()` deletes only these app-owned keys.
- **Service Worker (`public/sw.js`):** Cache `gitaclarity-core-v8`; strictly skips non-GET and cross-origin requests (`if (url.origin !== self.location.origin) return`), preventing caching of `/api/v1/ask` or `/api/v1/ask/feedback`.
- **User-Facing Tech-Stack Leaks:** Verified `0` leaks in `src/components/` and `src/data/translations.ts` (excluding React JSX `fallback=` prop name and `JSON.parse()` code identifier).

---

## 5. Gaps Identified & Risk Register
| ID | Severity | Finding | Status |
| :--- | :--- | :--- | :--- |
| `R-01` | Medium | `VerseReader.tsx` did not yet render canonical speaker badges (`শ্রীকৃষ্ণ উবাচ` / `অর্জুন উবাচ` / `সঞ্জয় উবাচ` / `ধৃতরাষ্ট্র উবাচ`). | Fixed in v6.0 audit pass |
| `R-02` | Low | `clearAllPersistedState()` listed 8 storage keys inline rather than via a centralized `APP_STORAGE_KEYS` constant. | Fixed in v6.0 audit pass |
| `R-03` | Low | Minor BN/EN/HI phrasing variants for `simplify` / `go_deeper` (`সহজ ভাষায় বলো`, `সহজ করে বুঝাও`, `কারণসহ ব্যাখ্যা করো`, etc.) were not in the intent regex. | Fixed in v6.0 audit pass |
| `R-04` | Medium | Hardcoded helpline numbers in `SafetyGate.tsx` (`bd`, `in`, `us`, `uk`) require independent operator verification against official government/NGO portals prior to public launch. | Flagged `needsVerification: true` (`findahelpline.com` primary) |
| `R-05` | Low | Main frontend JS chunk (`index-*.js`) is ~`6.9 MB` raw / `1.86 MB` gzipped because `VERIFIED_VERSES` (all 700 trilingual verses) and knowledge router modules are eagerly imported. `GitaAtlasView` (`5.96 kB` gz) and `semanticIndex` (`104.24 kB` gz) are already code-split. | Documented; future perf optimization candidate |
| `R-06` | Low | Unused template deps (`@google/genai`, `express`, `dotenv`) remain in `package.json`. | Documented (zero runtime imports) |
| `R-07` | Info | Local shell does not persist `CLOUDFLARE_API_TOKEN`; redeploys require the temporary credential token when deploying via Wrangler. | Operational note |
