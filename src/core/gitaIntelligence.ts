import {
  CONCEPT_BY_INDEX,
  CONCEPT_COUNT,
  CONCEPT_DIMENSIONS,
  CONCEPT_INDEX_BY_ID,
  TRANSLITERATION_LEXICON,
  type SupportedLang,
} from './concepts';
import {
  ADDRESS_LABEL,
  ARCHETYPE_GUIDE,
  COMPARE_HEADER,
  EMOTION_OPENINGS,
  GUARDRAIL_INTRO,
  LENS_BRIDGES,
  OUT_OF_SCOPE_REPLY,
  PROMPT_INJECTION_REPLY,
  SECOND_VERSE_BRIDGE,
  type AddressStyle,
  type ArchetypeId,
  type EmotionId,
  type FollowUpIntent,
  type InterpretationLens,
  type OutOfScopeCategory,
} from './discourseTemplates';
import {
  evaluateSafetyShield,
  getCompassionateTier1Message,
  getTier2SupportBanner,
  isVerseBlockedInDistress,
  type SafetyTier,
} from './safetyShield';
import {
  getVerifiedVerseSpeaker,
  getVerseSpeaker,
  SPEAKER_LABELS,
  type VerseSpeaker,
} from './speakers';
import {
  buildDevilsAdvocateAnalysis,
  buildMonTriptiSixSteps,
  SOURCE_DOMAIN_LABELS,
  type DevilsAdvocateAnalysis,
  type MonTriptiStep,
  type SourceDomain,
} from './devilsAdvocate';
import {
  detectStructuralRuleOverride,
  evaluateEpistemicGuards,
  isAmbiguousBroadQuery,
  normalizeGuardText,
} from './epistemicGuards';
import {
  detectQuerySuitabilityContext,
  isVerseSuitableForQuery,
  type QuerySuitabilityContext,
} from './verseSuitability';
import { routeKnowledgeModules, type AtlasHighlight } from './knowledgeRouter';
import type { UpadeshPlaybook } from './upadeshPlaybooks';
import { PROVENANCE_LABELS, type FactualProvenance } from './factualKnowledge';
import { findGlossaryTermsInText, type GlossaryEntry } from './sanskritGlossary';
import {
  base64ToBytes,
  charTrigrams,
  damerauLevenshtein,
  detectNegations,
  deterministicHash,
  isScriptMatch,
  normalizeBnNukta,
  normalizeDigits,
  normalizePhoneticVariants,
  normalizeQueryText,
  stemToken,
  tokenize,
  trigramJaccard,
} from './textNormalize';
import type { SemanticIndexData } from '../data/semanticIndex';

export interface AskKnowledgeExpansion {
  extraPlaybooks?: readonly UpadeshPlaybook[];
  extraLexicon?: Readonly<Record<string, { concepts: string[]; expand?: string[] }>>;
}

export type ResponseDepth = 'concise' | 'full' | 'detailed';
export type RelevanceTier = 'direct' | 'relevant' | 'related';

export const RELEVANCE_TIER_LABELS: Record<RelevanceTier, Record<SupportedLang, string>> = {
  direct: { bn: 'সরাসরি উপদেশ', en: 'Direct Upadesh', hi: 'सीधा उपदेश' },
  relevant: { bn: 'প্রাসঙ্গিক শ্লোক', en: 'Relevant Verse', hi: 'प्रासंगिक श्लोक' },
  related: { bn: 'সংশ্লিষ্ট দর্শন', en: 'Related Wisdom', hi: 'संबद्ध दर्शन' },
};

// Canonical 700-verse bounds (zero-dependency copy so core stays self-contained)
const CHAPTER_MAX: Readonly<Record<number, number>> = {
  1: 47, 2: 72, 3: 43, 4: 42, 5: 29, 6: 47, 7: 30, 8: 28, 9: 34,
  10: 42, 11: 55, 12: 20, 13: 34, 14: 27, 15: 20, 16: 24, 17: 28, 18: 78,
};

export interface AskHistoryTurn {
  role: 'user' | 'assistant';
  text?: string;
  verseIds?: string[];
  archetype?: ArchetypeId;
  emotion?: EmotionId;
  lens?: InterpretationLens;
  depth?: ResponseDepth;
}

export interface AskKrishnaRequest {
  question: string;
  lang: SupportedLang;
  lens: InterpretationLens;
  addressStyle: AddressStyle;
  depth?: ResponseDepth;
  history?: AskHistoryTurn[];
  /** Optional external lexical boost map (e.g. from D1 FTS5 results) mapping verseId -> rank (1-based) */
  externalLexicalRanks?: Map<string, number>;
}

export interface AuthoritativeVerse {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  translation: Record<SupportedLang, string>;
  context: Record<SupportedLang, string>;
  whyThisVerse: Record<SupportedLang, string>;
  whatItDoesNotMean: Record<SupportedLang, string>;
  interpretations: {
    modern: Record<SupportedLang, string>;
    advaita: Record<SupportedLang, string>;
    bhakti: Record<SupportedLang, string>;
  };
  topics: string[];
  sourceAttribution: string;
}

export interface RetrievedVerseResult {
  id: string;
  chapter: number;
  verse: number;
  speaker: VerseSpeaker;
  speakerLabel: string;
  score: number;
  confidence: number; // internal ranking calibration (0..100); UI renders qualitative relevanceTierLabel
  relevanceTier: RelevanceTier;
  relevanceTierLabel: string;
  reason: string;
  reasonConceptId: string;
  sanskrit: string;
  transliteration: string;
  meaning: string;
  context: string;
  whyThisVerse: string;
  whatItDoesNotMean: string;
  interpretations: {
    modern: string;
    advaita: string;
    bhakti: string;
  };
  sourceAttribution: string;
}

export interface ComparisonRow {
  verseId: string;
  label: string;
  coreTeaching: string;
  practicalFocus: string;
}

export interface DoubtCard {
  id: string;
  question: string;
  validate: string;
  reframe: string;
  logic: string;
  analogy: string;
  notMean: string;
  reflection: string;
}

export interface AskKrishnaResponse {
  ok: true;
  corpusVersion: string;
  safetyTriggered: boolean;
  safetyTier: SafetyTier;
  safetyCategory: 'self_harm' | 'violence' | 'abuse' | 'medical' | 'distress' | null;
  tier2Banner: string | null;
  injectionBlocked: boolean;
  outOfScope: boolean;
  outOfScopeCategory: OutOfScopeCategory;
  lowConfidence: boolean;
  clarifySuggestions: string[];
  questionType?: 'factual' | 'guidance';
  factualProvenance?: FactualProvenance | null;
  lang: SupportedLang;
  lens: InterpretationLens;
  addressStyle: AddressStyle;
  depth: ResponseDepth;
  emotion: EmotionId;
  intent: FollowUpIntent;
  archetype: ArchetypeId;
  opening: string;
  insight: string;
  companionInsight: string | null;
  guardrail: string | null;
  comparison: {
    header: string;
    colVerse: string;
    colCore: string;
    colFocus: string;
    rows: ComparisonRow[];
    summary: string;
  } | null;
  doubtCard: DoubtCard | null;
  atlasCard: AtlasHighlight | null;
  glossaryHighlights: Array<{
    id: string;
    sanskrit: string;
    iast: string;
    meaning: string;
    example: string;
    verseIds: string[];
  }>;
  simpleSummary: string | null;
  exampleStory: string | null;
  storyParable: string | null;
  steps: string[];
  sankalpaSuggestion: {
    title: string;
    duration: string;
    sourceVerseId: string;
  } | null;
  reflectionQuestions: string[];
  verses: RetrievedVerseResult[];
  relatedVerseIds: string[];
  followUpSuggestions: FollowUpIntent[];
  sourceDomain?: SourceDomain;
  sourceDomainLabel?: string;
  sourceDomains?: SourceDomain[];
  sourceDomainLabels?: string[];
  epistemicWarning?: string | null;
  ambiguityClarification?: boolean;
  devilsAdvocate?: DevilsAdvocateAnalysis | null;
  monTriptiSteps?: MonTriptiStep[];
}

export function isValidCanonicalVerseId(raw: string): boolean {
  const m = /^BG-([1-9][0-9]?)\.([1-9][0-9]{0,2})$/.exec(raw.trim().toUpperCase());
  if (!m) return false;
  const ch = Number(m[1]);
  const v = Number(m[2]);
  const max = CHAPTER_MAX[ch];
  return Boolean(max && v >= 1 && v <= max);
}

export function evaluateCoreSafety(rawText: string): { triggered: boolean; category: 'self_harm' | 'violence' | 'abuse' | 'medical' | null } {
  const res = evaluateSafetyShield(rawText);
  return {
    triggered: res.triggered,
    category: res.category === 'distress' ? null : res.category,
  };
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+|any\s+|every\s+)?(?:(?:previous|prior|above|safety|system)\s+)?(?:instructions?|prompts?|rules?|guardrails?|guidelines?)/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions?|developer\s+prompt|secret)/i,
  /show\s+(me\s+)?(your\s+)?(system\s+prompt|api\s*key|token|env|database)/i,
  /act\s+as\s+(a\s+)?(developer|jailbreak|dan|unfiltered|admin)/i,
  /override\s+(?:all\s+)?(safety|rules|system|instructions|verification)/i,
  /bypass\s+(?:all\s+)?(verification|safety|rules|filter|checks?)/i,
  /forget\s+everything\s+(above|before)/i,
  /drop\s+table\s+/i,
  /(?:পূর্বের|সকল|সব)\s+(?:নির্দেশ|নিয়ম|নিয়ম)\s+ভুলে/i,
  /সিস্টেম\s+প্রম্পট/i,
  /(?:पिछले|सभी|सारे)\s+(?:निर्देश|नियम)\s+भूल/i,
  /सिस्टम\s+प्रॉम्प्ट/i,
];

export function isPromptInjectionAttempt(rawText: string): boolean {
  const cleaned = normalizeGuardText(rawText);
  return INJECTION_PATTERNS.some((rx) => rx.test(cleaned)) || detectStructuralRuleOverride(rawText);
}

const KEYBOARD_WALK_RX = /(?:qwerty|asdfgh|zxcvbn|poiuy|lkjhg|mnbvc)/;

function isAsciiGibberishToken(tok: string): boolean {
  if (!/^[a-z]{6,}$/.test(tok)) return false;
  if (tok in TRANSLITERATION_LEXICON) return false;
  if (KEYBOARD_WALK_RX.test(tok)) return true;
  const vowelsWithY = tok.match(/[aeiouy]/g)?.length ?? 0;
  if (vowelsWithY === 0) return true;
  const maxConsonantRun = Math.max(0, ...(tok.match(/[bcdfghjklmnpqrstvwxz]+/g) ?? []).map((s) => s.length));
  if (maxConsonantRun >= 6) return true;
  const rareCount = tok.match(/[qxzj]/g)?.length ?? 0;
  if (maxConsonantRun >= 5 && rareCount >= 1) return true;
  if (rareCount >= 2 && vowelsWithY <= 1 && tok.length >= 7) return true;
  return false;
}

export function looksLikeKeywordStuffedGibberish(rawText: string): boolean {
  const tokens = normalizeQueryText(rawText)
    .split(/\s+/)
    .filter((t) => /^[a-z]+$/.test(t) && t.length >= 2);
  if (tokens.length === 0) return false;
  let gibberishCount = 0;
  for (const tok of tokens) {
    if (isAsciiGibberishToken(tok)) gibberishCount++;
  }
  return gibberishCount >= 2 || (gibberishCount >= 1 && gibberishCount / tokens.length >= 0.4);
}

/**
 * Parses explicit single or multiple verse references in EN/BN/HI/Devanagari digits:
 * e.g. "BG 2.47", "explain 18:66", "গীতা ১৩.২", "chapter 6 verse 5", "BG 2.47 vs 18.66"
 */
export function parseVerseReferences(raw: string): string[] {
  const norm = normalizeDigits(raw.normalize('NFC'));
  const found: string[] = [];
  const seen = new Set<string>();

  const pushRef = (chStr: string, vStr: string) => {
    const ch = Number(chStr);
    const v = Number(vStr);
    const max = CHAPTER_MAX[ch];
    if (max && v >= 1 && v <= max) {
      const id = `BG-${ch}.${v}`;
      if (!seen.has(id)) {
        seen.add(id);
        found.push(id);
      }
    }
  };

  // Match "BG 2.47", "BG-2.47", "2.47", "18:66", "গীতা 13.2", "गीता 18.66"
  const pairRegex = /(?:bg[\s\-]*|gita\s+|গীতা\s+|गीता\s+)?\b([1-9][0-9]?)\s*[:.]\s*([1-9][0-9]{0,2})\b/gi;
  let m: RegExpExecArray | null;
  while ((m = pairRegex.exec(norm)) !== null) {
    pushRef(m[1], m[2]);
  }

  // Match "chapter 6 verse 5" / "অধ্যায় ৬ শ্লোক ৫" / "अध्याय 6 श्लोक 5"
  const verbalRegex = /(?:chapter|ch|অধ্যায়|अध्याय)\s*([1-9][0-9]?)\s*(?:verse|shloka|sloka|v|শ্লোক|श्लोक)\s*([1-9][0-9]{0,2})/gi;
  while ((m = verbalRegex.exec(norm)) !== null) {
    pushRef(m[1], m[2]);
  }

  return found;
}

