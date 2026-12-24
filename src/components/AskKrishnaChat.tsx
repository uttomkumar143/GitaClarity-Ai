import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookmarkPlus,
  BookOpen,
  Check,
  Copy,
  Headphones,
  MessageSquarePlus,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FOLLOWUP_LABELS,
  FOLLOWUP_PROMPTS,
  type AddressStyle,
  type FollowUpIntent,
  type InterpretationLens,
} from '../core/discourseTemplates';
import type { AskHistoryTurn, RetrievedVerseResult } from '../core/gitaIntelligence';
import {
  askKrishna,
  loadAskThreads,
  saveAskThreads,
  type AskChatMessage,
  type AskChatThread,
} from '../services/askKrishna';
import { getStudioAudioUrl } from '../services/audio';
import { evaluateSafetyGate } from '../utils/safetyGate';
import { AudioPlayer } from './AudioPlayer';
import { SafetyGate } from './SafetyGate';
import type { ActionTask, Language, SafetyResult, VerseRecord } from '../types/gita';

interface AskKrishnaChatProps {
  language: Language;
  defaultLens: InterpretationLens;
  verses: VerseRecord[];
  initialQuestion?: string;
  onConsumeInitialQuestion?: () => void;
  onOpenVerse: (verseId: string) => void;
  onShareVerse: (verse: VerseRecord) => void;
  onAddSankalpa: (task: ActionTask) => void;
}

const STARTER_CARDS: Record<Language, Array<{ id: string; title: string; prompt: string }>> = {
  bn: [
    { id: 'career', title: 'কর্মজীবনের দ্বিধা', prompt: 'চাকরি ও ভবিষ্যৎ নিয়ে খুব ভয় লাগছে, মন শান্ত করতে পারছি না' },
    { id: 'heartbreak', title: 'সম্পর্ক ও বেদনা', prompt: 'ভালোবাসার মানুষটি আঘাত দিয়েছে, মনটা খুব ভারী ও অশান্ত' },
    { id: 'anxiety', title: 'অতিরিক্ত চিন্তা', prompt: 'অতিরিক্ত চিন্তা আর অনিশ্চয়তা থেকে মনকে কীভাবে শান্ত করব?' },
    { id: 'anger', title: 'ক্রোধ ও আঘাত', prompt: 'খুব রাগ আর অভিমান হলে নিজেকে কীভাবে সংযত রাখব?' },
    { id: 'failure', title: 'ব্যর্থতা ও আত্মসন্দেহ', prompt: 'বারবার ব্যর্থ হয়ে আত্মবিশ্বাস হারিয়ে ফেলছি, এখন কী করব?' },
    { id: 'duty', title: 'কর্তব্য বনাম বাসনা', prompt: 'নিজের ইচ্ছা আর পরিবারের দায়িত্বের মাঝে কোন পথটা বেছে নেব?' },
    { id: 'peace', title: 'অন্তরের প্রশান্তি', prompt: 'সব কোলাহলের মাঝেও কীভাবে স্থির ও শান্ত থাকা যায়?' },
    { id: 'compare', title: 'শ্লোক তুলনা', prompt: 'গীতা ২.৪৭ এবং গীতা ১৮.৬৬ এর মধ্যে পার্থক্য ও সম্পর্ক কী?' },
  ],
  en: [
    { id: 'career', title: 'Career Confusion', prompt: 'I feel anxious about my career and future. How do I calm my mind?' },
    { id: 'heartbreak', title: 'Relationship Pain', prompt: 'Someone I loved broke my trust and my heart feels very heavy.' },
    { id: 'anxiety', title: 'Fear & Overthinking', prompt: 'How do I stop overthinking uncertain outcomes and find stillness?' },
    { id: 'anger', title: 'Anger & Hurt', prompt: 'When unfairness sparks deep anger, how do I stay composed?' },
    { id: 'failure', title: 'Failure & Self-Doubt', prompt: 'How do I handle failure and rejection without losing peace?' },
    { id: 'duty', title: 'Duty vs Desire', prompt: 'I feel torn between my personal desires and responsibility to my family.' },
    { id: 'peace', title: 'Inner Peace', prompt: 'How can I stay steady and peaceful inside a noisy, demanding life?' },
    { id: 'compare', title: 'Compare Verses', prompt: 'BG 2.47 vs BG 18.66' },
  ],
  hi: [
    { id: 'career', title: 'करियर की दुविधा', prompt: 'करियर और भविष्य को लेकर बहुत चिंता हो रही है, मन शांत नहीं है' },
    { id: 'heartbreak', title: 'संबंध और पीड़ा', prompt: 'किसी अपने से आघात मिला है, मन बहुत भारी और उदास है' },
    { id: 'anxiety', title: 'अधिक चिंता व भय', prompt: 'अनिश्चितता और बार-बार सोचने से मन को कैसे शांत करूं?' },
    { id: 'anger', title: 'क्रोध और अशांति', prompt: 'क्रोध और अशांति को कैसे शांत करूं?' },
    { id: 'failure', title: 'असफलता व संदेह', prompt: 'असफलता के बाद आत्मविश्वास टूट रहा है, शांत मन से कैसे फिर उठूं?' },
    { id: 'duty', title: 'कर्तव्य बनाम इच्छा', prompt: 'अपनी इच्छा और परिवार की जिम्मेदारी के बीच सही रास्ता कैसे चुनूं?' },
    { id: 'peace', title: 'भीतरी शांति', prompt: 'रोज के शोर और दबाव के बीच स्थिर व शांत कैसे रहा जाए?' },
    { id: 'compare', title: 'श्लोक तुलना', prompt: 'गीता 2.47 और गीता 18.66 में क्या अंतर और संबंध है?' },
  ],
};

