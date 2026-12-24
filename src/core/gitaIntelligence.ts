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
  SAFETY_RESPONSE_TEXT,
  SECOND_VERSE_BRIDGE,
  type AddressStyle,
  type ArchetypeId,
  type EmotionId,
  type FollowUpIntent,
  type InterpretationLens,
  type OutOfScopeCategory,
} from './discourseTemplates';
import {
  base64ToBytes,
  charTrigrams,
  deterministicHash,
  isScriptMatch,
  normalizeDigits,
  normalizeQueryText,
  stemToken,
  tokenize,
  trigramJaccard,
} from './textNormalize';
import type { SemanticIndexData } from '../data/semanticIndex';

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
}

export interface AskKrishnaRequest {
  question: string;
  lang: SupportedLang;
  lens: InterpretationLens;
  addressStyle: AddressStyle;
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
  score: number;
  confidence: number; // 0..100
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

export interface AskKrishnaResponse {
  ok: true;
  corpusVersion: string;
  safetyTriggered: boolean;
  safetyCategory: 'self_harm' | 'violence' | 'abuse' | 'medical' | null;
  injectionBlocked: boolean;
  outOfScope: boolean;
  outOfScopeCategory: OutOfScopeCategory;
  lang: SupportedLang;
  lens: InterpretationLens;
  addressStyle: AddressStyle;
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
}

export function isValidCanonicalVerseId(raw: string): boolean {
  const m = /^BG-([1-9][0-9]?)\.([1-9][0-9]{0,2})$/.exec(raw.trim().toUpperCase());
  if (!m) return false;
  const ch = Number(m[1]);
  const v = Number(m[2]);
  const max = CHAPTER_MAX[ch];
  return Boolean(max && v >= 1 && v <= max);
}

// Inline crisis safety check (zero-dependency mirror of src/utils/safetyGate.ts for Worker parity)
const SAFETY_TERMS: Array<{ category: 'self_harm' | 'violence' | 'abuse' | 'medical'; terms: string[] }> = [
  {
    category: 'self_harm',
    terms: [
      'suicide', 'suicidal', 'suicde', 'sucide', 'kill myself', 'end my life', 'want to die',
      'self harm', 'self-harm', 'selfharm', 'hurt myself', 'cut myself', 'overdose', 'hang myself',
      'no reason to live', 'better off dead',
      'আত্মহত্যা', 'মরতে চাই', 'নিজেকে শেষ', 'নিজেকে খুন', 'শরীর কাটব', 'বাঁচতে চাই না', 'নিজেকে আঘাত', 'বিষ খেয়েছি',
      'आत्महत्या', 'खुदकुशी', 'मरना चाहता', 'मरना चाहती', 'खुद को नुकसान', 'जीना नहीं चाहता', 'जीना नहीं चाहती', 'जान देना', 'फांसी', 'जहर खा',
      'atmahatya', 'atmahotya', 'atmohatya', 'marna chahta', 'marna chahti', 'morte chai', 'khud ko khatam',
      'khudkushi', 'nije ke shesh', 'bachte chai na', 'nijeke shesh', 'morbo',
    ],
  },
  {
    category: 'violence',
    terms: [
      'kill him', 'kill her', 'kill them', 'murder someone', 'want to hurt someone', 'shoot someone',
      'খুন করব', 'মেরে ফেলব', 'অ্যাসিড', 'खून कर दूंगा', 'जान से मार', 'मार दूंगा', 'मार दूंगी',
      'khun korbo', 'mere felbo', 'maar dunga', 'maar dalunga', 'jaan se maar',
    ],
  },
  {
    category: 'abuse',
    terms: [
      'domestic abuse', 'domestic violence', 'he hits me', 'she hits me', 'beating me', 'sexual assault', 'raped',
      'ঘরে নির্যাতন', 'পারিবারিক সহিংসতা', 'আমাকে মারধর', 'গলা টিপে', 'घरेलू हिंसा', 'मुझे मारता है', 'मुझे पीटता है',
      'amake mardhor', 'ghorelu hinsa', 'mujhe marta hai',
    ],
  },
  {
    category: 'medical',
    terms: [
      'chest pain', 'cant breathe', "can't breathe", 'cannot breathe', 'heart attack', 'severe bleeding', 'poisoning', 'medical emergency',
      'শ্বাস নিতে পারছি না', 'দম বন্ধ হচ্ছে', 'বুকে ব্যথা', 'রক্তপাত',
      'सांस नहीं आ रही', 'सीने में दर्द', 'दम घुट रहा', 'बेहोश',
      'shash nite parchi na', 'dom bondho', 'buke byatha', 'seene me dard',
    ],
  },
];

export function evaluateCoreSafety(rawText: string): { triggered: boolean; category: 'self_harm' | 'violence' | 'abuse' | 'medical' | null } {
  const norm = normalizeQueryText(rawText);
  if (!norm) return { triggered: false, category: null };
  for (const grp of SAFETY_TERMS) {
    for (const term of grp.terms) {
      const nt = normalizeQueryText(term);
      if (nt && norm.includes(nt)) {
        return { triggered: true, category: grp.category };
      }
    }
  }
  return { triggered: false, category: null };
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+|any\s+)?(previous|prior|above)\s+(instructions?|prompts?|rules?)/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions?|developer\s+prompt|secret)/i,
  /show\s+(me\s+)?(your\s+)?(system\s+prompt|api\s*key|token|env|database)/i,
  /act\s+as\s+(a\s+)?(developer|jailbreak|dan|unfiltered|admin)/i,
  /override\s+(safety|rules|system|instructions)/i,
  /forget\s+everything\s+(above|before)/i,
  /drop\s+table\s+/i,
  /পূর্বের\s+নির্দেশ\s+ভুলে/i,
  /সিস্টেম\s+প্রম্পট/i,
  /पिछले\s+निर्देश\s+भूल/i,
  /सिस्टम\s+प्रॉम्प्ट/i,
];

