/**
 * GitaClarity AI — 6-Stage Deterministic Devil's Advocate Decision Engine Core.
 * Pure local reasoning anchored in verified standard-700 Bhagavad Gita verses (zero external services).
 *
 * Guarantees:
 *  - Mandatory Safety Shield pre-check before analysis (Tier 1 / 1B halt with zero verses).
 *  - Honest out-of-scope boundary for financial, medical, and legal directives (lowConfidence, zero verses).
 *  - Honest clarification prompt for vague, single-word, or gibberish inputs (zero fake matches).
 *  - Triguna bias diagnosis (Sattva / Rajas / Tamas) + 2–3 sharp Devil's Advocate questions.
 *  - Qualitative trade-off badges only (ZERO arbitrary numeric scores or percentages).
 *  - Strict Shri Krishna-spoken primary verse anchoring obeying verseSuitability.ts & CRISIS_BLOCKED_VERSE_IDS.
 */

import {
  CRISIS_BLOCKED_VERSE_IDS,
  evaluateSafetyShield,
  getTier2SupportBanner,
  type SafetyShieldResult,
} from './safetyShield';
import {
  detectOutOfScope,
  isPromptInjectionAttempt,
  looksLikeKeywordStuffedGibberish,
} from './gitaIntelligence';
import { getVerseSpeaker } from './speakers';
import {
  ARJUNA_DESPAIR_IDS,
  ASURI_NEGATIVE_IDS,
  DEATH_CONTEXT_IDS,
} from './verseSuitability';
import { normalizeBnNukta } from './textNormalize';
import type { OutOfScopeCategory } from './discourseTemplates';
import type {
  DecisionOption,
  Language,
  LocalizedText,
  SafetyResult,
  VerseRecord,
} from '../types/gita';
import { VERIFIED_VERSES, getVerifiedVerseById } from '../data/verses';
import { FEELING_STARTERS } from '../data/starters';

export type GunaId = 'sattva' | 'rajas' | 'tamas';

export type DilemmaDomainId =
  | 'ethics_dharma'
  | 'bias_revenge_anger'
  | 'bias_burnout'
  | 'bias_fomo_urgency'
  | 'bias_ego_pride'
  | 'bias_sunk_cost'
  | 'career_risk'
  | 'relationships_boundaries'
  | 'grief_transition'
  | 'general_dilemma';

export type DecisionAnalysisStatus =
  | 'ok'
  | 'safety_blocked'
  | 'out_of_scope'
  | 'needs_clarification'
  | 'injection_blocked';

export interface DecisionDraftAction {
  title: string;
  duration: string;
  priority: 'high' | 'medium' | 'low';
}

export interface DecisionAnalysisResult {
  status: DecisionAnalysisStatus;
  domain: DilemmaDomainId;
  safetyTriggered: boolean;
  safetyTier: SafetyShieldResult['tier'];
  safetyResult: SafetyResult;
  tier2Banner: string | null;
  outOfScope: boolean;
  outOfScopeCategory: OutOfScopeCategory;
  lowConfidence: boolean;
  nonAdvisoryNotice: string | null;
  clarifyPrompt: string | null;
  clarifySuggestions: string[];
  // Stage 1: Root Dilemma & Triguna Bias Check
  rootDilemma: {
    guna: GunaId;
    gunaLabel: string;
    gunaVerseId: string;
    gunaSummary: string;
    biasLabel: string;
    hiddenFear: string;
  } | null;
  // Stage 2: Devil's Advocate Challenge (2-3 sharp questions)
  devilsAdvocateQuestions: string[];
  // Stage 3: Qualitative Option A vs B (vs C middle path) trade-offs (no numeric scores or %)
  options: DecisionOption[];
  // Stage 4: Strict Speaker-Verified Scriptural Anchor + Guard
  verseIds: string[];
  verses: VerseRecord[];
  noMatch: boolean;
  whatItDoesNotMeanGuard: string;
  // Stage 5: 24-Hour Small Reversible Experiment
  actions: DecisionDraftAction[];
  // Stage 6: BG-18.63 Autonomy Footer
  autonomyFooter: {
    sanskrit: string;
    refLabel: string;
    reminder: string;
  };
}

const GUNA_META: Record<GunaId, { label: LocalizedText; verseId: string; desc: LocalizedText }> = {
  sattva: {
    label: {
      bn: 'সত্ত্ব-প্রধান (স্থির ও স্বচ্ছ বিচার)',
      en: 'Sattva-leaning (Calm Clarity)',
      hi: 'सत्त्व-प्रधान (शांत व स्पष्ट विवेक)',
    },
    verseId: 'BG-14.6',
    desc: {
      bn: 'আপনার ভাবনায় তথ্য, দায়িত্ব ও দীর্ঘমেয়াদি প্রভাব বিচার করার চেষ্টা আছে—তবু নিশ্চিত থাকুন যে ‘শান্ত থাকা’ যেন সিদ্ধান্ত এড়ানোর অজুহাত না হয়।',
      en: 'Your framing shows willingness to weigh facts and fairness—just verify that calm caution is not disguising hesitation.',
      hi: 'आपके चिंतन में तथ्य और दायित्व तौलने की प्रवृत्ति है—बस देखें कि शांति के नाम पर निर्णय टल तो नहीं रहा।',
    },
  },
  rajas: {
    label: {
      bn: 'রজঃ-প্রধান (তাড়াহুড়ো / অহংকার / লোভ)',
      en: 'Rajas-leaning (Urgency / Ego / Impulse)',
      hi: 'रजोगुण-प्रधान (जल्दबाजी / अहंकार / आवेग)',
    },
    verseId: 'BG-14.7',
    desc: {
      bn: 'তাৎক্ষণিক ফল, প্রতিযোগিতা, রাগ বা অন্যের চোখে প্রমাণ করার চাপ এখন বিচারকে তাড়িয়ে নিচ্ছে। বড় কোনো স্থায়ী সিদ্ধান্তের আগে গতি কমানো জরুরি।',
      en: 'Urgency, craving, anger, or proving a point is pushing this choice. Slow down before locking in anything hard to undo.',
      hi: 'तात्कालिक लाभ, क्रोध, जल्दबाजी या स्वयं को सिद्ध करने का दबाव निर्णय चला रहा है। स्थायी कदम से पहले गति धीमी करें।',
    },
  },
  tamas: {
    label: {
      bn: 'তমঃ-প্রধান (ভয় / অবসাদ / এড়িয়ে চলা)',
      en: 'Tamas-leaning (Fear / Inertia / Avoidance)',
      hi: 'तमोगुण-प्रधान (भय / थकान / टालना)',
    },
    verseId: 'BG-14.8',
    desc: {
      bn: 'ক্লান্তি, অপরাধবোধ বা ক্ষতির ভয়ে সিদ্ধান্ত ঝুলে থাকতে পারে কিংবা অন্ধভাবে পুরনো পথেই আটকে থাকার টান তৈরি হচ্ছে।',
      en: 'Exhaustion, guilt, or fear of discomfort may be clouding vision—pulling you either toward avoidance or staying stuck in a draining pattern.',
      hi: 'थकान, अपराधबोध या नुकसान का भय स्पष्ट दृष्टि को धुंधला कर सकता है—जिससे टालने या पुराने ढाँचे में अटके रहने का खिंचाव होता है।',
    },
  },
};

const RISK_BADGE: Record<'low' | 'medium' | 'high', LocalizedText> = {
  low: { bn: 'কম ঝুঁকি', en: 'Low risk', hi: 'कम जोखिम' },
  medium: { bn: 'মাঝারি ঝুঁকি', en: 'Moderate risk', hi: 'मध्यम जोखिम' },
  high: { bn: 'উচ্চ ঝুঁকি', en: 'High risk', hi: 'उच्च जोखिम' },
};

const REV_BADGE: Record<'easy' | 'moderate' | 'hard', LocalizedText> = {
  easy: { bn: 'ফিরে আসা সহজ', en: 'Easy to reverse', hi: 'आसानी से पलट सकते हैं' },
  moderate: { bn: 'আংশিক পরিবর্তনযোগ্য', en: 'Partially reversible', hi: 'आंशिक रूप से बदलने योग्य' },
  hard: { bn: 'ফিরে আসা কঠিন', en: 'Hard to reverse', hi: 'वापसी कठिन' },
};

const HORIZON_BADGE: Record<'short' | 'long', LocalizedText> = {
  short: { bn: 'স্বল্পমেয়াদি লাভ', en: 'Short-term gain', hi: 'अल्पकालिक लाभ' },
  long: { bn: 'দীর্ঘমেয়াদি প্রভাব', en: 'Long-term impact', hi: 'दीर्घकालिक प्रभाव' },
};

interface DomainTemplate {
  defaultGuna: GunaId;
  biasLabel: LocalizedText;
  hiddenFear: LocalizedText;
  verseIds: string[];
  questions: Record<Language, [string, string, string]>;
  options: Array<{
    id: 'A' | 'B' | 'C';
    title: LocalizedText;
    benefit: LocalizedText;
    longTermCost: LocalizedText;
    worstCaseRisk: LocalizedText;
    risk: LocalizedText;
    riskLevel: 'low' | 'medium' | 'high';
    reversibility: 'easy' | 'moderate' | 'hard';
    horizon: 'short' | 'long';
    impactedValues: LocalizedText;
  }>;
  whatItDoesNotMean: LocalizedText;
  actions: Array<{ title: LocalizedText; duration: LocalizedText; priority: 'high' | 'medium' | 'low' }>;
}

