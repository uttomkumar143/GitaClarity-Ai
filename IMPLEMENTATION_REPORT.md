# GitaClarity AI — Implementation Report (v7.0)

## Changes Applied Across v7.0 & Recent Baseline (`ceef01a` + Phase 2–4)

### 1. Factual Q&A, Bangla Spelling Tolerance & Strict Cutoff (`ceef01a`)
- **`src/core/textNormalize.ts`:** Added search-only `normalizePhoneticVariants()` (BN/Banglish/HI/EN spelling variants + decomposed Bengali nukta NFC exclusions + boundary-safe `কতো` normalization) and `isFactualQuestion()` (boundary-safe Bengali counters, explicit biographical phrases, exclusions for distress/philosophical terms like `पुनर्जन्म`/`आलस्य`).
- **`src/core/factualKnowledge.ts`:** Added `12` provenance-labeled factual Q&As (`gita_canonical` vs `puranic_tradition`), fixed mixed-script trigger typo `'श्रीकृष्ण अवतार'`, and kept English triggers clean.
- **`src/core/knowledgeRouter.ts`:** Routes factual Q&A first and blocks generic playbooks on factual questions.
- **`src/core/gitaIntelligence.ts`:** Enforces unmatched factual cutoff (`lowConfidence: true`, `verses: []`), gives factual replies precedence over generic `compare`, suppresses `doubtCard`, sets `questionType`/`factualProvenance`, and trims follow-up chips.

### 2. Phase 2–4 Minimal Targeted Repairs (This Commit)
- **`src/utils/storage.ts`:** Extended `clearAllPersistedState()` to also clear `gitaclarity_`-prefixed `sessionStorage` keys and exported `clearAppCachesAsync()` to safely remove `gitaclarity-*` Cache Storage entries.
- **`src/components/SettingsView.tsx`:** Wired `clearAppCachesAsync()` into Delete All Data confirmation and added an honest localized note clarifying that deletion covers this device while any anonymous feedback sent separately is stored apart from device profiles.
- **`src/components/AskKrishnaChat.tsx`:**
  - Added localized `lowConfBadge` (`"নিশ্চিত উত্তর পাইনি"` / `"No sufficiently verified answer found"` / `"पर्याप्त प्रमाणित उत्तर नहीं मिला"`) on `res.lowConfidence` replies.
  - Added localized factual provenance pill (`gita_canonical` vs `puranic_tradition`) inside `res.atlasCard` when `kind === 'factual'`.
  - Added concise localized `micDisclosure` clarifying that browser voice typing may require internet connectivity.
- **`tests/benchmarks/gitaclarity.benchmark.ts`:** Extended storage wipe test to cover `sessionStorage` isolation alongside `localStorage`, and added factual Q&A / spelling tolerance / provenance / boundary safety / script-isolation assertions.
