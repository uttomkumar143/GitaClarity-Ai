# GitaClarity AI — Technical Debt Register (v7.0)

| ID | Severity | Area | Description | Recommended Action |
| --- | --- | --- | --- | --- |
| TD-01 | High (Ops) | Deployment | `gitaclarity-api` Worker has no GitHub auto-build connected, causing temporary drift after pushes to `main` (currently `19b82105` vs frontend `f513131b` / commit `ceef01a`). | Redeploy `worker/` with `CLOUDFLARE_API_TOKEN` after pushing, or connect Cloudflare Workers Builds for `worker/`. |
| TD-02 | Medium | Bundle Size | Vite production build emits `index-*.js` at `~6.94 MB` (`~1.87 MB` gzip) because `src/data/verses.ts` (4.7 MB) is bundled eagerly. | Optionally lazy-load per-chapter verse payloads when refactoring reader startup. |
| TD-03 | Low | Dependencies | Root `package.json` still contains unused template packages (`@google/genai`, `express`, `dotenv`, `@types/express`) with zero runtime imports. | Remove in a dedicated dependency cleanup PR and regenerate `package-lock.json`. |
| TD-04 | Low | Safety | Regional helplines (`bd`, `in`, `us`, `uk`) in `SafetyGate.tsx` remain flagged `needsVerification: true`. | Periodically confirm regional phone numbers against official government sources; keep `findahelpline.com` primary. |
| TD-05 | Low | Onboarding State | `createInitialState()` in `src/utils/storage.ts` seeds 1 read verse (`BG-2.47`), 2 bookmarks, and 2 starter tasks on first launch. | Consider clearly labeling starter items or defaulting read count to `0` if strict zero-state analytics are preferred. |
| TD-06 | Low | Voice Input | Web Speech API (`SpeechRecognition`) support varies across browsers (e.g., Firefox/WebView) and typically requires internet connectivity. | Keep manual text editing & clear disclosure prominent (enhanced in Phase 2). |
