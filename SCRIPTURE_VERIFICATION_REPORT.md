# GitaClarity AI — Scripture Verification Report (v7.0)

**Corpus Edition:** `standard-700`  
**Corpus Version:** `2026.12.v9`  
**Source Verification Date:** 2026-12-24  

## 1. Canonical Counts & Integrity
- **Chapters:** `18` (local & D1 `chapters` table)
- **Verses:** `700` (`700` unique canonical IDs `BG-1.1`..`BG-18.78`, `0` duplicates)
- **Checksum Verification:** `700 / 700` match `computeVerseChecksum(v.id, v.sanskrit, v.editionId)` (automated assertion in `tests/benchmarks/gitaclarity.benchmark.ts` and `src/utils/logic.test.ts`).
- **D1 Cross-Check (Read-Only):**
  - `verses`: `700`
  - `translations`: `2,100` (`bn`, `en`, `hi`)
  - `interpretations`: `6,300` (`modern`, `advaita`, `bhakti` × 3 languages)
  - `verses_fts`: `2,100`
  - `corpus_versions` latest: `2026.12.v9` (`corpus_checksum`: `3af73a8b1a7bf90c`)

## 2. Speaker Attribution Verification (`src/core/speakers.ts`)
| Speaker | Label (BN) | Verified Count | Expected | Match |
| --- | --- | ---: | ---: | --- |
| Shri Krishna | `শ্রীকৃষ্ণ উবাচ` | **574** | 574 | YES |
| Arjuna | `অর্জুন উবাচ` | **85** | 85 | YES |
| Sanjaya | `সঞ্জয় উবাচ` | **40** | 40 | YES |
| Dhritarashtra | `ধৃতরাষ্ট্র উবাচ` | **1** | 1 | YES |
| **Total** | — | **700** | 700 | YES |

Spot-checks verified in automated tests: `BG-1.1` (`dhritarashtra`), `BG-1.28` (`arjuna`), `BG-2.10` (`sanjaya`), `BG-2.47` (`krishna`).

## 3. Factual Q&A Provenance Discipline (`src/core/factualKnowledge.ts`)
- Total entries: **`12`**, every entry explicitly tagged with:
  - `gita_canonical`: Explicitly stated inside the 700-verse Bhagavad Gita (`gita_chapter_verse_count`, `gita_speaker`, `gita_battlefield`, `gita_narrator_sanjaya`, `pandavas_kauravas`, `why_gita_spoken`).
  - `puranic_tradition`: Mahabharata/Puranic tradition not numerically narrated inside the Gita (`krishna_avatar`, `krishna_parents`, `krishna_birthplace`, `krishna_yuga`, `dashavatara_list`, `mahabharata_vs_gita`).
- Script isolation verified across all `12 × 3 × 3 = 108` localized factual fields plus all `6` provenance labels (`isScriptMatch`).

## 4. Knowledge Module Counts
- `UPADESH_PLAYBOOKS`: **`78`** unique entries
- `DOUBT_RESOLVERS`: **`37`** unique entries
- `GITA_TATTVAS`: **`44`** unique concepts (`3` Shatkas, `18` chapter summaries)
- `KRISHNA_EPITHETS`: **`16`** verified epithets (`6` teaching stages, `4` seeker types)
- `ARJUNA_QA_MAP`: **`22`** Q&A entries
- `SANSKRIT_GLOSSARY`: **`287`** unique terms

## 5. Known Limitations
- Scholarly translation nuances vary across sampradayas; GitaClarity AI distinguishes canonical Sanskrit, translation, and interpretive lenses (`modern`, `advaita`, `bhakti`).
- Puranic Dashavatara numbering shows minor regional variations for the 8th/9th slots (noted inside `dashavatara_list`).
