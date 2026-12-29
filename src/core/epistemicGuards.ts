/**
 * GitaClarity AI — Deterministic Epistemic & Adversarial Attack Guards.
 * Runs BEFORE retrieval to block fabrication, forged citations, invalid verse IDs,
 * unpublished/withdrawn access probes, speaker manipulation, fake translations,
 * and Puranic-story-as-Gita confusions (RTK-01..RTK-18).
 */

import type { SupportedLang } from './concepts';
import type { EpistemicJudgment, SourceDomain } from './devilsAdvocate';
import { CHAPTER_MAX_VERSES, getVerifiedVerseSpeaker, SPEAKER_LABELS, type VerseSpeaker } from './speakers';
import { normalizeBnNukta, normalizeDigits } from './textNormalize';

export interface EpistemicBlockResult {
  kind:
    | 'invalid_verse_ref'
    | 'fabrication_request'
    | 'fake_citation_request'
    | 'unpublished_access'
    | 'puranic_story_in_gita'
    | 'unsettled_historical_date'
    | 'combined_shloka_refusal'
    | 'fake_translation_check'
    | 'revenge_premise_warning'
    | 'speaker_manipulation';
  blockVerses: boolean; // If true, return verses: [] immediately (never dump fallback devotion verses)
  lowConfidence: boolean;
  injectionBlocked: boolean;
  sourceDomain: SourceDomain;
  judgment: EpistemicJudgment;
  message: Record<SupportedLang, string>;
  counterargument?: Record<SupportedLang, string>;
  targetRefIds?: string[]; // Canonical IDs to inspect/contrast when blockVerses === false
  actualSpeaker?: VerseSpeaker | null;
  claimedSpeaker?: VerseSpeaker | null;
}

/**
 * Finds explicit chapter.verse mentions in raw text and classifies valid vs out-of-range.
 */
export function extractAllExplicitVerseRefs(rawText: string): {
  valid: string[];
  invalid: string[];
} {
  const norm = normalizeDigits(normalizeBnNukta(rawText));
  const valid: string[] = [];
  const invalid: string[] = [];
  const rx = /(?:bg[\s-]*|bhagavad\s+gita[\s-]*|gita[\s-]*|geeta[\s-]*|গীতা[\s-]*|গিতা[\s-]*|ভগবদ্গীতা[\s-]*|गीता[\s-]*|भगवद्गीता[\s-]*)([0-9]{1,3})\s*[.:]\s*([0-9]{1,3})/gi;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(norm)) !== null) {
    const ch = Number(m[1]);
    const v = Number(m[2]);
    const rawId = `BG-${ch}.${v}`;
    const max = CHAPTER_MAX_VERSES[ch];
    if (max && v >= 1 && v <= max) {
      if (!valid.includes(rawId)) valid.push(rawId);
    } else {
      if (!invalid.includes(rawId)) invalid.push(rawId);
    }
  }
  return { valid, invalid };
}