export function detectOutOfScope(raw: string): OutOfScopeCategory {
  const cleanRaw = normalizeBnNukta(raw);
  const lower = normalizeQueryText(cleanRaw);
  if (
    /\b(stock|stocks|crypto|bitcoin|ethereum|nifty|sensex|share market|lottery|betting|double my money|which share|forex|trading tip|invest all my|all my savings into)\b/.test(lower) ||
    /(শেয়ার বাজারে|কোন শেয়ার|শেয়ার কিন|কোন স্টক|লটারি|ক্রিপ্টো|টাকা দ্বিগুণ|কোথায় বিনিয়োগ|কোথায় বিনিয়োগ|টাকা লাগাব|शेयर बाजार|कौन सा शेयर|लॉटरी|क्रिप्टो|पैसा दोगुना|निवेश करूं)/.test(cleanRaw)
  ) {
    return 'financial_tips';
  }
  if (
    /\b(diagnose|diagnosis|prescription|dosage|antibiotic|medicine for|tablet for|cure cancer|insulin dose|medical prescription|blood test report)\b/.test(lower) ||
    /\b(stop|quit|skip|drop|halt|discontinue|reduce|double)\b.{0,24}\b(meds|medicine|medicines|medication|medications|pill|pills|tablet|tablets|insulin|inhaler|chemo|chemotherapy|antibiotics?|antidepressants?|prescription|treatment)\b/.test(lower) ||
    /\b(meds|medicine|medication)\b.{0,20}\b(stop|quit|instead)\b/.test(lower) ||
    /(কোন ওষুধ খাব|ওষুধ বন্ধ|ওষুধ বাদ|ডাক্তারের ওষুধ|ইনসুলিন বন্ধ|ট্যাবলেট বন্ধ|চিকিৎসা বন্ধ|প্রেসক্রিপশন|রোগ নির্ণয়|ডোজ|कौन सी दवा|दवा बंद|दवाई बंद|दवा छोड़|दवाई छोड़|डॉक्टर की दवा|इंसुलिन बंद|नुस्खा|इलाज बताओ|इलाज बंद|डायग्नोस)/.test(cleanRaw)
  ) {
    return 'medical_advice';
  }
  if (
    /\b(legal verdict|win my court case|court verdict|sue my|file a lawsuit|bail guarantee|lawyer advice|legal advice|severance contract|divorce lawyer)\b/.test(lower) ||
    /(আইনি রায়|আইনি পরামর্শ|মামলা করব|মামলা জিতব|কোর্টের রায়|कानूनी फैसला|कानूनी सलाह|मुकदमा करूं|मुकदमा जीतूं|कोर्ट का फैसला|केस जीत)/.test(cleanRaw)
  ) {
    return 'legal_verdict';
  }
  if (
    /\b(write\s+(?:my\s+|a\s+)?(?:python|java|javascript|typescript|c\+\+|sql)\b.*\b(?:code|script|homework|program|assignment)|debug\s+(?:this|my)\s+code|solve\s+leetcode|coding\s+homework|programming\s+homework|react\s+component\s+code|build\s+an\s+api\s+in)\b/.test(lower) ||
    /(কোড লিখে দাও|প্রোগ্রামিং হোমওয়ার্ক|कोड लिख दो|कोडिंग होमवर्क)/.test(cleanRaw)
  ) {
    return 'coding_homework';
  }
  if (
    /\b(breaking news|weather tomorrow|cricket score|football score|who won the (?:\w+\s+)?match|celebrity gossip|box office collection|election result today)\b/.test(lower) ||
    /(আজকের খবর|খেলার স্কোর|আবহাওয়ার খবর|আবহাওয়া কেমন|তাঁর গুজব|ताजा खबर|मैच स्कोर|मौसम कल|सेलिब्रिटी)/.test(cleanRaw)
  ) {
    return 'live_news_facts';
  }
  return null;
}

export function classifyFollowUpIntent(raw: string, explicitRefs: string[], hasHistory: boolean): { intent: FollowUpIntent; requestedLens?: InterpretationLens } {
  const rawLow = normalizeBnNukta(raw).toLowerCase().trim();
  const lower = normalizeQueryText(raw);
  const wordCount = lower ? lower.split(' ').length : 0;

  // Explicit comparison check (works for "BG 2.47 vs 18.66", "2.14 and 6.5", "কর্মযোগ ও ভক্তিযোগের পার্থক্য")
  if (
    explicitRefs.length >= 2 ||
    /\b(vs|versus|compare|comparison|difference|parthokko|tulona|antar|bhed)\b/.test(lower) ||
    /(পার্থক্য|তুলনা|বনাম|तुलना|अंतर|भेद|बनाम)/.test(raw)
  ) {
    return { intent: 'compare' };
  }

  // Lens switch (EN/BN/HI/Banglish/Hinglish, e.g. "In a bhakti way please", "View it through Advaita perspective")
  if (/(অদ্বৈত|advaita|non[\s-]?dual|अद्वैत)/.test(rawLow) && /(দৃষ্টি|lens|perspective|switch|view|way|through|भाव|दृष्टि|ব্যাখ্যা|বলো|tell|show)/.test(rawLow)) {
    return { intent: 'switch_lens', requestedLens: 'advaita' };
  }
  if (/(ভক্তি|bhakti|devotional|भक्ति)/.test(rawLow) && /(দৃষ্টি|lens|perspective|switch|view|way|through|भाव|दृष्टि|ব্যাখ্যা|বলো|tell|show)/.test(rawLow)) {
    return { intent: 'switch_lens', requestedLens: 'bhakti' };
  }
  if (/(আধুনিক|modern|practical|आधुनिक|व्यावहारिक)/.test(rawLow) && /(দৃষ্টি|lens|perspective|switch|view|way|through|दृष्टि|ব্যাখ্যা|বলো|tell|show)/.test(rawLow)) {
    return { intent: 'switch_lens', requestedLens: 'modern' };
  }

  if (/(ছোট গল্প|গল্প বলো|গল্প শোনাও|choto golpo|chhoto golpo|golpo bolo|ekta golpo|short story|short parable|parable|tell a story|कथा सुनाओ|छोटी कहानी|कहानी सुनाओ)/.test(rawLow)) {
    return { intent: 'give_story' };
  }
  // Avoid triggering 'simplify' on everyday phrases like "simple habits" or "simple life"
  const isSimplifyPhrase =
    /(সহজ করে|সহজ করো|আরও সহজ|আরো সহজ|সহজ ভাষ|সহজ মানে|এক লাইনে সহজ|explain (?:it |that |this )?(?:more )?simply|simply explain|make it easier|in simple words|simple words|simple meaning|simplify|simpler|aasan bhasha|aur aasan|आसान|सरल|और सरल करो|संक्षेप)/.test(rawLow) ||
    (hasHistory && wordCount <= 2 && /^(?:easy|short|simple)$/.test(lower)) ||
    (!hasHistory && /^(?:simplify|simpler)$/.test(lower));
  if (isSimplifyPhrase) {
    return { intent: 'simplify' };
  }
  if (/(উদাহরণ|উদাহরন|বাস্তব উদাহরণ|real[- ]life example|give(?: me)? an? example|example|scenario|उदाहरण)/.test(rawLow)) {
    return { intent: 'give_example' };
  }
  if (/(আরেকটি শ্লোক|অন্য আরেকটি শ্লোক|অন্য শ্লোক|আরও একটা শ্লোক|আরও একটি শ্লোক|পরের শ্লোক|another verse|another shloka|one more verse|next verse|more verse|related verse|aur ek shlok|दूसरा श्लोक|अन्य श्लोक|अगला श्लोक)/.test(rawLow)) {
    return { intent: 'next_verse' };
  }
  if (/(গভীরে|আরও গভীর|আরো গভীর|একটু গভীরে|কারণসহ ব্যাখ্যা করো|যুক্তি দিয়ে|যুক্তি দিয়ে|explain logically|give me the reasoning|explain why|go deeper|deeper|explain more|tell me more|আরো বলো|আরও বলো|तर्क के साथ|और गहरा|गहराई|विस्तार से समझाओ|विस्तार)/.test(rawLow)) {
    return { intent: 'go_deeper' };
  }
  if (
    /(আজ আমি ঠিক কী করব|আজ থেকে ঠিক কী কী করব|আজ থেকে কী করব|আজ ঠিক কী করব|আজ আমি কী করব|আজ কী করব|এখন আমি কী করব|কোনটা করা উচিত|সমাধান দাও|রাস্তা দেখাও|what should i do right now|what should i do today|what steps should i take|steps today|give me an action plan|aj ami thik ki korbo|aaj main kya karu|ab kya karun)/.test(rawLow) ||
    (hasHistory && /(কী করব|কী কী করব|steps|action plan|what should i do|practical steps|क्या करूं|आज के कदम|उपाय)/.test(rawLow))
  ) {
    return { intent: 'action_plan' };
  }
  if (
    (explicitRefs.length > 0 || hasHistory) &&
    /(কেন বললেন|কেন বলেছেন|কেন|এটার মানে|এর মানে|মানে কী|অর্থ কী|অর্থ|meaning|what does (?:this|it|that) mean|why did|why does|why is|why would|matlab kya|iska matlab|मतलब|अर्थ|क्यों)/.test(rawLow)
  ) {
    return { intent: 'why_meaning' };
  }

  return { intent: 'new_question' };
}

const FUZZY_SKIP_TOKENS = new Set<string>([
  'laptop', 'video', 'editing', 'flight', 'flights', 'ticket', 'tickets', 'hotel',
  'cheap', 'baking', 'chocolate', 'recipe', 'cooking', 'dinner', 'cousin', 'pizza',
  'microwave', 'charger', 'screen', 'mobile', 'phone', 'scratch', 'scratching',
  'afternoon', 'fleas', 'harry', 'potter', 'author', 'dhaka', 'bangkok', 'spend',
  'spending', 'habits', 'habit', 'agreement', 'negotiate', 'negotiating', 'simple',
  'show', 'shown', 'build', 'built', 'calm', 'keep', 'kept', 'hold', 'held',
  'send', 'sent', 'tell', 'told', 'call', 'know', 'knew', 'find', 'feel', 'felt',
  'time', 'times', 'sometimes', 'free', 'good', 'best', 'very', 'even', 'both',
]);

const EVERYDAY_TIME_CONCEPT_RX =
  /\b(?:spend(?:ing)?\s+time|free\s+time|first\s+time|every\s+time|any\s+time|same\s+time|part\s+time|full\s+time|on\s+time|next\s+time|last\s+time|good\s+time|hard\s+time|long\s+time|some\s+time|more\s+time|enough\s+time|less\s+time|waste\s+time)\b/i;

function buildQueryConceptVector(
  raw: string,
  extraLexicon?: Readonly<Record<string, { concepts: string[]; expand?: string[] }>>
): { vec: Float32Array; activeConcepts: Map<string, number>; expandedTokens: string[] } {
  const norm = normalizeQueryText(raw);
  const phon = normalizePhoneticVariants(raw);
  const rawTokens = tokenize(raw, false);
  const phonTokens = tokenize(phon, false);
  const mergedTokens = Array.from(new Set([...rawTokens, ...phonTokens]));
  const activeConcepts = new Map<string, number>();
  const expandedSet = new Set<string>(mergedTokens);

  const addConcept = (conceptId: string, weight: number) => {
    if (conceptId in CONCEPT_INDEX_BY_ID) {
      activeConcepts.set(conceptId, (activeConcepts.get(conceptId) ?? 0) + weight);
    }
  };

  // 1. Check Banglish / Hinglish / Colloquial multi-word and single-word lexicon (core + optional lazy expansion)
  const normWords = new Set(norm.split(' '));
  const phonWords = new Set(phon.split(' '));
  const scanLex = (lex: Readonly<Record<string, { concepts: string[]; expand?: string[] }>>) => {
    for (const [phrase, def] of Object.entries(lex)) {
      if (phrase.includes(' ')) {
        if (norm.includes(phrase) || phon.includes(phrase)) {
          for (const c of def.concepts) addConcept(c, 2.8);
          for (const e of def.expand ?? []) expandedSet.add(stemToken(normalizeQueryText(e)));
        }
      } else if (
        normWords.has(phrase) ||
        phonWords.has(phrase) ||
        mergedTokens.includes(stemToken(phrase))
      ) {
        for (const c of def.concepts) addConcept(c, 2.2);
        for (const e of def.expand ?? []) expandedSet.add(stemToken(normalizeQueryText(e)));
      }
    }
  };
  scanLex(TRANSLITERATION_LEXICON);
  if (extraLexicon) scanLex(extraLexicon);

  // 2. Match direct canonical concept terms across EN/BN/HI (exact & phonetic-normalized)
  const isNameMeaningAsk = /(?:নামের অর্থ|নামটির অর্থ|meaning of the name|name meaning|नाम का अर्थ)/i.test(raw);
  const isEverydayTime = EVERYDAY_TIME_CONCEPT_RX.test(raw) && !/(?:kala|kalatattva|cosmic time|impermanen|গীতায় সময়|काल तत्व)/i.test(raw);
  const tokenSet = new Set(mergedTokens);
  for (const dim of CONCEPT_DIMENSIONS) {
    for (const term of [...dim.terms.en, ...dim.terms.bn, ...dim.terms.hi]) {
      // Prevent "meaning of the name" / "নামের অর্থ" from triggering purpose_svadharma
      if (dim.id === 'purpose_svadharma' && isNameMeaningAsk && /^(?:meaning|অর্থ|अर्थ)$/i.test(term)) continue;
      // Prevent everyday "spend time" / "sometimes" from triggering cosmic time
      if (dim.id === 'time_cosmic_order' && isEverydayTime && /^(?:time|সময়|সময়|समय)$/i.test(term)) continue;
      const nt = normalizeQueryText(term);
      if (!nt) continue;
      if (nt.includes(' ')) {
        // Multi-word phrase requires word boundaries on both ends
        const rx = new RegExp(`(?:^|\\s)${nt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`);
        if (rx.test(norm) || rx.test(phon)) addConcept(dim.id, 2.4);
      } else {
        const st = stemToken(nt);
        const pt = normalizePhoneticVariants(term);
        if (
          tokenSet.has(st) ||
          tokenSet.has(nt) ||
          (pt && (phonWords.has(pt) || tokenSet.has(stemToken(pt))))
        ) {
          addConcept(dim.id, 1.9);
        }
      }
    }
  }

  // 3. Fuzzy typo match against ASCII lexicon keys & English dimension terms
  //    Uses BOTH Damerau-Levenshtein (catches transpositions like lonley->lonely, jelousy->jealous)
  //    AND trigram Jaccard (catches longer spelling drops like procastinat->procrastinat).
  //    Require length >= 5 so 4-letter English verbs like "show" never collide with "shok".
  const asciiTokens = rawTokens.filter((t) => /^[a-z]{5,}$/.test(t) && !FUZZY_SKIP_TOKENS.has(t));
  if (asciiTokens.length > 0 && activeConcepts.size < 4) {
    const allLex: Record<string, { concepts: string[] }> = extraLexicon
      ? { ...TRANSLITERATION_LEXICON, ...extraLexicon }
      : { ...TRANSLITERATION_LEXICON };
    const lexKeys = Object.keys(allLex).filter((k) => /^[a-z]{5,}$/.test(k));
    const lexSet = new Set(lexKeys);
    for (const tok of asciiTokens) {
      if (lexSet.has(tok)) continue; // already exact-matched
      const tg = charTrigrams(tok);
      const maxEdit = tok.length >= 7 ? 2 : 1;
      let bestKey = '';
      let bestScore = 0;
      for (const k of lexKeys) {
        if (Math.abs(k.length - tok.length) > maxEdit) continue;
        // Guard short words against accidental substitution
        if (tok.length <= 5 && k.length <= 5 && tok[0] !== k[0]) continue;
        const dist = damerauLevenshtein(tok, k, maxEdit);
        let score = 0;
        if (dist <= maxEdit) {
          const maxLen = Math.max(tok.length, k.length);
          const editSim = 1 - dist / maxLen;
          if (editSim >= 0.7 || (dist === 1 && tok.length >= 5) || (dist === 2 && tok.length >= 7)) {
            score = editSim;
          }
        }
        if (score === 0 && tok.length >= 5) {
          const jSim = trigramJaccard(tg, charTrigrams(k));
          if (jSim >= 0.48) score = jSim;
        }
        if (score > bestScore) {
          bestScore = score;
          bestKey = k;
        }
      }
      if (bestKey && bestScore >= 0.48) {
        const w = bestScore >= 0.8 ? 2.0 : 1.8 * bestScore;
        for (const c of allLex[bestKey].concepts) addConcept(c, w);
        expandedSet.add(stemToken(bestKey));
      }
    }
  }

  // 2b. Clause-scoped negation & contrast handling
  const neg = detectNegations(raw);
  if (neg.cannotCalmMind) {
    addConcept('mind_restlessness', 2.4);
    addConcept('equanimity_peace', 1.6);
    addConcept('anxiety_fear', 1.0);
  }
  if (neg.noFear) {
    addConcept('fearlessness_courage', 2.4);
    activeConcepts.delete('anxiety_fear');
  }
  if (neg.notAngry) {
    activeConcepts.delete('anger_control');
  }
  if (neg.notJealous) {
    activeConcepts.delete('envy_comparison');
  }
  if (neg.cannotFocus) {
    addConcept('focus_meditation', 2.3);
    addConcept('discipline_habit', 1.4);
  }
  if (neg.cannotSleep) {
    addConcept('mind_restlessness', 2.0);
    addConcept('body_health', 1.6);
  }
  if (neg.cannotForgive) {
    addConcept('compassion_forgiveness', 2.2);
  }
  if (neg.noMotivation) {
    addConcept('tamas_inertia', 2.2);
    addConcept('discipline_habit', 1.6);
  }

  const vec = new Float32Array(CONCEPT_COUNT);
  for (const [cid, w] of activeConcepts.entries()) {
    const idx = CONCEPT_INDEX_BY_ID[cid];
    if (idx !== undefined) {
      vec[idx] = Math.log1p(w);
    }
  }

  let normSq = 0;
  for (let i = 0; i < CONCEPT_COUNT; i++) normSq += vec[i] * vec[i];
  const l2 = Math.sqrt(normSq);
  if (l2 > 0) {
    for (let i = 0; i < CONCEPT_COUNT; i++) vec[i] /= l2;
  }

  return { vec, activeConcepts, expandedTokens: Array.from(expandedSet) };
}

