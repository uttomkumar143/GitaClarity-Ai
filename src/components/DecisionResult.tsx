import { useState } from 'react';
import { BookOpen, Share2 } from 'lucide-react';
import { UI_STRINGS } from '../data/translations';
import { AudioPlayer } from './AudioPlayer';
import type { InterpretationLens, Language, VerseRecord } from '../types/gita';

interface DecisionResultProps {
  verses: VerseRecord[];
  language: Language;
  defaultLens: InterpretationLens;
  onOpenVerse: (verseId: string) => void;
  onShareVerse: (verse: VerseRecord) => void;
}

export function DecisionResult({
  verses,
  language,
  defaultLens,
  onOpenVerse,
  onShareVerse,
}: DecisionResultProps) {
  const s = UI_STRINGS[language].result;
  const [lens, setLens] = useState<InterpretationLens>(defaultLens);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--ink-faint)]">{s.citationNote}</p>
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--line)]"
          role="tablist"
          aria-label="Interpretation lens"
        >
          {(['modern', 'advaita', 'bhakti'] as InterpretationLens[]).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={lens === item}
              onClick={() => setLens(item)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lens === item
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {s.lensLabels[item]}
            </button>
          ))}
        </div>
      </div>

      {verses.map((verse) => (
        <article
          key={verse.id}
          className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
            <button
              type="button"
              onClick={() => onOpenVerse(verse.id)}
              className="text-sm font-mono-tabular font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              {language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita'} {verse.chapter}.{verse.verse}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenVerse(verse.id)}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                {s.readFullBtn}
              </button>
              <button
                type="button"
                onClick={() => onShareVerse(verse)}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                {s.shareBtn}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-devanagari text-lg leading-relaxed text-[var(--ink)]">
              {verse.sanskrit}
            </p>
            <p className="font-serif-display text-xl italic leading-relaxed text-[var(--ink)]">
              {verse.translation[language]}
            </p>
            <div className="pt-1">
              <AudioPlayer
                verse={verse}
                language={language}
                scopeId={`decision-${verse.id}`}
                compact
                showWordSync={false}
              />
            </div>
          </div>

          {/* 4-Part Structured Verified Guidance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--line)]">
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-[var(--ink)]">{s.contextLabel}</h4>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {verse.context[language]}
              </p>
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-[var(--ink)]">
                {language === 'bn'
                  ? `${s.lensLabels[lens]} দৃষ্টিভঙ্গি`
                  : language === 'hi'
                    ? `${s.lensLabels[lens]} दृष्टि`
                    : `${s.lensLabels[lens]} lens`}
              </h4>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {verse.interpretations[lens][language]}
              </p>
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-[var(--sage)]">{s.whyLabel}</h4>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {verse.whyThisVerse[language]}
              </p>
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-[var(--accent)]">{s.notMeanLabel}</h4>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {verse.whatItDoesNotMean[language]}
              </p>
            </div>
          </div>

          <p className="text-xs text-[var(--ink-faint)] pt-1">
            {verse.sourceAttribution}
          </p>
        </article>
      ))}
    </div>
  );
}
