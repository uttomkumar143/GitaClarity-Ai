import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TOPIC_HUBS } from '../data/starters';
import { getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import type { Language, TopicId } from '../types/gita';

interface TopicHubProps {
  language: Language;
  initialTopicId?: TopicId;
  onOpenVerse: (verseId: string) => void;
}

export function TopicHub({ language, initialTopicId, onOpenVerse }: TopicHubProps) {
  const s = UI_STRINGS[language].topics;
  const [activeTopic, setActiveTopic] = useState<TopicId>(initialTopicId || 'anxiety');

  useEffect(() => {
    if (initialTopicId) {
      setActiveTopic(initialTopicId);
    }
  }, [initialTopicId]);

  const selected = TOPIC_HUBS.find((t) => t.id === activeTopic) || TOPIC_HUBS[0];

  return (
    <div className="space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl">
          {s.subtitle}
        </p>
      </header>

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
        <div className="space-y-1.5 border-b border-[var(--line)] pb-4">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
            {selected.title[language]}
          </h2>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl">
            {selected.description[language]}
          </p>
        </div>

        <ul className="divide-y divide-[var(--line)]">
          {selected.verseIds.map((vid) => {
            const v = getVerifiedVerseById(vid);
            if (!v) return null;
            return (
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
            );
          })}
        </ul>
      </section>
    </div>
  );
}
