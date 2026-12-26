/**
 * GitaClarity AI — Devil's Advocate, Source Separation & 6-Step Mon-Tripti Reasoning Engine.
 * Zero external AI APIs: 100% deterministic, evidence-bounded critical reasoning in BN / EN / HI.
 *
 * Guarantees:
 *  - Never manufactures fake objections, fake percentages, or fake certainty.
 *  - Strictly separates 5 knowledge domains (canonical text vs tradition vs commentary vs modern vs historical).
 *  - Distinguishes verified direct speech from interpretation and reasoned application.
 */

import type { SupportedLang } from './concepts';
import type { ArchetypeId, EmotionId, FollowUpIntent, InterpretationLens } from './discourseTemplates';
import { SPEAKER_LABELS, type VerseSpeaker } from './speakers';
import { normalizeBnNukta } from './textNormalize';

export type SourceDomain =
  | 'gita_canonical'
  | 'puranic_tradition'
  | 'traditional_commentary'
  | 'modern_interpretation'
  | 'historical_or_academic_research';

export const SOURCE_DOMAIN_LABELS: Record<SourceDomain, Record<SupportedLang, string>> = {
  gita_canonical: {
    bn: 'মূল ভগবদ্গীতা (৭০০ শ্লোক)',
    en: 'Canonical Bhagavad Gita (700 verses)',
    hi: 'मूल भगवद्गीता (700 श्लोक)',
  },
  puranic_tradition: {
    bn: 'পুরাণ ও মহাভারতীয় ঐতিহ্য (গীতার শ্লোকে সরাসরি নেই)',
    en: 'Puranic & Mahabharata tradition (not directly in the Gita)',
    hi: 'पुराण एवं महाभारत परंपरा (गीता में सीधे नहीं)',
  },
  traditional_commentary: {
    bn: 'ঐতিহ্যবাহী ভাষ্য ও ব্যাখ্যা',
    en: 'Traditional commentary (interpretive)',
    hi: 'पारंपरिक भाष्य एवं व्याख्या',
  },
  modern_interpretation: {
    bn: 'আধুনিক জীবনে প্রয়োগ ও ব্যাখ্যা',
    en: 'Modern interpretation & application',
    hi: 'आधुनिक व्याख्या एवं जीवन प्रयोग',
  },
  historical_or_academic_research: {
    bn: 'ঐতিহাসিক ও গবেষণামূলক প্রেক্ষাপট',
    en: 'Historical & academic context',
    hi: 'ऐतिहासिक एवं शोध संदर्भ',
  },
};

export type EpistemicJudgment =
  | 'strongly_supported'
  | 'reasonably_supported'
  | 'partially_supported'
  | 'interpretive_disputed'
  | 'insufficient_evidence'
  | 'contradicted_by_evidence';

export const JUDGMENT_LABELS: Record<EpistemicJudgment, Record<SupportedLang, string>> = {
  strongly_supported: {
    bn: 'দৃঢ়ভাবে সমর্থিত (সরাসরি শ্লোকভিত্তিক)',
    en: 'Strongly supported',
    hi: 'दृढ़ रूप से समर्थित',
  },
  reasonably_supported: {
    bn: 'যুক্তিসঙ্গতভাবে সমর্থিত',
    en: 'Reasonably supported',
    hi: 'तर्कसंगत रूप से समर्थित',
  },
  partially_supported: {
    bn: 'আংশিকভাবে সমর্থিত',
    en: 'Partially supported',
    hi: 'आंशिक रूप से समर्थित',
  },
  interpretive_disputed: {
    bn: 'ব্যাখ্যাসাপেক্ষ / মতভেদপূর্ণ',
    en: 'Interpretive / disputed',
    hi: 'व्याख्यात्मक / मतभेदपूर्ण',
  },
  insufficient_evidence: {
    bn: 'পর্যাপ্ত প্রমাণ নেই',
    en: 'Insufficient evidence',
    hi: 'पर्याप्त प्रमाण नहीं',
  },
  contradicted_by_evidence: {
    bn: 'প্রামাণিক তথ্যের বিরোধী',
    en: 'Contradicted by available evidence',
    hi: 'उपलब्ध प्रमाणों के विपरीत',
  },
};

export type CognitiveBiasId =
  | 'confirmation_bias'
  | 'emotional_reasoning'
  | 'false_dilemma'
  | 'overgeneralization'
  | 'survivorship_bias'
  | 'motivated_reasoning'
  | 'misleading_analogy'
  | 'unsupported_causal_claim';