const COPY = {
  bn: {
    eyebrow: 'পার্থসারথি সংবাদ',
    title: 'শ্রীকৃষ্ণকে জিজ্ঞাসা করুন',
    framing: 'শ্রীমদ্ভগবদ্গীতার ৭০০টি প্রামাণিক শ্লোকের আলোকে তৈরি পথনির্দেশক সংলাপ — এটি কোনো দৈববাণী নয়।',
    addressPartha: 'পার্থ রূপে',
    addressFriend: 'প্রিয় বন্ধু রূপে',
    lensModern: 'আধুনিক জীবন',
    lensAdvaita: 'অদ্বৈত',
    lensBhakti: 'ভক্তি',
    newChat: 'নতুন সংলাপ',
    cancel: 'থামান',
    thinking: 'শ্লোকের আলোয় ভাবা হচ্ছে…',
    placeholder: 'আপনার মনের প্রশ্ন বা দ্বিধা লিখুন…',
    send: 'প্রশ্ন পাঠান',
    startersTitle: 'একটি ভাবনা বেছে নিয়ে শুরু করুন',
    stepsTitle: 'আজকের ৩টি ছোট অনুশীলন',
    addSankalpa: 'সংকল্পে যোগ করো',
    sankalpaSaved: 'সংকল্প লগে যুক্ত হয়েছে',
    questionsTitle: 'নিজেকে শান্তভাবে জিজ্ঞাসা করুন',
    readFull: 'সম্পূর্ণ শ্লোক পড়ুন',
    copy: 'কপি',
    copied: 'কপি হয়েছে',
    share: 'শেয়ার',
    listen: 'শুনুন',
    hideAudio: 'অডিও বন্ধ',
    recentChats: 'পূর্ববর্তী সংলাপ',
    deleteThread: 'সংলাপ মুছুন',
    privacyNote: 'আপনার কথোপকথন কেবল আপনার নিজের ডিভাইসেই সংরক্ষিত থাকে।',
    matchBadge: 'মিলেছে',
    noMessagesHint: 'শান্ত মনে প্রশ্ন করুন—বাংলা, ইংরেজি, হিন্দি বা রোমান অক্ষরেও লিখতে পারেন।',
  },
  en: {
    eyebrow: 'Parthasarathi Samvada',
    title: 'Ask Shri Krishna',
    framing: 'Guided dialogue rooted in the 700 verified verses of the Bhagavad Gita — not a divine oracle.',
    addressPartha: 'As Partha',
    addressFriend: 'As Dear Friend',
    lensModern: 'Modern Life',
    lensAdvaita: 'Advaita',
    lensBhakti: 'Bhakti',
    newChat: 'New Chat',
    cancel: 'Stop',
    thinking: 'Reflecting in the light of the verses…',
    placeholder: 'Share what is weighing on your mind…',
    send: 'Ask',
    startersTitle: 'Begin with a calm prompt',
    stepsTitle: 'Three gentle practices for today',
    addSankalpa: 'Add to Sankalpa',
    sankalpaSaved: 'Saved to your Action Log',
    questionsTitle: 'Quiet questions to sit with',
    readFull: 'Open full verse',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share',
    listen: 'Listen',
    hideAudio: 'Hide player',
    recentChats: 'Recent conversations',
    deleteThread: 'Delete conversation',
    privacyNote: 'Your conversations stay privately on your own device.',
    matchBadge: 'Matched',
    noMessagesHint: 'Write naturally in English, Bangla, Hindi, Banglish, or Hinglish.',
  },
  hi: {
    eyebrow: 'पार्थसारथी संवाद',
    title: 'श्रीकृष्ण से पूछें',
    framing: 'श्रीमद्भगवद्गीता के 700 प्रमाणित श्लोकों के प्रकाश में मार्गदर्शक संवाद — यह कोई देववाणी नहीं है।',
    addressPartha: 'पार्थ रूप में',
    addressFriend: 'प्रिय सखा रूप में',
    lensModern: 'आधुनिक जीवन',
    lensAdvaita: 'अद्वैत',
    lensBhakti: 'भक्ति',
    newChat: 'नया संवाद',
    cancel: 'रोकें',
    thinking: 'श्लोकों के प्रकाश में चिंतन हो रहा है…',
    placeholder: 'अपने मन का प्रश्न या दुविधा लिखें…',
    send: 'पूछें',
    startersTitle: 'एक विचार चुनकर आरंभ करें',
    stepsTitle: 'आज के तीन छोटे अभ्यास',
    addSankalpa: 'संकल्प में जोड़ें',
    sankalpaSaved: 'कार्य-सूची में सहेजा गया',
    questionsTitle: 'स्वयं से शांत होकर पूछें',
    readFull: 'पूरा श्लोक पढ़ें',
    copy: 'कॉपी',
    copied: 'कॉपी हुआ',
    share: 'साझा करें',
    listen: 'सुनें',
    hideAudio: 'ऑडियो बंद',
    recentChats: 'पिछले संवाद',
    deleteThread: 'संवाद हटाएं',
    privacyNote: 'आपके संवाद केवल आपके अपने उपकरण पर सुरक्षित रहते हैं।',
    matchBadge: 'संबद्ध',
    noMessagesHint: 'आप हिंदी, बांग्ला, अंग्रेजी या हिंग्लिश में सहजता से पूछ सकते हैं।',
  },
} as const;

function SacredLotusDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-4 opacity-80" aria-hidden="true">
      <span className="h-px flex-1 max-w-[96px] bg-gradient-to-r from-transparent to-[#F5C563]/45" />
      <svg
        width="34"
        height="20"
        viewBox="0 0 34 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#F5C563]"
      >
        <path
          d="M17 18C17 18 12.2 12.6 12.2 7.8C12.2 4.7 14.3 2.5 17 1.5C19.7 2.5 21.8 4.7 21.8 7.8C21.8 12.6 17 18 17 18Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path
          d="M17 18C12.6 16.5 8 13.8 5.2 9.4C8.4 8.6 11.4 9.7 13.7 12"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M17 18C21.4 16.5 26 13.8 28.8 9.4C25.6 8.6 22.6 9.7 20.3 12"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="17" cy="8.2" r="1.5" fill="currentColor" fillOpacity="0.9" />
      </svg>
      <span className="h-px flex-1 max-w-[96px] bg-gradient-to-l from-transparent to-[#F5C563]/45" />
    </div>
  );
}

function toLocalDigits(n: number, lang: Language): string {
  if (lang === 'bn') return String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  if (lang === 'hi') return String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)]);
  return String(n);
}

function formatBadge(ch: number, v: number, lang: Language): string {
  if (lang === 'bn') return `অধ্যায় ${toLocalDigits(ch, lang)} · শ্লোক ${toLocalDigits(v, lang)}`;
  if (lang === 'hi') return `अध्याय ${toLocalDigits(ch, lang)} · श्लोक ${toLocalDigits(v, lang)}`;
  return `BG ${ch}.${v}`;
}

