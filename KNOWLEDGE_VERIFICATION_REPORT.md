# GitaClarity AI — Knowledge Verification Report (v9.0)

- **Corpus Edition:** `standard-700`
- **Corpus Version:** `2026.12.v9`
- **Live D1 Corpus Checksum:** `3af73a8b1a7bf90c` (`cursor: 700`)
- **Production Database Status:** READ-ONLY (unmodified during audit)

## 1. Canonical 700-Verse Integrity
- Total chapter count: **`18`** (`ch-01.ts` .. `ch-18.ts`), summing to **`700`** canonical verses.
- SHA-256 checksums: **700 / 700** pass `computeVerseChecksum(v.id, v.sanskrit, v.editionId)`.
- Duplicate / missing IDs: **`0`**.
- Trilingual completeness (`bn`, `en`, `hi` translation, context, `whyThisVerse`, `whatItDoesNotMean`, and 3 lenses `modern` / `advaita` / `bhakti`): **PASS** (test #41 in `npm test`).
- Verified-only retrieval: SQL queries strictly filter `status = 'PUBLISHED' AND withdrawn_at IS NULL`.

## 2. Speaker Attribution Distribution
Verified programmatically via `computeSpeakerCounts()` (`src/core/speakers.ts`):
- **Shri Krishna:** `574`
- **Arjuna:** `85`
- **Sanjaya:** `40`
- **Dhritarashtra:** `1`
- **Total:** `700`

## 3. Shri Krishna 108 Sacred Names (`src/core/krishna108Names.ts`)
- Total distinct names: **`108`** (unique `id`, `sanskrit`, `bengali`; `0` duplicates).
- **`gita_canonical`:** **`48`** names — every linked `BG-X.Y` verse exists in `standard-700` and was checked against the Devanagari text.
- **`puranic_tradition`:** **`60`** names — `verseIds` strictly empty (`[]`), clearly labeled as Puranic/Mahabharata lineage so no traditional name is falsely claimed as a Gita verse.
- Script isolation: **`0`** leaks across `sanskrit`, `bengali`, `meaning.bn`, `meaning.en`, `meaning.hi`.

## 4. Playbooks, Doubt Resolvers, Atlas & Factual Q&A
- **Upadesh Playbooks (`src/core/upadeshPlaybooks.ts`):** `81` entries (`0` bad refs, `0` script leaks, `81/81` Krishna-primary).
- **Doubt Resolvers (`src/core/doubtResolver.ts`):** `37` entries (`0` bad refs, `0` script leaks, `37/37` Krishna-primary).
- **Gita Encyclopedia:** `3` Shatkas, `18` chapters, `44` Tattvas.
- **Krishna Atlas:** `16` verified Gita epithets, `6` teaching stages, `4` seeker archetypes, `22` Arjuna Q&As.
- **Sanskrit Glossary:** `287` terms.
- **Factual Q&A:** `13` provenance-labeled entries (`gita_canonical` vs `puranic_tradition`).

## 5. Limitations & Non-Overclaiming Policy
- No copyrighted BBT purport prose is bundled.
- Unmatched factual questions (e.g., Krishna's height, price of food, number of Hindu gods) strictly return `lowConfidence: true, verses: []` rather than fabricating answers.
- Regional helpline numbers in `SafetyGate.tsx` remain marked `needsVerification: true` until verified independently against official government directories; `findahelpline.com` is the primary resource.
