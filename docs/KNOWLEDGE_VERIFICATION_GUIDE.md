# GitaClarity AI — Knowledge Verification & Editorial Review Guide

This guide defines the human-reviewed workflow required for **any** addition, correction, license update, or scholarly verification of canonical scripture records in GitaClarity AI.

## 1. Non-Negotiable Rules
1. Never invent Sanskrit shlokas, verse IDs, translations, commentaries, page numbers, or reviewer names.
2. Only canonical `standard-700` verses (`Ch 1–18`, exact counts summing to `700`) with valid `computeVerseChecksum(id, sanskrit, editionId)` may be marked `PUBLISHED`.
3. Never reassign speaker attribution without verifying the Devanagari `उवाच` marker and surrounding dialogue context.
4. Keep the 5 knowledge domains strictly separated:
   - `gita_canonical` (verified text inside the 700 verses)
   - `puranic_tradition` (Mahābhārata / Puranic lineage outside the Gita verses)
   - `traditional_commentary` (Advaita, Bhakti, Karma readings — interpretive, not literal Sanskrit)
   - `modern_interpretation` (contemporary application)
   - `historical_or_academic_research` (dating/textual history with explicit acknowledgment of scholarly debate)

## 2. Human Verification Checklist (Per Verse / Batch)
1. **Sanskrit Text:** Compare Devanagari line-by-line against an approved critical/traditional edition (no OCR conjunct errors, proper danda/double-danda `।` / `॥`).
2. **Speaker Attribution:** Verify against the preceding `उवाच` marker (and narrator bridge `BG-2.10` = Sanjaya).
3. **Script Isolation:** Ensure Bengali (`bn`), English (`en`), and Hindi (`hi`) contain zero unintended mixed-script leaks or copyrighted purport prose copied verbatim.
4. **Translator & License Reconciliation:** Record actual upstream source edition, translator name (or honest original-translation credit), and **accurate license** (resolve `AUT-LIC-001`: `CC-BY-4.0` vs `GPL-3.0`).
5. **Reviewer Sign-Off:** Record reviewer name/initials, date (ISO UTC), and specific editorial note inside `review_history` (avoid bulk placeholder notes).
6. **Checksum & Automated Gates:** Run before proposing any merge:
   ```bash
   npm run autopsy
   npx tsc --noEmit
   (cd worker && npx tsc --noEmit)
   npm test
   npx tsx --test tests/benchmarks/gitaclarity.benchmark.ts
   ```
7. **Deployment Separation:** Never auto-promote `DRAFT` or `REVIEW` rows into `PUBLISHED`, and never mutate production D1/R2 without explicit backup, migration review, and owner approval.
