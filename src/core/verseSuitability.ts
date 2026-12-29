/**
 * Layer 2: Deterministic Verse-Role & Suitability Filter.
 * Ensures wrong-context verses (Arjuna's despair, death/funeral context, Asuri archetypes,
 * or dry metaphysics) never hijack a vulnerable human moment or practical question.
 */

import { getVerseSpeaker } from './speakers';
import { normalizeBnNukta, normalizeQueryText } from './textNormalize';
import type { FollowUpIntent } from './discourseTemplates';

export const ARJUNA_DESPAIR_IDS: ReadonlySet<string> = new Set(
  Array.from({ length: 19 }, (_, i) => `BG-1.${28 + i}`) // BG-1.28..BG-1.46
);

export const DEATH_CONTEXT_IDS: ReadonlySet<string> = new Set([
  'BG-2.20',
  'BG-2.22',
  'BG-2.27',
  'BG-2.28',
]);

export const ASURI_NEGATIVE_IDS: ReadonlySet<string> = new Set(
  Array.from({ length: 18 }, (_, i) => `BG-16.${4 + i}`) // BG-16.4..BG-16.21 (BG-16.1..16.3 are Daivi virtues)
);

export const GENERAL_PAIN_MISFIT_IDS: ReadonlySet<string> = new Set([
  'BG-18.8', // bodily-pain renunciation — misleading for emotional pain
  'BG-7.5',  // lower material prakriti taxonomy — irrelevant for pain/study
]);

export const STUDY_MISFIT_IDS: ReadonlySet<string> = new Set([
  'BG-16.15', // arrogant wealthy donor
  'BG-7.5',   // material prakriti taxonomy
  'BG-18.8',  // fear of bodily pain
]);

export const RITUAL_GUNA_MISFIT_IDS: ReadonlySet<string> = new Set([
  'BG-17.10', // tamasic food
  'BG-17.12', // rajasic/showy sacrifice
  'BG-17.22', // tamasic/disrespectful charity
]);

export interface QuerySuitabilityContext {
  explicitRefsCount: number;
  intent: FollowUpIntent;
  asksAboutArjunaOrCh1: boolean;
  asksAboutDeathLoss: boolean;
  asksAboutAsuriOrEgo: boolean;
  asksAboutRitualOrGuna: boolean;
  isGeneralPainOrComfort: boolean;
  isStudyOrExam: boolean;
  isDirectActionRequest: boolean;
  requireKrishnaPrimary: boolean;
}

