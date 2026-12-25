import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Link2,
  Lock,
  MessageSquareText,
  NotebookPen,
  Share2,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { loadChapterModule, type ChapterModuleData } from '../data/chapters/index';
import { VERIFIED_VERSES, getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import { sanitizeUserText } from '../utils/matcher';
import { loadSemanticIndexLazy } from '../services/askKrishna';
import { loadBookmarkNotes, saveBookmarkNote, type BookmarkNoteEntry } from '../services/personalNotes';
import wisdomBanner from '../assets/images/wisdom_library_banner_1797844560812.webp';
import { AudioPlayer } from './AudioPlayer';
import { getVerseSpeaker, SPEAKER_LABELS } from '../core/speakers';
import type { InterpretationLens, Language, VerseRecord } from '../types/gita';

interface VerseReaderProps {
  language: Language;
  selectedVerseId: string;
  readVerseIds: string[];
  savedVerseIds: string[];
  defaultLens: InterpretationLens;
  onSelectVerse: (verseId: string) => void;
  onToggleRead: (verseId: string) => void;
  onToggleSave: (verseId: string) => void;
  onAskAbout: (verseId: string) => void;
  onShare: (verse: VerseRecord) => void;
  onSubmitReport: (verseId: string, reason: string) => void | Promise<'synced' | 'local_only'>;
  syncedVerses?: VerseRecord[];
}

export function VerseReader({
  language,
  selectedVerseId,
  readVerseIds,
  savedVerseIds,
  defaultLens,
  onSelectVerse,
  onToggleRead,
  onToggleSave,
  onAskAbout,
  onShare,
  onSubmitReport,
  syncedVerses,
}: VerseReaderProps) {
  const s = UI_STRINGS[language].library;
  const resultStrings = UI_STRINGS[language].result;

  const availableVerses = syncedVerses && syncedVerses.length > 0 ? syncedVerses : VERIFIED_VERSES;
  const activeVerse =
    availableVerses.find((v) => v.id === selectedVerseId && v.status === 'PUBLISHED') ||
    availableVerses[0] ||
    VERIFIED_VERSES[0];
  const [selectedChapter, setSelectedChapter] = useState(activeVerse.chapter);
  const [lockedNoticeVerse, setLockedNoticeVerse] = useState<number | null>(null);
  const [lens, setLens] = useState<InterpretationLens>(defaultLens);

  // Report issue inline disclosure
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState<'idle' | 'local_only' | 'synced'>('idle');
  const reportTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const [chapterModule, setChapterModule] = useState<ChapterModuleData | null>(null);
  const [notesMap, setNotesMap] = useState<Record<string, BookmarkNoteEntry>>(() => loadBookmarkNotes());
  const [draftNote, setDraftNote] = useState<string>('');
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [connectedVerseIds, setConnectedVerseIds] = useState<string[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (reportTimerRef.current !== null) {
        window.clearTimeout(reportTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setSelectedChapter(activeVerse.chapter);
    setLockedNoticeVerse(null);
    setShowReportForm(false);
    setReportReason('');
    setReportStatus('idle');
    setDraftNote(notesMap[activeVerse.id]?.note || '');
    setNoteSavedFlash(false);

    let alive = true;
    void loadSemanticIndexLazy()
      .then((idx) => {
        if (!alive) return;
        const pos = idx.ids.indexOf(activeVerse.id);
        if (pos >= 0) {
          const nIds = (idx.graph[pos] ?? []).slice(0, 5).map((ni) => idx.ids[ni]).filter(Boolean);
          setConnectedVerseIds(nIds);
        } else {
          setConnectedVerseIds([]);
        }
      })
      .catch(() => {
        if (alive) setConnectedVerseIds([]);
      });
    return () => {
      alive = false;
    };
  }, [activeVerse.id, activeVerse.chapter]);

  // Lazy-load selected chapter module on demand and cache in memory
  useEffect(() => {
    let active = true;
    void loadChapterModule(selectedChapter)
      .then((mod) => {
        if (active) setChapterModule(mod);
      })
      .catch(() => {
        if (active) setChapterModule(null);
      });
    return () => {
      active = false;
    };
  }, [selectedChapter]);

  const fallbackMeta = CHAPTERS.find((c) => c.number === selectedChapter) || CHAPTERS[0];
  const chapterMeta =
    chapterModule && chapterModule.chapter === selectedChapter ? chapterModule : fallbackMeta;

  const verifiedInChapter = useMemo(() => {
    const map = new Map<number, VerseRecord>();
    for (const v of availableVerses) {
      if (v.chapter === selectedChapter && v.status === 'PUBLISHED') {
        map.set(v.verse, v);
      }
    }
    return map;
  }, [availableVerses, selectedChapter]);

  const currentIdx = availableVerses.findIndex((v) => v.id === activeVerse.id);
  const prevVerified = currentIdx > 0 ? availableVerses[currentIdx - 1] : null;
  const nextVerified = currentIdx < availableVerses.length - 1 ? availableVerses[currentIdx + 1] : null;

  const isRead = readVerseIds.includes(activeVerse.id);
  const isSaved = savedVerseIds.includes(activeVerse.id);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeUserText(reportReason, 400);
    if (clean.length < 5) return;
    const maybePromise = onSubmitReport(activeVerse.id, clean);
    setReportReason('');
    setReportStatus('local_only');
    if (maybePromise && typeof (maybePromise as Promise<'synced' | 'local_only'>).then === 'function') {
      void (maybePromise as Promise<'synced' | 'local_only'>)
        .then((delivery) => {
          if (mountedRef.current) setReportStatus(delivery);
        })
        .catch(() => {
          if (mountedRef.current) setReportStatus('local_only');
        });
    }
    if (reportTimerRef.current !== null) {
      window.clearTimeout(reportTimerRef.current);
    }
    reportTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setShowReportForm(false);
        setReportStatus('idle');
      }
      reportTimerRef.current = null;
    }, 1800);
  };

  return (
    <div className="space-y-6 animate-gentle-rise">
      {/* Editorial Library Header with Generated Asset */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-2">
            <p className="text-xs font-mono-tabular text-[var(--ink-faint)]">
              {language === 'bn'
                ? `১৮ অধ্যায় · ৭০০ শ্লোক · ${availableVerses.length}টি যাচাইকৃত`
                : language === 'hi'
                  ? `18 अध्याय · 700 श्लोक · ${availableVerses.length} प्रमाणित`
                  : `18 Chapters · 700 Verses · ${availableVerses.length} Verified`}
            </p>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
              {s.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-xl">
              {s.subtitle}
            </p>
          </div>
          <div className="lg:col-span-5 relative min-h-[160px] lg:min-h-[200px] bg-[var(--surface-subtle)]">
            <img
              src={wisdomBanner}
              alt="Handmade archival cotton paper and warm brass oil lamp on stone"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Chapters & Grid (Left) + Active Verse Reader (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-5">
          {/* 18-Chapter Selector */}
          <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-4 space-y-3">
            <label htmlFor="chapter-select" className="block text-xs font-semibold text-[var(--ink)]">
              {s.chapterLabel} (1–18)
            </label>
            <select
              id="chapter-select"
              value={selectedChapter}
              onChange={(e) => {
                const nextCh = Number(e.target.value);
                setSelectedChapter(nextCh);
                setLockedNoticeVerse(null);
                const firstInCh = availableVerses.find((v) => v.chapter === nextCh);
                if (firstInCh) onSelectVerse(firstInCh.id);
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            >
              {CHAPTERS.map((ch) => {
                const hasVerified = availableVerses.some((v) => v.chapter === ch.number);
                return (
                  <option key={ch.number} value={ch.number}>
                    {ch.number}. {ch.title[language]} ({ch.verseCount} {s.versesWord}){hasVerified ? ' · ★' : ''}
                  </option>
                );
              })}
            </select>

            <div className="space-y-1 pt-1">
              <p className="font-devanagari text-sm text-[var(--accent)]">{chapterMeta.sanskritName}</p>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">{chapterMeta.summary[language]}</p>
            </div>
          </div>

          {/* Numbered Verse Grid (e.g. 2.1 to 2.72) */}
          <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[var(--ink)]">
                {s.gridTitle} · {selectedChapter}.1–{selectedChapter}.{chapterMeta.verseCount}
              </h2>
              <span className="text-xs font-mono-tabular text-[var(--ink-faint)]">
                {verifiedInChapter.size}/{chapterMeta.verseCount}
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5" role="group" aria-label="Chapter verse grid">
              {Array.from({ length: chapterMeta.verseCount }, (_, i) => i + 1).map((verseNum) => {
                const verified = verifiedInChapter.get(verseNum);
                const isActive = verified && activeVerse.id === verified.id;
                const isVerseRead = verified && readVerseIds.includes(verified.id);

                return (
                  <button
                    key={verseNum}
                    type="button"
                    onClick={() => {
                      if (verified) {
                        setLockedNoticeVerse(null);
                        onSelectVerse(verified.id);
                      } else {
                        setLockedNoticeVerse(verseNum);
                      }
                    }}
                    aria-label={
                      verified
                        ? `Open verified verse ${selectedChapter}.${verseNum}`
                        : `Verse ${selectedChapter}.${verseNum} locked pending verification`
                    }
                    className={`min-h-[36px] rounded-md text-xs font-mono-tabular transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-semibold'
                        : verified
                          ? isVerseRead
                            ? 'bg-[var(--sage-soft)] text-[var(--sage)] border-[var(--sage)]/30 font-medium'
                            : 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/35 font-medium hover:border-[var(--accent)]'
                          : 'bg-[var(--canvas)] text-[var(--ink-faint)] border-[var(--line)]/70 opacity-65 hover:opacity-100'
                    }`}
                  >
                    {verseNum}
                  </button>
                );
              })}
            </div>

            <p className="text-xs leading-relaxed text-[var(--ink-faint)]">{s.verifiedNote}</p>

            {lockedNoticeVerse !== null && (
              <div className="rounded-lg bg-[var(--surface-subtle)] border border-[var(--line)] p-3 flex items-start gap-2.5 text-xs">
                <Lock className="w-3.5 h-3.5 text-[var(--ink-faint)] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-medium text-[var(--ink)]">
                    {language === 'bn' ? 'গীতা' : language === 'hi' ? 'गीता' : 'BG'} {selectedChapter}.{lockedNoticeVerse} — {s.pendingSlot}
                  </p>
                  <p className="text-[var(--ink-muted)]">{s.pendingHint}</p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Active Verified Verse View */}
        <article className="lg:col-span-8 rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-mono-tabular font-medium text-[var(--accent)]">
                  {language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita'} · {activeVerse.chapter}.{activeVerse.verse}
                </p>
                {(() => {
                  const spk = getVerseSpeaker(activeVerse.id);
                  const spkLabel = SPEAKER_LABELS[spk][language];
                  return (
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                        spk === 'krishna'
                          ? 'bg-[#C89B3C]/18 text-[#E9C87A] border-[#C89B3C]/40'
                          : 'bg-indigo-400/15 text-indigo-200 border-indigo-300/30'
                      }`}
                    >
                      {spkLabel}
                    </span>
                  );
                })()}
              </div>
              <p className="text-xs text-[var(--ink-faint)]">
                {activeVerse.sourceAttribution}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleRead(activeVerse.id)}
                aria-pressed={isRead}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  isRead
                    ? 'bg-[var(--sage-soft)] border-[var(--sage)]/40 text-[var(--sage)]'
                    : 'border-[var(--line)] text-[var(--ink)] hover:border-[var(--sage)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {isRead ? s.markedRead : s.markRead}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(activeVerse.id)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  isSaved
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                    : 'border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent)]'
                }`}
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                {isSaved ? s.bookmarked : s.bookmark}
              </button>
              <button
                type="button"
                onClick={() => onShare(activeVerse)}
                aria-label={s.share}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sanskrit + Transliteration */}
          <div className="space-y-2.5">
            <p className="font-devanagari text-2xl sm:text-[1.65rem] leading-relaxed text-[var(--ink)]">
              {activeVerse.sanskrit}
            </p>
            <p className="text-sm italic text-[var(--ink-faint)] leading-relaxed">
              {activeVerse.transliteration}
            </p>
          </div>

          {/* Hybrid Human-Voice Audio Player with Live Word Sync */}
          <AudioPlayer
            verse={activeVerse}
            language={language}
            scopeId={`library-${activeVerse.id}`}
          />

          {/* Primary Translation */}
          <div className="space-y-3">
            <p className="font-serif-display text-2xl sm:text-[1.7rem] leading-snug text-[var(--ink)] max-w-prose">
              {activeVerse.translation[language]}
            </p>
          </div>

          {/* Pre-Verse Story Context */}
          <div className="rounded-lg bg-[var(--canvas)] border border-[var(--line)] p-5 space-y-1.5">
            <h3 className="text-xs font-semibold text-[var(--accent)]">{s.contextTitle}</h3>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] max-w-prose">
              {activeVerse.context[language]}
            </p>
          </div>

          {/* 3 Interpretation Lenses */}
          <div className="space-y-3 pt-2 border-t border-[var(--line)]">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--line)]" role="tablist">
              {(['modern', 'advaita', 'bhakti'] as InterpretationLens[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={lens === item}
                  onClick={() => setLens(item)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    lens === item
                      ? 'bg-[var(--surface)] text-[var(--ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {resultStrings.lensLabels[item]}
                </button>
              ))}
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--ink)] max-w-prose">
              {activeVerse.interpretations[lens][language]}
            </p>
          </div>

          {/* Why / What It Does Not Mean */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--line)]">
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-[var(--sage)]">{resultStrings.whyLabel}</h4>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {activeVerse.whyThisVerse[language]}
              </p>
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-[var(--accent)]">{resultStrings.notMeanLabel}</h4>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {activeVerse.whatItDoesNotMean[language]}
              </p>
            </div>
          </div>

          {/* Personal Reflection Note (on-device private) */}
          <div className="rounded-xl bg-[var(--canvas)] border border-[var(--line)] p-4 space-y-2.5">
            <label
              htmlFor="verse-reflection-note"
              className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]"
            >
              <NotebookPen className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              {language === 'bn'
                ? 'এই শ্লোক নিয়ে ব্যক্তিগত নোট'
                : language === 'hi'
                  ? 'इस श्लोक पर व्यक्तिगत टिप्पणी'
                  : 'Personal reflection note'}
            </label>
            <textarea
              id="verse-reflection-note"
              rows={2}
              maxLength={600}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'শ্লোকটি পড়ে যা মনে এলো লিখে রাখুন (শুধু আপনার ডিভাইসে সংরক্ষিত থাকবে)…'
                  : language === 'hi'
                    ? 'इस श्लोक से जो भाव जगा उसे लिखें (केवल आपके उपकरण पर सहेजा जाएगा)…'
                    : 'Jot down what stood out to you (saved privately on your device)…'
              }
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-base sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--sage)]">
                {noteSavedFlash
                  ? language === 'bn'
                    ? 'নোট সংরক্ষিত হয়েছে'
                    : language === 'hi'
                      ? 'टिप्पणी सहेजी गई'
                      : 'Note saved'
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  const updated = saveBookmarkNote(activeVerse.id, draftNote);
                  setNotesMap(updated);
                  setNoteSavedFlash(true);
                  window.setTimeout(() => setNoteSavedFlash(false), 1800);
                }}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                {language === 'bn' ? 'নোট সংরক্ষণ' : language === 'hi' ? 'सहेजें' : 'Save note'}
              </button>
            </div>
          </div>

          {/* Connected Shlokas from 700-verse Relationship Graph */}
          {connectedVerseIds.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--line)]">
              <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                <Link2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                {language === 'bn'
                  ? 'সম্পর্কিত শ্লোকসমূহ'
                  : language === 'hi'
                    ? 'जुड़े हुए श्लोक'
                    : 'Connected verses'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {connectedVerseIds.map((cid) => {
                  const cv = getVerifiedVerseById(cid);
                  if (!cv) return null;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onSelectVerse(cid)}
                      className="px-3 py-1.5 rounded-full text-xs font-mono-tabular border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--accent)] text-[var(--ink)] cursor-pointer transition-colors"
                    >
                      {language === 'bn' ? `গীতা ${cv.chapter}.${cv.verse}` : language === 'hi' ? `गीता ${cv.chapter}.${cv.verse}` : `BG ${cv.chapter}.${cv.verse}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
            <button
              type="button"
              onClick={() => onAskAbout(activeVerse.id)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap"
            >
              <MessageSquareText className="w-4 h-4" aria-hidden="true" />
              {s.askAbout}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReportForm((v) => !v)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                {s.reportIssue}
              </button>
              {prevVerified && (
                <button
                  type="button"
                  onClick={() => onSelectVerse(prevVerified.id)}
                  aria-label={s.prevVerse}
                  className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {prevVerified.chapter}.{prevVerified.verse}
                </button>
              )}
              {nextVerified && (
                <button
                  type="button"
                  onClick={() => onSelectVerse(nextVerified.id)}
                  aria-label={s.nextVerse}
                  className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {nextVerified.chapter}.{nextVerified.verse}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {showReportForm && (
            <form onSubmit={handleReportSubmit} className="pt-3 border-t border-[var(--line)] space-y-2.5">
              <label htmlFor="report-reason" className="block text-xs font-medium text-[var(--ink)]">
                {language === 'bn'
                  ? `গীতা ${activeVerse.chapter}.${activeVerse.verse}-এর অনুবাদ বা উৎস সম্পর্কে মতামত লিখুন`
                  : language === 'hi'
                    ? `गीता ${activeVerse.chapter}.${activeVerse.verse} के अनुवाद या स्रोत पर सुझाव लिखें`
                    : `Share a review note for Bhagavad Gita ${activeVerse.chapter}.${activeVerse.verse}`}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="report-reason"
                  type="text"
                  required
                  minLength={5}
                  maxLength={400}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'সংক্ষেপে বিষয়টি লিখুন...'
                      : language === 'hi'
                        ? 'संक्षेप में लिखें...'
                        : 'Describe the issue briefly...'
                  }
                  className="flex-1 min-h-[40px] px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {reportStatus === 'synced'
                    ? language === 'bn'
                      ? 'পর্যালোচনার জন্য পাঠানো হয়েছে'
                      : language === 'hi'
                        ? 'समीक्षा के लिए भेजा गया'
                        : 'Sent for review'
                    : reportStatus === 'local_only'
                      ? language === 'bn'
                        ? 'সংরক্ষিত হয়েছে'
                        : language === 'hi'
                          ? 'सहेजा गया'
                          : 'Saved on device'
                      : language === 'bn'
                        ? 'নোট সংরক্ষণ করুন'
                        : language === 'hi'
                          ? 'सुझाव सहेजें'
                          : 'Save note'}
                </button>
              </div>
            </form>
          )}
        </article>
      </div>
    </div>
  );
}
