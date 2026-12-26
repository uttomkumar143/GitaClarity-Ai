import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  Home,
  Layers,
  Pause,
  Play,
  Settings,
  Sparkles,
  User,
  Wind,
} from 'lucide-react';
import { gitaAudioController, type AudioState } from '../../services/audio';
import type { Language, NavRoute, VerseRecord } from '../../types/gita';

interface DashboardPreviewProps {
  language: Language;
  readCount: number;
  savedCount: number;
  daysActiveCount: number;
  featuredVerse: VerseRecord;
  onNavigate: (route: NavRoute) => void;
  onReadFullVerse: (verseId: string) => void;
}

export function DashboardPreview({
  language,
  readCount,
  savedCount,
  daysActiveCount,
  featuredVerse,
  onNavigate,
  onReadFullVerse,
}: DashboardPreviewProps) {
  const scopeId = `home-preview-${featuredVerse.id}`;
  const [audioState, setAudioState] = useState<AudioState>('idle');
  const isSpeaking = audioState === 'playing' || audioState === 'loading';

  const progressPct = Math.min(100, Math.round((readCount / 700) * 100));

  useEffect(() => {
    const unsubscribe = gitaAudioController.subscribe(scopeId, (state) => {
      setAudioState(state);
    });
    return () => {
      unsubscribe();
      gitaAudioController.stop(scopeId);
    };
  }, [scopeId]);

  const toggleListen = () => {
    if (isSpeaking) {
      gitaAudioController.pause();
      return;
    }
    if (audioState === 'paused') {
      gitaAudioController.resume();
      return;
    }
    const text =
      language === 'en'
        ? `${featuredVerse.translation.en}. Bhagavad Gita chapter ${featuredVerse.chapter} verse ${featuredVerse.verse}.`
        : featuredVerse.translation[language];
    gitaAudioController.play({
      id: scopeId,
      verseId: featuredVerse.id,
      chapter: featuredVerse.chapter,
      verse: featuredVerse.verse,
      text,
      lang: language,
      speed: 1,
      volume: 0.9,
      style: 'warm',
      onStateChange: (state) => setAudioState(state),
    });
  };

  const copy = {
    en: {
      heading: 'My Gita Progress',
      ofVerses: 'of 700 verses read',
      saved: 'Saved',
      days: 'Days',
      todayLabel: "Today's Wisdom",
      listen: 'Listen',
      pause: 'Pause',
      readFull: 'Read Full Verse',
      chapterRef: `Bhagavad Gita ${featuredVerse.chapter}.${featuredVerse.verse}`,
      sidebar: {
        home: 'Home',
        decide: 'Decision Engine',
        daily: 'Daily 5 Verses',
        mygita: 'My Gita',
        topics: 'Topics',
        meditate: 'Meditate & Journal',
        actions: 'Action Log',
        settings: 'Settings',
      },
    },
    bn: {
      heading: 'আমার গীতা অগ্রগতি',
      ofVerses: 'টি শ্লোক পঠিত (মোট ৭০০)',
      saved: 'সংরক্ষিত',
      days: 'দিন',
      todayLabel: 'আজকের প্রজ্ঞা',
      listen: 'শুনুন',
      pause: 'থামান',
      readFull: 'সম্পূর্ণ শ্লোক পড়ুন',
      chapterRef: `ভগবদ্গীতা ${featuredVerse.chapter}.${featuredVerse.verse}`,
      sidebar: {
        home: 'হোম',
        decide: 'সিদ্ধান্ত ইঞ্জিন',
        daily: 'দৈনিক ৫ শ্লোক',
        mygita: 'আমার গীতা',
        topics: 'বিষয়সমূহ',
        meditate: 'ধ্যান ও জার্নাল',
        actions: 'অ্যাকশন লগ',
        settings: 'সেটিংস',
      },
    },
    hi: {
      heading: 'मेरी गीता प्रगति',
      ofVerses: 'श्लोक पढ़े गए (कुल 700)',
      saved: 'सहेजे गए',
      days: 'दिन',
      todayLabel: 'आज का ज्ञान',
      listen: 'सुनें',
      pause: 'रोकें',
      readFull: 'पूरा श्लोक पढ़ें',
      chapterRef: `भगवद्गीता ${featuredVerse.chapter}.${featuredVerse.verse}`,
      sidebar: {
        home: 'होम',
        decide: 'निर्णय इंजन',
        daily: 'दैनिक 5 श्लोक',
        mygita: 'मेरी गीता',
        topics: 'विषय',
        meditate: 'ध्यान व जर्नल',
        actions: 'एक्शन लॉग',
        settings: 'सेटिंग्स',
      },
    },
  }[language];

  const miniNav: Array<{ id: NavRoute; Icon: typeof Home; label: string }> = [
    { id: 'home', Icon: Home, label: copy.sidebar.home },
    { id: 'decide', Icon: Compass, label: copy.sidebar.decide },
    { id: 'daily', Icon: Sparkles, label: copy.sidebar.daily },
    { id: 'mygita', Icon: User, label: copy.sidebar.mygita },
    { id: 'topics', Icon: Layers, label: copy.sidebar.topics },
    { id: 'meditate', Icon: Wind, label: copy.sidebar.meditate },
    { id: 'actions', Icon: CheckSquare, label: copy.sidebar.actions },
    { id: 'settings', Icon: Settings, label: copy.sidebar.settings },
  ];

  const shortSanskrit = featuredVerse.sanskrit.split('\n')[0] || featuredVerse.sanskrit;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.55 }}
      className="relative h-full"
    >
      {/* Subtle 3D glass glow halo behind card */}
      <div className="pointer-events-none absolute -inset-2 rounded-[28px] bg-gradient-to-br from-violet-500/20 via-indigo-400/10 to-[#F7CE68]/15 blur-xl" />

      <div className="relative h-full glass-cosmic-strong rounded-[24px] overflow-hidden border border-indigo-200/30 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)] flex flex-col sm:flex-row">
        {/* Mini Embedded App Sidebar */}
        <div className="sm:w-[172px] shrink-0 bg-[#090F2D]/90 border-b sm:border-b-0 sm:border-r border-indigo-300/20 p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-2 border-b border-indigo-300/15">
            <img
              src="/assets/crops/cta_lotus.jpg"
              alt=""
              width={152}
              height={86}
              loading="lazy"
              decoding="async"
              className="w-7 h-5 object-cover rounded mix-blend-screen shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="font-serif-display text-sm font-semibold text-white truncate">
              Gita<span className="text-[#F7CE68]">Clarity</span> AI
            </span>
          </div>

          <nav
            className="grid grid-cols-2 sm:grid-cols-1 gap-1"
            aria-label="Dashboard preview navigation"
          >
            {miniNav.map(({ id, Icon, label }) => {
              const isHighlighted = id === 'home';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer text-left ${
                    isHighlighted
                      ? 'bg-gradient-to-r from-[#5B21B6]/90 to-[#7C3AED]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.35)]'
                      : 'text-slate-300/85 hover:text-white hover:bg-indigo-500/15'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Preview Panel with Glowing Lotus Artwork Backdrop */}
        <div className="relative flex-1 p-5 sm:p-6 flex flex-col justify-between gap-5 overflow-hidden bg-[#0B1234]/88">
          {/* Glowing lotus crop softly anchored in bottom-right */}
          <img
            src="/assets/crops/dashboard_lotus.jpg"
            alt=""
            aria-hidden="true"
            width={180}
            height={120}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none absolute right-0 bottom-0 w-52 sm:w-64 h-40 object-cover opacity-55 mix-blend-screen"
            style={{
              maskImage: 'radial-gradient(ellipse 85% 85% at 75% 75%, black 35%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 85% 85% at 75% 75%, black 35%, transparent 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090E2B]/80 via-transparent to-[#090E2B]/20" />

          {/* Header & Live Local Progress Stats */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2.5 flex-1 min-w-0">
              <p className="text-sm font-semibold text-white tracking-tight">{copy.heading}</p>
              <div className="space-y-1.5">
                <p className="text-sm text-slate-200">
                  <span className="font-mono-tabular font-bold text-white text-base">
                    {readCount}
                  </span>{' '}
                  <span className="text-slate-300/90">{copy.ofVerses}</span>
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="h-2.5 flex-1 max-w-[230px] rounded-full bg-[#1C2557] overflow-hidden border border-indigo-300/20"
                    role="progressbar"
                    aria-valuenow={readCount}
                    aria-valuemin={0}
                    aria-valuemax={700}
                    aria-label="Bhagavad Gita reading progress"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F7CE68] via-[#F5B041] to-[#F59E0B] transition-all duration-500"
                      style={{ width: `${Math.max(progressPct, readCount > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono-tabular font-semibold text-[#F7CE68]">
                    {readCount > 0 && progressPct === 0 ? '<1%' : `${progressPct}%`}
                  </span>
                </div>
              </div>
            </div>

            {/* Real Saved & Days Counters */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#131D4B]/90 border border-indigo-300/25">
                <span className="w-7 h-7 rounded-lg bg-emerald-400/20 text-[#4ADE80] flex items-center justify-center shrink-0">
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <span className="block text-[10px] text-slate-300">{copy.saved}</span>
                  <span className="block text-sm font-mono-tabular font-bold text-white">
                    {savedCount}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#131D4B]/90 border border-indigo-300/25">
                <span className="w-7 h-7 rounded-lg bg-amber-400/20 text-[#F7CE68] flex items-center justify-center shrink-0">
                  <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <span className="block text-[10px] text-slate-300">{copy.days}</span>
                  <span className="block text-sm font-mono-tabular font-bold text-white">
                    {daysActiveCount}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Wisdom Card */}
          <div className="relative z-10 space-y-2.5 max-w-md pt-1">
            <p className="text-sm font-semibold text-white">{copy.todayLabel}</p>
            <p className="font-devanagari text-base sm:text-lg text-[#FFF3C4] leading-snug">
              ‘{shortSanskrit}’
            </p>
            <p className="text-xs sm:text-sm text-slate-200/95 leading-relaxed">
              “{featuredVerse.translation[language]}”
            </p>
            <p className="text-xs font-mono-tabular text-[#F7CE68]/90">— {copy.chapterRef}</p>

            {/* Working Listen & Read Full Verse Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={toggleListen}
                aria-pressed={isSpeaking}
                className="btn-violet-glow inline-flex items-center gap-2 min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {isSpeaking ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                )}
                <span>{isSpeaking ? copy.pause : copy.listen}</span>
                {isSpeaking && (
                  <span className="inline-flex items-end gap-0.5 h-3 ml-0.5" aria-hidden="true">
                    {[0, 1, 2].map((b) => (
                      <span
                        key={b}
                        className="w-0.5 h-full rounded-full bg-[#FFE48F] audio-wave-bar"
                        style={{ animationDelay: `${b * 160}ms` }}
                      />
                    ))}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onReadFullVerse(featuredVerse.id)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-[#131C47]/90 border border-indigo-200/35 hover:border-[#F7CE68]/70 text-xs font-semibold text-white cursor-pointer transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#F7CE68]" aria-hidden="true" />
                <span>{copy.readFull}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