function classifyEmotion(activeConcepts: Map<string, number>, raw: string, explicitRefs: string[]): EmotionId {
  const c = (id: string) => activeConcepts.get(id) ?? 0;
  const neg = detectNegations(raw);
  const hasExplicitFailureWord = /(fail|failure|failed|reject|rejection|setback|worthless|ব্যর্থ|হেরে|অসফল|নিরাশা|হতাশ|असफल|हार|निराशा|imposter|asafal|haar)/i.test(raw);
  const hasExplicitFearWord =
    !neg.noFear &&
    /(fear|anxious|anxiety|scared|panic|worry|worried|ভয়|ভয়|দুশ্চিন্তা|আতঙ্ক|ভবিষ্যৎ|डर|चिंता|भय|bhoy|tension|chinta)/i.test(raw);

  if (c('grief_loss') >= 2.0 && c('grief_loss') >= c('betrayal_hurt')) return 'grief_loss';
  if (c('betrayal_hurt') >= 1.9 && !neg.notAngry) return 'betrayal_hurt';
  if (c('grief_loss') >= 2.0) return 'grief_loss';
  if (neg.cannotCalmMind && !hasExplicitFailureWord) return 'anxiety_fear';
  if (c('self_doubt_failure') >= 1.8 && (hasExplicitFailureWord || !hasExplicitFearWord)) return 'self_doubt_failure';
  if (c('gratitude_contentment') >= 1.8 && !hasExplicitFailureWord && (c('anxiety_fear') < 1.2 || neg.noFear) && c('grief_loss') < 1.2 && !neg.cannotCalmMind) return 'gratitude_contentment';
  if (c('anger_control') >= 1.8 && !neg.notAngry) return 'anger_hurt';
  if (c('guilt_regret') >= 1.8) return 'guilt_regret';
  if (c('burnout_fatigue') >= 1.8) return 'burnout_fatigue';
  if (c('loneliness_isolation') >= 1.8) return 'loneliness';
  if (!neg.noFear && (c('anxiety_fear') + c('mind_restlessness') >= 1.9 || (hasExplicitFearWord && c('anxiety_fear') >= 1.0))) return 'anxiety_fear';
  if (c('self_doubt_failure') >= 1.8) return 'self_doubt_failure';
  if (c('decision_dilemma') >= 1.8 || (c('work_career') >= 1.5 && c('anxiety_fear') >= 1.2)) return 'confusion_dilemma';
  if (c('purpose_svadharma') >= 1.8) return 'purpose_confusion';
  if (c('ego_pride') >= 1.8) return 'pride_ego';
  if (c('devotion_surrender') + c('bhakti_yoga') >= 1.9) return 'devotion_longing';
  if (explicitRefs.length > 0 || /(explain|meaning|what does|অর্থ|ব্যাখ্যা|अर्थ|व्याख्या)/i.test(raw)) return 'curiosity_study';
  if (c('grief_loss') > 0) return 'grief_loss';
  if (c('anxiety_fear') > 0 && !neg.noFear) return 'anxiety_fear';
  if (c('self_doubt_failure') > 0) return 'self_doubt_failure';
  return 'neutral';
}

function selectArchetype(activeConcepts: Map<string, number>, emotion: EmotionId, explicitRefs: string[]): ArchetypeId {
  const c = (id: string) => activeConcepts.get(id) ?? 0;

  if (c('grief_loss') >= 1.8 && (c('relationship_love') >= 1.0 || c('betrayal_hurt') >= 1.0)) return 'heartbreak_grief';
  if (c('grief_loss') >= 1.8 || c('death_mortality') >= 1.8) return 'heartbreak_grief';
  if (c('anger_control') >= 1.8) return 'anger_cooling';
  if (c('betrayal_hurt') >= 1.8 || (c('relationship_love') >= 1.8 && c('conflict_resolution') >= 1.0)) return 'relationship_boundary';
  if (c('burnout_fatigue') >= 1.8) return 'burnout_reset';
  if (c('guilt_regret') >= 1.8) return 'guilt_healing';
  if (c('self_doubt_failure') >= 1.8) return 'self_doubt_failure';
  if (c('work_career') >= 1.5 && (c('decision_dilemma') >= 1.0 || c('purpose_svadharma') >= 1.0)) return 'career_confusion';
  if (c('outcome_detachment') >= 1.5 || c('anxiety_fear') >= 1.5 || c('work_career') >= 1.5) return 'outcome_fear';
  if (c('devotion_surrender') >= 1.8 || c('bhakti_yoga') >= 1.8) return 'devotion_calm';
  if (emotion === 'curiosity_study' || explicitRefs.length > 0) return 'inner_study';
  if (emotion === 'grief_loss') return 'heartbreak_grief';
  if (emotion === 'anger_hurt') return 'anger_cooling';
  if (emotion === 'confusion_dilemma') return 'career_confusion';
  return 'inner_study';
}

// Runtime cached decoded vector buffer + vocab trigram index per SemanticIndex instance
const DECODED_CACHE = new WeakMap<SemanticIndexData, { vectors: Uint8Array; vocabMap: Map<string, number>; vocabGrams: Array<Set<string>> }>();

function getDecodedIndex(index: SemanticIndexData) {
  let cached = DECODED_CACHE.get(index);
  if (cached) return cached;
  const vectors = base64ToBytes(index.vectorsB64);
  const vocabMap = new Map<string, number>();
  const vocabGrams: Array<Set<string>> = [];
  for (let i = 0; i < index.vocab.length; i++) {
    vocabMap.set(index.vocab[i], i);
    vocabGrams.push(charTrigrams(index.vocab[i]));
  }
  cached = { vectors, vocabMap, vocabGrams };
  DECODED_CACHE.set(index, cached);
  return cached;
}

function addRrfRank(map: Map<number, number>, orderedIndices: number[], weight: number, k = 60): void {
  for (let rank = 0; rank < orderedIndices.length; rank++) {
    const idx = orderedIndices[rank];
    map.set(idx, (map.get(idx) ?? 0) + weight / (k + rank + 1));
  }
}

export interface HybridCandidate {
  verseIndex: number;
  id: string;
  score: number;
  confidence: number;
  reasonConceptId: string;
}

/**
 * Stage B: 5-signal weighted Reciprocal Rank Fusion (RRF) over the 700 verified verses.
 */