export function AskKrishnaChat({
  language,
  defaultLens,
  verses,
  initialQuestion,
  onConsumeInitialQuestion,
  onOpenVerse,
  onShareVerse,
  onAddSankalpa,
}: AskKrishnaChatProps) {
  const c = COPY[language];
  const fLabels = FOLLOWUP_LABELS[language];
  const fPrompts = FOLLOWUP_PROMPTS[language];

  const [threads, setThreads] = useState<AskChatThread[]>(() => loadAskThreads());
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => loadAskThreads()[0]?.id ?? null);
  const [input, setInput] = useState('');
  const [lens, setLens] = useState<InterpretationLens>(defaultLens);
  const [addressStyle, setAddressStyle] = useState<AddressStyle>('partha');
  const [isLoading, setIsLoading] = useState(false);
  const [safetyState, setSafetyState] = useState<SafetyResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedSankalpaId, setSavedSankalpaId] = useState<string | null>(null);
  const [openAudioVerseKey, setOpenAudioVerseKey] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const consumedInitialRef = useRef<string | null>(null);

  const verseLookup = useMemo(() => {
    const map = new Map<string, VerseRecord>();
    for (const v of verses) map.set(v.id, v);
    return map;
  }, [verses]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId]
  );

  const messages = activeThread?.messages ?? [];

  useEffect(() => {
    setLens(defaultLens);
  }, [defaultLens]);

  useEffect(() => {
    saveAskThreads(threads);
  }, [threads]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  const buildHistory = (msgs: AskChatMessage[]): AskHistoryTurn[] => {
    return msgs.slice(-6).map((m) =>
      m.role === 'user'
        ? { role: 'user', text: m.text.slice(0, 320) }
        : {
            role: 'assistant',
            verseIds: m.response?.verses.map((v) => v.id),
            archetype: m.response?.archetype,
            lens: m.response?.lens,
          }
    );
  };

  const handleSend = async (rawText: string, overrideLens?: InterpretationLens) => {
    const text = rawText.trim();
    if (text.length < 2 || isLoading) return;

    const localSafety = evaluateSafetyGate(text);
    if (localSafety.triggered) {
      setSafetyState(localSafety);
      setInput('');
      return;
    }

    const useLens = overrideLens ?? lens;
    const threadId = activeThreadId ?? `ask-${Date.now()}`;
    const existingMessages = activeThread?.messages ?? [];
    const userMsg: AskChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...existingMessages, userMsg].slice(-40);
    const titleText = existingMessages.length === 0 ? text.slice(0, 44) : activeThread?.title || text.slice(0, 44);

    setThreads((prev) => {
      const rest = prev.filter((t) => t.id !== threadId);
      return [{ id: threadId, title: titleText, updatedAt: userMsg.createdAt, messages: nextMessages }, ...rest].slice(
        0,
        20
      );
    });
    setActiveThreadId(threadId);
    setInput('');
    setIsLoading(true);
    setSafetyState(null);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await askKrishna(
        {
          question: text,
          lang: language,
          lens: useLens,
          addressStyle,
          history: buildHistory(existingMessages),
          verses,
        },
        { signal: controller.signal }
      );

      if (res.safetyTriggered) {
        setSafetyState({
          triggered: true,
          category: res.safetyCategory ?? 'self_harm',
          matchedTerm: null,
        });
        setIsLoading(false);
        return;
      }

      const assistantMsg: AskChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.opening,
        createdAt: new Date().toISOString(),
        response: res,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                updatedAt: assistantMsg.createdAt,
                messages: [...t.messages, assistantMsg].slice(-40),
              }
            : t
        )
      );
    } catch {
      // Aborted by user
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsLoading(false);
    }
  };

  // Auto-submit quick-ask prompt coming from CosmicHero
  useEffect(() => {
    if (initialQuestion && initialQuestion.trim().length >= 2 && consumedInitialRef.current !== initialQuestion) {
      consumedInitialRef.current = initialQuestion;
      void handleSend(initialQuestion);
      onConsumeInitialQuestion?.();
    }
  }, [initialQuestion]);

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsLoading(false);
  };

  const handleNewChat = () => {
    handleCancel();
    setSafetyState(null);
    setActiveThreadId(null);
    setOpenAudioVerseKey(null);
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (activeThreadId === id) {
      setActiveThreadId(null);
    }
  };

  const handleCopyVerse = async (v: RetrievedVerseResult) => {
    const line = `${v.sanskrit}\n${v.meaning}\n— ${formatBadge(v.chapter, v.verse, language)}`;
    try {
      await navigator.clipboard.writeText(line);
      setCopiedId(v.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === v.id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleSaveSankalpa = (msgId: string, title: string, duration: string, sourceVerseId: string) => {
    onAddSankalpa({
      id: `sankalpa-${Date.now()}`,
      title,
      duration,
      priority: 'high',
      completed: false,
      createdAt: new Date().toISOString(),
      sourceVerseId,
    });
    setSavedSankalpaId(msgId);
    window.setTimeout(() => setSavedSankalpaId((cur) => (cur === msgId ? null : cur)), 2400);
  };

  const handleLensSwitch = (nextLens: InterpretationLens) => {
    setLens(nextLens);
    // Live-reframe existing assistant messages smoothly without refetching
    setThreads((prev) =>
      prev.map((t) =>
        t.id !== activeThreadId
          ? t
          : {
              ...t,
              messages: t.messages.map((m) => {
                if (m.role !== 'assistant' || !m.response || !m.response.verses[0]) return m;
                const primary = m.response.verses[0];
                const newBridge =
                  language === 'bn'
                    ? nextLens === 'modern'
                      ? 'আজকের বাস্তব জীবনের দৃষ্টিতে এর অর্থ হলো:'
                      : nextLens === 'advaita'
                        ? 'গভীর অদ্বৈত ও আত্মজ্ঞানের দৃষ্টিতে দেখলে:'
                        : 'প্রেমময় ভক্তি ও শরণাগতির দৃষ্টিতে দেখলে:'
                    : language === 'hi'
                      ? nextLens === 'modern'
                        ? 'आज के व्यावहारिक जीवन की दृष्टि से:'
                        : nextLens === 'advaita'
                          ? 'अद्वैत और आत्मज्ञान की गहरी दृष्टि से:'
                          : 'प्रेमपूर्ण भक्ति और शरणागति की दृष्टि से:'
                      : nextLens === 'modern'
                        ? 'Viewed through everyday modern life:'
                        : nextLens === 'advaita'
                          ? 'Seen through non-dual self-inquiry:'
                          : 'Heard through loving devotion and trust:';

                return {
                  ...m,
                  response: {
                    ...m.response,
                    lens: nextLens,
                    insight: `${primary.context} ${primary.whyThisVerse} ${newBridge} ${primary.interpretations[nextLens]}`,
                  },
                };
              }),
            }
      )
    );
  };

  const triggerFollowUp = (intent: FollowUpIntent) => {
    if (intent === 'simplify') void handleSend(fPrompts.simplify);
    else if (intent === 'give_example') void handleSend(fPrompts.example);
    else if (intent === 'go_deeper') void handleSend(fPrompts.deeper);
    else if (intent === 'next_verse') void handleSend(fPrompts.next);
    else if (intent === 'action_plan') void handleSend(fPrompts.action);
  };

  const hasStudioAudioFor = (verseId: string) =>
    Boolean(getStudioAudioUrl(verseId, language) || getStudioAudioUrl(verseId, 'sa'));

  if (safetyState?.triggered) {
    return (
      <SafetyGate
        language={language}
        safetyResult={safetyState}
        onReturn={() => setSafetyState(null)}
      />
    );
  }

  return (
    <section
      aria-label={c.title}
      className="relative rounded-3xl overflow-hidden border border-[#F5C563]/20 bg-[#070B14] shadow-[0_24px_80px_-28px_rgba(0,0,0,0.9)]"
    >
      {/* Subtle Cosmic Radial Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 0%, rgba(245,197,99,0.12), transparent 65%), radial-gradient(ellipse 50% 45% at 85% 90%, rgba(34,211,238,0.08), transparent 65%)',
        }}
      />

      <div className="relative z-10 p-4 sm:p-6 lg:p-8 space-y-5">
        {/* Top Sanctuary Header */}
        <header className="flex flex-col gap-4 border-b border-indigo-200/12 pb-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#F5C563] uppercase">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.eyebrow}</span>
              </div>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                {c.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300/85 max-w-2xl leading-relaxed">
                {c.framing}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-full border border-[#F5C563]/35 bg-[#F5C563]/10 text-[#F5C563] text-xs font-medium hover:bg-[#F5C563]/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{c.newChat}</span>
            </button>
          </div>

          {/* Address Toggle & Live 3-Lens Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex p-0.5 rounded-full bg-white/5 border border-indigo-200/15"
              role="group"
              aria-label="Address style"
            >
              {(['partha', 'friend'] as AddressStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setAddressStyle(style)}
                  aria-pressed={addressStyle === style}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                    addressStyle === style
                      ? 'bg-[#F5C563] text-[#070B14] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {style === 'partha' ? c.addressPartha : c.addressFriend}
                </button>
              ))}
            </div>

            <div
              className="inline-flex p-0.5 rounded-full bg-white/5 border border-indigo-200/15"
              role="group"
              aria-label="Interpretation lens"
            >
              {([
                { id: 'modern' as const, label: c.lensModern },
                { id: 'advaita' as const, label: c.lensAdvaita },
                { id: 'bhakti' as const, label: c.lensBhakti },
              ]).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLensSwitch(item.id)}
                  aria-pressed={lens === item.id}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                    lens === item.id
                      ? 'bg-indigo-500/35 text-white border border-indigo-300/40'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Recent Saved Threads (compact horizontal strip) */}
        {threads.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] text-slate-400 shrink-0">{c.recentChats}:</span>
            {threads.slice(0, 6).map((th) => {
              const selected = th.id === activeThreadId;
              return (
                <div
                  key={th.id}
                  className={`inline-flex items-center gap-1 rounded-full border text-xs shrink-0 transition-colors ${
                    selected
                      ? 'border-[#F5C563]/60 bg-[#F5C563]/14 text-[#F5C563]'
                      : 'border-indigo-200/15 bg-white/4 text-slate-300 hover:text-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveThreadId(th.id)}
                    className="pl-3 pr-1.5 py-1 max-w-[160px] truncate cursor-pointer"
                  >
                    {th.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteThread(th.id)}
                    aria-label={c.deleteThread}
                    className="pr-2 py-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Conversation Area OR 8 Dilemma Starters */}
        <div className="min-h-[340px] max-h-[62vh] overflow-y-auto pr-1 space-y-5 scroll-smooth">
          {messages.length === 0 ? (
            <div className="space-y-5 py-3">
              <div className="text-center space-y-1.5">
                <p className="font-devanagari text-sm text-[#F5C563]/85">
                  शिष्यस्तेऽहं शाधि मां त्वां प्रपन्नम् ॥
                </p>
                <h2 className="text-sm font-medium text-slate-200">{c.startersTitle}</h2>
                <p className="text-xs text-slate-400">{c.noMessagesHint}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {STARTER_CARDS[language].map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => void handleSend(card.prompt)}
                    className="group text-left p-3.5 rounded-2xl border border-indigo-200/15 bg-white/[0.03] hover:bg-[#F5C563]/[0.07] hover:border-[#F5C563]/45 transition-all cursor-pointer space-y-1"
                  >
                    <p className="text-xs font-semibold text-[#F5C563] group-hover:text-[#F7CE68]">
                      {card.title}
                    </p>
                    <p className="text-xs text-slate-300/85 leading-relaxed line-clamp-2">
                      {card.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex justify-end"
                    >
                      <div className="max-w-[88%] sm:max-w-[72%] rounded-2xl rounded-br-sm px-4 py-3 bg-indigo-500/25 border border-indigo-300/25 text-sm text-white leading-relaxed">
                        {msg.text}
                      </div>
                    </motion.div>
                  );
                }

                const res = msg.response;
                if (!res) return null;

                return (
                  <motion.article
                    key={msg.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32 }}
                    className="rounded-3xl p-4 sm:p-6 space-y-4 border border-[#F5C563]/30 bg-gradient-to-br from-[#0F1733]/92 via-[#0A1024]/95 to-[#070B14]/95 shadow-[0_0_48px_-22px_rgba(245,197,99,0.45)]"
                  >
                    {/* Empathy Opening */}
                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#F7CE68] font-medium">
                      {res.opening}
                    </p>

                    {/* Simplified Analogy (when user asks to simplify) */}
                    {res.simpleSummary && (
                      <div className="rounded-2xl p-3.5 bg-[#F5C563]/[0.08] border border-[#F5C563]/30 text-sm text-slate-100 leading-relaxed">
                        {res.simpleSummary}
                      </div>
                    )}

                    {/* Modern-life Example (when user asks for an example) */}
                    {res.exampleStory && (
                      <div className="rounded-2xl p-3.5 bg-cyan-400/[0.06] border border-cyan-300/25 text-sm text-slate-100 leading-relaxed">
                        {res.exampleStory}
                      </div>
                    )}

                    {/* Side-by-side Verse Comparison */}
                    {res.comparison && (
                      <div className="overflow-x-auto rounded-2xl border border-indigo-200/15 bg-black/25">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-white/5 text-[#F5C563]">
                            <tr>
                              <th className="px-3 py-2.5 font-semibold whitespace-nowrap">{res.comparison.colVerse}</th>
                              <th className="px-3 py-2.5 font-semibold">{res.comparison.colCore}</th>
                              <th className="px-3 py-2.5 font-semibold">{res.comparison.colFocus}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-indigo-200/10 text-slate-200">
                            {res.comparison.rows.map((row) => (
                              <tr key={row.verseId}>
                                <td className="px-3 py-3 font-medium text-[#F5C563] whitespace-nowrap align-top">
                                  <button
                                    type="button"
                                    onClick={() => onOpenVerse(row.verseId)}
                                    className="hover:underline cursor-pointer"
                                  >
                                    {row.label}
                                  </button>
                                </td>
                                <td className="px-3 py-3 leading-relaxed align-top">{row.coreTeaching}</td>
                                <td className="px-3 py-3 leading-relaxed text-slate-300 align-top">{row.practicalFocus}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <p className="px-3 py-2.5 text-xs text-slate-300/90 border-t border-indigo-200/10">
                          {res.comparison.summary}
                        </p>
                      </div>
                    )}

                    {/* Core Synthesized Insight */}
                    {res.insight && (
                      <p className="text-sm leading-relaxed text-slate-100/95">
                        {res.insight}
                      </p>
                    )}

                    {/* Companion Insight */}
                    {res.companionInsight && (
                      <p className="text-sm leading-relaxed text-slate-200/90 pl-3.5 border-l-2 border-[#F5C563]/45">
                        {res.companionInsight}
                      </p>
                    )}

                    {/* Gentle Guardrail */}
                    {res.guardrail && (
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-300/90 italic">
                        {res.guardrail}
                      </p>
                    )}

                    <SacredLotusDivider />

                    {/* Verified Canonical Verse Cards */}
                    {res.verses.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {res.verses.slice(0, 2).map((v) => {
                          const fullRecord = verseLookup.get(v.id);
                          const audioKey = `${msg.id}:${v.id}`;
                          const audioAvailable = hasStudioAudioFor(v.id);
                          const showAudio = openAudioVerseKey === audioKey && Boolean(fullRecord);

                          return (
                            <div
                              key={v.id}
                              className="rounded-2xl p-4 bg-[#070B14]/85 border border-[#F5C563]/28 hover:border-[#F5C563]/55 transition-colors flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => onOpenVerse(v.id)}
                                    className="text-xs font-semibold text-[#F5C563] hover:underline cursor-pointer"
                                  >
                                    {formatBadge(v.chapter, v.verse, language)}
                                  </button>
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-400/12 text-cyan-200 border border-cyan-300/20">
                                    {v.reason}
                                  </span>
                                </div>

                                <p className="font-devanagari text-sm leading-relaxed text-[#F7CE68]/95">
                                  {v.sanskrit}
                                </p>
                                <p className="text-[11px] italic text-slate-400 leading-relaxed">
                                  {v.transliteration}
                                </p>
                                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                                  {v.meaning}
                                </p>
                              </div>

                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-indigo-200/10">
                                  <button
                                    type="button"
                                    onClick={() => onOpenVerse(v.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 hover:bg-white/12 text-slate-200 cursor-pointer"
                                  >
                                    <BookOpen className="w-3 h-3" aria-hidden="true" />
                                    {c.readFull}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyVerse(v)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 hover:bg-white/12 text-slate-200 cursor-pointer"
                                  >
                                    {copiedId === v.id ? (
                                      <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                                    ) : (
                                      <Copy className="w-3 h-3" aria-hidden="true" />
                                    )}
                                    {copiedId === v.id ? c.copied : c.copy}
                                  </button>
                                  {fullRecord && (
                                    <button
                                      type="button"
                                      onClick={() => onShareVerse(fullRecord)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 hover:bg-white/12 text-slate-200 cursor-pointer"
                                    >
                                      <Share2 className="w-3 h-3" aria-hidden="true" />
                                      {c.share}
                                    </button>
                                  )}
                                  {audioAvailable && fullRecord && (
                                    <button
                                      type="button"
                                      onClick={() => setOpenAudioVerseKey(showAudio ? null : audioKey)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F5C563]/12 hover:bg-[#F5C563]/22 text-[#F5C563] cursor-pointer"
                                    >
                                      <Headphones className="w-3 h-3" aria-hidden="true" />
                                      {showAudio ? c.hideAudio : c.listen}
                                    </button>
                                  )}
                                </div>

                                {showAudio && fullRecord && (
                                  <div className="pt-1">
                                    <AudioPlayer
                                      verse={fullRecord}
                                      language={language}
                                      scopeId={`ask-${audioKey}`}
                                      compact
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* 3-Step Micro-Practice + 1-Tap Sankalpa Save */}
                    {res.steps.length > 0 && (
                      <div className="rounded-2xl p-4 bg-white/[0.03] border border-indigo-200/15 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold tracking-wide text-[#F5C563]">
                            {c.stepsTitle}
                          </h3>
                          {res.sankalpaSuggestion && (
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveSankalpa(
                                  msg.id,
                                  res.sankalpaSuggestion!.title,
                                  res.sankalpaSuggestion!.duration,
                                  res.sankalpaSuggestion!.sourceVerseId
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#F5C563]/15 hover:bg-[#F5C563]/25 border border-[#F5C563]/40 text-[#F5C563] cursor-pointer transition-colors"
                            >
                              {savedSankalpaId === msg.id ? (
                                <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                              ) : (
                                <BookmarkPlus className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>
                                {savedSankalpaId === msg.id ? c.sankalpaSaved : c.addSankalpa}
                              </span>
                            </button>
                          )}
                        </div>
                        <ol className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-decimal list-inside leading-relaxed">
                          {res.steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Socratic Reflection Questions */}
                    {res.reflectionQuestions.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="text-[11px] font-semibold text-cyan-200/90">
                          {c.questionsTitle}
                        </h4>
                        <ul className="space-y-1 text-xs text-slate-300/90 leading-relaxed">
                          {res.reflectionQuestions.map((q, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#F5C563] mt-0.5">•</span>
                              <span>{q}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Smart Follow-Up Chips */}
                    {res.followUpSuggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2">
                        {res.followUpSuggestions.map((fu) => {
                          const label =
                            fu === 'simplify'
                              ? fLabels.simplify
                              : fu === 'give_example'
                                ? fLabels.example
                                : fu === 'go_deeper'
                                  ? fLabels.deeper
                                  : fu === 'next_verse'
                                    ? fLabels.next
                                    : fLabels.action;
                          return (
                            <button
                              key={fu}
                              type="button"
                              disabled={isLoading}
                              onClick={() => triggerFollowUp(fu)}
                              className="px-3 py-1.5 rounded-full text-xs border border-[#F5C563]/30 bg-[#F5C563]/[0.06] hover:bg-[#F5C563]/18 text-[#F7CE68] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {label}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => {
                            const order: InterpretationLens[] = ['modern', 'advaita', 'bhakti'];
                            const next = order[(order.indexOf(lens) + 1) % order.length];
                            handleLensSwitch(next);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border border-indigo-200/20 bg-white/5 hover:bg-white/12 text-slate-200 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          {fLabels.lens}
                        </button>
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
          )}

          {/* Serene Thinking Pulse (reduced-motion aware) */}
          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl border border-[#F5C563]/25 bg-[#F5C563]/[0.06] text-xs sm:text-sm text-[#F7CE68]"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#F5C563] motion-safe:animate-pulse" aria-hidden="true" />
              <span>{c.thinking}</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Frosted Floating Composer Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend(input);
          }}
          className="space-y-2 pt-2 border-t border-indigo-200/12"
        >
          <div className="flex items-end gap-2 rounded-2xl p-2 bg-white/[0.06] backdrop-blur-md border border-[#F5C563]/25 focus-within:border-[#F5C563]/65 transition-colors">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(input);
                }
              }}
              rows={2}
              maxLength={800}
              placeholder={c.placeholder}
              aria-label={c.placeholder}
              className="flex-1 resize-none bg-transparent px-2.5 py-1.5 text-sm text-white placeholder:text-slate-400 focus:outline-none leading-relaxed"
            />
            {isLoading ? (
              <button
                type="button"
                onClick={handleCancel}
                aria-label={c.cancel}
                className="min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center bg-rose-500/25 border border-rose-300/40 text-rose-200 hover:bg-rose-500/35 cursor-pointer shrink-0"
              >
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={input.trim().length < 2}
                aria-label={c.send}
                className="min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center bg-gradient-to-br from-[#F7CE68] to-[#D99B26] text-[#070B14] font-bold hover:brightness-105 disabled:opacity-40 cursor-pointer shrink-0 transition"
              >
                <ArrowUp className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-[11px] text-center text-slate-400">{c.privacyNote}</p>
        </form>
      </div>
    </section>
  );
}