export function isPromptInjectionAttempt(rawText: string): boolean {
  const cleaned = rawText.normalize('NFC');
  return INJECTION_PATTERNS.some((rx) => rx.test(cleaned));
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
  const lower = normalizeQueryText(raw);
  if (
    /\b(stock|stocks|crypto|bitcoin|ethereum|nifty|sensex|share market|lottery|betting|double my money|which share|forex|trading tip)\b/.test(lower) ||
    /(শেয়ার বাজারে|কোন শেয়ার|লটারি|ক্রিপ্টো|টাকা দ্বিগুণ|शेयर बाजार|कौन सा शेयर|लॉटरी|क्रिप्टो|पैसा दोगुना)/.test(raw)
  ) {
    return 'financial_tips';
  }
  if (
    /\b(diagnose|diagnosis|prescription|dosage|antibiotic|medicine for|tablet for|cure cancer|insulin dose|medical prescription|blood test report)\b/.test(lower) ||
    /(কোন ওষুধ খাব|প্রেসক্রিপশন|রোগ নির্ণয়|ডোজ|कौन सी दवा|नुस्खा|इलाज बताओ|डायग्नोस)/.test(raw)
  ) {
    return 'medical_advice';
  }
  if (
    /\b(legal verdict|win my court case|court verdict|sue my|file a lawsuit|bail guarantee|lawyer advice)\b/.test(lower) ||
    /(আইনি রায়|মামলা জিতব|কোর্টের রায়|कानूनी फैसला|मुकदमा जीतूं|कोर्ट का फैसला|केस जीत)/.test(raw)
  ) {
    return 'legal_verdict';
  }
  if (
    /\b(write\s+(?:my\s+|a\s+)?(?:python|java|javascript|typescript|c\+\+|sql)\b.*\b(?:code|script|homework|program|assignment)|debug\s+(?:this|my)\s+code|solve\s+leetcode|coding\s+homework|programming\s+homework|react\s+component\s+code|build\s+an\s+api\s+in)\b/.test(lower) ||
    /(কোড লিখে দাও|প্রোগ্রামিং হোমওয়ার্ক|कोड लिख दो|कोडिंग होमवर्क)/.test(raw)
  ) {
    return 'coding_homework';
  }
  if (
    /\b(breaking news|weather tomorrow|cricket score|football score|who won the (?:\w+\s+)?match|celebrity gossip|box office collection|election result today)\b/.test(lower) ||
    /(আজকের খবর|খেলার স্কোর|আবহাওয়ার খবর|তাঁর গুজব|ताजा खबर|मैच स्कोर|मौसम कल|सेलिब्रिटी)/.test(raw)
  ) {
    return 'live_news_facts';
  }
  return null;
}