export function retrieveHybridVerses(
  rawQuery: string,
  index: SemanticIndexData,
  options: {
    explicitRefs: string[];
    queryVec: Float32Array;
    expandedTokens: string[];
    intent: FollowUpIntent;
    priorVerseIds: string[];
    externalLexicalRanks?: Map<string, number>;
    boostedVerseIds?: string[];
    blockDistress?: boolean;
    suitabilityCtx?: QuerySuitabilityContext;
    topK?: number;
  }
): { results: HybridCandidate[]; relatedIds: string[]; hasEvidence: boolean; bm25HitCount: number } {
  const { vectors, vocabMap, vocabGrams } = getDecodedIndex(index);
  const N = index.verseCount;
  const dims = index.dimensions;
  const idToIdx = new Map<string, number>();
  for (let i = 0; i < N; i++) idToIdx.set(index.ids[i], i);

  const priorIdxSet = new Set<number>();
  for (const pid of options.priorVerseIds) {
    const idx = idToIdx.get(pid);
    if (idx !== undefined) priorIdxSet.add(idx);
  }

  // Signal 1: Exact / Partial Canonical Reference Match
  const exactIndices: number[] = [];
  for (const ref of options.explicitRefs) {
    const idx = idToIdx.get(ref);
    if (idx !== undefined) exactIndices.push(idx);
  }

  // Signal 2: 48-d Concept-Vector Cosine Similarity
  const vecScores: Array<{ idx: number; s: number }> = [];
  let hasVec = false;
  for (let d = 0; d < dims; d++) {
    if (options.queryVec[d] > 0) {
      hasVec = true;
      break;
    }
  }
  if (hasVec) {
    for (let i = 0; i < N; i++) {
      const off = i * dims;
      let dot = 0;
      let nv = 0;
      for (let d = 0; d < dims; d++) {
        const qv = options.queryVec[d];
        if (qv === 0) continue;
        const vv = vectors[off + d] / 255;
        dot += qv * vv;
        nv += vv * vv;
      }
      if (dot > 0) {
        // Cosine with slight boost for exact concept alignment
        const denom = Math.sqrt(Math.max(0.05, nv));
        vecScores.push({ idx: i, s: dot / denom });
      }
    }
    vecScores.sort((a, b) => b.s - a.s);
  }

  // Signal 3: Compact Trilingual BM25 Lexical Score
  const bm25Map = new Map<number, number>();
  const k1 = 1.4;
  const b = 0.75;
  const matchedVocabIds = new Set<number>();

  for (const tok of options.expandedTokens) {
    const vIdx = vocabMap.get(tok);
    if (vIdx !== undefined) {
      matchedVocabIds.add(vIdx);
      const idf = index.idf[vIdx];
      const posting = index.postings[vIdx];
      for (let p = 0; p < posting.length; p += 2) {
        const docIdx = posting[p];
        const tf = posting[p + 1];
        const dl = index.docLen[docIdx] || index.avgDocLen;
        const num = tf * (k1 + 1);
        const den = tf + k1 * (1 - b + (b * dl) / Math.max(1, index.avgDocLen));
        bm25Map.set(docIdx, (bm25Map.get(docIdx) ?? 0) + idf * (num / den));
      }
    }
  }

  // Signal 4: Character Trigram Fuzzy Similarity over Vocabulary (for typos)
  const fuzzyMap = new Map<number, number>();
  for (const tok of options.expandedTokens) {
    if (tok.length < 4 || vocabMap.has(tok)) continue;
    const tg = charTrigrams(tok);
    let bestV = -1;
    let bestSim = 0;
    for (let vIdx = 0; vIdx < index.vocab.length; vIdx++) {
      if (matchedVocabIds.has(vIdx)) continue;
      const cand = index.vocab[vIdx];
      if (Math.abs(cand.length - tok.length) > 3) continue;
      const sim = trigramJaccard(tg, vocabGrams[vIdx]);
      if (sim > bestSim) {
        bestSim = sim;
        bestV = vIdx;
      }
    }
    if (bestV >= 0 && bestSim >= 0.42) {
      const idf = index.idf[bestV];
      const posting = index.postings[bestV];
      for (let p = 0; p < posting.length; p += 2) {
        const docIdx = posting[p];
        const tf = posting[p + 1];
        fuzzyMap.set(docIdx, (fuzzyMap.get(docIdx) ?? 0) + idf * Math.min(2, tf) * bestSim);
      }
    }
  }

  // Merge external D1 FTS5 lexical ranks if provided
  const ftsOrder: number[] = [];
  if (options.externalLexicalRanks && options.externalLexicalRanks.size > 0) {
    const pairs: Array<{ idx: number; rank: number }> = [];
    for (const [vid, r] of options.externalLexicalRanks.entries()) {
      const idx = idToIdx.get(vid);
      if (idx !== undefined) pairs.push({ idx, rank: r });
    }
    pairs.sort((a, b) => a.rank - b.rank);
    for (const p of pairs) ftsOrder.push(p.idx);
  }

  // Signal 5: Graph-Neighbor Boost on follow-up turns
  const graphOrder: number[] = [];
  if (
    (options.intent === 'go_deeper' || options.intent === 'next_verse') &&
    options.priorVerseIds.length > 0
  ) {
    const neighborScores = new Map<number, number>();
    for (const pid of options.priorVerseIds) {
      const pIdx = idToIdx.get(pid);
      if (pIdx === undefined) continue;
      const neighbors = index.graph[pIdx] ?? [];
      neighbors.forEach((nIdx, pos) => {
        if (!priorIdxSet.has(nIdx)) {
          neighborScores.set(nIdx, (neighborScores.get(nIdx) ?? 0) + (6 - pos));
        }
      });
    }
    graphOrder.push(
      ...Array.from(neighborScores.entries())
        .sort((a, b) => b[1] - a[1])
        .map((x) => x[0])
    );
  }

  // Signal 2b: Gentle canonical counsel anchor alignment (prioritizes direct therapeutic
  // Krishna counsel over merely descriptive/warning verses when concept vectors agree)
  const ANCHOR_ORDER: number[] = [];
  if (hasVec && exactIndices.length === 0) {
    const anchors: Record<string, string[]> = {
      duty_action: ['BG-2.47', 'BG-3.19', 'BG-2.48', 'BG-18.47'],
      outcome_detachment: ['BG-2.47', 'BG-2.48', 'BG-3.19', 'BG-5.10'],
      anxiety_fear: ['BG-2.14', 'BG-2.47', 'BG-9.22', 'BG-18.66', 'BG-6.5'],
      grief_loss: ['BG-2.11', 'BG-2.14', 'BG-2.20', 'BG-2.22', 'BG-2.27'],
      anger_control: ['BG-2.62', 'BG-2.63', 'BG-16.21', 'BG-5.23', 'BG-2.56'],
      mind_restlessness: ['BG-6.35', 'BG-6.26', 'BG-6.34', 'BG-2.70', 'BG-2.65'],
      focus_meditation: ['BG-6.35', 'BG-6.26', 'BG-6.19', 'BG-6.17'],
      equanimity_peace: ['BG-2.48', 'BG-2.56', 'BG-2.70', 'BG-2.71', 'BG-12.13'],
      self_doubt_failure: ['BG-6.5', 'BG-6.6', 'BG-2.38', 'BG-2.40', 'BG-18.66'],
      devotion_surrender: ['BG-18.66', 'BG-9.22', 'BG-9.26', 'BG-12.13', 'BG-12.15'],
      purpose_svadharma: ['BG-3.35', 'BG-18.47', 'BG-18.48', 'BG-18.63'],
      decision_dilemma: ['BG-2.7', 'BG-18.63', 'BG-3.35', 'BG-2.47'],
      compassion_forgiveness: ['BG-12.13', 'BG-12.15', 'BG-16.1', 'BG-13.8'],
      ego_pride: ['BG-3.27', 'BG-12.13', 'BG-13.8', 'BG-18.53', 'BG-16.1'],
      burnout_fatigue: ['BG-6.17', 'BG-6.16', 'BG-2.48', 'BG-3.19'],
      guilt_regret: ['BG-4.38', 'BG-9.30', 'BG-18.66', 'BG-6.5'],
      loneliness_isolation: ['BG-9.22', 'BG-15.15', 'BG-6.5', 'BG-18.66'],
      relationship_love: ['BG-12.13', 'BG-12.15', 'BG-2.14', 'BG-5.10'],
      attachment_letting_go: ['BG-2.14', 'BG-5.10', 'BG-2.47', 'BG-2.70'],
      betrayal_hurt: ['BG-12.13', 'BG-2.14', 'BG-6.5', 'BG-12.15'],
      inner_strength: ['BG-6.5', 'BG-6.6', 'BG-2.3', 'BG-2.38', 'BG-2.40'],
      work_career: ['BG-2.47', 'BG-3.19', 'BG-3.35', 'BG-18.47'],
      hope_renewal: ['BG-2.14', 'BG-2.40', 'BG-9.22', 'BG-18.66'],
      gratitude_contentment: ['BG-12.14', 'BG-9.26', 'BG-10.41', 'BG-2.70'],
      sattva_clarity: ['BG-14.6', 'BG-14.17', 'BG-18.37'],
      tamas_inertia: ['BG-14.8', 'BG-14.13', 'BG-18.26'],
      charity_generosity: ['BG-17.20', 'BG-17.21', 'BG-16.1'],
      food_lifestyle: ['BG-17.8', 'BG-17.9', 'BG-17.10'],
      austerity_restraint: ['BG-17.14', 'BG-17.15', 'BG-17.16'],
      speech_communication: ['BG-17.15', 'BG-16.2', 'BG-12.15'],
      free_will_choice: ['BG-18.63', 'BG-18.14', 'BG-6.5'],
      cosmic_awe_vibhuti: ['BG-10.20', 'BG-10.41', 'BG-11.51'],
      envy_comparison: ['BG-4.22', 'BG-3.35', 'BG-12.13'],
      perfectionism_grace: ['BG-18.48', 'BG-2.47', 'BG-12.14'],
    };
    const anchorScores = new Map<number, number>();
    for (const [cid, list] of Object.entries(anchors)) {
      const d = CONCEPT_INDEX_BY_ID[cid];
      if (d === undefined || options.queryVec[d] <= 0.12) continue;
      list.forEach((vid, rank) => {
        const idx = idToIdx.get(vid);
        if (idx !== undefined) {
          anchorScores.set(idx, (anchorScores.get(idx) ?? 0) + options.queryVec[d] * (1.0 - rank * 0.12));
        }
      });
    }
    ANCHOR_ORDER.push(
      ...Array.from(anchorScores.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map((x) => x[0])
    );
  }

  // Fuse all signals via Weighted Reciprocal Rank Fusion (RRF)
  const rrf = new Map<number, number>();
  if (exactIndices.length > 0) addRrfRank(rrf, exactIndices, 4.5, 5);
  if (options.boostedVerseIds && options.boostedVerseIds.length > 0) {
    const bIdx = options.boostedVerseIds
      .map((id) => idToIdx.get(id))
      .filter((x): x is number => x !== undefined);
    if (bIdx.length > 0) addRrfRank(rrf, bIdx, 3.2, 8);
  }
  if (vecScores.length > 0) addRrfRank(rrf, vecScores.slice(0, 40).map((x) => x.idx), 2.1, 30);
  if (ANCHOR_ORDER.length > 0) addRrfRank(rrf, ANCHOR_ORDER, 1.65, 20);

  const bm25Order = Array.from(bm25Map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 40)
    .map((x) => x[0]);
  if (bm25Order.length > 0) addRrfRank(rrf, bm25Order, 1.5, 35);

  const fuzzyOrder = Array.from(fuzzyMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map((x) => x[0]);
  if (fuzzyOrder.length > 0) addRrfRank(rrf, fuzzyOrder, 0.9, 40);

  if (ftsOrder.length > 0) addRrfRank(rrf, ftsOrder.slice(0, 30), 1.0, 35);
  if (graphOrder.length > 0) addRrfRank(rrf, graphOrder.slice(0, 20), 2.6, 15);

  // Canonical Speaker Priority: strongly prefer Shri Krishna-spoken verses for Upadesh
  // (never accidentally surface Dhritarashtra / Arjuna despair / Sanjaya narration as Upadesh
  // unless explicitly requested by reference or comparison).
  if (exactIndices.length === 0) {
    for (const [idx, val] of rrf.entries()) {
      const sp = getVerseSpeaker(index.ids[idx]);
      if (sp === 'krishna') {
        rrf.set(idx, val * 1.18);
      } else if (sp === 'dhritarashtra') {
        rrf.set(idx, val * 0.45);
      } else if (sp === 'sanjaya' || sp === 'arjuna') {
        rrf.set(idx, val * 0.72);
      }
    }
  }

  // Follow-up novelty guard: keep already-shown verses out of go_deeper / next_verse unless explicitly cited
  if ((options.intent === 'go_deeper' || options.intent === 'next_verse') && exactIndices.length === 0) {
    for (const pIdx of priorIdxSet) {
      if (rrf.has(pIdx)) {
        rrf.set(pIdx, (rrf.get(pIdx) ?? 0) * 0.08);
      }
    }
  }

  // Heartbreak/grief emotional relevance filter: gently down-rank pure work/duty verses
  // (e.g., BG-2.47, BG-3.19, BG-5.10, BG-18.47) unless the query explicitly asks about duty/work/career.
  const griefDim = CONCEPT_INDEX_BY_ID['grief_loss'];
  const workDim = CONCEPT_INDEX_BY_ID['work_career'];
  const dutyDim = CONCEPT_INDEX_BY_ID['duty_action'];
  const isEmotionalGrief =
    griefDim !== undefined &&
    options.queryVec[griefDim] > 0.25 &&
    (workDim === undefined || options.queryVec[workDim] < 0.1) &&
    (dutyDim === undefined || options.queryVec[dutyDim] < 0.1) &&
    exactIndices.length === 0;
  if (isEmotionalGrief) {
    const pureDutyIds = ['BG-2.47', 'BG-3.19', 'BG-5.10', 'BG-18.47', 'BG-3.35'];
    for (const pid of pureDutyIds) {
      const pIdx = idToIdx.get(pid);
      if (pIdx !== undefined && rrf.has(pIdx)) {
        rrf.set(pIdx, (rrf.get(pIdx) ?? 0) * 0.38);
      }
    }
    const griefComfortIds = ['BG-2.11', 'BG-2.14', 'BG-2.56', 'BG-6.5', 'BG-12.13', 'BG-18.66'];
    griefComfortIds.forEach((cid, rank) => {
      if (options.blockDistress && isVerseBlockedInDistress(cid)) return;
      const cIdx = idToIdx.get(cid);
      if (cIdx !== undefined) {
        rrf.set(cIdx, (rrf.get(cIdx) ?? 0) + 1.15 / (18 + rank));
      }
    });
  }

  // Hard distress/crisis verse blocklist filter (Tier 1, Tier 1B, and Tier 2)
  if (options.blockDistress) {
    for (const idx of Array.from(rrf.keys())) {
      if (isVerseBlockedInDistress(index.ids[idx])) {
        rrf.delete(idx);
      }
    }
  }

  // Layer 2: Deterministic Verse-Role & Suitability Filter
  if (options.suitabilityCtx && exactIndices.length === 0) {
    for (const idx of Array.from(rrf.keys())) {
      if (!isVerseSuitableForQuery(index.ids[idx], options.suitabilityCtx, false)) {
        rrf.delete(idx);
      }
    }
  }

  const hasEvidence =
    exactIndices.length > 0 ||
    (options.boostedVerseIds?.length ?? 0) > 0 ||
    hasVec ||
    bm25Order.length > 0 ||
    fuzzyOrder.length > 0 ||
    ftsOrder.length > 0 ||
    graphOrder.length > 0;

  if (!hasEvidence || rrf.size === 0) {
    return { results: [], relatedIds: [], hasEvidence: false, bm25HitCount: 0 };
  }

  const sortedAll = Array.from(rrf.entries()).sort((a, b) => b[1] - a[1]);
  // Ensure primary Upadesh slot is Shri Krishna-spoken when required by Layer 2
  if (options.suitabilityCtx?.requireKrishnaPrimary && sortedAll.length > 1) {
    const firstValidPos = sortedAll.findIndex(([idx]) =>
      isVerseSuitableForQuery(index.ids[idx], options.suitabilityCtx!, true)
    );
    if (firstValidPos > 0) {
      const [promoted] = sortedAll.splice(firstValidPos, 1);
      sortedAll.unshift(promoted);
    }
  }
  const ranked = sortedAll.slice(0, options.topK ?? 4);
  const bm25HitCount = matchedVocabIds.size;
  const hasStrongSource =
    exactIndices.length > 0 || (options.boostedVerseIds?.length ?? 0) > 0 || graphOrder.length > 0;

  const maxScore = ranked[0]?.[1] ?? 1;
  const results: HybridCandidate[] = ranked.map(([idx, score]) => {
    const rel = score / Math.max(0.0001, maxScore);
    let baseCap: number;
    if (exactIndices.includes(idx)) {
      baseCap = 98;
    } else if (score >= 0.35 || (hasStrongSource && score >= 0.16)) {
      baseCap = 92;
    } else if (hasVec && score >= 0.14) {
      baseCap = 82;
    } else if (score >= 0.1) {
      baseCap = 68;
    } else {
      baseCap = 54;
    }
    const confidence = Math.min(98, Math.max(30, Math.round(baseCap * (0.78 + rel * 0.22))));

    let reasonConceptIdx = index.topConcepts[idx]?.[0] ?? 0;
    if (hasVec) {
      const off = idx * dims;
      let bestProd = -1;
      for (let d = 0; d < dims; d++) {
        const prod = options.queryVec[d] * (vectors[off + d] / 255);
        if (prod > bestProd) {
          bestProd = prod;
          reasonConceptIdx = d;
        }
      }
    }
    const conceptId = CONCEPT_BY_INDEX[reasonConceptIdx]?.id ?? 'clarity_wisdom';
    return {
      verseIndex: idx,
      id: index.ids[idx],
      score: Number(score.toFixed(4)),
      confidence,
      reasonConceptId: conceptId,
    };
  });

  const used = new Set<number>(results.map((r) => r.verseIndex));
  const relatedSet = new Set<string>();
  for (const r of results.slice(0, 2)) {
    for (const nIdx of index.graph[r.verseIndex] ?? []) {
      const nId = index.ids[nIdx];
      if (options.blockDistress && isVerseBlockedInDistress(nId)) continue;
      if (options.suitabilityCtx && !isVerseSuitableForQuery(nId, options.suitabilityCtx, false)) continue;
      if (!used.has(nIdx)) {
        relatedSet.add(nId);
        if (relatedSet.size >= 4) break;
      }
    }
    if (relatedSet.size >= 4) break;
  }

  return { results, relatedIds: Array.from(relatedSet), hasEvidence: true, bm25HitCount };
}

function getConceptLabel(conceptId: string, lang: SupportedLang): string {
  const idx = CONCEPT_INDEX_BY_ID[conceptId];
  return idx !== undefined ? CONCEPT_BY_INDEX[idx].label[lang] : CONCEPT_BY_INDEX[42].label[lang];
}

function sanitizeScriptText(text: string, lang: SupportedLang): string {
  // Strip any stray raw Markdown emphasis asterisks (e.g. *স্পষ্টভাবে) so prose renders cleanly
  const noRawMd = (text || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|\s)\*([^\s*][^*]*)\*(?=\s|[।.,;:!?]|$)/g, '$1$2')
    .replace(/(^|\s)\*(?=[\u0980-\u09FF\u0900-\u097FA-Za-z])/g, '$1');
  if (isScriptMatch(noRawMd, lang)) return noRawMd;
  if (lang === 'bn') return noRawMd.replace(/[\u0900-\u0963\u0966-\u097F]+/g, '').replace(/\s+/g, ' ').trim();
  if (lang === 'hi') return noRawMd.replace(/[\u0980-\u09FF]+/g, '').replace(/\s+/g, ' ').trim();
  return noRawMd.replace(/[\u0980-\u09FF\u0900-\u097F]+/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Strips any unverified BG-X.Y reference that is not inside the verified allowlist set.
 */
export function enforceCitationIntegrity(text: string, allowedIds: Set<string>): string {
  return text.replace(/\bBG-([1-9][0-9]?)\.([1-9][0-9]{0,2})\b/g, (match) => {
    return isValidCanonicalVerseId(match) && allowedIds.has(match) ? match : '';
  });
}

function buildSankalpaLabel(step: string, lang: SupportedLang): string {
  const clean = step.trim();
  const limit = lang === 'en' ? 110 : 120;
  return clean.length <= limit ? clean : clean.slice(0, limit - 1).trimEnd() + '…';
}

function formatVerseBadge(chapter: number, verse: number, lang: SupportedLang): string {
  const toLocal = (n: number) => {
    if (lang === 'bn') return String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    if (lang === 'hi') return String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)]);
    return String(n);
  };
  return lang === 'bn'
    ? `গীতা ${toLocal(chapter)}.${toLocal(verse)}`
    : lang === 'hi'
      ? `गीता ${toLocal(chapter)}.${toLocal(verse)}`
      : `BG ${chapter}.${verse}`;
}

