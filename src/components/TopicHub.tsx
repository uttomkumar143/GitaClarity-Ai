import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, Compass, Layers, MessageCircleHeart, Wind } from 'lucide-react';
import { TOPIC_HUBS } from '../data/starters';
import { getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import type { Language, TopicId } from '../types/gita';

const GitaAtlasView = lazy(() =>
  import('./GitaAtlasView').then((m) => ({ default: m.GitaAtlasView }))
);

interface TopicHubProps {
  language: Language;
  initialTopicId?: TopicId;
  onOpenVerse: (verseId: string) => void;
  onAskTopic?: (prompt: string) => void;
  onOpenDhyana?: () => void;
}

export function TopicHub({ language, initialTopicId, onOpenVerse, onAskTopic, onOpenDhyana }: TopicHubProps) {
  const s = UI_STRINGS[language].topics;
  const [activeTopic, setActiveTopic] = useState<TopicId>(initialTopicId || 'anxiety');
  const [mode, setMode] = useState<'themes' | 'atlas'>('themes');

  useEffect(() => {
    if (initialTopicId) {
      setActiveTopic(initialTopicId);
      setMode('themes');
    }
  }, [initialTopicId]);

  const selected = TOPIC_HUBS.find((t) => t.id === activeTopic) || TOPIC_HUBS[0];

  const buildTopicPrompt = () => {
    const title = selected.title[language];
    if (language === 'bn') return `${title} নিয়ে গীতার আলোকে আমাকে শান্ত ও স্পষ্ট পথনির্দেশ দিন।`;
    if (language === 'hi') return `${title} के विषय में गीता के आलोक में मुझे शांत और स्पष्ट मार्गदर्शन दें।`;
    return `Guide me clearly using the Bhagavad Gita on ${title}.`;
  };

  const askLabel =
    language === 'bn'
      ? 'এই বিষয়ে কৃষ্ণকে জিজ্ঞাসা করুন'
      : language === 'hi'
        ? 'इस विषय पर कृष्ण से पूछें'
        : 'Ask Krishna about this theme';

  const modeLabels = {
    themes:
      language === 'bn'
        ? 'জীবনের বিষয়সমূহ'
        : language === 'hi'
          ? 'जीवन के विषय'
          : 'Life Themes',
    atlas:
      language === 'bn'
        ? 'সম্পূর্ণ গীতা ও শ্রীকৃষ্ণ অ্যাটলাস'
        : language === 'hi'
          ? 'संपूर्ण गीता व श्रीकृष्ण एटलस'
          : 'Complete Gita & Krishna Atlas',
    loading:
      language === 'bn'
        ? 'জ্ঞান-অ্যাটলাস খুলছে…'
        : language === 'hi'
          ? 'ज्ञान-एटलस खुल रहा है…'
          : 'Opening Knowledge Atlas…',
  };

  return (
    <div className="space-y-6 animate-gentle-rise">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            {s.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl">
            {s.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex p-1 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setMode('themes')}
              aria-pressed={mode === 'themes'}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                mode === 'themes'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              {modeLabels.themes}
            </button>
            <button
              type="button"
              onClick={() => setMode('atlas')}
              aria-pressed={mode === 'atlas'}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                mode === 'atlas'
                  ? 'bg-gradient-to-r from-[#C89B3C] to-[#E9C87A] text-[#070B14]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              {modeLabels.atlas}
            </button>
          </div>
          {onOpenDhyana && (
            <button
              type="button"
              onClick={onOpenDhyana}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#F5C563]/40 bg-[#F5C563]/10 text-[#F7CE68] text-xs font-medium hover:bg-[#F5C563]/20 cursor-pointer"
            >
              <Wind className="w-3.5 h-3.5" aria-hidden="true" />
              {language === 'bn' ? 'ধ্যান ও জার্নাল' : language === 'hi' ? 'ध्यान व जर्नल' : 'Dhyana & Journal'}
            </button>
          )}
        </div>
      </header>

      {mode === 'atlas' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-10 text-center text-sm text-[#E9C87A]">
              {modeLabels.loading}
            </div>
          }
        >
          <GitaAtlasView
            language={language}
            onOpenVerse={onOpenVerse}
            onAskQuestion={onAskTopic}
          />
        </Suspense>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TOPIC_HUBS.map((topic) => {
              const isSelected = topic.id === activeTopic;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopic(topic.id)}
                  aria-pressed={isSelected}
                  className={`text-left rounded-xl border p-4 space-y-1.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50'
                      : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[var(--ink)]">{topic.title[language]}</p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {topic.subtitle[language]}
                  </p>
                  <p className="text-xs font-mono-tabular text-[var(--ink-faint)] pt-1">
                    {topic.verseIds.length} {s.versesCount}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Topic Collection */}
          <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
              <div className="space-y-1.5">
                <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                  {selected.title[language]}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] max-w-2xl">
                  {selected.description[language]}
                </p>
              </div>
              {onAskTopic && (
                <button
                  type="button"
                  onClick={() => onAskTopic(buildTopicPrompt())}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                  {askLabel}
                </button>
              )}
            </div>

            {(() => {
              const resolved = selected.verseIds
                .map((vid) => getVerifiedVerseById(vid))
                .filter((v): v is NonNullable<typeof v> => Boolean(v));
              if (resolved.length === 0) {
                return (
                  <p className="text-sm text-[var(--ink-muted)] py-4">
                    {language === 'bn'
                      ? 'এই বিষয়ে কোনো যাচাইকৃত শ্লোক পাওয়া যায়নি।'
                      : language === 'hi'
                        ? 'इस विषय में कोई प्रमाणित श्लोक उपलब्ध नहीं है।'
                        : 'No verified verses available for this topic.'}
                  </p>
                );
              }
              return (
                <ul className="divide-y divide-[var(--line)]">
                  {resolved.map((v) => (
                    <li key={v.id} className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-2 max-w-2xl">
                        <p className="text-xs font-mono-tabular font-medium text-[var(--accent)]">
                          {language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita'} · {v.chapter}.{v.verse}
                        </p>
                        <p className="font-serif-display text-xl leading-snug text-[var(--ink)]">
                          {v.translation[language]}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                          {v.whyThisVerse[language]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenVerse(v.id)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        {s.explore}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </section>
        </>
      )}
    </div>
  );
}
