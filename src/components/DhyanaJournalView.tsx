import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Check,
  Download,
  Edit3,
  HeartHandshake,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wind,
  X,
} from 'lucide-react';
import { SafetyGate } from './SafetyGate';
import { getVerifiedVerseById } from '../data/verses';
import { getVerseSpeaker, SPEAKER_LABELS } from '../core/speakers';
import {
  deleteSwadhyayaEntry,
  DHYANA_CANONICAL_VERSE_IDS,
  formatJournalBackupPayload,
  formatJournalExportText,
  loadDhyanaSessions,
  loadSwadhyayaEntries,
  saveDhyanaSession,
  saveSwadhyayaEntry,
  type DhyanaModeId,
  type DhyanaSessionRecord,
  type SwadhyayaJournalEntry,
} from '../services/swadhyayaJournal';
import type { Language, SafetyResult } from '../types/gita';

interface DhyanaJournalViewProps {
  language: Language;
  onOpenVerse: (verseId: string) => void;
}

const DURATION_OPTIONS = [3, 5, 10, 15] as const;

interface ModeSpec {
  id: DhyanaModeId;
  verseIds: readonly string[];
  label: Record<Language, string>;
  subtitle: Record<Language, string>;
  guidance: Record<Language, string>;
}

const DHYANA_MODES: readonly ModeSpec[] = [
  {
    id: 'advaita_witness',
    verseIds: ['BG-6.25', 'BG-6.26'],
    label: {
      bn: 'নিরাকার / সাক্ষী ধ্যান',
      en: 'Witness / Still Observation',
      hi: 'निराकार / साक्षी ध्यान',
    },
    subtitle: {
      bn: 'অদ্বৈত ভাবনা · শ্বাস ও মনের শান্ত পর্যবেক্ষণ',
      en: 'Advaita perspective · Quiet breath & mind observation',
      hi: 'अद्वैत भाव · श्वास और मन का शांत अवलोकन',
    },
    guidance: {
      bn: 'ধীরে ধীরে শ্বাস আসা-যাওয়া দেখুন। চিন্তা এলে তাড়িয়ে দেবেন না—নীরবে লক্ষ্য করে আবার শান্ত কেন্দ্রে ফিরে আসুন।',
      en: 'Quietly watch the breath rise and settle. When a thought appears, notice it without judgment and gently return.',
      hi: 'धीरे-धीरे श्वास के आने-जाने को देखें। विचार आने पर उनसे लड़ें नहीं—साक्षी भाव से देखकर शांत केंद्र में लौट आएँ।',
    },
  },
  {
    id: 'bhakti_remembrance',
    verseIds: ['BG-12.8', 'BG-9.22'],
    label: {
      bn: 'ইষ্ট ও ভক্তি স্মরণ',
      en: 'Devotion / Quiet Remembrance',
      hi: 'इष्ट एवं भक्ति स्मरण',
    },
    subtitle: {
      bn: 'ভক্তি ভাবনা · হৃদয়ের নীরব ও স্নেহময় স্মরণ',
      en: 'Bhakti perspective · Warm, restful remembrance',
      hi: 'भक्ति भाव · हृदय का शांत एवं प्रेमपूर्ण स्मरण',
    },
    guidance: {
      bn: 'আপনার হৃদয়ে যাঁকে পরম আশ্রয় বলে মনে করেন, তাঁর শান্ত ও করুণাময় উপস্থিতি নীরবে স্মরণ করে ভার নামিয়ে রাখুন।',
      en: 'Rest your heart in quiet gratitude and loving remembrance of the sacred presence you hold dearest.',
      hi: 'हृदय में जिसे आप परम आश्रय मानते हैं, उसकी शांत और करुण उपस्थिति का मौन स्मरण करते हुए बोझ हल्का करें।',
    },
  },
  {
    id: 'modern_grounding',
    verseIds: ['BG-6.17', 'BG-6.5'],
    label: {
      bn: 'প্রাণ ও স্থিরতা',
      en: 'Breath & Grounding',
      hi: 'प्राण एवं स्थिरता',
    },
    subtitle: {
      bn: 'আধুনিক অনুশীলন · ৪-৪-৬ ছন্দময় শ্বাস-বিরতি',
      en: 'Practical grounding · 4-4-6 rhythmic breathing',
      hi: 'व्यावहारिक अभ्यास · 4-4-6 लयबद्ध श्वास-विराम',
    },
    guidance: {
      bn: 'চার সেকেন্ড শ্বাস নিন, চার সেকেন্ড স্থির রাখুন, ছয় সেকেন্ডে ধীরে ছেড়ে দিন। কাঁধ ও চোয়াল আলগা রাখুন।',
      en: 'Inhale gently for 4 seconds, rest for 4, and exhale slowly for 6. Let your shoulders and jaw soften.',
      hi: 'चार सेकंड श्वास लें, चार सेकंड सहज रोकें और छह सेकंड में धीरे-धीरे छोड़ें। कंधे और जबड़ा ढीले रखें।',
    },
  },
];