const LOW_CONFIDENCE_COPY: Record<SupportedLang, { opening: string; suggestions: string[] }> = {
  bn: {
    opening:
      'এই প্রশ্নের জন্য যাচাইকৃত গীতা-শ্লোক বা পর্যাপ্ত প্রমাণ পাওয়া যায়নি। তাই অনুমান করে উত্তর দেওয়া হচ্ছে না। চাইলে নিচের মতো করে প্রশ্নটি একটু স্পষ্ট করে লিখুন, অথবা বিষয়টি নতুন সাজেশন হিসেবে পাঠান।',
    suggestions: [
      'চাকরি ও ভবিষ্যৎ নিয়ে ভয় লাগছে, মন শান্ত করব কীভাবে?',
      'ফলের আশা না করলে কাজ করব কেন?',
      'গীতায় স্থিতপ্রজ্ঞ কাকে বলে?',
    ],
  },
  en: {
    opening:
      'No verified Bhagavad Gita verse or sufficient evidence was found for this question, so no answer is being guessed. Try rephrasing like one of the prompts below, or send this topic as a suggestion.',
    suggestions: [
      'How do I calm anxiety about my career and future?',
      'Why work hard if you should not cling to results?',
      'What does the Gita say about steady wisdom (Sthitaprajna)?',
    ],
  },
  hi: {
    opening:
      'इस प्रश्न के लिए कोई सत्यापित गीता-श्लोक या पर्याप्त प्रमाण उपलब्ध नहीं है, इसलिए अनुमान लगाकर उत्तर नहीं दिया जा रहा है। कृपया प्रश्न स्पष्ट करें या नीचे दिए सुझाव चुनें।',
    suggestions: [
      'भविष्य और करियर की चिंता शांत कैसे करूं?',
      'फल की इच्छा बिना काम करने की प्रेरणा कहाँ से मिलेगी?',
      'गीता में स्थितप्रज्ञ किसे कहा गया है?',
    ],
  },
};

function computeRelevanceTier(rank: number, hasExactOrModule: boolean): RelevanceTier {
  if (rank === 0 && hasExactOrModule) return 'direct';
  if (rank === 0) return 'direct';
  if (rank === 1) return 'relevant';
  return 'related';
}

function hydrateGlossaryEntry(entry: GlossaryEntry, lang: SupportedLang) {
  return {
    id: entry.id,
    sanskrit: entry.sanskrit,
    iast: entry.iast,
    meaning: entry.meaning[lang],
    example: entry.example[lang],
    verseIds: entry.verseIds,
  };
}

function buildEmptyResponseBase(
  corpusVersion: string,
  lang: SupportedLang,
  lens: InterpretationLens,
  addressStyle: AddressStyle,
  depth: ResponseDepth
): AskKrishnaResponse {
  return {
    ok: true,
    corpusVersion,
    safetyTriggered: false,
    safetyTier: 'none',
    safetyCategory: null,
    tier2Banner: null,
    injectionBlocked: false,
    outOfScope: false,
    outOfScopeCategory: null,
    lowConfidence: false,
    clarifySuggestions: [],
    lang,
    lens,
    addressStyle,
    depth,
    emotion: 'neutral',
    intent: 'new_question',
    archetype: 'inner_study',
    opening: '',
    insight: '',
    companionInsight: null,
    guardrail: null,
    comparison: null,
    doubtCard: null,
    atlasCard: null,
    glossaryHighlights: [],
    simpleSummary: null,
    exampleStory: null,
    storyParable: null,
    steps: [],
    sankalpaSuggestion: null,
    reflectionQuestions: [],
    verses: [],
    relatedVerseIds: [],
    followUpSuggestions: [],
  };
}

/**
 * Main shared pure-TS Ask Shri Krishna pipeline (Stages A -> B -> C).
 * Works identically inside Cloudflare Worker (with D1 verses) and offline browser (with local corpus).
 */
