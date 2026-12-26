import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Mic, MicOff, Plus, RotateCcw } from 'lucide-react';
import { FeelingChips } from './FeelingChips';
import { DecisionResult } from './DecisionResult';
import { SafetyGate } from './SafetyGate';
import { getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import { evaluateSafetyGate } from '../utils/safetyGate';
import { buildDefaultOptions, matchVerifiedVerses, sanitizeUserText } from '../utils/matcher';
import type {
  ActionTask,
  DecisionOption,
  DecisionRecord,
  FeelingStarter,
  InterpretationLens,
  Language,
  SafetyResult,
  VerseRecord,
} from '../types/gita';

interface DecisionEngineProps {
  language: Language;
  defaultLens: InterpretationLens;
  initialStarterId?: string;
  initialVerseId?: string;
  initialSituation?: string;
  onOpenVerse: (verseId: string) => void;
  onShareVerse: (verse: VerseRecord) => void;
  onSaveDecision: (decision: DecisionRecord) => void;
  onAddActionTasks: (tasks: ActionTask[]) => void;
  onOpenTopics: () => void;
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function DecisionEngine({
  language,
  defaultLens,
  initialStarterId,
  initialVerseId,
  initialSituation,
  onOpenVerse,
  onShareVerse,
  onSaveDecision,
  onAddActionTasks,
  onOpenTopics,
}: DecisionEngineProps) {
  const s = UI_STRINGS[language].decide;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [starterId, setStarterId] = useState<string>(initialStarterId || '');
  const [forcedVerseId, setForcedVerseId] = useState<string | undefined>(initialVerseId);
  const [situation, setSituation] = useState('');
  const [factsVsAssumptions, setFactsVsAssumptions] = useState('');
  const [withinControl, setWithinControl] = useState('');
  const [dutyAndImpact, setDutyAndImpact] = useState('');

  const [safetyResult, setSafetyResult] = useState<SafetyResult>({
    triggered: false,
    category: null,
    matchedTerm: null,
  });

  const [matchedVerses, setMatchedVerses] = useState<VerseRecord[]>([]);
  const [noMatch, setNoMatch] = useState(false);

  const [options, setOptions] = useState<DecisionOption[]>(() => buildDefaultOptions(language));
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C'>('A');
  const buildDraftActions = (lang: Language) => {
    if (lang === 'bn') {
      return [
        { title: '৬০ সেকেন্ড থেমে শুধু বাস্তব ঘটনাগুলো লিখুন', duration: '২ মি.', priority: 'high' as const },
        { title: 'নিয়ন্ত্রণাধীন একটি ছোট ও নিরাপদ পদক্ষেপ নিন', duration: '১৫ মি.', priority: 'medium' as const },
        { title: 'আগামীকাল অ্যাকশন লগে শান্তভাবে চেক-ইন করুন', duration: '৫ মি.', priority: 'low' as const },
      ];
    }
    if (lang === 'hi') {
      return [
        { title: '60 सेकंड रुककर केवल वास्तविक तथ्य लिखें', duration: '2 मि.', priority: 'high' as const },
        { title: 'नियंत्रण में मौजूद एक छोटा व सुरक्षित कदम उठाएँ', duration: '15 मि.', priority: 'medium' as const },
        { title: 'कल एक्शन लॉग में शांत समीक्षा लिखें', duration: '5 मि.', priority: 'low' as const },
      ];
    }
    return [
      { title: 'Pause for 60 seconds and write down the facts only', duration: '2 min', priority: 'high' as const },
      { title: 'Take one small reversible step within your control', duration: '15 min', priority: 'medium' as const },
      { title: 'Revisit how you feel tomorrow in Action Log', duration: '5 min', priority: 'low' as const },
    ];
  };

  const [draftActions, setDraftActions] = useState<Array<{ title: string; duration: string; priority: 'high' | 'medium' | 'low' }>>(() =>
    buildDraftActions(language)
  );

  const [actionsAdded, setActionsAdded] = useState(false);
  const [decisionSaved, setDecisionSaved] = useState(false);

  // Voice input support
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recRef = useRef<SpeechRecLike | null>(null);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount
      }
      recRef.current = null;
    };
  }, []);

  useEffect(() => {
    setOptions(buildDefaultOptions(language));
    setDraftActions(buildDraftActions(language));
  }, [language]);

  useEffect(() => {
    if (initialVerseId) {
      setForcedVerseId(initialVerseId);
      const v = getVerifiedVerseById(initialVerseId);
      if (v) {
        setSituation((prev) =>
          prev ||
          (language === 'bn'
            ? `ভগবদ্গীতা ${v.chapter}.${v.verse} নিয়ে ভাবছি: `
            : language === 'hi'
              ? `भगवद्गीता ${v.chapter}.${v.verse} पर चिंतन: `
              : `Reflecting on Bhagavad Gita ${v.chapter}.${v.verse}: `)
        );
      }
    }
  }, [initialVerseId, language]);

  useEffect(() => {
    if (initialStarterId) {
      setStarterId(initialStarterId);
    }
  }, [initialStarterId]);

  useEffect(() => {
    if (initialSituation) {
      setSituation(initialSituation);
    }
  }, [initialSituation]);

  const handleSelectStarter = (starter: FeelingStarter) => {
    setStarterId(starter.id);
    setForcedVerseId(undefined);
    if (starter.id !== 'other') {
      setSituation(starter.promptHint[language]);
    } else if (!situation.trim()) {
      setSituation('');
    }
  };

  const toggleVoice = () => {
    if (isListening && recRef.current) {
      recRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote(s.voiceUnsupported);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = language === 'bn' ? 'bn-BD' : language === 'hi' ? 'hi-IN' : 'en-US';
      rec.interimResults = false;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setSituation((prev) => `${prev ? prev + ' ' : ''}${transcript}`);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recRef.current = rec;
      setVoiceNote(null);
      setIsListening(true);
      rec.start();
    } catch {
      setVoiceNote(s.voiceUnsupported);
      setIsListening(false);
    }
  };

  const runSafetyCheck = (...texts: string[]): boolean => {
    const combined = texts.join(' ');
    const check = evaluateSafetyGate(combined);
    if (check.triggered) {
      setSafetyResult(check);
      return true;
    }
    return false;
  };

  const handleProceedToReflect = () => {
    if (runSafetyCheck(situation)) return;
    if ((!starterId || starterId === 'other') && !situation.trim() && !forcedVerseId) return;
    setStep(2);
  };

  const handleFindGuidance = () => {
    if (runSafetyCheck(situation, factsVsAssumptions, withinControl, dutyAndImpact)) return;
    const match = matchVerifiedVerses({
      starterId: starterId || 'other',
      situationText: `${situation} ${factsVsAssumptions} ${withinControl} ${dutyAndImpact}`,
      forcedVerseId,
    });
    const resolved = match.verseIds
      .map((id) => getVerifiedVerseById(id))
      .filter((v): v is VerseRecord => Boolean(v));

    setMatchedVerses(resolved);
    setNoMatch(match.noMatch || resolved.length === 0);
    setActionsAdded(false);
    setDecisionSaved(false);
    setStep(3);
  };

  const handleSaveDecision = () => {
    if (runSafetyCheck(situation, factsVsAssumptions, withinControl, dutyAndImpact)) return;
    const record: DecisionRecord = {
      id: `dec-${Date.now()}`,
      createdAt: new Date().toISOString(),
      situation: sanitizeUserText(situation, 800),
      starterId: starterId || 'other',
      reflections: {
        factsVsAssumptions: sanitizeUserText(factsVsAssumptions, 500),
        withinControl: sanitizeUserText(withinControl, 500),
        dutyAndImpact: sanitizeUserText(dutyAndImpact, 500),
      },
      matchedVerseIds: matchedVerses.map((v) => v.id),
      noMatch,
      options,
      selectedOption,
    };
    onSaveDecision(record);
    setDecisionSaved(true);
  };

  const handleAddDraftActions = () => {
    const sourceVerseId = matchedVerses[0]?.id;
    const newTasks: ActionTask[] = draftActions
      .map((item, idx) => ({
        id: `act-${Date.now()}-${idx}`,
        title: sanitizeUserText(item.title, 200),
        duration: item.duration,
        priority: item.priority,
        completed: false,
        createdAt: new Date().toISOString(),
        sourceVerseId,
      }))
      .filter((t) => t.title.length > 0);
    if (newTasks.length > 0) {
      onAddActionTasks(newTasks);
      setActionsAdded(true);
    }
  };

  const handleReset = () => {
    try {
      recRef.current?.stop();
    } catch {
      // Ignore stop error on reset
    }
    recRef.current = null;
    setIsListening(false);
    setVoiceNote(null);
    setStep(1);
    setStarterId('');
    setForcedVerseId(undefined);
    setSituation('');
    setFactsVsAssumptions('');
    setWithinControl('');
    setDutyAndImpact('');
    setSelectedOption('A');
    setDraftActions(buildDraftActions(language));
    setMatchedVerses([]);
    setNoMatch(false);
    setActionsAdded(false);
    setDecisionSaved(false);
    setSafetyResult({ triggered: false, category: null, matchedTerm: null });
  };

  if (safetyResult.triggered) {
    return (
      <SafetyGate
        language={language}
        safetyResult={safetyResult}
        onReturn={() => {
          setSafetyResult({ triggered: false, category: null, matchedTerm: null });
          setSituation('');
        }}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <p className="text-xs font-mono-tabular text-[var(--ink-faint)]">
          {language === 'bn'
            ? `ধাপ ${step} / ৩ · সুরক্ষা যাচাই সক্রিয়`
            : language === 'hi'
              ? `चरण ${step} / 3 · सुरक्षा जाँच सक्रिय`
              : `Step ${step} of 3 · Safety check active`}
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl">
          {s.subtitle}
        </p>
      </header>

      {/* Step progress rail */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: s.stepLabels[0] },
          { num: 2, label: s.stepLabels[1] },
          { num: 3, label: `${s.stepLabels[2]} · ${s.stepLabels[3]}` },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            disabled={item.num > step}
            onClick={() => item.num < step && setStep(item.num as 1 | 2 | 3)}
            className={`text-left py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors ${
              step === item.num
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50 text-[var(--accent)]'
                : step > item.num
                  ? 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer hover:border-[var(--accent)]'
                  : 'border-[var(--line)] bg-transparent text-[var(--ink-faint)] cursor-default'
            }`}
          >
            <span className="font-mono-tabular mr-1.5">{item.num}.</span>
            {item.label}
          </button>
        ))}
      </div>

      {/* Step 1: Situation Understanding + Feeling Chips */}
      {step === 1 && (
        <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[var(--ink)]">
              {UI_STRINGS[language].home.feelingsTitle}
            </p>
            <FeelingChips language={language} selectedId={starterId} onSelect={handleSelectStarter} compact />
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[var(--line)]">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="situation-input" className="text-sm font-medium text-[var(--ink)]">
                {s.situationLabel}
              </label>
              <button
                type="button"
                onClick={toggleVoice}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                  isListening
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {isListening ? s.voiceStop : s.voiceStart}
              </button>
            </div>
            <textarea
              id="situation-input"
              rows={4}
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder={s.situationPlaceholder}
              className="w-full p-3.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm sm:text-base text-[var(--ink)] leading-relaxed resize-y"
            />
            {voiceNote && <p className="text-xs text-[var(--ink-faint)]">{voiceNote}</p>}
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              disabled={(!starterId || starterId === 'other') && !situation.trim() && !forcedVerseId}
              onClick={handleProceedToReflect}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-45 cursor-pointer transition-colors"
            >
              {s.next}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Three Reflection Questions */}
      {step === 2 && (
        <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <label htmlFor="reflect-q1" className="block text-sm font-semibold text-[var(--ink)]">
              {s.q1Title}
            </label>
            <textarea
              id="reflect-q1"
              rows={2}
              value={factsVsAssumptions}
              onChange={(e) => setFactsVsAssumptions(e.target.value)}
              placeholder={s.q1Placeholder}
              className="w-full p-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="reflect-q2" className="block text-sm font-semibold text-[var(--ink)]">
              {s.q2Title}
            </label>
            <textarea
              id="reflect-q2"
              rows={2}
              value={withinControl}
              onChange={(e) => setWithinControl(e.target.value)}
              placeholder={s.q2Placeholder}
              className="w-full p-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="reflect-q3" className="block text-sm font-semibold text-[var(--ink)]">
              {s.q3Title}
            </label>
            <textarea
              id="reflect-q3"
              rows={2}
              value={dutyAndImpact}
              onChange={(e) => setDutyAndImpact(e.target.value)}
              placeholder={s.q3Placeholder}
              className="w-full p-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] text-sm font-medium text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {s.back}
            </button>
            <button
              type="button"
              onClick={handleFindGuidance}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              {s.findGuidance}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Verified Guidance + Option Comparison + 24h Action Plan */}
      {step === 3 && (
        <div className="space-y-8">
          {noMatch ? (
            <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--ink)]">
                {s.noMatchTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-muted)] max-w-2xl">
                {s.noMatchBody}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold cursor-pointer"
                >
                  {language === 'bn'
                    ? 'অন্য একটি অনুভূতি বেছে নিন'
                    : language === 'hi'
                      ? 'कोई नज़दीकी विकल्प चुनें'
                      : 'Choose a closer starter'}
                </button>
                <button
                  type="button"
                  onClick={onOpenTopics}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] text-sm font-medium text-[var(--ink)] cursor-pointer"
                >
                  {language === 'bn'
                    ? 'জীবনের বিষয়গুলো দেখুন'
                    : language === 'hi'
                      ? 'जीवन के विषय देखें'
                      : 'Browse Life Topics'}
                </button>
              </div>
            </section>
          ) : (
            <DecisionResult
              verses={matchedVerses}
              language={language}
              defaultLens={defaultLens}
              onOpenVerse={onOpenVerse}
              onShareVerse={onShareVerse}
            />
          )}

          {/* Option Comparison (A/B/C) */}
          <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--ink)]">
                {s.optionsTitle}
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">{s.optionsSub}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOption(opt.id)}
                    aria-pressed={isSelected}
                    className={`text-left rounded-lg border p-4 space-y-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/40'
                        : 'border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <p className="text-xs font-mono-tabular font-semibold text-[var(--accent)]">
                      {language === 'bn' ? `বিকল্প ${opt.id}` : language === 'hi' ? `विकल्प ${opt.id}` : `Option ${opt.id}`}
                      {isSelected
                        ? language === 'bn'
                          ? ' · নির্বাচিত'
                          : language === 'hi'
                            ? ' · चयनित'
                            : ' · Chosen'
                        : ''}
                    </p>
                    <p className="text-sm font-semibold text-[var(--ink)]">{opt.title}</p>
                    <div className="space-y-1 text-xs">
                      <p className="text-[var(--sage)] font-medium">{s.optionBenefit}:</p>
                      <p className="text-[var(--ink-muted)] leading-relaxed">{opt.benefit}</p>
                    </div>
                    <div className="space-y-1 text-xs">
                      <p className="text-[var(--accent)] font-medium">{s.optionRisk}:</p>
                      <p className="text-[var(--ink-muted)] leading-relaxed">{opt.risk}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 24-Hour Action Plan */}
          <section className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--ink)]">
                {s.actionsTitle}
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">{s.actionsSub}</p>
            </div>

            <div className="space-y-3">
              {draftActions.map((act, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={act.title}
                    aria-label={
                      language === 'bn'
                        ? `পদক্ষেপ ${idx + 1}`
                        : language === 'hi'
                          ? `कदम ${idx + 1}`
                          : `Action step ${idx + 1}`
                    }
                    onChange={(e) => {
                      const next = [...draftActions];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDraftActions(next);
                    }}
                    className="sm:col-span-7 min-h-[42px] px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
                  />
                  <input
                    type="text"
                    value={act.duration}
                    aria-label={
                      language === 'bn'
                        ? `পদক্ষেপ ${idx + 1} এর সময়`
                        : language === 'hi'
                          ? `कदम ${idx + 1} की अवधि`
                          : `Duration for step ${idx + 1}`
                    }
                    onChange={(e) => {
                      const next = [...draftActions];
                      next[idx] = { ...next[idx], duration: e.target.value };
                      setDraftActions(next);
                    }}
                    className="sm:col-span-2 min-h-[42px] px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)] font-mono-tabular"
                  />
                  <select
                    value={act.priority}
                    aria-label={
                      language === 'bn'
                        ? `পদক্ষেপ ${idx + 1} এর অগ্রাধিকার`
                        : language === 'hi'
                          ? `कदम ${idx + 1} की प्राथमिकता`
                          : `Priority for step ${idx + 1}`
                    }
                    onChange={(e) => {
                      const next = [...draftActions];
                      next[idx] = { ...next[idx], priority: e.target.value as 'high' | 'medium' | 'low' };
                      setDraftActions(next);
                    }}
                    className="sm:col-span-3 min-h-[42px] px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
                  >
                    <option value="high">
                      {language === 'bn' ? 'উচ্চ অগ্রাধিকার' : language === 'hi' ? 'उच्च प्राथमिकता' : 'High priority'}
                    </option>
                    <option value="medium">
                      {language === 'bn' ? 'মাঝারি' : language === 'hi' ? 'मध्यम' : 'Medium'}
                    </option>
                    <option value="low">
                      {language === 'bn' ? 'সহজ / হালকা' : language === 'hi' ? 'सरल / कम' : 'Gentle / Low'}
                    </option>
                  </select>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[var(--line)] space-y-1">
              <p className="text-xs font-semibold text-[var(--ink)]">{s.checkInTitle}</p>
              <p className="text-xs text-[var(--ink-muted)]">{s.checkInNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={actionsAdded}
                onClick={handleAddDraftActions}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-70 cursor-pointer"
              >
                {actionsAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {actionsAdded ? s.actionsSaved : s.addActionsBtn}
              </button>
              <button
                type="button"
                disabled={decisionSaved}
                onClick={handleSaveDecision}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-70 cursor-pointer"
              >
                {decisionSaved ? <Check className="w-4 h-4 text-[var(--sage)]" /> : null}
                {decisionSaved ? s.decisionSaved : s.saveDecision}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer ml-auto"
              >
                <RotateCcw className="w-4 h-4" />
                {s.startOver}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
