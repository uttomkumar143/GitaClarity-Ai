import { useState } from 'react';
import { BookOpen, Share2, ShieldAlert } from 'lucide-react';
import { UI_STRINGS } from '../data/translations';
import { getVerseSpeaker, SPEAKER_LABELS } from '../core/speakers';
import { AudioPlayer } from './AudioPlayer';
import type { InterpretationLens, Language, VerseRecord } from '../types/gita';

interface DecisionResultProps {
  verses: VerseRecord[];
  language: Language;
  defaultLens: InterpretationLens;
  guardrailNote?: string;
  onOpenVerse: (verseId: string) => void;
  onShareVerse: (verse: VerseRecord) => void;
}

export function DecisionResult({
  verses,
  language,
  defaultLens,
  guardrailNote,
  onOpenVerse,
  onShareVerse,
}: DecisionResultProps) {
  const s = UI_STRINGS[language].result;
  const [lens, setLens] = useState<InterpretationLens>(defaultLens);

  const guardHeading =
    language === 'bn'
      ? 'এটি যা বোঝায় না (ভুল প্রয়োগ থেকে সতর্কতা)'
      : language === 'hi'
        ? 'यह क्या नहीं कहता (दुरुपयोग से सावधानी)'
        : 'What this does NOT mean (misuse guard)';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--ink-faint)]">{s.citationNote}</p>
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--line)]"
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
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                lens === item
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {s.lensLabels[item]}
            </button>
          ))}
        </div>
      </div>

      {guardrailNote && (
        <div className="rounded-2xl border border-[#C89B3C]/40 bg-[#C89B3C]/10 p-4 sm:p-5 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              {guardHeading}
            </h4>
            <p className="text-sm leading-relaxed text-[var(--ink)]">{guardrailNote}</p>
          </div>
        </div>
      )}

      {verses.map((verse) => {
        const speaker = getVerseSpeaker(verse.id);
        const speakerLabel = SPEAKER_LABELS[speaker][language];
        const isKrishna = speaker === 'krishna';
        return (
          <article
            key={verse.id}
            className="gc-glass rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenVerse(verse.id)}
                  className="text-sm font-mono-tabular font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita'} {verse.chapter}.{verse.verse}
                </button>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                    isKrishna
                      ? 'border-[#C89B3C]/50 bg-[#C89B3C]/15 text-[var(--accent)]'
                      : 'border-[var(--line)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {speakerLabel}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenVerse(verse.id)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors motion-reduce:transition-none"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  {s.readFullBtn}
                </button>
                <button
                  type="button"
                  onClick={() => onShareVerse(verse)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors motion-reduce:transition-none"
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

            <p className="text-[11px] text-[var(--ink-faint)] pt-1">
              {verse.sourceAttribution}
            </p>
          </article>
        );
      })}
    </div>
  );
}
