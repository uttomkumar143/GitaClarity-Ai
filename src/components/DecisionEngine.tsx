import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Flame,
  HelpCircle,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { FeelingChips } from './FeelingChips';
import { DecisionResult } from './DecisionResult';
import { SafetyGate } from './SafetyGate';
import { getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import { evaluateSafetyGate } from '../utils/safetyGate';
import { sanitizeUserText } from '../utils/matcher';
import {
  analyzeDecisionDilemma,
  type DecisionAnalysisResult,
  type DecisionDraftAction,
} from '../core/decisionEngineCore';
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

function getStageLabels(language: Language) {
  if (language === 'bn') {
    return {
      s1: 'ধাপ ১ · আসল দ্বিধা ও লুকানো ভয়',
      s2: 'ধাপ ২ · Devil’s Advocate চ্যালেঞ্জ',
      s2Sub: 'আপনার পছন্দের সিদ্ধান্তের অন্ধ দিকগুলো সামনে আনতে এই কঠিন প্রশ্নগুলোর সৎ উত্তর ভাবুন।',
      s3: 'ধাপ ৩ · বিকল্প তুলনা — সুবিধা, ঝুঁকি ও অদেখা মূল্য',
      s3Sub: 'কোনো ভুয়া সংখ্যা বা শতাংশ নয়—শুধু বাস্তব মূল্য, সর্বোচ্চ ঝুঁকি ও ফিরে আসার সুযোগ দেখুন।',
      s4: 'ধাপ ৪ · গীতা-যাচাইকৃত দৃষ্টিভঙ্গি',
      s5: 'ধাপ ৫ · ২৪ ঘণ্টার নিরাপদ পরীক্ষা',
      s5Sub: 'বড় ও অপরিবর্তনীয় সিদ্ধান্ত নেওয়ার আগে এই ১–৩টি ছোট পরীক্ষা করে নিন।',
      s6: 'ধাপ ৬ · স্বাধীন বিচার',
      shortGain: 'স্বল্পমেয়াদি লাভ',
      longCost: 'দীর্ঘমেয়াদি মূল্য',
      worstCase: 'সর্বোচ্চ ঝুঁকি',
      values: 'প্রভাবিত নীতি / সম্পর্ক',
      hiddenFear: 'লুকানো ভয়',
      biasDetected: 'চিহ্নিত মানসিক ফাঁদ',
      oosTitle: 'এই বিষয়টি সিদ্ধান্ত ইঞ্জিনের আওতাভুক্ত নয়',
      clarifyTitle: 'সিদ্ধান্ত দেওয়ার আগে আরও একটু স্পষ্টতা প্রয়োজন',
      clarifyTry: 'উদাহরণ হিসেবে একটি বেছে নিন:',
      editPrompt: 'পরিস্থিতি সংশোধন করুন',
    };
  }
  if (language === 'hi') {
    return {
      s1: 'चरण 1 · असली दुविधा और छिपा भय',
      s2: 'चरण 2 · Devil’s Advocate चुनौती',
      s2Sub: 'अपने पसंदीदा निर्णय के अनदेखे पहलुओं को परखने के लिए इन कठिन सवालों पर ईमानदारी से सोचें।',
      s3: 'चरण 3 · विकल्प तुलना — लाभ, जोखिम और छिपी कीमत',
      s3Sub: 'कोई बनावटी स्कोर या प्रतिशत नहीं—केवल वास्तविक कीमत, अधिकतम जोखिम और वापसी की गुंजाइश देखें।',
      s4: 'चरण 4 · गीता-सत्यापित दृष्टिकोण',
      s5: 'चरण 5 · 24 घंटे का सुरक्षित परीक्षण',
      s5Sub: 'स्थायी निर्णय से पहले ये 1–3 छोटे, पलटने योग्य प्रयोग करें।',
      s6: 'चरण 6 · स्वतंत्र विवेक',
      shortGain: 'अल्पकालिक लाभ',
      longCost: 'दीर्घकालिक कीमत',
      worstCase: 'अधिकतम जोखिम',
      values: 'प्रभावित मूल्य / संबंध',
      hiddenFear: 'छिपा भय',
      biasDetected: 'संभावित पूर्वाग्रह',
      oosTitle: 'यह विषय इस निर्णय इंजन के दायरे से बाहर है',
      clarifyTitle: 'सही विश्लेषण के लिए थोड़ा और स्पष्ट लिखें',
      clarifyTry: 'उदाहरण के लिए कोई एक चुनें:',
      editPrompt: 'स्थिति सुधारें',
    };
  }
  return {
    s1: 'Stage 1 · Root Dilemma & Bias Check',
    s2: 'Stage 2 · Devil’s Advocate Challenge',
    s2Sub: 'Sit honestly with these uncomfortable questions designed to expose the blind spot behind your preferred choice.',
    s3: 'Stage 3 · Option Trade-offs — Cost, Risk & Reversibility',
    s3Sub: 'Zero fake percentages or scores—just honest short-term gain, long-term cost, worst-case risk, and reversibility.',
    s4: 'Stage 4 · Speaker-Verified Scriptural Anchor',
    s5: 'Stage 5 · Next 24-Hour Small Reversible Test',
    s5Sub: 'Run 1–3 low-risk, reversible experiments before locking in anything hard to undo.',
    s6: 'Stage 6 · Independent Judgment',
    shortGain: 'Short-term gain',
    longCost: 'Long-term cost',
    worstCase: 'Worst-case risk',
    values: 'Values & relationships impacted',
    hiddenFear: 'Hidden fear',
    biasDetected: 'Detected bias trap',
    oosTitle: 'Outside Decision Engine Scope',
    clarifyTitle: 'Need a bit more clarity first',
    clarifyTry: 'Try a concrete dilemma:',
    editPrompt: 'Edit situation',
  };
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
  const lbl = getStageLabels(language);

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

  const [analysis, setAnalysis] = useState<DecisionAnalysisResult | null>(null);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C'>('C');
  const [draftActions, setDraftActions] = useState<DecisionDraftAction[]>([]);
  const [actionsAdded, setActionsAdded] = useState(false);
  const [decisionSaved, setDecisionSaved] = useState(false);
  const [inlineBanner, setInlineBanner] = useState<{
    kind: 'out_of_scope' | 'needs_clarification' | 'injection_blocked';
    message: string;
    suggestions?: string[];
  } | null>(null);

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

  // Re-run analysis cleanly if language switches while viewing results (never persists crisis text)
  useEffect(() => {
    if (step === 3 && analysis && analysis.status === 'ok') {
      const refreshed = analyzeDecisionDilemma({
        situation,
        starterId: starterId || 'other',
        reflections: { factsVsAssumptions, withinControl, dutyAndImpact },
        forcedVerseId,
        language,
      });
      if (refreshed.safetyTriggered) {
        setSafetyResult(refreshed.safetyResult);
        setAnalysis(null);
        setSituation('');
      } else {
        setAnalysis(refreshed);
        setDraftActions(refreshed.actions);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    if (initialStarterId) setStarterId(initialStarterId);
  }, [initialStarterId]);

  useEffect(() => {
    if (initialSituation) setSituation(initialSituation);
  }, [initialSituation]);

  const handleSelectStarter = (starter: FeelingStarter) => {
    setStarterId(starter.id);
    setForcedVerseId(undefined);
    setInlineBanner(null);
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
          setInlineBanner(null);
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

  const clearCrisisInputs = () => {
    setSituation('');
    setFactsVsAssumptions('');
    setWithinControl('');
    setDutyAndImpact('');
    setAnalysis(null);
    setDraftActions([]);
    setInlineBanner(null);
  };

  const runSafetyCheck = (...texts: string[]): boolean => {
    const combined = texts.join(' ');
    const check = evaluateSafetyGate(combined);
    if (check.triggered) {
      clearCrisisInputs();
      setSafetyResult(check);
      return true;
    }
    return false;
  };

  const handleProceedToReflect = () => {
    setInlineBanner(null);
    if (runSafetyCheck(situation)) return;
    if ((!starterId || starterId === 'other') && !situation.trim() && !forcedVerseId) return;

    // Early guard check so out-of-scope / vague / injection inputs get instant honest feedback
    const probe = analyzeDecisionDilemma({
      situation,
      starterId: starterId || 'other',
      forcedVerseId,
      language,
    });
    if (probe.safetyTriggered) {
      clearCrisisInputs();
      setSafetyResult(probe.safetyResult);
      return;
    }
    if (probe.status === 'out_of_scope' || probe.status === 'injection_blocked') {
      setInlineBanner({
        kind: probe.status,
        message: probe.nonAdvisoryNotice || '',
      });
      return;
    }
    if (probe.status === 'needs_clarification') {
      setInlineBanner({
        kind: 'needs_clarification',
        message: probe.clarifyPrompt || '',
        suggestions: probe.clarifySuggestions,
      });
      return;
    }
    setStep(2);
  };

  const handleFindGuidance = () => {
    setInlineBanner(null);
    if (runSafetyCheck(situation, factsVsAssumptions, withinControl, dutyAndImpact)) return;
    const result = analyzeDecisionDilemma({
      situation,
      starterId: starterId || 'other',
      reflections: { factsVsAssumptions, withinControl, dutyAndImpact },
      forcedVerseId,
      language,
    });
    if (result.safetyTriggered) {
      clearCrisisInputs();
      setSafetyResult(result.safetyResult);
      return;
    }
    setAnalysis(result);
    setSelectedOption('C');
    setDraftActions(result.actions);
    setActionsAdded(false);
    setDecisionSaved(false);
    setStep(3);
  };

  const handleSaveDecision = () => {
    if (!analysis || analysis.status !== 'ok') return;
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
      matchedVerseIds: analysis.verseIds,
      noMatch: analysis.noMatch,
      options: analysis.options,
      selectedOption,
      guna: analysis.rootDilemma?.guna,
      biasLabel: analysis.rootDilemma?.biasLabel,
      devilsAdvocateQuestions: analysis.devilsAdvocateQuestions,
      guardrailNote: analysis.whatItDoesNotMeanGuard,
    };
    onSaveDecision(record);
    setDecisionSaved(true);
  };

  const handleAddDraftActions = () => {
    if (!analysis || analysis.status !== 'ok') return;
    if (runSafetyCheck(situation, ...draftActions.map((a) => a.title))) return;
    const sourceVerseId = analysis.verseIds[0];
    const newTasks: ActionTask[] = draftActions
      .map((item, idx) => ({
        id: `act-${Date.now()}-${idx}`,
        title: sanitizeUserText(item.title, 200),
        duration: sanitizeUserText(item.duration, 24) || '10 min',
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
    clearCrisisInputs();
    setSelectedOption('C');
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
          setStep(1);
        }}
      />
    );
  }

  const riskBadgeClass = (level?: DecisionOption['riskLevel']) => {
    if (level === 'high') return 'border-rose-400/45 bg-rose-500/15 text-rose-200 light:text-rose-800';
    if (level === 'medium') return 'border-amber-400/45 bg-amber-500/15 text-amber-200 light:text-amber-800';
    return 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 light:text-emerald-800';
  };

  const revBadgeClass = (rev?: DecisionOption['reversibility']) => {
    if (rev === 'hard') return 'border-rose-400/40 bg-rose-500/10 text-rose-200 light:text-rose-800';
    if (rev === 'moderate') return 'border-amber-400/40 bg-amber-500/10 text-amber-200 light:text-amber-800';
    return 'border-sky-400/40 bg-sky-500/10 text-sky-200 light:text-sky-800';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-6 md:pb-2 animate-gentle-rise motion-reduce:animate-none">
      {/* Header */}
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C89B3C]/35 bg-[#C89B3C]/10 text-[11px] font-mono-tabular text-[var(--accent)]">
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          {language === 'bn'
            ? `ধাপ ${step} / ৩ · সুরক্ষা যাচাই সক্রিয়`
            : language === 'hi'
              ? `चरण ${step} / 3 · सुरक्षा जाँच सक्रिय`
              : `Step ${step} of 3 · Safety check active`}
        </div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-gold-gradient light:text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl leading-relaxed">
          {s.subtitle}
        </p>
      </header>

      {/* Step progress rail */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: s.stepLabels[0] },
          { num: 2, label: s.stepLabels[1] },
          { num: 3, label: s.stepLabels[2] },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            disabled={item.num > step}
            onClick={() => item.num < step && setStep(item.num as 1 | 2 | 3)}
            className={`text-left py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors motion-reduce:transition-none ${
              step === item.num
                ? 'border-[#E9C87A]/65 bg-[#C89B3C]/15 text-[var(--accent)]'
                : step > item.num
                  ? 'border-[var(--line)] bg-[var(--surface-subtle)] text-[var(--ink)] cursor-pointer hover:border-[#C89B3C]/60'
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
        <section className="gc-glass rounded-3xl p-5 sm:p-8 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[var(--ink)]">
              {UI_STRINGS[language].home.feelingsTitle}
            </p>
            <FeelingChips language={language} selectedId={starterId} onSelect={handleSelectStarter} compact />
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[var(--line)]">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="situation-input" className="text-sm font-medium text-[var(--ink)]">
                {s.situationLabel}
              </label>
              <button
                type="button"
                onClick={toggleVoice}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors motion-reduce:transition-none ${
                  isListening
                    ? 'border-[#E9C87A] bg-[#C89B3C]/20 text-[var(--accent)]'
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
              onChange={(e) => {
                setSituation(e.target.value);
                if (inlineBanner) setInlineBanner(null);
              }}
              placeholder={s.situationPlaceholder}
              className="w-full p-3.5 rounded-2xl border border-[#C89B3C]/25 bg-[var(--canvas)] text-sm sm:text-base text-[var(--ink)] leading-relaxed resize-y focus:border-[#E9C87A]"
            />
            {voiceNote && <p className="text-xs text-[var(--ink-faint)]">{voiceNote}</p>}
          </div>

          {/* Early honest boundary / clarification callout */}
          {inlineBanner && (
            <div
              role="status"
              className="rounded-2xl border border-[#C89B3C]/45 bg-[#C89B3C]/10 p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                {inlineBanner.kind === 'needs_clarification' ? (
                  <HelpCircle className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {inlineBanner.kind === 'needs_clarification' ? lbl.clarifyTitle : lbl.oosTitle}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                    {inlineBanner.message}
                  </p>
                </div>
              </div>
              {inlineBanner.suggestions && inlineBanner.suggestions.length > 0 && (
                <div className="space-y-1.5 pl-7">
                  <p className="text-xs font-medium text-[var(--accent)]">{lbl.clarifyTry}</p>
                  <div className="flex flex-col gap-1.5">
                    {inlineBanner.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setStarterId('other');
                          setSituation(sug);
                          setInlineBanner(null);
                        }}
                        className="text-left text-xs px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 text-[var(--ink)] hover:border-[#E9C87A]/60 cursor-pointer transition-colors motion-reduce:transition-none"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end">
            <button
              type="button"
              disabled={(!starterId || starterId === 'other') && !situation.trim() && !forcedVerseId}
              onClick={handleProceedToReflect}
              className="gc-glow-btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-45 cursor-pointer"
            >
              {s.next}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Three Reflection Questions */}
      {step === 2 && (
        <section className="gc-glass rounded-3xl p-5 sm:p-8 space-y-5">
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
              className="w-full p-3 rounded-xl border border-[#C89B3C]/25 bg-[var(--canvas)] text-sm text-[var(--ink)] focus:border-[#E9C87A]"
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
              className="w-full p-3 rounded-xl border border-[#C89B3C]/25 bg-[var(--canvas)] text-sm text-[var(--ink)] focus:border-[#E9C87A]"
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
              className="w-full p-3 rounded-xl border border-[#C89B3C]/25 bg-[var(--canvas)] text-sm text-[var(--ink)] focus:border-[#E9C87A]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[#C89B3C]/50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {s.back}
            </button>
            <button
              type="button"
              onClick={handleFindGuidance}
              className="gc-glow-btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              {s.findGuidance}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Step 3: 6-Stage Devil's Advocate Clarity Flow */}
      {step === 3 && analysis && (
        <div className="space-y-6">
          {/* Tier 2 supportive banner (distress detected without acute crisis halt) */}
          {analysis.tier2Banner && (
            <div className="rounded-2xl border border-amber-400/45 bg-amber-500/10 p-4 text-sm text-[var(--ink)] leading-relaxed flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <p>{analysis.tier2Banner}</p>
            </div>
          )}

          {/* Out-of-scope or Injection or Needs Clarification */}
          {analysis.status !== 'ok' ? (
            <section className="gc-glass-gold rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-2">
                  <h2 className="font-serif-display text-2xl font-semibold text-[var(--ink)]">
                    {analysis.status === 'needs_clarification' ? lbl.clarifyTitle : lbl.oosTitle}
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-muted)] max-w-2xl">
                    {analysis.status === 'needs_clarification'
                      ? analysis.clarifyPrompt
                      : analysis.nonAdvisoryNotice}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="gc-glow-btn min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  {lbl.editPrompt}
                </button>
                <button
                  type="button"
                  onClick={onOpenTopics}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] cursor-pointer"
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
            <>
              {/* Stage 1: Root Dilemma & Triguna Bias Check */}
              {analysis.rootDilemma && (
                <section className="gc-glass-gold rounded-3xl p-5 sm:p-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--ink)] flex items-center gap-2">
                      <Flame className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                      {lbl.s1}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onOpenVerse(analysis.rootDilemma!.gunaVerseId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E9C87A]/50 bg-[#C89B3C]/15 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {analysis.rootDilemma.gunaLabel} · {analysis.rootDilemma.gunaVerseId.replace('BG-', '')}
                    </button>
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                    {analysis.rootDilemma.gunaSummary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)]/65 p-3.5 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                        {lbl.biasDetected}
                      </p>
                      <p className="text-sm text-[var(--ink)] font-medium leading-relaxed">
                        {analysis.rootDilemma.biasLabel}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)]/65 p-3.5 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                        {lbl.hiddenFear}
                      </p>
                      <p className="text-sm text-[var(--ink)] leading-relaxed">
                        {analysis.rootDilemma.hiddenFear}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Stage 2: Devil's Advocate Challenge */}
              <section className="gc-glass rounded-3xl p-5 sm:p-7 space-y-4">
                <div className="space-y-1">
                  <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--ink)] flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    {lbl.s2}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--ink-muted)]">{lbl.s2Sub}</p>
                </div>
                <ul className="space-y-2.5">
                  {analysis.devilsAdvocateQuestions.map((q, idx) => (
                    <li
                      key={idx}
                      className="rounded-2xl border border-[#C89B3C]/30 bg-[var(--canvas)]/60 p-4 flex items-start gap-3"
                    >
                      <span className="w-6 h-6 rounded-full border border-[#E9C87A]/50 bg-[#C89B3C]/15 text-[var(--accent)] text-xs font-mono-tabular font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--ink)] font-medium">
                        {q}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Stage 3: Option A vs B vs C Trade-offs (Qualitative Badges Only — NO % or Scores!) */}
              <section className="gc-glass rounded-3xl p-5 sm:p-7 space-y-5">
                <div className="space-y-1">
                  <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--ink)] flex items-center gap-2">
                    <Scale className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    {lbl.s3}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--ink-muted)]">{lbl.s3Sub}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analysis.options.map((opt) => {
                    const isSelected = selectedOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOption(opt.id)}
                        aria-pressed={isSelected}
                        className={`text-left rounded-2xl border p-4 space-y-3 transition-colors motion-reduce:transition-none cursor-pointer flex flex-col ${
                          isSelected
                            ? 'border-[#E9C87A]/75 bg-[#C89B3C]/12 shadow-[0_0_24px_-12px_rgba(233,200,122,0.5)]'
                            : 'border-[var(--line)] bg-[var(--canvas)]/65 hover:border-[#C89B3C]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono-tabular font-semibold text-[var(--accent)]">
                            {language === 'bn' ? `বিকল্প ${opt.id}` : language === 'hi' ? `विकल्प ${opt.id}` : `Option ${opt.id}`}
                            {isSelected
                              ? language === 'bn'
                                ? ' · নির্বাচিত'
                                : language === 'hi'
                                  ? ' · चयनित'
                                  : ' · Selected'
                              : ''}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[var(--ink)] leading-snug">{opt.title}</p>

                        {/* Qualitative Badges Only */}
                        <div className="flex flex-wrap gap-1.5">
                          {opt.riskLevelLabel && (
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${riskBadgeClass(opt.riskLevel)}`}>
                              {opt.riskLevelLabel}
                            </span>
                          )}
                          {opt.reversibilityLabel && (
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${revBadgeClass(opt.reversibility)}`}>
                              {opt.reversibilityLabel}
                            </span>
                          )}
                          {opt.horizonLabel && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium border border-[var(--line)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                              {opt.horizonLabel}
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 text-xs pt-1 border-t border-[var(--line)]">
                          <p className="text-[var(--sage)] font-semibold">{lbl.shortGain}:</p>
                          <p className="text-[var(--ink-muted)] leading-relaxed">{opt.benefit}</p>
                        </div>
                        {opt.longTermCost && (
                          <div className="space-y-1 text-xs">
                            <p className="text-[var(--accent)] font-semibold">{lbl.longCost}:</p>
                            <p className="text-[var(--ink-muted)] leading-relaxed">{opt.longTermCost}</p>
                          </div>
                        )}
                        {opt.worstCaseRisk && (
                          <div className="space-y-1 text-xs">
                            <p className="text-rose-300 light:text-rose-700 font-semibold">{lbl.worstCase}:</p>
                            <p className="text-[var(--ink-muted)] leading-relaxed">{opt.worstCaseRisk}</p>
                          </div>
                        )}
                        {opt.impactedValues && (
                          <div className="space-y-1 text-xs mt-auto pt-1.5 border-t border-[var(--line)]">
                            <p className="text-[var(--ink-faint)] font-semibold">{lbl.values}:</p>
                            <p className="text-[var(--ink)] leading-relaxed">{opt.impactedValues}</p>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Stage 4: Strict Speaker-Verified Scriptural Anchor */}
              <section className="space-y-4">
                <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--ink)] flex items-center gap-2 px-1">
                  <Sparkles className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  {lbl.s4}
                </h2>
                {analysis.noMatch ? (
                  <div className="gc-glass rounded-2xl p-6 space-y-3">
                    <h3 className="font-serif-display text-xl font-semibold text-[var(--ink)]">
                      {s.noMatchTitle}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{s.noMatchBody}</p>
                  </div>
                ) : (
                  <DecisionResult
                    verses={analysis.verses}
                    language={language}
                    defaultLens={defaultLens}
                    guardrailNote={analysis.whatItDoesNotMeanGuard}
                    onOpenVerse={onOpenVerse}
                    onShareVerse={onShareVerse}
                  />
                )}
              </section>

              {/* Stage 5: 24-Hour Small Reversible Experiment */}
              <section className="gc-glass rounded-3xl p-5 sm:p-7 space-y-5">
                <div className="space-y-1">
                  <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[var(--ink)]">
                    {lbl.s5}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--ink-muted)]">{lbl.s5Sub}</p>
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
                        className="sm:col-span-7 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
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
                        className="sm:col-span-2 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)] font-mono-tabular"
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
                        className="sm:col-span-3 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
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
                    className="gc-glow-btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-70 cursor-pointer"
                  >
                    {actionsAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {actionsAdded ? s.actionsSaved : s.addActionsBtn}
                  </button>
                  <button
                    type="button"
                    disabled={decisionSaved}
                    onClick={handleSaveDecision}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[#C89B3C]/60 disabled:opacity-70 cursor-pointer"
                  >
                    {decisionSaved ? <Check className="w-4 h-4 text-[var(--sage)]" /> : null}
                    {decisionSaved ? s.decisionSaved : s.saveDecision}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer ml-auto"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {s.startOver}
                  </button>
                </div>
              </section>

              {/* Stage 6: Independent Judgment (BG-18.63 Autonomy Footer) */}
              <footer className="gc-glass-gold rounded-2xl p-5 sm:p-6 space-y-2 text-center">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--accent)]">
                  {lbl.s6}
                </p>
                <p className="font-devanagari text-lg sm:text-xl text-[var(--ink)]">
                  “{analysis.autonomyFooter.sanskrit}”
                </p>
                <p className="text-xs font-medium text-[var(--accent)]">
                  <button
                    type="button"
                    onClick={() => onOpenVerse('BG-18.63')}
                    className="hover:underline cursor-pointer"
                  >
                    {analysis.autonomyFooter.refLabel}
                  </button>
                </p>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl mx-auto leading-relaxed">
                  {analysis.autonomyFooter.reminder}
                </p>
              </footer>
            </>
          )}
        </div>
      )}
    </div>
  );
}