export const BIAS_LABELS: Record<CognitiveBiasId, Record<SupportedLang, string>> = {
  confirmation_bias: {
    bn: 'নিজের মতের পক্ষের প্রমাণ খোঁজার প্রবণতা',
    en: 'Confirmation bias',
    hi: 'अपने पक्ष के प्रमाण खोजने की प्रवृत्ति',
  },
  emotional_reasoning: {
    bn: 'তীব্র অনুভূতিকেই একমাত্র সত্য মনে করা',
    en: 'Emotional reasoning',
    hi: 'तीव्र भावना को ही पूर्ण सत्य मान लेना',
  },
  false_dilemma: {
    bn: 'কেবল দুটি চরম পথ আছে বলে ধরে নেওয়া',
    en: 'False dilemma',
    hi: 'केवल दो ही विकल्प होने की धारणा',
  },
  overgeneralization: {
    bn: 'একটি ঘটনা থেকে সবকিছুর বিচার করা',
    en: 'Overgeneralization',
    hi: 'एक घटना से सामान्य निष्कर्ष निकालना',
  },
  survivorship_bias: {
    bn: 'কেবল সফল উদাহরণ দেখে সিদ্ধান্ত নেওয়া',
    en: 'Survivorship bias',
    hi: 'केवल सफल उदाहरण देखकर निर्णय लेना',
  },
  motivated_reasoning: {
    bn: 'আকাঙ্ক্ষিত সিদ্ধান্তকে সমর্থন করার যুক্তি তৈরি',
    en: 'Motivated reasoning',
    hi: 'मनचाहे निष्कर्ष को सही ठहराने वाला तर्क',
  },
  misleading_analogy: {
    bn: 'ভ্রান্ত বা অসম্পূর্ণ উপমা ব্যবহার',
    en: 'Misleading analogy',
    hi: 'भ्रामक या अधूरी उपमा',
  },
  unsupported_causal_claim: {
    bn: 'অপ্রমাণিত কারণ-ফল সম্পর্ক টানা',
    en: 'Unsupported causal claim',
    hi: 'अप्रमाणित कार्य-कारण दावा',
  },
};

export interface DevilsAdvocateAnalysis {
  judgment: EpistemicJudgment;
  judgmentLabel: string;
  assumptions: string[];
  counterarguments: string[];
  biases: Array<{ id: CognitiveBiasId; label: string; note: string }>;
  interpretations: {
    textualMeaning: string;
    traditionalCommentary: string;
    modernInterpretation: string;
    reasonedApplication: string;
  };
  certaintyBoundary: {
    certain: string;
    interpretive: string;
  };
  limitations: string;
}

export interface MonTriptiStep {
  step: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  summary: string;
}

export interface VerseSummaryForDA {
  id: string;
  chapter: number;
  verse: number;
  speaker: VerseSpeaker;
  meaning: string;
  context: string;
  whatItDoesNotMean: string;
  interpretations: {
    modern: string;
    advaita: string;
    bhakti: string;
  };
}

