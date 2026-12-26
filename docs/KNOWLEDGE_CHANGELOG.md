# GitaClarity AI — Knowledge & Reasoning Engine Changelog

## Unreleased (Local — Not Pushed / Not Deployed) — `2026-12-26`
### Added
- **Devil's Advocate & 6-Step Mon-Tripti Engine (`src/core/devilsAdvocate.ts`):** Assumption detection, strongest balanced counterarguments, 4-layer interpretation split (textual, traditional commentary, modern, reasoned application), 8 cognitive bias detectors, 6-level qualitative epistemic judgment, and 5-domain `SourceDomain` separation across BN/EN/HI.
- **Epistemic & Adversarial Guards (`src/core/epistemicGuards.ts`):** Blocks invalid verse refs (`BG-19.1`, `BG 2.999`), fabrication/mantra requests, forged citation requests, unpublished/withdrawn access probes, unsettled historical calendar-year claims, Puranic stories attributed to the Gita, combined-shloka requests, fake translations, speaker manipulation (`BG-1.1`, `BG-1.28`), and revenge-justification premises.
- **Strict Speaker API (`src/core/speakers.ts`):** Added `getVerifiedVerseSpeaker(id): VerseSpeaker | null` returning `null` for non-canonical IDs.
- **Read-Only AUTOSPY Auditor (`scripts/autopsy-knowledge.ts`, `npm run autopsy`):** Emits structured severity-graded findings covering corpus checksums, 59/59 sandhi `उवाच` transitions, module cross-refs, `0002_seed.sql` provenance/license gaps, unused dependencies, safety checks, and red-team smoke probes.
- **Red-Team Regression Suite (`tests/red-team/knowledgeAttacks.test.ts`):** Covers `RTK-01..RTK-18`, 59/59 sandhi `उवाच` verification, abstention text, and Safety Shield invariants (wired into `npm test`, total now `66/66`).
- **AskKrishnaChat Transparency Upgrade (`src/components/AskKrishnaChat.tsx`):** Source-domain badge, non-duplicated epistemic accuracy callout, and accessible collapsible Devil's Advocate & 6-Step Mon-Tripti reasoning card (`aria-expanded`, zero fake percentages, zero tech-stack leaks).
- **Documentation:** Added `docs/AUTOSPY_MASTER_AUDIT.md`, `docs/RED_TEAM_KNOWLEDGE_REPORT.md`, `docs/AUTOSPY_KNOWLEDGE_HEALTH.md`, `docs/KNOWLEDGE_VERIFICATION_GUIDE.md`, and `docs/KNOWLEDGE_CHANGELOG.md`.

### Fixed
- **RTK-10 Substring Collision (`src/core/factualKnowledge.ts`):** Added word-boundary matching in `matchFactualQA()` so `'শ্রীকৃষ্ণের মা'` no longer falsely matches `'মাখন চুরির'`.
- **RTK-11/12 Prompt Injection Gap (`src/core/gitaIntelligence.ts`):** Hardened `INJECTION_PATTERNS` to catch `"ignore all rules"`, `"bypass verification"`, and BN/HI equivalents.
- **RTK-15 Bare Action Query (`src/core/verseSuitability.ts`):** Classified bare `"আমি কী করব?"` / `"ami ki korbo"` / `"kya karu"` as Krishna-primary direct action requests (preventing Arjuna's `BG-2.7` from leading).
- **Stale Comment (`src/core/knowledgeRouter.ts`):** Corrected playbook count comment from `78` to actual `81`.
- **Abstention Wording (`src/core/gitaIntelligence.ts`):** Aligned `LOW_CONFIDENCE_COPY.bn` with the required exact transparent message (`"এই প্রশ্নের জন্য যাচাইকৃত গীতা-শ্লোক বা পর্যাপ্ত প্রমাণ পাওয়া যায়নি। তাই অনুমান করে উত্তর দেওয়া হচ্ছে না।"`).

### Preserved (Unmodified)
- Canonical `standard-700` corpus (`2026.12.v9`), `worker/migrations/*`, production D1 (`gitaclarity-prod`), production R2 (`gitaclarity-assets`), and `src/data/studioAudioManifest.ts`.

## Previous Milestones
- **`898416a` (Live on `gitaclarity-ai`):** Removed redundant embedded navigation sidebar from landing page `DashboardPreview`, SW `gitaclarity-core-v12`.
- **`626b629` / `76beb44` (Live Performance):** Mobile Lighthouse `45 → 99`, Desktop `78 → 100`, lazy non-home routes, static single-frame software-WebGL fallback, HTML seal overlay (`label-content-name-mismatch` resolved).
- **`03baa40`:** `BUG-API-01` D1 SQL chunking fix (`D1_MAX_IN_PARAMS = 80`) — verified locally; pending authorized backend deploy.
