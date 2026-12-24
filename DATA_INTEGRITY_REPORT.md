# GitaClarity AI — Data Integrity Report (v7.0)

**Date:** 2026-12-24  

## 1. Local Corpus vs Production D1 Parity
- **Local `VERIFIED_VERSES`:** `700` records, `700` unique IDs, `18` chapters, edition `standard-700`, version `2026.12.v9`.
- **Production D1 (`gitaclarity-prod`, read-only):** `700` `verses`, `2,100` `translations`, `6,300` `interpretations`, `2,100` `verses_fts`, `18` `chapters`, `8` `topics`, `1,763` `verse_tags`, `700` `sync_events`, `5` `corpus_versions`.
- **Checksum Verification:** `700 / 700` local verses match SHA-256 `computeVerseChecksum`. `corpus_versions` latest D1 entry: `2026.12.v9` (`3af73a8b1a7bf90c`).

## 2. Read-Only R2 Audio Storage Parity
- **Bucket:** `gitaclarity-assets` — **`120`** objects under `audio/{bn,en,hi,sa}/`.
- **Local Manifest:** `GENERATED_STUDIO_AUDIO` (`src/data/studioAudioManifest.ts`) — **`120`** entries.
- **MIME & Size Audit:** `0` invalid MIME types (100% `audio/mpeg`), `0` zero-byte objects.
- **Live HTTP Range Audit:** `GET /api/v1/audio/bn/2-47.mp3` → `200` (`244605` bytes), `Range: bytes=0-1023` → `206` (`1024` bytes), `sa/2-47.mp3` → `200`, `99-99.mp3` → `400`.
- **Freeze Compliance:** Zero R2 writes/deletes and zero changes to `studioAudioManifest.ts`.

## 3. Client Storage Key Registry (`src/utils/storage.ts`)
All `8` `gitaclarity_*` keys discovered by `rg` across `src/` are registered in `APP_STORAGE_KEYS`:
1. `gitaclarity_state_v5`
2. `gitaclarity_ambience_v1`
3. `gitaclarity_knowledge_overlay_v1`
4. `gitaclarity_ask_history_v1`
5. `gitaclarity_ask_depth_v1`
6. `gitaclarity_bookmarks_v1`
7. `gitaclarity_mood_log_v1`
8. `gitaclarity_daily_checkin_v1`

No unregistered `localStorage` keys exist in `src/`.