function detectBiases(rawQuery: string, lang: SupportedLang): DevilsAdvocateAnalysis['biases'] {
  const low = normalizeBnNukta(rawQuery).toLowerCase();
  const out: DevilsAdvocateAnalysis['biases'] = [];
  const add = (id: CognitiveBiasId, note: Record<SupportedLang, string>) => {
    out.push({ id, label: BIAS_LABELS[id][lang], note: note[lang] });
  };

  if (/(prove.*(right|always)|justif(y|ies)|supports my|প্রমাণ কর.*ঠিক|আমাকে সমর্থন|साबित कर.*सही)/.test(low)) {
    add('confirmation_bias', {
      bn: 'নিজের সিদ্ধান্তকে আগে ঠিক ধরে নিয়ে শুধু সমর্থনকারী শ্লোক খুঁজলে পুরো গীতার ভারসাম্য আড়াল হয়ে যেতে পারে।',
      en: 'Starting from a desired conclusion and searching only for supporting verses can hide passages that challenge it.',
      hi: 'पहले से निष्कर्ष मानकर केवल समर्थन वाले श्लोक खोजने से गीता का संतुलित दृष्टिकोण छूट सकता है।',
    });
  }
  if (/(always fail|never work|everything is ruined|nothing matters|সব শেষ|কখনোই পারব না|সবাই খারাপ|हमेशा हार|कभी नहीं होगा|सब बर्बाद)/.test(low)) {
    add('overgeneralization', {
      bn: 'একটি বা কয়েকটি কঠিন অভিজ্ঞতা থেকে পুরো ভবিষ্যৎ বা সব মানুষের সম্পর্কে স্থায়ী রায় দেওয়া বাস্তবসম্মত নয়।',
      en: 'Drawing permanent conclusions about your whole future or everyone around you from one or a few painful events overstates the evidence.',
      hi: 'एक या कुछ कठिन अनुभवों से पूरे भविष्य या सभी लोगों के बारे में स्थायी निष्कर्ष निकालना प्रमाण से आगे जाना है।',
    });
  }
  if (/(either .* or |only two choices|all or nothing|হয় .* নয়তো|একমাত্র পথ|দুটোর একটা|या तो .* या|केवल यही रास्ता)/.test(low)) {
    add('false_dilemma', {
      bn: 'অনেক সময় মনে হয় মাত্র দুটি চরম পথ খোলা আছে, কিন্তু ধৈর্য ধরে দেখলে মাঝামাঝি বা ধাপে-ধাপে নেওয়ার মতো বিকল্প থাকে।',
      en: 'Pressure often frames decisions as two stark extremes, when staged or middle-ground choices may also exist.',
      hi: 'दबाव में अक्सर केवल दो चरम विकल्प दिखते हैं, जबकि संतुलित या चरणबद्ध विकल्प भी संभव होते हैं।',
    });
  }
  if (/(i feel .* so i am|feels hopeless .* must be|মনে হচ্ছে .* মানেই|অনুভব করছি .* তাই সত্য|महसूस हो रहा .* इसलिए सच)/.test(low)) {
    add('emotional_reasoning', {
      bn: 'কষ্ট বা ভয়ের অনুভূতিটা সত্যি, কিন্তু তীব্র আবেগ সব সময় ভবিষ্যৎ বা নিজের যোগ্যতার নির্ভুল প্রমাণ নয়।',
      en: 'The feeling itself is genuinely painful, yet intense emotion does not automatically prove a permanent fact about your worth or future.',
      hi: 'भावनात्मक पीड़ा वास्तविक है, पर तीव्र भावना स्वतः ही आपके भविष्य या योग्यता का स्थायी प्रमाण नहीं बन जाती।',
    });
  }
  if (/(revenge|payback|crush my|destroy my|প্রতিশোধ|বদলা|बदला|प्रतिशोध)/.test(low)) {
    add('motivated_reasoning', {
      bn: 'আঘাতের পর ক্ষোভকে ন্যায়সঙ্গত মনে হতে পারে; তাই প্রতিশোধ ও আত্মরক্ষামূলক ন্যায়সঙ্গত সীমার মধ্যে পার্থক্য করা জরুরি।',
      en: 'After betrayal or hurt, payback can feel morally obvious; separating protective boundaries from revenge prevents deeper harm.',
      hi: 'चोट के बाद प्रतिशोध उचित लग सकता है; इसलिए आत्मरक्षा की सीमा और बदले की भावना में अंतर करना आवश्यक है।',
    });
  }
  if (/(karma .* because|deserved this|deserve pain|পাপের ফল|কর্মফল বলেই|কর্মের শাস্তি|कर्मों की सजा|पाप का फल)/.test(low)) {
    add('unsupported_causal_claim', {
      bn: 'ব্যক্তিগত কষ্ট বা অবিচারকে নিশ্চিতভাবে কোনো নির্দিষ্ট পূর্বকর্মের ফল বলে দাবি করার প্রমাণ মানুষের কাছে নেই—এতে সহমর্মিতা ক্ষতিগ্রস্ত হয়।',
      en: 'Claiming someone’s current suffering is definitely caused by a specific past deed goes beyond verifiable evidence and harms compassion.',
      hi: 'किसी की वर्तमान पीड़ा को निश्चित रूप से किसी विशेष पूर्वकर्म का फल मानना अप्रमाणित है और करुणा को कम करता है।',
    });
  }
  if (/(became rich|succeeded easily|shortcut|everyone who tries succeeds|সফল হয়ে গেল তাই|সবাই বড়লোক|शॉर्टकट)/.test(low)) {
    add('survivorship_bias', {
      bn: 'কেবল সফল কয়েকটি গল্প দেখে ঝুঁকি বিচার করলে বহু নীরব ব্যর্থতা ও কঠিন বাস্তবতা আড়ালে থেকে যায়।',
      en: 'Looking only at visible success stories ignores silent failures and differing starting conditions.',
      hi: 'केवल कुछ सफल उदाहरण देखने से अनदेखी चुनौतियाँ और असफलताएँ छूट जाती हैं।',
    });
  }
  return out;
}