const REFLECTION_PROMPTS: Record<Language, string[]> = {
  bn: [
    'আজ কোন পরিস্থিতিতে আমি শান্ত থাকতে পেরেছি, এবং কোথায় মন চঞ্চল হয়েছিল?',
    'আজ আমার কোন কাজটি ফলের অতিরিক্ত দুশ্চিন্তা ছাড়া করেছি?',
    'কোন অপ্রয়োজনীয় আসক্তি বা রাগ আমি আজ ছেড়ে দিতে চাই?',
  ],
  en: [
    'Where did I stay steady today, and where did my mind grow restless?',
    'Which duty did I perform today without excessive anxiety over results?',
    'What unnecessary attachment or anger am I willing to set down tonight?',
  ],
  hi: [
    'आज किस परिस्थिति में मैं शांत रह पाया, और कहाँ मन चंचल हुआ?',
    'आज कौन-सा कार्य मैंने फल की अत्यधिक चिंता किए बिना किया?',
    'कौन-सी अनावश्यक आसक्ति या क्रोध मैं आज छोड़ना चाहता हूँ?',
  ],
};

function playSoftTempleBell(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const partials = [
      { freq: 432, gain: 0.08, decay: 2.8 },
      { freq: 864, gain: 0.032, decay: 1.9 },
      { freq: 1296, gain: 0.015, decay: 1.2 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(p.gain, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3200);
  } catch {
    // Web Audio unavailable — keep silent gracefully
  }
}

export function DhyanaJournalView({ language, onOpenVerse }: DhyanaJournalViewProps) {
  const [activeTab, setActiveTab] = useState<'dhyana' | 'journal'>('dhyana');
  const [modeId, setModeId] = useState<DhyanaModeId>('modern_grounding');
  const [durationMin, setDurationMin] = useState<number>(5);
  const [remainingSec, setRemainingSec] = useState<number>(5 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [bellEnabled, setBellEnabled] = useState(true);
  const [breathPhase, setBreathPhase] = useState<'in' | 'hold' | 'out'>('in');
  const [sessionDone, setSessionDone] = useState(false);
  const [sessions, setSessions] = useState<DhyanaSessionRecord[]>(() => loadDhyanaSessions());

  // Journal state
  const [entries, setEntries] = useState<SwadhyayaJournalEntry[]>(() => loadSwadhyayaEntries());
  const [selectedPrompt, setSelectedPrompt] = useState<string>(REFLECTION_PROMPTS[language][0]);
  const [draftText, setDraftText] = useState('');
  const [linkedRefInput, setLinkedRefInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [safetyResult, setSafetyResult] = useState<SafetyResult | null>(null);
  const hasStartedBellRef = useRef(false);

  const activeMode = DHYANA_MODES.find((m) => m.id === modeId) || DHYANA_MODES[0];

  useEffect(() => {
    setSelectedPrompt(REFLECTION_PROMPTS[language][0]);
  }, [language]);

  // Countdown timer
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setSessionDone(true);
          if (bellEnabled) playSoftTempleBell();
          setSessions(saveDhyanaSession(modeId, durationMin));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, bellEnabled, modeId, durationMin]);

  // 4-4-6 gentle breath cue loop while running
  useEffect(() => {
    if (!isRunning) return;
    let step = 0;
    const phases: Array<{ p: 'in' | 'hold' | 'out'; ms: number }> = [
      { p: 'in', ms: 4000 },
      { p: 'hold', ms: 4000 },
      { p: 'out', ms: 6000 },
    ];
    let tid: number | null = null;
    const run = () => {
      const cur = phases[step % phases.length];
      setBreathPhase(cur.p);
      step += 1;
      tid = window.setTimeout(run, cur.ms);
    };
    run();
    return () => {
      if (tid !== null) window.clearTimeout(tid);
    };
  }, [isRunning]);

  const handleSelectDuration = (mins: number) => {
    setDurationMin(mins);
    setRemainingSec(mins * 60);
    setIsRunning(false);
    setSessionDone(false);
    hasStartedBellRef.current = false;
  };

  const handleToggleRun = () => {
    if (remainingSec === 0) {
      setRemainingSec(durationMin * 60);
      setSessionDone(false);
      hasStartedBellRef.current = false;
    }
    setIsRunning((prev) => {
      const next = !prev;
      if (next && bellEnabled && !hasStartedBellRef.current) {
        hasStartedBellRef.current = true;
        playSoftTempleBell();
      }
      return next;
    });
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setRemainingSec(durationMin * 60);
    setSessionDone(false);
    hasStartedBellRef.current = false;
  };

  const handleSaveJournal = () => {
    const res = saveSwadhyayaEntry({
      id: editingId ?? undefined,
      prompt: selectedPrompt,
      text: draftText,
      linkedVerseRef: linkedRefInput,
    });
    if (res.safety.triggered) {
      // Zero persistence on crisis — clear draft immediately & show compassionate human support card
      setDraftText('');
      setEditingId(null);
      setLinkedRefInput('');
      setSafetyResult({
        triggered: true,
        category:
          res.safety.category === 'distress' || !res.safety.category
            ? 'self_harm'
            : res.safety.category,
        matchedTerm: null,
      });
      return;
    }
    if (!res.ok) return;
    setEntries(res.entries);
    setDraftText('');
    setLinkedRefInput('');
    setEditingId(null);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleEditEntry = (e: SwadhyayaJournalEntry) => {
    setEditingId(e.id);
    if (e.prompt) setSelectedPrompt(e.prompt);
    setDraftText(e.text);
    setLinkedRefInput(e.linkedVerseId || '');
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(deleteSwadhyayaEntry(id));
    if (editingId === id) {
      setEditingId(null);
      setDraftText('');
      setLinkedRefInput('');
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.text.toLowerCase().includes(q) ||
        e.prompt.toLowerCase().includes(q) ||
        (e.linkedVerseId || '').toLowerCase().includes(q)
    );
  }, [entries, searchTerm]);

  const minsStr = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secsStr = String(remainingSec % 60).padStart(2, '0');
  const totalSec = durationMin * 60;
  const progress = totalSec > 0 ? (totalSec - remainingSec) / totalSec : 0;
  const ringR = 72;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - progress);

  const c =
    language === 'bn'
      ? {
          title: 'ধ্যান ও ব্যক্তিগত জার্নাল',
          subtitle: 'গীতার ৬ষ্ঠ অধ্যায়ের (ধ্যানযোগ) আলোকে শান্ত স্থিরতা ও আত্মচিন্তন।',
          tabDhyana: 'ধ্যান অনুশীলন',
          tabJournal: 'ব্যক্তিগত জার্নাল',
          start: 'শুরু করুন',
          pause: 'বিরতি',
          reset: 'নতুন করে',
          bellOn: 'মৃদু ঘণ্টা চালু',
          bellOff: 'ঘণ্টা বন্ধ',
          breathIn: 'ধীরে শ্বাস নিন (৪)',
          breathHold: 'সহজভাবে স্থির (৪)',
          breathOut: 'ধীরে ছেড়ে দিন (৬)',
          breathIdle: 'প্রস্তুত হলে শুরু করুন',
          doneMsg: 'শান্ত সময়টি সম্পন্ন হয়েছে। ধীরে ধীরে চোখ খুলে স্বাভাবিক শ্বাসে ফিরুন।',
          versesHeading: 'ধ্যানযোগের প্রামাণিক শ্লোক',
          logHeading: 'সাম্প্রতিক শান্ত সময়ের তালিকা',
          logEmpty: 'এখনো কোনো সময় নথিভুক্ত হয়নি।',
          minUnit: 'মিনিট',
          disclaimer:
            'সতর্কতা: ধ্যান ও শ্বাস অনুশীলন কেবল শান্ত আত্মচিন্তনের জন্য। মাথা ঘোরা, অস্বস্তি বা আতঙ্ক বোধ করলে সঙ্গে সঙ্গে থেমে যান। এটি কোনো চিকিৎসা বা মানসিক স্বাস্থ্য সেবার বিকল্প নয়।',
          promptLabel: 'একটি আত্মচিন্তনের প্রশ্ন বেছে নিন',
          draftPlaceholder: 'নিজের মতো শান্তভাবে লিখুন… (শুধু আপনার এই ডিভাইসেই থাকে)',
          refLabel: 'সংশ্লিষ্ট শ্লোক (ঐচ্ছিক, যেমন BG-6.26)',
          saveBtn: editingId ? 'হালনাগাদ করুন' : 'জার্নাল সংরক্ষণ',
          cancelEdit: 'বাতিল',
          savedMsg: 'আপনার ব্যক্তিগত ভাবনা সংরক্ষিত হয়েছে।',
          searchPh: 'জার্নাল খুঁজুন…',
          exportTxt: 'টেক্সট ডাউনলোড',
          exportBackup: 'ব্যাকআপ ডাউনলোড',
          emptyJournal: 'এখনো কোনো লেখা সংরক্ষিত হয়নি। আজকের একটি শান্ত ভাবনা লিখে শুরু করতে পারেন।',
          edit: 'সম্পাদনা',
          del: 'মুছুন',
          privacyNote: 'আপনার ব্যক্তিগত লেখা কেবল এই ডিভাইসেই সংরক্ষিত থাকে—কোথাও পাঠানো হয় না।',
        }
      : language === 'hi'
        ? {
            title: 'ध्यान एवं व्यक्तिगत जर्नल',
            subtitle: 'गीता के अध्याय 6 (ध्यानयोग) के प्रकाश में शांत स्थिरता और स्वाध्याय।',
            tabDhyana: 'ध्यान अभ्यास',
            tabJournal: 'व्यक्तिगत जर्नल',
            start: 'आरंभ करें',
            pause: 'विराम',
            reset: 'रीसेट',
            bellOn: 'मृदु घंटी चालू',
            bellOff: 'घंटी बंद',
            breathIn: 'धीरे श्वास लें (4)',
            breathHold: 'सहज स्थिर (4)',
            breathOut: 'धीरे छोड़ें (6)',
            breathIdle: 'तैयार होने पर शुरू करें',
            doneMsg: 'आपका शांत समय पूर्ण हुआ। धीरे-धीरे सामान्य श्वास में लौटें।',
            versesHeading: 'ध्यानयोग के प्रमाणित श्लोक',
            logHeading: 'हालिया ध्यान सत्र',
            logEmpty: 'अभी कोई सत्र दर्ज नहीं है।',
            minUnit: 'मिनट',
            disclaimer:
              'सूचना: ध्यान व श्वास अभ्यास केवल शांत चिंतन हेतु हैं। चक्कर, घबराहट या असहजता हो तो तुरंत रुक जाएँ। यह किसी चिकित्सा या मानसिक स्वास्थ्य उपचार का विकल्प नहीं है।',
            promptLabel: 'आत्मचिंतन का एक प्रश्न चुनें',
            draftPlaceholder: 'अपने विचार शांतिपूर्वक लिखें… (केवल आपके इस उपकरण में रहता है)',
            refLabel: 'संबंधित श्लोक (वैकल्पिक, जैसे BG-6.26)',
            saveBtn: editingId ? 'अपडेट करें' : 'जर्नल सहेजें',
            cancelEdit: 'रद्द करें',
            savedMsg: 'आपका निजी विचार सहेजा गया।',
            searchPh: 'जर्नल खोजें…',
            exportTxt: 'टेक्स्ट डाउनलोड',
            exportBackup: 'बैकअप डाउनलोड',
            emptyJournal: 'अभी कोई प्रविष्टि नहीं है। आज के किसी शांत विचार से शुरू करें।',
            edit: 'संपादित करें',
            del: 'हटाएँ',
            privacyNote: 'आपके निजी लेख केवल इसी उपकरण में सहेजे जाते हैं—कहीं भेजे नहीं जाते।',
          }
        : {
            title: 'Dhyana & Personal Journal',
            subtitle: 'Quiet stillness and self-study rooted in Bhagavad Gita Chapter 6.',
            tabDhyana: 'Guided Dhyana',
            tabJournal: 'Swadhyaya Journal',
            start: 'Begin',
            pause: 'Pause',
            reset: 'Reset',
            bellOn: 'Soft bell on',
            bellOff: 'Bell off',
            breathIn: 'Inhale softly (4)',
            breathHold: 'Rest gently (4)',
            breathOut: 'Exhale slowly (6)',
            breathIdle: 'Begin when ready',
            doneMsg: 'Session complete. Open your eyes gently and return to natural breathing.',
            versesHeading: 'Verified Dhyana Yoga Verses',
            logHeading: 'Recent Quiet Sessions',
            logEmpty: 'No sessions logged yet.',
            minUnit: 'min',
            disclaimer:
              'Note: Dhyana and breath practice are for calm reflection only. Stop immediately if you feel dizzy, panicked, or unwell. Not a substitute for medical or mental-health care.',
            promptLabel: 'Choose a reflection prompt',
            draftPlaceholder: 'Write honestly and gently… (stored only on this device)',
            refLabel: 'Linked verse (optional, e.g. BG-6.26)',
            saveBtn: editingId ? 'Update entry' : 'Save entry',
            cancelEdit: 'Cancel',
            savedMsg: 'Your private reflection has been saved.',
            searchPh: 'Search journal…',
            exportTxt: 'Download text',
            exportBackup: 'Download backup',
            emptyJournal: 'No entries yet. Begin with one quiet reflection from today.',
            edit: 'Edit',
            del: 'Delete',
            privacyNote: 'Your personal entries stay strictly on this device and are never uploaded.',
          };

  if (safetyResult?.triggered) {
    return (
      <SafetyGate
        language={language}
        safetyResult={safetyResult}
        onReturn={() => setSafetyResult(null)}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-gentle-rise pb-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)] inline-flex items-center gap-2.5">
            <Wind className="w-7 h-7 text-[#F5C563] shrink-0" aria-hidden="true" />
            {c.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl">{c.subtitle}</p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[var(--surface)] border border-[var(--line)] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('dhyana')}
            aria-pressed={activeTab === 'dhyana'}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              activeTab === 'dhyana'
                ? 'bg-[#F5C563] text-[#070B14] font-semibold'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            {c.tabDhyana}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            aria-pressed={activeTab === 'journal'}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              activeTab === 'journal'
                ? 'bg-[#F5C563] text-[#070B14] font-semibold'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <NotebookPen className="w-4 h-4" aria-hidden="true" />
            {c.tabJournal}
          </button>
        </div>
      </header>

      {activeTab === 'dhyana' ? (
        <div className="space-y-6">
          {/* Non-sectarian mode selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {DHYANA_MODES.map((m) => {
              const active = m.id === modeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setModeId(m.id);
                    setSessionDone(false);
                  }}
                  aria-pressed={active}
                  className={`text-left rounded-2xl p-4 border transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'bg-[#F5C563]/12 border-[#F5C563]/65 text-[var(--ink)]'
                      : 'bg-[var(--surface)] border-[var(--line)] text-[var(--ink-muted)] hover:border-[#F5C563]/40'
                  }`}
                >
                  <p className={`text-sm font-semibold ${active ? 'text-[#F5C563]' : 'text-[var(--ink)]'}`}>
                    {m.label[language]}
                  </p>
                  <p className="text-xs leading-relaxed opacity-85">{m.subtitle[language]}</p>
                </button>
              );
            })}
          </div>

          {/* Golden Breathing Ring & Timer */}
          <section className="glass-cosmic-strong rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6 border border-[#F5C563]/25">
            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-xl leading-relaxed">
              {activeMode.guidance[language]}
            </p>

            <div className="relative w-48 h-48 flex items-center justify-center">
              <div
                aria-hidden="true"
                className={`absolute inset-4 rounded-full bg-[#F5C563]/12 transition-transform duration-1000 motion-reduce:transition-none ${
                  isRunning
                    ? breathPhase === 'in'
                      ? 'scale-110'
                      : breathPhase === 'hold'
                        ? 'scale-105'
                        : 'scale-90'
                    : 'scale-100'
                }`}
              />
              <svg className="w-full h-full -rotate-90" viewBox="0 0 176 176" aria-hidden="true">
                <circle
                  cx={88}
                  cy={88}
                  r={ringR}
                  fill="none"
                  stroke="rgba(148,163,255,0.18)"
                  strokeWidth={6}
                />
                <circle
                  cx={88}
                  cy={88}
                  r={ringR}
                  fill="none"
                  stroke="#F5C563"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
                />
              </svg>
              <div className="absolute flex flex-col items-center space-y-1">
                <span className="text-4xl font-mono-tabular font-semibold text-[#F5C563]">
                  {minsStr}:{secsStr}
                </span>
                <span className="text-xs text-[#22D3EE]">
                  {isRunning
                    ? breathPhase === 'in'
                      ? c.breathIn
                      : breathPhase === 'hold'
                        ? c.breathHold
                        : c.breathOut
                    : c.breathIdle}
                </span>
              </div>
            </div>

            {sessionDone && (
              <p
                role="status"
                className="text-sm font-medium text-[#F7CE68] bg-[#F5C563]/10 border border-[#F5C563]/30 rounded-xl px-4 py-2.5"
              >
                {c.doneMsg}
              </p>
            )}

            {/* Duration chips */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {DURATION_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectDuration(mins)}
                  aria-pressed={durationMin === mins}
                  className={`min-h-[38px] px-4 rounded-full text-xs sm:text-sm font-medium border cursor-pointer transition-colors ${
                    durationMin === mins
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE]/60 text-[#22D3EE]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {mins} {c.minUnit}
                </button>
              ))}
            </div>

            {/* Timer controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleToggleRun}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-br from-[#F7CE68] to-[#D99B26] text-[#070B14] text-sm font-semibold hover:brightness-105 cursor-pointer"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? c.pause : c.start}
              </button>
              <button
                type="button"
                onClick={handleResetTimer}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] hover:border-[#F5C563]/50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {c.reset}
              </button>
              <button
                type="button"
                onClick={() => setBellEnabled((b) => !b)}
                aria-pressed={bellEnabled}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs sm:text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                {bellEnabled ? <Bell className="w-4 h-4 text-[#F5C563]" /> : <BellOff className="w-4 h-4" />}
                {bellEnabled ? c.bellOn : c.bellOff}
              </button>
            </div>
          </section>

          {/* Safety & Health Disclaimer */}
          <div className="rounded-2xl border border-amber-300/25 bg-amber-500/[0.06] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            <HeartHandshake className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <p>{c.disclaimer}</p>
          </div>

          {/* Canonical Verified Dhyana Verses */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--ink)] inline-flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#F5C563]" aria-hidden="true" />
              {c.versesHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DHYANA_CANONICAL_VERSE_IDS.map((vid) => {
                const v = getVerifiedVerseById(vid);
                if (!v) return null;
                const sp = getVerseSpeaker(v.id);
                const isModeVerse = activeMode.verseIds.includes(vid);
                return (
                  <button
                    key={vid}
                    type="button"
                    onClick={() => onOpenVerse(v.id)}
                    className={`text-left rounded-2xl p-4 border space-y-1.5 cursor-pointer transition-colors ${
                      isModeVerse
                        ? 'bg-[#F5C563]/[0.08] border-[#F5C563]/45'
                        : 'bg-[var(--surface)] border-[var(--line)] hover:border-[#F5C563]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#F5C563]">
                        {language === 'bn'
                          ? `গীতা ${v.chapter}.${v.verse}`
                          : language === 'hi'
                            ? `गीता ${v.chapter}.${v.verse}`
                            : `BG ${v.chapter}.${v.verse}`}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-[var(--ink-muted)]">
                        {SPEAKER_LABELS[sp][language]}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed line-clamp-2">
                      {v.translation[language]}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Simple Honest Session Log (No Fake Karma Points / Streaks) */}
          <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--ink)]">{c.logHeading}</h2>
            {sessions.length === 0 ? (
              <p className="text-xs text-[var(--ink-faint)]">{c.logEmpty}</p>
            ) : (
              <ul className="divide-y divide-[var(--line)] text-xs sm:text-sm">
                {sessions.slice(0, 8).map((sess) => {
                  const mLabel = DHYANA_MODES.find((m) => m.id === sess.mode)?.label[language] ?? '';
                  return (
                    <li key={sess.id} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[var(--ink)]">{mLabel}</span>
                      <span className="font-mono-tabular text-[var(--ink-faint)] shrink-0">
                        {sess.durationMin} {c.minUnit} · {sess.completedAt.slice(0, 10)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Swadhyaya Journal Composer */}
          <section className="glass-cosmic rounded-3xl p-5 sm:p-6 space-y-4 border border-[#F5C563]/25">
            <p className="text-xs font-semibold text-[#F5C563]">{c.promptLabel}</p>
            <div className="flex flex-col gap-2">
              {REFLECTION_PROMPTS[language].map((prompt) => {
                const active = selectedPrompt === prompt;
                return (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setSelectedPrompt(prompt)}
                    aria-pressed={active}
                    className={`text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#F5C563]/14 border-[#F5C563]/55 text-[var(--ink)]'
                        : 'bg-[var(--surface)] border-[var(--line)] text-[var(--ink-muted)] hover:border-[#F5C563]/35'
                    }`}
                  >
                    {prompt}
                  </button>
                );
              })}
            </div>

            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={4}
              maxLength={4000}
              placeholder={c.draftPlaceholder}
              aria-label={c.draftPlaceholder}
              className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[16px] sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[#F5C563] leading-relaxed"
            />

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <input
                type="text"
                value={linkedRefInput}
                onChange={(e) => setLinkedRefInput(e.target.value)}
                placeholder={c.refLabel}
                aria-label={c.refLabel}
                maxLength={16}
                className="sm:w-64 min-h-[42px] rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[#22D3EE]"
              />

              <div className="flex items-center gap-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setDraftText('');
                      setLinkedRefInput('');
                    }}
                    className="inline-flex items-center gap-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--line)] text-xs sm:text-sm text-[var(--ink-muted)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    {c.cancelEdit}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveJournal}
                  disabled={!draftText.trim()}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-br from-[#F7CE68] to-[#D99B26] text-[#070B14] text-xs sm:text-sm font-semibold hover:brightness-105 disabled:opacity-45 cursor-pointer"
                >
                  {savedNotice ? <Check className="w-4 h-4" /> : <NotebookPen className="w-4 h-4" />}
                  {savedNotice ? c.savedMsg : c.saveBtn}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">{c.privacyNote}</p>
          </section>

          {/* Search & Export Bar */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[var(--ink-faint)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={c.searchPh}
                aria-label={c.searchPh}
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[#F5C563]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={entries.length === 0}
                onClick={() =>
                  downloadFile(
                    formatJournalExportText(entries, language),
                    `gitaclarity-journal-${new Date().toISOString().slice(0, 10)}.txt`,
                    'text/plain;charset=utf-8'
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--ink)] hover:border-[#F5C563]/50 disabled:opacity-45 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {c.exportTxt}
              </button>
              <button
                type="button"
                disabled={entries.length === 0}
                onClick={() =>
                  downloadFile(
                    formatJournalBackupPayload(entries),
                    `gitaclarity-journal-backup-${new Date().toISOString().slice(0, 10)}.json`,
                    'application/octet-stream'
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--ink)] hover:border-[#22D3EE]/50 disabled:opacity-45 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {c.exportBackup}
              </button>
            </div>
          </div>

          {/* Saved Entries List */}
          {filteredEntries.length === 0 ? (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--ink-faint)]">
              {c.emptyJournal}
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono-tabular text-[var(--ink-faint)]">
                          {entry.createdAt.slice(0, 10)}
                        </span>
                        {entry.linkedVerseId && (
                          <button
                            type="button"
                            onClick={() => onOpenVerse(entry.linkedVerseId!)}
                            className="font-mono-tabular text-[#F5C563] hover:underline cursor-pointer"
                          >
                            {entry.linkedVerseId}
                          </button>
                        )}
                      </div>
                      {entry.prompt && (
                        <p className="text-xs text-[#22D3EE]/90">{entry.prompt}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditEntry(entry)}
                        aria-label={c.edit}
                        className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-[#F5C563] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        aria-label={c.del}
                        className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-wrap">
                    {entry.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
