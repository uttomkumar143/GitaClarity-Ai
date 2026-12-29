/**
 * Zero-API Knowledge Router matching user queries against:
 *  - 37 Doubt Resolvers (सংশয় নিবারণ)
 *  - 81 Shri Krishna Upadesh Playbooks
 *  - 13 Provenance-Labeled Factual Q&A Entries + 108 Sacred Names
 *  - 16 Devanagari-verified Krishna Epithets + 22 Arjuna Q&As + Vibhuti/Vishwarupa
 *  - 44 Gita Tattvas + 18 Chapters + 3 Shatkas
 *  - 287 Essential Sanskrit Glossary Terms
 */

import { CHAPTER_ATLAS, GITA_TATTVAS, type LangText } from './gitaEncyclopedia';
import {
  ARJUNA_QA_MAP,
  FOUR_SEEKERS,
  KRISHNA_EPITHETS,
  KRISHNA_TEACHING_PSYCHOLOGY,
  VIBHUTI_VISHWARUPA_GUIDE,
} from './krishnaAtlas';
import { DOUBT_RESOLVERS, type DoubtResolverEntry } from './doubtResolver';
import { UPADESH_PLAYBOOKS, type UpadeshPlaybook } from './upadeshPlaybooks';
import { SANSKRIT_GLOSSARY, type GlossaryEntry } from './sanskritGlossary';
import { FACTUAL_QA_ENTRIES, matchFactualQA, type FactualQAEntry } from './factualKnowledge';
import { is108NamesListQuery, matchSingleKrishnaName } from './krishna108Names';
import { isVerseBlockedInDistress } from './safetyShield';
import {
  isFactualQuestion,
  normalizeDigits,
  normalizePhoneticVariants,
  normalizeQueryText,
} from './textNormalize';

export interface AtlasHighlight {
  kind: 'chapter' | 'tattva' | 'epithet' | 'arjuna_qa' | 'vibhuti' | 'vishwarupa' | 'teaching_psychology' | 'seekers' | 'glossary' | 'factual';
  id: string;
  title: LangText;
  summary: LangText;
  extra?: LangText;
  verseIds: string[];
}

export interface KnowledgeRouteResult {
  factual: FactualQAEntry | null;
  isFactual: boolean;
  doubt: DoubtResolverEntry | null;
  playbook: UpadeshPlaybook | null;
  secondaryPlaybook: UpadeshPlaybook | null;
  atlas: AtlasHighlight | null;
  glossaryTerm: GlossaryEntry | null;
  boostedVerseIds: string[];
  hasStrongMatch: boolean;
}

const BOUNDARY_CHAR_RX = /[\s.,?!।॥:;()'"“”‘’\-—/\\[\]{}]/;
// Common trailing Indic vowel signs/case endings allowed after a trigger length >= 3
// when the LEFT edge is strictly a word boundary (blocks বৈ+রাগ+্য, ग+लत, क+दम, स्थित+प्र+ग्य).
const BN_ALLOWED_SUFFIX_RX = /^(?:|ে|ের|র|কে|তে|য়|য়ে|ই|ও|টা|টি)$/;
const HI_ALLOWED_SUFFIX_RX = /^(?:|े|ें|ों|ा|ी|ु|ू|ै|ैँ|ो|ौ|ं|ः)$/;

function isIndicBoundaryMatch(haystack: string, needle: string, allowInflection: boolean): boolean {
  if (!needle) return false;
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    const before = idx === 0 ? ' ' : haystack[idx - 1];
    const leftOk = BOUNDARY_CHAR_RX.test(before);
    const afterPos = idx + needle.length;
    const after = afterPos >= haystack.length ? ' ' : haystack[afterPos];
    let rightOk = BOUNDARY_CHAR_RX.test(after);

    if (!rightOk && leftOk && allowInflection && needle.length >= 3) {
      // Check up to 2 chars before next boundary
      let end = afterPos;
      while (end < haystack.length && !BOUNDARY_CHAR_RX.test(haystack[end]) && end - afterPos <= 3) {
        end++;
      }
      if (end - afterPos <= 2 && (end >= haystack.length || BOUNDARY_CHAR_RX.test(haystack[end]))) {
        const tail = haystack.slice(afterPos, end);
        if (/[\u0980-\u09FF]/.test(needle) && BN_ALLOWED_SUFFIX_RX.test(tail)) rightOk = true;
        else if (/[\u0900-\u097F]/.test(needle) && HI_ALLOWED_SUFFIX_RX.test(tail)) rightOk = true;
      }
    }

    if (leftOk && rightOk) return true;
    idx = haystack.indexOf(needle, idx + 1);
  }
  return false;
}

