import { useRef, useState } from 'react';
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, MessageSquareText, BookOpen, Share2 } from 'lucide-react';
import { getDailyFiveVerses } from '../utils/matcher';
import { UI_STRINGS } from '../data/translations';
import { AudioPlayer } from './AudioPlayer';
import type { Language, VerseRecord } from '../types/gita';

interface DailySwipeDeckProps {
  language: Language;
  savedVerseIds: string[];
  onToggleSave: (verseId: string) => void;
  onReadFull: (verseId: string) => void;
  onAskAbout: (verseId: string) => void;
  onShare: (verse: VerseRecord) => void;
}

export function DailySwipeDeck({
  language,
  savedVerseIds,
  onToggleSave,
  onReadFull,
  onAskAbout,
  onShare,
}: DailySwipeDeckProps) {
  const s = UI_STRINGS[language].daily;
  const deck = getDailyFiveVerses();
  const [index, setIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);

  const current = deck[index];
  const isSaved = current ? savedVerseIds.includes(current.id) : false;

  const goPrev = () => setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  const goNext = () => setIndex((prev) => (prev + 1) % deck.length);

  const handlePointerDown = (clientX: number) => {
    pointerStartX.current = clientX;
  };

  const handlePointerUp = (clientX: number) => {
    if (pointerStartX.current === null) return;
    const delta = clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  if (!current) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <p className="text-xs text-[var(--ink-faint)] font-mono-tabular">
          {new Date().toLocaleDateString(language === 'en' ? 'en-US' : language === 'bn' ? 'bn-BD' : 'hi-IN', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
          {' · '}
          {s.cardOf} {index + 1} / {deck.length}
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl">
          {s.subtitle}
        </p>
      </header>

      {/* Progress dots / interactive selector */}
      <div className="flex items-center gap-2" role="tablist" aria-label="Daily 5 verses">
        {deck.map((v, idx) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={idx === index}
            aria-label={`${s.cardOf} ${idx + 1}: Bhagavad Gita ${v.chapter}.${v.verse}`}
            onClick={() => setIndex(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === index
                ? 'w-10 bg-[var(--accent)]'
                : 'w-4 bg-[var(--line)] hover:bg-[var(--ink-faint)]'
            }`}
          />
        ))}
      </div>

      {/* Swipeable Verse Card */}
      <article
        onTouchStart={(e) => {
          const x = e.touches[0]?.clientX;
          if (x !== undefined) handlePointerDown(x);
        }}
        onTouchEnd={(e) => {
          const x = e.changedTouches[0]?.clientX;
          if (x !== undefined) handlePointerUp(x);
        }}
        onMouseDown={(e) => handlePointerDown(e.clientX)}
        onMouseUp={(e) => handlePointerUp(e.clientX)}
        className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-10 space-y-6 select-none transition-opacity"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div className="space-y-0.5">
            <p className="text-sm font-mono-tabular font-medium text-[var(--accent)]">
              {language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita'} · {current.chapter}.{current.verse}
            </p>
            <p className="text-xs text-[var(--ink-faint)]">{current.sourceAttribution}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(current.id)}
              aria-pressed={isSaved}
              aria-label={isSaved ? s.saved : s.save}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isSaved
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent)]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {isSaved ? s.saved : s.save}
            </button>
            <button
              type="button"
              onClick={() => onShare(current)}
              aria-label={s.share}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <p className="font-devanagari text-xl sm:text-2xl leading-relaxed text-[var(--ink)]">
            {current.sanskrit}
          </p>
          <p className="text-xs sm:text-sm italic text-[var(--ink-faint)] leading-relaxed">
            {current.transliteration}
          </p>
        </div>

        <div className="w-12 h-px bg-[var(--line)]" />

        <p className="font-serif-display text-2xl sm:text-[1.7rem] leading-snug text-[var(--ink)]">
          “{current.translation[language]}”
        </p>

        <div>
          <AudioPlayer
            verse={current}
            language={language}
            scopeId={`daily-${current.id}`}
            compact
            showWordSync={false}
          />
        </div>

        <div className="rounded-lg bg-[var(--surface-subtle)] p-4 space-y-1">
          <p className="text-xs font-semibold text-[var(--ink)]">
            {UI_STRINGS[language].library.contextTitle}
          </p>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
            {current.context[language]}
          </p>
        </div>

        {/* One-Tap Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onReadFull(current.id)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            {s.readFull}
          </button>
          <button
            type="button"
            onClick={() => onAskAbout(current.id)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors whitespace-nowrap"
          >
            <MessageSquareText className="w-4 h-4" aria-hidden="true" />
            {s.askAbout}
          </button>
        </div>
      </article>

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          {s.prev}
        </button>
        <span className="text-xs text-[var(--ink-faint)] font-mono-tabular">
          {index + 1} / {deck.length}
        </span>
        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
        >
          {s.next}
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