function detectAssumptions(
  rawQuery: string,
  lang: SupportedLang,
  opts: { speakerMismatchNote?: string | null; forcedPremise?: string | null }
): string[] {
  const low = normalizeBnNukta(rawQuery).toLowerCase();
  const out: string[] = [];

  if (opts.speakerMismatchNote) out.push(opts.speakerMismatchNote);
  if (opts.forcedPremise) out.push(opts.forcedPremise);

  if (/(fate|destiny|ভাগ্য|কপাল|किस्मत|भाग्य)/.test(low) && /(effort|work|পরিশ্রম|চেষ্টা|मेहनत|प्रयास)/.test(low)) {
    out.push(
      lang === 'bn'
        ? 'প্রশ্নে ধরে নেওয়া হচ্ছে যে সবকিছু ভাগ্যে নির্ধারিত থাকলে মানুষের চেষ্টা ও নির্বাচনের কোনো ভূমিকা নেই।'
        : lang === 'hi'
          ? 'यह धारणा दिखती है कि यदि सब भाग्य से तय है तो मनुष्य के प्रयास का कोई अर्थ नहीं।'
          : 'The question assumes that if external circumstances are fixed, human effort and choice have zero real effect.'
    );
  }
  if (/(detachment|অনাসক্তি|বৈরাগ্য|वैराग्य|अनासक्ति)/.test(low) && /(love|family|care|ভালোবাসা|পরিবার|মায়া|प्रेम|परिवार)/.test(low)) {
    out.push(
      lang === 'bn'
        ? 'এখানে অনাসক্তিকে ভালোবাসা বা যত্ন ত্যাগ করার সমার্থক হিসেবে ধরে নেওয়া হচ্ছে।'
        : lang === 'hi'
          ? 'यहाँ अनासक्ति को प्रेम और परिवार की देखभाल छोड़ने के बराबर मान लिया गया है।'
          : 'The question equates detachment with emotional coldness or abandoning love and care.'
    );
  }
  if (/(never fail|guarantee|100%|confirm success|নিশ্চিত সাফল্য|গ্যারান্টি|पक्की सफलता)/.test(low)) {
    out.push(
      lang === 'bn'
        ? 'বাস্তব জীবনে বা গীতায় কোনো একক প্রচেষ্টা বা শ্লোক থেকে ফলের শতভাগ গ্যারান্টি ধরে নেওয়া প্রমাণসিদ্ধ নয়।'
        : lang === 'hi'
          ? 'किसी भी प्रयास या श्लोक से परिणाम की शत-प्रतिशत गारंटी मान लेना यथार्थ के अनुकूल नहीं।'
          : 'Assuming guaranteed outcomes from effort or a verse goes beyond both practical reality and the text.'
    );
  }
  if (/(always|every time|must always|সব সময় ঠিক|কখনোই নয়|सदैव सही)/.test(low)) {
    out.push(
      lang === 'bn'
        ? 'কোনো জটিল নৈতিক পরিস্থিতিকে একক নিয়মে (‘সব সময়’) বাঁধার চেষ্টা করা হচ্ছে, যেখানে প্রেক্ষাপট গুরুত্বপূর্ণ।'
        : lang === 'hi'
          ? 'एक जटिल परिस्थिति को हर स्थिति में लागू एक ही नियम (‘सदैव’) में बाँधने की धारणा दिखती है।'
          : 'The question frames a nuanced situation as an absolute rule without room for context.'
    );
  }
  return out;
}

