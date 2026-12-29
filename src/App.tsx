import { lazy, startTransition, Suspense, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Compass,
  GitBranch,
  Home,
  Layers,
  MessageCircleHeart,
  Settings,
  Sparkles,
  User,
  Wind,
} from 'lucide-react';
import { CosmicHeader } from './components/navigation/CosmicHeader';
import { CosmicHero } from './components/hero/CosmicHero';
import { ProblemDiscovery } from './components/problem-discovery/ProblemDiscovery';
import { ValueCards } from './components/value-cards/ValueCards';
import { DecisionJourney } from './components/decision-journey/DecisionJourney';
import { DashboardPreview } from './components/dashboard-preview/DashboardPreview';
import { TrustAuthenticity } from './components/trust/TrustAuthenticity';
import { CosmicFooter, type InfoModalId } from './components/footer/CosmicFooter';
import { TermsSafetyModal } from './components/TermsSafetyModal';
import { SafetyGate } from './components/SafetyGate';
import { OfflineBanner } from './components/PWAInstallButton';

const InfoModal = lazy(() =>
  import('./components/InfoModal').then((m) => ({ default: m.InfoModal }))
);
const AskKrishnaChat = lazy(() =>
  import('./components/AskKrishnaChat').then((m) => ({ default: m.AskKrishnaChat }))
);
const DailySwipeDeck = lazy(() =>
  import('./components/DailySwipeDeck').then((m) => ({ default: m.DailySwipeDeck }))
);
const DailyDilemma = lazy(() =>
  import('./components/DailyDilemma').then((m) => ({ default: m.DailyDilemma }))
);
const VerseReader = lazy(() =>
  import('./components/VerseReader').then((m) => ({ default: m.VerseReader }))
);
const DecisionEngine = lazy(() =>
  import('./components/DecisionEngine').then((m) => ({ default: m.DecisionEngine }))
);
const TopicHub = lazy(() =>
  import('./components/TopicHub').then((m) => ({ default: m.TopicHub }))
);
const MemoryGraph = lazy(() =>
  import('./components/MemoryGraph').then((m) => ({ default: m.MemoryGraph }))
);
const ActionLog = lazy(() =>
  import('./components/ActionLog').then((m) => ({ default: m.ActionLog }))
);
const MyGitaDashboard = lazy(() =>
  import('./components/MyGitaDashboard').then((m) => ({ default: m.MyGitaDashboard }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const ShareCard = lazy(() =>
  import('./components/ShareCard').then((m) => ({ default: m.ShareCard }))
);
const DhyanaJournalView = lazy(() =>
  import('./components/DhyanaJournalView').then((m) => ({ default: m.DhyanaJournalView }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);

import { FEATURED_BG_2_47 } from './data/featuredVerse';
import { UI_STRINGS } from './data/translations';
import {
  clearAllPersistedState,
  exportStateAsJson,
  loadPersistedState,
  savePersistedState,
} from './utils/storage';
import {
  applySyncedOverlay,
  loadSyncedOverlay,
  submitVerseReportRemote,
  syncVerifiedKnowledge,
} from './services/knowledgeSync';
import { containsAnyCrisisSignal } from './core/safetyShield';
import type {
  ActionTask,
  AppPersistedState,
  AppSettings,
  DecisionRecord,
  JournalEntry,
  NavRoute,
  SafetyResult,
  TopicId,
  VerseRecord,
} from './types/gita';

const SUB_NAV_ITEMS: Array<{ id: NavRoute; Icon: typeof Home }> = [
  { id: 'ask', Icon: MessageCircleHeart },
  { id: 'decide', Icon: Compass },
  { id: 'daily', Icon: Sparkles },
  { id: 'library', Icon: BookOpen },
  { id: 'topics', Icon: Layers },
  { id: 'graph', Icon: GitBranch },
  { id: 'meditate', Icon: Wind },
  { id: 'actions', Icon: CheckSquare },
  { id: 'mygita', Icon: User },
  { id: 'settings', Icon: Settings },
];

const MOBILE_BOTTOM_TABS: Array<{ id: NavRoute; Icon: typeof Home }> = [
  { id: 'home', Icon: Home },
  { id: 'ask', Icon: MessageCircleHeart },
  { id: 'decide', Icon: Compass },
  { id: 'library', Icon: BookOpen },
  { id: 'mygita', Icon: User },
];

export default function App() {
  const [state, setState] = useState<AppPersistedState>(() => loadPersistedState());
  const skipNextPersistRef = useRef(false);
  const [route, setRoute] = useState<NavRoute>('home');
  const [activeVerseId, setActiveVerseId] = useState<string>(state.lastReadVerseId || 'BG-2.47');
  const [decideStarterId, setDecideStarterId] = useState<string | undefined>(undefined);
  const [decideVerseId, setDecideVerseId] = useState<string | undefined>(undefined);
  const [decideSituation, setDecideSituation] = useState<string | undefined>(undefined);
  const [initialAskQuestion, setInitialAskQuestion] = useState<string | undefined>(undefined);
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId | undefined>(undefined);
  const [sharePayload, setSharePayload] = useState<{
    verse: VerseRecord;
    counselExcerpt?: string;
  } | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalId | null>(null);
  const [landingSafety, setLandingSafety] = useState<SafetyResult | null>(null);

  const lang = state.settings.language;
  const theme = state.settings.theme;
  const s = UI_STRINGS[lang];

  // Persist locally on every change (unless cleared via Delete All Data)
  useEffect(() => {
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }
    savePersistedState(state);
  }, [state]);

  // Load full 700-verse offline corpus asynchronously (after load/idle or first non-home route) so Home boots fast.
  const baseVersesRef = useRef<VerseRecord[] | null>(null);
  const syncedVersesRef = useRef<VerseRecord[] | null>(null);
  const routeRef = useRef<NavRoute>(route);
  routeRef.current = route;
  const corpusLoadPromiseRef = useRef<Promise<VerseRecord[]> | null>(null);
  const [corpusReady, setCorpusReady] = useState(false);
  const [syncedVerses, setSyncedVerses] = useState<VerseRecord[]>(() =>
    applySyncedOverlay([FEATURED_BG_2_47], loadSyncedOverlay())
  );

  const commitMergedVerses = (merged: VerseRecord[], force = false) => {
    syncedVersesRef.current = merged;
    if (!force && routeRef.current === 'home' && merged.length === 700) {
      const featured = merged.find((v) => v.id === 'BG-2.47');
      if (featured && featured.checksum === FEATURED_BG_2_47.checksum) {
        return;
      }
    }
    startTransition(() => {
      setSyncedVerses(merged);
      setCorpusReady(true);
    });
  };

  const ensureCorpusLoaded = (forceCommit = false) => {
    if (baseVersesRef.current) {
      if (forceCommit && syncedVersesRef.current && !corpusReady) {
        commitMergedVerses(syncedVersesRef.current, true);
      }
      return Promise.resolve(baseVersesRef.current);
    }
    if (!corpusLoadPromiseRef.current) {
      corpusLoadPromiseRef.current = import('./data/verses').then((mod) => {
        baseVersesRef.current = mod.VERIFIED_VERSES;
        const merged = applySyncedOverlay(mod.VERIFIED_VERSES, loadSyncedOverlay());
        commitMergedVerses(merged, forceCommit || routeRef.current !== 'home');
        return mod.VERIFIED_VERSES;
      });
    }
    return corpusLoadPromiseRef.current;
  };

  useEffect(() => {
    if (route !== 'home') {
      void ensureCorpusLoaded(true);
    }
  }, [route]);

  useEffect(() => {
    let active = true;
    let idleId = 0;
    let timerId = 0;
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const startBackgroundWork = () => {
      if (!active) return;
      void ensureCorpusLoaded(false).then((fullBase) => {
        if (!active) return;
        void syncVerifiedKnowledge().then((result) => {
          if (!active || (result.status !== 'synced' && result.status !== 'partial')) return;
          const merged = applySyncedOverlay(fullBase, result.overlay);
          commitMergedVerses(merged, routeRef.current !== 'home');
          if (result.overlay.corpusVersion) {
            startTransition(() => {
              setState((prev) =>
                prev.corpusVersion !== result.overlay.corpusVersion
                  ? { ...prev, corpusVersion: result.overlay.corpusVersion }
                  : prev
              );
            });
          }
        });
      });
    };
    const schedule = () => {
      if (!active) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(startBackgroundWork, { timeout: 5000 });
      } else {
        timerId = window.setTimeout(startBackgroundWork, 3500);
      }
    };
    const onLoad = () => {
      timerId = window.setTimeout(schedule, 2500);
    };
    if (document.readyState === 'complete') {
      onLoad();
    } else {
      window.addEventListener('load', onLoad, { once: true });
    }
    return () => {
      active = false;
      window.removeEventListener('load', onLoad);
      if (idleId && typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  // Sync Tailwind `.dark`, archival `.light`, and document language attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [theme, lang]);

  // Dynamic localized page title per active route / verse
  useEffect(() => {
    if (route === 'library' && activeVerseId) {
      const ref = activeVerseId.replace(/^BG-/, '');
      const label = lang === 'bn' ? `গীতা ${ref}` : lang === 'hi' ? `गीता ${ref}` : `BG ${ref}`;
      document.title = `${label} — GitaClarity AI`;
    } else if (route === 'ask') {
      const label =
        lang === 'bn' ? 'পার্থসারথি সংবাদ' : lang === 'hi' ? 'पार्थसारथि संवाद' : 'Ask Shri Krishna';
      document.title = `${label} — GitaClarity AI`;
    } else if (route === 'home') {
      document.title =
        lang === 'bn'
          ? 'GitaClarity AI — প্রাচীন প্রজ্ঞা। আধুনিক জীবন। স্বচ্ছ সিদ্ধান্ত।'
          : lang === 'hi'
            ? 'GitaClarity AI — प्राचीन ज्ञान। आधुनिक जीवन। स्पष्ट निर्णय।'
            : 'GitaClarity AI — Ancient Wisdom. Modern Life. Clearer Decisions.';
    } else {
      document.title = `${s.nav[route]} — GitaClarity AI`;
    }
  }, [route, activeVerseId, lang, s.nav]);

  // Close overlays with Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSharePayload(null);
        setInfoModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openShareVerse = (verse: VerseRecord, counselExcerpt?: string) => {
    setSharePayload({ verse, counselExcerpt });
  };

  const navigate = (target: NavRoute) => {
    setLandingSafety(null);
    if (target !== 'decide') {
      setDecideStarterId(undefined);
      setDecideVerseId(undefined);
      setDecideSituation(undefined);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVerseInLibrary = (verseId: string) => {
    if (corpusReady && !syncedVerses.some((v) => v.id === verseId && v.status === 'PUBLISHED')) return;
    setActiveVerseId(verseId);
    setState((prev) => ({ ...prev, lastReadVerseId: verseId }));
    void ensureCorpusLoaded();
    navigate('library');
  };

  const startDecisionFromLanding = ({
    starterId,
    customText,
  }: {
    starterId: string;
    customText?: string;
  }) => {
    setDecideVerseId(undefined);
    setDecideStarterId(starterId);
    setDecideSituation(customText || undefined);
    setLandingSafety(null);
    setRoute('decide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startDecisionWithVerse = (verseId: string) => {
    setDecideStarterId(undefined);
    setDecideSituation(undefined);
    setDecideVerseId(verseId);
    setLandingSafety(null);
    setRoute('decide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId: TopicId) => {
    setSelectedTopicId(topicId);
    navigate('topics');
  };

  const toggleSaveVerse = (verseId: string) => {
    setState((prev) => {
      const exists = prev.savedVerseIds.includes(verseId);
      return {
        ...prev,
        savedVerseIds: exists
          ? prev.savedVerseIds.filter((id) => id !== verseId)
          : [verseId, ...prev.savedVerseIds],
      };
    });
  };

  const toggleReadVerse = (verseId: string) => {
    setState((prev) => {
      const exists = prev.readVerseIds.includes(verseId);
      return {
        ...prev,
        lastReadVerseId: verseId,
        readVerseIds: exists
          ? prev.readVerseIds.filter((id) => id !== verseId)
          : [...prev.readVerseIds, verseId],
      };
    });
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const addActionTasks = (tasks: ActionTask[]) => {
    const safeTasks = tasks.filter(
      (t) => !containsAnyCrisisSignal(`${t.title} ${t.checkInNote || ''}`)
    );
    if (safeTasks.length === 0) return;
    setState((prev) => ({
      ...prev,
      actionTasks: [...safeTasks, ...prev.actionTasks],
    }));
  };

  const addSingleTask = (task: ActionTask) => {
    if (containsAnyCrisisSignal(`${task.title} ${task.checkInNote || ''}`)) return;
    setState((prev) => ({
      ...prev,
      actionTasks: [task, ...prev.actionTasks],
    }));
  };

  const toggleTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      actionTasks: prev.actionTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      actionTasks: prev.actionTasks.filter((t) => t.id !== id),
    }));
  };

  const saveTaskCheckIn = (id: string, note: string) => {
    if (containsAnyCrisisSignal(note)) return;
    setState((prev) => ({
      ...prev,
      actionTasks: prev.actionTasks.map((t) =>
        t.id === id ? { ...t, checkInNote: note } : t
      ),
    }));
  };

  const saveDecision = (record: DecisionRecord) => {
    const combined = [
      record.situation,
      record.reflections.factsVsAssumptions,
      record.reflections.withinControl,
      record.reflections.dutyAndImpact,
      record.followUpNote || '',
    ].join(' ');
    if (containsAnyCrisisSignal(combined)) return;
    setState((prev) => ({
      ...prev,
      decisions: [record, ...prev.decisions],
    }));
  };

  const deleteDecision = (id: string) => {
    setState((prev) => ({
      ...prev,
      decisions: prev.decisions.filter((d) => d.id !== id),
    }));
  };

  const addJournalEntry = (entry: JournalEntry) => {
    setState((prev) => ({
      ...prev,
      journalEntries: [entry, ...prev.journalEntries],
    }));
  };

  const deleteJournalEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== id),
    }));
  };

  const submitContentReport = (verseId: string, reason: string): Promise<'synced' | 'local_only'> => {
    if (containsAnyCrisisSignal(reason)) {
      return Promise.resolve('local_only');
    }
    setState((prev) => ({
      ...prev,
      contentReports: [
        { id: `rep-${Date.now()}`, verseId, reason, createdAt: new Date().toISOString() },
        ...prev.contentReports,
      ],
    }));
    return submitVerseReportRemote({ verseId, reason, language: lang }).then((res) => res.delivered);
  };

  const handleDeleteAll = () => {
    skipNextPersistRef.current = true;
    const fresh = clearAllPersistedState();
    setState(fresh);
    setActiveVerseId('BG-2.47');
  };

  const handleImportBackup = (restored: AppPersistedState) => {
    setState(restored);
    setActiveVerseId(restored.lastReadVerseId || 'BG-2.47');
  };

  const publishedCount = corpusReady ? syncedVerses.length : 700;
  const featuredDaily =
    syncedVerses.find((v) => v.id === 'BG-2.47') || syncedVerses[0] || FEATURED_BG_2_47;
  const routeLoadingFallback = (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-10 text-center text-sm text-[#E9C87A]">
      {lang === 'bn'
        ? 'প্রামাণিক গীতা অংশ খুলছে…'
        : lang === 'hi'
          ? 'प्रमाणित गीता अनुभाग खुल रहा है…'
          : 'Opening verified Gita workspace…'}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink)] pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* SECTION 01 — Premium Sticky Cosmic Navigation Header */}
      <CosmicHeader
        route={route}
        language={lang}
        onNavigate={navigate}
        onSelectLanguage={(language) => updateSettings({ language })}
        onSelectTopic={handleSelectTopic}
        onOpenAbout={() => setInfoModal('about')}
      />

      {/* Active Safety Gate from Landing Problem Discovery */}
      {landingSafety?.triggered ? (
        <main className="flex-1 w-full py-10 px-4">
          <SafetyGate
            language={lang}
            safetyResult={landingSafety}
            onReturn={() => setLandingSafety(null)}
          />
        </main>
      ) : route === 'home' ? (
        /* Full 9-Section Cosmic Reference Replication Landing Page */
        <main className="flex-1 w-full">
          {/* SECTION 02 — Main Hero Experience */}
          <CosmicHero
            language={lang}
            onStartClarity={() => {
              const el = document.getElementById('problem-discovery');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              } else {
                navigate('decide');
              }
            }}
            onNavigate={navigate}
            onQuickAsk={(q) => {
              setInitialAskQuestion(q);
              navigate('ask');
            }}
          />

          {/* SECTION 03 — Problem Discovery Section (10 Exact Cards) */}
          <ProblemDiscovery
            language={lang}
            onExplore={startDecisionFromLanding}
            onSafetyTrigger={(result) => {
              setLandingSafety(result);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* SECTION 04 — Three Core Value Cards */}
          <ValueCards language={lang} onNavigate={navigate} />

          {/* SECTION 05 — Five-Step Decision Journey */}
          <DecisionJourney language={lang} onNavigate={navigate} />

          {/* SECTION 06 & SECTION 07 — My Gita Live Progress Preview + Trust & Authenticity */}
          <section
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pb-12"
            aria-label="Progress preview and authenticity verification"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8">
                <DashboardPreview
                  language={lang}
                  readCount={state.readVerseIds.length}
                  savedCount={state.savedVerseIds.length}
                  daysActiveCount={state.daysActive.length}
                  featuredVerse={featuredDaily}
                  onReadFullVerse={openVerseInLibrary}
                />
              </div>
              <div className="lg:col-span-4">
                <TrustAuthenticity
                  language={lang}
                  publishedCount={publishedCount}
                  onOpenSources={() => setInfoModal('sources')}
                />
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* Interactive App Sub-Pages (Ask Krishna, Decision Engine, Library, Daily 5, Topics, Graph, Meditate, Actions, My Gita, Settings) */
        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 ${
            route === 'ask'
              ? 'py-3 sm:py-6 pb-20 md:pb-8 space-y-3 sm:space-y-5'
              : 'py-6 sm:py-8 pb-24 md:pb-8 space-y-6'
          }`}
        >
          {/* Compact horizontal sub-feature switcher bar */}
          <nav
            aria-label="Workspace features"
            className="flex items-center gap-1 overflow-x-auto lg:flex-wrap lg:overflow-visible pb-2.5 border-b border-[var(--line)]"
          >
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-full text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] border border-transparent cursor-pointer whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              {s.nav.home}
            </button>
            {SUB_NAV_ITEMS.map(({ id, Icon }) => {
              const isActive = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-semibold'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {s.nav[id]}
                </button>
              );
            })}
          </nav>

          <Suspense fallback={routeLoadingFallback}>
          {route === 'ask' && (
            <AskKrishnaChat
              language={lang}
              defaultLens={state.settings.defaultLens}
              verses={syncedVerses}
              savedVerseIds={state.savedVerseIds}
              initialQuestion={initialAskQuestion}
              onConsumeInitialQuestion={() => setInitialAskQuestion(undefined)}
              onToggleSaveVerse={toggleSaveVerse}
              onOpenVerse={openVerseInLibrary}
              onShareVerse={openShareVerse}
              onAddSankalpa={addSingleTask}
              onOpenDhyana={() => navigate('meditate')}
            />
          )}

          {route === 'decide' && (
            <DecisionEngine
              language={lang}
              defaultLens={state.settings.defaultLens}
              initialStarterId={decideStarterId}
              initialVerseId={decideVerseId}
              initialSituation={decideSituation}
              onOpenVerse={openVerseInLibrary}
              onShareVerse={openShareVerse}
              onSaveDecision={saveDecision}
              onAddActionTasks={addActionTasks}
              onOpenTopics={() => navigate('topics')}
            />
          )}

          {route === 'daily' && (
            <div className="space-y-8">
              <DailySwipeDeck
                language={lang}
                savedVerseIds={state.savedVerseIds}
                onToggleSave={toggleSaveVerse}
                onReadFull={openVerseInLibrary}
                onAskAbout={startDecisionWithVerse}
                onShare={openShareVerse}
              />
              <DailyDilemma language={lang} onOpenVerse={openVerseInLibrary} />
            </div>
          )}

          {route === 'library' && (
            <VerseReader
              language={lang}
              selectedVerseId={activeVerseId}
              readVerseIds={state.readVerseIds}
              savedVerseIds={state.savedVerseIds}
              defaultLens={state.settings.defaultLens}
              onSelectVerse={(vid) => {
                setActiveVerseId(vid);
                setState((prev) => ({ ...prev, lastReadVerseId: vid }));
              }}
              onToggleRead={toggleReadVerse}
              onToggleSave={toggleSaveVerse}
              onAskAbout={startDecisionWithVerse}
              onShare={openShareVerse}
              onSubmitReport={submitContentReport}
              syncedVerses={syncedVerses}
            />
          )}

          {route === 'topics' && (
            <TopicHub
              language={lang}
              initialTopicId={selectedTopicId}
              onOpenVerse={openVerseInLibrary}
              onAskTopic={(prompt) => {
                setInitialAskQuestion(prompt);
                navigate('ask');
              }}
              onOpenDhyana={() => navigate('meditate')}
            />
          )}

          {route === 'graph' && (
            <MemoryGraph
              language={lang}
              savedVerseIds={state.savedVerseIds}
              decisions={state.decisions}
              onOpenVerse={openVerseInLibrary}
            />
          )}

          {route === 'meditate' && (
            <Suspense
              fallback={
                <div className="max-w-3xl mx-auto rounded-2xl bg-[#0A1020] border border-[#C89B3C]/25 p-10 text-center text-sm text-[#E9C87A]">
                  {lang === 'bn'
                    ? 'ধ্যান ও ব্যক্তিগত জার্নাল খুলছে…'
                    : lang === 'hi'
                      ? 'ध्यान एवं व्यक्तिगत जर्नल खुल रहा है…'
                      : 'Opening Dhyana & Journal…'}
                </div>
              }
            >
              <DhyanaJournalView language={lang} onOpenVerse={openVerseInLibrary} />
            </Suspense>
          )}

          {route === 'actions' && (
            <ActionLog
              language={lang}
              tasks={state.actionTasks}
              onAddTask={addSingleTask}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
              onSaveCheckIn={saveTaskCheckIn}
              onOpenVerse={openVerseInLibrary}
            />
          )}

          {route === 'mygita' && (
            <MyGitaDashboard
              language={lang}
              readVerseIds={state.readVerseIds}
              savedVerseIds={state.savedVerseIds}
              lastReadVerseId={state.lastReadVerseId}
              daysActive={state.daysActive}
              showDaysActive={state.settings.showDaysActive}
              decisions={state.decisions}
              onToggleShowDays={() =>
                updateSettings({ showDaysActive: !state.settings.showDaysActive })
              }
              onOpenVerse={openVerseInLibrary}
              onToggleSave={toggleSaveVerse}
              onDeleteDecision={deleteDecision}
              onOpenDhyana={() => navigate('meditate')}
            />
          )}

          {route === 'settings' && (
            <SettingsView
              settings={state.settings}
              onUpdateSettings={updateSettings}
              onExportJson={() => exportStateAsJson(state)}
              onImportBackup={handleImportBackup}
              onDeleteAllData={handleDeleteAll}
              contentReportCount={state.contentReports.length}
            />
          )}
          </Suspense>
        </main>
      )}

      {/* SECTION 08 & SECTION 09 — Final CTA Glass Banner + Cosmic Footer */}
      <CosmicFooter
        language={lang}
        showCtaBanner={route === 'home' && !landingSafety?.triggered}
        onStartJourney={() => {
          setDecideStarterId(undefined);
          setDecideVerseId(undefined);
          setDecideSituation(undefined);
          navigate('decide');
        }}
        onNavigate={navigate}
        onOpenInfo={(info) => setInfoModal(info)}
        onSelectLanguage={(language) => updateSettings({ language })}
      />

      {/* Info Modal (About / Privacy / Terms / Sources & Verification / Contact) */}
      {infoModal === 'terms' ? (
        <TermsSafetyModal language={lang} onClose={() => setInfoModal(null)} />
      ) : (
        infoModal && (
          <Suspense fallback={null}>
            <InfoModal
              infoId={infoModal}
              language={lang}
              publishedCount={publishedCount}
              onClose={() => setInfoModal(null)}
            />
          </Suspense>
        )
      )}

      {/* Share Card Modal */}
      {sharePayload && (
        <Suspense fallback={null}>
          <ShareCard
            verse={sharePayload.verse}
            counselExcerpt={sharePayload.counselExcerpt}
            language={lang}
            onClose={() => setSharePayload(null)}
          />
        </Suspense>
      )}

      <OfflineBanner language={lang} />

      <Suspense fallback={null}>
        <AuthModal language={lang} />
      </Suspense>

      {/* Mobile Bottom Navigation Bar (5 Tabs) */}
      <nav
        aria-label={
          lang === 'bn'
            ? 'মোবাইল নেভিগেশন'
            : lang === 'hi'
              ? 'मोबाइल नेविगेशन'
              : 'Mobile navigation'
        }
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#060B1C]/92 backdrop-blur-xl border-t border-indigo-300/20 px-1 pt-1.5 pb-[calc(0.35rem+env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-0.5 max-w-md mx-auto">
          {MOBILE_BOTTOM_TABS.map(({ id, Icon }) => {
            const active = route === id;
            const shortLabel =
              id === 'ask'
                ? lang === 'bn'
                  ? 'শ্রীকৃষ্ণ'
                  : lang === 'hi'
                    ? 'कृष्ण'
                    : 'Ask'
                : id === 'decide'
                ? lang === 'bn'
                  ? 'সিদ্ধান্ত'
                  : lang === 'hi'
                    ? 'निर्णय'
                    : 'Decide'
                : id === 'daily'
                  ? lang === 'bn'
                    ? 'দৈনিক'
                    : lang === 'hi'
                      ? 'दैनिक'
                      : 'Daily'
                  : id === 'library'
                    ? lang === 'bn'
                      ? 'লাইব্রেরি'
                      : lang === 'hi'
                        ? 'पुस्तकालय'
                        : 'Library'
                    : id === 'mygita'
                      ? lang === 'bn'
                        ? 'আমার গীতা'
                        : lang === 'hi'
                          ? 'मेरी गीता'
                          : 'My Gita'
                      : s.nav.home;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[46px] rounded-xl px-1 transition-colors cursor-pointer ${
                  active ? 'text-[#F5C563]' : 'text-slate-300/80 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium leading-tight truncate max-w-full">
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
