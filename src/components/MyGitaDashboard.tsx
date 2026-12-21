import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { EDITION_TOTAL_VERSES } from '../data/chapters';
import { VERIFIED_VERSES, getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import type { DecisionRecord, Language } from '../types/gita';

interface MyGitaDashboardProps {
  language: Language;
  readVerseIds: string[];
  savedVerseIds: string[];
  lastReadVerseId: string;
  daysActive: string[];
  showDaysActive: boolean;
  decisions: DecisionRecord[];
  onToggleShowDays: () => void;
  onOpenVerse: (verseId: string) => void;
  onToggleSave: (verseId: string) => void;
  onDeleteDecision: (id: string) => void;
}

export function MyGitaDashboard({
  language,
  readVerseIds,
  savedVerseIds,
  lastReadVerseId,
  daysActive,
  showDaysActive,
  decisions,
  onToggleShowDays,
  onOpenVerse,
  onToggleSave,
  onDeleteDecision,
}: MyGitaDashboardProps) {
  const s = UI_STRINGS[language].mygita;
  const lastVerse = getVerifiedVerseById(lastReadVerseId) || VERIFIED_VERSES[0];
  const progressPct = Math.min(100, Math.round((readVerseIds.length / EDITION_TOTAL_VERSES) * 100));
  const ringR = 46;
  const ringC = 2 * Math.PI * ringR;
  const ringDashOffset = ringC * (1 - Math.max(readVerseIds.length / EDITION_TOTAL_VERSES, readVerseIds.length > 0 ? 0.015 : 0));

  const optionWord = language === 'bn' ? 'বিকল্প' : language === 'hi' ? 'विकल्प' : 'Option';
  const defaultDecLabel =
    language === 'bn' ? 'সিদ্ধান্ত ভাবনা' : language === 'hi' ? 'निर्णय चिंतन' : 'Decision reflection';

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)]">{s.subtitle}</p>
      </header>

      {/* Reading Progress Ring Card */}
      <section className="glass-cosmic-strong rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                <circle
                  cx={56}
                  cy={56}
                  r={ringR}
                  fill="none"
                  stroke="rgba(148,163,255,0.2)"
                  strokeWidth={8}
                />
                <circle
                  cx={56}
                  cy={56}
                  r={ringR}
                  fill="none"
                  stroke="#F5C563"
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringDashOffset}
                  style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-xl font-mono-tabular font-bold text-[#F5C563]">
                  {readVerseIds.length > 0 && progressPct === 0 ? '<1%' : `${progressPct}%`}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <p className="text-3xl sm:text-4xl font-mono-tabular font-semibold text-[var(--ink)]">
                {readVerseIds.length}{' '}
                <span className="text-lg font-normal text-[var(--ink-faint)]">
                  / {EDITION_TOTAL_VERSES}
                </span>
              </p>
              <p className="text-sm text-[var(--ink-muted)]">{s.progressLabel}</p>
              <p className="text-xs font-mono-tabular text-[var(--ink-faint)]">
                {VERIFIED_VERSES.length} {s.verifiedCountLabel}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 border-t md:border-t-0 md:border-l border-[var(--line)] pt-4 md:pt-0 md:pl-6">
            <label className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--ink)] cursor-pointer">
              <span>{s.daysToggle}</span>
              <input
                type="checkbox"
                checked={showDaysActive}
                onChange={onToggleShowDays}
                className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
              />
            </label>
            {showDaysActive && (
              <div className="space-y-1">
                <p className="text-2xl font-mono-tabular font-semibold text-[var(--sage)]">
                  {daysActive.length}
                </p>
                <p className="text-xs font-medium text-[var(--ink)]">{s.daysLabel}</p>
                <p className="text-xs text-[var(--ink-faint)] leading-relaxed">{s.daysGuiltFree}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Continue Where You Left Off */}
      <section className="glass-cosmic rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-mono-tabular text-[var(--accent)]">
            {s.resumeTitle} ·{' '}
            {language === 'bn'
              ? `ভগবদ্গীতা ${lastVerse.chapter}.${lastVerse.verse}`
              : language === 'hi'
                ? `भगवद्गीता ${lastVerse.chapter}.${lastVerse.verse}`
                : `Bhagavad Gita ${lastVerse.chapter}.${lastVerse.verse}`}
          </p>
          <p className="font-serif-display text-xl leading-snug text-[var(--ink)]">
            {lastVerse.translation[language]}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenVerse(lastVerse.id)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0"
        >
          {s.resumeBtn}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Saved Verses & Recent Decisions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="glass-cosmic rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--ink)]">
            {s.savedTitle} ({savedVerseIds.length})
          </h2>
          {savedVerseIds.length === 0 ? (
            <p className="text-sm text-[var(--ink-faint)]">{s.savedEmpty}</p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {savedVerseIds.map((vid) => {
                const v = getVerifiedVerseById(vid);
                if (!v) return null;
                return (
                  <li key={vid} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenVerse(v.id)}
                      className="text-left space-y-1 cursor-pointer group flex-1"
                    >
                      <p className="text-xs font-mono-tabular text-[var(--accent)] group-hover:underline">
                        {language === 'bn'
                          ? `গীতা ${v.chapter}.${v.verse}`
                          : language === 'hi'
                            ? `गीता ${v.chapter}.${v.verse}`
                            : `BG ${v.chapter}.${v.verse}`}
                      </p>
                      <p className="text-sm text-[var(--ink)] line-clamp-2 leading-relaxed">
                        {v.translation[language]}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(v.id)}
                      aria-label={s.savedTitle}
                      className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-[var(--accent)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="glass-cosmic rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--ink)]">
            {s.recentDecisionsTitle} ({decisions.length})
          </h2>
          {decisions.length === 0 ? (
            <p className="text-sm text-[var(--ink-faint)]">{s.recentDecisionsEmpty}</p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {decisions.map((dec) => (
                <li key={dec.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-[var(--ink)] line-clamp-2">
                        {dec.situation || defaultDecLabel}
                      </p>
                      <p className="text-xs font-mono-tabular text-[var(--ink-faint)]">
                        {new Date(dec.createdAt).toLocaleDateString(
                          language === 'bn' ? 'bn-BD' : language === 'hi' ? 'hi-IN' : 'en-US'
                        )}
                        {dec.selectedOption ? ` · ${optionWord} ${dec.selectedOption}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteDecision(dec.id)}
                      aria-label={language === 'bn' ? 'মুছুন' : language === 'hi' ? 'हटाएँ' : 'Delete'}
                      className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-lg text-[var(--ink-faint)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {dec.matchedVerseIds.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {dec.matchedVerseIds.map((vid) => {
                        const v = getVerifiedVerseById(vid);
                        if (!v) return null;
                        return (
                          <button
                            key={vid}
                            type="button"
                            onClick={() => onOpenVerse(vid)}
                            className="text-xs font-mono-tabular text-[var(--accent)] hover:underline cursor-pointer"
                          >
                            {language === 'bn'
                              ? `গীতা ${v.chapter}.${v.verse}`
                              : language === 'hi'
                                ? `गीता ${v.chapter}.${v.verse}`
                                : `BG ${v.chapter}.${v.verse}`}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
