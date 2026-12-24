import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  Copy,
  Download,
  Edit3,
  Headphones,
  History,
  MessageSquarePlus,
  Mic,
  MicOff,
  Pin,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Wind,
  X,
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
  formatThreadAsText,
  loadAskThreads,
  saveAskThreads,
  type AskChatMessage,
  type AskChatThread,
} from '../services/askKrishna';
import { getStudioAudioUrl } from '../services/audio';
import { logMood } from '../services/personalNotes';
import { evaluateSafetyGate } from '../utils/safetyGate';
import { AudioPlayer } from './AudioPlayer';
import { SafetyGate } from './SafetyGate';
import type { ActionTask, Language, SafetyResult, VerseRecord } from '../types/gita';

interface AskKrishnaChatProps {
  language: Language;
  defaultLens: InterpretationLens;
  verses: VerseRecord[];
  savedVerseIds?: string[];
  initialQuestion?: string;
  onConsumeInitialQuestion?: () => void;
  onToggleSaveVerse?: (verseId: string) => void;
  onOpenVerse: (verseId: string) => void;
  onShareVerse: (verse: VerseRecord, counselExcerpt?: string) => void;
  onAddSankalpa: (task: ActionTask) => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const MOOD_CHIPS: Record<Language, Array<{ id: string; label: string; prompt: string }>> = {
  bn: [
    { id: 'anxious', label: 'দুশ্চিন্তা', prompt: 'ভবিষ্যৎ নিয়ে খুব দুশ্চিন্তা হচ্ছে, মন শান্ত করতে পারছি না' },
    { id: 'heartbroken', label: 'মন ভেঙেছে', prompt: 'breakup hoyeche khub koshto lagche ki korbo' },
    { id: 'angry', label: 'রাগ ও আঘাত', prompt: 'খুব রাগ আর আঘাত লাগছে, কীভাবে নিজেকে সামলাব?' },
    { id: 'confused', label: 'দ্বিধাগ্রস্ত', prompt: 'সিদ্ধান্ত নিতে পারছি না, কোন পথটা বেছে নেব?' },
    { id: 'burnt_out', label: 'ক্লান্ত ও অবসন্ন', prompt: 'মন ও শরীর খুব ক্লান্ত লাগছে, একটু ভারসাম্য চাই' },
    { id: 'lonely', label: 'একাকিত্ব', prompt: 'চারপাশে মানুষ থাকলেও খুব একা লাগছে' },
    { id: 'discipline', label: 'একাগ্রতা চাই', prompt: 'মন খুব চঞ্চল, কাজে শৃঙ্খলা ও মনোযোগ চাই' },
    { id: 'grateful', label: 'কৃতজ্ঞ', prompt: 'আজ মনটা শান্ত ও কৃতজ্ঞ, গীতার একটি সুন্দর ভাবনা শুনতে চাই' },
  ],
  en: [
    { id: 'anxious', label: 'Anxious', prompt: 'I feel anxious about what comes next and cannot calm my mind' },
    { id: 'heartbroken', label: 'Heartbroken', prompt: 'My heart feels broken and heavy after a painful loss' },
    { id: 'angry', label: 'Angry / Hurt', prompt: 'I feel angry and hurt—how do I stay composed?' },
    { id: 'confused', label: 'Confused', prompt: 'I feel torn between two paths and need clarity to decide' },
    { id: 'burnt_out', label: 'Burnt out', prompt: 'I feel exhausted and drained from carrying too much' },
    { id: 'lonely', label: 'Lonely', prompt: 'I feel deeply lonely even around people' },
    { id: 'discipline', label: 'Seeking focus', prompt: 'My mind is restless—how do I build steady discipline?' },
    { id: 'grateful', label: 'Grateful', prompt: 'I feel calm and grateful today—share a verse to deepen it' },
  ],
  hi: [
    { id: 'anxious', label: 'चिंतित', prompt: 'भविष्य को लेकर बहुत चिंता हो रही है, मन शांत नहीं है' },
    { id: 'heartbroken', label: 'मन दुखी', prompt: 'दिल बहुत भारी और दुखी है, शांत कैसे होऊँ?' },
    { id: 'angry', label: 'क्रोध व आघात', prompt: 'क्रोध और अशांति को कैसे शांत करूं?' },
    { id: 'confused', label: 'दुविधा में', prompt: 'दो रास्तों के बीच उलझा हूँ, सही निर्णय कैसे लूँ?' },
    { id: 'burnt_out', label: 'थकान व बोझ', prompt: 'लगातार दबाव से मन और शरीर थक गए हैं, संतुलन चाहिए' },
    { id: 'lonely', label: 'अकेलापन', prompt: 'लोगों के बीच होकर भी बहुत अकेला महसूस कर रहा हूँ' },
    { id: 'discipline', label: 'एकाग्रता चाहिए', prompt: 'मन बहुत चंचल है, ध्यान और अनुशासन कैसे बढ़ाऊँ?' },
    { id: 'grateful', label: 'कृतज्ञ', prompt: 'आज मन शांत और कृतज्ञ है, गीता का कोई सुंदर विचार सुनाएँ' },
  ],
};

const STARTER_CARDS: Record<Language, Array<{ id: string; title: string; prompt: string }>> = {
  bn: [
    { id: 'career', title: 'কর্মজীবনের দ্বিধা', prompt: 'চাকরি ও ভবিষ্যৎ নিয়ে খুব ভয় লাগছে, মন শান্ত করতে পারছি না' },
    { id: 'heartbreak', title: 'সম্পর্ক ও বেদনা', prompt: 'breakup hoyeche khub koshto lagche ki korbo' },
    { id: 'failure', title: 'ব্যর্থতা ও আত্মসন্দেহ', prompt: 'বারবার ব্যর্থ হয়ে আত্মবিশ্বাস হারিয়ে ফেলছি, এখন কী করব?' },
    { id: 'compare', title: 'শ্লোক তুলনা', prompt: 'গীতা ২.৪৭ এবং গীতা ১৮.৬৬ এর মধ্যে পার্থক্য ও সম্পর্ক কী?' },
  ],
  en: [
    { id: 'career', title: 'Career Confusion', prompt: 'I feel anxious about my career and future. How do I calm my mind?' },
    { id: 'failure', title: 'Failure & Self-Doubt', prompt: 'How do I handle failure without losing peace?' },
    { id: 'boundaries', title: 'Healthy Boundaries', prompt: 'Someone I trusted betrayed me—how do I hold boundaries without bitterness?' },
    { id: 'compare', title: 'Compare Verses', prompt: 'BG 2.47 vs BG 18.66' },
  ],
  hi: [
    { id: 'career', title: 'करियर की दुविधा', prompt: 'करियर और भविष्य को लेकर बहुत चिंता हो रही है, मन शांत नहीं है' },
    { id: 'anger', title: 'क्रोध और अशांति', prompt: 'क्रोध और अशांति को कैसे शांत करूं?' },
    { id: 'failure', title: 'असफलता व संदेह', prompt: 'असफलता के बाद आत्मविश्वास टूट रहा है, शांत मन से कैसे फिर उठूं?' },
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
    historyBtn: 'সংলাপ তালিকা',
    searchPh: 'সংলাপ খুঁজুন…',
    exportBtn: 'টেক্সট এক্সপোর্ট',
    cancel: 'থামান',
    thinking: 'শ্লোকের আলোয় ভাবা হচ্ছে…',
    placeholder: 'আপনার মনের প্রশ্ন বা দ্বিধা লিখুন…',
    send: 'প্রশ্ন পাঠান',
    micStart: 'কণ্ঠে প্রশ্ন করুন',
    micListening: 'শুনছি…',
    micUnsupported: 'এই ব্রাউজারে কণ্ঠ ইনপুট উপলব্ধ নয়',
    moodTitle: 'আজ মন কেমন?',
    breathHint: '৪-৪-৬ শান্ত শ্বাস বিরতি (ঐচ্ছিক)',
    breathStart: '১ মিনিট শ্বাস নিন',
    breathStop: 'বিরতি বন্ধ',
    breathIn: 'শ্বাস নিন (৪)',
    breathHold: 'ধরে রাখুন (৪)',
    breathOut: 'ছেড়ে দিন (৬)',
    startersTitle: 'বা একটি ভাবনা বেছে নিন',
    stepsTitle: 'আজকের ৩টি ছোট অনুশীলন',
    addSankalpa: 'সংকল্পে যোগ করো',
    sankalpaSaved: 'সংকল্প লগে যুক্ত হয়েছে',
    questionsTitle: 'নিজেকে শান্তভাবে জিজ্ঞাসা করুন',
    readFull: 'সম্পূর্ণ শ্লোক',
    copy: 'কপি',
    copied: 'কপি হয়েছে',
    share: 'শেয়ার কার্ড',
    save: 'সেভ',
    saved: 'সেভ হয়েছে',
    listen: 'শুনুন',
    hideAudio: 'বন্ধ',
    showAll: 'পুরোটা দেখুন',
    pinThread: 'পিন',
    renameThread: 'নাম বদলান',
    deleteThread: 'মুছুন',
    noThreads: 'এখনো কোনো সংলাপ সংরক্ষিত নেই।',
    privacyNote: 'আপনার কথোপকথন কেবল আপনার নিজের ডিভাইসেই সংরক্ষিত থাকে।',
    parableLabel: 'একটি ছোট গল্প',
    boundaryBadge: 'শান্ত সীমা ও স্বচ্ছতা',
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
    historyBtn: 'History',
    searchPh: 'Search conversations…',
    exportBtn: 'Export notes',
    cancel: 'Stop',
    thinking: 'Reflecting in the light of the verses…',
    placeholder: 'Share what is weighing on your mind…',
    send: 'Ask',
    micStart: 'Speak your question',
    micListening: 'Listening…',
    micUnsupported: 'Voice dictation unavailable in this browser',
    moodTitle: 'How is your heart today?',
    breathHint: 'Optional 4-4-6 calming breath pause',
    breathStart: '1-min breath pause',
    breathStop: 'End breath',
    breathIn: 'Inhale (4)',
    breathHold: 'Hold (4)',
    breathOut: 'Exhale (6)',
    startersTitle: 'Or begin with a prompt',
    stepsTitle: 'Three gentle practices for today',
    addSankalpa: 'Add to Sankalpa',
    sankalpaSaved: 'Saved to Action Log',
    questionsTitle: 'Quiet questions to sit with',
    readFull: 'Study verse',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share card',
    save: 'Save',
    saved: 'Saved',
    listen: 'Listen',
    hideAudio: 'Hide',
    showAll: 'Show all',
    pinThread: 'Pin',
    renameThread: 'Rename',
    deleteThread: 'Delete',
    noThreads: 'No saved conversations yet.',
    privacyNote: 'Your conversations stay privately on your own device.',
    parableLabel: 'A brief parable',
    boundaryBadge: 'Clear Scope & Honesty',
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
    historyBtn: 'संवाद सूची',
    searchPh: 'संवाद खोजें…',
    exportBtn: 'निर्यात करें',
    cancel: 'रोकें',
    thinking: 'श्लोकों के प्रकाश में चिंतन हो रहा है…',
    placeholder: 'अपने मन का प्रश्न या दुविधा लिखें…',
    send: 'पूछें',
    micStart: 'बोलकर पूछें',
    micListening: 'सुन रहे हैं…',
    micUnsupported: 'इस ब्राउज़र में वॉयस इनपुट उपलब्ध नहीं है',
    moodTitle: 'आज मन कैसा है?',
    breathHint: '4-4-6 शांत श्वास विराम (वैकल्पिक)',
    breathStart: '1 मिनट श्वास विराम',
    breathStop: 'रोकें',
    breathIn: 'श्वास लें (4)',
    breathHold: 'रोकें (4)',
    breathOut: 'छोड़ें (6)',
    startersTitle: 'या एक विचार चुनकर शुरू करें',
    stepsTitle: 'आज के तीन छोटे अभ्यास',
    addSankalpa: 'संकल्प में जोड़ें',
    sankalpaSaved: 'कार्य-सूची में सहेजा गया',
    questionsTitle: 'स्वयं से शांत होकर पूछें',
    readFull: 'पूरा श्लोक',
    copy: 'कॉपी',
    copied: 'कॉपी हुआ',
    share: 'कार्ड साझा करें',
    save: 'सहेजें',
    saved: 'सहेजा',
    listen: 'सुनें',
    hideAudio: 'बंद',
    showAll: 'पूरा देखें',
    pinThread: 'पिन',
    renameThread: 'नाम बदलें',
    deleteThread: 'हटाएं',
    noThreads: 'अभी कोई संवाद सहेजा नहीं गया है।',
    privacyNote: 'आपके संवाद केवल आपके अपने उपकरण पर सुरक्षित रहते हैं।',
    parableLabel: 'एक छोटी कथा',
    boundaryBadge: 'स्पष्ट सीमा व ईमानदारी',
  },
} as const;

function SacredLotusDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-4 opacity-80" aria-hidden="true">
      <span className="h-px flex-1 max-w-[96px] bg-gradient-to-r from-transparent to-[#F5C563]/45" />
      <svg width="34" height="20" viewBox="0 0 34 20" fill="none" className="text-[#F5C563]">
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
  savedVerseIds = [],
  initialQuestion,
  onConsumeInitialQuestion,
  onToggleSaveVerse,
  onOpenVerse,
  onShareVerse,
  onAddSankalpa,
}: AskKrishnaChatProps) {
  const c = COPY[language];
  const fLabels = FOLLOWUP_LABELS[language];
  const fPrompts = FOLLOWUP_PROMPTS[language];

  const [threads, setThreads] = useState<AskChatThread[]>(() => loadAskThreads());
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => loadAskThreads()[0]?.id ?? null);
  const [showHistory, setShowHistory] = useState(false);
  const [threadSearch, setThreadSearch] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const [input, setInput] = useState('');
  const [lens, setLens] = useState<InterpretationLens>(defaultLens);
  const [addressStyle, setAddressStyle] = useState<AddressStyle>('partha');
  const [isLoading, setIsLoading] = useState(false);
  const [safetyState, setSafetyState] = useState<SafetyResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedSankalpaId, setSavedSankalpaId] = useState<string | null>(null);
  const [openAudioVerseKey, setOpenAudioVerseKey] = useState<string | null>(null);

  // Serene live reveal state (instant under prefers-reduced-motion)
  const [revealingMsgId, setRevealingMsgId] = useState<string | null>(null);
  const [revealProgress, setRevealProgress] = useState<number>(1);

  // Voice dictation state
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // 4-4-6 Calming breath pause state
  const [breathActive, setBreathActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'in' | 'hold' | 'out'>('in');
  const [pendingMoodPrompt, setPendingMoodPrompt] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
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

  const filteredThreads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    const sorted = [...threads].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });
    if (!q) return sorted;
    return sorted.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [threads, threadSearch]);

  const messages = activeThread?.messages ?? [];

  useEffect(() => {
    setLens(defaultLens);
  }, [defaultLens]);

  useEffect(() => {
    saveAskThreads(threads);
  }, [threads]);

  // Smart auto-scroll: only scroll down if user is near bottom
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 180 || isLoading) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isLoading]);

  // Reduced-motion-safe live reveal animation for latest Krishna reply
  useEffect(() => {
    if (!revealingMsgId) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealProgress(1);
      setRevealingMsgId(null);
      return;
    }
    const timer = window.setInterval(() => {
      setRevealProgress((p) => {
        if (p >= 1) {
          window.clearInterval(timer);
          setRevealingMsgId(null);
          return 1;
        }
        return Math.min(1, p + 0.14);
      });
    }, 55);
    return () => window.clearInterval(timer);
  }, [revealingMsgId]);

  // 4-4-6 Calming Breath Loop
  useEffect(() => {
    if (!breathActive) return;
    let step = 0;
    const phases: Array<{ p: 'in' | 'hold' | 'out'; ms: number }> = [
      { p: 'in', ms: 4000 },
      { p: 'hold', ms: 4000 },
      { p: 'out', ms: 6000 },
    ];
    let timeoutId: number | null = null;
    const run = () => {
      const cur = phases[step % phases.length];
      setBreathPhase(cur.p);
      step += 1;
      timeoutId = window.setTimeout(run, cur.ms);
    };
    run();
    return () => {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [breathActive]);

  // Unmount cleanup for speech recognition
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      abortRef.current?.abort();
    };
  }, []);

  const buildHistory = (msgs: AskChatMessage[]): AskHistoryTurn[] => {
    return msgs.slice(-6).map((m) =>
      m.role === 'user'
        ? { role: 'user', text: m.text.slice(0, 320) }
        : {
            role: 'assistant',
            verseIds: m.response?.verses.map((v) => v.id),
            archetype: m.response?.archetype,
            emotion: m.response?.emotion,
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
    const titleText =
      existingMessages.length === 0 ? text.slice(0, 44) : activeThread?.title || text.slice(0, 44);

    setThreads((prev) => {
      const prevThread = prev.find((t) => t.id === threadId);
      const rest = prev.filter((t) => t.id !== threadId);
      return [
        {
          id: threadId,
          title: titleText,
          pinned: prevThread?.pinned,
          updatedAt: userMsg.createdAt,
          messages: nextMessages,
        },
        ...rest,
      ].slice(0, 20);
    });
    setActiveThreadId(threadId);
    setInput('');
    setIsLoading(true);
    setSafetyState(null);
    setBreathActive(false);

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

      const msgId = `a-${Date.now()}`;
      const assistantMsg: AskChatMessage = {
        id: msgId,
        role: 'assistant',
        text: res.opening,
        createdAt: new Date().toISOString(),
        response: res,
      };

      setRevealProgress(0.18);
      setRevealingMsgId(msgId);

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

  useEffect(() => {
    if (
      initialQuestion &&
      initialQuestion.trim().length >= 2 &&
      consumedInitialRef.current !== initialQuestion
    ) {
      consumedInitialRef.current = initialQuestion;
      void handleSend(initialQuestion);
      onConsumeInitialQuestion?.();
    }
  }, [initialQuestion]);

  const handleToggleVoice = () => {
    setVoiceError(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(c.micUnsupported);
      window.setTimeout(() => setVoiceError(null), 3000);
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = language === 'bn' ? 'bn-BD' : language === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onerror = () => {
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceError(c.micUnsupported);
    }
  };

  const handleExportThread = (th: AskChatThread) => {
    const text = formatThreadAsText(th, language);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitaclarity-samvada-${th.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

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
    setShowHistory(false);
  };

  const handleCopyVerse = async (v: RetrievedVerseResult) => {
    const line = `${v.sanskrit}\n${v.meaning}\n— ${formatBadge(v.chapter, v.verse, language)}`;
    try {
      await navigator.clipboard.writeText(line);
      setCopiedId(v.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === v.id ? null : cur)), 1800);
    } catch {
      // Ignore
    }
  };

  const handleSaveSankalpa = (
    msgId: string,
    title: string,
    duration: string,
    sourceVerseId: string
  ) => {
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
    else if (intent === 'give_story') void handleSend(fPrompts.story);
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
      className="relative rounded-3xl overflow-hidden border border-[#F5C563]/20 bg-[#070B14] shadow-[0_24px_80px_-28px_rgba(0,0,0,0.9)] flex flex-col min-h-[72dvh] max-h-[calc(100dvh-7.5rem)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 0%, rgba(245,197,99,0.12), transparent 65%), radial-gradient(ellipse 50% 45% at 85% 90%, rgba(34,211,238,0.08), transparent 65%)',
        }}
      />

      <div className="relative z-10 p-4 sm:p-6 flex flex-col flex-1 min-h-0 gap-4">
        {/* Header */}
        <header className="flex flex-col gap-3 border-b border-indigo-200/12 pb-3.5 shrink-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#F5C563]">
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full border border-indigo-200/20 bg-white/5 text-slate-200 text-xs font-medium hover:bg-white/10 cursor-pointer whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.historyBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#F5C563]/35 bg-[#F5C563]/10 text-[#F5C563] text-xs font-medium hover:bg-[#F5C563]/20 cursor-pointer whitespace-nowrap"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.newChat}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-full bg-white/5 border border-indigo-200/15" role="group" aria-label="Address style">
              {(['partha', 'friend'] as AddressStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setAddressStyle(style)}
                  aria-pressed={addressStyle === style}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
                    addressStyle === style ? 'bg-[#F5C563] text-[#070B14] font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {style === 'partha' ? c.addressPartha : c.addressFriend}
                </button>
              ))}
            </div>

            <div className="inline-flex p-0.5 rounded-full bg-white/5 border border-indigo-200/15" role="group" aria-label="Interpretation lens">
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
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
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

        {/* Thread History Drawer */}
        {showHistory && (
          <div className="rounded-2xl border border-indigo-200/15 bg-[#0C1329]/95 p-3.5 space-y-3 shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-indigo-200/15">
                <Search className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={threadSearch}
                  onChange={(e) => setThreadSearch(e.target.value)}
                  placeholder={c.searchPh}
                  className="flex-1 bg-transparent text-base sm:text-xs text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                aria-label="Close"
                className="p-2 rounded-full text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {filteredThreads.length === 0 ? (
              <p className="text-xs text-slate-400 py-1">{c.noThreads}</p>
            ) : (
              <ul className="max-h-44 overflow-y-auto space-y-1.5">
                {filteredThreads.map((th) => (
                  <li
                    key={th.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                      th.id === activeThreadId
                        ? 'border-[#F5C563]/50 bg-[#F5C563]/10 text-[#F7CE68]'
                        : 'border-indigo-200/10 bg-white/[0.03] text-slate-200'
                    }`}
                  >
                    {renamingId === th.id ? (
                      <form
                        className="flex-1 flex items-center gap-1.5"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const clean = renameDraft.trim().slice(0, 60);
                          if (clean) {
                            setThreads((prev) => prev.map((x) => (x.id === th.id ? { ...x, title: clean } : x)));
                          }
                          setRenamingId(null);
                        }}
                      >
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          autoFocus
                          className="flex-1 bg-black/40 border border-[#F5C563]/40 rounded px-2 py-1 text-xs text-white"
                        />
                        <button type="submit" className="text-emerald-300 cursor-pointer">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveThreadId(th.id);
                          setShowHistory(false);
                        }}
                        className="flex-1 text-left truncate cursor-pointer flex items-center gap-1.5"
                      >
                        {th.pinned && <Pin className="w-3 h-3 text-[#F5C563] shrink-0" aria-hidden="true" />}
                        <span className="truncate">{th.title}</span>
                      </button>
                    )}

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={c.pinThread}
                        onClick={() =>
                          setThreads((prev) => prev.map((x) => (x.id === th.id ? { ...x, pinned: !x.pinned } : x)))
                        }
                        className={`p-1 rounded hover:bg-white/10 cursor-pointer ${th.pinned ? 'text-[#F5C563]' : 'text-slate-400'}`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={c.renameThread}
                        onClick={() => {
                          setRenamingId(th.id);
                          setRenameDraft(th.title);
                        }}
                        className="p-1 rounded text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={c.exportBtn}
                        onClick={() => handleExportThread(th)}
                        className="p-1 rounded text-slate-400 hover:bg-white/10 hover:text-cyan-200 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={c.deleteThread}
                        onClick={() => {
                          setThreads((prev) => prev.filter((x) => x.id !== th.id));
                          if (activeThreadId === th.id) setActiveThreadId(null);
                        }}
                        className="p-1 rounded text-slate-400 hover:bg-white/10 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Scrollable Message Log */}
        <div
          ref={scrollContainerRef}
          role="log"
          aria-live="polite"
          className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-5 scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="space-y-6 py-2">
              {/* Mood Check-In + 4-4-6 Calming Breath Ring */}
              <div className="rounded-2xl border border-[#F5C563]/20 bg-white/[0.03] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <h2 className="text-sm font-semibold text-[#F7CE68]">{c.moodTitle}</h2>
                    <p className="text-xs text-slate-400">{c.breathHint}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBreathActive((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-cyan-300/30 bg-cyan-400/10 text-cyan-200 hover:bg-cyan-400/20 cursor-pointer"
                  >
                    <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{breathActive ? c.breathStop : c.breathStart}</span>
                  </button>
                </div>

                {breathActive && (
                  <div className="flex flex-col items-center justify-center py-3 gap-2">
                    <div
                      className={`w-24 h-24 rounded-full border-2 border-[#F5C563]/70 bg-[#F5C563]/10 flex items-center justify-center transition-transform duration-[3800ms] ease-in-out motion-reduce:transition-none ${
                        breathPhase === 'in'
                          ? 'scale-115'
                          : breathPhase === 'hold'
                            ? 'scale-115'
                            : 'scale-90'
                      }`}
                    >
                      <span className="text-xs font-medium text-[#F7CE68] text-center px-2">
                        {breathPhase === 'in' ? c.breathIn : breathPhase === 'hold' ? c.breathHold : c.breathOut}
                      </span>
                    </div>
                    {pendingMoodPrompt && (
                      <button
                        type="button"
                        onClick={() => {
                          const p = pendingMoodPrompt;
                          setPendingMoodPrompt(null);
                          void handleSend(p);
                        }}
                        className="text-xs text-cyan-200 underline cursor-pointer"
                      >
                        {c.send}
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {MOOD_CHIPS[language].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        logMood(m.id);
                        setPendingMoodPrompt(m.prompt);
                        void handleSend(m.prompt);
                      }}
                      className="px-3.5 py-2 rounded-full text-xs font-medium border border-indigo-200/20 bg-white/[0.04] hover:border-[#F5C563]/50 hover:bg-[#F5C563]/12 text-slate-100 cursor-pointer transition-colors"
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-300">{c.startersTitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {STARTER_CARDS[language].map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => void handleSend(card.prompt)}
                      className="group text-left p-3.5 rounded-2xl border border-indigo-200/15 bg-white/[0.03] hover:bg-[#F5C563]/[0.07] hover:border-[#F5C563]/45 transition-all cursor-pointer space-y-1"
                    >
                      <p className="text-xs font-semibold text-[#F5C563]">{card.title}</p>
                      <p className="text-xs text-slate-300/85 leading-relaxed line-clamp-2">{card.prompt}</p>
                    </button>
                  ))}
                </div>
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

                const isRevealing = revealingMsgId === msg.id && revealProgress < 1;
                const sliceText = (txt: string) =>
                  isRevealing ? txt.slice(0, Math.max(24, Math.floor(txt.length * revealProgress))) : txt;

                return (
                  <motion.article
                    key={msg.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-3xl p-4 sm:p-6 space-y-4 border border-[#F5C563]/30 bg-gradient-to-br from-[#0F1733]/92 via-[#0A1024]/95 to-[#070B14]/95 shadow-[0_0_48px_-22px_rgba(245,197,99,0.45)]"
                  >
                    {res.outOfScope && (
                      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-cyan-400/12 text-cyan-200 border border-cyan-300/25">
                        {c.boundaryBadge}
                      </span>
                    )}

                    <p className="text-sm sm:text-[15px] leading-relaxed text-[#F7CE68] font-medium">
                      {res.opening}
                    </p>

                    {res.simpleSummary && (
                      <div className="rounded-2xl p-3.5 bg-[#F5C563]/[0.08] border border-[#F5C563]/30 text-sm text-slate-100 leading-relaxed">
                        {sliceText(res.simpleSummary)}
                      </div>
                    )}

                    {res.exampleStory && (
                      <div className="rounded-2xl p-3.5 bg-cyan-400/[0.06] border border-cyan-300/25 text-sm text-slate-100 leading-relaxed">
                        {sliceText(res.exampleStory)}
                      </div>
                    )}

                    {res.storyParable && (
                      <div className="rounded-2xl p-4 bg-violet-400/[0.07] border border-violet-300/25 space-y-1.5">
                        <p className="text-[11px] font-semibold text-violet-200">{c.parableLabel}</p>
                        <p className="text-sm text-slate-100 leading-relaxed italic">{sliceText(res.storyParable)}</p>
                      </div>
                    )}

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
                                  <button type="button" onClick={() => onOpenVerse(row.verseId)} className="hover:underline cursor-pointer">
                                    {row.label}
                                  </button>
                                </td>
                                <td className="px-3 py-3 leading-relaxed align-top">{row.coreTeaching}</td>
                                <td className="px-3 py-3 leading-relaxed text-slate-300 align-top">{row.practicalFocus}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <p className="px-3 py-2.5 text-xs text-slate-300/90 border-t border-indigo-200/10">{res.comparison.summary}</p>
                      </div>
                    )}

                    {res.insight && (
                      <p className="text-sm leading-relaxed text-slate-100/95">{sliceText(res.insight)}</p>
                    )}

                    {isRevealing && (
                      <button
                        type="button"
                        onClick={() => {
                          setRevealProgress(1);
                          setRevealingMsgId(null);
                        }}
                        className="text-xs text-[#F5C563] underline cursor-pointer"
                      >
                        {c.showAll}
                      </button>
                    )}

                    {res.companionInsight && (
                      <p className="text-sm leading-relaxed text-slate-200/90 pl-3.5 border-l-2 border-[#F5C563]/45">
                        {res.companionInsight}
                      </p>
                    )}

                    {res.guardrail && (
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-300/90 italic">{res.guardrail}</p>
                    )}

                    <SacredLotusDivider />

                    {res.verses.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {res.verses.slice(0, 2).map((v) => {
                          const fullRecord = verseLookup.get(v.id);
                          const audioKey = `${msg.id}:${v.id}`;
                          const audioAvailable = hasStudioAudioFor(v.id);
                          const showAudio = openAudioVerseKey === audioKey && Boolean(fullRecord);
                          const isBookmarked = savedVerseIds.includes(v.id);

                          return (
                            <div
                              key={v.id}
                              className="rounded-2xl p-4 bg-[#070B14]/85 border border-[#F5C563]/28 hover:border-[#F5C563]/55 transition-colors flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <button type="button" onClick={() => onOpenVerse(v.id)} className="text-xs font-semibold text-[#F5C563] hover:underline cursor-pointer">
                                    {formatBadge(v.chapter, v.verse, language)}
                                  </button>
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-400/12 text-cyan-200 border border-cyan-300/20">
                                    {v.reason}
                                  </span>
                                </div>

                                <p className="font-devanagari text-sm leading-relaxed text-[#F7CE68]/95">{v.sanskrit}</p>
                                <p className="text-[11px] italic text-slate-400 leading-relaxed">{v.transliteration}</p>
                                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{v.meaning}</p>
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
                                  {onToggleSaveVerse && (
                                    <button
                                      type="button"
                                      onClick={() => onToggleSaveVerse(v.id)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                        isBookmarked
                                          ? 'bg-[#F5C563]/20 text-[#F5C563]'
                                          : 'bg-white/5 hover:bg-white/12 text-slate-200'
                                      }`}
                                    >
                                      {isBookmarked ? <BookmarkCheck className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
                                      {isBookmarked ? c.saved : c.save}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyVerse(v)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 hover:bg-white/12 text-slate-200 cursor-pointer"
                                  >
                                    {copiedId === v.id ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                                    {copiedId === v.id ? c.copied : c.copy}
                                  </button>
                                  {fullRecord && (
                                    <button
                                      type="button"
                                      onClick={() => onShareVerse(fullRecord, res.simpleSummary || res.opening)}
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
                                    <AudioPlayer verse={fullRecord} language={language} scopeId={`ask-${audioKey}`} compact />
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {res.steps.length > 0 && (
                      <div className="rounded-2xl p-4 bg-white/[0.03] border border-indigo-200/15 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold tracking-wide text-[#F5C563]">{c.stepsTitle}</h3>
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
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#F5C563]/15 hover:bg-[#F5C563]/25 border border-[#F5C563]/40 text-[#F5C563] cursor-pointer"
                            >
                              {savedSankalpaId === msg.id ? <Check className="w-3 h-3 text-emerald-300" /> : <BookmarkPlus className="w-3 h-3" />}
                              <span>{savedSankalpaId === msg.id ? c.sankalpaSaved : c.addSankalpa}</span>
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

                    {res.reflectionQuestions.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="text-[11px] font-semibold text-cyan-200/90">{c.questionsTitle}</h4>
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

                    {res.followUpSuggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2">
                        {res.followUpSuggestions.map((fu) => {
                          const label =
                            fu === 'simplify'
                              ? fLabels.simplify
                              : fu === 'give_example'
                                ? fLabels.example
                                : fu === 'give_story'
                                  ? fLabels.story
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
                              className="px-3 py-1.5 rounded-full text-xs border border-[#F5C563]/30 bg-[#F5C563]/[0.06] hover:bg-[#F5C563]/18 text-[#F7CE68] cursor-pointer disabled:opacity-50"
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
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border border-indigo-200/20 bg-white/5 hover:bg-white/12 text-slate-200 cursor-pointer"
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

          {isLoading && (
            <div role="status" aria-live="polite" className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl border border-[#F5C563]/25 bg-[#F5C563]/[0.06] text-xs sm:text-sm text-[#F7CE68]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F5C563] motion-safe:animate-pulse" aria-hidden="true" />
              <span>{c.thinking}</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Frosted Composer Bar (font-size >= 16px on mobile to avoid iOS/Android auto-zoom) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend(input);
          }}
          className="space-y-1.5 pt-2 border-t border-indigo-200/12 shrink-0 pb-[env(safe-area-inset-bottom)]"
        >
          {voiceError && <p className="text-[11px] text-amber-300 text-center">{voiceError}</p>}
          <div className="flex items-end gap-2 rounded-2xl p-2 bg-white/[0.06] backdrop-blur-md border border-[#F5C563]/25 focus-within:border-[#F5C563]/65 transition-colors">
            <button
              type="button"
              onClick={handleToggleVoice}
              aria-label={isListening ? c.micListening : c.micStart}
              className={`min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center cursor-pointer shrink-0 transition ${
                isListening
                  ? 'bg-rose-500/30 border border-rose-300/50 text-rose-100 motion-safe:animate-pulse'
                  : 'bg-white/5 hover:bg-white/12 text-slate-200'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(input);
                }
              }}
              rows={1}
              maxLength={800}
              placeholder={c.placeholder}
              aria-label={c.placeholder}
              className="flex-1 resize-none bg-transparent px-2 py-2.5 text-[16px] sm:text-sm text-white placeholder:text-slate-400 focus:outline-none leading-relaxed max-h-28"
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
