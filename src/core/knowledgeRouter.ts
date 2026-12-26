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
  atlas: AtlasHighlight | null;
  glossaryTerm: GlossaryEntry | null;
  boostedVerseIds: string[];
  hasStrongMatch: boolean;
}

function scoreTriggers(raw: string, norm: string, triggers: readonly string[]): number {
  let score = 0;
  const rawLow = raw.toLowerCase();
  const phon = normalizePhoneticVariants(raw);
  for (const trig of triggers) {
    const tLow = trig.toLowerCase();
    const tNorm = normalizeQueryText(trig);
    const tPhon = normalizePhoneticVariants(trig);
    if (!tLow) continue;
    if (
      rawLow.includes(tLow) ||
      (tNorm.length >= 3 && norm.includes(tNorm)) ||
      (tPhon.length >= 3 && phon.includes(tPhon))
    ) {
      score += tLow.includes(' ') ? 3.2 : tLow.length >= 6 ? 2.4 : 1.7;
    }
  }
  return score;
}

function safeFilterVerses(ids: string[], blockDistress: boolean): string[] {
  return blockDistress ? ids.filter((id) => !isVerseBlockedInDistress(id)) : [...ids];
}

export function routeKnowledgeModules(
  rawQuery: string,
  options: { blockDistress: boolean; lang: 'bn' | 'en' | 'hi' }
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

  // 1. Check Doubt Resolvers (37 tough objections) — skip if direct factual hit already found
  let bestDoubt: DoubtResolverEntry | null = null;
  let bestDoubtScore = 0;
  if (!factual) {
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

  // 2. Check Upadesh Playbooks (78 real-life dilemmas)
  // NEVER trigger a generic emotional/decision playbook on a factual question!
  let bestPlaybook: UpadeshPlaybook | null = null;
  let bestPbScore = 0;
  if (!factual && !isFactual) {
    for (const pb of UPADESH_PLAYBOOKS) {
      if (options.blockDistress && pb.suppressInCrisis) continue;
      const sc = scoreTriggers(rawQuery, norm, pb.triggers);
      if (sc > bestPbScore) {
        bestPbScore = sc;
        bestPlaybook = pb;
      }
    }
    if (bestPbScore < 1.8) bestPlaybook = null;
    if (bestPlaybook) {
      for (const vid of safeFilterVerses(bestPlaybook.verseIds, options.blockDistress)) boostSet.add(vid);
    }
  }

  // 3. Check Gita Atlas / Encyclopedia / Epithets / Chapters
  let atlas: AtlasHighlight | null = null;

  // 3a. Krishna Epithets ("কেশব শব্দের অর্থ", "vasudeva", "hrishikesha", etc.)
  for (const ep of KRISHNA_EPITHETS) {
    const names = [ep.sanskrit, ep.iast.toLowerCase(), ep.id];
    const bnMap: Record<string, string> = {
      keshava: 'কেশব', hrishikesha: 'হৃষীকেশ', madhusudana: 'মধুসূদন', govinda: 'গোবিন্দ',
      janardana: 'জনার্দন', achyuta: 'অচ্যুত', vasudeva: 'বাসুদেব', yogeshwara: 'যোগেশ্বর',
      purushottama: 'পুরুষোত্তম', jagannivasa: 'জগন্নিবাস', madhava: 'মাধব', varshneya: 'বার্ষ্ণেয়',
      kamalapatraksha: 'কমলপত্রাক্ষ', parameshvara: 'পরমেশ্বর', mahayogeshvara: 'মহাযোগেশ্বর', hari: 'হরি',
    };
    const bnName = bnMap[ep.id];
    if (names.some((n) => rawLow.includes(n.toLowerCase())) || (bnName && rawLow.includes(bnName))) {
      const safeIds = safeFilterVerses(ep.verseIds, options.blockDistress);
      atlas = {
        kind: 'epithet',
        id: ep.id,
        title: {
          bn: `${ep.sanskrit} (${bnName || ep.iast})`,
          en: `${ep.sanskrit} · ${ep.iast}`,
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

  // 3c. 18-Chapter Summary Queries ("অধ্যায় ২ সারসংক্ষেপ", "chapter 12 summary", "১৮ অধ্যায়ের সারসংক্ষেপ")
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
      const chMatch = /(?:chapter|ch|অধ্যায়|अध्याय)\s*([1-9][0-9]?)\b/.exec(rawLow);
      if (chMatch && /(summary|overview|about|সারসংক্ষেপ|মূল কথা|বিষয়|सारांश|सार)/.test(rawLow)) {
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
      const sc = scoreTriggers(rawQuery, norm, t.triggers);
      if (sc > bestTScore) {
        bestTScore = sc;
        bestTattva = t;
      }
    }
    if (bestTattva && bestTScore >= 1.7) {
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

  // 4. Glossary Term Lookup (287 verified terms)
  let glossaryTerm: GlossaryEntry | null = null;
  const asksDef = /(অর্থ|মানে|কাকে বলে|meaning|what is|define|अर्थ|मतलब|किसे कहते)/.test(rawLow);
  if (!factual && (asksDef || (!isFactual && !atlas && !bestDoubt && !bestPlaybook))) {
    for (const g of SANSKRIT_GLOSSARY) {
      const iastClean = g.iast.toLowerCase().replace(/[^a-z\s-]/g, '');
      const bnWord = g.meaning.bn.split(/[ ,—(]/)[0]?.trim() || '';
      if (
        (g.sanskrit.length >= 2 && rawQuery.includes(g.sanskrit)) ||
        (iastClean.length >= 5 && rawLow.includes(iastClean)) ||
        (asksDef && bnWord.length >= 4 && rawQuery.includes(bnWord))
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
    atlas: factual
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
