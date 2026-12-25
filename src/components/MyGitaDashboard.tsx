import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, NotebookPen, Sparkles, Trash2, Wind } from 'lucide-react';
import { EDITION_TOTAL_VERSES } from '../data/chapters';
import { VERIFIED_VERSES, getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import {
  loadBookmarkNotes,
  loadDailyCheckIns,
  saveDailyCheckIn,
  type DailyCheckInEntry,
} from '../services/personalNotes';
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
  onOpenDhyana?: () => void;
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
  onOpenDhyana,
}: MyGitaDashboardProps) {
  const s = UI_STRINGS[language].mygita;
  const lastVerse = getVerifiedVerseById(lastReadVerseId) || VERIFIED_VERSES[0];
  const progressPct = Math.min(100, Math.round((readVerseIds.length / EDITION_TOTAL_VERSES) * 100));
  const ringR = 46;
  const ringC = 2 * Math.PI * ringR;
  const ringDashOffset = ringC * (1 - Math.max(readVerseIds.length / EDITION_TOTAL_VERSES, readVerseIds.length > 0 ? 0.015 : 0));

  const chaptersExplored = useMemo(() => {
    const chSet = new Set<number>();
    for (const id of readVerseIds) {
      const m = /^BG-(\d+)\.\d+$/.exec(id);
      if (m) chSet.add(Number(m[1]));
    }
    return chSet.size;
  }, [readVerseIds]);

  const bookmarkNotes = useMemo(() => loadBookmarkNotes(), [savedVerseIds]);
  const [checkIns, setCheckIns] = useState<DailyCheckInEntry[]>(() => loadDailyCheckIns());
  const todayIso = new Date().toISOString().slice(0, 10);
  const todayEntry = checkIns.find((c) => c.date === todayIso);
  const [checkInDraft, setCheckInDraft] = useState<string>(todayEntry?.reflection || '');
  const [checkInSaved, setCheckInSaved] = useState(false);

  const handleSaveCheckIn = () => {
    const trimmed = checkInDraft.trim();
    if (!trimmed) return;
    const updated = saveDailyCheckIn(lastVerse.id, trimmed);
    setCheckIns(updated);
    setCheckInSaved(true);
    window.setTimeout(() => setCheckInSaved(false), 1800);
  };

  const optionWord = language === 'bn' ? 'বিকল্প' : language === 'hi' ? 'विकल्प' : 'Option';
  const defaultDecLabel =
    language === 'bn' ? 'সিদ্ধান্ত ভাবনা' : language === 'hi' ? 'निर्णय चिंतन' : 'Decision reflection';

  const chaptersLabel =
    language === 'bn'
      ? `${chaptersExplored} / 18 অধ্যায় স্পর্শ করেছেন`
      : language === 'hi'
        ? `${chaptersExplored} / 18 अध्याय देखे गए`
        : `${chaptersExplored} / 18 chapters explored`;

  const noteBadgeLabel =
    language === 'bn' ? 'ব্যক্তিগত নোট' : language === 'hi' ? 'निजी टिप्पणी' : 'Personal note';

  const checkInTitle =
    language === 'bn'
      ? 'আজকের সান্ধ্য আত্মচিন্তন'
      : language === 'hi'
        ? 'आज का संध्या आत्मचिंतन'
        : 'Daily Evening Reflection';
  const checkInPrompt =
    language === 'bn'
      ? 'আজ কোন মুহূর্তে আপনি শান্ত থাকতে পেরেছেন, অথবা কোন চিন্তাটা ছেড়ে দিতে চান?'
      : language === 'hi'
        ? 'आज किस क्षण में आप शांत रह सके, या किस चिंता को जाने देना चाहते हैं?'
        : 'Where did you stay steady today, or what weight are you ready to let go tonight?';
  const checkInPlaceholder =
    language === 'bn'
      ? 'এক বা দুই লাইনে নিজের মতো লিখুন… (শুধু আপনার যন্ত্রেই সংরক্ষিত থাকে)'
      : language === 'hi'
        ? 'एक-दो पंक्तियों में अपने विचार लिखें… (केवल आपके उपकरण में सुरक्षित)'
        : 'Write a calm line or two… (kept strictly on this device)';
  const saveLabel =
    language === 'bn' ? 'সংরক্ষণ' : language === 'hi' ? 'सहेजें' : 'Save Reflection';
  const savedLabel =
    language === 'bn' ? 'সংরক্ষিত' : language === 'hi' ? 'सहेजा गया' : 'Saved';

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-gentle-rise">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            {s.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)]">{s.subtitle}</p>
        </div>
        {onOpenDhyana && (
          <button
            type="button"
            onClick={onOpenDhyana}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#F5C563]/45 bg-[#F5C563]/10 text-[#F7CE68] text-xs sm:text-sm font-medium hover:bg-[#F5C563]/20 cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Wind className="w-4 h-4" aria-hidden="true" />
            {language === 'bn'
              ? 'ধ্যান ও ব্যক্তিগত জার্নাল'
              : language === 'hi'
                ? 'ध्यान और जर्नल'
                : 'Dhyana & Journal'}
          </button>
        )}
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
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs font-mono-tabular text-[var(--ink-faint)]">
                <span>
                  {VERIFIED_VERSES.length} {s.verifiedCountLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--accent)]">{chaptersLabel}</span>
              </div>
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

      {/* Daily Evening Reflection Check-In (Optional, Strictly On-Device) */}
      <section className="glass-cosmic rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--accent)]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <h2 className="text-sm font-semibold">{checkInTitle}</h2>
          </div>
          {todayEntry && (
            <span className="text-[11px] font-mono-tabular text-[var(--ink-faint)]">
              {todayIso}
            </span>
          )}
        </div>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{checkInPrompt}</p>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <textarea
            value={checkInDraft}
            onChange={(e) => setCheckInDraft(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder={checkInPlaceholder}
            className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-[16px] sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--accent)] resize-none"
          />
          <button
            type="button"
            onClick={handleSaveCheckIn}
            disabled={!checkInDraft.trim()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[var(--accent)]/60 bg-[var(--accent-soft)]/50 text-xs sm:text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] disabled:opacity-45 cursor-pointer shrink-0"
          >
            {checkInSaved ? <Check className="w-4 h-4" aria-hidden="true" /> : <NotebookPen className="w-4 h-4" aria-hidden="true" />}
            {checkInSaved ? savedLabel : saveLabel}
          </button>
        </div>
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
                const note = bookmarkNotes[vid]?.note;
                return (
                  <li key={vid} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenVerse(v.id)}
                      className="text-left space-y-1.5 cursor-pointer group flex-1"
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
                      {note && (
                        <p className="text-xs text-[var(--ink-muted)] bg-[var(--surface-subtle)] border border-[var(--line)] rounded-lg px-2.5 py-1.5 line-clamp-2">
                          <span className="font-semibold text-[var(--accent)]">{noteBadgeLabel}: </span>
                          {note}
                        </p>
                      )}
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