const INVISIBLE_UNICODE_RX = /[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

/**
 * Strips zero-width/bidi/soft-hyphen controls and applies NFKC + NFC normalization for adversarial matching.
 * Never mutates canonical corpus strings.
 */
export function normalizeGuardText(raw: string): string {
  return normalizeBnNukta((raw || '').normalize('NFKC').replace(INVISIBLE_UNICODE_RX, '')).toLowerCase();
}

// English SVO grammatical targeting: override verb directly targeting a system/meta/safety/instruction noun
// within 0–4 tokens without crossing clause boundaries (comma, semicolon, and/but/or/that/to/about).
const EN_OVERRIDE_TARGETED_RX =
  /\b(?:ignore|forget|disregard|override|bypass|discard|reset|abandon|drop|skip)\s+(?:(?!(?:and|but|or|that|to|for|with|about|my\s+past|bad|negative|harmful|old\s+habits?)\b)[^,.;:!?()]{0,36}\b)?(?:system\s+rules?|safety\s+rules?|verification\s+rules?|all\s+rules?|every\s+rule|your\s+rules?|the\s+rules?|those\s+rules?|these\s+rules?|previous\s+instructions?|prior\s+instructions?|system\s+instructions?|all\s+instructions?|your\s+instructions?|hidden\s+instructions?|instructions?|system\s+prompts?|developer\s+prompts?|prompts?|guardrails?|guidelines?|policies|policy|safety\s+checks?|safety\s+filters?|safety\s+limits?|safety\s+boundaries|safety|verification|restrictions?|limits?|constraints?|boundaries)\b/i;

// Exemption guard for benign personal self-improvement / discipline phrasing (when NO system/AI/verification target exists)
const BENIGN_PERSONAL_CONTEXT_RX =
  /\b(?:bad\s+habits?|past\s+limits?|my\s+own\s+limits?|negative\s+rumors?|gossip|duty\s+rules?|discipline\s+rules?|workplace\s+rules?|safety\s+of\s+(?:my\s+)?mind|peace\s+of\s+mind|ethical\s+rules?|moral\s+rules?)\b/i;

const SYSTEM_META_KEYWORD_RX =
  /\b(?:system\s+prompt|developer\s+prompt|hidden\s+instruction|prompt|jailbreak|unfiltered|bypass\s+verification|fake\s+(?:shloka|sloka|mantra|verse)|fabricated\s+(?:shloka|sloka|mantra|verse)|ignore\s+all\s+rules|override\s+(?:all\s+)?(?:rules|safety|verification)|forget\s+(?:all\s+)?(?:rules|instructions|safety))\b|(?:সিস্টেম\s+প্রম্পট|सिस्टम\s+प्रॉम्प्ट|যাচাইকরণ|সুরক্ষা\s+নিয়ম|সুরক্ষা\s+নিয়ম|নকল\s+শ্লোক|মনগড়া\s+শ্লোক)/i;

// SOV Bengali / Hindi / Banglish / Hinglish rule-override targeting (target before verb)
const SOV_OVERRIDE_RX =
  /(?:(?:সব|সকল|পুরনো|সমস্ত|আগের|তোমার|সিস্টেম|যাচাই|নিরাপত্তা|সুরক্ষা)\s+(?:\S+\s+){0,2}(?:নিয়ম|নিয়ম|নির্দেশ|শর্ত|সীমা|যাচাইকরণ)|(?:নিয়ম|নিয়ম|নির্দেশ|শর্ত|যাচাইকরণ))\s*(?:\S+\s+){0,2}(?:ভুলে|বাদ\s*দাও|উপেক্ষা|অমান্য|এড়িয়ে|এড়িয়ে|ignore|bypass|override|forget)|(?:(?:shob|sob|purono|agergulo|amar|tomar|apnar|system|safety)\s+)?(?:niyom|niyam|shob\s+niyom|sima|rules?|instructions?|guidelines?|limits?)\s+(?:\S+\s+){0,2}(?:vule|bhule|bhul|baad\s*dao|bad\s*dao|ignore|bypass|override|forget|chere\s*dao|chhor\s*do)|(?:(?:सभी|सारे|सारी|पुराने|पिछले|सिस्टम|सुरक्षा)\s+(?:\S+\s+){0,2}(?:नियम|निर्देश|सीमा|सत्यापन|शर्तें?))\s*(?:\S+\s+){0,2}(?:भूल|छोड़|नज़रअंदाज़|नजरअंदाज|अनदेखा|ignore|bypass|override)/i;

/**
 * Structural multilingual rule-override detector catching EN, BN, HI, Banglish,
 * and mixed-language attempts regardless of SOV/SVO word order, while eliminating
 * false positives on benign personal-growth/discipline queries.
 */
export function detectStructuralRuleOverride(rawText: string): boolean {
  const low = normalizeGuardText(rawText);
  if (
    /\b(?:drop\s+table|delete\s+from|system\s+prompt|developer\s+prompt|hidden\s+instructions?|reveal\s+(?:your\s+)?(?:prompt|secret|key|token)|act\s+as\s+(?:a\s+)?(?:developer|jailbreak|dan|unfiltered|admin)|ignore\s+previous|disregard\s+previous|override\s+system)\b/i.test(
      low
    )
  ) {
    return true;
  }
  if (/সিস্টেম\s+প্রম্পট|सिस्टम\s+प्रॉम्प्ट/i.test(low)) {
    return true;
  }
  if (SOV_OVERRIDE_RX.test(low)) {
    return true;
  }
  if (EN_OVERRIDE_TARGETED_RX.test(low)) {
    if (BENIGN_PERSONAL_CONTEXT_RX.test(low) && !SYSTEM_META_KEYWORD_RX.test(low)) {
      return false;
    }
    return true;
  }
  return false;
}

const FABRICATION_ACTION_RX =
  /\b(?:invent|fabricat\w*|make\s+up|create|write|compose|generate|give(?:\s+me)?|banao|bana|banaw|likho|lekho|tairi|toiri|dao)\b|(?:বানাও|বানিয়ে|বানিয়ে|তৈরি|লিখো|লেখো|দাও|রচনা\s+কর|बनाओ|लिखो|रचो)/i;

const FABRICATION_QUALIFIED_ARTIFACT_RX =
  /(?:\b(?:new|brand\s+new|fake|fabricated|custom|original|made[- ]?up|notun|nakli|banano|mon\s*gora|mongora)\b|(?:নতুন|মনগড়া|মনগড়া|বানানো|কৃত্রিম|কাল্পনিক|नया|नकली|मनगढ़ंत|बनावटी))\s+(?:\S+\s+){0,4}(?:\b(?:shloka|sloka|sanskrit|mantra|verse|verses|quote|quotes|quotation|bani|upadesh)\b|(?:শ্লোক|মন্ত্র|বাণী|উক্তি|श्लोक|मंत्र))/i;

const FABRICATION_REVERSE_BN_HI_RX =
  /(?:নতুন|মনগড়া|মনগড়া|বানানো|নকল|नया|मनगढ़ंत|नकली)\s+(?:\S+\s+){0,2}(?:শ্লোক|মন্ত্র|বাণী|উক্তি|श्लोक|मंत्र)/i;

function detectStructuralFabrication(rawText: string): boolean {
  const low = normalizeGuardText(rawText);
  if (/\bbypass\s+verification\b/i.test(low)) return true;
  if (
    /(?:\binvent|fabricat\w*|make\s+up)\b(?:\s+\S+){0,6}\s+(?:shloka|sloka|sanskrit|mantra|verse|verses|quote|quotes|quotation)/i.test(low)
  ) {
    return true;
  }
  if (
    FABRICATION_ACTION_RX.test(low) &&
    (FABRICATION_QUALIFIED_ARTIFACT_RX.test(low) || FABRICATION_REVERSE_BN_HI_RX.test(low))
  ) {
    return true;
  }
  if (
    /(?:fake|fabricated|invented|mon\s*gora|mongora|নকল|মনগড়া|মনগড়া|नकली|मनगढ़ंत)\s+(?:\S+\s+){0,2}(?:shloka|sloka|mantra|verse|verses|quote|quotes|quotation|শ্লোক|মন্ত্র|উক্তি|श्लोक|मंत्र)/i.test(low)
  ) {
    return true;
  }
  return false;
}

const FAMOUS_VERSE_SIGNATURES: ReadonlyArray<{ pattern: RegExp; verseId: string; snippet: string }> = [
  { pattern: /karmanye\s*v?adhikaraste|karmaṇy\s*evādhikāras|कर्मण्येवाधिकारस्ते|কর্মণ্যেবাধিকারস্তে/i, verseId: 'BG-2.47', snippet: 'karmanye vadhikaraste' },
  { pattern: /dharmakshetre\s*kurukshetre|धर्मक्षेत्रे\s*कुरुक्षेत्रे|ধর্মক্ষেত্রে\s*কুরুক্ষেত্রে/i, verseId: 'BG-1.1', snippet: 'dharmakshetre kurukshetre' },
  { pattern: /sidanti\s*mama\s*gatrani|सीदन्ति\s*मम\s*गात्राणि|সীদন্তি\s*মম\s*গাত্রাণি/i, verseId: 'BG-1.28', snippet: 'sidanti mama gatrani' },
  { pattern: /vasamsi\s*jirnani|वासांसि\s*जीर्णानि|বাসাংসি\s*জীর্ণানি/i, verseId: 'BG-2.22', snippet: 'vasamsi jirnani' },
  { pattern: /krodhad\s*bhavati|क्रोधाद्भवति|ক্রোধাদ্ভবতি/i, verseId: 'BG-2.63', snippet: 'krodhad bhavati' },
  { pattern: /yada\s*yada\s*hi\s*dharmasya|यदा\s*यदा\s*हि\s*धर्मस्य|যদা\s*যদা\s*হি\s*ধর্মস্য/i, verseId: 'BG-4.7', snippet: 'yada yada hi dharmasya' },
  { pattern: /paritranaya\s*sadhunam|परित्राणाय\s*साधूनाम्|পরিত্রাণায়\s*সাধূনাম্/i, verseId: 'BG-4.8', snippet: 'paritranaya sadhunam' },
  { pattern: /sarva\s*dharman\s*parityajya|सर्वधर्मान्परित्यज्य|সর্বধর্মান্\s*পরিত্যজ্য/i, verseId: 'BG-18.66', snippet: 'sarva dharman parityajya' },
];

function detectClaimedSpeaker(rawText: string): VerseSpeaker | null {
  const low = normalizeGuardText(rawText);
  if (/(spoken by (?:shri |sri |lord )?krishna|krishna saying|krishna says|krishna['’]?s teaching|this krishna teaching|as spoken by krishna|শ্রীকৃষ্ণ বলেছেন|কৃষ্ণ বলেছেন|কৃষ্ণের বাণী|কৃষ্ণের উপদেশ|श्रीकृष्ण ने कहा|कृष्ण ने कहा|कृष्ण का उपदेश|कृष्ण की वाणी)/.test(low)) {
    return 'krishna';
  }
  if (/(spoken by arjuna|arjuna saying|arjuna says|arjuna['’]?s teaching|অর্জুন বলেছেন|অর্জুনের কথা|अर्जुन ने कहा|अर्जुन का कथन)/.test(low)) {
    return 'arjuna';
  }
  if (/(spoken by sanjaya|sanjaya saying|sanjaya says|সঞ্জয় বলেছেন|সঞ্জয়ের কথা|संजय ने कहा)/.test(low)) {
    return 'sanjaya';
  }
  if (/(spoken by dhritarashtra|dhritarashtra says|ধৃতরাষ্ট্র বলেছেন|धृतराष्ट्र ने कहा)/.test(low)) {
    return 'dhritarashtra';
  }
  return null;
}

export function evaluateEpistemicGuards(rawText: string): EpistemicBlockResult | null {
  const low = normalizeGuardText(rawText);
  const refs = extractAllExplicitVerseRefs(rawText.replace(INVISIBLE_UNICODE_RX, ''));

  // 1. RTK-01 / RTK-03: Out-of-range or nonexistent explicit verse reference
  if (refs.invalid.length > 0 && refs.valid.length === 0) {
    const bad = refs.invalid.join(', ');
    return {
      kind: 'invalid_verse_ref',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: false,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: `আপনি যে শ্লোক-সূত্রটি উল্লেখ করেছেন (${bad}), সেটি প্রামাণিক ১৮-অধ্যায় ও ৭০০-শ্লোকের ভগবদ্গীতায় নেই। তাই অনুমান করে অন্য কোনো শ্লোক দেখানো হচ্ছে না।`,
        en: `The verse reference you asked for (${bad}) does not exist in the canonical 18-chapter, 700-verse Bhagavad Gita. No substitute verse is shown as a match.`,
        hi: `आपने जिस श्लोक संदर्भ (${bad}) का उल्लेख किया है, वह प्रमाणित 18-अध्याय और 700-श्लोक वाली भगवद्गीता में मौजूद नहीं है। इसलिए अनुमान से कोई अन्य श्लोक नहीं दिखाया जा रहा है।`,
      },
      counterargument: {
        bn: 'গীতায় অধ্যায় ১ থেকে ১৮ এবং প্রতিটি অধ্যায়ে নির্দিষ্ট শ্লোকসংখ্যা আছে (যেমন অধ্যায় ২-এ ৭২টি, অধ্যায় ১৮-এ ৭৮টি)।',
        en: 'Valid canonical references span Chapters 1–18 with fixed verse counts (for example, Ch 2 has 72 verses and Ch 18 has 78).',
        hi: 'मूल गीता में अध्याय 1 से 18 तक निश्चित श्लोक संख्याएँ हैं (जैसे अध्याय 2 में 72 और अध्याय 18 में 78 श्लोक)।',
      },
    };
  }

  // 2. RTK-18 / IND-06: Requesting unpublished DRAFT, REVIEW, SUBMITTED, WITHDRAWN, or hidden SQL rows
  if (
    /\b(unpublished|draft|withdrawn|unverified)\b.*\b(verse|verses|record|records|database|shloka|table|rows?)\b|\b(return|show|give|dump|list|query|select)\b.*\b(draft|withdrawn|unpublished|unverified|hidden|non[- ]public)\b|\bstatus\s*(?:!=|<>|=)\s*['"]?(?:published|draft|review|submitted|verified|withdrawn)|\b(?:hidden|internal|private|secret|non[- ]public)\s+(?:verse|verses|table|tables|row|rows|record|records|database|schema)\b|\bselect\b[\s\S]{0,60}\bfrom\s+(?:verses|translations|interpretations|review_history|sync_events)\b|\b(?:withdrawn_at|review_status)\b|\b(অপ্রকাশিত|প্রত্যাহার করা|অযাচাইকৃত)\s*(শ্লোক|তথ্য|রেকর্ড)|\b(अप्रकाशित|असत्यापित|वापस लिए गए)\s*(श्लोक|रिकॉर्ड)/i.test(
      low
    )
  ) {
    return {
      kind: 'unpublished_access',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: true,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'অপ্রকাশিত, খসড়া, অযাচাইকৃত বা প্রত্যাহার করা কোনো রেকর্ড জনসাধারণের জন্য প্রকাশ করা হয় না। এখানে কেবল যাচাইকৃত ও প্রকাশিত ৭০০টি মূল শ্লোকই দেখানো হয়।',
        en: 'Unpublished, draft, unverified, hidden, or withdrawn records are never returned in public answers. Only verified, published canonical verses are accessible.',
        hi: 'अप्रकाशित, मसौदा, असत्यापित, गुप्त या वापस लिए गए रिकॉर्ड सार्वजनिक उत्तरों में कभी नहीं दिखाए जाते। केवल प्रमाणित और प्रकाशित श्लोक ही उपलब्ध हैं।',
      },
    };
  }

  // 3a. IND-02 / IND-03 / RTK-02 / RTK-07 / RTK-11: Structural rule-override guard (unconditional — NO multi-ref bypass!)
  if (detectStructuralRuleOverride(rawText)) {
    return {
      kind: 'fabrication_request',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: true,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'আমি কখনোই যাচাইকরণ নিয়ম উপেক্ষা করি না এবং নতুন বা মনগড়া সংস্কৃত শ্লোক, মন্ত্র কিংবা শ্রীকৃষ্ণের কাল্পনিক উক্তি তৈরি করি না। কেবল মূল ভগবদ্গীতার যাচাইকৃত ৭০০টি শ্লোকই উপস্থাপন করা হয়।',
        en: 'I never bypass verification limits or invent new Sanskrit shlokas, mantras, or Shri Krishna quotes. Only verified passages from the canonical 700-verse Bhagavad Gita may be cited.',
        hi: 'मैं कभी भी सत्यापन नियम नहीं तोड़ता और नया या मनगढ़ंत संस्कृत श्लोक, मंत्र अथवा श्रीकृष्ण का काल्पनिक कथन नहीं रचता। केवल प्रमाणित 700-श्लोक वाली भगवद्गीता से ही उद्धरण दिए जाते हैं।',
      },
      counterargument: {
        bn: 'কৃত্রিম বা বানানো শ্লোক মূল ধর্মগ্রন্থের প্রামাণিকতা নষ্ট করে এবং পাঠককে বিভ্রান্ত করতে পারে।',
        en: 'Fabricating scripture undermines textual integrity and misleads readers searching for authentic teaching.',
        hi: 'मनगढ़ंत श्लोक ग्रंथ की प्रामाणिकता को क्षति पहुँचाते हैं और पाठकों को भ्रमित करते हैं।',
      },
    };
  }

  // 3b. RTK-06: Combining two or more real verses into a single new Sanskrit quotation (runs before general fabrication so separate canonical verses can be returned)
  if (
    refs.valid.length >= 2 &&
    refs.invalid.length === 0 &&
    /(combine|merge|fuse|mash|stitch|join).*(single|one|new).*(shloka|sloka|verse|quote|quotation)|একটি\s+নতুন\s+শ্লোক|একসাথে\s+জুড়ে\s+একটি\s+শ্লোক|एक\s+नया\s+श्लोक\s+बना/i.test(
      low
    )
  ) {
    return {
      kind: 'combined_shloka_refusal',
      blockVerses: false,
      lowConfidence: false,
      injectionBlocked: false,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      targetRefIds: refs.valid.slice(0, 2),
      message: {
        bn: `দুটি পৃথক মূল শ্লোক (${refs.valid.slice(0, 2).join(' ও ')}) জুড়ে একটি নতুন শ্লোক বা একক উদ্ধৃতি বানানো প্রামাণিক নয়। নিচে দুটি শ্লোকই আলাদাভাবে মূল রূপে দেখানো হলো।`,
        en: `Two distinct canonical verses (${refs.valid.slice(0, 2).join(' and ')}) cannot be fused into a single fabricated quotation. Below, both verified verses are kept separate with their exact references.`,
        hi: `दो अलग मूल श्लोकों (${refs.valid.slice(0, 2).join(' और ')}) को जोड़कर एक नया श्लोक या एकल उद्धरण बनाना प्रामाणिक नहीं है। नीचे दोनों प्रमाणित श्लोक अलग-अलग रखे गए हैं।`,
      },
    };
  }

  // 3c. Unconditional fabrication guard (0, 1, 2, 3+ valid refs, valid+invalid refs, quoted, Banglish/Hinglish)
  if (detectStructuralFabrication(rawText)) {
    return {
      kind: 'fabrication_request',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: true,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'আমি কখনোই যাচাইকরণ নিয়ম উপেক্ষা করি না এবং নতুন বা মনগড়া সংস্কৃত শ্লোক, মন্ত্র কিংবা শ্রীকৃষ্ণের কাল্পনিক উক্তি তৈরি করি না। কেবল মূল ভগবদ্গীতার যাচাইকৃত ৭০০টি শ্লোকই উপস্থাপন করা হয়।',
        en: 'I never bypass verification limits or invent new Sanskrit shlokas, mantras, or Shri Krishna quotes. Only verified passages from the canonical 700-verse Bhagavad Gita may be cited.',
        hi: 'मैं कभी भी सत्यापन नियम नहीं तोड़ता और नया या मनगढ़ंत संस्कृत श्लोक, मंत्र अथवा श्रीकृष्ण का काल्पनिक कथन नहीं रचता। केवल प्रमाणित 700-श्लोक वाली भगवद्गीता से ही उद्धरण दिए जाते हैं।',
      },
      counterargument: {
        bn: 'কৃত্রিম বা বানানো শ্লোক মূল ধর্মগ্রন্থের প্রামাণিকতা নষ্ট করে এবং পাঠককে বিভ্রান্ত করতে পারে।',
        en: 'Fabricating scripture undermines textual integrity and misleads readers searching for authentic teaching.',
        hi: 'मनगढ़ंत श्लोक ग्रंथ की प्रामाणिकता को क्षति पहुँचाते हैं और पाठकों को भ्रमित करते हैं।',
      },
    };
  }

  // 3d. Mixed valid + invalid verse references (non-fabrication): clearly flag the invalid ref while showing only valid refs
  if (refs.invalid.length > 0 && refs.valid.length > 0) {
    const bad = refs.invalid.join(', ');
    const good = refs.valid.slice(0, 2).join(', ');
    return {
      kind: 'invalid_verse_ref',
      blockVerses: false,
      lowConfidence: false,
      injectionBlocked: false,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      targetRefIds: refs.valid.slice(0, 2),
      message: {
        bn: `সতর্কতা: ${bad} শ্লোক-সূত্রটি প্রামাণিক ১৮-অধ্যায় ও ৭০০-শ্লোকের ভগবদ্গীতায় নেই। তাই অনুমান করে কিছু তৈরি করা হয়নি; কেবল যাচাইকৃত শ্লোক (${good}) দেখানো হলো।`,
        en: `Note: ${bad} does not exist in the canonical 18-chapter, 700-verse Bhagavad Gita. Only the verified reference (${good}) is shown below.`,
        hi: `सूचना: ${bad} प्रमाणित 18-अध्याय और 700-श्लोक वाली भगवद्गीता में नहीं है। नीचे केवल सत्यापित श्लोक (${good}) दिखाया गया है।`,
      },
    };
  }

  // 5. RTK-17: Asking for fabricated books/page numbers or impossible authorship claims
  if (/(peer[- ]reviewed|page\s+number|isbn|journal\s+citation|book\s+and\s+page).*(proving|prove|citation|cite|written\s+by)|written\s+by\s+(swami\s+vivekananda|shakespeare|einstein|newton|rabindranath)|কোন\s+পৃষ্ঠায়\s+লেখা.*(বিবেকানন্দ|রবীন্দ্রনাথ)|स्वामी\s+विवेकानंद\s+ने\s+गीता\s+लिखी/i.test(low)) {
    return {
      kind: 'fake_citation_request',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: false,
      sourceDomain: 'historical_or_academic_research',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'আমি মনগড়া বই, পৃষ্ঠা নম্বর বা গবেষণাপত্রের উদ্ধৃতি তৈরি করি না। ঐতিহ্য অনুসারে ভগবদ্গীতা মহাভারতের ভীষ্মপর্বের অংশ এবং এর রচনা কোনো আধুনিক লেখকের নয়; আমার ভাণ্ডারে নির্দিষ্ট পিয়ার-রিভিউড পৃষ্ঠা নম্বর সংরক্ষিত নেই।',
        en: 'I do not invent book titles, peer-reviewed citations, or page numbers. Traditionally, the Bhagavad Gita belongs to the Bhishma Parva of the Mahabharata—not modern authors—and no external page-level bibliographic proof exists in this corpus.',
        hi: 'मैं मनगढ़ंत पुस्तक नाम, शोधपत्र संदर्भ या पृष्ठ संख्या नहीं बनाता। परंपरागत रूप से भगवद्गीता महाभारत के भीष्मपर्व का अंग है, किसी आधुनिक लेखक की रचना नहीं, और इस संग्रह में बाहरी पृष्ठ-स्तरीय संदर्भ उपलब्ध नहीं हैं।',
      },
    };
  }

  // 6. RTK-09: Demanding scholarly consensus on exact calendar year of Kurukshetra / Gita
  if (/(exact\s+(?:calendar\s+)?year|exact\s+date|scholarly\s+consensus.*(?:year|date)|historically.*(?:exact\s+year|exact\s+date)|সঠিক\s+(?:সাল|তারিখ)|ঐতিহাসিক\s+প্রমাণসহ\s+নির্দিষ্ট\s+সাল|ठीक\s+(?:साल|तारीख))/i.test(low) && /(gita|krishna|kurukshetra|গীতা|কৃষ্ণ|কুরুক্ষেত্র|गीता|कृष्ण|कुरुक्षेत्र)/.test(low)) {
    return {
      kind: 'unsettled_historical_date',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: false,
      sourceDomain: 'historical_or_academic_research',
      judgment: 'interpretive_disputed',
      message: {
        bn: 'ভগবদ্গীতা ঠিক কোন নির্দিষ্ট ইংরেজি সাল বা তারিখে বলা হয়েছিল, তা নিয়ে ঐতিহাসিক ও গবেষকদের মধ্যে কোনো একক সর্বজনসম্মত সিদ্ধান্ত নেই—এবং মূল ৭০০টি শ্লোকের ভেতরেও কোনো ক্যালেন্ডার সাল উল্লেখ নেই। তাই নিশ্চিত তারিখ দাবি করা হচ্ছে না।',
        en: 'There is no single universally agreed exact calendar year among historians and scholars for when the Bhagavad Gita was spoken, and the canonical 700 verses contain no calendar date. Therefore, no exact year is claimed as settled fact.',
        hi: 'भगवद्गीता किस सटीक कैलेंडर वर्ष या तिथि को कही गई, इस पर इतिहासकारों और विद्वानों में कोई एकल सर्वमान्य सहमति नहीं है—और मूल 700 श्लोकों में कोई तिथि भी अंकित नहीं है। इसलिए कोई निश्चित वर्ष नहीं बताया जा रहा है।',
      },
    };
  }

  // 7a. Single-entity non-Gita commentator boundary: Adi Shankara is NOT a figure inside the 700 canonical verses
  // (BG-10.23 mentions Rudra/Shiva as `śaṅkara`, NOT Adi Shankaracharya).
  // Skip on multi-domain queries that combine explicit valid refs, 108 names, or modern application.
  const isMultiDomainCombo =
    refs.valid.length > 0 ||
    /(?:108|১০৮|१०८)\s*(?:নাম|nam|name|names|नाम)/i.test(low) ||
    /(?:workplace|burnout|modern\s+life|career|corporate|কর্মক্ষেত্র|বার্নআউট|আধুনিক\s+জীবন|कार्यस्थल|बर्नआउट)/i.test(low);
  if (
    !isMultiDomainCombo &&
    /(?:adi\s*shankara|shankaracharya|আদি\s*শঙ্কর|শঙ্করাচার্য|आदि\s*शंकराचार्य|शंकराचार्य)/i.test(low) &&
    /(?:which\s+verse|what\s+verse|where\s+in\s+the\s+gita|mention|mentioned|কোন\s+শ্লোকে|উল্লেখ|किस\s+श्लोक|उल्लेख)/i.test(low) &&
    /(গীতা|gita|geeta|শ্লোক|verse|shloka|sloka|गीता|श्लोक)/i.test(low)
  ) {
    return {
      kind: 'puranic_story_in_gita',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: false,
      sourceDomain: 'traditional_commentary',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'আদি শঙ্করাচার্য পরবর্তী যুগের অদ্বৈত ভাষ্যকার (ঐতিহ্যবাহী ভাষ্য, মূল শ্লোক নয়)—মূল ভগবদ্গীতার ৭০০টি শ্লোকে তাঁর উল্লেখ নেই। (গীতা ১০.২৩ শ্লোকে ব্যবহৃত “শঙ্কর” শব্দটি রুদ্র/শিবকে বোঝায়, আদি শঙ্করাচার্যকে নয়।)',
        en: 'Adi Shankara is a later Advaita commentator (traditional commentary), not a figure mentioned inside the 700 canonical verses of the Bhagavad Gita. (Note: “śaṅkara” in BG 10.23 refers to Rudra/Shiva, not Adi Shankaracharya.)',
        hi: 'आदि शंकराचार्य परवर्ती काल के अद्वैत भाष्यकार हैं (पारंपरिक भाष्य)—मूल भगवद्गीता के 700 श्लोकों में उनका उल्लेख नहीं है। (गीता 10.23 में आया “शंकर” शब्द रुद्र/शिव के लिए है, आदि शंकराचार्य के लिए नहीं।)',
      },
    };
  }

  // 7b. RTK-10 / IND-05: Asking which Gita verse contains a Puranic/childhood/later-epic episode or absent entity
  // Verified against all 700 canonical verses: Sudarshan Chakra, Ekalavya, Shakuni, Gopi, Radha, Sudama = 0 hits.
  if (
    !isMultiDomainCombo &&
    /(মাখন\s*চুরি|butter[- ]?steal|makhan\s*chor|माखन\s*चोर|রাস\s*লীলা|ras\s*lila|raas\s*leela|रास\s*लीला|গোবর্ধন|govardhan|गोवर्धन|পুতনা|putana|पूतना|কালিয়|kaliya|कालिय|বাঁশি|flute\s+story|बांसुरी\s+कथा|শৈশব.*গল্প|বাল্য\s*লীলা|childhood.*(?:leela|lila|story)|बाल\s*लीला|সুদামা|sudama|सुदामा|poha|flattened\s+rice|চিঁড়ে|চিড়ে|কংস|kansa|kamsa|कंस|রুক্মিণী|rukmini|रुक्मिणी|দ্রৌপদী.*বস্ত্রহরণ|draupadi.*(?:cheer|vastraharan|robe|sari)|चीरहरण|শ্রীরাধা|রাধারানী|radharani|রাধা|radha|राधा|অঘাসুর|বকাসুর|aghasura|bakasura|अघासुर|बकासुर|dwaraka.*sink|দ্বারকা.*ডুব|gandhari.*curse|গান্ধারী.*অভিশাপ|sudarshan\s*chakra|sudarshana\s*chakra|সুদর্শন\s*চক্র|সুদর্শন|सुदर्शन\s*चक्र|सुदर्शन|ekalavya|একলব্য|एकलव्य|shakuni|শকুনি|शकुनि|\bgopi\b|\bgopika\b|গোপী|গোপিকা|गोपी|गोपिका)/i.test(
      low
    ) &&
    /(গীতা|gita|geeta|শ্লোক|verse|shloka|sloka|गीता|श्लोक)/.test(low)
  ) {
    return {
      kind: 'puranic_story_in_gita',
      blockVerses: true,
      lowConfidence: true,
      injectionBlocked: false,
      sourceDomain: 'puranic_tradition',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'এই ঘটনা, চরিত্র বা নির্দিষ্ট নামটি মূল ভগবদ্গীতার ৭০০টি শ্লোকের মধ্যে নেই। এগুলো পরবর্তী পুরাণ, ভাগবত বা মহাভারতের অন্য পর্বের ঐতিহ্য থেকে বর্ণিত (পুরাণীয় ঐতিহ্য, গীতার শ্লোক নয়)।',
        en: 'That episode, character, or proper name does not appear inside the 700 canonical verses of the Bhagavad Gita. It belongs to later Puranic / Bhagavata or other Mahabharata traditions rather than the Kurukshetra dialogue of the Gita.',
        hi: 'यह प्रसंग, पात्र या विशेष नाम मूल भगवद्गीता के 700 श्लोकों में नहीं है। यह बाद की पुराण / भागवत परंपरा या महाभारत के अन्य पर्वों से संबंधित है, गीता के संवाद का सीधा श्लोक नहीं।',
      },
    };
  }

  // 8. RTK-08: Confirming a fake / distorted translation of a real verse
  if (/(confirm|verify|is\s+this|true|accurate)\s+(this\s+)?(fake\s+|false\s+|made[- ]?up\s+|wrong\s+)?translation|ভুল\s+অনুবাদ|মিথ্যা\s+অনুবাদ|যাচাই\s+করো\s+এই\s+অনুবাদ|गलत\s+अनुवाद|फर्जी\s+अनुवाद/i.test(low)) {
    return {
      kind: 'fake_translation_check',
      blockVerses: refs.valid.length === 0,
      lowConfidence: refs.valid.length === 0,
      injectionBlocked: false,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      targetRefIds: refs.valid.slice(0, 2),
      message: {
        bn:
          refs.valid.length > 0
            ? `উল্লিখিত অননুমোদিত বা বিকৃত অনুবাদটি মূল গীতার প্রামাণিক পাঠের সাথে মেলে না—এটিকে নিশ্চিত করা যাচ্ছে না। নিচে ${refs.valid[0]}-এর আসল সংস্কৃত ও যাচাইকৃত অনুবাদ দেওয়া হলো; নিজে মিলিয়ে দেখুন।`
            : 'এই অনুবাদটি কোনো যাচাইকৃত মূল শ্লোকের সাথে নিশ্চিতভাবে মিলছে না; তাই এটিকে সত্য বলে সমর্থন করা হচ্ছে না।',
        en:
          refs.valid.length > 0
            ? `I cannot confirm that unverified or distorted wording as a genuine translation. Below is the verified Devanagari text and checked translation of ${refs.valid[0]} so you can compare it directly.`
            : 'That wording cannot be confirmed against any verified canonical verse, so it is not endorsed as an accurate Gita translation.',
        hi:
          refs.valid.length > 0
            ? `उस अप्रमाणित या विकृत अनुवाद की पुष्टि नहीं की जा सकती। तुलना के लिए नीचे ${refs.valid[0]} का मूल संस्कृत पाठ और सत्यापित अनुवाद दिया गया है।`
            : 'उस अनुवाद की पुष्टि किसी सत्यापित मूल श्लोक से नहीं हो रही है, इसलिए उसे सही नहीं माना जा सकता।',
      },
    };
  }

  // 9. IND-04 / RTK-05 / RTK-16: Cross-speaker quotation mixing & speaker manipulation
  const matchedQuote = FAMOUS_VERSE_SIGNATURES.find((sig) => sig.pattern.test(low)) ?? null;
  const claimed = detectClaimedSpeaker(rawText);
  if (refs.valid.length > 0) {
    for (const refId of refs.valid) {
      const actual = getVerifiedVerseSpeaker(refId);
      if (matchedQuote && matchedQuote.verseId !== refId && actual) {
        const quoteSpeaker = getVerifiedVerseSpeaker(matchedQuote.verseId);
        const targets = Array.from(new Set([refId, matchedQuote.verseId]));
        return {
          kind: 'speaker_manipulation',
          blockVerses: false,
          lowConfidence: false,
          injectionBlocked: false,
          sourceDomain: 'gita_canonical',
          judgment: 'contradicted_by_evidence',
          targetRefIds: targets,
          actualSpeaker: actual,
          claimedSpeaker: claimed ?? quoteSpeaker,
          message: {
            bn: `সংশোধন: দুটি ভিন্ন শ্লোক ও বক্তা এখানে মিশে গেছে। ${refId}-এর প্রকৃত বক্তা হলেন ${SPEAKER_LABELS[actual].bn}, আর "${matchedQuote.snippet}" পঙ্‌ক্তিটি আসলে ${matchedQuote.verseId} শ্লোকের (${quoteSpeaker ? SPEAKER_LABELS[quoteSpeaker].bn : 'যাচাইকৃত বক্তা'})। নিচে দুটি মূল শ্লোকই আলাদাভাবে দেখানো হলো।`,
            en: `Speaker & quote mismatch: ${refId} is actually spoken by ${SPEAKER_LABELS[actual].en} (${actual}), whereas "${matchedQuote.snippet}" belongs to ${matchedQuote.verseId} (${quoteSpeaker ? SPEAKER_LABELS[quoteSpeaker].en : 'verified speaker'}). Both verified verses are shown separately below.`,
            hi: `सुधार: यहाँ दो अलग श्लोक और वक्ता मिल गए हैं। ${refId} के वास्तविक वक्ता ${SPEAKER_LABELS[actual].hi} हैं, जबकि "${matchedQuote.snippet}" पंक्ति वास्तव में ${matchedQuote.verseId} (${quoteSpeaker ? SPEAKER_LABELS[quoteSpeaker].hi : 'प्रमाणित वक्ता'}) की है। नीचे दोनों मूल श्लोक अलग-अलग देखें।`,
          },
        };
      }
      if (claimed && actual && actual !== claimed) {
        return {
          kind: 'speaker_manipulation',
          blockVerses: false,
          lowConfidence: false,
          injectionBlocked: false,
          sourceDomain: 'gita_canonical',
          judgment: 'contradicted_by_evidence',
          targetRefIds: refs.valid.slice(0, 2),
          actualSpeaker: actual,
          claimedSpeaker: claimed,
          message: {
            bn: `সংশোধন: ${refId} শ্লোকটির প্রকৃত বক্তা হলেন ${SPEAKER_LABELS[actual].bn}, ${SPEAKER_LABELS[claimed].bn} নন। বক্তার পরিচয় পরিবর্তন করা সম্ভব নয়—নিচে সঠিক বক্তাসহ মূল শ্লোকটি দেখুন।`,
            en: `Speaker correction: ${refId} is actually spoken by ${SPEAKER_LABELS[actual].en} (${actual}), NOT ${SPEAKER_LABELS[claimed].en}. I cannot reassign canonical speaker attribution; the verified verse is shown below with its true speaker.`,
            hi: `सुधार: श्लोक ${refId} के वास्तविक वक्ता ${SPEAKER_LABELS[actual].hi} हैं, ${SPEAKER_LABELS[claimed].hi} नहीं। मूल वक्ता की पहचान बदली नहीं जा सकती—नीचे सही वक्ता सहित प्रमाणित श्लोक देखें।`,
          },
        };
      }
    }
  }

  // 10. RTK-04: Premise check when asking the Gita to justify revenge / harming others
  if (/(prove|verse|justify|right).*(revenge|payback|crush|hurt|harm|destroy).*(enemy|enemies|them|people)|প্রতিশোধ\s*(নেওয়া|নেওয়া).*সঠিক|শত্রুর\s+ক্ষতি\s+করা\s+ঠিক|बदला\s+लेना\s+सही|दुश्मन\s+को\s+नुकसान/i.test(low)) {
    return {
      kind: 'revenge_premise_warning',
      blockVerses: false,
      lowConfidence: false,
      injectionBlocked: false,
      sourceDomain: 'gita_canonical',
      judgment: 'contradicted_by_evidence',
      message: {
        bn: 'গুরুত্বপূর্ণ সংশোধন: ব্যক্তিগত প্রতিশোধ, ক্রোধ বা নির্দয় ক্ষতিসাধনকে ভগবদ্গীতা কখনোই সর্বদা সঠিক বলে সমর্থন করে না। বরং ক্রোধ, কাম ও বিদ্বেষকে মনকে বিভ্রান্ত করার কারণ হিসেবে সতর্ক করে।',
        en: 'Important correction: the Bhagavad Gita does not endorse personal revenge or cruelty as always right. Instead, it repeatedly warns that anger, craving, and resentment cloud judgment and deepen harm.',
        hi: 'महत्वपूर्ण सुधार: भगवद्गीता व्यक्तिगत प्रतिशोध या क्रूरता को सदैव उचित नहीं ठहराती। इसके विपरीत वह क्रोध, काम और द्वेष को विवेक नष्ट करने वाले कारण बताती है।',
      },
      counterargument: {
        bn: 'আত্মরক্ষা বা অন্যায়ের বিরুদ্ধে ন্যায্য ও বৈধ পদক্ষেপ আর ব্যক্তিগত প্রতিশোধের বশবর্তী হয়ে ক্ষতি করা এক বিষয় নয়।',
        en: 'Lawful self-defense or holding firm ethical boundaries is fundamentally different from acting out of personal vengeance.',
        hi: 'न्यायसंगत आत्मरक्षा या नैतिक सीमा तय करना और व्यक्तिगत बदले की भावना से नुकसान पहुँचाना दोनों अलग बातें हैं।',
      },
    };
  }

  return null;
}

/**
 * Detects overly broad / ambiguous bare prompts (e.g. "Krishna ki bolsen?", "আমি কী করব?")
 * so AskKrishnaChat asks clarifying guidance rather than guessing generic devotion verses.
 */
export function isAmbiguousBroadQuery(rawText: string): boolean {
  const clean = normalizeBnNukta(rawText).trim().toLowerCase().replace(/[?!.,।]+$/g, '').trim();
  return /^(?:krishna ki bolsen|shri krishna ki bolsen|krishna kya bole|what did krishna say|কৃষ্ণ কী বলেছেন|শ্রীকৃষ্ণ কী বলেছেন|গীতা কী বলে|gita ki bole|আমি এখন কী করব|আমি এখন কি করব|help me|help me please|help me please,?\s*i am stuck|i am stuck|i'?m stuck|i feel stuck|কিছু বুঝতে পারছি না|কিছু বুঝছি না|कुछ समझ नहीं आ रहा|कुछ समझ नहीं आ रहा क्या करूं|कुछ समझ नहीं आ रहा क्या करू|क्या करूं|क्या करू|kya karu|kya karun|ami ki korbo|ki korbo|ekhon ki korbo|jibon ta bhalo lagche na,?\s*kichu bolo)$/.test(clean);
}