function buildCounterarguments(
  primary: VerseSummaryForDA | null,
  archetype: ArchetypeId,
  emotion: EmotionId,
  lang: SupportedLang,
  customCounter?: string | null
): string[] {
  const counters: string[] = [];
  if (customCounter) counters.push(customCounter);

  // Tailored, genuinely strong counterarguments (never weak strawmen)
  if (archetype === 'outcome_fear' || emotion === 'anxiety_fear') {
    counters.push(
      lang === 'bn'
        ? 'ফলাফলের প্রতি অতিরিক্ত আসক্তি কমানো মানে লক্ষ্যহীন হওয়া নয়। বাস্তব পরিকল্পনায় ঝুঁকি, বাজেট, সময়সীমা ও বিকল্প পথ (Plan B) ঠিক করা জরুরি—শুধু ‘সব ছেড়ে দিলাম’ বললে দায়িত্ব এড়ানো হয়ে যায়।'
        : lang === 'hi'
          ? 'परिणाम की चिंता कम करने का अर्थ लक्ष्यहीन होना नहीं है। व्यावहारिक योजना, जोखिम आकलन और विकल्प (Plan B) आवश्यक हैं—बिना योजना के आगे बढ़ना लापरवाही हो सकती है।'
          : 'Letting go of anxious clinging to outcomes does not replace concrete planning, risk checks, or a fallback plan. Treating detachment as indifference to consequences can create avoidable harm.'
    );
  } else if (archetype === 'heartbreak_grief' || emotion === 'grief_loss') {
    counters.push(
      lang === 'bn'
        ? 'ক্ষণস্থায়িত্বের দর্শন দ্রুত শুনলে কারও কারও মনে হতে পারে বেদনাটাকে চেপে যেতে বলা হচ্ছে। সুস্থ শোক পালনের জন্য সময়, বিশ্বস্ত মানুষের সঙ্গ ও অনুভূতিকে স্বীকার করা সমান গুরুত্বপূর্ণ।'
        : lang === 'hi'
          ? 'अनित्यता का दर्शन यदि जल्दबाजी में दिया जाए तो वह भावनाओं को दबाने जैसा लग सकता है। स्वस्थ रूप से उबरने के लिए समय, सहानुभूति और अपनों का साथ भी आवश्यक है।'
          : 'Philosophical reminders of impermanence can feel dismissive if used to rush grief. Healthy healing also needs honest mourning, time, and supportive human connection.'
    );
  } else if (archetype === 'anger_cooling' || emotion === 'anger_hurt' || emotion === 'betrayal_hurt') {
    counters.push(
      lang === 'bn'
        ? 'ক্রোধ সংযম করার অর্থ অন্যায় বা অসম্মান চুপচাপ মেনে নেওয়া নয়। শান্ত থাকার পর স্পষ্ট সীমা নির্ধারণ করা, ন্যায্য প্রতিবাদ করা বা প্রয়োজনে নিরাপদ দূরত্ব বজায় রাখা জরুরি হতে পারে।'
        : lang === 'hi'
          ? 'क्रोध शांत करने का अर्थ अन्याय या अपमान को चुपचाप सहना नहीं है। शांत मन से स्पष्ट सीमा तय करना, उचित विरोध करना या सुरक्षित दूरी बनाना भी आवश्यक हो सकता है।'
          : 'Restraining reactive anger does not mean tolerating injustice, disrespect, or repeated harm. Calm firmness, clear boundaries, or safe distance may still be necessary.'
    );
  } else if (archetype === 'career_confusion' || emotion === 'confusion_dilemma') {
    counters.push(
      lang === 'bn'
        ? 'কেবল ‘স্বধর্ম’ বা মনের টান দেখে বড় সিদ্ধান্ত নেওয়া সব সময় যথেষ্ট নয়। আর্থিক নিরাপত্তা, পারিবারিক দায়িত্ব, দক্ষতার বাস্তব যাচাই ও ছোট পরীক্ষামূলক পদক্ষেপও সমানভাবে বিচার করা উচিত।'
        : lang === 'hi'
          ? 'केवल रुचि या ‘स्वधर्म’ के आधार पर बड़ा निर्णय लेना हमेशा पर्याप्त नहीं होता। आर्थिक स्थिरता, पारिवारिक दायित्व और कौशल का यथार्थ परीक्षण भी जरूरी है।'
          : 'Following inner calling or duty alone is rarely enough for major life choices; financial stability, family responsibilities, real skill feedback, and small reversible tests matter too.'
    );
  } else if (archetype === 'self_doubt_failure' || emotion === 'self_doubt_failure') {
    counters.push(
      lang === 'bn'
        ? 'আত্মসমালোচনা কমানোর অর্থ নিজের দুর্বলতা বা প্রস্তুতির ঘাটতি না দেখা নয়। ব্যর্থতার পর সহমর্মিতার পাশাপাশি সৎভাবে কাজের পদ্ধতি বদলানো ও বাস্তব ফিডব্যাক নেওয়া দরকার।'
        : lang === 'hi'
          ? 'स्वयं के प्रति दया रखने का अर्थ तैयारी की कमियों से मुँह मोड़ना नहीं है। करुणा के साथ-साथ रणनीति में ईमानदार सुधार और प्रतिक्रिया लेना भी आवश्यक है।'
          : 'Self-compassion should not replace honest review of preparation gaps or study/work methods. Real growth pairs kindness toward yourself with specific corrective feedback.'
    );
  } else if (primary && primary.whatItDoesNotMean) {
    counters.push(
      lang === 'bn'
        ? `এই শ্লোকের ভুল বা অতি-সরলীকৃত ব্যবহারের ঝুঁকি রয়েছে: ${primary.whatItDoesNotMean}`
        : lang === 'hi'
          ? `इस श्लोक के अति-सरल या गलत प्रयोग का जोखिम रहता है: ${primary.whatItDoesNotMean}`
          : `There is a real risk of misapplying this verse if read without nuance: ${primary.whatItDoesNotMean}`
    );
  }

  return counters;
}