function isAsciiBoundaryMatch(haystack: string, needle: string): boolean {
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Allow optional plural 's' for nouns of length >= 5 (e.g., "argument" -> "arguments")
  const pluralOpt = !needle.includes(' ') && needle.length >= 5 && /[a-z]$/.test(needle) && !needle.endsWith('s') ? 's?' : '';
  const rx = new RegExp(`(?:^|[^a-z0-9])${escaped}${pluralOpt}(?:$|[^a-z0-9])`, 'i');
  return rx.test(haystack);
}

function matchesTriggerBoundary(haystack: string, needle: string, allowInflection = true): boolean {
  if (!needle || !haystack) return false;
  if (needle.includes(' ')) {
    // Multi-word phrase: check left boundary of first word and right boundary of last word
    const idx = haystack.indexOf(needle);
    if (idx === -1) return false;
    const before = idx === 0 ? ' ' : haystack[idx - 1];
    const afterPos = idx + needle.length;
    const after = afterPos >= haystack.length ? ' ' : haystack[afterPos];
    return BOUNDARY_CHAR_RX.test(before) && (BOUNDARY_CHAR_RX.test(after) || (allowInflection && /[\u0980-\u09FF\u0900-\u097F]/.test(needle) && afterPos < haystack.length && (BN_ALLOWED_SUFFIX_RX.test(haystack.slice(afterPos, afterPos + 1)) || HI_ALLOWED_SUFFIX_RX.test(haystack.slice(afterPos, afterPos + 1)))));
  }
  if (/^[a-z0-9'-]+$/i.test(needle)) {
    return isAsciiBoundaryMatch(haystack, needle);
  }
  return isIndicBoundaryMatch(haystack, needle, allowInflection && needle.length >= 3);
}

function scoreTriggers(raw: string, norm: string, triggers: readonly string[], allowInflection = true): number {
  let score = 0;
  const rawLow = raw.toLowerCase();
  const phon = normalizePhoneticVariants(raw);
  for (const trig of triggers) {
    const tLow = trig.toLowerCase();
    const tNorm = normalizeQueryText(trig);
    const tPhon = normalizePhoneticVariants(trig);
    if (!tLow) continue;
    // Strict boundary for single words of any script — prevents hari/bhari, exam/example, রাগ/বৈরাগ্য, लत/गलत, तप/स्थितप्रग्य
    const matched =
      matchesTriggerBoundary(rawLow, tLow, allowInflection) ||
      (tNorm.length >= 3 && matchesTriggerBoundary(norm, tNorm, allowInflection)) ||
      (tPhon.length >= 3 && matchesTriggerBoundary(phon, tPhon, allowInflection));
    if (matched) {
      score += tLow.includes(' ') ? 3.2 : tLow.length >= 6 ? 2.4 : 1.75;
    }
  }
  return score;
}

function safeFilterVerses(ids: string[], blockDistress: boolean): string[] {
  return blockDistress ? ids.filter((id) => !isVerseBlockedInDistress(id)) : [...ids];
}

const EVERYDAY_TIME_RX =
  /\b(?:spend(?:ing)?\s+time|free\s+time|first\s+time|every\s+time|any\s+time|same\s+time|part\s+time|full\s+time|on\s+time|next\s+time|last\s+time|good\s+time|hard\s+time|long\s+time|most\s+of\s+the\s+time|some\s+time|more\s+time|enough\s+time|less\s+time|waste\s+time)\b/i;

const GITA_TIME_PHILO_RX =
  /(?:what\s+is\s+time|time\s+in\s+(?:the\s+)?gita|kala|kalatattva|cosmic\s+time|impermanen|destroys?\s+all|কালতত্ত্ব|কাল\s+কী|সময়ের\s+দর্শন|গীতায়\s+সময়|समय\s+क्या\s+है|काल\s+तत्व|गीता\s+में\s+समय)/i;

const ENVY_WORD_RX =
  /(?:jealous|envy|envious|compar(?:e|ing|ison)|inferiority|rival|হিংসা|ঈর্ষা|তুলনা|ईर्ष्या|जलन|तुलना|jalan|hingsha)/i;

const STUDY_OR_SCROLL_RX =
  /(?:scroll|scrolling|study|studying|porashona|poralekha|padhai|phone|mobile|reel|reels|পড়াশোনা|পড়ালেখা|পড়া|पढ़ाई|ফোন|মোবাইল)/i;

export function routeKnowledgeModules(
  rawQuery: string,
  options: {
    blockDistress: boolean;
    lang: 'bn' | 'en' | 'hi';
    extraPlaybooks?: readonly UpadeshPlaybook[];
  }
): KnowledgeRouteResult {
  const norm = normalizeQueryText(rawQuery);
  const rawLow = normalizeDigits(rawQuery.normalize('NFC')).toLowerCase();
  const boostSet = new Set<string>();
  const isFactual = isFactualQuestion(rawQuery);

  // 0. Route Verified Factual Q&A FIRST (provenance-labeled: gita_canonical vs puranic_tradition)
  let factual: FactualQAEntry | null = is108NamesListQuery(rawQuery)
    ? FACTUAL_QA_ENTRIES.find((e) => e.id === 'krishna_108_names') ?? matchFactualQA(rawQuery)
    : matchFactualQA(rawQuery);
  if (factual) {
    for (const vid of safeFilterVerses(factual.verseIds, options.blockDistress)) boostSet.add(vid);
  }

  // Note: When factual AND personal guidance/distress coexist (e.g. "how many verses and best verse for peace"),
  // keep factual AND allow playbooks below so multi-intent handler can answer BOTH!
  const allowGuidanceAlongFactual = Boolean(factual && !isFactual);

  // 1. Check Doubt Resolvers (37 tough objections) — skip if pure direct factual hit already found
  let bestDoubt: DoubtResolverEntry | null = null;
  let bestDoubtScore = 0;
  if (!factual || allowGuidanceAlongFactual) {
    for (const d of DOUBT_RESOLVERS) {
      if (options.blockDistress && d.suppressInCrisis) continue;
      const sc = scoreTriggers(rawQuery, norm, d.triggers);
      if (sc > bestDoubtScore) {
        bestDoubtScore = sc;
        bestDoubt = d;
      }
    }
    if (bestDoubtScore < 1.8) bestDoubt = null;
    if (bestDoubt) {
      for (const vid of safeFilterVerses(bestDoubt.verseIds, options.blockDistress)) boostSet.add(vid);
    }
  }

  // 2. Check Upadesh Playbooks (81 core + optional lazy-loaded expansion playbooks)
  // NEVER trigger a generic emotional/decision playbook on a pure factual question!
  let bestPlaybook: UpadeshPlaybook | null = null;
  let secondaryPlaybook: UpadeshPlaybook | null = null;
  let bestPbScore = 0;
  let secondPbScore = 0;
  if (!isFactual && (!factual || allowGuidanceAlongFactual)) {
    const allPlaybooks: readonly UpadeshPlaybook[] = options.extraPlaybooks?.length
      ? [...UPADESH_PLAYBOOKS, ...options.extraPlaybooks]
      : UPADESH_PLAYBOOKS;

    const scored: Array<{ pb: UpadeshPlaybook; sc: number }> = [];
    for (const pb of allPlaybooks) {
      if (options.blockDistress && pb.suppressInCrisis) continue;
      // Guard: bare 'social media' without envy/comparison must not hijack study/scroll queries
      const effectiveTriggers =
        pb.id === 'jealousy_comparison' && STUDY_OR_SCROLL_RX.test(rawLow) && !ENVY_WORD_RX.test(rawLow)
          ? pb.triggers.filter((t) => t.toLowerCase() !== 'social media')
          : pb.triggers;
      const sc = scoreTriggers(rawQuery, norm, effectiveTriggers);
      if (sc >= 1.75) {
        scored.push({ pb, sc });
      }
    }
    scored.sort((a, b) => b.sc - a.sc);
    if (scored[0]) {
      bestPlaybook = scored[0].pb;
      bestPbScore = scored[0].sc;
      for (const vid of safeFilterVerses(bestPlaybook.verseIds, options.blockDistress)) boostSet.add(vid);
    }
    if (scored[1] && scored[1].pb.id !== bestPlaybook?.id && scored[1].sc >= 1.75 && bestPbScore - scored[1].sc <= 3.5) {
      // Pick a genuinely distinct secondary playbook for dual-problem multi-intent queries
      const primaryTop = bestPlaybook?.verseIds[0];
      const alt = scored.slice(1).find((cand) => cand.pb.id !== bestPlaybook?.id && cand.pb.verseIds[0] !== primaryTop);
      if (alt) {
        secondaryPlaybook = alt.pb;
        secondPbScore = alt.sc;
        for (const vid of safeFilterVerses(secondaryPlaybook.verseIds.slice(0, 2), options.blockDistress)) {
          boostSet.add(vid);
        }
      }
    }
    void secondPbScore;
  }

  // 3. Check Gita Atlas / Encyclopedia / Epithets / Chapters
  let atlas: AtlasHighlight | null = null;

  // 3a. Krishna Epithets ("কেশব শবদের অর্থ", "vasudeva", "hrishikesha", etc.)
  // Strict word-boundary matching so "hari" NEVER matches Hinglish "bhari"!
  const bnMap: Record<string, string> = {
    keshava: 'কেশব', hrishikesha: 'হৃষীকেশ', madhusudana: 'মধুসূদন', govinda: 'গোবিন্দ',
    janardana: 'জনার্দন', achyuta: 'অচ্যুত', vasudeva: 'বাসুদেব', yogeshwara: 'যোগেশ্বর',
    purushottama: 'পুরুষোত্তম', jagannivasa: 'জগন্নিবাস', madhava: 'মাধব', varshneya: 'বার্ষ্ণেয়',
    kamalapatraksha: 'কমলপত্রাক্ষ', parameshvara: 'পরমেশ্বর', mahayogeshvara: 'মহাযোগেশ্বর', hari: 'হরি',
  };
  for (const ep of KRISHNA_EPITHETS) {
    const names = [ep.sanskrit, ep.iast.toLowerCase(), ep.id];
    const bnName = bnMap[ep.id];
    const matched =
      names.some((n) => matchesTriggerBoundary(rawLow, n.toLowerCase(), false)) ||
      Boolean(bnName && matchesTriggerBoundary(rawLow, bnName, true));
    if (matched) {
      const safeIds = safeFilterVerses(ep.verseIds, options.blockDistress);
      atlas = {
        kind: 'epithet',
        id: ep.id,
        title: {
          bn: `${bnName || ep.iast}`,
          en: `${ep.iast}`,
          hi: `${ep.sanskrit} (${ep.iast})`,
        },
        summary: {
          bn: `অর্থ: ${ep.literalMeaning.bn}। ${ep.contextualReason.bn}`,
          en: `Meaning: ${ep.literalMeaning.en}. ${ep.contextualReason.en}`,
          hi: `अर्थ: ${ep.literalMeaning.hi}। ${ep.contextualReason.hi}`,
        },
        extra: ep.teachingInsight,
        verseIds: safeIds,
      };
      safeIds.slice(0, 3).forEach((id) => boostSet.add(id));
      break;
    }
  }

  // 3a-ii. Single-name lookup across all 108 Sacred Names (for the 92 names beyond the 16 Gita epithets)
  if (!factual && !atlas) {
    const sn = matchSingleKrishnaName(rawQuery);
    if (sn) {
      const safeIds = safeFilterVerses(sn.verseIds, options.blockDistress);
      const isCanon = sn.provenance === 'gita_canonical';
      factual = {
        id: `name_${sn.id}`,
        provenance: sn.provenance,
        triggers: [],
        title: {
          bn: `${sn.bengali} (${sn.iast}) — নামের অর্থ`,
          en: `${sn.iast} — Sacred Name Meaning`,
          hi: `${sn.sanskrit} (${sn.iast}) — नाम का अर्थ`,
        },
        answer: {
          bn: `অর্থ: ${sn.meaning.bn}। (অষ্টোত্তর শতনাম ক্রম #${sn.serial})`,
          en: `Meaning: ${sn.meaning.en}. (Ashtottara Shatanama #${sn.serial})`,
          hi: `अर्थ: ${sn.meaning.hi}। (अष्टोत्तर शतनाम क्रम #${sn.serial})`,
        },
        note: {
          bn: isCanon
            ? `এই নামটি মূল ভগবদ্গীতার শ্লোকে সরাসরি উল্লেখিত (${safeIds.join(', ')})।`
            : 'এই নামটি প্রচলিত পুরাণ ও মহাভারতীয় ঐতিহ্য থেকে সংগৃহীত; মূল ভগবদ্গীতার ৭০০ শ্লোকে সরাসরি নেই।',
          en: isCanon
            ? `This sacred name appears verbatim in the canonical Bhagavad Gita (${safeIds.join(', ')}).`
            : 'This sacred name belongs to traditional Puranic/Mahabharata lineage rather than the 700 verses of the Gita.',
          hi: isCanon
            ? `यह पावन नाम मूल भगवद्गीता के श्लोकों में सीधे उल्लेखित है (${safeIds.join(', ')})।`
            : 'यह पावन नाम पारंपरिक पुराण एवं महाभारत परंपरा से है; मूल गीता के 700 श्लोकों में सीधे नहीं है।',
        },
        verseIds: safeIds,
      };
      safeIds.forEach((id) => boostSet.add(id));
    }
  }

  // 3b. Vibhuti / Vishwarupa / Teaching Psychology / 4 Seekers / Arjuna Questions
  if (!atlas && !options.blockDistress && /(বিভূতি|vibhuti|विभूति)/.test(rawLow)) {
    const v = VIBHUTI_VISHWARUPA_GUIDE.vibhuti;
    atlas = { kind: 'vibhuti', id: 'vibhuti', title: v.title, summary: v.summary, verseIds: v.verseIds };
    v.verseIds.forEach((id) => boostSet.add(id));
  }
  if (!atlas && !options.blockDistress && /(বিশ্বরূপ|vishwarupa|vishvarupa|cosmic form|विश्वरूप)/.test(rawLow)) {
    const v = VIBHUTI_VISHWARUPA_GUIDE.vishwarupa;
    const safeIds = safeFilterVerses(v.verseIds, options.blockDistress);
    atlas = { kind: 'vishwarupa', id: 'vishwarupa', title: v.title, summary: v.summary, verseIds: safeIds };
    safeIds.forEach((id) => boostSet.add(id));
  }
  if (!atlas && /(কীভাবে শ্রীকৃষ্ণ বোঝান|how krishna teaches|teaching style|कैसे समझाते)/.test(rawLow)) {
    atlas = {
      kind: 'teaching_psychology',
      id: 'teaching_psychology',
      title: { bn: 'শ্রীকৃষ্ণের শেখানোর মনস্তত্ত্ব (৬ ধাপ)', en: 'How Shri Krishna Teaches (6 Stages)', hi: 'श्रीकृष्ण की शिक्षण शैली (6 चरण)' },
      summary: {
        bn: KRISHNA_TEACHING_PSYCHOLOGY.map((s) => `${s.step}. ${s.title.bn}`).join(' · '),
        en: KRISHNA_TEACHING_PSYCHOLOGY.map((s) => `${s.step}. ${s.title.en}`).join(' · '),
        hi: KRISHNA_TEACHING_PSYCHOLOGY.map((s) => `${s.step}. ${s.title.hi}`).join(' · '),
      },
      verseIds: safeFilterVerses(['BG-1.28', 'BG-11.50', 'BG-18.63'], options.blockDistress),
    };
    boostSet.add('BG-18.63');
  }
  if (!atlas && /(চার শ্রেণীর ভক্ত|four seekers|four types of devotee|चार प्रकार के भक्त|চতুর্বিধ ভক্ত)/.test(rawLow)) {
    atlas = {
      kind: 'seekers',
      id: 'four_seekers',
      title: { bn: 'চার শ্রেণীর সাধক ও ভক্ত (গীতা ৭.১৬)', en: 'Four Kinds of Seekers (BG 7.16)', hi: 'चार प्रकार के साधक (गीता 7.16)' },
      summary: {
        bn: FOUR_SEEKERS.map((s) => `${s.title.bn}`).join(' · '),
        en: FOUR_SEEKERS.map((s) => `${s.title.en}`).join(' · '),
        hi: FOUR_SEEKERS.map((s) => `${s.title.hi}`).join(' · '),
      },
      verseIds: ['BG-7.16', 'BG-7.17', 'BG-7.18'],
    };
    boostSet.add('BG-7.16');
  }
  if (!atlas && /(অর্জুন কী কী প্রশ্ন|arjuna.?s questions|अर्जुन ने क्या प्रश्न|অর্জুনের প্রশ্ন)/.test(rawLow)) {
    const sample = ARJUNA_QA_MAP.slice(0, 5);
    atlas = {
      kind: 'arjuna_qa',
      id: 'arjuna_questions',
      title: { bn: 'অর্জুনের ২২টি প্রধান প্রশ্ন ও শ্রীকৃষ্ণের উত্তর', en: 'Arjuna’s 22 Key Questions & Krishna’s Resolutions', hi: 'अर्जुन के 22 प्रमुख प्रश्न और श्रीकृष्ण के उत्तर' },
      summary: {
        bn: sample.map((q) => `অধ্যায় ${q.chapter}: ${q.questionSummary.bn}`).join(' | '),
        en: sample.map((q) => `Ch ${q.chapter}: ${q.questionSummary.en}`).join(' | '),
        hi: sample.map((q) => `अध्याय ${q.chapter}: ${q.questionSummary.hi}`).join(' | '),
      },
      verseIds: ['BG-2.7', 'BG-2.54', 'BG-6.33', 'BG-12.1', 'BG-18.73'],
    };
    boostSet.add('BG-2.7');
    boostSet.add('BG-2.54');
  }

  // 3c. 18-Chapter Summary Queries ("অধ্যায় ২ সারসংক্ষেপ", "chapter 12 summary", "summarize chapter 12")
  if (!atlas) {
    const allChMatch = /(18.*chapter|১৮.*অধ্যায়|18.*अध्याय|all chapters|সম্পূর্ণ গীতার সার)/.test(rawLow);
    if (allChMatch) {
      atlas = {
        kind: 'chapter',
        id: 'all_18',
        title: { bn: 'শ্রীমদ্ভগবদ্গীতার ১৮ অধ্যায়ের সংক্ষিপ্ত কাঠামো (৩ ষটক)', en: 'All 18 Chapters of the Bhagavad Gita (3 Shatkas)', hi: 'भगवद्गीता के 18 अध्यायों का सारांश (3 षटक)' },
        summary: {
          bn: 'কর্ম ষটক (১–৬): আত্মজ্ঞান, নিষ্কাম কর্ম ও ধ্যান। ভক্তি ষটক (৭–১২): একত্ব, বিভূতি ও করুণাময় ভক্তি। জ্ঞান ষটক (১৩–১৮): ক্ষেত্র-ক্ষেত্রজ্ঞ, ত্রিগুণ, দৈবী সম্পদ ও স্বাধীন বিচারবুদ্ধি।',
          en: 'Karma Shatka (Ch 1–6): Self-knowledge, selfless duty & meditation. Bhakti Shatka (Ch 7–12): Unity, Vibhuti & compassionate devotion. Jnana Shatka (Ch 13–18): Discernment, three gunas & wise free choice.',
          hi: 'कर्म षटक (1–6): आत्मज्ञान, निष्काम कर्म व ध्यान। भक्ति षटक (7–12): एकता, विभूति व करुण भक्ति। ज्ञान षटक (13–18): विवेक, त्रिगुण व स्वतंत्र निर्णय।',
        },
        verseIds: ['BG-2.47', 'BG-12.13', 'BG-18.63'],
      };
      boostSet.add('BG-2.47');
      boostSet.add('BG-12.13');
      boostSet.add('BG-18.63');
    } else {
      const chMatch = /(?:chapter|ch|অধ্যায়|অধ্যায়|अध्याय)\s*([1-9][0-9]?)\b/.exec(rawLow);
      if (chMatch && /(summariz|summaris|summary|overview|about|brief|explain\s+chapter|সারসংক্ষেপ|সংক্ষিপ্ত|মূল কথা|বিষয়|सारांश|सार)/.test(rawLow)) {
        const chNum = Number(chMatch[1]);
        const entry = CHAPTER_ATLAS.find((c) => c.number === chNum);
        if (entry) {
          const safeIds = safeFilterVerses(entry.keyVerseIds, options.blockDistress);
          atlas = {
            kind: 'chapter',
            id: `ch-${entry.number}`,
            title: {
              bn: `অধ্যায় ${entry.number}: ${entry.title.bn} (${entry.verseCount} শ্লোক)`,
              en: `Chapter ${entry.number}: ${entry.title.en} (${entry.verseCount} verses)`,
              hi: `अध्याय ${entry.number}: ${entry.title.hi} (${entry.verseCount} श्लोक)`,
            },
            summary: entry.krishnaResolution,
            extra: entry.takeaways,
            verseIds: safeIds,
          };
          safeIds.slice(0, 3).forEach((id) => boostSet.add(id));
        }
      }
    }
  }

  // 3d. 44 Gita Tattvas & Taxonomies (Sthitaprajna, Triguna, Sattvic Dana, Ahara, Tapas, etc.)
  if (!atlas && !factual && !isFactual) {
    let bestTattva = null;
    let bestTScore = 0;
    for (const t of GITA_TATTVAS) {
      if (t.id === 'kshetra_kshetrajna' && /(কুরুক্ষেত্র|kurukshetra|कुरुक्षेत्र)/.test(rawLow)) continue;
      // Guard: kalatattva must NOT trigger on everyday "spend time" / "sometimes" without Gita time philosophy framing
      if (t.id === 'kalatattva' && (EVERYDAY_TIME_RX.test(rawLow) || !GITA_TIME_PHILO_RX.test(rawLow))) {
        const nonTimeTriggers = t.triggers.filter((tr) => !/^(?:time|সময়|সময়|समय)$/i.test(tr));
        const sc = scoreTriggers(rawQuery, norm, nonTimeTriggers, true);
        if (sc > bestTScore) {
          bestTScore = sc;
          bestTattva = t;
        }
        continue;
      }
      // Allow case endings on length >= 3 triggers (e.g. আত্মা -> আত্মার); short 2-char roots like तप / दम remain strictly bounded inside isIndicBoundaryMatch
      const sc = scoreTriggers(rawQuery, norm, t.triggers, true);
      if (sc > bestTScore) {
        bestTScore = sc;
        bestTattva = t;
      }
    }
    if (bestTattva && bestTScore >= 1.75) {
      const safeIds = safeFilterVerses(bestTattva.verseIds, options.blockDistress);
      atlas = {
        kind: 'tattva',
        id: bestTattva.id,
        title: bestTattva.title,
        summary: bestTattva.explanation,
        extra: bestTattva.misconception,
        verseIds: safeIds,
      };
      safeIds.slice(0, 3).forEach((id) => boostSet.add(id));
    }
  }

  // 4. Glossary Term Lookup (287 verified terms) — strict word boundaries!
  let glossaryTerm: GlossaryEntry | null = null;
  const asksDef = /(অর্থ|মানে|কাকে বলে|meaning|what is|define|अर्थ|मतलब|किसे कहते)/.test(rawLow);
  if (!factual && (asksDef || (!isFactual && !atlas && !bestDoubt && !bestPlaybook))) {
    for (const g of SANSKRIT_GLOSSARY) {
      const iastClean = g.iast.toLowerCase().replace(/[^a-z\s-]/g, '').trim();
      const bnWord = g.meaning.bn.split(/[ ,—(]/)[0]?.trim() || '';
      if (
        (g.sanskrit.length >= 2 && isIndicBoundaryMatch(rawQuery, g.sanskrit, false)) ||
        (iastClean.length >= 5 && isAsciiBoundaryMatch(rawLow, iastClean)) ||
        (asksDef && bnWord.length >= 4 && isIndicBoundaryMatch(rawQuery, bnWord, true))
      ) {
        glossaryTerm = g;
        safeFilterVerses(g.verseIds, options.blockDistress).slice(0, 2).forEach((id) => boostSet.add(id));
        break;
      }
    }
  }

  return {
    factual,
    isFactual,
    doubt: bestDoubt,
    playbook: bestPlaybook,
    secondaryPlaybook,
    atlas: factual && (!allowGuidanceAlongFactual || !atlas)
      ? {
          kind: 'factual',
          id: factual.id,
          title: factual.title,
          summary: factual.answer,
          extra: factual.note,
          verseIds: safeFilterVerses(factual.verseIds, options.blockDistress),
        }
      : atlas,
    glossaryTerm,
    boostedVerseIds: Array.from(boostSet),
    hasStrongMatch: Boolean(factual || bestDoubt || bestPlaybook || atlas || glossaryTerm),
  };
}