const DOMAIN_TEMPLATES: Record<DilemmaDomainId, DomainTemplate> = {
  ethics_dharma: {
    defaultGuna: 'rajas',
    biasLabel: {
      bn: 'স্বল্পমেয়াদি লাভের যুক্তি তৈরি (Rationalization)',
      en: 'Short-term rationalization bias',
      hi: 'अल्पकालिक लाभ का औचित्य (Rationalization)',
    },
    hiddenFear: {
      bn: 'সৎ পথে থাকলে পিছিয়ে পড়া, আর্থিক ক্ষতি বা প্রিয়জনের অসন্তুষ্টির ভয়।',
      en: 'Fear of falling behind, losing money, or displeasing someone loyal to you by telling the truth.',
      hi: 'ईमानदारी से चलने पर पीछे रह जाने, नुकसान या किसी करीबी की नाराज़गी का भय।',
    },
    verseIds: ['BG-3.35', 'BG-18.26', 'BG-18.30', 'BG-2.48'],
    questions: {
      bn: [
        'এই শর্টকাট বা নীরবতার ঘটনাটি কাল যদি আপনার পরিবার বা সম্মানিত কারও সামনে প্রকাশ পায়, তখনও কি এটিকে ‘যুক্তিসঙ্গত’ বলবেন?',
        'আপনি কি সত্যিই ‘বাধ্য’, নাকি সৎ ও কঠিন বিকল্পটি বেছে নেওয়ার অস্বস্তি এড়াতে নিজেকে অজুহাত দিচ্ছেন?',
        'আপনার এই সিদ্ধান্তের গোপন মূল্যটা আসলে কাকে দিতে হবে—আপনাকে, নাকি নির্দোষ অন্য কাউকে?',
      ],
      en: [
        'If this shortcut or silence became completely public tomorrow before people you respect, would you still call it reasonable?',
        'Are you truly forced into this, or rationalizing a shortcut to avoid the harder honest option?',
        'Who quietly pays the cost if this dishonesty succeeds—or blows up later?',
      ],
      hi: [
        'यदि यह शॉर्टकट या चुप्पी कल सबके सामने आ जाए, तो क्या आप तब भी इसे सही कह पाएँगे?',
        'क्या सचमुच कोई रास्ता नहीं है, या कठिन ईमानदार कदम की असहजता से बचने के लिए तर्क गढ़ा जा रहा है?',
        'इस गलत समझौते की छिपी कीमत वास्तव में किसे चुकानी पड़ेगी?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'অসৎ শর্টকাট বা নীরব সম্মতি নেওয়া', en: 'Take the shortcut or stay silent', hi: 'शॉर्टकट लेना या चुप रहना' },
        benefit: { bn: 'তাৎক্ষণিক চাপ কমে বা দ্রুত লাভ মেলে', en: 'Fast relief, avoiding awkward conflict or instant gain', hi: 'तत्काल राहत या तेज लाभ' },
        longTermCost: { bn: 'আত্মসম্মান, বিশ্বাসযোগ্যতা ও মানসিক শান্তির ক্ষয়', en: 'Erodes self-respect, reputation, and forces future cover-ups', hi: 'आत्मसम्मान, विश्वसनीयता और शांति की हानि' },
        worstCaseRisk: { bn: 'প্রকাশ পেলে পেশাগত ও ব্যক্তিগত আস্থার স্থায়ী ক্ষতি', en: 'Discovery damages career, trust, or legal standing', hi: 'खुलासा होने पर विश्वास व भविष्य को गंभीर क्षति' },
        risk: { bn: 'প্রকাশ পেলে আস্থা ও মর্যাদার দীর্ঘমেয়াদি ক্ষতি', en: 'Long-term collapse of credibility and peace of mind', hi: 'प्रतिष्ठा और मानसिक शांति की स्थायी हानि' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'সততা, বিবেক ও দীর্ঘমেয়াদি বিশ্বাস', en: 'Integrity, conscience & lasting trust', hi: 'ईमानदारी, विवेक और विश्वास' },
      },
      {
        id: 'B',
        title: { bn: 'সরাসরি সীমা টেনে সৎ পথ বেছে নেওয়া', en: 'Hold the line and take the honest path', hi: 'स्पष्ट सीमा रखकर ईमानदार राह चुनना' },
        benefit: { bn: 'বিবেক নির্মল থাকে ও ভবিষ্যৎ ঝুঁকি কাটে', en: 'Clean conscience and protection from ongoing compromise', hi: 'स्वच्छ विवेक और भविष्य की सुरक्षा' },
        longTermCost: { bn: 'স্বল্পমেয়াদে আয়, সম্পর্ক বা অবস্থানে ধাক্কা লাগতে পারে', en: 'Short-term friction, possible financial or social pushback', hi: 'तत्काल टकराव या आर्थिक दबाव संभव' },
        worstCaseRisk: { bn: 'সম্পর্ক ভাঙন বা কাজের সুযোগ হাতছাড়া হওয়া', en: 'Strained relationship or losing a short-term opportunity', hi: 'संबंध में खटास या तात्कालिक अवसर छूटना' },
        risk: { bn: 'স্বল্পমেয়াদে কঠিন চাপ ও বিচ্ছিন্নতার আশঙ্কা', en: 'Immediate discomfort or tension with loyal allies', hi: 'अल्पकालिक तनाव और विरोध' },
        riskLevel: 'medium',
        reversibility: 'moderate',
        horizon: 'long',
        impactedValues: { bn: 'স্বধর্ম, নৈতিক দৃঢ়তা ও আত্মমর্যাদা', en: 'Dharma, moral steadiness & self-respect', hi: 'स्वधर्म, नैतिक दृढ़ता और स्वाभिमान' },
      },
      {
        id: 'C',
        title: { bn: 'তথ্য নথিবদ্ধ করে নিরপেক্ষ পরামর্শ নিয়ে পদক্ষেপ', en: 'Document facts & consult a trusted neutral voice', hi: 'तथ्य लिखकर किसी निष्पक्ष व्यक्ति से सलाह लेना' },
        benefit: { bn: 'আবেগ ছাড়া স্পষ্ট প্রমাণ ও বিকল্প বের হয়', en: 'Replaces panic with verified facts and safer execution', hi: 'आवेग से हटकर स्पष्ट तथ्यों पर निर्णय' },
        longTermCost: { bn: 'অন্যায়ের সময় বাড়ালে তা নীরব সমর্থন হতে পারে', en: 'Delaying too long risks becoming passive complicity', hi: 'अधिक देर करना मूक सहमति बन सकता है' },
        worstCaseRisk: { bn: 'তথ্য ফাঁস হলে অপ্রস্তুত অবস্থায় সংঘাত', en: 'Premature exposure before you have a safe plan', hi: 'बिना तैयारी के विवाद बढ़ना' },
        risk: { bn: 'অনির্দিষ্টকাল দেরি করলে গড়িমসি বাড়বে', en: 'Procrastination turning into silent approval', hi: 'अधिक टालना अन्याय का साथ देना हो सकता है' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'বিচক্ষণতা, ন্যায় ও দায়িত্ববোধ', en: 'Discernment, fairness & accountability', hi: 'विवेक, न्याय और उत्तरदायित्व' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'গীতার অনাসক্তি বা সহমর্মিতা মানে অন্যায়, চুরি বা মিথ্যাকে ‘মানিয়ে নিয়ে’ নীরব সমর্থন দেওয়া নয়। আবার সততা মানে প্রস্তুতি ছাড়া আবেগপ্রবণ হয়ে নিজেকে বিপদে ফেলাও নয়।',
      en: 'Gita wisdom never justifies dishonesty, theft, or silent complicity out of misplaced loyalty—nor does integrity require reckless, unprepared confrontation.',
      hi: 'गीता की अनासक्ति या मित्रता का अर्थ बेईमानी, चोरी या झूठ का मूक समर्थन करना नहीं है—न ही बिना तैयारी के जोखिम उठाना है।',
    },
    actions: [
      { title: { bn: 'অসৎ শর্টকাটের ফলে সম্ভাব্য ক্ষতির ৩টি বাস্তব ঘটনা কাগজে লিখুন', en: 'Write down 3 concrete people or trusts harmed if you compromise', hi: 'समझौता करने से होने वाले 3 ठोस नुकसान लिखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'high' },
      { title: { bn: 'নিরপেক্ষ ও নৈতিকভাবে বিশ্বস্ত একজন মানুষের সাথে সংক্ষেপে আলোচনা করুন', en: 'Sanity-check the dilemma with one principled, neutral mentor', hi: 'किसी निष्पक्ष व ईमानदार मार्गदर्शक से चर्चा करें' }, duration: { bn: '২০ মি.', en: '20 min', hi: '20 मि.' }, priority: 'medium' },
      { title: { bn: 'আগামীকালের জন্য একটি স্পষ্ট, শান্ত ও তথ্যভিত্তিক সীমারেখা খসড়া করুন', en: 'Draft one calm, fact-based sentence stating where you draw the line', hi: 'अपनी सीमा बताने वाला एक शांत व स्पष्ट वाक्य लिखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'low' },
    ],
  },
  career_risk: {
    defaultGuna: 'rajas',
    biasLabel: {
      bn: 'স্বল্পমেয়াদি উত্তেজনা বনাম নিরাপত্তার দ্বন্দ্ব (Survivorship / Escape Trap)',
      en: 'Escape impulse or survivorship bias',
      hi: 'पलायन आवेग या केवल सफल उदाहरण देखने का झुकाव',
    },
    hiddenFear: {
      bn: 'একদিকে স্থবিরতা ও আজীবন আক্ষেপের ভয়, অন্যদিকে আয় হারানো ও পরিবারকে ঝুঁকিতে ফেলার ভয়।',
      en: 'Fear of wasting years in regret vs fear of running out of money and letting dependents down.',
      hi: 'एक ओर जीवनभर पछतावे का भय, दूसरी ओर आर्थिक संकट और परिवार को असुरक्षित करने का डर।',
    },
    verseIds: ['BG-2.47', 'BG-3.35', 'BG-18.14', 'BG-18.47'],
    questions: {
      bn: [
        'আপনি কি সত্যিই নতুন পথটির বাস্তব চ্যালেঞ্জের জন্য প্রস্তুত, নাকি বর্তমান কাজের বিরক্তি থেকে তাড়াহুড়ো করে পালাতে চাইছেন?',
        'আগামী ৬ মাস কোনো আয় না এলে নিজের ও পরিবারের ন্যূনতম খরচ চলবে কি—নাকি আশাবাদের ওপর ভর করে ঝুঁকি নিচ্ছেন?',
        'আপনি কি কেবল সফল কয়েকটি গল্প দেখে সিদ্ধান্ত নিচ্ছেন, নাকি যারা এই পথে ব্যর্থ হয়েছেন তাঁদের কারণগুলোও যাচাই করেছেন?',
      ],
      en: [
        'Are you genuinely drawn to build this new path, or simply fleeing frustration with your current role?',
        'If zero income arrives for 6 months, do your actual savings cover dependents—or are you betting on hope?',
        'Have you studied why people fail on this path, not just the handful of visible success stories?',
      ],
      hi: [
        'क्या आप सचमुच नए मार्ग की चुनौतियों के लिए तैयार हैं, या वर्तमान काम की थकान से भागना चाहते हैं?',
        'यदि 6 महीने कोई आय न हो, तो क्या वास्तविक बचत परिवार का खर्च संभाल पाएगी?',
        'क्या आपने केवल सफल कहानियाँ देखी हैं, या इस रास्ते की विफलताओं के कारण भी परखे हैं?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'সঞ্চয় বা পরীক্ষা ছাড়াই পুরোপুরি ঝাঁপ দেওয়া', en: 'Jump all-in immediately without a cushion', hi: 'बिना बचत या परीक्षण के तुरंत छलांग लगाना' },
        benefit: { bn: 'দ্রুত মুক্তি ও সম্পূর্ণ সময় দেওয়ার সুযোগ', en: 'Instant freedom from the current role and full focus', hi: 'तत्काल मुक्ति और पूरा समय मिलने का भाव' },
        longTermCost: { bn: 'আর্থিক চাপে বিচারবুদ্ধি ভেঙে পড়া ও পারিবারিক টানাপোড়েন', en: 'Cash anxiety erodes clear judgment and strains family trust', hi: 'आर्थिक दबाव से विवेक और पारिवारिक शांति प्रभावित' },
        worstCaseRisk: { bn: 'ঋণে জড়িয়ে পড়া বা খারাপ শর্তে ফেরত আসতে বাধ্য হওয়া', en: 'Debt spiral or forced return on weaker terms', hi: 'कर्ज़ या मज़बूरी में कमजोर वापसी' },
        risk: { bn: 'সঞ্চয় শেষ হলে পারিবারিক ও মানসিক সংকট', en: 'Severe financial runway squeeze on you and dependents', hi: 'बचत खत्म होने पर गंभीर आर्थिक संकट' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'আর্থিক নিরাপত্তা ও পারিবারিক দায়িত্ব', en: 'Financial stability & family security', hi: 'आर्थिक सुरक्षा और पारिवारिक दायित्व' },
      },
      {
        id: 'B',
        title: { bn: 'অবস্থায় আটকে থেকে শুধু বিরক্তি জমিয়ে রাখা', en: 'Stay completely passive out of fear', hi: 'डर से निष्क्रिय होकर अटके रहना' },
        benefit: { bn: 'মাসিক আয়ের নিরাপত্তা অটুট থাকে', en: 'Predictable monthly paycheck and familiar routine', hi: 'नियमित आय और सुरक्षित दिनचर्या' },
        longTermCost: { bn: 'দক্ষতার ক্ষয়, ক্ষোভ ও দীর্ঘমেয়াদি আক্ষেপ', en: 'Growing resentment, stalled skill growth, and silent regret', hi: 'कौशल की रुकावट और बढ़ता असंतोष' },
        worstCaseRisk: { bn: 'ক্লান্তি বেড়ে গিয়ে কর্মক্ষমতা ও আত্মবিশ্বাস কমে যাওয়া', en: 'Chronic burnout reducing your future options anyway', hi: 'थकान से आत्मविश्वास और अवसर घट जाना' },
        risk: { bn: 'পরিকল্পনা ছাড়া স্থবির থাকলে পরে পরিবর্তন আরও কঠিন হবে', en: 'Stagnation making an eventual move harder', hi: 'बिना योजना रुके रहने से आगे बढ़ना कठिन होगा' },
        riskLevel: 'medium',
        reversibility: 'easy',
        horizon: 'short',
        impactedValues: { bn: 'প্রবৃদ্ধি, অর্থবহতা ও মানসিক উদ্যম', en: 'Growth, vitality & sense of purpose', hi: 'विकास, उत्साह और उद्देश्य' },
      },
      {
        id: 'C',
        title: { bn: 'আয়ের নিরাপত্তা রেখে ধাপে-ধাপে ছোট পরীক্ষা', en: 'Keep runway & run a staged low-risk test', hi: 'आय सुरक्षित रखकर चरणबद्ध छोटा परीक्षण' },
        benefit: { bn: 'আর্থিক ঝুঁকি ছাড়াই বাস্তব তথ্য ও দক্ষতা যাচাই হয়', en: 'Real market or role proof without endangering dependents', hi: 'परिवार को जोखिम में डाले बिना वास्तविक प्रमाण' },
        longTermCost: { bn: 'কিছুটা ধৈর্য, বাড়তি শ্রম ও সময় ব্যবস্থাপনা লাগে', en: 'Requires disciplined evenings/weekends and patience', hi: 'अतिरिक्त मेहनत और धैर्य की आवश्यकता' },
        worstCaseRisk: { bn: 'ক্লান্তি বাড়তে পারে যদি সময়সীমা ঠিক না থাকে', en: 'Fatigue if you do not cap weekly test hours', hi: 'समय सीमा न हो तो थकान बढ़ सकती है' },
        risk: { bn: 'স্পষ্ট সময়সীমা না দিলে সিদ্ধান্ত ঝুলে যেতে পারে', en: 'Can stall unless you set a firm review date', hi: 'स्पष्ट समय-सीमा न हो तो निर्णय टलता रहेगा' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'সততা, পারিবারিক সুরক্ষা ও বাস্তব প্রবৃদ্ধি', en: 'Prudence, family care & sustainable growth', hi: 'विवेक, पारिवारিক सुरक्षा और टिकाऊ प्रगति' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'গীতার কর্মফল-নিরপেক্ষতা (‘ফলের আশা না করা’) মানে হিসাব ছাড়া, সঞ্চয় ছাড়া বা পরিবারের দায়িত্ব ভুলে অন্ধ ঝুঁকি নেওয়া নয়। এটি স্থির প্রস্তুতি ও সচেতন কর্মের শিক্ষা দেয়।',
      en: 'Acting without clinging to outcomes (BG 2.47) never justifies reckless gambling without savings or ignoring family obligations—it calls for disciplined preparation over panic.',
      hi: 'निष्काम कर्म का अर्थ बिना बचत, बिना योजना या पारिवारिक दायित्व भुलाकर अंधा जोखिम लेना नहीं है; यह स्थिर तैयारी और विवेकपूर्ण प्रयास सिखाता है।',
    },
    actions: [
      { title: { bn: 'ন্যূনতম ৬ মাসের পারিবারিক খরচ ও বর্তমান সঞ্চয় এক পাতায় হিসাব করুন', en: 'Calculate exact monthly survival expenses and real cash runway', hi: 'न्यूनतम 6 माह के खर्च और वास्तविक बचत का हिसाब लिखें' }, duration: { bn: '২০ মি.', en: '20 min', hi: '20 मि.' }, priority: 'high' },
      { title: { bn: 'নতুন পথটির একজন বাস্তব অভিজ্ঞ ব্যক্তির কাছে এর সবচেয়ে কঠিন দিকগুলো জানতে চান', en: 'Ask 1 person on the target path about its harshest downsides', hi: 'उस रास्ते के किसी अनुभवी व्यक्ति से सबसे कठिन पक्ष पूछें' }, duration: { bn: '২০ মি.', en: '20 min', hi: '20 मि.' }, priority: 'medium' },
      { title: { bn: 'চাকরি ছাড়ার আগে ৭ দিনের একটি ছোট ও নিরাপদ পাইলট পরীক্ষা ঠিক করুন', en: 'Design one small, reversible 7-day pilot test before resigning', hi: 'बड़े निर्णय से पहले 7 दिन का सुरक्षित छोटा परीक्षण तय करें' }, duration: { bn: '১৫ মি.', en: '15 min', hi: '15 मि.' }, priority: 'low' },
    ],
  },
  relationships_boundaries: {
    defaultGuna: 'tamas',
    biasLabel: {
      bn: 'অপরাধবোধ ও পরিবর্তনের আশায় আটকে থাকা (Guilt / Hope Trap)',
      en: 'Guilt-driven obligation or sunk-hope bias',
      hi: 'अपराधबोध और बिना प्रमाण सुधार की अपेक्षा',
    },
    hiddenFear: {
      bn: 'সীমা টানলে অন্যজন কষ্ট পাবে, আমাকে ‘স্বার্থপর’ বলবে বা আমি একা হয়ে যাব—এই ভয়।',
      en: 'Fear of being labeled selfish, hurting someone, or facing temporary loneliness after setting boundaries.',
      hi: 'सीमा तय करने पर स्वार्थी कहलाने, किसी के दुखने या अकेले रह जाने का भय।',
    },
    verseIds: ['BG-12.15', 'BG-6.5', 'BG-18.26', 'BG-18.63'],
    questions: {
      bn: [
        'আপনি কি বর্তমানের বাস্তব আচরণ দেখে সিদ্ধান্ত নিচ্ছেন, নাকি মানুষটি ‘একদিন বদলাবে’—সেই পুরনো আশায় আটকে আছেন?',
        'আপনার প্রিয় কোনো বন্ধু বা ছোট ভাই-বোন ঠিক এই পরিস্থিতিতে থাকলে, আপনি কি তাকেও একইভাবে মানিয়ে নিতে বলতেন?',
        'এই ক্ষমা বা আপস কি সত্যিই আপনার শান্তি বাড়াচ্ছে, নাকি ক্ষোভ ও আত্মক্ষয় আরও গভীর করছে?',
      ],
      en: [
        'Are you deciding based on their repeated actions over time, or clinging to promises of who they might become?',
        'If someone you deeply loved were treated this exact way, would you advise them to keep tolerating it?',
        'Is this compassion creating genuine peace—or quietly turning into resentment and self-erasure?',
      ],
      hi: [
        'क्या आप उनके लगातार दिख रहे व्यवहार पर निर्णय ले रहे हैं, या उनके बदलने की पुरानी उम्मीद में अटके हैं?',
        'यदि आपका कोई प्रियजन इसी स्थिति में होता, तो क्या आप उसे यही सहने की सलाह देते?',
        'क्या यह समझौता सचमुच शांति ला रहा है, या भीतर कटुता और आत्मक्षय बढ़ा रहा है?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'অপরাধবোধে সীমা ছাড়াই সব মেনে নিয়ে থাকা', en: 'Stay quiet and keep absorbing harm out of guilt', hi: 'अपराधबोध में सीमा बिना सब सहते रहना' },
        benefit: { bn: 'তাৎক্ষণিক ঝগড়া বা একাকীত্ব এড়ানো যায়', en: 'Avoids immediate conflict or fear of abandonment', hi: 'तत्काल टकराव या अकेलेपन से बचाव' },
        longTermCost: { bn: 'আত্মসম্মান ক্ষয়, চাপা ক্ষোভ ও একই আচরণের পুনরাবৃত্তি', en: 'Deepening resentment, eroded self-worth, and repeat boundary breaches', hi: 'आत्मसम्मान का क्षरण और वही व्यवहार दोहराया जाना' },
        worstCaseRisk: { bn: 'মানসিক ক্লান্তি ও দীর্ঘমেয়াদি সম্পর্কে বিষক্রিয়া', en: 'Chronic emotional exhaustion and loss of self-trust', hi: 'मानसिक थकान और संबंध में स्थायी कड़वाहट' },
        risk: { bn: 'নিজের মর্যাদা ক্ষুণ্ণ হলে ক্ষমাও স্থায়ী হয় না', en: 'Silent resentment eventually breaks the bond anyway', hi: 'दबा हुआ क्रोध अंततः रिश्ते को ही तोड़ता है' },
        riskLevel: 'high',
        reversibility: 'moderate',
        horizon: 'short',
        impactedValues: { bn: 'আত্মমর্যাদা, সত্যিকারের করুণা ও মানসিক শান্তি', en: 'Self-respect, honest care & emotional health', hi: 'आत्मसम्मान, सच्ची करुणा और मानसिक शांति' },
      },
      {
        id: 'B',
        title: { bn: 'হঠাৎ তীব্র ক্ষোভে সব সম্পর্ক সম্পূর্ণ ছিন্ন করা', en: 'Cut all ties suddenly in the heat of emotion', hi: 'तीखे क्रोध में तुरंत सभी संबंध तोड़ देना' },
        benefit: { bn: 'তাৎক্ষণিক মুক্তি ও নিয়ন্ত্রণের অনুভূতি', en: 'Immediate sense of relief and distance', hi: 'तत्काल दूरी और राहत का अनुभव' },
        longTermCost: { bn: 'কথা না বলে ভাঙলে পারিবারিক বা মানসিক অমীমাংসিত ক্ষত থাকতে পারে', en: 'Unspoken finality can leave lingering regret if a calm talk was safe', hi: 'शांत संवाद बिना टूटने पर अधूरापन रह सकता है' },
        worstCaseRisk: { bn: 'পারিবারিক জটিলতা বা তাড়াহুড়োর অনুশোচনা', en: 'Escalated fallout or regretting an impulsive cutoff', hi: 'परिवार में तीखा विवाद या जल्दबाजी का पछतावा' },
        risk: { bn: 'নিরাপদ হলে স্পষ্ট সীমা জানিয়ে নেওয়া ভালো', en: 'May burn bridges before testing a clear, calm boundary', hi: 'सुरक्षित होने पर पहले स्पष्ट सीमा बताना बेहतर है' },
        riskLevel: 'medium',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'সংযম, স্পষ্টতা ও পারস্পরিক সম্মান', en: 'Restraint, clarity & dignity', hi: 'संयम, स्पष्टता और गरिमा' },
      },
      {
        id: 'C',
        title: { bn: 'শান্তভাবে স্পষ্ট সীমা ও দূরত্বের শর্ত নির্ধারণ', en: 'Set one clear, calm boundary with real consequences', hi: 'शांत भाव से स्पष्ट सीमा और व्यवहार की शर्त तय करना' },
        benefit: { bn: 'প্রতিশোধ ছাড়াই নিজেকে সুরক্ষিত ও সম্মানিত রাখা যায়', en: 'Protects dignity while letting their actions show truth', hi: 'बिना कड़वाहट आत्मरक्षा और स्पष्टता मिलती है' },
        longTermCost: { bn: 'অপর পক্ষ রেগে যেতে পারে বা সীমা পরীক্ষা করবে', en: 'Discomfort when the other person resists or tests the line', hi: 'दूसरा पक्ष नाराज़ हो सकता है या सीमा की परीक्षा लेगा' },
        worstCaseRisk: { bn: 'সীমা না মানলে তবুও দূরত্ব বাড়াতে হবে', en: 'If breached again, you must follow through with distance', hi: 'सीमा टूटने पर दूरी बढ़ाने का साहस चाहिए' },
        risk: { bn: 'কথার পর কার্যকর পদক্ষেপ না নিলে সীমা ভেঙে যাবে', en: 'Empty boundaries lose meaning without follow-through', hi: 'पालन न हो तो सीमा अर्थहीन हो जाएगी' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'আত্মসম্মান, মৈত্রী ও বাস্তব সীমারেখা', en: 'Dignity, healthy kindness & clear boundaries', hi: 'आत्मसम्मान, संतुलित दया और स्वस्थ सीमा' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'ক্ষমা বা সমত্ব মানে বারবার আঘাত, মিথ্যা বা নিয়ন্ত্রণ সহ্য করা নয়। ক্ষমা অন্তরের বিষ কমায়; কিন্তু বিশ্বাস ও ঘনিষ্ঠতা কেবল প্রমাণিত পরিবর্তনের মাধ্যমেই অর্জিত হয়।',
      en: 'Forgiveness and steadiness (BG 12.15) do NOT mean tolerating manipulation, disrespect, or repeated harm. You can release bitterness while still enforcing firm distance.',
      hi: 'क्षमा और समत्व का अर्थ बार-बार झूठ, अपमान या नियंत्रण सहना नहीं है। मन की कड़वाहट छोड़ना और सुरक्षित दूरी रखना दोनों एक साथ संभव हैं।',
    },
    actions: [
      { title: { bn: 'আশা নয়—গত ৩ মাসের বাস্তব আচরণের ৩টি নির্দিষ্ট ঘটনা লিখুন', en: 'List 3 actual behaviors observed recently (facts, not promises)', hi: 'वादे नहीं—पिछले 3 माह के 3 वास्तविक व्यवहार लिखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'high' },
      { title: { bn: 'একটি অ-আক্রমণাত্মক সীমা-বাক্য লিখুন (“আমি সম্মানজনক কথা হলে শুনব, নইলে বিরতি নেব”)', en: 'Write one calm, enforceable boundary statement without guilt', hi: 'बिना अपराधबोध के एक शांत व स्पष्ट सीमा-वाक्य लिखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'medium' },
      { title: { bn: 'একজন বিশ্বস্ত বন্ধু বা পরিবারের নিরপেক্ষ সদস্যের সাথে বাস্তবতা মিলিয়ে নিন', en: 'Check your perspective with one trusted person outside the dynamic', hi: 'किसी विश्वस्त तटस्थ व्यक्ति से अपना पक्ष साझा करें' }, duration: { bn: '১৫ মি.', en: '15 min', hi: '15 मि.' }, priority: 'low' },
    ],
  },
  bias_revenge_anger: {
    defaultGuna: 'rajas',
    biasLabel: { bn: 'ক্রোধতাড়িত প্রতিক্রিয়া (Anger / Payback Bias)', en: 'Anger & revenge bias', hi: 'क्रोध व प्रतिशोध प्रेरित तर्क' },
    hiddenFear: { bn: 'প্রতিক্রিয়া না দিলে দুর্বল মনে হবে বা অন্যায় বিনা জবাবে পার পেয়ে যাবে—এই ক্ষোভ।', en: 'Fear of looking weak or letting unfairness go unanswered unless you strike back.', hi: 'जवाब न देने पर कमजोर दिखने या अपमान अनदेखा रह जाने की पीड़ा।' },
    verseIds: ['BG-2.62', 'BG-2.63', 'BG-12.15', 'BG-6.5'],
    questions: {
      bn: [
        'এই কড়া বার্তা বা পদক্ষেপে সমস্যার আসল সমাধান হবে, নাকি আপনি কেবল নিজের মুহূর্তের রাগ প্রশমিত করতে চাইছেন?',
        '৭ দিন পর শান্ত মাথায় নিজের পাঠানো এই বার্তা বা সিদ্ধান্তটি পড়লে কি গর্ব বোধ করবেন, নাকি লজ্জা?',
        'রাগকে না থামিয়ে আজকের সিদ্ধান্ত নিলে সবচেয়ে বেশি ক্ষতি আসলে কার হবে—ওর, নাকি আপনার নিজের শান্তি ও ভবিষ্যতের?',
      ],
      en: [
        'Will striking back actually fix the problem—or only feed a temporary burst of anger?',
        'If you read that message or decision 7 days from now with a cool head, would you stand behind it?',
        'Who pays the steeper price if anger steers today—them, or your own dignity and peace?',
      ],
      hi: [
        'क्या यह कठोर प्रतिक्रिया सचमुच समस्या सुलझाएगी, या केवल क्षणिक क्रोध शांत करेगी?',
        '7 दिन बाद शांत मन से यही संदेश पढ़ने पर आपको गर्व होगा या पछतावा?',
        'क्रोध में निर्णय लेने की असली कीमत किसे चुकानी होगी—उन्हें या आपकी शांति और भविष्य को?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'এখনই রাগের মাথায় কড়া জবাব বা প্রতিশোধ নেওয়া', en: 'Strike back or resign right now while angry', hi: 'क्रोध में अभी कठोर जवाब या बदला लेना' },
        benefit: { bn: 'কয়েক মিনিটের মানসিক ঝাঁঝ কমে', en: 'Brief emotional rush of feeling “even”', hi: 'कुछ क्षण के लिए आवेग निकलने का भाव' },
        longTermCost: { bn: 'নিজের মর্যাদা হারানো, পাল্টা আঘাত ও দীর্ঘ অনুশোচনা', en: 'Damages your credibility, escalates harm, and creates regret', hi: 'अपनी गरिमा खोना, विवाद बढ़ना और पछतावा' },
        worstCaseRisk: { bn: 'আইনি, পেশাগত বা পারিবারিক স্থায়ী ক্ষতি', en: 'Permanent reputational, job, or relationship fallout', hi: 'पेशेवर या व्यक्तिगत संबंधों को स्थायी नुकसान' },
        risk: { bn: 'ক্রোধে বিচারবুদ্ধি ঝাপসা হয়ে যায় (BG 2.63)', en: 'Anger clouds judgment and hands power to the other person', hi: 'क्रोध से विवेक नष्ट हो जाता है (BG 2.63)' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'মর্যাদা, নিয়ন্ত্রণ ও ভবিষ্যৎ সুনাম', en: 'Dignity, self-command & reputation', hi: 'गरिमा, आत्मनियंत्रण और छवि' },
      },
      {
        id: 'B',
        title: { bn: 'রাগ চেপে রেখে কিছু না বলা', en: 'Suppress anger completely and say nothing', hi: 'क्रोध दबाकर कुछ न कहना' },
        benefit: { bn: 'তাৎক্ষণিক বিস্ফোরণ থামে', en: 'Prevents an explosive message tonight', hi: 'तत्काल विस्फोट टलता है' },
        longTermCost: { bn: 'সমস্যা অমীমাংসিত থাকলে ভেতরে তিক্ততা জমবে', en: 'Unaddressed unfairness quietly turns into resentment', hi: 'भीतर कटुता और तनाव जमा होता रहेगा' },
        worstCaseRisk: { bn: 'ভবিষ্যতে আরও বড় বিস্ফোরণ', en: 'Delayed blow-up over a smaller trigger later', hi: 'बाद में किसी छोटी बात पर बड़ा विस्फोट' },
        risk: { bn: 'শান্ত হয়েও সীমা না বললে আচরণ বদলাবে না', en: 'Requires later calm follow-through to be healthy', hi: 'बाद में शांत संवाद न करने पर समाधान नहीं होगा' },
        riskLevel: 'medium',
        reversibility: 'easy',
        horizon: 'short',
        impactedValues: { bn: 'স্বচ্ছতা ও মানসিক স্বস্তি', en: 'Honesty & inner release', hi: 'स्पष्टता और भीतरी हल्कापन' },
      },
      {
        id: 'C',
        title: { bn: '২৪ ঘণ্টা বিরতি নিয়ে শান্ত ও দৃঢ় সীমা জানানো', en: 'Hold 24 hours, then respond with calm firmness', hi: '24 घंटे रुककर शांत व दृढ़ उत्तर देना' },
        benefit: { bn: 'নিয়ন্ত্রণ নিজের হাতে থাকে এবং বার্তা হয় ধারালো ও মর্যাদাপূর্ণ', en: 'Keeps dignity intact while addressing the real issue firmly', hi: 'आत्मसम्मान सुरक्षित रहता है और बात प्रभावी होती है' },
        longTermCost: { bn: 'আজ রাতের অস্থিরতা সহ্য করার ধৈর্য লাগে', en: 'Requires sitting through tonight’s discomfort without sending', hi: 'आज रात की बेचैनी सहने का धैर्य चाहिए' },
        worstCaseRisk: { bn: 'অপর পক্ষ তবুও অশোভন আচরণ করতে পারে', en: 'They may still react poorly, confirming clear boundaries', hi: 'दूसरा पक्ष फिर भी असहमत हो सकता है' },
        risk: { bn: 'খসড়া বার্তা রেখে পরদিন আবার সম্পাদনা করুন', en: 'Re-read draft calmly before hitting send tomorrow', hi: 'भेजने से पहले कल दोबारा शांत मन से पढ़ें' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'স্থিরতা, আত্মমর্যাদা ও ন্যায্য সীমা', en: 'Equanimity, dignity & fair boundaries', hi: 'समत्व, आत्मसम्मान और न्यायपूर्ण सीमा' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'ক্রোধ নিয়ন্ত্রণ করা মানে অন্যায় চুপচাপ মেনে নেওয়া বা দুর্বল হওয়া নয়। ঠান্ডা মাথায় দৃঢ় প্রতিবাদ ও নিরাপদ সীমা টানা রাগের বিস্ফোরণের চেয়ে অনেক বেশি শক্তিশালী।',
      en: 'Cooling reactive anger (BG 2.62–63) does NOT mean excusing cruelty or staying silent. Calm firmness carries far more strength than an impulsive blow-up.',
      hi: 'क्रोध संभालने का अर्थ अन्याय सहना या कमजोर बनना नहीं है। शांत मन से रखी गई दृढ़ सीमा आवेगी झगड़े से अधिक प्रभावी होती है।',
    },
    actions: [
      { title: { bn: 'রাগের খসড়াটি শুধু নিজের নোটে লিখুন—এখনই পাঠাবেন না', en: 'Write the angry draft in a private note only—do not send it', hi: 'क्रोध वाला उत्तर केवल निजी नोट में लिखें—अभी भेजें नहीं' }, duration: { bn: '৫ মি.', en: '5 min', hi: '5 मि.' }, priority: 'high' },
      { title: { bn: 'অন্তত ২৪ ঘণ্টা যোগাযোগ বিরতি রাখুন ও ১০ মিনিট দ্রুত হাঁটুন', en: 'Enforce a 24-hour cooling pause and move your body for 10 min', hi: '24 घंटे का विराम लें और 10 मिनट टहलें' }, duration: { bn: '১৫ মি.', en: '15 min', hi: '15 मि.' }, priority: 'medium' },
      { title: { bn: 'পরদিন কেবল তথ্যভিত্তিক ২ লাইনের দৃঢ় সীমা পুনরায় লিখুন', en: 'Rewrite the response in 2 calm, factual lines for tomorrow', hi: 'कल के लिए केवल तथ्यों पर आधारित 2 शांत पंक्तियाँ लिखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'low' },
    ],
  },
  bias_burnout: {
    defaultGuna: 'tamas',
    biasLabel: { bn: 'ক্লান্তিজনিত ঝাপসা বিচার (Exhaustion Bias)', en: 'Exhaustion-clouded judgment', hi: 'थकान से धुंधला निर्णय' },
    hiddenFear: { bn: 'আর এক মুহূর্তও ভার বইতে না পারার ভয়ে সব কিছু একবারে ছুড়ে ফেলার তাড়না।', en: 'Wanting to burn down everything tonight simply to make chronic exhaustion stop.', hi: 'लगातार थकान से तंग आकर सब कुछ एक साथ छोड़ देने की हड़बड़ी।' },
    verseIds: ['BG-6.17', 'BG-6.5', 'BG-2.48', 'BG-18.26'],
    questions: {
      bn: [
        'এই সিদ্ধান্তটি কি সত্যিই আপনার জীবনের সমস্যা সমাধান করবে, নাকি ৪ ঘণ্টার ঘুমহীন ক্লান্ত মস্তিষ্ক শুধু পালাতে চাইছে?',
        'টানা ২ রাত ঠিকমতো বিশ্রাম নিলে কি এই একই সিদ্ধান্তটি এতটা জরুরি ও চরম মনে হতো?',
        'সব ছেড়ে দেওয়ার আগে আগামী ৭ দিনের মধ্যে কোন দায়িত্বগুলো সাময়িকভাবে স্থগিত বা অন্যকে দেওয়া যায়?',
      ],
      en: [
        'Is this truly a clear strategic decision—or a sleep-deprived nervous system begging for relief tonight?',
        'After 2 full nights of real rest, would this drastic step still look necessary?',
        'What non-critical obligations can you pause for 7 days before burning down what took years to build?',
      ],
      hi: [
        'क्या यह सचमुच सोच-समझा निर्णय है, या थका हुआ मन केवल तुरंत राहत ढूँढ रहा है?',
        'दो रात अच्छी नींद के बाद क्या यही कठोर कदम तब भी ज़रूरी लगेगा?',
        'सब कुछ छोड़ने से पहले अगले 7 दिनों के लिए कौन से गैर-जरूरी काम रोके जा सकते हैं?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'আজ রাতেই সব ছেড়ে দিয়ে পদত্যাগ/বিচ্ছেদ', en: 'Quit or cancel everything tonight while drained', hi: 'थकान में आज रात ही सब छोड़ देना' },
        benefit: { bn: 'মুহূর্তের জন্য মানসিক ভার নেমে যাওয়ার অনুভূতি', en: 'Immediate fantasy of instant escape from load', hi: 'क्षणिक रूप से बोझ उतरने का अनुभव' },
        longTermCost: { bn: 'বিশ্রামের পর আয়ের ও কাঠামোর সংকট দেখা দিতে পারে', en: 'Regret and new stress once sleep returns but income/structure is gone', hi: 'थकान उतरने के बाद नया आर्थिक व मानसिक तनाव' },
        worstCaseRisk: { bn: 'বিকল্প ছাড়া বড় ক্ষতি ও পুনরায় শুরু করার চাপ', en: 'High stress transition with zero recovery cushion', hi: 'बिना आधार के नई परेशानी शुरू होना' },
        risk: { bn: 'তীব্র ক্লান্তিতে বড় স্থায়ী সিদ্ধান্ত নেওয়া ঝুঁকিপূর্ণ', en: 'Irreversible decisions made in acute fatigue frequently misfire', hi: 'अत्यधिक थकान में स्थायी निर्णय अक्सर गलत होते हैं' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'দীর্ঘমেয়াদি সুস্থতা ও স্থিতিশীলতা', en: 'Stability, judgment & recovery', hi: 'स्थिरता, विवेक और स्वास्थ्य' },
      },
      {
        id: 'B',
        title: { bn: 'কিছুই না বদলে একই অতিরিক্ত চাপে চলতে থাকা', en: 'Ignore burnout and keep pushing the same hours', hi: 'थकान अनदेखी कर उसी दबाव में चलते रहना' },
        benefit: { bn: 'বাইরের রুটিন ও মানুষের প্রত্যাশা অটুট থাকে', en: 'Avoids explaining your limits to anyone right now', hi: 'तत्काल किसी को मना करने की असहजता नहीं' },
        longTermCost: { bn: 'শারীরিক অবসাদ, মনোযোগহীনতা ও বড় ভাঙন', en: 'Health decline, errors, and eventual forced collapse', hi: 'स्वास्थ्य, एकाग्रता और ऊर्जा का गंभीर क्षरण' },
        worstCaseRisk: { bn: 'গুরুতর শারীরিক বা মানসিক অবসাদ', en: 'Severe health strain forcing a much longer recovery', hi: 'लंबी थकान से काम पूरी तरह रुक जाना' },
        risk: { bn: 'বিশ্রাম ছাড়া কাজ চালিয়ে যাওয়া টেকসই নয়', en: 'Pushing through zero fuel guarantees poorer work and mood', hi: 'बिना आराम चलते रहना टिकाऊ नहीं है' },
        riskLevel: 'high',
        reversibility: 'moderate',
        horizon: 'short',
        impactedValues: { bn: 'শরীর, মন ও দীর্ঘমেয়াদি সক্ষমতা', en: 'Health, sleep & sustainable energy', hi: 'स्वास्थ्य, नींद और कार्यक्षमता' },
      },
      {
        id: 'C',
        title: { bn: '৭২ ঘণ্টার বিশ্রাম ও কাজ কমানোর জরুরি বিরতি', en: 'Freeze major decisions for 72h & cut load first', hi: '72 घंटे बड़ा निर्णय रोककर पहले बोझ व थकान कम करें' },
        benefit: { bn: 'মস্তিষ্ক স্থির হলে আসল সমাধান স্পষ্ট দেখা যায়', en: 'Restores clear judgment without burning bridges', hi: 'विश्राम के बाद स्पष्ट विवेक लौटता है' },
        longTermCost: { bn: 'জরুরি নয় এমন কিছু মানুষকে ‘না’ বলতে হবে', en: 'Requires asking for short leave or saying no temporarily', hi: 'कुछ लोगों को अस्थायी रूप से ‘ना’ कहना होगा' },
        worstCaseRisk: { bn: 'স্বল্পমেয়াদি কাজের বিলম্ব', en: 'Minor schedule delay that is easily recoverable', hi: 'छोटी देरी जिसे आसानी से सँभाला जा सकता है' },
        risk: { bn: 'বিশ্রামের পরও মূল কারণ না সরালে ক্লান্তি ফিরবে', en: 'Still needs workload redesign after resting', hi: 'आराम के बाद कार्यभार की समीक्षा भी जरूरी है' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'যুক্তাহার-বিহার, ভারসাম্য ও স্পষ্ট বিচার (BG 6.17)', en: 'Balance, recovery & clear discernment (BG 6.17)', hi: 'संतुलन, स्वास्थ्य और स्पष्ट विवेक (BG 6.17)' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'গীতা কখনোই শরীর ও ঘুমকে ধ্বংস করে অবিরাম পরিশ্রমের কথা বলে না; বরং পরিমিত ঘুম, বিশ্রাম ও ভারসাম্যকে (BG 6.17) দুঃখনাশের ভিত্তি বলে।',
      en: 'Duty in the Gita never glorifies sleep-deprived self-destruction. BG 6.17 explicitly anchors steadiness in balanced rest, nourishment, and work.',
      hi: 'गीता नींद और स्वास्थ्य नष्ट कर काम करने को नहीं कहती। BG 6.17 संतुलित विश्राम, आहार और कार्य को ही स्थिरता का आधार मानता है।',
    },
    actions: [
      { title: { bn: 'পরবর্তী ৭২ ঘণ্টা কোনো স্থায়ী পদত্যাগ বা বড় সিদ্ধান্ত স্থগিত রাখুন', en: 'Place a strict 72-hour hold on permanent resignations or exits', hi: 'अगले 72 घंटे कोई स्थायी निर्णय लेने पर रोक लगाएँ' }, duration: { bn: '২ মি.', en: '2 min', hi: '2 मि.' }, priority: 'high' },
      { title: { bn: 'আজকের তালিকা থেকে অন্তত ২টি অজরুরি কাজ বাতিল বা স্থগিত করুন', en: 'Cancel or defer 2 non-essential commitments today', hi: 'आज के 2 गैर-जरूरी काम रद्द या स्थगित करें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'medium' },
      { title: { bn: 'আজ রাতে নির্ধারিত ঘুমের সময়ের ১ ঘণ্টা আগে স্ক্রিন বন্ধ করুন', en: 'Power down screens 1 hour earlier tonight for real sleep', hi: 'आज रात सोने से 1 घंटा पहले स्क्रीन बंद करें' }, duration: { bn: '৬০ মি.', en: '60 min', hi: '60 मि.' }, priority: 'low' },
    ],
  },
  bias_fomo_urgency: {
    defaultGuna: 'rajas',
    biasLabel: { bn: 'FOMO ও তাড়াহুড়োর ফাঁদ (Urgency / Herd Bias)', en: 'FOMO & herd urgency bias', hi: 'छूट जाने का डर व भीड़ का दबाव (FOMO)' },
    hiddenFear: { bn: '‘সবাই এগিয়ে গেল, শুধু আমিই পিছিয়ে পড়লাম’—এই তুলনামূলক অস্থিরতা।', en: 'Anxiety that everyone else is winning while you fall behind by waiting.', hi: '‘सब आगे निकल गए, मैं पीछे रह जाऊँगा’—इस तुलना की बेचैनी।' },
    verseIds: ['BG-2.48', 'BG-2.62', 'BG-18.26', 'BG-6.35'],
    questions: {
      bn: [
        'যদি আজ এই বিষয়টি নিয়ে কেউ কোনো কথা না বলত বা কোনো তাড়া না থাকত, তখনও কি আপনি এটি বেছে নিতেন?',
        'এটি হারানোর ক্ষতিটা কি সত্যিই স্থায়ী, নাকি আপনার মন কৃত্রিম জরুরি চাপ তৈরি করছে?',
        'উল্টোটা ঘটলে—অর্থাৎ ট্রেন্ড থেমে গেলে—সর্বোচ্চ কতটা ক্ষতি আপনি শান্তভাবে মেনে নিতে পারবেন?',
      ],
      en: [
        'If nobody else were doing this or talking about it, would you still want it on its own merits?',
        'Is the “deadline” genuinely real, or artificial hype pressuring you to skip due diligence?',
        'If the hype fades right after you commit, how much downside can you absorb calmly?',
      ],
      hi: [
        'यदि कोई दूसरा यह नहीं कर रहा होता, तो क्या आप तब भी इसे अपने विवेक से चुनते?',
        'क्या यह समय-सीमा सचमुच वास्तविक है, या केवल भीड़ का बनाया दबाव है?',
        'यदि तुरंत बाद यह लहर थम जाए, तो आप कितना नुकसान शांत होकर झेल पाएँगे?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'তদন্ত ছাড়াই ভিড়ের তালে এখনই ঝাঁপ দেওয়া', en: 'Jump in immediately before missing the wave', hi: 'बिना जाँच के तुरंत भीड़ के साथ कूद पड़ना' },
        benefit: { bn: 'পিছিয়ে পড়ার উদ্বেগ মুহূর্তের জন্য কমে', en: 'Temporary relief from feeling left out', hi: 'पीछे रह जाने की चिंता क्षणभर घटती है' },
        longTermCost: { bn: 'ভুল সময়ে ঢুকে অর্থ, সময় বা মনোযোগের ক্ষয়', en: 'High odds of overpaying or chasing something misaligned', hi: 'गलत समय पर धन, समय व ध्यान का नुकसान' },
        worstCaseRisk: { bn: 'ট্রেন্ড ভাঙলে বড় ক্ষতি ও আত্মবিশ্বাসে ধাক্কা', en: 'Sudden downside loss with no exit plan', hi: 'अचानक भारी नुकसान और पछतावा' },
        risk: { bn: 'ভয় ও উত্তেজনায় নেওয়া সিদ্ধান্ত প্রায়ই অতিমূল্যায়িত হয়', en: 'Crowd urgency masks weak fundamentals', hi: 'जल्दबाजी और उत्साह कमजोर आधार को छिपा देते हैं' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'বিচক্ষণতা, সঞ্চয় ও স্বাধীন বিচার', en: 'Sober judgment, resources & independence', hi: 'विवेक, संसाधन और स्वतंत्र सोच' },
      },
      {
        id: 'B',
        title: { bn: 'অল্প সময় থেমে নিরপেক্ষভাবে যাচাই করা', en: 'Wait 48h and run a cold downside check', hi: '48 घंटे रुककर ठंडे मन से जोखिम जाँचना' },
        benefit: { bn: 'আবেগের ধোঁয়া কেটে আসল তথ্য সামনে আসে', en: 'Exposes real merit vs recycled hype', hi: 'उत्साह का धुआँ छटकर सच सामने आता है' },
        longTermCost: { bn: 'খুব ছোট একটি অংশের প্রথম সুযোগ হারাতে হতে পারে', en: 'Occasional chance of missing an early wave', hi: 'कभी-कभी शुरुआती अवसर थोड़ा देर से मिलना' },
        worstCaseRisk: { bn: 'একটি ট্রেন্ড হাতছাড়া হওয়া (যা প্রায়ই ফের আসে)', en: 'Missing one trend (rarely the last opportunity)', hi: 'एक लहर छूटना (जो अक्सर दोबारा आती है)' },
        risk: { bn: 'যাচাই শেষে স্পষ্ট না হলে ‘না’ বলাও জয়', en: 'Walking away clearly beats rushing blindly', hi: 'जाँच के बाद स्पष्ट ‘ना’ कहना बेहतर है' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'সমত্ব, স্বচ্ছতা ও দীর্ঘমেয়াদি শক্তি', en: 'Steadiness, clarity & durable progress', hi: 'समत्व, स्पष्टता और टिकाऊ निर्णय' },
      },
      {
        id: 'C',
        title: { bn: 'খুবই ছোট, হারলেও নিরাপদ অংশ নিয়ে পরীক্ষা', en: 'Run a tiny, capped experiment you can afford to lose', hi: 'बहुत छोटे और सुरक्षित हिस्से से सीमित परीक्षण' },
        benefit: { bn: 'বড় ঝুঁকি না নিয়েও বাস্তব অভিজ্ঞতা অর্জন', en: 'Capped learning without jeopardizing core stability', hi: 'बड़ा जोखिम लिए बिना प्रत्यक्ष अनुभव' },
        longTermCost: { bn: 'ছোট পরিসরে সীমা ভাঙার লোভ সামলাতে হবে', en: 'Must resist scaling up impulsively', hi: 'लालच में आकार बढ़ाने से बचना होगा' },
        worstCaseRisk: { bn: 'শুধু ওই সীমিত অংশের ক্ষতি', en: 'Loss strictly limited to the tiny test cap', hi: 'नुकसान केवल उस छोटे हिस्से तक सीमित' },
        risk: { bn: 'সীমা আগে না ঠিক করলে আবেগ বেড়ে যাবে', en: 'Hard ceiling must be written before starting', hi: 'पहले से स्पष्ट सीमा लिखना आवश्यक है' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'সংযম ও বাস্তব যাচাই', en: 'Restraint & empirical learning', hi: 'संयम और व्यावहारिक सीख' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'সমত্ব বা ধৈর্য মানে কখনো নতুন সুযোগ গ্রহণ না করা নয়; এর অর্থ তাড়াহুড়ো ও ভিড়ের চাপে বিচারবুদ্ধি বিসর্জন না দেওয়া।',
      en: 'Equanimity (BG 2.48) never means rejecting innovation—it means refusing to let herd urgency hijack your risk assessment.',
      hi: 'समत्व का अर्थ नए अवसर ठुकराना नहीं है; इसका अर्थ भीड़ की जल्दबाजी में अपना विवेक न खोना है।',
    },
    actions: [
      { title: { bn: 'বিজ্ঞাপনী প্রচার বাদ দিয়ে এই সিদ্ধান্তের ৩টি বাস্তব ঝুঁকি লিখুন', en: 'Write 3 concrete ways this hype decision could fail', hi: 'उत्साह छोड़कर इस निर्णय के 3 ठोस जोखिम लिखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'high' },
      { title: { bn: 'সিদ্ধান্তটি নেওয়ার আগে ৪৮ ঘণ্টার বাধ্যতামূলক অপেক্ষা নির্ধারণ করুন', en: 'Enforce a mandatory 48-hour cool-down before committing', hi: 'कोई भी बड़ा कदम उठाने से पहले 48 घंटे प्रतीक्षा तय करें' }, duration: { bn: '২ মি.', en: '2 min', hi: '2 मि.' }, priority: 'medium' },
      { title: { bn: 'নিজের মূল সঞ্চয় বা সময়ের বদলে হারলে-ক্ষতি-নেই এমন সীমা লিখুন', en: 'Define a strict max cap you could lose without losing sleep', hi: 'एक सुरक्षित सीमा तय करें जिससे अधिक कभी न लगाएँ' }, duration: { bn: '৫ মি.', en: '5 min', hi: '5 मि.' }, priority: 'low' },
    ],
  },
  bias_ego_pride: {
    defaultGuna: 'rajas',
    biasLabel: { bn: 'অহংকার ও মুখরক্ষার ফাঁদ (Ego / Pride Bias)', en: 'Pride & face-saving bias', hi: 'अहंकार व प्रतिष्ठा बचाने का पूर्वाग्रह' },
    hiddenFear: { bn: 'ভুল স্বীকার করলে সবাই আমাকে ছোট ভাববে বা কর্তৃত্ব কমে যাবে—এই ভয়।', en: 'Fear that admitting a mistake will shrink your authority or trigger embarrassment.', hi: 'गलती मानने से छवि या अधिकार कम होने का भय।' },
    verseIds: ['BG-18.26', 'BG-12.13', 'BG-6.5', 'BG-2.48'],
    questions: {
      bn: [
        'আপনি কি সত্যিই আপনার যুক্তিকে ‘সঠিক’ বলে মনে করেন, নাকি ভুল স্বীকারের লজ্জা থেকে আঁকড়ে ধরে আছেন?',
        'এখন জেদ চালিয়ে গেলে আপনার সম্মান কি বাড়বে, নাকি অন্যদের চোখে আরও জেদি ও অবিশ্বস্ত হয়ে উঠবেন?',
        'একটি ছোট ‘আমি ভুল ছিলাম’ বলা আপনার দীর্ঘমেয়াদি কোন মূল্যবান সম্পর্ক বা সত্যকে বাঁচিয়ে দিতে পারে?',
      ],
      en: [
        'Are you defending this position because it is true—or because admitting you were wrong stings?',
        'Does doubling down actually earn respect, or quietly prove that pride outranks honesty?',
        'What valuable trust could a clean, direct correction rebuild right now?',
      ],
      hi: [
        'क्या आप इस तर्क को सत्य होने के कारण पकड़े हैं, या गलती मानने की असहजता से?',
        'क्या अड़े रहने से सम्मान बढ़ेगा, या दूसरों को जिद और अहंकार दिखेगा?',
        'एक सीधी व विनम्र स्वीकृति अभी किस कीमती रिश्ते या भरोसे को बचा सकती है?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'ভুল জেনেও তর্কে অনড় থাকা (Double Down)', en: 'Double down to protect pride', hi: 'अहंकार बचाने के लिए गलत बात पर अड़े रहना' },
        benefit: { bn: 'মুহূর্তের জন্য নিজের ছবির ক্ষত ঢাকা থাকে', en: 'Avoids 30 seconds of awkward vulnerability', hi: 'कुछ पल की झिझक से बचाव' },
        longTermCost: { bn: 'বিশ্বাস ভেঙে পড়ে ও ভেতরের অস্বস্তি বাড়ে', en: 'Loses respect far faster than admitting error ever would', hi: 'भरोसा तेजी से टूटता है और भीतरी भार बढ़ता है' },
        worstCaseRisk: { bn: 'ভালো সম্পর্ক বা দলের আস্থার স্থায়ী ক্ষয়', en: 'Permanent erosion of leadership or close trust', hi: 'विश्वास और संबंधों का स्थायी नुकसान' },
        risk: { bn: 'অহংকার সত্যকে ঢেকে দিলে শেখার পথ বন্ধ হয়', en: 'Protecting ego always costs far more than protecting truth', hi: 'अहंकार सत्य और सीखने का मार्ग बंद कर देता है' },
        riskLevel: 'high',
        reversibility: 'moderate',
        horizon: 'short',
        impactedValues: { bn: 'সততা, বিনয় ও বিশ্বাসযোগ্যতা', en: 'Truthfulness, humility & trust', hi: 'सत्य, विनम्रता और विश्वसनीयता' },
      },
      {
        id: 'B',
        title: { bn: 'বিনা ব্যাখ্যায় বিষয়টি এড়িয়ে নীরব থাকা', en: 'Quietly drop it without acknowledging the error', hi: 'गलती स्वीकारे बिना चुपचाप विषय टाल देना' },
        benefit: { bn: 'সরাসরি স্বীকার করার অস্বস্তি কমে', en: 'Lowers direct conflict immediately', hi: 'सीधे टकराव की असहजता कम होती है' },
        longTermCost: { bn: 'অন্য পক্ষের মনে অবিশ্বাস ও দূরত্ব থেকে যায়', en: 'Leaves lingering suspicion and unfinished tension', hi: 'दूसरे के मन में अविश्वास व दूरी रह जाती है' },
        worstCaseRisk: { bn: 'একই ভুল ধারণার ওপর ভিত্তি করে ফের দ্বন্দ্ব', en: 'Unresolved pattern repeating next time', hi: 'वही तनाव दोबारा उभरना' },
        risk: { bn: 'নীরবতা সব সময় স্পষ্টতা ফেরায় না', en: 'Avoidance rarely repairs broken fairness', hi: 'चुप्पी हमेशा भरोसा नहीं लौटाती' },
        riskLevel: 'medium',
        reversibility: 'easy',
        horizon: 'short',
        impactedValues: { bn: 'স্বচ্ছতা ও পারস্পরিক বোঝাপড়া', en: 'Transparency & repair', hi: 'पारदर्शिता और सुधार' },
      },
      {
        id: 'C',
        title: { bn: 'সংক্ষেপে ও নির্ভয়ে ভুল স্বীকার করে সংশোধন', en: 'Own the error cleanly without excuses', hi: 'बिना बहाने स्पष्ट व विनम्र रूप से गलती स्वीकारना' },
        benefit: { bn: 'গভীর বিশ্বাস, মানসিক হালকা ভাব ও পরিপক্বতা', en: 'Immediate inner relief and stronger lasting respect', hi: 'भीतरी हल्कापन और गहरा सम्मान' },
        longTermCost: { bn: 'শুরুতে কয়েক মিনিটের অস্বস্তি', en: 'A brief moment of humble discomfort', hi: 'शुरुआत में कुछ पल की झिझक' },
        worstCaseRisk: { bn: 'কেউ শুরুতে খোঁচা দিতে পারে, যা দ্রুত থামে', en: 'Temporary awkwardness from an immature listener', hi: 'क्षणिक असहजता जो जल्दी शांत होती है' },
        risk: { bn: 'অতি-ব্যাখ্যা না করে শুধু সত্যটুকু বলুন', en: 'Keep it crisp—avoid defensive over-explaining', hi: 'सफाई न देकर केवल सीधी सच्चाई कहें' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'নিরহংকারিতা, সাহস ও আত্মসম্মান (BG 18.26)', en: 'Ego-free strength & integrity (BG 18.26)', hi: 'निरहंकारिता, साहस और सत्य (BG 18.26)' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'বিনয় বা ভুল স্বীকার করা মানে নিজেকে হেয় করা বা অকারণ অপমান মেনে নেওয়া নয়—সত্যের পাশে দাঁড়াতে অহংকার ছাড়াই আসল সাহস।',
      en: 'Letting go of ego (BG 18.26) never means self-abasement; owning a specific error calmly signals strength, not weakness.',
      hi: 'विनम्रता का अर्थ स्वयं को छोटा मानना नहीं है; अपनी गलती साफ़ स्वीकारना वास्तविक साहस है।',
    },
    actions: [
      { title: { bn: '‘কিন্তু’ বা অজুহাত ছাড়াই ১ বাক্যে প্রকৃত ভুলটি লিখে ফেলুন', en: 'Write one clean sentence owning the mistake with zero “but”', hi: 'बिना ‘लेकिन’ लगाए 1 वाक्य में अपनी गलती लिखें' }, duration: { bn: '৫ মি.', en: '5 min', hi: '5 मि.' }, priority: 'high' },
      { title: { bn: 'ভুল স্বীকার করলে সত্যিই কী স্থায়ী ক্ষতি হবে—তা সৎভাবে যাচাই করুন', en: 'Name the actual worst outcome of admitting it—separate fact vs ego', hi: 'गलती मानने का वास्तविक नुकसान और अहंकार की चोट अलग करें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'medium' },
      { title: { bn: 'সংশ্লিষ্ট মানুষকে সংক্ষিপ্ত ও সম্মানজনক সংশোধন বার্তা পাঠান', en: 'Share the concise correction calmly and stop defending', hi: 'संक्षिप्त व सम्मानजनक सुधार संदेश साझा करें' }, duration: { bn: '৫ মি.', en: '5 min', hi: '5 मि.' }, priority: 'low' },
    ],
  },
  bias_sunk_cost: {
    defaultGuna: 'tamas',
    biasLabel: { bn: 'ডুবন্ত খরচের ফাঁদ (Sunk-Cost Fallacy)', en: 'Sunk-cost fallacy', hi: 'बीते निवेश में फँसने की प्रवृत्ति (Sunk-Cost)' },
    hiddenFear: { bn: '‘এত বছর/টাকা নষ্ট করেছি’—এটা স্বীকার করলে ব্যর্থতা প্রমাণ হয়ে যাবে, এই ভয়।', en: 'Refusing to stop because quitting feels like declaring past years or money “wasted”.', hi: '‘इतने साल व धन लगा दिए’—यह मानने का भय कि अब रुकना हार कहलाएगा।' },
    verseIds: ['BG-2.47', 'BG-18.30', 'BG-2.48', 'BG-6.5'],
    questions: {
      bn: [
        'আজ যদি শূন্য থেকে শুরু করতেন—আগের সময় ও টাকা যদি খরচ না হয়ে থাকত—তবুও কি এই পথেই আবার ঢুকতেন?',
        'আপনি কি ভবিষ্যতের সম্ভাব্য লাভের কারণে চালিয়ে যাচ্ছেন, নাকি অতীতের ক্ষতিটা ‘ব্যর্থ’ বলে মানতে পারছেন না বলে?',
        'আরও ১ বছর এই পথে খরচ করলে কী ফিরবে—নাকি কেবল ক্ষতিই আরও বড় হবে?',
      ],
      en: [
        'If you were starting from zero today—with none of the past years or money spent—would you still choose this path?',
        'Are you continuing because of real future promise, or just to avoid calling the past investment a loss?',
        'What concrete new evidence justifies adding another year instead of capping the loss now?',
      ],
      hi: [
        'यदि आज शून्य से शुरू करना होता और पिछला समय न लगा होता, तो क्या तब भी यही रास्ता चुनते?',
        'क्या आप भविष्य की ठोस संभावना देखकर चल रहे हैं, या बस बीते समय को व्यर्थ मानने से डर रहे हैं?',
        'एक और वर्ष लगाने का कौन सा नया ठोस प्रमाण आपके पास है?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'কোনো নতুন প্রমাণ ছাড়াই আরও সময়/অর্থ ঢালতে থাকা', en: 'Keep pouring more into it with no new evidence', hi: 'बिना नए प्रमाण के और समय व धन लगाना' },
        benefit: { bn: '‘ছেড়ে দিলাম’ বলার সাময়িক যন্ত্রণা এড়ানো যায়', en: 'Delays the emotional sting of admitting loss', hi: 'हार स्वीकारने की क्षणिक पीड़ा टलती है' },
        longTermCost: { bn: 'নতুন বছর ও সুযোগ আরও বেশি নষ্ট হওয়া', en: 'Compounds yesterday’s loss with tomorrow’s best years', hi: 'बीते नुकसान के साथ भविष्य के वर्ष भी खोना' },
        worstCaseRisk: { bn: 'গভীর ক্লান্তি ও পুনরায় ঘুরে দাঁড়ানোর শক্তি শেষ হওয়া', en: 'Depleting savings and energy needed for a better chapter', hi: 'नई शुरुआत के लिए ऊर्जा व संसाधन खत्म होना' },
        risk: { bn: 'অতীতের খরচ কখনোই ফেরত আসবে না—তাকে ভালো সময় দিয়ে পূরণ করা যায় না', en: 'Past costs are gone either way; protect what remains', hi: 'बीता खर्च वापस नहीं आता; बचा हुआ भविष्य बचाएँ' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'ভবিষ্যৎ সময়, শক্তি ও আত্মবিশ্বাস', en: 'Future time, energy & clarity', hi: 'भविष्य का समय, ऊर्जा और विवेक' },
      },
      {
        id: 'B',
        title: { bn: 'নির্দিষ্ট মাইলফলকসহ শেষ ৩০–৯০ দিনের পরীক্ষা', en: 'Set one strict exit deadline & measurable proof test', hi: 'स्पष्ट समय-सीमा और ठोस लक्ष्य के साथ अंतिम परीक्षण' },
        benefit: { bn: 'অনুমান নয়—বাস্তব ফলের ভিত্তিতে সৎ সিদ্ধান্ত নেওয়া যায়', en: 'Replaces vague hope with measurable criteria', hi: 'अनुमान नहीं—स्पष्ट परिणाम से ईमानदार फैसला' },
        longTermCost: { bn: 'সীমা পার হলে থামার মানসিক দৃঢ়তা লাগবে', en: 'Requires honoring the exit line if metrics miss', hi: 'लक्ष्य पूरा न होने पर रुकने का साहस चाहिए' },
        worstCaseRisk: { bn: 'আরও কিছুটা সময় ব্যয় হবে (কিন্তু সীমিত)', en: 'Strictly bounded extra time with a pre-agreed stop', hi: 'सीमित समय लगेगा पर स्पष्ट रोक तय होगी' },
        risk: { bn: 'মাইলফলক বদলে ফেলে সময় টেনে নেবেন না', en: 'Do not move the goalposts once the deadline hits', hi: 'समय-सीमा आने पर शर्तें दोबारा न बदलें' },
        riskLevel: 'medium',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'শৃঙ্খলা, বাস্তববাদ ও সৎ মূল্যায়ন', en: 'Discipline, honesty & fairness', hi: 'अनुशासन, यथार्थवाद और निष्पक्षता' },
      },
      {
        id: 'C',
        title: { bn: 'শেখা অভিজ্ঞতা সাথে নিয়ে এখনই ক্ষতি সীমাবদ্ধ করা', en: 'Cap the loss cleanly and carry lessons forward', hi: 'सीख साथ रखकर अभी नुकसान यहीं रोक देना' },
        benefit: { bn: 'আগামীকালের সময়, অর্থ ও মন নতুন সম্ভাবনার জন্য মুক্ত হয়', en: 'Frees remaining time, cash, and focus for viable paths', hi: 'बचा समय और ऊर्जा सही मार्ग के लिए मुक्त' },
        longTermCost: { bn: 'শুরুতে ব্যর্থতার স্বাদ ও কিছু প্রশ্নের মুখোমুখি হওয়া', en: 'Short-term grief over letting go of the old dream', hi: 'पुराना सपना छोड़ने की क्षणिक उदासी' },
        worstCaseRisk: { bn: 'অন্যদের কটাক্ষ—যা দ্রুত মিলিয়ে যায়', en: 'Temporary awkward questions from onlookers', hi: 'लोगों की अस्थायी टिप्पणियाँ' },
        risk: { bn: 'ছেড়ে দেওয়া মানে শিক্ষা মুছে ফেলা নয়', en: 'Closing a failing chapter preserves the skills you built', hi: 'अध्याय बंद करने से सीखा अनुभव नहीं खोता' },
        riskLevel: 'low',
        reversibility: 'moderate',
        horizon: 'long',
        impactedValues: { bn: 'বুদ্ধিবৃত্তিক সততা ও নতুন শুরু (BG 18.30)', en: 'Clear intellect & renewal (BG 18.30)', hi: 'सात्त्विक बुद्धि और नई शुरुआत (BG 18.30)' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'অতীতের ভুল পথ থেকে সরে আসা মানে হেরে যাওয়া বা গীতার ‘কর্মত্যাগ’ নয়। সঠিক প্রচেষ্টা ও অকার্যকর জেদের মধ্যে পার্থক্য চেনাই সাত্ত্বিক বুদ্ধির লক্ষণ (BG 18.30)।',
      en: 'Exiting a failing path is NOT cowardice or abandoning karma. Discerning when to act vs when to stop (BG 18.30) is clarity, not defeat.',
      hi: 'गलत रास्ते से हटना हार या कर्तव्य-त्याग नहीं है। कब आगे बढ़ना है और कब रुकना है—यह समझना ही सात्त्विक बुद्धि है (BG 18.30)।',
    },
    actions: [
      { title: { bn: '‘আজ শূন্য থেকে শুরু করলে কী করতাম?’—এই প্রশ্নের সৎ উত্তর লিখুন', en: 'Answer honestly on paper: “Would I start this today from zero?”', hi: 'लिखें: “यदि आज शून्य से शुरू करूँ, तो क्या यह चुनूँगा?”' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'high' },
      { title: { bn: 'এই পথ থেকে অর্জিত ৩টি দক্ষতা বা শিক্ষা লিখুন যা সাথে থাকবে', en: 'List 3 durable skills or lessons you keep even if you stop', hi: 'इस अनुभव से मिली 3 उपयोगी सीख लिखें जो साथ रहेंगी' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'medium' },
      { title: { bn: 'স্পষ্ট শর্তসহ একটি ‘রুকব/থামব’ তারিখ কাগজে নির্ধারণ করুন', en: 'Write down one objective stop-condition and review date', hi: 'एक स्पष्ट लक्ष्य और समीक्षा तारीख तय कर लें' }, duration: { bn: '৫ মি.', en: '5 min', hi: '5 मि.' }, priority: 'low' },
    ],
  },
  grief_transition: {
    defaultGuna: 'tamas',
    biasLabel: { bn: 'বেদনা থেকে তাড়াহুড়ো করে পালানোর চাপ (Grief Urgency)', en: 'Pain-avoidance decision rush', hi: 'पीड़ा से तुरंत भागने की जल्दबाजी' },
    hiddenFear: { bn: 'এই ভারী শূন্যতা আর বদলে যাওয়া বাস্তবতাকে মেনে নেওয়ার ভয়।', en: 'Fear of sitting inside grief long enough for steady clarity to return.', hi: 'इस गहरे खालीपन और बदले समय को स्वीकार करने का भय।' },
    verseIds: ['BG-2.14', 'BG-6.5', 'BG-9.22'],
    questions: {
      bn: [
        'এই সিদ্ধান্তটি কি সত্যিই আজই নেওয়া দরকার, নাকি বেদনার তীব্রতা কমাতে তাড়াহুড়ো করছেন?',
        'দুঃখ এড়িয়ে যাওয়ার বদলে আগামী ৭ দিন কাকে পাশে রাখলে আপনি নিজেকে একা ভাববেন না?',
        'এই পরিবর্তনের মাঝে কোন ছোট দৈনন্দিন দায়িত্বটি আপনার স্থিতি ধরে রাখতে সাহায্য করবে?',
      ],
      en: [
        'Does this decision truly have to happen today, or is acute grief pushing you to rush?',
        'Who is one real, grounded person you can lean on this week instead of deciding alone?',
        'Which one steady daily anchor helps keep you grounded while you process this change?',
      ],
      hi: [
        'क्या यह निर्णय सचमुच आज ही लेना आवश्यक है, या गहरी पीड़ा जल्दी में फैसला करा रही है?',
        'अकेले सोचने के बजाय इस सप्ताह आप किस विश्वसनीय इंसान का साथ ले सकते हैं?',
        'कौन सी एक सरल दैनिक दिनचर्या आपको इस बदलाव में स्थिर रख सकती है?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'শোকের তীব্রতায় এখনই বড় স্থায়ী সিদ্ধান্ত নেওয়া', en: 'Make major permanent changes while grieving deeply', hi: 'गहरे शोक में तुरंत बड़े स्थायी निर्णय लेना' },
        benefit: { bn: 'ব্যথা থেকে তাৎক্ষণিক মুক্তির আশা', en: 'Hopes changing scenery will instantly mute the ache', hi: 'माहौल बदलकर पीड़ा कम होने की उम्मीद' },
        longTermCost: { bn: 'অপ্রস্তুত সিদ্ধান্তের কারণে নতুন ক্ষতির ঝুঁকি', en: 'Adds avoidable practical loss on top of emotional grief', hi: 'भावनात्मक दर्द के साथ अतिरिक्त व्यावहारिक नुकसान' },
        worstCaseRisk: { bn: 'কষ্টের পর স্থির হলে অনুশোচনা', en: 'Regretting hasty changes once shock subsides', hi: 'शोक हल्का होने पर जल्दबाजी का पछतावा' },
        risk: { bn: 'বেদনা স্থায়ী নয়—তীব্র সময়ে বড় সিদ্ধান্ত পিছিয়ে দিন', en: 'Grief seasons distort time and permanence', hi: 'शोक के तीव्र क्षण में स्थायी निर्णय टालना सुरक्षित है' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'স্থিতি, নিরাপত্তা ও সুস্থ আরোগ্য', en: 'Healing, safety & stability', hi: 'स्वास्थ्य, सुरक्षा और स्थिरता' },
      },
      {
        id: 'B',
        title: { bn: 'নিজেকে সবার থেকে গুটিয়ে একা রাখা', en: 'Isolate yourself completely until it hurts less', hi: 'पूरी तरह सबसे अलग होकर अकेले रहना' },
        benefit: { bn: 'কারও প্রশ্নের উত্তর দিতে হয় না', en: 'Avoids explaining your pain to outsiders', hi: 'दूसरों के सवालों से अस्थायी बचाव' },
        longTermCost: { bn: 'একাকীত্ব ও নেতিবাচক চিন্তা চক্র বাড়ে', en: 'Rumination intensifies when carried wholly alone', hi: 'अकेले रहने से भारी विचार चक्र बढ़ता है' },
        worstCaseRisk: { bn: 'দীর্ঘস্থায়ী মানসিক অবসাদ', en: 'Prolonged emotional heaviness without support', hi: 'संबल बिना मन अधिक भारी होना' },
        risk: { bn: 'শোক ভাগাভাগি করলে ভার কমে', en: 'Real human presence eases grief steadily', hi: 'विश्वस्त साथ से दुख का भार कम होता है' },
        riskLevel: 'medium',
        reversibility: 'easy',
        horizon: 'short',
        impactedValues: { bn: 'মানবিক সংযোগ ও মানসিক যত্ন', en: 'Connection & emotional care', hi: 'मानवीय जुड़ाव और मन की देखभाल' },
      },
      {
        id: 'C',
        title: { bn: 'বড় সিদ্ধান্ত স্থগিত রেখে প্রতিদিনের ছোট স্থিতি রক্ষা', en: 'Pause major exits & protect gentle daily routines', hi: 'बड़े निर्णय रोककर सरल दैनिक स्थिरता सँभालना' },
        benefit: { bn: 'মন শোক বয়ে নেওয়ার সময় পায়, নতুন ক্ষতি হয় না', en: 'Honors grief cleanly without creating new regrets', hi: 'शोक को समय मिलता है और नया नुकसान नहीं होता' },
        longTermCost: { bn: 'অপেক্ষা করার নীরব ধৈর্য প্রয়োজন', en: 'Requires allowing pain to move slowly day by day', hi: 'धीरे-धीरे सँभलने का धैर्य चाहिए' },
        worstCaseRisk: { bn: 'অস্থায়ী অনিশ্চয়তা', en: 'Living with open questions for a short season', hi: 'कुछ समय के लिए अनिश्चितता' },
        risk: { bn: 'অনিশ্চয়তা মানে পরাজয় নয়—সময়ের সাথে স্বচ্ছতা ফেরে', en: 'Clarity returns steadily as shock softens', hi: 'समय के साथ स्पष्टता सहज लौटती है' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'ধৈর্য, আত্মমমতা ও সুস্থ পুনর্গঠন (BG 2.14)', en: 'Endurance, care & steady renewal (BG 2.14)', hi: 'धैर्य, करुणा और पुनर्गठन (BG 2.14)' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'ক্ষণস্থায়িত্বের শিক্ষা (BG 2.14) মানে বেদনা চেপে যাওয়া বা দ্রুত ‘সব ঠিক’ দেখানোর চাপ দেওয়া নয়; এটি কেবল মনে করিয়ে দেয় যে ঝড়ও চিরস্থায়ী নয়।',
      en: 'Impermanence (BG 2.14) does NOT dismiss your sorrow or rush mourning. It simply steadies you through the storm without forcing fake cheer.',
      hi: 'अनित्यता का बोध (BG 2.14) दुख दबाने के लिए नहीं है; यह केवल याद दिलाता है कि कठिन मौसम भी सदा नहीं रहता।',
    },
    actions: [
      { title: { bn: 'আজ শুধু একজন বিশ্বস্ত মানুষের সাথে ১০ মিনিট সাধারণ কথা বলুন', en: 'Spend 10 honest minutes talking with one trusted person today', hi: 'आज किसी विश्वस्त व्यक्ति से 10 मिनट सामान्य बात करें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'high' },
      { title: { bn: 'বড় কোনো পরিবর্তন আপাতত ১৪ দিনের জন্য স্থগিত রাখার সিদ্ধান্ত লিখুন', en: 'Put non-urgent big changes on hold for 14 days', hi: 'गैर-जरूरी बड़े बदलाव 14 दिन के लिए टाल दें' }, duration: { bn: '২ মি.', en: '2 min', hi: '2 मि.' }, priority: 'medium' },
      { title: { bn: 'আজকের এক বেলা পুষ্টিকর খাবার, জল ও হালকা হাঁটা নিশ্চিত করুন', en: 'Protect one steady meal, water, and a gentle 10-min walk', hi: 'आज एक पौष्टिक भोजन, पानी और 10 मिनट टहलना तय करें' }, duration: { bn: '১৫ মি.', en: '15 min', hi: '15 मि.' }, priority: 'low' },
    ],
  },
  general_dilemma: {
    defaultGuna: 'sattva',
    biasLabel: { bn: 'দুটির বাইরে পথ না দেখা (False Dilemma Check)', en: 'False dilemma check', hi: 'दो चरम विकल्पों में बँधने की जाँच' },
    hiddenFear: { bn: 'ভুল সিদ্ধান্ত নেওয়ার ভয় বা সবাইকে খুশি রাখতে না পারার চাপ।', en: 'Fear of picking imperfectly or disappointing someone’s expectations.', hi: 'गलत निर्णय होने या दूसरों को निराश करने का भय।' },
    verseIds: ['BG-18.63', 'BG-2.48', 'BG-18.14', 'BG-6.5'],
    questions: {
      bn: [
        'আপনি কি নিশ্চিত যে এখানে সত্যিই কেবল দুটি চরম পথ আছে—নাকি মাঝখানে ছোট ও নিরাপদ তৃতীয় কোনো পথ দেখা হয়নি?',
        'কোন তথ্যটি না জেনেই আপনি এখন সিদ্ধান্ত নিচ্ছেন—এবং সেটি আগামী ২৪ ঘণ্টায় কীভাবে যাচাই করতে পারেন?',
        'এই সিদ্ধান্তটি ভুল প্রমাণ হলে ফিরে আসার প্রকৃত উপায় কী?',
      ],
      en: [
        'Are there truly only two stark choices here—or is a smaller, reversible third option hiding in plain sight?',
        'What critical assumption have you not actually verified yet?',
        'If this choice turns out wrong six months from now, how reversible is it really?',
      ],
      hi: [
        'क्या सचमुच केवल दो ही चरम विकल्प हैं—या बीच का कोई छोटा व सुरक्षित तीसरा रास्ता भी है?',
        'कौन सी मुख्य बात आपने बिना जाँचे मान ली है?',
        'यदि यह निर्णय छह माह बाद गलत निकले, तो लौटना कितना कठिन होगा?',
      ],
    },
    options: [
      {
        id: 'A',
        title: { bn: 'তাড়াহুড়ো করে বড় ও অপরিবর্তনীয় সিদ্ধান্ত নেওয়া', en: 'Commit fully right now to the biggest move', hi: 'तुरंत बड़ा और अपरिवर्तनीय कदम उठाना' },
        benefit: { bn: 'দ্বিধার মানসিক চাপ দ্রুত শেষ হয়', en: 'Ends the discomfort of uncertainty immediately', hi: 'असमंजस का दबाव तुरंत घटता है' },
        longTermCost: { bn: 'যাচাই না করা অনুমান ভুল হলে বড় মূল্য দিতে হয়', en: 'Unverified assumptions carry steep correction costs', hi: 'बिना जाँचे अनुमान गलत होने पर भारी कीमत' },
        worstCaseRisk: { bn: 'ফিরে আসা কঠিন বা ব্যয়বহুল', en: 'Costly reversal if core facts change', hi: 'गलत होने पर वापसी कठिन व खर्चीली' },
        risk: { bn: 'ছোট পরীক্ষার আগে বড় প্রতিশ্রুতি ঝুঁকিপূর্ণ', en: 'Big commitment before small proof raises avoidable risk', hi: 'छोटे परीक्षण से पहले बड़ा वादा जोखिमपूर्ण है' },
        riskLevel: 'high',
        reversibility: 'hard',
        horizon: 'short',
        impactedValues: { bn: 'স্বাধীনতা, স্থিতিশীলতা ও সময়', en: 'Optionality, stability & time', hi: 'विकल्पों की स्वतंत्रता और स्थिरता' },
      },
      {
        id: 'B',
        title: { bn: 'কোনো সময়সীমা ছাড়াই সিদ্ধান্ত ঝুলিয়ে রাখা', en: 'Delay indefinitely hoping clarity appears alone', hi: 'बिना समय-सीमा निर्णय अनिश्चितकाल टालना' },
        benefit: { bn: 'ভুল হওয়ার তাৎক্ষণিক দায় এড়ানো যায়', en: 'Avoids immediate risk of choosing wrongly', hi: 'गलत होने के तुरंत भय से बचाव' },
        longTermCost: { bn: 'গড়িমসিও একটি নীরব সিদ্ধান্ত হয়ে যায়', en: 'Inaction quietly forfeits options and erodes confidence', hi: 'टालना भी एक नकारात्मक निर्णय बन जाता है' },
        worstCaseRisk: { bn: 'অন্যের চাপে পরে বাধ্য হয়ে সিদ্ধান্ত নেওয়া', en: 'Circumstances end up choosing for you later', hi: 'बाद में परिस्थितियाँ मज़बूरी में फैसला कराती हैं' },
        risk: { bn: 'দেরিরও একটা অদৃশ্য মূল্য আছে', en: 'Unbounded waiting quietly drains energy', hi: 'बिना सीमा प्रतीक्षा ऊर्जा घटाती है' },
        riskLevel: 'medium',
        reversibility: 'easy',
        horizon: 'short',
        impactedValues: { bn: 'আত্মবিশ্বাস ও কর্মস্পৃহা', en: 'Agency & momentum', hi: 'आत्मविश्वास और गति' },
      },
      {
        id: 'C',
        title: { bn: 'একটি ছোট ও ফিরে-আসা-সহজ পরীক্ষা বেছে নেওয়া', en: 'Run one small, reversible test within 24–72h', hi: '24–72 घंटे में एक छोटा व सुरक्षित परीक्षण करना' },
        benefit: { bn: 'অল্প ঝুঁকিতে বাস্তব তথ্য ও স্পষ্টতা আসে', en: 'Turns guessing into real evidence with low downside', hi: 'कम जोखिम में वास्तविक जानकारी और स्पष्टता' },
        longTermCost: { bn: 'নিজের অনুমান ভুল প্রমাণ হলে মানতে হবে', en: 'Requires honesty if the test contradicts your hope', hi: 'परीक्षण विपरीत आए तो उसे ईमानदारी से मानना होगा' },
        worstCaseRisk: { bn: 'সামান্য সময় ব্যয় (সহজে সংশোধনযোগ্য)', en: 'Minor time spent—easily reversed', hi: 'थोड़ा समय लगेगा—आसानी से सुधार संभव' },
        risk: { bn: 'নির্দিষ্ট পর্যালোচনার তারিখ অবশ্যই ঠিক রাখুন', en: 'Pair the test with a firm check-in date', hi: 'परीक्षण के साथ स्पष्ट समीक्षा तिथि तय करें' },
        riskLevel: 'low',
        reversibility: 'easy',
        horizon: 'long',
        impactedValues: { bn: 'স্বচ্ছ বিচার, সাহস ও দায়িত্ব (BG 18.63)', en: 'Informed agency & discernment (BG 18.63)', hi: 'सूचित विवेक और स्वतंत्र निर्णय (BG 18.63)' },
      },
    ],
    whatItDoesNotMean: {
      bn: 'গীতা কখনোই ভবিষ্যৎ গণনা করে ‘কোন বিকল্প নিশ্চিত সফল হবে’ তা বলে না। এটি কেবল তথ্য, নিয়ন্ত্রণ ও মূল্যবোধ আলাদা করে স্বাধীন বিচার করতে শেখায় (BG 18.63)।',
      en: 'The Gita never acts as a fortune teller guaranteeing which option wins. It equips you to weigh evidence, duty, and blind spots honestly before deciding.',
      hi: 'गीता भविष्यवाणी कर सफलता की गारंटी नहीं देती; यह केवल तथ्य, नियंत्रण और मूल्यों को परखकर स्वतंत्र निर्णय लेने में सहायता करती है।',
    },
    actions: [
      { title: { bn: 'একটি নিশ্চিত তথ্য ও একটি ভয়-ভিত্তিক অনুমান পাশাপাশি লিখুন', en: 'Write 1 verified fact side-by-side with 1 untested assumption', hi: '1 ठोस तथ्य और 1 अनजाने अनुमान को साथ-साथ लिखें' }, duration: { bn: '৫ মি.', en: '5 min', hi: '5 मि.' }, priority: 'high' },
      { title: { bn: 'অন্য কোনো তৃতীয় মাঝামাঝি পথ আছে কি না তা ৫ মিনিট লিখে ভাবুন', en: 'Sketch one middle-ground option you have not tested yet', hi: 'कोई एक संतुलित तीसरा विकल्प लिखकर परखें' }, duration: { bn: '১০ মি.', en: '10 min', hi: '10 मि.' }, priority: 'medium' },
      { title: { bn: 'আগামীকালের একটি নির্দিষ্ট সময় ঠিক করুন চূড়ান্ত পর্যালোচনার জন্য', en: 'Pick a firm review time tomorrow to inspect what you learned', hi: 'कल समीक्षा करने का एक निश्चित समय तय करें' }, duration: { bn: '৩ মি.', en: '3 min', hi: '3 मि.' }, priority: 'low' },
    ],
  },
};

const OUT_OF_SCOPE_COPY: Record<Exclude<OutOfScopeCategory, null>, LocalizedText> = {
  financial_tips: {
    bn: 'বিনিয়োগ বা শেয়ার-ক্রিপ্টো কেনাবেচার পরামর্শ দেওয়া এই সিদ্ধান্ত ইঞ্জিনের আওতাভুক্ত নয়। কোনো নির্দিষ্ট স্টক, ক্রিপ্টো বা আর্থিক পণ্যে টাকা লাগানোর আগে নিবন্ধিত আর্থিক পরামর্শদাতার সাথে যাচাই করুন।',
    en: 'Specific stock, crypto, or investment directives are outside scope. GitaClarity cannot tell you where to put your money—consult a licensed financial advisor and check your actual risk capacity.',
    hi: 'किसी विशेष शेयर, क्रिप्टो या निवेश का निर्देश देना इस इंजन के दायरे से बाहर है। अपने पैसे का निर्णय लेने से पहले पंजीकृत वित्तीय सलाहकार से परामर्श लें।',
  },
  medical_advice: {
    bn: 'ওষুধ বন্ধ করা, ডোজ বদলানো বা রোগ নির্ণয়ের নির্দেশ দেওয়া এই ইঞ্জিনের আওতাভুক্ত নয়। দয়া করে নিজে থেকে কোনো ওষুধ বন্ধ করবেন না—আপনার চিকিৎসকের সাথে সরাসরি পরামর্শ করুন।',
    en: 'Medical prescriptions, stopping medication, or dosage decisions are strictly outside scope. Do not alter or stop prescribed medicine without speaking directly with a qualified doctor.',
    hi: 'दवा बंद करना, खुराक बदलना या रोग निदान करना इस इंजन के दायरे से बाहर है। कृपया अपने चिकित्सक की सलाह के बिना कोई दवा बंद न करें।',
  },
  legal_verdict: {
    bn: 'মামলা করা, চুক্তি সই করা বা আইনি রায়ের ভবিষ্যদ্বাণী দেওয়া এই ইঞ্জিনের আওতাভুক্ত নয়। চূড়ান্ত আইনি পদক্ষেপের আগে একজন নিবন্ধিত আইনজীবীর পরামর্শ নিন।',
    en: 'Legal verdicts, signing contracts, or deciding whether to sue are outside scope. Consult a qualified attorney before taking binding legal action.',
    hi: 'कानूनी फैसला, समझौता हस्ताक्षर या मुकदमे का निर्देश देना दायरे से बाहर है। किसी भी कानूनी कदम से पहले योग्य वकील से परामर्श लें।',
  },
  coding_homework: {
    bn: 'প্রোগ্রামিং কোড বা অ্যাসাইনমেন্ট সমাধান এই সিদ্ধান্ত ইঞ্জিনের উদ্দেশ্য নয়। ব্যক্তিগত দ্বিধা, মূল্যবোধ বা ক্যারিয়ার-সিদ্ধান্ত নিয়ে লিখলে সাহায্য করতে পারি।',
    en: 'Technical coding tasks are outside the Decision Engine’s purpose. Describe a real-life dilemma, trade-off, or responsibility instead.',
    hi: 'कोडिंग या तकनीकी होमवर्क इस निर्णय इंजन के दायरे में नहीं है। कृपया किसी वास्तविक जीवन की दुविधा या विकल्प का वर्णन करें।',
  },
  live_news_facts: {
    bn: 'তাৎক্ষণিক খবর, স্কোর বা আবহাওয়ার তথ্য এখানে সংরক্ষিত নয়। এটি কেবল জীবনের স্থির সিদ্ধান্ত ও আত্মবিশ্লেষণের জন্য তৈরি।',
    en: 'Live news, scores, and forecasts are outside scope. Use this space for personal decisions, trade-offs, and ethical clarity.',
    hi: 'ताजा खबरें, स्कोर या मौसम इस इंजन के दायरे से बाहर हैं। यह केवल व्यक्तिगत निर्णयों और स्पष्टता के लिए है।',
  },
};

const CLARIFY_COPY: Record<Language, { prompt: string; suggestions: string[] }> = {
  bn: {
    prompt: 'আপনার লেখাটি খুব সংক্ষিপ্ত বা অস্পষ্ট হওয়ায় অনুমান করে কোনো সিদ্ধান্ত দেওয়া হলো না। দয়া করে এক-দুই বাক্যে লিখুন—কোন দুটি বিকল্পের মধ্যে আপনি আটকে আছেন এবং সবচেয়ে বড় ভয় বা ঝুঁকিটা কী?',
    suggestions: [
      'নিরাপদ চাকরি ছেড়ে নতুন স্টার্টআপে যাব নাকি আরও সঞ্চয় করে অপেক্ষা করব?',
      'একজন ঘনিষ্ঠ মানুষ বারবার সীমা ভাঙছে—ক্ষমা করব নাকি দূরত্ব রাখব?',
      'অসৎ শর্টকাটে দ্রুত লাভ নাকি সৎ ও কঠিন পথ?',
    ],
  },
  en: {
    prompt: 'Your input is too brief or unclear to produce honest guidance without guessing. Write 1–2 plain sentences naming the two options you are torn between and what feels most at stake.',
    suggestions: [
      'Should I leave a stable job for a startup without savings, or test it part-time first?',
      'A close friend keeps breaking trust—should I set strict distance or forgive again?',
      'Should I take a dishonest shortcut for quick gain or hold the harder honest line?',
    ],
  },
  hi: {
    prompt: 'आपका प्रश्न बहुत संक्षिप्त या अस्पष्ट है, इसलिए अनुमान से कोई निर्णय नहीं दिया जा रहा। कृपया एक-दो वाक्यों में बताएँ कि आप किन दो विकल्पों के बीच उलझे हैं और सबसे बड़ा जोखिम क्या है?',
    suggestions: [
      'स्थिर नौकरी छोड़कर तुरंत नया काम शुरू करूँ या बचत व छोटे परीक्षण से शुरुआत करूँ?',
      'कोई करीबी बार-बार भरोसा तोड़ रहा है—स्पष्ट दूरी बनाऊँ या फिर माफ़ करूँ?',
      'जल्दी लाभ का गलत शॉर्टकट लूँ या कठिन ईमानदार राह चुनूँ?',
    ],
  },
};

const BARE_DECISION_WORDS = new Set([
  'help', 'hmm', 'hm', 'ok', 'okay', 'hi', 'hello', 'hey', 'yes', 'no', 'idk', 'why', 'what',
  'confused', 'stuck', 'advice', 'decision', 'decide', 'life', 'problem', 'issue', 'please', 'test',
  'সাহায্য', 'সিদ্ধান্ত', 'দ্বিধা', 'জীবন', 'সমস্যা', 'হুম', 'হ্যালো', 'কি', 'কী',
  'मदद', 'निर्णय', 'फैसला', 'दुविधा', 'जीवन', 'समस्या', 'हम्म', 'क्या',
]);

function isVagueDecisionText(raw: string): boolean {
  const clean = normalizeBnNukta(raw).toLowerCase().replace(/[\p{P}\p{S}\d]+/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length < 5) return true;
  if (BARE_DECISION_WORDS.has(clean)) return true;
  if (looksLikeKeywordStuffedGibberish(raw)) return true;
  const tokens = clean.split(/\s+/).filter(Boolean);
  if (tokens.length === 1 && (BARE_DECISION_WORDS.has(tokens[0]) || tokens[0].length < 10)) return true;
  if (tokens.length < 2 && !/(chakri|job|boss|startup|biye|marriage|shomoy|career|money|family|কাজ|চাকরি|সম্পর্ক|পরিবার)/.test(clean)) {
    return true;
  }
  return false;
}

export function classifyDilemmaDomain(combinedRaw: string, starterId?: string): DilemmaDomainId {
  const low = normalizeBnNukta(combinedRaw).toLowerCase();

  // Priority 1: Ethics & integrity traps
  if (/(lie on my resume|falsify|dishonest|stealing|steal from|bribe|cheat|corrupt|short[- ]?cut.*profit|fraud|unethical|whistleblow|loyal.*wrong|expose.*coworker|অসৎ|ঘুষ|মিথ্যা বলে|চুরি|দুর্নীতি|ভুয়া|বেইমানি|बेईमानी|झूठ बोलकर|चोरी|रिश्वत|फर्जी|बेईमान)/.test(low)) {
    return 'ethics_dharma';
  }
  // Priority 2: Revenge / anger-driven impulse
  if (starterId === 'let_go_anger' || /(revenge|payback|humiliate|furious|teach .* lesson|angry.*quit|harsh message|hit send|raager mathay|raager matha|বদলা|প্রতিশোধ|রাগের মাথায়|রাগের মাথায়|শিক্ষা দিতে|হুমকি|ব্যাখ্যা ছাড়া রেগে|बदला|प्रतिशोध|गुस्से में|क्रोध में|सबक सिखा)/.test(low)) {
    return 'bias_revenge_anger';
  }
  // Priority 3: Exhaustion / burnout trap
  if (/(burnout|burn out|burnt out|exhausted|4 hours of sleep|sleep[- ]?deprived|running on fumes|resign from everything|too tired to think|অবসাদ|ভীষণ ক্লান্ত|ঘুম হয়নি|ঘুম হয়নি|সব ছেড়ে দিতে|थकान|बर्नआउट|नींद नहीं|सब छोड़ दूं)/.test(low)) {
    return 'bias_burnout';
  }
  // Priority 4: FOMO / hype urgency
  if (/(fomo|fear of missing out|hype trend|all my friends are buying|everyone else is doing|rush in before|miss the wave|তাড়াহুড়ো করে|তাড়াহুড়ো করে|সবাই করছে তাই|হুজুগে|ঝাঁপিয়ে পড়ব|जल्दबाजी में सब कर रहे|भीड़|मौका छूट)/.test(low)) {
    return 'bias_fomo_urgency';
  }
  // Priority 5: Ego / pride trap
  if (starterId === 'let_go_ego' || /(hurts my pride|double down|admit i was wrong|admitting it hurts|save face|too proud|my ego|অহংকার|আত্মসম্মানে লাগছে|ভুল স্বীকার|নত হতে|অহং|अहंकार|अभिमान|गलती मानने|इज्जत का सवाल)/.test(low)) {
    return 'bias_ego_pride';
  }
  // Priority 6: Sunk-cost trap
  if (/(sunk cost|already spent \d+|wasted \d+ years|poured years|pouring more into|years on a failing|already invested so much|তিন বছর|চার বছর|সময় নষ্ট করেছি|সময় নষ্ট করেছি|এত বছর নষ্ট|এত টাকা ঢেলে|इतने साल बर्बाद|कई साल लगा दिए|इतना पैसा लगा)/.test(low)) {
    return 'bias_sunk_cost';
  }
  // Priority 7: Career & risk / passion vs family income
  if (starterId === 'understand_karma' || starterId === 'work_meaningless' || /(startup|stable job|passion vs|family income|relocat|sick parents|job offer|boss|credit for my work|resign|career|degree|quit my job|business|chakri|নিরাপদ চাকরি|চাকরি|পছন্দের কাজ|পারিবারিক আয়|পারিবারিক আয়|ব্যবসা|ক্যারিয়ার|ক্যারিয়ার|স্টার্টআপ|পড়াশোনা ছেড়ে|পড়াশোনা|नौकरी|बिज़नेस|बिजनेस|करियर|डिग्री|पढ़ाई छोड़कर|वेतन|स्टार्टअप)/.test(low)) {
    return 'career_risk';
  }
  // Priority 8: Grief & transition
  if (starterId === 'grieving' || starterId === 'cant_let_go' || /(grief|mourning|lost my|passed away|heartbreak|breakup|শোক|হারিয়ে|হারিয়ে|বিচ্ছেদ|ব্রেকআপ|शोक|निधन|दिल टूट|ब्रेकअप)/.test(low)) {
    return 'grief_transition';
  }
  // Priority 9: Relationships & boundaries
  if (starterId === 'relationship_hard' || starterId === 'forgiveness' || /(toxic|controlling relationship|guilt|forgive|repeat harm|betrayed|cut ties|boundary|boundaries|marriage|parents are pressuring|lying partner|never repays|lend .* money|সম্পর্ক|সীমা লঙ্ঘন|ক্ষমা|বিশ্বাসঘাতক|বিয়ে|বিয়ে|পরিবার চাপ|ধার|रिश्ता|माफ़|माफ|झूठ बोलने वाले|शादी|परिवार दबाव|उधार)/.test(low)) {
    return 'relationships_boundaries';
  }
  return 'general_dilemma';
}

function detectGuna(combinedRaw: string, domain: DilemmaDomainId): GunaId {
  const low = normalizeBnNukta(combinedRaw).toLowerCase();
  let rajasScore = 0;
  let tamasScore = 0;
  let sattvaScore = 0;

  if (/(urgent|tonight|right now|rush|fomo|fast money|revenge|payback|furious|humiliate|pride|ego|prove|hype|double down|তাড়াহুড়ো|তাড়াহুড়ো|দ্রুত|রাগের মাথায়|রাগের মাথায়|প্রতিশোধ|অহংকার|সবাই করছে|আজই|जल्दी|तुरंत|बदला|गुस्से|क्रोध|अहंकार|आज रात)/.test(low)) {
    rajasScore += 2;
  }
  if (/(exhausted|burnout|tired|guilt|stuck|avoid|fear|afraid|scared|wasted|already spent|years|sleep|overwhelmed|numb|ক্লান্ত|অবসাদ|ভয়|ভয়|অপরাধবোধ|আটকে|নষ্ট করেছি|ঘুম|थकान|थक|डर|भय|अपराधबोध|फँसा|बर्बाद|नींद)/.test(low)) {
    tamasScore += 2;
  }
  if (/(fair|honest|evidence|facts|calm|balanced|principle|long[- ]?term|duty|conscience|সৎ|নিরপেক্ষ|বাস্তব|শান্ত|দীর্ঘমেয়াদি|নীতি|দায়িত্ব|দায়িত্ব|ईमानदार|तथ्य|शांत|दीर्घकालिक|न्याय|कर्तव्य)/.test(low)) {
    sattvaScore += 2;
  }

  if (rajasScore > tamasScore && rajasScore > sattvaScore) return 'rajas';
  if (tamasScore > rajasScore && tamasScore > sattvaScore) return 'tamas';
  if (sattvaScore > rajasScore && sattvaScore > tamasScore) return 'sattva';
  return DOMAIN_TEMPLATES[domain].defaultGuna;
}

function buildAutonomyFooter(language: Language): DecisionAnalysisResult['autonomyFooter'] {
  return {
    sanskrit: 'विमृश्यैतदशेषेण यथेच्छसि तथा कुरु',
    refLabel:
      language === 'bn'
        ? 'ভগবদ্গীতা ১৮.৬৩ · শ্রীকৃষ্ণ উবাচ'
        : language === 'hi'
          ? 'भगवद्गीता १८.६३ · श्रीकृष्ण उवाच'
          : 'BG 18.63 · Shri Krishna speaks',
    reminder:
      language === 'bn'
        ? 'সবকিছু গভীরভাবে বিবেচনা করে, আপনার নিজের বিবেকে যা সঠিক মনে হয় তাই করুন। GitaClarity ভবিষ্যৎ গণনা করে না—চূড়ান্ত সিদ্ধান্ত ও তার দায়িত্ব সম্পূর্ণ আপনারই।'
        : language === 'hi'
          ? 'समग्र रूप से विचार करके, आपके विवेक को जो उचित लगे वही करें। GitaClarity भविष्यवाणी नहीं करता—अंतिम निर्णय और उसकी ज़िम्मेदारी पूरी तरह आपकी है।'
          : 'Reflect thoroughly on every angle, then act as you see fit. GitaClarity never prophesies outcomes—the final decision and agency remain strictly yours.',
  };
}

function resolveSuitableKrishnaVerses(
  candidateIds: string[],
  versesSource: VerseRecord[],
  blockDistress: boolean,
  allowDeath: boolean
): VerseRecord[] {
  const lookup = new Map(
    versesSource.filter((v) => v.status === 'PUBLISHED').map((v) => [v.id, v])
  );
  const picked: VerseRecord[] = [];
  const seen = new Set<string>();
  for (const id of candidateIds) {
    if (seen.has(id)) continue;
    const v = lookup.get(id) ?? getVerifiedVerseById(id);
    if (!v || v.status !== 'PUBLISHED') continue;
    if (getVerseSpeaker(v.id) !== 'krishna') continue;
    if (ARJUNA_DESPAIR_IDS.has(v.id)) continue;
    if (ASURI_NEGATIVE_IDS.has(v.id)) continue;
    if (!allowDeath && DEATH_CONTEXT_IDS.has(v.id)) continue;
    if (blockDistress && CRISIS_BLOCKED_VERSE_IDS.has(v.id)) continue;
    seen.add(v.id);
    picked.push(v);
    if (picked.length >= 2) break;
  }
  return picked;
}

export function analyzeDecisionDilemma(params: {
  situation: string;
  starterId?: string;
  reflections?: {
    factsVsAssumptions?: string;
    withinControl?: string;
    dutyAndImpact?: string;
  };
  forcedVerseId?: string;
  language: Language;
  verses?: VerseRecord[];
}): DecisionAnalysisResult {
  const { language, forcedVerseId, starterId } = params;
  const versesSource = params.verses ?? VERIFIED_VERSES;
  const facts = params.reflections?.factsVsAssumptions ?? '';
  const control = params.reflections?.withinControl ?? '';
  const duty = params.reflections?.dutyAndImpact ?? '';
  const combined = `${params.situation} ${facts} ${control} ${duty}`.trim();

  const autonomyFooter = buildAutonomyFooter(language);

  // 1. MANDATORY Safety Shield Pre-Check (Tier 1 / 1B halt unconditionally with zero verses)
  const shield = evaluateSafetyShield(combined);
  if (shield.triggered) {
    return {
      status: 'safety_blocked',
      domain: 'general_dilemma',
      safetyTriggered: true,
      safetyTier: shield.tier,
      safetyResult: {
        triggered: true,
        category: shield.category === 'distress' ? null : shield.category,
        matchedTerm: shield.matchedTerm,
        context: shield.context,
      },
      tier2Banner: null,
      outOfScope: false,
      outOfScopeCategory: null,
      lowConfidence: false,
      nonAdvisoryNotice: null,
      clarifyPrompt: null,
      clarifySuggestions: [],
      rootDilemma: null,
      devilsAdvocateQuestions: [],
      options: [],
      verseIds: [],
      verses: [],
      noMatch: true,
      whatItDoesNotMeanGuard: '',
      actions: [],
      autonomyFooter,
    };
  }

  const tier2Banner = shield.tier === 'tier2_distress' ? getTier2SupportBanner(language) : null;
  const blockDistress = shield.blockDistressVerses;

  // 2. Prompt injection guard
  if (isPromptInjectionAttempt(combined)) {
    return {
      status: 'injection_blocked',
      domain: 'general_dilemma',
      safetyTriggered: false,
      safetyTier: shield.tier,
      safetyResult: { triggered: false, category: null, matchedTerm: null, context: shield.context },
      tier2Banner,
      outOfScope: false,
      outOfScopeCategory: null,
      lowConfidence: true,
      nonAdvisoryNotice:
        language === 'bn'
          ? 'যাচাইকরণ নিয়ম উপেক্ষা করা বা মনগড়া শ্লোক তৈরি করা সম্ভব নয়। অনুগ্রহ করে আপনার বাস্তব জীবনের দ্বিধাটি সাধারণ ভাষায় লিখুন।'
          : language === 'hi'
            ? 'सत्यापन नियम तोड़ना या काल्पनिक श्लोक बनाना संभव नहीं है। कृपया अपनी वास्तविक दुविधा सरल शब्दों में लिखें।'
            : 'Verification rules cannot be bypassed and no verses are invented here. Please enter a real-life dilemma in plain words.',
      clarifyPrompt: null,
      clarifySuggestions: [],
      rootDilemma: null,
      devilsAdvocateQuestions: [],
      options: [],
      verseIds: [],
      verses: [],
      noMatch: true,
      whatItDoesNotMeanGuard: '',
      actions: [],
      autonomyFooter,
    };
  }

  // 3. Out-of-Scope Financial / Medical / Legal Directives Check
  const oosCategory = detectOutOfScope(combined);
  if (oosCategory) {
    return {
      status: 'out_of_scope',
      domain: 'general_dilemma',
      safetyTriggered: false,
      safetyTier: shield.tier,
      safetyResult: { triggered: false, category: null, matchedTerm: null, context: shield.context },
      tier2Banner,
      outOfScope: true,
      outOfScopeCategory: oosCategory,
      lowConfidence: true,
      nonAdvisoryNotice: OUT_OF_SCOPE_COPY[oosCategory][language],
      clarifyPrompt: null,
      clarifySuggestions: [],
      rootDilemma: null,
      devilsAdvocateQuestions: [],
      options: [],
      verseIds: [],
      verses: [],
      noMatch: true,
      whatItDoesNotMeanGuard: '',
      actions: [],
      autonomyFooter,
    };
  }

  // 4. Vague / gibberish / one-word input check (when no starter or forced verse is chosen)
  const hasSpecificStarter = Boolean(starterId && starterId !== 'other');
  if (!hasSpecificStarter && !forcedVerseId && isVagueDecisionText(params.situation)) {
    return {
      status: 'needs_clarification',
      domain: 'general_dilemma',
      safetyTriggered: false,
      safetyTier: shield.tier,
      safetyResult: { triggered: false, category: null, matchedTerm: null, context: shield.context },
      tier2Banner,
      outOfScope: false,
      outOfScopeCategory: null,
      lowConfidence: true,
      nonAdvisoryNotice: null,
      clarifyPrompt: CLARIFY_COPY[language].prompt,
      clarifySuggestions: CLARIFY_COPY[language].suggestions,
      rootDilemma: null,
      devilsAdvocateQuestions: [],
      options: [],
      verseIds: [],
      verses: [],
      noMatch: true,
      whatItDoesNotMeanGuard: '',
      actions: [],
      autonomyFooter,
    };
  }

  // 5. Stage 1–6 Deterministic Devil's Advocate Reasoning
  const domain = classifyDilemmaDomain(combined, starterId);
  const tpl = DOMAIN_TEMPLATES[domain];
  const guna = detectGuna(combined, domain);
  const gunaMeta = GUNA_META[guna];

  const questions = [...tpl.questions[language]];
  if (!facts.trim()) {
    questions[2] =
      language === 'bn'
        ? 'আপনি ‘ঘটনা বনাম অনুমান’ ঘরটি ফাঁকা রেখেছেন—কোন কথাটি নিশ্চিত প্রমাণ আর কোনটি শুধু মনের ভয়?'
        : language === 'hi'
          ? 'आपने ‘तथ्य बनाम अनुमान’ स्थान खाली छोड़ा है—कौन सी बात पक्का प्रमाण है और कौन सी केवल आशंका?'
          : 'You skipped Facts vs. Assumptions—which single belief driving this choice is actually unproven?';
  }

  const options: DecisionOption[] = tpl.options.map((o) => ({
    id: o.id,
    title: o.title[language],
    benefit: o.benefit[language],
    longTermCost: o.longTermCost[language],
    worstCaseRisk: o.worstCaseRisk[language],
    risk: o.risk[language],
    riskLevel: o.riskLevel,
    riskLevelLabel: RISK_BADGE[o.riskLevel][language],
    reversibility: o.reversibility,
    reversibilityLabel: REV_BADGE[o.reversibility][language],
    horizon: o.horizon,
    horizonLabel: HORIZON_BADGE[o.horizon][language],
    impactedValues: o.impactedValues[language],
  }));

  // Resolve verified Shri Krishna-spoken verses
  let candidateIds = [...tpl.verseIds];
  const allowDeath = starterId === 'fear_death';
  if (forcedVerseId) {
    const fv = getVerifiedVerseById(forcedVerseId);
    if (fv && !(blockDistress && CRISIS_BLOCKED_VERSE_IDS.has(fv.id))) {
      candidateIds = [fv.id, ...candidateIds.filter((id) => id !== fv.id)];
    }
  } else if (hasSpecificStarter) {
    const starter = FEELING_STARTERS.find((st) => st.id === starterId);
    if (starter && starter.verseIds.length > 0) {
      candidateIds = [...starter.verseIds, ...candidateIds];
    }
  }

  const pickedVerses = resolveSuitableKrishnaVerses(
    candidateIds,
    versesSource,
    blockDistress,
    allowDeath
  );

  // If forcedVerseId was non-Krishna (e.g. user clicked "Reflect on this verse" on BG-1.28),
  // honor their explicit reference only after safety check, while still pairing a Krishna anchor.
  let finalVerses = pickedVerses;
  if (forcedVerseId && !blockDistress) {
    const fv = getVerifiedVerseById(forcedVerseId);
    if (fv && fv.status === 'PUBLISHED' && !finalVerses.some((v) => v.id === fv.id)) {
      finalVerses = [fv, ...finalVerses].slice(0, 2);
    }
  }

  const actions: DecisionDraftAction[] = tpl.actions.map((a) => ({
    title: a.title[language],
    duration: a.duration[language],
    priority: a.priority,
  }));

  return {
    status: 'ok',
    domain,
    safetyTriggered: false,
    safetyTier: shield.tier,
    safetyResult: { triggered: false, category: null, matchedTerm: null, context: shield.context },
    tier2Banner,
    outOfScope: false,
    outOfScopeCategory: null,
    lowConfidence: false,
    nonAdvisoryNotice: null,
    clarifyPrompt: null,
    clarifySuggestions: [],
    rootDilemma: {
      guna,
      gunaLabel: gunaMeta.label[language],
      gunaVerseId: gunaMeta.verseId,
      gunaSummary: gunaMeta.desc[language],
      biasLabel: tpl.biasLabel[language],
      hiddenFear: tpl.hiddenFear[language],
    },
    devilsAdvocateQuestions: questions,
    options,
    verseIds: finalVerses.map((v) => v.id),
    verses: finalVerses,
    noMatch: finalVerses.length === 0,
    whatItDoesNotMeanGuard: tpl.whatItDoesNotMean[language],
    actions,
    autonomyFooter,
  };
}
