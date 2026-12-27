import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  HelpCircle,
  MessageCircleHeart,
  Search,
  Sparkles,
  ScrollText,
  Star,
} from 'lucide-react';
import {
  CHAPTER_ATLAS,
  GITA_SHATKAS,
  GITA_TATTVAS,
  type TattvaCategory,
} from '../core/gitaEncyclopedia';
import {
  ARJUNA_QA_MAP,
  DEAR_DEVOTEE_QUALITIES,
  FOUR_SEEKERS,
  KRISHNA_EPITHETS,
  KRISHNA_TEACHING_PSYCHOLOGY,
  PARTHASARATHI_CONTEXT,
  VIBHUTI_VISHWARUPA_GUIDE,
} from '../core/krishnaAtlas';
import { KRISHNA_108_NAMES, KRISHNA_108_STATS } from '../core/krishna108Names';
import { SANSKRIT_GLOSSARY, type GlossaryCategory } from '../core/sanskritGlossary';
import { DOUBT_RESOLVERS } from '../core/doubtResolver';
import { MemoryNodesBg } from './MemoryNodesBg';
import type { Language } from '../types/gita';

export type AtlasTab = 'krishna' | 'names108' | 'arjuna' | 'encyclopedia' | 'doubts' | 'glossary';

interface GitaAtlasViewProps {
  language: Language;
  initialTab?: AtlasTab;
  onOpenVerse: (verseId: string) => void;
  onAskQuestion?: (prompt: string) => void;
}

const TAB_LABELS: Record<AtlasTab, Record<Language, string>> = {
  krishna: { bn: 'শ্রীকৃষ্ণ ও তাঁর উপদেশ', en: 'Shri Krishna', hi: 'श्रीकृष्ण एवं उपदेश' },
  names108: { bn: '১০৮ নাম (শতনাম)', en: '108 Names', hi: '108 नाम (शतनाम)' },
  arjuna: { bn: 'অর্জুনের ২২ প্রশ্ন', en: "Arjuna's 22 Q&As", hi: 'अर्जुन के 22 प्रश्न' },
  encyclopedia: { bn: 'গীতার তত্ত্ব ও গুণ-বিভাগ', en: 'Tattvas & Chapters', hi: 'गीता तत्व व अध्याय' },
  doubts: { bn: 'সংশয় নিবারণ (৩৭)', en: 'Doubt Resolvers (37)', hi: 'संशय निवारण (37)' },
  glossary: { bn: 'সংস্কৃত শব্দকোষ', en: 'Sanskrit Glossary', hi: 'संस्कृत शब्दकोश' },
};

const TATTVA_CAT_LABELS: Record<'all' | TattvaCategory, Record<Language, string>> = {
  all: { bn: 'সব', en: 'All', hi: 'सभी' },
  four_yogas: { bn: 'চার যোগ', en: 'Four Yogas', hi: 'चार योग' },
  metaphysics: { bn: 'তত্ত্বজ্ঞান', en: 'Metaphysics', hi: 'तत्वज्ञान' },
  psychology: { bn: 'মনস্তত্ত্ব', en: 'Mind & Psychology', hi: 'मनोविज्ञान' },
  gunas_taxonomy: { bn: 'তিন গুণ ও স্বভাব', en: 'Three Gunas', hi: 'त्रिगुण विभाग' },
  triads_17_18: { bn: 'অধ্যায় ১৭–১৮ ত্রিবিধ', en: 'Ch 17–18 Triads', hi: 'अध्याय 17–18' },
};

const GLOSSARY_CAT_LABELS: Record<'all' | GlossaryCategory, Record<Language, string>> = {
  all: { bn: 'সব', en: 'All', hi: 'सभी' },
  yoga: { bn: 'যোগ', en: 'Yoga', hi: 'योग' },
  mind: { bn: 'মন', en: 'Mind', hi: 'मन' },
  ethics: { bn: 'ধর্ম ও নীতি', en: 'Ethics', hi: 'धर्म व नीति' },
  gunas: { bn: 'গুণ', en: 'Gunas', hi: 'गुण' },
  metaphysics: { bn: 'দর্শন', en: 'Metaphysics', hi: 'दर्शन' },
  devotion: { bn: 'ভক্তি', en: 'Devotion', hi: 'भक्ति' },
  action: { bn: 'কর্ম', en: 'Action', hi: 'कर्म' },
  wisdom: { bn: 'প্রজ্ঞা', en: 'Wisdom', hi: 'विवेक' },
};