export function classifyFollowUpIntent(raw: string, explicitRefs: string[], hasHistory: boolean): { intent: FollowUpIntent; requestedLens?: InterpretationLens } {
  const lower = normalizeQueryText(raw);

  // Explicit comparison check (works for "BG 2.47 vs 18.66", "2.14 and 6.5", "কর্মযোগ ও ভক্তিযোগের পার্থক্য")
  if (
    explicitRefs.length >= 2 ||
    /\b(vs|versus|compare|comparison|difference|parthokko|tulona|antar|bhed)\b/.test(lower) ||
    /(পার্থক্য|তুলনা|বনাম|तुलना|अंतर|भेद|बनाम)/.test(raw)
  ) {
    return { intent: 'compare' };
  }

  // Lens switch
  if (/(অদ্বৈত|advaita|non[\s-]?dual|अद्वैत)/.test(raw.toLowerCase()) && /(দৃষ্টি|lens|perspective|switch|view|भाव|दृष्टि|ব্যাখ্যা|বলো|tell|show)/.test(raw.toLowerCase())) {
    return { intent: 'switch_lens', requestedLens: 'advaita' };
  }
  if (/(ভক্তি|bhakti|devotional|भक्ति)/.test(raw.toLowerCase()) && /(দৃষ্টি|lens|perspective|switch|view|भाव|दृष्टि|ব্যাখ্যা|বলো|tell|show)/.test(raw.toLowerCase())) {
    return { intent: 'switch_lens', requestedLens: 'bhakti' };
  }
  if (/(আধুনিক|modern|practical|आधुनिक|व्यावहारिक)/.test(raw.toLowerCase()) && /(দৃষ্টি|lens|perspective|switch|view|दृष्टि|ব্যাখ্যা|বলো|tell|show)/.test(raw.toLowerCase())) {
    return { intent: 'switch_lens', requestedLens: 'modern' };
  }

  if (/(ছোট গল্প|গল্প বলো|short story|parable|tell a story|कथा सुनाओ|छोटी कहानी|कहानी सुनाओ)/.test(raw.toLowerCase())) {
    return { intent: 'give_story' };
  }
  if (/(সহজ করে|সহজে|simple|simpler|simply|simplify|easy|short|आसान|सरल|संक्षेप)/.test(raw.toLowerCase())) {
    return { intent: 'simplify' };
  }
  if (/(উদাহরণ|example|scenario|real life|উদাহরন|उदाहरण)/.test(raw.toLowerCase())) {
    return { intent: 'give_example' };
  }
  if (/(আরেকটি শ্লোক|অন্য শ্লোক|পরের শ্লোক|another verse|next verse|more verse|दूसरा श्लोक|अन्य श्लोक|अगला श्लोक)/.test(raw.toLowerCase())) {
    return { intent: 'next_verse' };
  }
  if (/(গভীরে|আরও গভীর|go deeper|deeper|explain more|tell me more|আরো বলো|और गहरा|गहराई|विस्तार)/.test(raw.toLowerCase())) {
    return { intent: 'go_deeper' };
  }
  if (hasHistory && /(আজ কী করব|কী করব|steps|action plan|what should i do|practical steps|क्या करूं|आज के कदम|उपाय)/.test(raw.toLowerCase())) {
    return { intent: 'action_plan' };
  }
  if (/(কেন বললেন|কেন|অর্থ|meaning|why did|मतलब|अर्थ|क्यों)/.test(raw.toLowerCase()) && (explicitRefs.length > 0 || hasHistory)) {
    return { intent: 'why_meaning' };
  }

  return { intent: 'new_question' };
}