export function buildDevilsAdvocateAnalysis(params: {
  question: string;
  lang: SupportedLang;
  lens: InterpretationLens;
  archetype: ArchetypeId;
  emotion: EmotionId;
  primary: VerseSummaryForDA | null;
  explicitRefCount: number;
  isFactual: boolean;
  hasStrongMatch: boolean;
  overrideJudgment?: EpistemicJudgment;
  speakerMismatchNote?: string | null;
  forcedPremise?: string | null;
  customCounter?: string | null;
  sourceDomain?: SourceDomain;
}): DevilsAdvocateAnalysis {
  const { lang, primary } = params;
  const assumptions = detectAssumptions(params.question, lang, {
    speakerMismatchNote: params.speakerMismatchNote,
    forcedPremise: params.forcedPremise,
  });
  const biases = detectBiases(params.question, lang);
  const counterarguments = buildCounterarguments(
    primary,
    params.archetype,
    params.emotion,
    lang,
    params.customCounter
  );

  // Determine honest epistemic judgment — never manufacture certainty
  let judgment: EpistemicJudgment;
  if (params.overrideJudgment) {
    judgment = params.overrideJudgment;
  } else if (!primary && !params.isFactual) {
    judgment = 'insufficient_evidence';
  } else if (params.sourceDomain === 'puranic_tradition' || params.sourceDomain === 'historical_or_academic_research') {
    judgment = 'interpretive_disputed';
  } else if (params.isFactual && primary) {
    judgment = 'strongly_supported';
  } else if (params.explicitRefCount > 0 && primary) {
    judgment = 'strongly_supported';
  } else if (params.hasStrongMatch && primary) {
    judgment = params.lens === 'modern' ? 'reasonably_supported' : 'partially_supported';
  } else {
    judgment = 'partially_supported';
  }

  const spLabel = primary ? SPEAKER_LABELS[primary.speaker][lang] : '';
  const refTag = primary ? `BG ${primary.chapter}.${primary.verse}` : '';

  const textualMeaning = primary
    ? lang === 'bn'
      ? `${refTag} (${spLabel}): “${primary.meaning}” — এটি সরাসরি যাচাইকৃত অনুবাদ (মূল সংস্কৃত নয়, তবে শ্লোকের মূল ভাবের অনুসারী)।`
      : lang === 'hi'
        ? `${refTag} (${spLabel}): “${primary.meaning}” — यह सीधे श्लोक का सत्यापित अनुवाद है।`
        : `${refTag} (${spLabel}): “${primary.meaning}” — verified translation of the passage (distinct from commentary).`
    : lang === 'bn'
      ? 'এই প্রশ্নের জন্য কোনো সরাসরি যাচাইকৃত গীতা-শ্লোক পাওয়া যায়নি।'
      : lang === 'hi'
        ? 'इस प्रश्न के लिए कोई सीधा सत्यापित गीता-श्लोक उपलब्ध नहीं है।'
        : 'No direct verified Gita verse matched this specific claim.';

  const traditionalCommentary = primary
    ? lang === 'bn'
      ? `ব্যাখ্যাগত ধারা (মূল সংস্কৃতের সমার্থক নয়): অদ্বৈত দৃষ্টিতে — ${primary.interpretations.advaita} | ভক্তি দৃষ্টিতে — ${primary.interpretations.bhakti}`
      : lang === 'hi'
        ? `व्याख्यात्मक परंपरा (मूल पाठ नहीं): अद्वैत दृष्टि — ${primary.interpretations.advaita} | भक्ति दृष्टि — ${primary.interpretations.bhakti}`
        : `Interpretive traditions (not literal Sanskrit text): Advaita lens — ${primary.interpretations.advaita} | Bhakti lens — ${primary.interpretations.bhakti}`
    : lang === 'bn'
      ? 'মূল শ্লোক না থাকায় কোনো ঐতিহ্যবাহী ভাষ্য দাবি করা হয়নি।'
      : lang === 'hi'
        ? 'मूल श्लोक के अभाव में कोई पारंपरिक भाष्य प्रस्तुत नहीं किया गया है।'
        : 'No traditional commentary is asserted without a verified base verse.';

  const modernInterpretation = primary
    ? lang === 'bn'
      ? `আধুনিক ব্যাখ্যা (বিচারসাপেক্ষ প্রয়োগ): ${primary.interpretations.modern}`
      : lang === 'hi'
        ? `आधुनिक व्याख्या (विचारणीय प्रयोग): ${primary.interpretations.modern}`
        : `Modern interpretation (reasoned reading): ${primary.interpretations.modern}`
    : lang === 'bn'
      ? 'প্রমাণের অভাবে আধুনিক প্রয়োগ স্থগিত রাখা হয়েছে।'
      : lang === 'hi'
        ? 'प्रमाण के अभाव में आधुनिक प्रयोग रोक दिया गया है।'
        : 'Modern application is withheld where supporting text is missing.';

  const reasonedApplication = primary
    ? lang === 'bn'
      ? 'গীতার মূল নীতিকে নিজের বাস্তব পরিস্থিতি, দায়িত্ব, আর্থিক-পারিবারিক বাস্তবতা ও নৈতিক সীমার সাথে মিলিয়ে প্রয়োগ করুন; কোনো শ্লোককে অন্ধ নিয়ম বানাবেন না।'
      : lang === 'hi'
        ? 'गीता के सिद्धांत को अपनी वास्तविक परिस्थिति, दायित्व और नैतिक सीमाओं के साथ परखकर अपनाएँ; किसी श्लोक को अंधा नियम न बनाएँ।'
        : 'Test any principle against your concrete circumstances, safety, obligations, and ethics rather than treating one verse as a rigid universal command.'
    : lang === 'bn'
      ? 'পর্যাপ্ত তথ্য না পেলে অনুমান না করে নির্ভরযোগ্য বিশেষজ্ঞ বা মূল গ্রন্থের সাথে মিলিয়ে নিন।'
      : lang === 'hi'
        ? 'पर्याप्त प्रमाण न होने पर अनुमान लगाने के बजाय मूल ग्रंथ या योग्य विशेषज्ञ से पुष्टि करें।'
        : 'When evidence is insufficient, consult primary texts or qualified professionals instead of guessing.';

  const certainty = primary
    ? lang === 'bn'
      ? `নিশ্চিত: ${refTag}-এর মূল সংস্কৃত ও বক্তার পরিচয় (${spLabel}) প্রামাণিক ৭০০-শ্লোক সংস্করণে যাচাইকৃত।`
      : lang === 'hi'
        ? `निश्चित: ${refTag} का मूल संस्कृत पाठ और वक्ता (${spLabel}) 700-श्लोक संस्करण में सत्यापित है।`
        : `Certain: the canonical Devanagari text and speaker attribution (${spLabel}) of ${refTag} match the standard-700 corpus.`
    : lang === 'bn'
      ? 'নিশ্চিত: এই দাবির পক্ষে যাচাইকৃত গীতা-ভাণ্ডারে কোনো সরাসরি শ্লোক পাওয়া যায়নি।'
      : lang === 'hi'
        ? 'निश्चित: इस दावे के पक्ष में सत्यापित गीता संग्रह में कोई सीधा श्लोक नहीं मिला।'
        : 'Certain: no direct canonical verse supporting this specific claim exists in the verified corpus.';

  const interpretive = primary
    ? lang === 'bn'
      ? 'ব্যাখ্যাসাপেক্ষ: অদ্বৈত, ভক্তি ও আধুনিক প্রয়োগ বিভিন্ন দার্শনিক ধারার দৃষ্টিভঙ্গি—এগুলোকে সর্বজনসম্মত একক অর্থ বলে ধরে নেওয়া উচিত নয়।'
      : lang === 'hi'
        ? 'व्याख्यात्मक: अद्वैत, भक्ति और आधुनिक दृष्टिकोण भिन्न परंपराओं की समझ हैं—इन्हें एकमात्र सर्वमान्य अर्थ न मानें।'
        : 'Interpretive: Advaita, Bhakti, and modern applications reflect distinct philosophical lenses rather than a single universally agreed reading.'
    : lang === 'bn'
      ? 'ব্যাখ্যাসাপেক্ষ: গীতার বাইরের ঐতিহ্য বা ঐতিহাসিক তারিখ বিষয়ে ভিন্ন ভিন্ন মত প্রচলিত আছে।'
      : lang === 'hi'
        ? 'व्याख्यात्मक: गीता से बाहर की परंपराओं और ऐतिहासिक तिथियों पर विभिन्न मत प्रचलित हैं।'
        : 'Interpretive: questions outside the canonical 700 verses often carry competing traditional and scholarly views.';

  const limitations =
    lang === 'bn'
      ? 'এই ব্যবস্থাটি যাচাইকৃত ৭০০ শ্লোকের স্থির জ্ঞানাধারে কাজ করে; এটি চিকিৎসক, আইনজীবী, আর্থিক পরামর্শদাতা বা স্বাধীন সংস্কৃত পণ্ডিতের বিকল্প নয়।'
      : lang === 'hi'
        ? 'यह प्रणाली सत्यापित 700 श्लोकों के निर्धारित ज्ञान पर काम करती है; यह चिकित्सक, वकील, वित्तीय सलाहकार या स्वतंत्र संस्कृत विद्वान का विकल्प नहीं है।'
        : 'This engine works strictly within a bounded 700-verse verified corpus; it is not a substitute for medical, legal, financial, or independent Sanskrit scholarly review.';

  return {
    judgment,
    judgmentLabel: JUDGMENT_LABELS[judgment][lang],
    assumptions,
    counterarguments,
    biases,
    interpretations: {
      textualMeaning,
      traditionalCommentary,
      modernInterpretation,
      reasonedApplication,
    },
    certaintyBoundary: {
      certain: certainty,
      interpretive,
    },
    limitations,
  };
}

