# GitaClarity AI — Known Limitations (v7.0)

1. **Live API Pending Redeploy:** `gitaclarity-api` is currently serving Version `19b82105-86fd-46b4-a7de-478e47f4af94` (pre-`ceef01a`) until redeployed with `CLOUDFLARE_API_TOKEN`. The frontend (`gitaclarity-ai`) auto-deploys from `main`.
2. **Offline vs Online Capabilities:**
   - **Works Offline (after initial load):** Full `700`-verse library, `Ask Shri Krishna` local semantic/factual engine, `GitaAtlasView`, bookmarks/notes/dashboard, `ShareCard`, breathing timer, and Web Audio ambience.
   - **Requires Internet:** Dynamic Worker API sync/feedback (`POST /api/v1/ask/feedback`, `POST /api/v1/reports`) and streaming the `120` R2 MP3 audio tracks (`/api/v1/audio/*`).
3. **Browser Voice Input (Web Speech API):** Availability depends on browser engine (supported best in Chromium-based browsers; unavailable in some mobile WebViews/Firefox) and typically requires internet connectivity via the browser's speech service. Manual typing and editing always work offline.
4. **Regional Helplines (`SafetyGate.tsx`):** `findahelpline.com` is the primary verified directory. Individual country numbers (`bd`, `in`, `us`, `uk`) remain flagged `needsVerification: true` until confirmed periodically against official sources.
5. **Deterministic Engine Scope:** Zero external AI APIs are used. Unusual open-ended factual trivia outside the `12` verified factual entries, `18` chapter summaries, `44` concepts, `16` epithets, `37` doubts, and `287` glossary terms honestly triggers `lowConfidence: true` (`"নিশ্চিত উত্তর পাইনি"`) instead of guessing.
6. **Interactive Browser Visual Check:** Headless visual screenshot verification against live mobile viewport was not executed in this CLI session; mobile layout CSS/DOM structure was audited directly in `AskKrishnaChat.tsx` and verified by clean build.