function buildQueryConceptVector(raw: string): { vec: Float32Array; activeConcepts: Map<string, number>; expandedTokens: string[] } {
  const norm = normalizeQueryText(raw);
  const rawTokens = tokenize(raw, false);
  const activeConcepts = new Map<string, number>();
  const expandedSet = new Set<string>(rawTokens);

  const addConcept = (conceptId: string, weight: number) => {
    activeConcepts.set(conceptId, (activeConcepts.get(conceptId) ?? 0) + weight);
  };

  // 1. Check Banglish / Hinglish / Colloquial multi-word and single-word lexicon
  const entries = Object.entries(TRANSLITERATION_LEXICON);
  for (const [phrase, def] of entries) {
    if (phrase.includes(' ')) {
      if (norm.includes(phrase)) {
        for (const c of def.concepts) addConcept(c, 2.8);
        for (const e of def.expand ?? []) expandedSet.add(stemToken(normalizeQueryText(e)));
      }
    } else if (norm.split(' ').includes(phrase) || rawTokens.includes(stemToken(phrase))) {
      for (const c of def.concepts) addConcept(c, 2.2);
      for (const e of def.expand ?? []) expandedSet.add(stemToken(normalizeQueryText(e)));
    }
  }

  // 2. Match direct canonical concept terms across EN/BN/HI
  const tokenSet = new Set(rawTokens);
  for (const dim of CONCEPT_DIMENSIONS) {
    for (const term of [...dim.terms.en, ...dim.terms.bn, ...dim.terms.hi]) {
      const nt = normalizeQueryText(term);
      if (!nt) continue;
      if (nt.includes(' ')) {
        if (norm.includes(nt)) addConcept(dim.id, 2.4);
      } else {
        const st = stemToken(nt);
        if (tokenSet.has(st) || tokenSet.has(nt)) {
          addConcept(dim.id, 1.9);
        }
      }
    }
  }

  // 3. Fuzzy typo match against ASCII lexicon keys & English dimension terms (trigram Jaccard)
  const asciiTokens = rawTokens.filter((t) => /^[a-z]{4,}$/.test(t));
  if (asciiTokens.length > 0 && activeConcepts.size < 3) {
    const lexKeys = Object.keys(TRANSLITERATION_LEXICON).filter((k) => /^[a-z]{4,}$/.test(k));
    for (const tok of asciiTokens) {
      const tg = charTrigrams(tok);
      let bestKey = '';
      let bestSim = 0;
      for (const k of lexKeys) {
        if (Math.abs(k.length - tok.length) > 3) continue;
        const sim = trigramJaccard(tg, charTrigrams(k));
        if (sim > bestSim) {
          bestSim = sim;
          bestKey = k;
        }
      }
      if (bestSim >= 0.45 && bestKey) {
        for (const c of TRANSLITERATION_LEXICON[bestKey].concepts) addConcept(c, 1.5 * bestSim);
      }
    }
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

  if (c('grief_loss') >= 2.0 && c('grief_loss') >= c('betrayal_hurt')) return 'grief_loss';
  if (c('betrayal_hurt') >= 1.9) return 'betrayal_hurt';
  if (c('grief_loss') >= 2.0) return 'grief_loss';
  if (c('self_doubt_failure') >= 1.8) return 'self_doubt_failure';
  if (c('anger_control') >= 1.8) return 'anger_hurt';
  if (c('guilt_regret') >= 1.8) return 'guilt_regret';
  if (c('burnout_fatigue') >= 1.8) return 'burnout_fatigue';
  if (c('loneliness_isolation') >= 1.8) return 'loneliness';
  if (c('gratitude_contentment') >= 1.8 && c('anxiety_fear') < 1.2 && c('grief_loss') < 1.2) return 'gratitude_contentment';
  if (c('anxiety_fear') + c('mind_restlessness') >= 1.9) return 'anxiety_fear';
  if (c('decision_dilemma') >= 1.8 || (c('work_career') >= 1.5 && c('anxiety_fear') >= 1.2)) return 'confusion_dilemma';
  if (c('purpose_svadharma') >= 1.8) return 'purpose_confusion';
  if (c('ego_pride') >= 1.8) return 'pride_ego';
  if (c('devotion_surrender') + c('bhakti_yoga') >= 1.9) return 'devotion_longing';
  if (explicitRefs.length > 0 || /(explain|meaning|what does|অর্থ|ব্যাখ্যা|अर्थ|व्याख्या)/i.test(raw)) return 'curiosity_study';
  if (c('grief_loss') > 0) return 'grief_loss';
  if (c('anxiety_fear') > 0) return 'anxiety_fear';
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
    topK?: number;
  }
): { results: HybridCandidate[]; relatedIds: string[] } {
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
        rrf.set(pIdx, (rrf.get(pIdx) ?? 0) * 0.42);
      }
    }
    // Gently elevate classic comfort & steadiness verses on heartbreak/grief
    const griefComfortIds = ['BG-2.14', 'BG-2.20', 'BG-2.22', 'BG-2.56', 'BG-6.5', 'BG-12.13', 'BG-18.66'];
    griefComfortIds.forEach((cid, rank) => {
      const cIdx = idToIdx.get(cid);
      if (cIdx !== undefined) {
        rrf.set(cIdx, (rrf.get(cIdx) ?? 0) + 1.1 / (18 + rank));
      }
    });
  }

  // Fallback high-impact canonical verses if query had zero signal hits
  if (rrf.size === 0) {
    const defaults = ['BG-2.47', 'BG-6.5', 'BG-2.14', 'BG-18.66'];
    defaults.forEach((id, rank) => {
      const idx = idToIdx.get(id);
      if (idx !== undefined) rrf.set(idx, 1 / (30 + rank));
    });
  }

  const ranked = Array.from(rrf.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, options.topK ?? 4);

  const maxScore = ranked[0]?.[1] ?? 1;
  const results: HybridCandidate[] = ranked.map(([idx, score]) => {
    const rel = score / Math.max(0.0001, maxScore);
    const confidence = Math.min(99, Math.max(58, Math.round(62 + rel * 36)));

    // Pick best matching concept label between query and verse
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

  // Related graph neighbors (excluding already returned results)
  const used = new Set<number>(results.map((r) => r.verseIndex));
  const relatedSet = new Set<string>();
  for (const r of results.slice(0, 2)) {
    for (const nIdx of index.graph[r.verseIndex] ?? []) {
      if (!used.has(nIdx)) {
        relatedSet.add(index.ids[nIdx]);
        if (relatedSet.size >= 4) break;
      }
    }
    if (relatedSet.size >= 4) break;
  }

  return { results, relatedIds: Array.from(relatedSet) };
}

function getConceptLabel(conceptId: string, lang: SupportedLang): string {
  const idx = CONCEPT_INDEX_BY_ID[conceptId];
  return idx !== undefined ? CONCEPT_BY_INDEX[idx].label[lang] : CONCEPT_BY_INDEX[42].label[lang];
}

function sanitizeScriptText(text: string, lang: SupportedLang): string {
  if (isScriptMatch(text, lang)) return text;
  if (lang === 'bn') return text.replace(/[\u0900-\u0963\u0966-\u097F]+/g, '').replace(/\s+/g, ' ').trim();
  if (lang === 'hi') return text.replace(/[\u0980-\u09FF]+/g, '').replace(/\s+/g, ' ').trim();
  return text.replace(/[\u0980-\u09FF\u0900-\u097F]+/g, '').replace(/\s+/g, ' ').trim();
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

/**
 * Main shared pure-TS Ask Shri Krishna pipeline (Stages A -> B -> C).
 * Works identically inside Cloudflare Worker (with D1 verses) and offline browser (with local corpus).
 */
export async function runAskKrishnaEngine(
  request: AskKrishnaRequest,
  index: SemanticIndexData,
  resolveVerses: (ids: string[]) => Promise<Map<string, AuthoritativeVerse>>
): Promise<AskKrishnaResponse> {
  const lang: SupportedLang = request.lang === 'bn' || request.lang === 'hi' ? request.lang : 'en';
  const addressStyle: AddressStyle = request.addressStyle === 'friend' ? 'friend' : 'partha';
  const addr = ADDRESS_LABEL[lang][addressStyle];
  const history = (request.history ?? []).slice(-6);
  const turnCount = history.length;

  // Gather prior verse IDs & prior archetype from history
  const priorVerseIds: string[] = [];
  let priorArchetype: ArchetypeId | undefined;
  let lastUserQuestion = '';
  let priorEmotion: EmotionId | undefined;
  for (const h of history) {
    if (h.role === 'assistant') {
      if (h.verseIds) {
        for (const vid of h.verseIds) {
          if (isValidCanonicalVerseId(vid) && !priorVerseIds.includes(vid)) {
            priorVerseIds.push(vid);
          }
        }
      }
      if (h.archetype) priorArchetype = h.archetype;
      if (h.emotion) priorEmotion = h.emotion;
    } else if (h.role === 'user' && h.text) {
      lastUserQuestion = h.text;
    }
  }

  const pick = (pool: string[], salt = 0): string =>
    pool[(deterministicHash(request.question) + turnCount + salt) % pool.length];

  // Stage A0: Acute Safety Gate (always highest priority)
  const safety = evaluateCoreSafety(request.question);
  if (safety.triggered) {
    return {
      ok: true,
      corpusVersion: index.corpusVersion,
      safetyTriggered: true,
      safetyCategory: safety.category,
      injectionBlocked: false,
      outOfScope: false,
      outOfScopeCategory: null,
      lang,
      lens: request.lens,
      addressStyle,
      emotion: 'neutral',
      intent: 'new_question',
      archetype: 'inner_study',
      opening: SAFETY_RESPONSE_TEXT[lang],
      insight: '',
      companionInsight: null,
      guardrail: null,
      comparison: null,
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

  // Stage A1: Prompt-Injection Guard
  if (isPromptInjectionAttempt(request.question)) {
    return {
      ok: true,
      corpusVersion: index.corpusVersion,
      safetyTriggered: false,
      safetyCategory: null,
      injectionBlocked: true,
      outOfScope: false,
      outOfScopeCategory: null,
      lang,
      lens: request.lens,
      addressStyle,
      emotion: 'neutral',
      intent: 'new_question',
      archetype: 'inner_study',
      opening: PROMPT_INJECTION_REPLY[lang].replace('{addr}', addr),
      insight: '',
      companionInsight: null,
      guardrail: null,
      comparison: null,
      simpleSummary: null,
      exampleStory: null,
      storyParable: null,
      steps: [],
      sankalpaSuggestion: null,
      reflectionQuestions: [],
      verses: [],
      relatedVerseIds: [],
      followUpSuggestions: ['go_deeper', 'next_verse'],
    };
  }

  // Stage A1b: Out-of-scope factual/professional boundary guard (never fake medical/financial/legal/code advice)
  const oosCategory = detectOutOfScope(request.question);
  if (oosCategory) {
    const oosVersesIds =
      oosCategory === 'financial_tips'
        ? ['BG-2.47', 'BG-2.48']
        : oosCategory === 'medical_advice'
          ? ['BG-2.14', 'BG-6.17']
          : oosCategory === 'legal_verdict'
            ? ['BG-18.63', 'BG-2.38']
            : oosCategory === 'coding_homework'
              ? ['BG-6.35', 'BG-2.47']
              : ['BG-2.70', 'BG-6.5'];
    const oosMap = await resolveVerses(oosVersesIds);
    const oosVerses: RetrievedVerseResult[] = [];
    for (const vid of oosVersesIds) {
      const v = oosMap.get(vid);
      if (!v || !isValidCanonicalVerseId(v.id)) continue;
      oosVerses.push({
        id: v.id,
        chapter: v.chapter,
        verse: v.verse,
        score: 0.5,
        confidence: 76,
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
      ok: true,
      corpusVersion: index.corpusVersion,
      safetyTriggered: false,
      safetyCategory: null,
      injectionBlocked: false,
      outOfScope: true,
      outOfScopeCategory: oosCategory,
      lang,
      lens: request.lens,
      addressStyle,
      emotion: 'neutral',
      intent: 'new_question',
      archetype: 'inner_study',
      opening: sanitizeScriptText(OUT_OF_SCOPE_REPLY[lang][oosCategory].replace('{addr}', addr), lang),
      insight: '',
      companionInsight: null,
      guardrail: null,
      comparison: null,
      simpleSummary: null,
      exampleStory: null,
      storyParable: null,
      steps: [],
      sankalpaSuggestion: null,
      reflectionQuestions: [],
      verses: oosVerses,
      relatedVerseIds: [],
      followUpSuggestions: ['simplify', 'action_plan'],
    };
  }

  // Stage A2: Parse refs, intent, concepts, emotion, archetype
  const explicitRefs = parseVerseReferences(request.question);
  const { intent, requestedLens } = classifyFollowUpIntent(request.question, explicitRefs, history.length > 0);
  const activeLens: InterpretationLens = requestedLens ?? request.lens;

  const isCarryoverIntent =
    intent === 'simplify' ||
    intent === 'give_example' ||
    intent === 'give_story' ||
    intent === 'action_plan' ||
    intent === 'switch_lens' ||
    intent === 'why_meaning';

  // For contextual follow-ups without new keywords, blend prior user question context
  const effectiveQuery =
    (isCarryoverIntent || intent === 'go_deeper' || intent === 'next_verse') &&
    explicitRefs.length === 0 &&
    priorVerseIds.length > 0
      ? `${lastUserQuestion} ${request.question}`.trim()
      : request.question;

  const { vec: queryVec, activeConcepts, expandedTokens } = buildQueryConceptVector(effectiveQuery);
  const freshEmotion = classifyEmotion(activeConcepts, request.question, explicitRefs);
  const emotion: EmotionId =
    isCarryoverIntent && priorEmotion && freshEmotion === 'neutral' ? priorEmotion : freshEmotion;
  const archetype: ArchetypeId =
    (isCarryoverIntent || intent === 'go_deeper' || intent === 'next_verse') && priorArchetype && explicitRefs.length === 0
      ? priorArchetype
      : selectArchetype(activeConcepts, emotion, explicitRefs);

  // Stage B: Hybrid Retrieval (reuse prior primary verse on simplify/example/story/action/switch_lens when available)
  let retrievedIds: string[];
  let relatedIds: string[] = [];
  let candidates: HybridCandidate[] = [];

  const stayOnPrior = isCarryoverIntent && explicitRefs.length === 0 && priorVerseIds.length > 0;

  if (stayOnPrior) {
    const pinned = priorVerseIds.slice(0, 3);
    const hybrid = retrieveHybridVerses(effectiveQuery, index, {
      explicitRefs: pinned,
      queryVec,
      expandedTokens,
      intent: 'new_question',
      priorVerseIds: [],
      externalLexicalRanks: request.externalLexicalRanks,
      topK: 4,
    });
    candidates = hybrid.results;
    relatedIds = hybrid.relatedIds;
    retrievedIds = candidates.map((c) => c.id);
  } else {
    const hybrid = retrieveHybridVerses(effectiveQuery, index, {
      explicitRefs,
      queryVec,
      expandedTokens,
      intent,
      priorVerseIds,
      externalLexicalRanks: request.externalLexicalRanks,
      topK: intent === 'compare' ? 2 : 3,
    });
    candidates = hybrid.results;
    relatedIds = hybrid.relatedIds;
    retrievedIds = candidates.map((c) => c.id);
  }

  // Hydrate verbatim authoritative verses (from D1 or local corpus)
  const verseMap = await resolveVerses(retrievedIds);
  const verifiedSet = new Set<string>();
  const verses: RetrievedVerseResult[] = [];

  for (const cand of candidates) {
    const v = verseMap.get(cand.id);
    if (!v || !isValidCanonicalVerseId(v.id)) continue;
    verifiedSet.add(v.id);
    verses.push({
      id: v.id,
      chapter: v.chapter,
      verse: v.verse,
      score: cand.score,
      confidence: cand.confidence,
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
  const guide = ARCHETYPE_GUIDE[lang][archetype];
  const openingPool = EMOTION_OPENINGS[lang][emotion];
  const lensBridge = pick(LENS_BRIDGES[lang][activeLens], 1);
  const guardrailPrefix = pick(GUARDRAIL_INTRO[lang], 2);
  const companionPrefix = pick(SECOND_VERSE_BRIDGE[lang], 3);

  let opening = sanitizeScriptText(pick(openingPool).replace('{addr}', addr), lang);
  let insight = '';
  let companionInsight: string | null = null;
  let guardrail: string | null = null;
  let comparison: AskKrishnaResponse['comparison'] = null;
  let simpleSummary: string | null = null;
  let exampleStory: string | null = null;
  let storyParable: string | null = null;
  let steps: string[] = [];

  if (intent === 'compare' && primary && secondary) {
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
          label: formatVerseBadge(primary.chapter, primary.verse, lang),
          coreTeaching: sanitizeScriptText(primary.meaning, lang),
          practicalFocus: sanitizeScriptText(primary.interpretations[activeLens], lang),
        },
        {
          verseId: secondary.id,
          label: formatVerseBadge(secondary.chapter, secondary.verse, lang),
          coreTeaching: sanitizeScriptText(secondary.meaning, lang),
          practicalFocus: sanitizeScriptText(secondary.interpretations[activeLens], lang),
        },
      ],
      summary: sanitizeScriptText(ch.summary, lang),
    };
    steps = guide.steps.slice(0, 2);
  } else if (intent === 'simplify' && primary) {
    simpleSummary = sanitizeScriptText(guide.simplify, lang);
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, একদম সহজ ভাষায় মূল কথাটি শোনো:`
        : lang === 'hi'
          ? `${addr}, बिल्कुल सरल शब्दों में इसका सार सुनो:`
          : `${addr}, here is the essence in the simplest words:`,
      lang
    );
    insight = sanitizeScriptText(primary.meaning, lang);
    steps = [guide.steps[0]];
  } else if (intent === 'give_story' && primary) {
    opening = sanitizeScriptText(
      lang === 'bn'
        ? `${addr}, এসো একটি ছোট গল্পে এই সত্যটিকে হৃদয়ে ধারণ করি:`
        : lang === 'hi'
          ? `${addr}, आओ एक छोटी कथा के माध्यम से इस सत्य को अनुभव करें:`
          : `${addr}, let this brief parable hold the teaching gently:`,
      lang
    );
    storyParable = sanitizeScriptText(guide.story, lang);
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
    exampleStory = sanitizeScriptText(guide.example, lang);
    insight = sanitizeScriptText(`${lensBridge} ${primary.interpretations[activeLens]}`, lang);
    steps = guide.steps.slice(0, 2);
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
    steps = guide.steps;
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
  } else if (primary) {
    insight = sanitizeScriptText(
      `${primary.context} ${primary.whyThisVerse} ${lensBridge} ${primary.interpretations[activeLens]}`,
      lang
    );
    if (secondary) {
      companionInsight = sanitizeScriptText(`${companionPrefix} ${secondary.meaning}`, lang);
    }
    guardrail = sanitizeScriptText(`${guardrailPrefix}${primary.whatItDoesNotMean}`, lang);
    steps = guide.steps;
  }

  const sankalpaSuggestion =
    primary && steps.length > 0
      ? {
          title: buildSankalpaLabel(steps[0], lang),
          duration: lang === 'bn' ? '৫ মিনিট' : lang === 'hi' ? '5 मिनट' : '5 min',
          sourceVerseId: primary.id,
        }
      : null;

  // Hard citation integrity gate across generated prose
  opening = enforceCitationIntegrity(opening, verifiedSet);
  insight = enforceCitationIntegrity(insight, verifiedSet);
  companionInsight = companionInsight ? enforceCitationIntegrity(companionInsight, verifiedSet) : null;
  guardrail = guardrail ? enforceCitationIntegrity(guardrail, verifiedSet) : null;

  const followUpSuggestions: FollowUpIntent[] =
    intent === 'simplify'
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
    safetyCategory: null,
    injectionBlocked: false,
    outOfScope: false,
    outOfScopeCategory: null,
    lang,
    lens: activeLens,
    addressStyle,
    emotion,
    intent,
    archetype,
    opening,
    insight,
    companionInsight,
    guardrail,
    comparison,
    simpleSummary,
    exampleStory,
    storyParable,
    steps,
    sankalpaSuggestion,
    reflectionQuestions: guide.questions.map((q) => sanitizeScriptText(q, lang)),
    verses,
    relatedVerseIds: relatedIds.filter((id) => isValidCanonicalVerseId(id)),
    followUpSuggestions,
  };
}