function formatVerseBadge(id: string): string {
  return id.replace(/^BG-/, '');
}

export function GitaAtlasView({
  language,
  initialTab = 'krishna',
  onOpenVerse,
  onAskQuestion,
}: GitaAtlasViewProps) {
  const [activeTab, setActiveTab] = useState<AtlasTab>(initialTab);
  const [tattvaCat, setTattvaCat] = useState<'all' | TattvaCategory>('all');
  const [expandedChapter, setExpandedChapter] = useState<number | null>(2);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCat, setGlossaryCat] = useState<'all' | GlossaryCategory>('all');
  const [doubtQuery, setDoubtQuery] = useState('');
  const [expandedDoubtId, setExpandedDoubtId] = useState<string | null>(null);
  const [namesQuery, setNamesQuery] = useState('');
  const [namesFilter, setNamesFilter] = useState<'all' | 'gita_canonical' | 'puranic_tradition'>('all');

  const filteredNames108 = useMemo(() => {
    const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const q = fold(namesQuery.trim());
    return KRISHNA_108_NAMES.filter((n) => {
      if (namesFilter !== 'all' && n.provenance !== namesFilter) return false;
      if (!q) return true;
      return (
        String(n.serial) === q ||
        n.id.toLowerCase().includes(q) ||
        n.bengali.toLowerCase().includes(q) ||
        n.sanskrit.toLowerCase().includes(q) ||
        fold(n.iast).includes(q) ||
        fold(n.meaning[language]).includes(q) ||
        n.aliases.some((a) => fold(a).includes(q))
      );
    });
  }, [namesFilter, namesQuery, language]);

  const filteredTattvas = useMemo(
    () => (tattvaCat === 'all' ? GITA_TATTVAS : GITA_TATTVAS.filter((t) => t.category === tattvaCat)),
    [tattvaCat]
  );

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return SANSKRIT_GLOSSARY.filter((entry) => {
      if (glossaryCat !== 'all' && entry.category !== glossaryCat) return false;
      if (!q) return true;
      return (
        entry.sanskrit.toLowerCase().includes(q) ||
        entry.iast.toLowerCase().includes(q) ||
        entry.meaning[language].toLowerCase().includes(q) ||
        entry.example[language].toLowerCase().includes(q)
      );
    });
  }, [glossaryCat, glossaryQuery, language]);

  const filteredDoubts = useMemo(() => {
    const q = doubtQuery.trim().toLowerCase();
    if (!q) return DOUBT_RESOLVERS;
    return DOUBT_RESOLVERS.filter(
      (d) =>
        d.question[language].toLowerCase().includes(q) ||
        d.validate[language].toLowerCase().includes(q) ||
        d.reframe[language].toLowerCase().includes(q)
    );
  }, [doubtQuery, language]);

  const labels = {
    askBtn:
      language === 'bn'
        ? 'কৃষ্ণকে জিজ্ঞাসা করুন'
        : language === 'hi'
          ? 'कृष्ण से पूछें'
          : 'Ask Krishna',
    openVerse:
      language === 'bn' ? 'শ্লোক পড়ুন' : language === 'hi' ? 'श्लोक पढ़ें' : 'Read verse',
    krishnaCount: language === 'bn' ? 'শ্রীকৃষ্ণ' : language === 'hi' ? 'श्रीकृष्ण' : 'Krishna',
    arjunaCount: language === 'bn' ? 'অর্জুন' : language === 'hi' ? 'अर्जुन' : 'Arjuna',
    sanjayaCount: language === 'bn' ? 'সঞ্জয়' : language === 'hi' ? 'संजय' : 'Sanjaya',
    dhritaCount: language === 'bn' ? 'ধৃতরাষ্ট্র' : language === 'hi' ? 'धृतराष्ट्र' : 'Dhritarashtra',
    searchGlossary:
      language === 'bn'
        ? 'শব্দ বা অর্থ খুঁজুন (যেমন: স্থিতপ্রজ্ঞ, ধর্ম)...'
        : language === 'hi'
          ? 'शब्द या अर्थ खोजें (जैसे: स्थितप्रज्ञ, धर्म)...'
          : 'Search term or meaning (e.g., karma, equanimity)...',
    searchDoubts:
      language === 'bn'
        ? 'কোনো সংশয় বা প্রশ্ন খুঁজুন...'
        : language === 'hi'
          ? 'कोई संशय या प्रश्न खोजें...'
          : 'Filter doubts or objections...',
    epTitle:
      language === 'bn'
        ? 'গীতায় ব্যবহৃত শ্রীকৃষ্ণের ১৬টি প্রামাণিক নাম'
        : language === 'hi'
          ? 'गीता में प्रयुक्त श्रीकृष्ण के 16 प्रमाणित नाम'
          : '16 Canonical Epithets of Shri Krishna in the Gita',
    stagesTitle:
      language === 'bn'
        ? 'শ্রীকৃষ্ণের ৬-স্তর শিক্ষণ-মনস্তত্ত্ব'
        : language === 'hi'
          ? 'श्रीकृष्ण का 6-चरणीय शिक्षण मनोविज्ञान'
          : '6-Stage Teaching Psychology of Shri Krishna',
    seekersTitle:
      language === 'bn'
        ? 'চার প্রকার সাধক (অধ্যায় ৭.১৬)'
        : language === 'hi'
          ? 'चार प्रकार के साधक (अध्याय 7.16)'
          : 'Four Types of Seekers (Ch 7.16)',
    dearTitle:
      language === 'bn'
        ? 'প্রিয় ভক্তের গুণাবলি (অধ্যায় ১২)'
        : language === 'hi'
          ? 'प्रिय भक्त के लक्षण (अध्याय 12)'
          : 'Qualities of the Dear Seeker (Ch 12)',
    shatkasTitle:
      language === 'bn'
        ? 'গীতার তিনটি ষটক (১৮ অধ্যায়ের কাঠামো)'
        : language === 'hi'
          ? 'गीता के तीन षटक (18 अध्यायों की संरचना)'
          : 'The Three Shatkas (18-Chapter Arc)',
    chaptersTitle:
      language === 'bn'
        ? '১৮ অধ্যায়ের সংক্ষিপ্ত চিত্র ও বক্তার অনুপাত'
        : language === 'hi'
          ? '18 अध्यायों का सार व वक्ता अनुपात'
          : '18 Chapters with Canonical Speaker Ratios',
    tattvasTitle:
      language === 'bn'
        ? 'গীতার ৪৪টি মূল তত্ত্ব ও গুণ-বিভাগ'
        : language === 'hi'
          ? 'गीता के 44 मूल तत्व व गुण-विभाग'
          : '44 Core Gita Tattvas & Taxonomies',
    noMatches:
      language === 'bn'
        ? 'কোনো মিল পাওয়া যায়নি। অন্য শব্দ লিখে চেষ্টা করুন।'
        : language === 'hi'
          ? 'कोई परिणाम नहीं मिला। कृपया दूसरा शब्द लिखें।'
          : 'No matching entries found. Try another keyword.',
    tapExplore:
      language === 'bn'
        ? 'বিস্তারিত পড়তে ক্লিক করুন'
        : language === 'hi'
          ? 'विस्तार से पढ़ें'
          : 'Tap to inspect reasoning',
  };

  return (
    <div className="space-y-6 animate-gentle-rise">
      {/* Sacred Atlas Navigation Pills */}
      <div
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#070B14]/85 border border-[#C89B3C]/25"
        role="tablist"
        aria-label={language === 'bn' ? 'গীতা জ্ঞান-অ্যাটলাস' : language === 'hi' ? 'गीता ज्ञान-एटलस' : 'Gita Knowledge Atlas'}
      >
        {(
          [
            { id: 'krishna', Icon: Sparkles },
            { id: 'names108', Icon: Star },
            { id: 'arjuna', Icon: HelpCircle },
            { id: 'encyclopedia', Icon: BookOpen },
            { id: 'doubts', Icon: Compass },
            { id: 'glossary', Icon: ScrollText },
          ] as Array<{ id: AtlasTab; Icon: typeof Sparkles }>
        ).map(({ id, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#C89B3C] to-[#E9C87A] text-[#070B14] shadow-md'
                  : 'text-slate-300 hover:text-[#E9C87A] hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{TAB_LABELS[id][language]}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Shri Krishna & His Teachings */}
      {activeTab === 'krishna' && (
        <div className="space-y-6">
          <section className="gc-glass-gold relative overflow-hidden rounded-2xl p-6 sm:p-8 space-y-4">
            <MemoryNodesBg
              language={language}
              onSelectChapter={(ch) => {
                setActiveTab('encyclopedia');
                setExpandedChapter(ch);
              }}
              className="opacity-55"
            />
            <div className="relative z-10 space-y-4">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#E9C87A]">
              {PARTHASARATHI_CONTEXT.title[language]}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-3xl">
              {PARTHASARATHI_CONTEXT.roleSummary[language]}
            </p>
            <p className="text-xs text-slate-400 italic">{PARTHASARATHI_CONTEXT.disclaimer[language]}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {PARTHASARATHI_CONTEXT.roles.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-[#070B14]/70 border border-[#C89B3C]/20 p-4 space-y-2"
                >
                  <p className="text-sm font-semibold text-[#E9C87A]">{r.title[language]}</p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{r.detail[language]}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {r.verseIds.map((vid) => (
                      <button
                        key={vid}
                        type="button"
                        onClick={() => onOpenVerse(vid)}
                        className="px-2 py-0.5 rounded-md border border-[#C89B3C]/30 text-[11px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                      >
                        {formatVerseBadge(vid)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            </div>
          </section>

          {/* 16 Epithets */}
          <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-6 space-y-4">
            <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#E9C87A]">
              {labels.epTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {KRISHNA_EPITHETS.map((ep) => (
                <article
                  key={ep.id}
                  className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-medium text-[#E9C87A]">{ep.sanskrit}</span>
                      <span className="text-xs text-slate-400">{ep.iast}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-100">{ep.literalMeaning[language]}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{ep.contextualReason[language]}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                    <div className="flex flex-wrap gap-1">
                      {ep.verseIds.slice(0, 3).map((vid) => (
                        <button
                          key={vid}
                          type="button"
                          onClick={() => onOpenVerse(vid)}
                          className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[11px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                        >
                          {formatVerseBadge(vid)}
                        </button>
                      ))}
                    </div>
                    {onAskQuestion && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskQuestion(
                            language === 'bn'
                              ? `গীতায় শ্রীকৃষ্ণকে কেন “${ep.sanskrit}” বলা হয়েছে?`
                              : language === 'hi'
                                ? `गीता में श्रीकृष्ण को “${ep.sanskrit}” क्यों कहा गया है?`
                                : `Why is Shri Krishna called ${ep.iast} in the Gita?`
                          )
                        }
                        className="text-[11px] font-medium text-[#E9C87A] hover:underline cursor-pointer"
                      >
                        {labels.askBtn} →
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 6-Stage Teaching Psychology */}
          <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-6 space-y-4">
            <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#E9C87A]">
              {labels.stagesTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {KRISHNA_TEACHING_PSYCHOLOGY.map((st) => (
                <div
                  key={st.step}
                  className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-4 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#C89B3C]/20 text-[#E9C87A] text-xs font-mono-tabular font-bold flex items-center justify-center">
                      {st.step}
                    </span>
                    <p className="text-sm font-semibold text-slate-100">{st.title[language]}</p>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{st.description[language]}</p>
                  <div className="flex flex-wrap gap-1">
                    {st.verseIds.map((vid) => (
                      <button
                        key={vid}
                        type="button"
                        onClick={() => onOpenVerse(vid)}
                        className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[11px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                      >
                        {formatVerseBadge(vid)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Vibhuti, Vishwarupa, 4 Seekers & Dear Devotee */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[VIBHUTI_VISHWARUPA_GUIDE.vibhuti, VIBHUTI_VISHWARUPA_GUIDE.vishwarupa].map((block) => (
              <section
                key={block.title.en}
                className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 space-y-3"
              >
                <h4 className="font-serif-display text-lg font-semibold text-[#E9C87A]">
                  {block.title[language]}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {block.summary[language]}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {block.verseIds.map((vid) => (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => onOpenVerse(vid)}
                      className="px-2.5 py-1 rounded-md border border-[#C89B3C]/30 text-xs font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                    >
                      {formatVerseBadge(vid)}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-6 space-y-4">
            <h3 className="font-serif-display text-xl font-semibold text-[#E9C87A]">
              {labels.seekersTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {FOUR_SEEKERS.map((sk) => (
                <div
                  key={sk.id}
                  className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-4 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-[#E9C87A]">
                    {sk.sanskrit} · {sk.title[language]}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">{sk.description[language]}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#070B14]/80 border border-[#C89B3C]/25 p-4 space-y-1.5">
              <p className="text-sm font-semibold text-[#E9C87A]">{labels.dearTitle}</p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {DEAR_DEVOTEE_QUALITIES[language]}
              </p>
              <button
                type="button"
                onClick={() => onOpenVerse('BG-12.13')}
                className="text-xs font-medium text-[#E9C87A] hover:underline cursor-pointer"
              >
                {labels.openVerse} (12.13) →
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Arjuna's 22 Chronological Q&As */}
      {activeTab === 'arjuna' && (
        <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-serif-display text-2xl font-semibold text-[#E9C87A]">
              {TAB_LABELS.arjuna[language]}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {language === 'bn'
                ? 'অধ্যায় ১.২৮ থেকে অধ্যায় ১৮.৭৩ পর্যন্ত অর্জুনের প্রতিটি সংশয় ও শ্রীকৃষ্ণের শান্ত সমাধান।'
                : language === 'hi'
                  ? 'अध्याय 1.28 से अध्याय 18.73 तक अर्जुन के प्रत्येक प्रश्न और श्रीकृष्ण का शांत समाधान।'
                  : 'Chronological arc from BG 1.28 to BG 18.73 showing how Shri Krishna transforms despair into clarity.'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ARJUNA_QA_MAP.map((qa, idx) => (
              <article
                key={qa.id}
                className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-full bg-[#C89B3C]/15 text-[#E9C87A]">
                      #{idx + 1} · {language === 'bn' ? `অধ্যায় ${qa.chapter}` : language === 'hi' ? `अध्याय ${qa.chapter}` : `Ch ${qa.chapter}`}
                    </span>
                    <div className="flex gap-1">
                      {qa.questionVerseIds.slice(0, 1).map((vid) => (
                        <button
                          key={vid}
                          type="button"
                          onClick={() => onOpenVerse(vid)}
                          className="text-[11px] font-mono-tabular text-slate-300 hover:text-[#E9C87A] cursor-pointer"
                        >
                          {formatVerseBadge(vid)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-medium text-slate-100 leading-snug">
                    {qa.questionSummary[language]}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {qa.resolutionSummary[language]}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                  <div className="flex flex-wrap gap-1">
                    {qa.answerVerseIds.map((vid) => (
                      <button
                        key={vid}
                        type="button"
                        onClick={() => onOpenVerse(vid)}
                        className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[11px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                      >
                        {formatVerseBadge(vid)}
                      </button>
                    ))}
                  </div>
                  {onAskQuestion && (
                    <button
                      type="button"
                      onClick={() => onAskQuestion(qa.questionSummary[language])}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#E9C87A] hover:underline cursor-pointer"
                    >
                      <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
                      {labels.askBtn}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Encyclopedia (3 Shatkas, 18 Chapters w/ speaker ratios, 44 Tattvas) */}
      {activeTab === 'encyclopedia' && (
        <div className="space-y-6">
          {/* 3 Shatkas */}
          <section className="space-y-3">
            <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#E9C87A]">
              {labels.shatkasTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {GITA_SHATKAS.map((sh) => (
                <div
                  key={sh.id}
                  className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 space-y-2"
                >
                  <p className="text-sm font-semibold text-[#E9C87A]">{sh.title[language]}</p>
                  <p className="text-xs font-medium text-slate-200">{sh.focus[language]}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{sh.summary[language]}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 18 Chapters with exact speaker ratios */}
          <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 sm:p-6 space-y-4">
            <h3 className="font-serif-display text-xl font-semibold text-[#E9C87A]">
              {labels.chaptersTitle}
            </h3>
            <div className="space-y-2">
              {CHAPTER_ATLAS.map((ch) => {
                const isOpen = expandedChapter === ch.number;
                const sr = ch.speakerRatio;
                return (
                  <div
                    key={ch.number}
                    className="rounded-xl border border-[#C89B3C]/20 bg-[#070B14]/75 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedChapter(isOpen ? null : ch.number)}
                      className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#C89B3C]/15 border border-[#C89B3C]/30 text-[#E9C87A] text-xs font-mono-tabular font-semibold flex items-center justify-center shrink-0">
                          {ch.number}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-100">{ch.title[language]}</p>
                          <p className="text-[11px] text-slate-400">
                            {ch.sanskritName} · {ch.verseCount}{' '}
                            {language === 'bn' ? 'শ্লোক' : language === 'hi' ? 'श्लोक' : 'verses'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-tabular">
                        {sr.krishna > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#C89B3C]/15 text-[#E9C87A]">
                            {labels.krishnaCount}: {sr.krishna}
                          </span>
                        )}
                        {sr.arjuna > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200">
                            {labels.arjunaCount}: {sr.arjuna}
                          </span>
                        )}
                        {sr.sanjaya > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200">
                            {labels.sanjayaCount}: {sr.sanjaya}
                          </span>
                        )}
                        {sr.dhritarashtra > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-500/20 text-slate-300">
                            {labels.dhritaCount}: {sr.dhritarashtra}
                          </span>
                        )}
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/5 space-y-2.5 text-xs sm:text-sm text-slate-300">
                        <p>
                          <strong className="text-[#E9C87A]">
                            {language === 'bn' ? 'প্রসঙ্গ:' : language === 'hi' ? 'संदर्भ:' : 'Context:'}
                          </strong>{' '}
                          {ch.arjunaCrisis[language]}
                        </p>
                        <p>
                          <strong className="text-[#E9C87A]">
                            {language === 'bn' ? 'সমাধান:' : language === 'hi' ? 'समाधान:' : 'Resolution:'}
                          </strong>{' '}
                          {ch.krishnaResolution[language]}
                        </p>
                        <p>
                          <strong className="text-[#E9C87A]">
                            {language === 'bn' ? 'মূল শিক্ষা:' : language === 'hi' ? 'मुख्य सार:' : 'Takeaway:'}
                          </strong>{' '}
                          {ch.takeaways[language]}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {ch.keyVerseIds.map((vid) => (
                            <button
                              key={vid}
                              type="button"
                              onClick={() => onOpenVerse(vid)}
                              className="px-2.5 py-1 rounded-md border border-[#C89B3C]/30 text-xs font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                            >
                              {formatVerseBadge(vid)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 44 Tattvas */}
          <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-serif-display text-xl font-semibold text-[#E9C87A]">
                {labels.tattvasTitle}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'four_yogas', 'metaphysics', 'psychology', 'gunas_taxonomy', 'triads_17_18'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTattvaCat(cat)}
                      className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors ${
                        tattvaCat === cat
                          ? 'bg-[#C89B3C] text-[#070B14] font-semibold'
                          : 'bg-white/5 text-slate-300 hover:text-[#E9C87A]'
                      }`}
                    >
                      {TATTVA_CAT_LABELS[cat][language]}
                    </button>
                  )
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTattvas.map((t) => (
                <article
                  key={t.id}
                  className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-4 space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#E9C87A]">{t.title[language]}</h4>
                    <span className="text-xs text-slate-400">{t.sanskritTerm}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-100">{t.essence[language]}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{t.explanation[language]}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                    <div className="flex flex-wrap gap-1">
                      {t.verseIds.slice(0, 3).map((vid) => (
                        <button
                          key={vid}
                          type="button"
                          onClick={() => onOpenVerse(vid)}
                          className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[11px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                        >
                          {formatVerseBadge(vid)}
                        </button>
                      ))}
                    </div>
                    {onAskQuestion && (
                      <button
                        type="button"
                        onClick={() => onAskQuestion(t.title[language])}
                        className="text-[11px] font-medium text-[#E9C87A] hover:underline cursor-pointer"
                      >
                        {labels.askBtn} →
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: 37 Doubt Resolvers */}
      {activeTab === 'doubts' && (
        <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#E9C87A]">
              {TAB_LABELS.doubts[language]}
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={doubtQuery}
                onChange={(e) => setDoubtQuery(e.target.value)}
                placeholder={labels.searchDoubts}
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-[#070B14] border border-[#C89B3C]/25 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
              />
            </div>
          </div>

          {filteredDoubts.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">{labels.noMatches}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredDoubts.map((d) => {
                const open = expandedDoubtId === d.id;
                return (
                  <article
                    key={d.id}
                    className="rounded-xl bg-[#070B14]/80 border border-[#C89B3C]/20 p-4 space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedDoubtId(open ? null : d.id)}
                      className="w-full text-left space-y-1 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#E9C87A] leading-snug">
                        {d.question[language]}
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                        {d.validate[language]}
                      </p>
                      <p className="text-[11px] text-slate-400">{labels.tapExplore}</p>
                    </button>

                    {open && (
                      <div className="space-y-2 pt-2 border-t border-white/10 text-xs text-slate-200 leading-relaxed">
                        <p>{d.reframe[language]}</p>
                        <p>{d.logic[language]}</p>
                        <p className="italic text-[#E9C87A]/90">{d.analogy[language]}</p>
                        <p className="text-slate-400">{d.notMean[language]}</p>
                        <p className="text-cyan-200/90">{d.reflection[language]}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                      <div className="flex flex-wrap gap-1">
                        {d.verseIds.slice(0, 3).map((vid) => (
                          <button
                            key={vid}
                            type="button"
                            onClick={() => onOpenVerse(vid)}
                            className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[11px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                          >
                            {formatVerseBadge(vid)}
                          </button>
                        ))}
                      </div>
                      {onAskQuestion && (
                        <button
                          type="button"
                          onClick={() => onAskQuestion(d.question[language])}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#E9C87A] hover:underline cursor-pointer"
                        >
                          {labels.askBtn}
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Searchable 287-term Sanskrit Glossary */}
      {activeTab === 'glossary' && (
        <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#E9C87A]">
                {TAB_LABELS.glossary[language]}
              </h2>
              <p className="text-xs text-slate-400">
                {filteredGlossary.length} / {SANSKRIT_GLOSSARY.length}{' '}
                {language === 'bn' ? 'টি প্রামাণিক শব্দ' : language === 'hi' ? 'प्रमाणित शब्द' : 'verified terms'}
              </p>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={labels.searchGlossary}
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-[#070B14] border border-[#C89B3C]/25 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'yoga', 'mind', 'ethics', 'gunas', 'metaphysics', 'devotion', 'action', 'wisdom'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGlossaryCat(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors ${
                    glossaryCat === cat
                      ? 'bg-[#C89B3C] text-[#070B14] font-semibold'
                      : 'bg-white/5 text-slate-300 hover:text-[#E9C87A]'
                  }`}
                >
                  {GLOSSARY_CAT_LABELS[cat][language]}
                </button>
              )
            )}
          </div>

          {filteredGlossary.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">{labels.noMatches}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[65vh] overflow-y-auto pr-1">
              {filteredGlossary.map((g) => (
                <article
                  key={g.id}
                  className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-3.5 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-semibold text-[#E9C87A]">{g.sanskrit}</span>
                    <span className="text-[11px] text-slate-400">{g.iast}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-100">{g.meaning[language]}</p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{g.example[language]}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {g.verseIds.slice(0, 3).map((vid) => (
                      <button
                        key={vid}
                        type="button"
                        onClick={() => onOpenVerse(vid)}
                        className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[10px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                      >
                        {formatVerseBadge(vid)}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
      {/* TAB: Shri Krishna 108 Sacred Names (Ashtottara Shatanama) */}
      {activeTab === 'names108' && (
        <section className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#E9C87A]">
                {language === 'bn'
                  ? 'শ্রীকৃষ্ণের ১০৮টি পবিত্র নাম (অষ্টোত্তর শতনাম)'
                  : language === 'hi'
                    ? 'श्रीकृष्ण के 108 पावन नाम (अष्टोत्तर शतनाम)'
                    : '108 Sacred Names of Shri Krishna'}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {language === 'bn'
                  ? `মোট ${filteredNames108.length} / ১০৮ — ${KRISHNA_108_STATS.gitaCanonical}টি মূল গীতায় উল্লেখিত এবং ${KRISHNA_108_STATS.puranicTradition}টি পুরাণীয় ঐতিহ্য থেকে সংগৃহীত।`
                  : language === 'hi'
                    ? `कुल ${filteredNames108.length} / 108 — ${KRISHNA_108_STATS.gitaCanonical} मूल गीता में और ${KRISHNA_108_STATS.puranicTradition} पुराण परंपरा से।`
                    : `${filteredNames108.length} / 108 — ${KRISHNA_108_STATS.gitaCanonical} verified in the Gita and ${KRISHNA_108_STATS.puranicTradition} from Puranic tradition.`}
              </p>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={namesQuery}
                onChange={(e) => setNamesQuery(e.target.value)}
                aria-label={language === 'bn' ? '১০৮টি নাম খুঁজুন' : language === 'hi' ? '108 नाम खोजें' : 'Search 108 names'}
                placeholder={
                  language === 'bn'
                    ? 'নাম বা অর্থ খুঁজুন (যেমন: কেশব, গোপাল)...'
                    : language === 'hi'
                      ? 'नाम या अर्थ खोजें (जैसे: केशव, गोपाल)...'
                      : 'Search name or meaning (e.g. Keshava, Gopala)...'
                }
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-[#070B14] border border-[#C89B3C]/25 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                {
                  id: 'all',
                  label:
                    language === 'bn' ? 'সব ১০৮টি নাম' : language === 'hi' ? 'सभी 108 नाम' : 'All 108 Names',
                },
                {
                  id: 'gita_canonical',
                  label:
                    language === 'bn'
                      ? `গীতায় উল্লেখিত (${KRISHNA_108_STATS.gitaCanonical})`
                      : language === 'hi'
                        ? `गीता में (${KRISHNA_108_STATS.gitaCanonical})`
                        : `In Gita (${KRISHNA_108_STATS.gitaCanonical})`,
                },
                {
                  id: 'puranic_tradition',
                  label:
                    language === 'bn'
                      ? `পুরাণীয় ঐতিহ্য (${KRISHNA_108_STATS.puranicTradition})`
                      : language === 'hi'
                        ? `पुराण परंपरा (${KRISHNA_108_STATS.puranicTradition})`
                        : `Puranic Tradition (${KRISHNA_108_STATS.puranicTradition})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={namesFilter === f.id}
                onClick={() => setNamesFilter(f.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                  namesFilter === f.id
                    ? 'bg-[#C89B3C] text-[#070B14] font-semibold'
                    : 'bg-white/5 text-slate-200 hover:text-[#E9C87A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredNames108.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">{labels.noMatches}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[65vh] overflow-y-auto pr-1">
              {filteredNames108.map((n) => {
                const isCanon = n.provenance === 'gita_canonical';
                const displayMain = language === 'bn' ? n.bengali : language === 'hi' ? n.sanskrit : n.iast;
                const displaySub = language === 'bn' ? n.iast : language === 'hi' ? n.iast : n.sanskrit;
                return (
                  <article
                    key={n.id}
                    className="rounded-xl bg-[#070B14]/75 border border-[#C89B3C]/20 p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-[11px] font-mono-tabular text-[#E9C87A]/80 shrink-0">
                            #{n.serial}
                          </span>
                          <span className="text-base font-semibold text-[#E9C87A] truncate">
                            {displayMain}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">{displaySub}</span>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          isCanon
                            ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-200'
                            : 'bg-[#C89B3C]/10 border-[#C89B3C]/30 text-[#F7CE68]'
                        }`}
                      >
                        {isCanon
                          ? language === 'bn'
                            ? 'মূল ভগবদ্গীতা'
                            : language === 'hi'
                              ? 'मूल भगवद्गीता'
                              : 'Canonical Gita'
                          : language === 'bn'
                            ? 'পুরাণীয় ঐতিহ্য'
                            : language === 'hi'
                              ? 'पुराण परंपरा'
                              : 'Puranic Tradition'}
                      </span>
                      <p className="text-xs text-slate-200 leading-relaxed">{n.meaning[language]}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                      <div className="flex flex-wrap gap-1">
                        {isCanon &&
                          n.verseIds.slice(0, 3).map((vid) => (
                            <button
                              key={vid}
                              type="button"
                              onClick={() => onOpenVerse(vid)}
                              className="px-2 py-0.5 rounded border border-[#C89B3C]/30 text-[10px] font-mono-tabular text-[#E9C87A] hover:bg-[#C89B3C]/15 cursor-pointer"
                            >
                              {formatVerseBadge(vid)}
                            </button>
                          ))}
                      </div>
                      {onAskQuestion && (
                        <button
                          type="button"
                          onClick={() =>
                            onAskQuestion(
                              language === 'bn'
                                ? `${n.bengali} নামের অর্থ কী?`
                                : language === 'hi'
                                  ? `${n.sanskrit} नाम का अर्थ क्या है?`
                                  : `What is the meaning of the name ${n.iast}?`
                            )
                          }
                          className="text-[11px] font-medium text-[#E9C87A] hover:underline cursor-pointer"
                        >
                          {labels.askBtn} →
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