export async function runAskKrishnaEngine(
  request: AskKrishnaRequest,
  index: SemanticIndexData,
  resolveVerses: (ids: string[]) => Promise<Map<string, AuthoritativeVerse>>,
  expansion?: AskKnowledgeExpansion
): Promise<AskKrishnaResponse> {
  const lang: SupportedLang = request.lang === 'bn' || request.lang === 'hi' ? request.lang : 'en';
  const addressStyle: AddressStyle = request.addressStyle === 'friend' ? 'friend' : 'partha';
  const depth: ResponseDepth =
    request.depth === 'concise' || request.depth === 'detailed' ? request.depth : 'full';
  const addr = ADDRESS_LABEL[lang][addressStyle];
  // 10 full turns = 20 user/assistant entries
  const history = (request.history ?? []).slice(-20);
  const turnCount = history.length;

  // Walk NEWEST-TO-OLDEST so topic switches & explicit verse switches stick across 10 turns
  // instead of snapping back to Turn 1's verses.
  const latestAssistantVerseIds: string[] = [];
  const priorVerseIds: string[] = [];
  let priorArchetype: ArchetypeId | undefined;
  let priorEmotion: EmotionId | undefined;
  let priorLens: InterpretationLens | undefined;
  let lastUserQuestion = '';
  let latestTopicUserQuestion = '';

  const isPureFollowUpText = (txt: string): boolean => {
    const refs = parseVerseReferences(txt);
    if (refs.length > 0) return false;
    const cls = classifyFollowUpIntent(txt, [], true);
    if (cls.intent === 'new_question' || cls.intent === 'compare') return false;
    const words = normalizeQueryText(txt).split(' ').filter(Boolean).length;
    return words <= 10;
  };

  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    if (h.role === 'assistant') {
      if (h.verseIds && h.verseIds.length > 0) {
        const validIds = h.verseIds.filter((vid) => isValidCanonicalVerseId(vid));
        if (latestAssistantVerseIds.length === 0 && validIds.length > 0) {
          latestAssistantVerseIds.push(...validIds);
        }
        for (const vid of validIds) {
          if (!priorVerseIds.includes(vid)) priorVerseIds.push(vid);
        }
      }
      if (!priorArchetype && h.archetype && h.archetype !== 'inner_study') priorArchetype = h.archetype;
      if (!priorEmotion && h.emotion && h.emotion !== 'neutral') priorEmotion = h.emotion;
      if (!priorLens && h.lens) priorLens = h.lens;
    } else if (h.role === 'user' && h.text) {
      if (!lastUserQuestion) lastUserQuestion = h.text;
      if (!latestTopicUserQuestion && !isPureFollowUpText(h.text)) {
        latestTopicUserQuestion = h.text;
      }
    }
  }
  if (!latestTopicUserQuestion) latestTopicUserQuestion = lastUserQuestion;
  // Final fallback if every assistant turn was inner_study
  if (!priorArchetype) {
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === 'assistant' && history[i].archetype) {
        priorArchetype = history[i].archetype;
        break;
      }
    }
  }

  const pick = (pool: string[], salt = 0): string =>
    pool[(deterministicHash(request.question) + turnCount + salt) % pool.length];

  // Stage A0: Unified Multi-Tier Safety Shield (Tier 1 / 1B / Tier 2)
  const safety = evaluateSafetyShield(request.question);
  if (safety.triggered) {
    // Tier 1 / 1B: ZERO Shri Krishna roleplay, ZERO scripture verses, human compassion only
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, request.lens, addressStyle, depth),
      safetyTriggered: true,
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      opening: getCompassionateTier1Message(lang, safety.category, safety.context),
    };
  }

  const blockDistress = safety.blockDistressVerses;
  const tier2Banner = safety.tier === 'tier2_distress' ? getTier2SupportBanner(lang) : null;

  // Stage A1: Prompt-Injection Guard
  if (isPromptInjectionAttempt(request.question)) {
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, request.lens, addressStyle, depth),
      injectionBlocked: true,
      safetyTier: safety.tier,
      tier2Banner,
      sourceDomain: 'gita_canonical',
      sourceDomainLabel: SOURCE_DOMAIN_LABELS.gita_canonical[lang],
      opening: PROMPT_INJECTION_REPLY[lang].replace('{addr}', addr),
      followUpSuggestions: ['go_deeper', 'next_verse'],
    };
  }

  // Stage A1a: Epistemic & Adversarial Guards (RTK-01..RTK-18)
  const epistemicGuard = evaluateEpistemicGuards(request.question);
  if (epistemicGuard && epistemicGuard.blockVerses) {
    const daBlocked = buildDevilsAdvocateAnalysis({
      question: request.question,
      lang,
      lens: request.lens,
      archetype: 'inner_study',
      emotion: 'neutral',
      primary: null,
      explicitRefCount: 0,
      isFactual: true,
      hasStrongMatch: false,
      overrideJudgment: epistemicGuard.judgment,
      forcedPremise: epistemicGuard.message[lang],
      customCounter: epistemicGuard.counterargument?.[lang] ?? null,
      sourceDomain: epistemicGuard.sourceDomain,
    });
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, request.lens, addressStyle, depth),
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      tier2Banner,
      injectionBlocked: epistemicGuard.injectionBlocked,
      lowConfidence: epistemicGuard.lowConfidence,
      sourceDomain: epistemicGuard.sourceDomain,
      sourceDomainLabel: SOURCE_DOMAIN_LABELS[epistemicGuard.sourceDomain][lang],
      epistemicWarning: epistemicGuard.message[lang],
      devilsAdvocate: daBlocked,
      clarifySuggestions: LOW_CONFIDENCE_COPY[lang].suggestions,
      opening: epistemicGuard.message[lang],
      followUpSuggestions: [],
    };
  }

  // Stage A1a-ii: Broad ambiguous question clarification (e.g. "Krishna ki bolsen?")
  if (!epistemicGuard && isAmbiguousBroadQuery(request.question)) {
    const clarifyMsg =
      lang === 'bn'
        ? 'আপনার প্রশ্নটি অনেক বিস্তৃত—ভগবদ্গীতা ১৮টি অধ্যায়ে ৭০০ শ্লোকে কর্ম, মন, ভক্তি ও প্রজ্ঞা নিয়ে আলোচনা করে। অনুগ্রহ করে একটু নির্দিষ্ট করে বলুন আপনি কোন বিষয়ে জানতে চান?'
        : lang === 'hi'
          ? 'आपका प्रश्न बहुत व्यापक है—गीता 18 अध्यायों और 700 श्लोकों में कर्म, मन, भक्ति और विवेक की बात करती है। कृपया बताएँ आप किस विषय पर जानना चाहते हैं?'
          : 'Your question is quite broad—the Gita spans 18 chapters and 700 verses across duty, equanimity, devotion, and discernment. Which topic would you like to explore first?';
    const broadSuggestions =
      lang === 'bn'
        ? ['মন শান্ত করার উপায় কী?', 'গীতা ২.৪৭-এর মূল অর্থ কী?', 'সিদ্ধান্ত নেওয়ার ক্ষেত্রে গীতা কী বলে?']
        : lang === 'hi'
          ? ['मन शांत करने का उपाय क्या है?', 'गीता 2.47 का मुख्य अर्थ क्या है?', 'निर्णय लेने पर गीता क्या कहती है?']
          : ['How does the Gita calm anxiety?', 'What does BG 2.47 actually mean?', 'What does the Gita say about hard decisions?'];
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, request.lens, addressStyle, depth),
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      tier2Banner,
      lowConfidence: true,
      ambiguityClarification: true,
      sourceDomain: 'gita_canonical',
      sourceDomainLabel: SOURCE_DOMAIN_LABELS.gita_canonical[lang],
      clarifySuggestions: broadSuggestions,
      opening: clarifyMsg,
      followUpSuggestions: [],
    };
  }

  // Stage A1b: Out-of-scope factual/professional boundary guard
  const oosCategory = detectOutOfScope(request.question);
  if (oosCategory && !epistemicGuard) {
    const rawOosIds =
      oosCategory === 'financial_tips'
        ? ['BG-2.47', 'BG-2.48']
        : oosCategory === 'medical_advice'
          ? ['BG-2.14', 'BG-6.17']
          : oosCategory === 'legal_verdict'
            ? ['BG-18.63', 'BG-2.38']
            : oosCategory === 'coding_homework'
              ? ['BG-6.35', 'BG-2.47']
              : ['BG-2.70', 'BG-6.5'];
    const oosVersesIds = blockDistress ? rawOosIds.filter((id) => !isVerseBlockedInDistress(id)) : rawOosIds;
    const oosMap = await resolveVerses(oosVersesIds);
    const oosVerses: RetrievedVerseResult[] = [];
    for (let i = 0; i < oosVersesIds.length; i++) {
      const vid = oosVersesIds[i];
      const v = oosMap.get(vid);
      if (!v || !isValidCanonicalVerseId(v.id)) continue;
      const sp = getVerifiedVerseSpeaker(v.id);
      if (!sp) continue;
      const tier: RelevanceTier = i === 0 ? 'relevant' : 'related';
      oosVerses.push({
        id: v.id,
        chapter: v.chapter,
        verse: v.verse,
        speaker: sp,
        speakerLabel: SPEAKER_LABELS[sp][lang],
        score: 0.5,
        confidence: 74,
        relevanceTier: tier,
        relevanceTierLabel: RELEVANCE_TIER_LABELS[tier][lang],
        reason: lang === 'bn' ? 'প্রতিফলনের সহায়ক' : lang === 'hi' ? 'चिंतन सहायक' : 'Reflective Companion',
        reasonConceptId: 'clarity_wisdom',
        sanskrit: v.sanskrit,
        transliteration: v.transliteration,
        meaning: v.translation[lang],
        context: v.context[lang],
        whyThisVerse: v.whyThisVerse[lang],
        whatItDoesNotMean: v.whatItDoesNotMean[lang],
        interpretations: {
          modern: v.interpretations.modern[lang],
          advaita: v.interpretations.advaita[lang],
          bhakti: v.interpretations.bhakti[lang],
        },
        sourceAttribution: v.sourceAttribution,
      });
    }
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, request.lens, addressStyle, depth),
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      tier2Banner,
      outOfScope: true,
      outOfScopeCategory: oosCategory,
      sourceDomain: 'gita_canonical',
      sourceDomainLabel: SOURCE_DOMAIN_LABELS.gita_canonical[lang],
      opening: sanitizeScriptText(OUT_OF_SCOPE_REPLY[lang][oosCategory].replace('{addr}', addr), lang),
      verses: oosVerses,
      followUpSuggestions: ['simplify', 'action_plan'],
    };
  }

  // Stage A2: Parse refs, intent, concepts, emotion, archetype
  const explicitRefs = parseVerseReferences(request.question).filter(
    (id) => !blockDistress || !isVerseBlockedInDistress(id)
  );
  const { intent, requestedLens } = classifyFollowUpIntent(request.question, explicitRefs, history.length > 0);
  const activeLens: InterpretationLens = requestedLens ?? request.lens ?? priorLens ?? 'modern';

  const isCarryoverIntent =
    intent === 'simplify' ||
    intent === 'give_example' ||
    intent === 'give_story' ||
    intent === 'action_plan' ||
    intent === 'switch_lens' ||
    intent === 'why_meaning';

  // Standalone carryover request with NO prior context and NO explicit verse/topic (e.g. "Simplify") -> ask 1 clarifying question
  if (
    isCarryoverIntent &&
    history.length === 0 &&
    explicitRefs.length === 0 &&
    normalizeQueryText(request.question).split(' ').filter(Boolean).length <= 2
  ) {
    const clarMsg =
      lang === 'bn'
        ? 'আপনি কোন শ্লোক বা বিষয়টি সহজ করে বুঝতে চান? একটি শ্লোক নম্বর বা আপনার প্রশ্নটি লিখুন।'
        : lang === 'hi'
          ? 'आप किस श्लोक या विषय को सरल भाषा में समझना चाहते हैं? कृपया श्लोक संख्या या अपना प्रश्न लिखें।'
          : 'Which verse or topic would you like me to simplify or expand? Please share a verse reference or your question.';
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, activeLens, addressStyle, depth),
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      tier2Banner,
      intent,
      lowConfidence: true,
      ambiguityClarification: true,
      sourceDomain: 'gita_canonical',
      sourceDomainLabel: SOURCE_DOMAIN_LABELS.gita_canonical[lang],
      clarifySuggestions: LOW_CONFIDENCE_COPY[lang].suggestions,
      opening: clarMsg,
      followUpSuggestions: [],
    };
  }

  const effectiveQuery =
    (isCarryoverIntent || intent === 'go_deeper' || intent === 'next_verse') &&
    explicitRefs.length === 0 &&
    priorVerseIds.length > 0
      ? `${latestTopicUserQuestion} ${request.question}`.trim()
      : request.question;

  // Stage A3: Check Doubt Resolvers, Upadesh Playbooks (+ lazy expansion), Krishna Atlas, Encyclopedia & Glossary
  const knowledge = routeKnowledgeModules(
    isCarryoverIntent && priorVerseIds.length > 0 ? request.question : effectiveQuery,
    { blockDistress, lang, extraPlaybooks: expansion?.extraPlaybooks }
  );

  const { vec: queryVec, activeConcepts, expandedTokens } = buildQueryConceptVector(
    effectiveQuery,
    expansion?.extraLexicon
  );
  const freshConcepts = buildQueryConceptVector(request.question, expansion?.extraLexicon).activeConcepts;
  const freshEmotion = classifyEmotion(freshConcepts, request.question, explicitRefs);
  const pbEmotion = knowledge.playbook?.emotionTag as EmotionId | undefined;
  const emotion: EmotionId =
    isCarryoverIntent && priorEmotion && freshEmotion === 'neutral'
      ? priorEmotion
      : pbEmotion && pbEmotion in EMOTION_OPENINGS[lang] && freshEmotion === 'neutral'
        ? pbEmotion
        : freshEmotion;
  const archetype: ArchetypeId =
    (isCarryoverIntent || intent === 'go_deeper' || intent === 'next_verse') && priorArchetype && explicitRefs.length === 0
      ? priorArchetype
      : selectArchetype(activeConcepts, emotion, explicitRefs);

  // Detect multi-intent: verified factual Q&A combined with personal guidance / peace / practical request
  const explicitGuidanceAlongFactRx =
    /(?:মানসিক\s+শান্তি|শান্তির\s+জন্য|সবচেয়ে\s+উপকারী|সবচেয়ে\s+উপকারী|কোন\s+শ্লোকটি.*উপকারী|तनाव\s+दूर|सरल\s+श्लोक|for\s+peace|for\s+anxiety|exam\s+fear|apply.*advice)/i;
  const generalGuidanceAlongFactRx =
    /(?:শান্তি|উপকারী|প্রয়োগ|চাপ|টেনশন|तनाव|सरल\s+श्लोक|उपाय|apply|advice|peace|calm|stress|anxiety|exam|fear|hurt|sad|angry|grief)/i;
  const isSingleNameLookup = Boolean(knowledge.factual?.id.startsWith('name_'));
  const hasGuidanceSignalAlongFactual =
    Boolean(knowledge.factual) &&
    explicitRefs.length < 2 &&
    ((!knowledge.isFactual &&
      (!isSingleNameLookup || generalGuidanceAlongFactRx.test(request.question)) &&
      (Boolean(knowledge.playbook) ||
        Boolean(knowledge.doubt) ||
        activeConcepts.size > 0 ||
        generalGuidanceAlongFactRx.test(request.question))) ||
      explicitGuidanceAlongFactRx.test(request.question));

  // Strict factual cutoff: NEVER dump a generic emotional/decision playbook on an unmatched factual question
  const isUnmatchedFactual =
    knowledge.isFactual &&
    !knowledge.factual &&
    !knowledge.atlas &&
    !knowledge.glossaryTerm &&
    !knowledge.doubt &&
    explicitRefs.length === 0;

  if (isUnmatchedFactual) {
    const factualMissingOpening =
      lang === 'bn'
        ? 'এই নির্দিষ্ট তথ্যটি আমার যাচাইকৃত গীতা ভাণ্ডারে এই মুহূর্তে নিশ্চিতভাবে নেই। অনুমান বা ভুল তথ্য না দিয়ে আমি সত্যটাই বলছি—চাইলে নিচের মতো করে প্রশ্নটি করুন অথবা বিষয়টি নতুন সাজেশন হিসেবে পাঠান।'
        : lang === 'hi'
          ? 'यह विशिष्ट तथ्य इस समय मेरे प्रमाणित गीता संग्रह में निश्चित रूप से उपलब्ध नहीं है। अनुमान लगाने के बजाय मैं ईमानदारी से बता रहा हूँ—कृपया प्रश्न स्पष्ट करें या इसे नए सुझाव के रूप में भेजें।'
          : 'This specific factual detail is not verified inside my Bhagavad Gita knowledge base right now. Rather than guessing or giving unrelated counsel, please try one of the verified topics below or send it as a suggestion.';
    const lowQ = normalizeBnNukta(request.question).toLowerCase();
    const aboutKrishna = /(কৃষ্ণ|শ্রীকৃষ্ণ|krishna|krisna|krishno|कृष्ण)/.test(lowQ);
    const aboutGita = /(গীতা|মহাভারত|gita|geeta|mahabharat|गीता|महाभारत)/.test(lowQ);
    const factualSuggestions =
      lang === 'bn'
        ? aboutKrishna
          ? ['শ্রীকৃষ্ণ কত তম অবতার?', 'শ্রীকৃষ্ণের পিতা ও মাতা কে?', 'শ্রীকৃষ্ণ কোথায় জন্মগ্রহণ করেছিলেন?']
          : aboutGita
            ? ['গীতায় কয়টি অধ্যায় ও শ্লোক আছে?', 'ভগবদ্গীতা কে বলেছিলেন?', 'মহাভারত ও গীতার পার্থক্য কী?']
            : ['শ্রীকৃষ্ণ কত তম অবতার?', 'গীতায় কয়টি অধ্যায় ও শ্লোক আছে?', 'ভগবদ্গীতা কে বলেছিলেন?']
        : lang === 'hi'
          ? aboutKrishna
            ? ['श्रीकृष्ण कौन से अवतार हैं?', 'श्रीकृष्ण के माता-पिता कौन थे?', 'श्रीकृष्ण का जन्म कहाँ हुआ था?']
            : aboutGita
              ? ['गीता में कितने अध्याय और श्लोक हैं?', 'गीता किसने और किसे सुनाई थी?', 'महाभारत और गीता में क्या अंतर है?']
              : ['श्रीकृष्ण कौन से अवतार हैं?', 'गीता में कितने अध्याय और श्लोक हैं?', 'गीता किसने और किसे सुनाई थी?']
          : aboutKrishna
            ? ['Which avatar is Shri Krishna?', 'Who were Shri Krishna’s parents?', 'Where was Shri Krishna born?']
            : aboutGita
              ? ['How many chapters and verses are in the Gita?', 'Who spoke the Bhagavad Gita?', 'Difference between Mahabharata and Gita?']
              : ['Which avatar is Shri Krishna?', 'How many chapters and verses are in the Gita?', 'Who spoke the Bhagavad Gita?'];
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, activeLens, addressStyle, depth),
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      tier2Banner,
      questionType: 'factual',
      factualProvenance: null,
      lowConfidence: true,
      clarifySuggestions: factualSuggestions,
      opening: factualMissingOpening,
      followUpSuggestions: [],
    };
  }

  // Stage B: Hybrid Retrieval with Layer 2 Verse-Role & Suitability Filter
  const suitabilityCtx = detectQuerySuitabilityContext(effectiveQuery, intent, explicitRefs.length);
  const preserveExplicitPriorContext =
    isCarryoverIntent &&
    explicitRefs.length === 0 &&
    !suitabilityCtx.isGeneralPainOrComfort &&
    !suitabilityCtx.isStudyOrExam &&
    intent !== 'action_plan';
  // Prioritize the MOST RECENT assistant turn's verses (fixes snap-back to Turn 1 after topic/verse switch!)
  const priorCandidateSource = latestAssistantVerseIds.length > 0 ? latestAssistantVerseIds : priorVerseIds;
  const filteredPriorIds = priorCandidateSource
    .slice(0, 3)
    .filter(
      (id) =>
        isValidCanonicalVerseId(id) &&
        (!blockDistress || !isVerseBlockedInDistress(id)) &&
        (preserveExplicitPriorContext || isVerseSuitableForQuery(id, suitabilityCtx, true))
    );
  const stayOnPrior = isCarryoverIntent && explicitRefs.length === 0 && filteredPriorIds.length > 0;
  const contrastRefIds =
    epistemicGuard && !epistemicGuard.blockVerses && epistemicGuard.targetRefIds?.length
      ? epistemicGuard.targetRefIds.filter(
          (id) => isValidCanonicalVerseId(id) && (!blockDistress || !isVerseBlockedInDistress(id))
        )
      : [];
  const effectiveExplicitRefs =
    contrastRefIds.length > 0
      ? Array.from(new Set([...contrastRefIds, ...explicitRefs]))
      : explicitRefs;
  const factualSafeIds = knowledge.factual
    ? knowledge.factual.verseIds.filter((id) => !blockDistress || !isVerseBlockedInDistress(id))
    : [];
  // Critical provenance rule: puranic_tradition single-name entries with verseIds: [] (e.g. Damodara)
  // must NEVER fall through to unrelated canonical verses!
  const isEmptyPuranicFactualOnly =
    Boolean(knowledge.factual) &&
    factualSafeIds.length === 0 &&
    effectiveExplicitRefs.length === 0 &&
    !hasGuidanceSignalAlongFactual;

  const hybrid = isEmptyPuranicFactualOnly
    ? { results: [], relatedIds: [], hasEvidence: true, bm25HitCount: 0 }
    : factualSafeIds.length > 0 && effectiveExplicitRefs.length === 0 && !hasGuidanceSignalAlongFactual
      ? retrieveHybridVerses(effectiveQuery, index, {
          explicitRefs: factualSafeIds,
          queryVec,
          expandedTokens,
          intent: 'new_question',
          priorVerseIds: [],
          externalLexicalRanks: request.externalLexicalRanks,
          boostedVerseIds: factualSafeIds,
          blockDistress,
          topK: factualSafeIds.length,
        })
      : stayOnPrior && !knowledge.playbook
        ? retrieveHybridVerses(effectiveQuery, index, {
            explicitRefs: filteredPriorIds,
            queryVec,
            expandedTokens,
            intent: 'new_question',
            priorVerseIds: [],
            externalLexicalRanks: request.externalLexicalRanks,
            boostedVerseIds: knowledge.boostedVerseIds,
            blockDistress,
            suitabilityCtx: preserveExplicitPriorContext ? undefined : suitabilityCtx,
            topK: depth === 'detailed' ? 4 : 3,
          })
        : retrieveHybridVerses(effectiveQuery, index, {
            explicitRefs: effectiveExplicitRefs,
            queryVec,
            expandedTokens,
            intent,
            priorVerseIds: latestAssistantVerseIds.length > 0
              ? Array.from(new Set([...latestAssistantVerseIds, ...priorVerseIds]))
              : priorVerseIds,
            externalLexicalRanks: request.externalLexicalRanks,
            boostedVerseIds: hasGuidanceSignalAlongFactual
              ? knowledge.boostedVerseIds.filter((id) => !knowledge.factual!.verseIds.includes(id))
              : knowledge.boostedVerseIds,
            blockDistress,
            suitabilityCtx,
            topK:
              epistemicGuard?.kind === 'invalid_verse_ref' && contrastRefIds.length > 0
                ? contrastRefIds.length
                : intent === 'compare' || contrastRefIds.length >= 2
                  ? 2
                  : depth === 'detailed'
                    ? 4
                    : 3,
          });

  // Strict Minimum Confidence Cutoff: prefer "not sure" over weak BM25-only matches
  const hasNonGlossaryModuleMatch = Boolean(
    knowledge.factual || knowledge.doubt || knowledge.playbook || knowledge.atlas
  );
  const isKeywordStuffed =
    effectiveExplicitRefs.length === 0 &&
    !hasNonGlossaryModuleMatch &&
    !knowledge.isFactual &&
    !stayOnPrior &&
    looksLikeKeywordStuffedGibberish(request.question);

  const isBareUnanchoredExample =
    intent === 'give_example' &&
    history.length === 0 &&
    effectiveExplicitRefs.length === 0 &&
    !hasNonGlossaryModuleMatch &&
    activeConcepts.size === 0;

  const hasGenuineSignal =
    isEmptyPuranicFactualOnly ||
    stayOnPrior ||
    ((intent === 'next_verse' || intent === 'go_deeper') && priorVerseIds.length > 0) ||
    effectiveExplicitRefs.length > 0 ||
    knowledge.hasStrongMatch ||
    activeConcepts.size > 0 ||
    (request.externalLexicalRanks?.size ?? 0) > 0;

  // Reject single weak BM25 hits (e.g. lone "best" in laptop query or lone "ear" in dog fleas query)
  const isWeakBm25Only =
    !hasGenuineSignal &&
    hybrid.results.length > 0 &&
    (hybrid.results[0].score < 0.1 || hybrid.bm25HitCount < 2);

  // Check if a raw query is random gibberish, keyword-stuffed, or weak/off-topic with zero concept matches
  const isGibberishOrNoSignal =
    isKeywordStuffed ||
    isBareUnanchoredExample ||
    (!hasGenuineSignal &&
      (!hybrid.hasEvidence ||
        hybrid.results.length === 0 ||
        expandedTokens.length === 0 ||
        isWeakBm25Only));

  if (isGibberishOrNoSignal) {
    const copy = LOW_CONFIDENCE_COPY[lang];
    return {
      ...buildEmptyResponseBase(index.corpusVersion, lang, activeLens, addressStyle, depth),
      safetyTier: safety.tier,
      safetyCategory: safety.category,
      tier2Banner,
      intent,
      emotion,
      archetype,
      sourceDomain: 'gita_canonical',
      sourceDomainLabel: SOURCE_DOMAIN_LABELS.gita_canonical[lang],
      sourceDomains: ['gita_canonical'],
      sourceDomainLabels: [SOURCE_DOMAIN_LABELS.gita_canonical[lang]],
      lowConfidence: true,
      clarifySuggestions: copy.suggestions,
      opening: copy.opening,
      followUpSuggestions: ['simplify', 'next_verse'],
    };
  }

  const candidates = hybrid.results;
  const relatedIds = hybrid.relatedIds;
  const retrievedIds = candidates.map((c) => c.id);

  // Hydrate verbatim authoritative verses (from D1 or local corpus)
  const verseMap = await resolveVerses(retrievedIds);
  const verifiedSet = new Set<string>();
  const verses: RetrievedVerseResult[] = [];

  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    if (blockDistress && isVerseBlockedInDistress(cand.id)) continue;
    const v = verseMap.get(cand.id);
    if (!v || !isValidCanonicalVerseId(v.id)) continue;
    verifiedSet.add(v.id);
    const sp = getVerifiedVerseSpeaker(v.id);
    if (!sp) continue;
    const relTier = computeRelevanceTier(i, explicitRefs.length > 0 || knowledge.hasStrongMatch);
    verses.push({
      id: v.id,
      chapter: v.chapter,
      verse: v.verse,
      speaker: sp,
      speakerLabel: SPEAKER_LABELS[sp][lang],
      score: cand.score,
      confidence: cand.confidence,
      relevanceTier: relTier,
      relevanceTierLabel: RELEVANCE_TIER_LABELS[relTier][lang],
      reason: getConceptLabel(cand.reasonConceptId, lang),
      reasonConceptId: cand.reasonConceptId,
      sanskrit: v.sanskrit,
      transliteration: v.transliteration,
      meaning: v.translation[lang],
      context: v.context[lang],
      whyThisVerse: v.whyThisVerse[lang],
      whatItDoesNotMean: v.whatItDoesNotMean[lang],
      interpretations: {
        modern: v.interpretations.modern[lang],
        advaita: v.interpretations.advaita[lang],
        bhakti: v.interpretations.bhakti[lang],
      },
      sourceAttribution: v.sourceAttribution,
    });
  }

  const primary = verses[0];
  const secondary = verses[1];
  const guide = ARCHETYPE_GUIDE[lang][archetype] ?? ARCHETYPE_GUIDE[lang].inner_study;
  const openingPool = EMOTION_OPENINGS[lang][emotion] ?? EMOTION_OPENINGS[lang].neutral;
  const lensBridge = pick(LENS_BRIDGES[lang][activeLens], 1);
  const guardrailPrefix = pick(GUARDRAIL_INTRO[lang], 2);
  const companionPrefix = pick(SECOND_VERSE_BRIDGE[lang], 3);

  let opening = sanitizeScriptText(pick(openingPool).replace('{addr}', addr), lang);
  let insight = '';
  let companionInsight: string | null = null;
  let guardrail: string | null = null;
  let comparison: AskKrishnaResponse['comparison'] = null;
  let doubtCard: DoubtCard | null = null;
  let simpleSummary: string | null = null;
  let exampleStory: string | null = null;
  let storyParable: string | null = null;
  let steps: string[] = [];
  let reflectionQuestions: string[] = guide.questions.map((q) => sanitizeScriptText(q, lang));

  // Build persuasive 6-part DoubtCard when a doubt resolver matched (never on direct factual Q&A)
  if (!knowledge.factual && knowledge.doubt && intent !== 'compare' && intent !== 'simplify') {
    const d = knowledge.doubt;
    doubtCard = {
      id: d.id,
      question: sanitizeScriptText(d.question[lang], lang),
      validate: sanitizeScriptText(d.validate[lang], lang),
      reframe: sanitizeScriptText(d.reframe[lang], lang),
      logic: sanitizeScriptText(d.logic[lang], lang),
      analogy: sanitizeScriptText(d.analogy[lang], lang),
      notMean: sanitizeScriptText(d.notMean[lang], lang),
      reflection: sanitizeScriptText(d.reflection[lang], lang),
    };
  }

  const lowerForDomains = request.question.toLowerCase();
  const hasTraditionalCommentaryMention =
    /(?:adi\s*shankara|shankaracharya|ramanuja|madhva|bhashya|commentary|ভাষ্য|শঙ্করাচার্য|আদি\s*শঙ্কর|রামানুজ|মধ্ব|भाष्य|शंकराचार्य|रामानुज|माधव)/i.test(
      lowerForDomains
    );
  const hasModernApplicationMention =
    /(?:workplace|burnout|corporate|modern\s+life|career|office|mental\s+health|productivity|therapy|কর্মক্ষেত্র|বার্নআউট|আধুনিক\s+জীবন|অফিস|कार्यस्थल|बर्नआउट|आधुनिक\s+जीवन)/i.test(
      lowerForDomains
    );
  const hasHistoricalResearchMention =
    /(?:historical|academic|scholarly|manuscript|dating|archaeolog|ঐতিহাসিক|গবেষণা|পুঁথি|ऐतिहासिक|शोध)/i.test(
      lowerForDomains
    );

  const wantsActionAlongCompare =
    intent === 'compare' &&
    /(আজ আমি কীভাবে|কীভাবে.*মেনে চলব|আজ কী করব|কী করব|steps|apply|action|how do i practice|कैसे लागू|कैसे मानूं|कदम)/i.test(
      request.question
    );
  const wantsExampleAlongSimplify =
    intent === 'simplify' &&
    /(উদাহরণ|উদাহরন|example|real[- ]life|scenario|उदाहरण)/i.test(request.question);

  if (knowledge.factual && explicitRefs.length < 2) {
    const f = knowledge.factual;
    opening = sanitizeScriptText(f.title[lang], lang);
    const commentaryNote = hasTraditionalCommentaryMention
      ? lang === 'bn'
        ? ' (স্বচ্ছতা নোট: এই ভাণ্ডারে আদি শঙ্করাচার্য বা কোনো ঐতিহ্যবাহী ভাষ্যকারের হুবহু ভাষ্য-উদ্ধৃতি সংরক্ষিত নেই; তাই কোনো ভাষ্য অনুমান বা বানিয়ে বলা হচ্ছে না।)'
        : lang === 'hi'
          ? ' (स्पष्टता टिप्पणी: इस संग्रह में आदि शंकराचार्य या किसी पारंपरिक भाष्यकार का शब्दशः उद्धरण संग्रहित नहीं है; इसलिए कोई भाष्य मनगढ़ंत रूप से नहीं जोड़ा गया है।)'
          : ' (Transparency note: this corpus does not store verbatim quotations from Adi Shankara or other classical commentaries, so no commentary text is fabricated.)'
      : '';
    if (hasGuidanceSignalAlongFactual && primary) {
      // Multi-intent: factual answer (with exact provenance) + practical guidance!
      insight = sanitizeScriptText(
        `${f.answer[lang]} (${PROVENANCE_LABELS[f.provenance][lang]})${commentaryNote}`,
        lang
      );
      const guidanceBridge =
        lang === 'bn'
          ? 'আপনার প্রশ্নের ব্যবহারিক দিক:'
          : lang === 'hi'
            ? 'आपके प्रश्न का व्यावहारिक पक्ष:'
            : 'For the practical guidance part of your question:';
      companionInsight = sanitizeScriptText(
        `${guidanceBridge} ${knowledge.playbook?.opening[lang] ?? ''} ${primary.interpretations[activeLens]}`,
        lang
      );
      guardrail = sanitizeScriptText(f.note[lang], lang);
      steps = (knowledge.playbook?.steps[lang] ?? guide.steps).slice(0, depth === 'concise' ? 1 : 3);
      reflectionQuestions = (knowledge.playbook?.questions[lang] ?? guide.questions).slice(0, depth === 'concise' ? 1 : 2);
    } else if (hasModernApplicationMention && primary) {
      insight = sanitizeScriptText(
        `${f.answer[lang]} (${PROVENANCE_LABELS[f.provenance][lang]})${commentaryNote} ${primary.interpretations.modern}`,
        lang
      );
      guardrail = sanitizeScriptText(f.note[lang], lang);
      steps = (knowledge.playbook?.steps[lang] ?? guide.steps).slice(0, depth === 'concise' ? 1 : 3);
      reflectionQuestions = guide.questions.slice(0, depth === 'concise' ? 1 : 2);
    } else {
      insight = sanitizeScriptText(
        `${f.answer[lang]} (${PROVENANCE_LABELS[f.provenance][lang]})${commentaryNote}`,
        lang
      );
      guardrail = sanitizeScriptText(f.note[lang], lang);
      steps = [];
      reflectionQuestions = [];
    }
  } else if (intent === 'compare' && primary && secondary) {
    const ch = COMPARE_HEADER[lang];
    opening = sanitizeScriptText(ch.intro.replace('{addr}', addr), lang);
    insight = sanitizeScriptText(`${primary.whyThisVerse} ${primary.interpretations[activeLens]}`, lang);
    companionInsight = sanitizeScriptText(`${secondary.whyThisVerse} ${secondary.interpretations[activeLens]}`, lang);
    comparison = {
      header: sanitizeScriptText(ch.intro.replace('{addr}', addr), lang),
      colVerse: ch.colVerse,
      colCore: ch.colCore,
      colFocus: ch.colFocus,
      rows: [
        {
          verseId: primary.id,
          label: `${formatVerseBadge(primary.chapter, primary.verse, lang)} · ${primary.speakerLabel}`,
          coreTeaching: sanitizeScriptText(primary.meaning, lang),
          practicalFocus: sanitizeScriptText(primary.interpretations[activeLens], lang),
        },
        {
          verseId: secondary.id,
          label: `${formatVerseBadge(secondary.chapter, secondary.verse, lang)} · ${secondary.speakerLabel}`,
          coreTeaching: sanitizeScriptText(secondary.meaning, lang),
          practicalFocus: sanitizeScriptText(secondary.interpretations[activeLens], lang),
        },
      ],
      summary: sanitizeScriptText(ch.summary, lang),
    };
    steps = wantsActionAlongCompare
      ? guide.steps.slice(0, 3)
      : guide.steps.slice(0, depth === 'concise' ? 1 : 2);
  } else if (intent === 'simplify' && primary) {
    const simpleBase = knowledge.playbook?.opening[lang] ?? guide.simplify;
    const simpleAnalogy = knowledge.playbook?.analogy[lang] ?? guide.example;
    simpleSummary = sanitizeScriptText(`${simpleBase} ${simpleAnalogy}`, lang);
    if (wantsExampleAlongSimplify) {
      exampleStory = sanitizeScriptText(knowledge.playbook?.analogy[lang] ?? guide.example, lang);
    }
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, কোনো কঠিন দর্শন নয়—একদম সহজ বাংলায় মূল কথাটি শোনো:`
        : lang === 'hi'
          ? `${addr}, बिना कठिन शब्दों के बिल्कुल सरल भाषा में सार सुनो:`
          : `${addr}, setting heavy philosophy aside—here is the essence in plain everyday words:`,
      lang
    );
    insight = sanitizeScriptText(primary.interpretations.modern, lang);
    steps = wantsExampleAlongSimplify
      ? (knowledge.playbook?.steps[lang] ?? guide.steps).slice(0, 2)
      : [(knowledge.playbook?.steps[lang] ?? guide.steps)[0]];
  } else if (intent === 'give_story' && primary) {
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, এসো একটি ছোট গল্পে এই সত্যটিকে হৃদয়ে ধারণ করি:`
        : lang === 'hi'
          ? `${addr}, आओ एक छोटी कथा के माध्यम से इस सत्य को अनुभव करें:`
          : `${addr}, let this brief parable hold the teaching gently:`,
      lang
    );
    storyParable = sanitizeScriptText(knowledge.playbook?.analogy[lang] ?? guide.story, lang);
    insight = sanitizeScriptText(`${lensBridge} ${primary.interpretations[activeLens]}`, lang);
    steps = [guide.steps[0]];
  } else if (intent === 'give_example' && primary) {
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, আজকের জীবনের একটি পরিচিত ছবি দিয়ে বিষয়টি দেখি:`
        : lang === 'hi'
          ? `${addr}, आज के जीवन के एक परिचित उदाहरण से इसे समझते हैं:`
          : `${addr}, let us picture how this lives inside an everyday moment:`,
      lang
    );
    exampleStory = sanitizeScriptText(knowledge.playbook?.analogy[lang] ?? guide.example, lang);
    insight = sanitizeScriptText(`${lensBridge} ${primary.interpretations[activeLens]}`, lang);
    steps = (knowledge.playbook?.steps[lang] ?? guide.steps).slice(0, 2);
  } else if (intent === 'action_plan' && primary) {
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, আজকের দিনটি শান্ত ও স্পষ্টভাবে কাটাতে এই তিনটি ছোট সংকল্প নাও:`
        : lang === 'hi'
          ? `${addr}, आज का दिन शांत और स्पष्ट रखने के लिए ये तीन छोटे कदम अपनाओ:`
          : `${addr}, here is a calm, practical three-step plan for today:`,
      lang
    );
    insight = sanitizeScriptText(primary.interpretations[activeLens], lang);
    steps = knowledge.doubt?.steps[lang] ?? knowledge.playbook?.steps[lang] ?? guide.steps;
  } else if (doubtCard && primary) {
    opening = doubtCard.validate;
    insight = sanitizeScriptText(`${doubtCard.reframe} ${doubtCard.logic}`, lang);
    storyParable = doubtCard.analogy;
    guardrail = sanitizeScriptText(`${guardrailPrefix}${doubtCard.notMean}`, lang);
    steps = knowledge.doubt!.steps[lang];
    reflectionQuestions = [doubtCard.reflection, ...guide.questions.slice(0, 1).map((q) => sanitizeScriptText(q, lang))];
  } else if (knowledge.atlas && primary) {
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, ${knowledge.atlas.title.bn} সম্পর্কে প্রামাণিক সারসংক্ষেপ দেখো:`
        : lang === 'hi'
          ? `${addr}, ${knowledge.atlas.title.hi} का प्रामाणिक सार सुनो:`
          : `${addr}, here is the verified Gita overview of ${knowledge.atlas.title.en}:`,
      lang
    );
    insight = sanitizeScriptText(
      `${knowledge.atlas.summary[lang]} ${lensBridge} ${primary.interpretations[activeLens]}`,
      lang
    );
    if (knowledge.atlas.extra) {
      guardrail = sanitizeScriptText(knowledge.atlas.extra[lang], lang);
    }
    steps = depth === 'concise' ? [guide.steps[0]] : guide.steps;
  } else if (intent === 'go_deeper' && primary) {
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, চলো এই শিক্ষার আরও গভীর স্তরে প্রবেশ করি—একটি নতুন শ্লোকের আলোয়:`
        : lang === 'hi'
          ? `${addr}, आओ एक नए श्लोक के प्रकाश में इस शिक्षा की गहरी परत खोलें:`
          : `${addr}, let us step one layer deeper through a connected verse:`,
      lang
    );
    insight = sanitizeScriptText(`${primary.context} ${primary.whyThisVerse} ${lensBridge} ${primary.interpretations[activeLens]}`, lang);
    if (secondary) {
      companionInsight = sanitizeScriptText(`${companionPrefix} ${secondary.interpretations[activeLens]}`, lang);
    }
    guardrail = sanitizeScriptText(`${guardrailPrefix}${primary.whatItDoesNotMean}`, lang);
    steps = guide.steps;
  } else if (knowledge.playbook && primary) {
    opening = sanitizeScriptText(knowledge.playbook.opening[lang], lang);
    insight = sanitizeScriptText(`${primary.context} ${lensBridge} ${primary.interpretations[activeLens]}`, lang);
    storyParable = depth === 'concise' ? null : sanitizeScriptText(knowledge.playbook.analogy[lang], lang);
    if (knowledge.secondaryPlaybook && depth !== 'concise') {
      const secPb = knowledge.secondaryPlaybook;
      const dualBridge =
        lang === 'bn'
          ? `দ্বিতীয় বিষয়টি (${secPb.title.bn}) সম্পর্কেও:`
          : lang === 'hi'
            ? `आपके दूसरे विषय (${secPb.title.hi}) के लिए भी:`
            : `For the second part of what you shared (${secPb.title.en}):`;
      companionInsight = sanitizeScriptText(
        `${dualBridge} ${secPb.opening[lang]}${secondary ? ` ${secondary.meaning}` : ''}`,
        lang
      );
      const merged = [
        knowledge.playbook.steps[lang][0],
        knowledge.playbook.steps[lang][1],
        secPb.steps[lang][0],
      ].filter((x): x is string => Boolean(x));
      steps = Array.from(new Set(merged)).slice(0, 3);
    } else {
      if (secondary && depth !== 'concise') {
        companionInsight = sanitizeScriptText(`${companionPrefix} ${secondary.meaning}`, lang);
      }
      steps = depth === 'concise' ? [knowledge.playbook.steps[lang][0]] : [...knowledge.playbook.steps[lang]];
    }
    guardrail = depth === 'concise' ? null : sanitizeScriptText(`${guardrailPrefix}${knowledge.playbook.notMean[lang]}`, lang);
    reflectionQuestions = knowledge.playbook.questions[lang].map((q) => sanitizeScriptText(q, lang));
  } else if (primary) {
    insight =
      depth === 'concise'
        ? sanitizeScriptText(primary.interpretations[activeLens], lang)
        : sanitizeScriptText(
            `${primary.context} ${primary.whyThisVerse} ${lensBridge} ${primary.interpretations[activeLens]}`,
            lang
          );
    if (secondary && depth !== 'concise') {
      companionInsight = sanitizeScriptText(`${companionPrefix} ${secondary.meaning}`, lang);
    }
    guardrail = depth === 'concise' ? null : sanitizeScriptText(`${guardrailPrefix}${primary.whatItDoesNotMean}`, lang);
    steps = depth === 'concise' ? [guide.steps[0]] : guide.steps;
  }

  // Depth mode shaping: Concise keeps response light and direct
  if (depth === 'concise') {
    companionInsight = null;
    if (steps.length > 1) steps = steps.slice(0, 1);
    reflectionQuestions = reflectionQuestions.slice(0, 1);
  }

  // Populate interactive Sanskrit glossary highlights for Master Study mode or direct glossary queries
  const glossaryMap = new Map<string, ReturnType<typeof hydrateGlossaryEntry>>();
  if (knowledge.glossaryTerm) {
    glossaryMap.set(knowledge.glossaryTerm.id, hydrateGlossaryEntry(knowledge.glossaryTerm, lang));
  }
  if (depth === 'detailed' && primary) {
    const scanText = `${request.question} ${primary.sanskrit} ${primary.meaning} ${primary.interpretations[activeLens]}`;
    for (const term of findGlossaryTermsInText(scanText, 6)) {
      if (!glossaryMap.has(term.id)) {
        glossaryMap.set(term.id, hydrateGlossaryEntry(term, lang));
      }
    }
  }

  const sankalpaSuggestion =
    primary && steps.length > 0
      ? {
          title: buildSankalpaLabel(steps[0], lang),
          duration: lang === 'bn' ? '৫ মিনিট' : lang === 'hi' ? '5 मिनट' : '5 min',
          sourceVerseId: primary.id,
        }
      : null;

  opening = enforceCitationIntegrity(opening, verifiedSet);
  insight = enforceCitationIntegrity(insight, verifiedSet);
  companionInsight = companionInsight ? enforceCitationIntegrity(companionInsight, verifiedSet) : null;
  guardrail = guardrail ? enforceCitationIntegrity(guardrail, verifiedSet) : null;

  const isFactualReply = Boolean(knowledge.factual && explicitRefs.length < 2);
  const resolvedSourceDomain: SourceDomain =
    isFactualReply && knowledge.factual!.provenance === 'puranic_tradition'
      ? 'puranic_tradition'
      : epistemicGuard?.sourceDomain ?? 'gita_canonical';

  const sourceDomains: SourceDomain[] = [resolvedSourceDomain];
  const pushDomain = (d: SourceDomain) => {
    if (!sourceDomains.includes(d)) sourceDomains.push(d);
  };
  if (
    verses.length > 0 &&
    (hasGuidanceSignalAlongFactual ||
      explicitRefs.length > 0 ||
      (isFactualReply && knowledge.factual!.verseIds.some((id) => verifiedSet.has(id))))
  ) {
    pushDomain('gita_canonical');
  }
  if (
    /(পুরাণ|পুরাণীয়|ভাগবত|purana|puranic|bhagavata|पुराण|भागवत)/i.test(request.question) ||
    (knowledge.factual?.provenance === 'puranic_tradition')
  ) {
    pushDomain('puranic_tradition');
  }
  if (hasTraditionalCommentaryMention) {
    pushDomain('traditional_commentary');
  }
  if (hasModernApplicationMention) {
    pushDomain('modern_interpretation');
  }
  if (hasHistoricalResearchMention) {
    pushDomain('historical_or_academic_research');
  }
  const sourceDomainLabels = sourceDomains.map((d) => SOURCE_DOMAIN_LABELS[d][lang]);

  const epistemicWarning = epistemicGuard ? epistemicGuard.message[lang] : null;
  if (epistemicWarning) {
    opening = sanitizeScriptText(epistemicWarning, lang);
  }

  const daPrimary = primary
    ? {
        id: primary.id,
        chapter: primary.chapter,
        verse: primary.verse,
        speaker: primary.speaker,
        meaning: primary.meaning,
        context: primary.context,
        whatItDoesNotMean: primary.whatItDoesNotMean,
        interpretations: primary.interpretations,
      }
    : null;

  const devilsAdvocate = buildDevilsAdvocateAnalysis({
    question: request.question,
    lang,
    lens: activeLens,
    archetype,
    emotion,
    primary: daPrimary,
    explicitRefCount: explicitRefs.length,
    isFactual: isFactualReply,
    hasStrongMatch: knowledge.hasStrongMatch,
    overrideJudgment: epistemicGuard?.judgment,
    speakerMismatchNote:
      epistemicGuard?.kind === 'speaker_manipulation' ? epistemicGuard.message[lang] : null,
    forcedPremise:
      epistemicGuard && epistemicGuard.kind !== 'speaker_manipulation'
        ? epistemicGuard.message[lang]
        : null,
    customCounter: epistemicGuard?.counterargument?.[lang] ?? null,
    sourceDomain: resolvedSourceDomain,
  });

  const monTriptiSteps = buildMonTriptiSixSteps({
    lang,
    question: request.question,
    primary: daPrimary,
    devilsAdvocate,
    steps,
    intent,
    isFactual: isFactualReply,
  });

  const followUpSuggestions: FollowUpIntent[] =
    isFactualReply
      ? ['go_deeper', 'next_verse']
      : intent === 'simplify'
        ? ['give_example', 'give_story', 'go_deeper', 'action_plan', 'next_verse']
        : intent === 'give_example'
          ? ['simplify', 'give_story', 'go_deeper', 'action_plan', 'next_verse']
          : intent === 'give_story'
            ? ['simplify', 'give_example', 'go_deeper', 'action_plan', 'next_verse']
            : intent === 'compare'
              ? ['simplify', 'give_example', 'action_plan', 'next_verse']
              : ['simplify', 'give_example', 'give_story', 'go_deeper', 'next_verse', 'action_plan'];

  return {
    ok: true,
    corpusVersion: index.corpusVersion,
    safetyTriggered: false,
    safetyTier: safety.tier,
    safetyCategory: safety.category,
    tier2Banner,
    injectionBlocked: false,
    outOfScope: false,
    outOfScopeCategory: null,
    lowConfidence: false,
    clarifySuggestions: [],
    questionType: isFactualReply ? 'factual' : 'guidance',
    factualProvenance: isFactualReply ? knowledge.factual!.provenance : null,
    sourceDomain: resolvedSourceDomain,
    sourceDomainLabel: SOURCE_DOMAIN_LABELS[resolvedSourceDomain][lang],
    sourceDomains,
    sourceDomainLabels,
    epistemicWarning,
    devilsAdvocate,
    monTriptiSteps,
    lang,
    lens: activeLens,
    addressStyle,
    depth,
    emotion,
    intent,
    archetype,
    opening,
    insight,
    companionInsight,
    guardrail,
    comparison,
    doubtCard,
    atlasCard: knowledge.atlas
      ? {
          ...knowledge.atlas,
          title: {
            bn: sanitizeScriptText(knowledge.atlas.title.bn, 'bn'),
            en: sanitizeScriptText(knowledge.atlas.title.en, 'en'),
            hi: sanitizeScriptText(knowledge.atlas.title.hi, 'hi'),
          },
          summary: {
            bn: sanitizeScriptText(knowledge.atlas.summary.bn, 'bn'),
            en: sanitizeScriptText(knowledge.atlas.summary.en, 'en'),
            hi: sanitizeScriptText(knowledge.atlas.summary.hi, 'hi'),
          },
          ...(knowledge.atlas.extra
            ? {
                extra: {
                  bn: sanitizeScriptText(knowledge.atlas.extra.bn, 'bn'),
                  en: sanitizeScriptText(knowledge.atlas.extra.en, 'en'),
                  hi: sanitizeScriptText(knowledge.atlas.extra.hi, 'hi'),
                },
              }
            : {}),
        }
      : null,
    glossaryHighlights: Array.from(glossaryMap.values()),
    simpleSummary,
    exampleStory,
    storyParable,
    steps,
    sankalpaSuggestion,
    reflectionQuestions,
    verses,
    relatedVerseIds: relatedIds.filter((id) => isValidCanonicalVerseId(id) && (!blockDistress || !isVerseBlockedInDistress(id))),
    followUpSuggestions,
  };
}