export function buildMonTriptiSixSteps(params: {
  lang: SupportedLang;
  question: string;
  primary: VerseSummaryForDA | null;
  devilsAdvocate: DevilsAdvocateAnalysis;
  steps: string[];
  intent: FollowUpIntent;
  isFactual: boolean;
}): MonTriptiStep[] {
  const { lang, primary, devilsAdvocate, steps } = params;
  if (params.isFactual || !primary) return [];

  const qSnippet = params.question.trim().slice(0, 80);
  const spLabel = SPEAKER_LABELS[primary.speaker][lang];
  const ref = `BG ${primary.chapter}.${primary.verse}`;
  const assumptionNote = devilsAdvocate.assumptions[0]
    ? ` ${devilsAdvocate.assumptions[0]}`
    : '';
  const counterNote = devilsAdvocate.counterarguments[0] ?? devilsAdvocate.limitations;
  const actionLine =
    steps.slice(0, 3).length > 0
      ? steps.slice(0, 3).map((s, i) => `${i + 1}. ${s}`).join(' ')
      : devilsAdvocate.interpretations.reasonedApplication;

  if (lang === 'bn') {
    return [
      {
        step: 1,
        title: 'পরিস্থিতি বোঝা (তথ্য বনাম ধারণা)',
        summary: `আপনার প্রশ্ন (“${qSnippet}”) থেকে যা বাস্তব ঘটনা আর যা তাৎক্ষণিক অনুমান—এই দুটো আলাদা করুন।${assumptionNote}`,
      },
      {
        step: 2,
        title: 'আসল সমস্যাটি চিহ্নিত করা',
        summary: 'বাইরের ঘটনার চাপের নিচে মূল দ্বন্দ্বটি হলো কীভাবে নিজের মানসিক স্থিরতা, মূল্যবোধ ও বাস্তব দায়িত্ব একসাথে রক্ষা করা যায়।',
      },
      {
        step: 3,
        title: 'নিয়ন্ত্রণযোগ্য ও অনিয়ন্ত্রণযোগ্য অংশ',
        summary: 'আপনার হাতে আছে: নিজের প্রস্তুতি, আচরণ, সততা ও সীমা নির্ধারণ। আপনার হাতে নেই: অন্যের প্রতিক্রিয়া, অতীত ও চূড়ান্ত ফলাফলের নিশ্চয়তা।',
      },
      {
        step: 4,
        title: 'প্রাসঙ্গিক যাচাইকৃত জ্ঞান',
        summary: `${ref} (${spLabel}): “${primary.meaning}”`,
      },
      {
        step: 5,
        title: 'বিপরীত যুক্তি ও সতর্কতা',
        summary: counterNote,
      },
      {
        step: 6,
        title: 'বাস্তব সিদ্ধান্ত ও ২৪ ঘণ্টার পদক্ষেপ',
        summary: actionLine,
      },
    ];
  }

  if (lang === 'hi') {
    return [
      {
        step: 1,
        title: 'स्थिति की समझ (तथ्य बनाम धारणा)',
        summary: `अपने प्रश्न (“${qSnippet}”) में से ठोस तथ्य और तात्कालिक अनुमान को अलग करें।${assumptionNote}`,
      },
      {
        step: 2,
        title: 'असली समस्या की पहचान',
        summary: 'सतही उलझन के भीतर मुख्य प्रश्न यह है कि मानसिक स्थिरता, मूल्य और व्यावहारिक दायित्व को एक साथ कैसे संभाला जाए।',
      },
      {
        step: 3,
        title: 'नियंत्रण और अनियंत्रण का भेद',
        summary: 'आपके हाथ में: आपका प्रयास, आचरण, स्पष्टता और सीमा। आपके हाथ में नहीं: दूसरों की प्रतिक्रिया, बीता कल और परिणाम की गारंटी।',
      },
      {
        step: 4,
        title: 'प्रासंगिक सत्यापित ज्ञान',
        summary: `${ref} (${spLabel}): “${primary.meaning}”`,
      },
      {
        step: 5,
        title: 'विपरीत तर्क व सावधानी',
        summary: counterNote,
      },
      {
        step: 6,
        title: 'व्यावहारिक निष्कर्ष व 24 घंटे के कदम',
        summary: actionLine,
      },
    ];
  }

  return [
    {
      step: 1,
      title: 'Understand the situation (facts vs assumptions)',
      summary: `Separate observable facts from hurried assumptions inside “${qSnippet}”.${assumptionNote}`,
    },
    {
      step: 2,
      title: 'Identify the real problem',
      summary: 'Beneath the immediate pressure sits the core question of protecting both your inner steadiness and your real-world responsibilities.',
    },
    {
      step: 3,
      title: 'Control vs non-control',
      summary: 'Within your control: effort, honesty, tone, preparation, and boundaries. Outside your control: other people’s choices, the past, and guaranteed outcomes.',
    },
    {
      step: 4,
      title: 'Relevant verified wisdom',
      summary: `${ref} (${spLabel}): “${primary.meaning}”`,
    },
    {
      step: 5,
      title: 'Devil’s Advocate countercheck',
      summary: counterNote,
    },
    {
      step: 6,
      title: 'Practical conclusion (next 24 hours)',
      summary: actionLine,
    },
  ];
}