export function detectQuerySuitabilityContext(
  rawQuery: string,
  intent: FollowUpIntent,
  explicitRefsCount: number
): QuerySuitabilityContext {
  const clean = normalizeBnNukta(rawQuery);
  const low = clean.toLowerCase();
  const norm = normalizeQueryText(clean);

  const asksAboutArjunaOrCh1 =
    explicitRefsCount > 0 ||
    /(অর্জুনের বিষাদ|অর্জুন কেন|অধ্যায় ১|অধ্যায় ১|chapter 1|ch 1|arjuna.?s despair|arjuna.?s dilemma|अर्जुन का विषाद|अध्याय 1)/.test(low);

  const asksAboutDeathLoss =
    explicitRefsCount > 0 ||
    /(মৃত্যু|মারা গেছে|মারা গেল|পরলোক|পুনর্জন্ম|আত্মার মৃত্যু|শ্বাস শেষ|বাবা নেই|মা নেই|death|died|passed away|funeral|bereavement|afterlife|rebirth|mortality|मृत्यु|निधन|देहांत|पुनर्जन्म|गुजर गए|खो दिया)/.test(low);

  const asksAboutAsuriOrEgo =
    explicitRefsCount > 0 ||
    /(অসুর|আসুরিক|দৈবী|অহংকার|দম্ভ|লোভ|লালচ|অহঙ্কার|chapter 16|asuri|demonic|arrogant|arrogance|greed|অধ্যায় 16|असुर|आसुरी|अहंकार|दंभ|लोभ|अध्याय 16)/.test(low);

  const asksAboutRitualOrGuna =
    explicitRefsCount > 0 ||
    /(যজ্ঞ|দান|আহার|খাবার|ভোজন|সত্ত্ব|রজঃ|তমঃ|ত্রিগুণ|তপস্যা|chapter 17|chapter 14|sacrifice|yajna|charity|donation|dana|food|diet|ahara|guna|gunas|sattva|rajas|tamas|rajasic|tamasic|austerity|tapas|यज्ञ|दान|आहार|भोजन|सत्व|रजस|तमस|त्रिगुण|तप|अध्याय 17|अध्याय 14)/.test(low);

  const isStudyOrExam =
    /(পড়ালেখা|পড়াশোনা|পরালেখা|পরা লেখাই|পড়া লেখাই|পড়া শুনা|পরীক্ষা|পরিক্ষা|রেজাল্ট|মার্কস|পাস|ফেল|ছাত্র|পড়াশোনায়|\b(?:poralekha|pora lekha|porasuna|pora suna|porasona|padhai|parhai|exam|exams|marks|study|studying|student|result|failed exam)\b|पढ़ाई|पढाइ|परीक्षा|रिजल्ट|छात्र|अंक|फेल)/.test(low) ||
    /(?:^|\s)(?:পরালেখা|পড়ালেখা|পরা লেখাই|পড়ালেখা)(?:\s|$)/.test(norm);

  const isGeneralPainOrComfort =
    !asksAboutDeathLoss &&
    /(অনেক কষ্টে|খুব কষ্ট|কষ্টে আছি|কষ্ট হচ্ছে|মন খুব খারাপ|মন খারাপ|মন ভালো নেই|মনটা ভারী|ভেতরে ভেঙে|যন্ত্রণা হচ্ছে|in pain|hurting inside|heart is heavy|feeling awful|so much pain|feeling low|बहुत दुख|बहुत तकलीफ|मन बहुत खराब|मन भारी|अंदर से टूट|kosto lagche|koshto lagche|koste achi|mon kharap|mon bhalo nei|dil bhari)/.test(low);

  const isDirectActionRequest =
    intent === 'action_plan' ||
    /(আজ আমি ঠিক কী করব|আজ কী করব|এখন কী করব|এখন কি করব|আমি কী করব|আমি কি করব|কোনটা করা উচিত|সমাধান দাও|রাস্তা দেখাও|what should i do|what do i do right now|ekhon ki korbo|ami ki korbo|aj ami thik ki korbo|ab kya karu|ab kya karun|kya karu|kya karun)/.test(low);

  const requireKrishnaPrimary =
    explicitRefsCount === 0 &&
    !asksAboutArjunaOrCh1 &&
    (isDirectActionRequest || isGeneralPainOrComfort || isStudyOrExam || intent === 'simplify');

  return {
    explicitRefsCount,
    intent,
    asksAboutArjunaOrCh1,
    asksAboutDeathLoss,
    asksAboutAsuriOrEgo,
    asksAboutRitualOrGuna,
    isGeneralPainOrComfort,
    isStudyOrExam,
    isDirectActionRequest,
    requireKrishnaPrimary,
  };
}

/**
 * Returns false if a verse is contextually unsuitable for the user's current moment.
 * Explicit user verse references (`BG-X.Y`) always bypass negative exclusions.
 */
export function isVerseSuitableForQuery(
  verseId: string,
  ctx: QuerySuitabilityContext,
  isPrimarySlot = false
): boolean {
  if (ctx.explicitRefsCount > 0) return true;

  // Hard-exclude Arjuna's despair from action plans, simplify, pain comfort, study guidance & primary Upadesh
  if (
    !ctx.asksAboutArjunaOrCh1 &&
    ARJUNA_DESPAIR_IDS.has(verseId) &&
    (ctx.isDirectActionRequest ||
      ctx.isGeneralPainOrComfort ||
      ctx.isStudyOrExam ||
      ctx.intent === 'simplify' ||
      isPrimarySlot)
  ) {
    return false;
  }

  // Hard-exclude death/funeral verses from general emotional pain, stress, or study struggles
  if (
    !ctx.asksAboutDeathLoss &&
    DEATH_CONTEXT_IDS.has(verseId) &&
    (ctx.isGeneralPainOrComfort || ctx.isStudyOrExam || ctx.intent === 'simplify')
  ) {
    return false;
  }

  // Hard-exclude Asuri / arrogant archetypes unless the user explicitly asked about Asuri traits/ego/Ch.16
  if (!ctx.asksAboutAsuriOrEgo && ASURI_NEGATIVE_IDS.has(verseId)) {
    return false;
  }

  // Exclude tamasic/rajasic ritual/food/charity verses unless asked about rituals, charity, food, or gunas
  if (!ctx.asksAboutRitualOrGuna && RITUAL_GUNA_MISFIT_IDS.has(verseId)) {
    return false;
  }

  // Exclude dry/misfit verses on general emotional pain or study struggles
  if (ctx.isGeneralPainOrComfort && GENERAL_PAIN_MISFIT_IDS.has(verseId)) {
    return false;
  }
  if (ctx.isStudyOrExam && STUDY_MISFIT_IDS.has(verseId)) {
    return false;
  }

  // Primary Upadesh slot must be spoken by Shri Krishna for guidance intents
  if (isPrimarySlot && ctx.requireKrishnaPrimary && getVerseSpeaker(verseId) !== 'krishna') {
    return false;
  }

  return true;
}
