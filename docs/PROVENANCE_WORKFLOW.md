# GitaClarity AI — Actionable Per-Verse Provenance & Licensing Workflow (`AUT-PROV-001` / `AUT-LIC-001`)

> **Status:** `NEEDS HUMAN REVIEW` — **No scholar identities, legal permissions, upstream license declarations, or `worker/migrations/0002_seed.sql` rows have been modified.**

This workflow operationalizes [PROVENANCE_REMEDIATION_PLAN.md](../PROVENANCE_REMEDIATION_PLAN.md) without fabricating identities, citations, or legal sign-offs.

---

## 1. Five Mandatory Evidence Dimensions (Strictly Separated)

Every verse manifest (`provenance/chapter-01.json` .. `chapter-18.json`, validated against [manifest.schema.json](../provenance/manifest.schema.json)) **must** separate:

| Dimension | Current Repo State (Verified Read-Only) | Required Evidence Before Upgrade |
|---|---|---|
| **1. Confirmed Source Ownership** | `700` canonical `standard-700` verses (`2026.12.v9`) exist in `src/data/verses.ts` and `0002_seed.sql` (`matchedIds=700/700`, `0` checksum mismatches). All share one generic string: `'Bhagavad Gita (Standard 700-Verse Edition) · Verified'`. | Exact edition title, publisher/repo URL, and commit SHA or archival identifier per verse (`sanskritOrigin`, `upstreamCommitOrEdition`, `evidenceRef`). |
| **2. Upstream Licensing** | `worker/scripts/generate-seed.ts` hardcoded `license = 'CC-BY-4.0'` across all `2,100` translations and `6,300` interpretations, while project build notes reference `vedicscriptures/bhagavad-gita` (`GPL-3.0`). **License conflict remains unresolved.** | Written legal/owner determination per field distinguishing `GPL-3.0` obligations (notice, source availability, share-alike scope) vs public-domain Sanskrit vs original content. **Do NOT alter `'CC-BY-4.0'` until signed off.** |
| **3. Translation Rights (`bn`, `en`, `hi`)** | All `2,100` translation rows declare `translator = 'GitaClarity Editorial Review'`. Build notes state `bn` was drafted directly from Sanskrit (no Archive.org OCR / no BBT prose), and `en`/`hi` referenced upstream editions. | Individual translator credit, `rightsBasis` (`ORIGINAL_AUTHORED`, `PUBLIC_DOMAIN`, `OPEN_LICENSE_COMPATIBLE`, or `LICENSE_OBLIGATION_REVIEW`), and explicit proof (`evidenceRef`). |
| **4. Editorial Review** | All `700` `review_history` rows carry bulk timestamp `'2026-12-22T02:50:00Z'` and note `'Initial verified publication'`. Automated checks verify structural integrity (`59/59` `उवाच` transitions, script isolation, `sha256-v2` digests). | Honest tier stays `AUTOMATED_STRUCTURAL_ONLY` until a real named Sanskrit/language reviewer records `reviewerName`, ISO UTC `reviewedAt`, and specific `reviewNote`. |
| **5. Missing Evidence** | Exact upstream commit/translator credits per verse; legal reconciliation of `CC-BY-4.0` vs `GPL-3.0`; named chapter-by-chapter human reviewers; official directory verification for crisis helplines (`needsVerification: true`). | Explicit non-empty `missingEvidence[]` list per verse until every item above has verifiable documentary proof. |

---

## 2. Step-by-Step Chapter Remediation Procedure (Human-Gated)

1. **Do NOT edit `worker/migrations/0002_seed.sql` directly.** Preserve the historical import trail transparently.
2. **Start with Chapter 1 (`47` verses) and Chapter 2 (`72` verses):**
   - Copy the schema structure from [manifest.schema.json](../provenance/manifest.schema.json).
   - Leave unknown fields explicitly `null` and keep `reconciliationStatus: "CONFLICT_PENDING_LEGAL"`, `verificationTier: "AUTOMATED_STRUCTURAL_ONLY"`, and `licenseVerified: false` until backed by evidence.
3. **Legal / Owner Gate (`AUT-LIC-001`):**
   - Confirm exact upstream sources for Sanskrit Devanagari, IAST, `en`, `hi`, and `bn`.
   - Record written sign-off before updating any license string or creating `THIRD_PARTY_NOTICES.md`.
   - Verify whether any third-party copyright applies to specific translators inside upstream datasets (never assume a repo's wrapper license covers embedded translations).
4. **Scholarly / Editorial Gate (`AUT-PROV-001`):**
   - Have a qualified human reviewer inspect Sanskrit conjuncts, danda markers, speaker attribution, and faithful `bn`/`en`/`hi` alignment chapter by chapter.
   - Append **new** `VERIFY` rows into `review_history` (preserving original `'Initial verified publication'` batch rows for auditability).
5. **Seed Pipeline Upgrade (only after Steps 3 & 4 are approved):**
   - Update `worker/scripts/generate-seed.ts` to read approved per-verse manifests instead of hardcoding `'GitaClarity Editorial Review'` and `'CC-BY-4.0'`.
   - Re-sign any resulting sync batch with the owner's server-side Ed25519 key (`SYNC_SIGNING_PRIVATE_KEY_PKCS8`).
   - Run `npm run autopsy`, `npm test`, `npm run build`, and disposable DB migration tests before proposing a production release.
6. **Public UI Honesty Rule:**
   - Never label verses as *"independently scholar-certified"* in user-facing UI while `verificationTier` is `AUTOMATED_STRUCTURAL_ONLY`.

---

## 3. Ready-to-Use Blank Manifest Entry (Zero Fabricated Values)

```json
{
  "id": "BG-1.1",
  "speaker": "dhritarashtra",
  "confirmedSourceOwnership": {
    "sanskritOrigin": null,
    "upstreamCommitOrEdition": null,
    "evidenceRef": null
  },
  "upstreamLicensing": {
    "declaredInSeed": "CC-BY-4.0",
    "verifiedUpstreamLicense": null,
    "reconciliationStatus": "CONFLICT_PENDING_LEGAL",
    "legalApprovalRef": null
  },
  "translationRights": {
    "bn": { "authorOrTranslator": null, "rightsBasis": "UNKNOWN", "licenseVerified": false, "evidenceRef": null },
    "en": { "authorOrTranslator": null, "rightsBasis": "UNKNOWN", "licenseVerified": false, "evidenceRef": null },
    "hi": { "authorOrTranslator": null, "rightsBasis": "UNKNOWN", "licenseVerified": false, "evidenceRef": null }
  },
  "editorialReview": {
    "verificationTier": "AUTOMATED_STRUCTURAL_ONLY",
    "reviewerName": null,
    "reviewedAt": null,
    "reviewNote": null
  },
  "missingEvidence": [
    "sanskrit_upstream_edition_and_commit_ref",
    "upstream_license_reconciliation_cc_by_4_vs_gpl_3",
    "bn_en_hi_translator_attribution_and_rights_basis",
    "named_human_sanskrit_reviewer_signoff"
  ]
}
```
