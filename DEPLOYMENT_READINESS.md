# GitaClarity AI — Deployment Readiness (v7.0)

| Component | Current Live Version | Status | Action Needed |
| --- | --- | --- | --- |
| Frontend (`gitaclarity-ai`) | `f513131b-44d0-400a-8466-5f278290742a` (`ceef01a`) | Auto-deploys from GitHub `main` | Push Phase 6 commit; Cloudflare Workers Builds updates automatically (~30–60s) |
| Backend API (`gitaclarity-api`) | `19b82105-86fd-46b4-a7de-478e47f4af94` (pre-`ceef01a`) | **Needs Redeploy** | Export `CLOUDFLARE_API_TOKEN` and run `cd worker && npx wrangler deploy` |
| D1 (`gitaclarity-prod`) | `2026.12.v9` (`700` verses, `2,100` `verses_fts`) | **Ready — Do NOT reseed** | Zero migrations needed (`0001`–`0004` already live) |
| R2 (`gitaclarity-assets`) | `120` MP3 tracks (`audio/{bn,en,hi,sa}/`) | **Frozen — Read-Only** | Zero uploads or changes required |

## Post-Deploy Verification Checklist (Run Once `gitaclarity-api` Is Redeployed)
1. `GET https://gitaclarity-api.uttombarmon45.workers.dev/api/v1/health` → `200`, `publishedVerses: 700`
2. `POST /api/v1/ask` with `"শ্রি কৃষ্ণ কত তম আবতার"` (`lang: "bn"`) → `questionType: "factual"`, `factualProvenance: "puranic_tradition"`, `atlasCard.id: "krishna_avatar"`, verses include `BG-4.7`, `BG-4.8`
3. `POST /api/v1/ask` with `"Which avatar is Lord Krishna?"` (`lang: "en"`) → `krishna_avatar`, `puranic_tradition`
4. `POST /api/v1/ask` with `"গীতায় কয়টি অধ্যায় ও শ্লোক আছে?"` (`lang: "bn"`) → `gita_chapter_verse_count`, `gita_canonical`
5. `POST /api/v1/ask` with `"শ্রীকৃষ্ণের প্রিয় খাবারের দাম কত?"` (`lang: "bn"`) → `lowConfidence: true`, `verses: []`
6. Confirm live `gitaclarity-ai` HTML serves the latest hashed bundle after push.
