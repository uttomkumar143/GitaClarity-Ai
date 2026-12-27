import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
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
  ShieldAlert,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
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
import type {
  AskHistoryTurn,
  ResponseDepth,
  RetrievedVerseResult,
} from '../core/gitaIntelligence';
import {
  askKrishna,
  formatThreadAsText,
  loadAskDepth,
  loadAskThreads,
  saveAskDepth,
  saveAskThreads,
  submitAskFeedback,
  type AskChatMessage,
  type AskChatThread,
  type AskFeedbackRating,
} from '../services/askKrishna';
import { getStudioAudioUrl } from '../services/audio';
import { resolveApiBaseUrl } from '../services/knowledgeSync';
import { logMood } from '../services/personalNotes';
import { evaluateSafetyGate } from '../utils/safetyGate';
import { AudioPlayer } from './AudioPlayer';
import { SacredOrb3D } from './SacredOrb3D';
import { SafetyGate } from './SafetyGate';
import { TermsSafetyModal } from './TermsSafetyModal';
import chariotDesktopWebp from '../assets/images/krishna-arjuna-chariot-desktop.webp';
import chariotMobileWebp from '../assets/images/krishna-arjuna-chariot-mobile.webp';
import chariotFallbackJpg from '../assets/images/krishna-arjuna-chariot.jpg';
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
  onOpenDhyana?: () => void;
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
    micDisclosure: 'ভয়েস টাইপিং ব্রাউজারের নিজস্ব সেবা ব্যবহার করে (ইন্টারনেট লাগতে পারে)।',
    lowConfBadge: 'নিশ্চিত উত্তর পাইনি',
    provCanonical: 'তথ্যসূত্র: মূল ভগবদ্গীতা (৭০০ শ্লোক)',
    provPuranic: 'তথ্যসূত্র: পুরাণ ও মহাভারতীয় ঐতিহ্য',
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
    depthConcise: 'সংক্ষিপ্ত',
    depthFull: 'গভীর',
    depthDetailed: 'বিস্তারিত দর্শন',
    termsLink: 'নিরাপত্তা ও সীমাবদ্ধতা',
    doubtTitle: 'সংশয় নিবারণ · ৬-ধাপ যুক্তি',
    doubtOpen: 'গভীর বিশ্লেষণ খুলুন',
    doubtClose: 'সংক্ষিপ্ত করুন',
    lblValidate: 'আপনার প্রশ্নের গুরুত্ব',
    lblReframe: 'নতুন দৃষ্টিভঙ্গি',
    lblLogic: 'গীতার যুক্তি',
    lblAnalogy: 'সহজ উপমা',
    lblNotMean: 'যা এর অর্থ নয়',
    lblReflect: 'নীরব আত্মচিন্তন',
    daToggle: 'বিপরীত যুক্তি ও গভীর বিশ্লেষণ',
    daVerdict: 'মূল্যায়ন',
    daAssumptions: 'ধরে নেওয়া ধারণা',
    daCounters: 'সবচেয়ে শক্তিশালী বিপরীত যুক্তি',
    daBiases: 'চিন্তার সম্ভাব্য ঝোঁক',
    daTextual: 'মূল পাঠের যাচাইকৃত অর্থ',
    daTraditional: 'ঐতিহ্যবাহী ভাষ্য (মূল পাঠ নয়)',
    daModern: 'আধুনিক ব্যাখ্যা (বিচারসাপেক্ষ)',
    daApplication: 'বাস্তব জীবনে প্রয়োগ',
    daCertain: 'নিশ্চিত অংশ',
    daInterpretive: 'ব্যাখ্যাসাপেক্ষ অংশ',
    daLimits: 'সীমাবদ্ধতা',
    daSixSteps: '৬-ধাপের মন-তৃপ্তি বিশ্লেষণ',
    epistemicNoteTitle: 'প্রামাণিক সংশোধন',
    glossaryTitle: 'মূল সংস্কৃত শব্দ (ট্যাপ করুন)',
    fbHelpful: 'সঠিক ও মন-তৃপ্তিকর',
    fbInaccurate: 'সঠিক নয় — সাজেশন দিন',
    fbSuggestTopic: 'বিষয়টি সাজেশন দিন',
    fbPlaceholder: 'কীভাবে উত্তরটি আরও ভালো হতে পারে? (ঐচ্ছিক)',
    fbSend: 'পাঠান',
    fbThanks: 'আপনার মতামতের জন্য আন্তরিক ধন্যবাদ।',
    fbRedacted: 'নিরাপত্তার জন্য সংবেদনশীল অংশ সংরক্ষণ করা হয়নি।',
    controlsShow: 'অপশন',
    controlsHide: 'কমান',
    newShort: 'নতুন',
    shortPartha: 'পার্থ',
    shortFriend: 'বন্ধু',
    shortModern: 'আধুনিক',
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
    micDisclosure: 'Voice typing uses your browser speech service (internet may be required).',
    lowConfBadge: 'No sufficiently verified answer found',
    provCanonical: 'Source: Canonical Bhagavad Gita (700 verses)',
    provPuranic: 'Source: Puranic & Mahabharata tradition',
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
    depthConcise: 'Concise',
    depthFull: 'Deep',
    depthDetailed: 'Master Study',
    termsLink: 'Safety & Boundaries',
    doubtTitle: 'Doubt Resolver · 6-Part Arc',
    doubtOpen: 'Open full reasoning',
    doubtClose: 'Collapse reasoning',
    lblValidate: 'Honoring your question',
    lblReframe: 'Gentle reframe',
    lblLogic: 'Step-by-step Gita logic',
    lblAnalogy: 'Everyday analogy',
    lblNotMean: 'What this does not mean',
    lblReflect: 'Independent reflection',
    daToggle: 'Counterarguments & Critical Check',
    daVerdict: 'Assessment',
    daAssumptions: 'Detected assumptions',
    daCounters: 'Strongest counterarguments',
    daBiases: 'Possible reasoning biases',
    daTextual: 'Direct verified meaning',
    daTraditional: 'Traditional commentary (interpretive)',
    daModern: 'Modern interpretation',
    daApplication: 'Reasoned application',
    daCertain: 'What is established',
    daInterpretive: 'What is interpretive',
    daLimits: 'Limitations',
    daSixSteps: '6-Step Mon-Tripti Reasoning',
    epistemicNoteTitle: 'Accuracy note',
    glossaryTitle: 'Key Sanskrit terms (tap)',
    fbHelpful: 'Helpful & satisfying',
    fbInaccurate: 'Not right — suggest',
    fbSuggestTopic: 'Suggest this topic',
    fbPlaceholder: 'How could this response improve? (optional)',
    fbSend: 'Submit',
    fbThanks: 'Thank you for helping improve clarity.',
    fbRedacted: 'Sensitive wording was excluded for your privacy.',
    controlsShow: 'Options',
    controlsHide: 'Hide',
    newShort: 'New',
    shortPartha: 'Partha',
    shortFriend: 'Friend',
    shortModern: 'Modern',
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
    micDisclosure: 'वॉयस टाइपिंग ब्राउज़र की वाक्-सेवा का उपयोग करती है (इंटरनेट आवश्यक हो सकता है)।',
    lowConfBadge: 'पर्याप्त प्रमाणित उत्तर नहीं मिला',
    provCanonical: 'स्रोत: मूल भगवद्गीता (700 श्लोक)',
    provPuranic: 'स्रोत: पुराण एवं महाभारत परंपरा',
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
    depthConcise: 'संक्षिप्त',
    depthFull: 'गहरा',
    depthDetailed: 'विस्तृत दर्शन',
    termsLink: 'सुरक्षा व सीमाएँ',
    doubtTitle: 'संशय निवारण · 6-चरणीय तर्क',
    doubtOpen: 'विस्तृत विश्लेषण खोलें',
    doubtClose: 'संक्षिप्त करें',
    lblValidate: 'आपके प्रश्न का सम्मान',
    lblReframe: 'नया दृष्टिकोण',
    lblLogic: 'गीता का क्रमबद्ध तर्क',
    lblAnalogy: 'सरल उपमा',
    lblNotMean: 'इसका अर्थ क्या नहीं है',
    lblReflect: 'स्वतंत्र आत्म-चिंतन',
    daToggle: 'विपरीत तर्क व गहरा विश्लेषण',
    daVerdict: 'मूल्यांकन',
    daAssumptions: 'छिपी हुई धारणाएँ',
    daCounters: 'सबसे मजबूत विपरीत तर्क',
    daBiases: 'संभावित सोच का झुकाव',
    daTextual: 'मूल पाठ का सत्यापित अर्थ',
    daTraditional: 'पारंपरिक भाष्य (मूल पाठ नहीं)',
    daModern: 'आधुनिक व्याख्या',
    daApplication: 'व्यावहारिक प्रयोग',
    daCertain: 'निश्चित तथ्य',
    daInterpretive: 'व्याख्यात्मक पक्ष',
    daLimits: 'सीमाएँ',
    daSixSteps: '6-चरणीय मन-तृप्ति विश्लेषण',
    epistemicNoteTitle: 'प्रामाणिक सुधार',
    glossaryTitle: 'मुख्य संस्कृत शब्द (टैप करें)',
    fbHelpful: 'सही व संतोषजनक',
    fbInaccurate: 'सही नहीं — सुझाव दें',
    fbSuggestTopic: 'यह विषय सुझाएँ',
    fbPlaceholder: 'उत्तर को और बेहतर कैसे बनाया जाए? (वैकल्पिक)',
    fbSend: 'भेजें',
    fbThanks: 'आपके सुझाव के लिए धन्यवाद।',
    fbRedacted: 'सुरक्षा हेतु संवेदनशील अंश नहीं सहेजा गया।',
    controlsShow: 'विकल्प',
    controlsHide: 'कम करें',
    newShort: 'नया',
    shortPartha: 'पार्थ',
    shortFriend: 'सखा',
    shortModern: 'आधुनिक',
  },
} as const;

function SacredLotusWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] opacity-[0.055] text-[#E9C87A] motion-safe:animate-[spin_120s_linear_infinite]"
    >
      <circle cx="200" cy="200" r="188" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 6" />
      <circle cx="200" cy="200" r="142" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="200" cy="200" r="96" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 5" />
      <circle cx="200" cy="200" r="46" stroke="currentColor" strokeWidth="0.9" />
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={i}
          cx="200"
          cy="110"
          rx="20"
          ry="58"
          stroke="currentColor"
          strokeWidth="0.9"
          transform={`rotate(${i * 30} 200 200)`}
        />
      ))}
    </svg>
  );
}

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
  onOpenDhyana,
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
  const [depth, setDepth] = useState<ResponseDepth>(() => loadAskDepth());
  const [isLoading, setIsLoading] = useState(false);
  const [safetyState, setSafetyState] = useState<SafetyResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedSankalpaId, setSavedSankalpaId] = useState<string | null>(null);
  const [openAudioVerseKey, setOpenAudioVerseKey] = useState<string | null>(null);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [expandedDoubtMap, setExpandedDoubtMap] = useState<Record<string, boolean>>({});
  const [expandedDaMap, setExpandedDaMap] = useState<Record<string, boolean>>({});
  const [activeGlossaryKey, setActiveGlossaryKey] = useState<string | null>(null);
  const [feedbackOpenMsgId, setFeedbackOpenMsgId] = useState<string | null>(null);
  const [feedbackNoteDraft, setFeedbackNoteDraft] = useState('');
  const [feedbackStatusMap, setFeedbackStatusMap] = useState<Record<string, string>>({});
  // Mobile control panel defaults collapsed during active chat so messages get maximum height
  const [controlsExpanded, setControlsExpanded] = useState<boolean>(false);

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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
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

  useEffect(() => {
    saveAskDepth(depth);
  }, [depth]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input]);

  const buildHistory = (msgs: AskChatMessage[]): AskHistoryTurn[] => {
    return msgs.slice(-10).map((m) =>
      m.role === 'user'
        ? { role: 'user', text: m.text.slice(0, 320) }
        : {
            role: 'assistant',
            verseIds: m.response?.verses.map((v) => v.id),
            archetype: m.response?.archetype,
            emotion: m.response?.emotion,
            lens: m.response?.lens,
            depth: m.response?.depth,
          }
    );
  };

  const handleSendFeedback = async (
    msg: AskChatMessage,
    rating: AskFeedbackRating,
    queryText: string,
    note?: string
  ) => {
    const out = await submitAskFeedback({
      rating,
      lang: language,
      lens,
      topVerseIds: msg.response?.verses.map((v) => v.id) ?? [],
      note,
      queryText,
    });
    setFeedbackStatusMap((prev) => ({
      ...prev,
      [msg.id]: out.noteRedacted ? `${c.fbThanks} ${c.fbRedacted}` : c.fbThanks,
    }));
    setFeedbackOpenMsgId(null);
    setFeedbackNoteDraft('');
    setThreads((prev) =>
      prev.map((t) =>
        t.id !== activeThreadId
          ? t
          : {
              ...t,
              messages: t.messages.map((m) =>
                m.id === msg.id ? { ...m, feedbackRating: rating } : m
              ),
            }
      )
    );
  };

  const handleSend = async (rawText: string, overrideLens?: InterpretationLens) => {
    const text = rawText.trim();
    if (text.length < 2 || isLoading) return;

    const localSafety = evaluateSafetyGate(text);
    if (localSafety.triggered) {
      // CRITICAL INVARIANT: Never persist Tier 1 / Tier 1B crisis messages into local history
      setSafetyState(localSafety);
      setInput('');
      return;
    }

    const useLens = overrideLens ?? lens;
    const threadId = activeThreadId ?? `ask-${Date.now()}`;
    const existingMessages = activeThread?.messages ?? [];
    const userMsgId = `u-${Date.now()}`;
    const userMsg: AskChatMessage = {
      id: userMsgId,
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
    setControlsExpanded(false);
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
          depth,
          history: buildHistory(existingMessages),
          verses,
        },
        { signal: controller.signal }
      );

      if (res.safetyTriggered) {
        // Purge the just-added user message so Tier 1 / 1B crisis text is never stored locally
        setThreads((prev) =>
          prev
            .map((t) =>
              t.id === threadId
                ? { ...t, messages: t.messages.filter((m) => m.id !== userMsgId) }
                : t
            )
            .filter((t) => t.messages.length > 0)
        );
        setSafetyState({
          triggered: true,
          category:
            res.safetyCategory === 'distress' || !res.safetyCategory
              ? 'self_harm'
              : res.safetyCategory,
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

  const hasMessages = messages.length > 0;
  const showFullControls = !hasMessages || controlsExpanded;
  const summaryAddr = addressStyle === 'partha' ? c.shortPartha : c.shortFriend;
  const summaryLens =
    lens === 'modern' ? c.shortModern : lens === 'advaita' ? c.lensAdvaita : c.lensBhakti;
  const summaryDepth =
    depth === 'concise' ? c.depthConcise : depth === 'full' ? c.depthFull : c.depthDetailed;

  return (
    <section
      aria-label={c.title}
      className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#F5C563]/20 bg-[#070B14] shadow-[0_24px_80px_-28px_rgba(0,0,0,0.9)] flex flex-col h-[calc(100dvh-13.5rem-env(safe-area-inset-bottom))] min-h-[420px] md:h-auto md:min-h-[72dvh] md:max-h-[calc(100dvh-7.5rem)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <picture>
          <source media="(max-width: 767px)" srcSet={chariotMobileWebp} type="image/webp" />
          <source srcSet={chariotDesktopWebp} type="image/webp" />
          <img
            src={chariotFallbackJpg}
            alt=""
            decoding="async"
            className="w-full h-full object-cover object-[64%_28%] opacity-[0.11] mix-blend-luminosity scale-[1.02]"
          />
        </picture>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,11,20,0.72) 0%, rgba(7,11,20,0.88) 42%, rgba(7,11,20,0.96) 100%), radial-gradient(ellipse 65% 45% at 50% 0%, rgba(200,155,60,0.14), transparent 65%), radial-gradient(ellipse 50% 45% at 85% 90%, rgba(34,211,238,0.08), transparent 65%)',
          }}
        />
      </div>
      <SacredLotusWatermark />

      <div className="relative z-10 p-3 sm:p-6 flex flex-col flex-1 min-h-0 gap-2.5 sm:gap-4">
        {/* Header — Collapsible on mobile during active chat */}
        <header className="flex flex-col border-b border-[#C89B3C]/20 pb-2.5 sm:pb-3.5 shrink-0">
          {/* Mobile slim 1-line bar (shown only when chat has messages on < md) */}
          {hasMessages && (
            <div className="flex md:hidden items-center justify-between gap-2 min-h-[38px]">
              <button
                type="button"
                onClick={() => setControlsExpanded((v) => !v)}
                aria-expanded={controlsExpanded}
                className="flex-1 min-w-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/[0.05] border border-[#C89B3C]/25 text-[11px] font-medium text-[#E9C87A] cursor-pointer text-left"
              >
                <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {summaryAddr} • {summaryLens} • {summaryDepth}
                </span>
              </button>
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-full border border-[#C89B3C]/40 bg-[#C89B3C]/12 text-[#E9C87A] text-[11px] font-medium cursor-pointer shrink-0 whitespace-nowrap"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.newShort}</span>
              </button>
              <button
                type="button"
                onClick={() => setControlsExpanded((v) => !v)}
                aria-expanded={controlsExpanded}
                className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-full border border-indigo-200/20 bg-white/5 text-slate-200 text-[11px] font-medium cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>{controlsExpanded ? c.controlsHide : c.controlsShow}</span>
                {controlsExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          )}

          {/* Full Header & Controls (always visible on md+ and when chat is empty; smoothly collapsible on mobile active chat) */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none md:grid-rows-[1fr] md:opacity-100 ${
              showFullControls
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none md:pointer-events-auto'
            }`}
          >
            <div className="overflow-hidden">
              <div className={`flex flex-col gap-3 ${hasMessages ? 'pt-2.5 md:pt-0' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#E9C87A]">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{c.eyebrow}</span>
                    </div>
                    <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                      {c.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300/85 max-w-2xl leading-relaxed">
                      {c.framing}{' '}
                      <button
                        type="button"
                        onClick={() => setShowTermsModal(true)}
                        className="underline text-[#E9C87A] hover:text-white cursor-pointer"
                      >
                        {c.termsLink}
                      </button>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenDhyana && (
                      <button
                        type="button"
                        onClick={onOpenDhyana}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full border border-[#F5C563]/35 bg-[#F5C563]/10 text-[#F7CE68] text-xs font-medium hover:bg-[#F5C563]/20 cursor-pointer whitespace-nowrap"
                      >
                        <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {language === 'bn'
                            ? 'ধ্যান ও জার্নাল'
                            : language === 'hi'
                              ? 'ध्यान व जर्नल'
                              : 'Dhyana & Journal'}
                        </span>
                      </button>
                    )}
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
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#C89B3C]/40 bg-[#C89B3C]/12 text-[#E9C87A] text-xs font-medium hover:bg-[#C89B3C]/22 cursor-pointer whitespace-nowrap"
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
                          addressStyle === style ? 'bg-gradient-to-r from-[#C89B3C] to-[#E9C87A] text-[#070B14] font-semibold' : 'text-slate-300 hover:text-white'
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

                  <div className="inline-flex p-0.5 rounded-full bg-white/5 border border-[#C89B3C]/25" role="group" aria-label="Response depth">
                    {([
                      { id: 'concise' as const, label: c.depthConcise },
                      { id: 'full' as const, label: c.depthFull },
                      { id: 'detailed' as const, label: c.depthDetailed },
                    ]).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDepth(item.id)}
                        aria-pressed={depth === item.id}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
                          depth === item.id
                            ? 'bg-[#C89B3C]/25 text-[#E9C87A] border border-[#C89B3C]/45'
                            : 'text-slate-300 hover:text-[#E9C87A] border border-transparent'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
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
            <div className="space-y-5 py-1.5">
              {/* Royal Kurukshetra Chariot Centerpiece (Shri Krishna & Arjuna) */}
              <figure className="relative rounded-2xl overflow-hidden border border-[#C89B3C]/35 shadow-[0_18px_48px_-20px_rgba(0,0,0,0.85)] bg-[#070B14]">
                <picture>
                  <source media="(max-width: 767px)" srcSet={chariotMobileWebp} type="image/webp" />
                  <source srcSet={chariotDesktopWebp} type="image/webp" />
                  <img
                    src={chariotFallbackJpg}
                    alt={
                      language === 'bn'
                        ? 'কুরুক্ষেত্রের রথে পার্থসারথি শ্রীকৃষ্ণ ও ধনুর্ধারী অর্জুনের পবিত্র সংবাদ'
                        : language === 'hi'
                          ? 'कुरुक्षेत्र के रथ पर पार्थसारथि श्रीकृष्ण और धनुर्धर अर्जुन का पावन संवाद'
                          : 'Lord Shri Krishna as divine charioteer guiding Arjuna with his Gandiva bow on the golden chariot at Kurukshetra'
                    }
                    width={1280}
                    height={720}
                    decoding="async"
                    className="w-full h-44 sm:h-56 md:h-64 object-cover object-[64%_14%] sm:object-[64%_22%]"
                  />
                </picture>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/25 to-transparent"
                />
                <figcaption className="absolute bottom-0 inset-x-0 px-4 py-3 flex items-end justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#E9C87A] drop-shadow">
                      {language === 'bn'
                        ? 'ধর্মক্ষেত্রে কুরুক্ষেত্রে · পার্থসারথি সংবাদ'
                        : language === 'hi'
                          ? 'धर्मक्षेत्रे कुरुक्षेत्रे · पार्थसारथि संवाद'
                          : 'Dharmakshetra Kurukshetra · The Sacred Dialogue'}
                    </p>
                    <p className="text-xs text-slate-200/90 drop-shadow">
                      {language === 'bn'
                        ? 'সংশয়, ভয় ও জীবনের কঠিন প্রশ্নে ৭০০ যাচাইকৃত শ্লোকের শান্ত আলো'
                        : language === 'hi'
                          ? 'संशय, भय और जीवन के कठिन प्रश्नों में 700 प्रमाणित श्लोकों का शांत प्रकाश'
                          : 'Calm, verified guidance drawn directly from 700 canonical verses'}
                    </p>
                  </div>
                  <SacredOrb3D size={60} className="hidden sm:flex shrink-0 -mb-1" />
                </figcaption>
              </figure>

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
                    {res.safetyTier === 'tier2_distress' && res.tier2Banner && (
                      <div
                        role="status"
                        className="rounded-2xl p-3.5 bg-amber-500/12 border border-amber-300/35 flex items-start gap-2.5 text-xs sm:text-sm text-amber-100 leading-relaxed"
                      >
                        <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{res.tier2Banner}</span>
                      </div>
                    )}

                    {res.outOfScope && (
                      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-cyan-400/12 text-cyan-200 border border-cyan-300/25">
                        {c.boundaryBadge}
                      </span>
                    )}

                    {(res.sourceDomainLabels?.length ? res.sourceDomainLabels : res.sourceDomainLabel ? [res.sourceDomainLabel] : []).map(
                      (label, idx) => (
                        <span
                          key={`${idx}-${label}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-400/12 text-indigo-100 border border-indigo-300/25 mr-1.5"
                        >
                          {label}
                        </span>
                      )
                    )}

                    {res.lowConfidence && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-400/12 text-amber-200 border border-amber-300/30">
                        {c.lowConfBadge}
                      </span>
                    )}

                    {res.epistemicWarning && (
                      <div
                        role="status"
                        className="rounded-xl px-3.5 py-2.5 bg-amber-500/10 border border-amber-300/35 text-xs sm:text-sm text-amber-100 leading-relaxed"
                      >
                        <strong className="text-amber-300">{c.epistemicNoteTitle}:</strong>{' '}
                        {res.epistemicWarning}
                      </div>
                    )}

                    {res.opening && res.opening !== res.epistemicWarning && (
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#E9C87A] font-medium">
                        {res.opening}
                      </p>
                    )}

                    {res.lowConfidence && res.clarifySuggestions.length > 0 && (
                      <div className="rounded-2xl p-4 bg-[#C89B3C]/[0.07] border border-[#C89B3C]/30 space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {res.clarifySuggestions.map((sg) => (
                            <button
                              key={sg}
                              type="button"
                              onClick={() => void handleSend(sg)}
                              className="px-3 py-1.5 rounded-full text-xs border border-[#C89B3C]/40 bg-[#070B14]/70 text-[#E9C87A] hover:bg-[#C89B3C]/20 cursor-pointer"
                            >
                              {sg}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFeedbackOpenMsgId(msg.id);
                            setFeedbackNoteDraft('');
                          }}
                          className="text-xs text-cyan-200 underline cursor-pointer"
                        >
                          {c.fbSuggestTopic}
                        </button>
                      </div>
                    )}

                    {res.doubtCard && (() => {
                      const isExpanded = Boolean(expandedDoubtMap[msg.id] ?? true);
                      return (
                        <div className="rounded-2xl border border-[#C89B3C]/35 bg-[#070B14]/75 overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedDoubtMap((prev) => ({
                                ...prev,
                                [msg.id]: !isExpanded,
                              }))
                            }
                            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#C89B3C]/10 cursor-pointer"
                          >
                            <div className="space-y-0.5">
                              <p className="text-[11px] font-semibold tracking-wide text-[#E9C87A]">
                                {c.doubtTitle}
                              </p>
                              <p className="text-xs sm:text-sm font-medium text-white">
                                {res.doubtCard.question}
                              </p>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#E9C87A] shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#E9C87A] shrink-0" />
                            )}
                          </button>
                          {isExpanded && (
                            <div className="p-4 space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                              <p><strong className="text-[#E9C87A]">{c.lblValidate}:</strong> {res.doubtCard.validate}</p>
                              <p><strong className="text-[#E9C87A]">{c.lblReframe}:</strong> {res.doubtCard.reframe}</p>
                              <p><strong className="text-[#E9C87A]">{c.lblLogic}:</strong> {res.doubtCard.logic}</p>
                              <p className="italic text-[#E9C87A]/90"><strong className="not-italic text-[#E9C87A]">{c.lblAnalogy}:</strong> {res.doubtCard.analogy}</p>
                              <p className="text-slate-300"><strong>{c.lblNotMean}:</strong> {res.doubtCard.notMean}</p>
                              <p className="text-cyan-200/95"><strong>{c.lblReflect}:</strong> {res.doubtCard.reflection}</p>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {res.atlasCard && (
                      <div className="rounded-2xl p-4 bg-indigo-500/[0.08] border border-indigo-300/25 space-y-2">
                        {res.atlasCard.kind === 'factual' && res.factualProvenance && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F5C563]/15 text-[#F7CE68] border border-[#F5C563]/30">
                            {res.factualProvenance === 'gita_canonical' ? c.provCanonical : c.provPuranic}
                          </span>
                        )}
                        <p className="text-xs sm:text-sm font-semibold text-[#E9C87A]">
                          {res.atlasCard.title[language]}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {res.atlasCard.summary[language]}
                        </p>
                        {res.atlasCard.extra && (
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {res.atlasCard.extra[language]}
                          </p>
                        )}
                      </div>
                    )}

                    {res.simpleSummary && (
                      <div className="rounded-2xl p-3.5 bg-[#C89B3C]/[0.08] border border-[#C89B3C]/30 text-sm text-slate-100 leading-relaxed">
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

                    {res.devilsAdvocate && (() => {
                      const da = res.devilsAdvocate;
                      const isExpanded = Boolean(expandedDaMap[msg.id] ?? false);
                      return (
                        <div className="rounded-2xl border border-indigo-300/25 bg-[#080E20]/85 overflow-hidden">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedDaMap((prev) => ({
                                ...prev,
                                [msg.id]: !isExpanded,
                              }))
                            }
                            className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-indigo-400/10 transition-colors cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="text-xs font-semibold text-indigo-200">{c.daToggle}</span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-400/15 text-indigo-100 border border-indigo-300/30 whitespace-nowrap">
                                {c.daVerdict}: {da.judgmentLabel}
                              </span>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-indigo-200 shrink-0" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-indigo-200 shrink-0" aria-hidden="true" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="px-4 py-3.5 space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed border-t border-indigo-300/15">
                              {da.assumptions.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-[11px] font-semibold text-amber-300">{c.daAssumptions}</p>
                                  <ul className="list-disc pl-4 space-y-1 text-slate-200/95">
                                    {da.assumptions.map((item, idx) => (
                                      <li key={idx}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {da.counterarguments.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-[11px] font-semibold text-cyan-300">{c.daCounters}</p>
                                  <ul className="list-disc pl-4 space-y-1 text-slate-200/95">
                                    {da.counterarguments.map((item, idx) => (
                                      <li key={idx}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {da.biases.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-[11px] font-semibold text-violet-300">{c.daBiases}</p>
                                  <ul className="list-disc pl-4 space-y-1 text-slate-200/95">
                                    {da.biases.map((b) => (
                                      <li key={b.id}>
                                        <strong className="text-violet-200">{b.label}:</strong> {b.note}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                                <div className="rounded-xl p-2.5 bg-emerald-400/[0.06] border border-emerald-300/20">
                                  <p className="font-semibold text-emerald-300 mb-0.5">{c.daTextual}</p>
                                  <p className="text-slate-200/95">{da.interpretations.textualMeaning}</p>
                                </div>
                                <div className="rounded-xl p-2.5 bg-indigo-400/[0.06] border border-indigo-300/20">
                                  <p className="font-semibold text-indigo-200 mb-0.5">{c.daTraditional}</p>
                                  <p className="text-slate-200/95">{da.interpretations.traditionalCommentary}</p>
                                </div>
                                <div className="rounded-xl p-2.5 bg-cyan-400/[0.06] border border-cyan-300/20">
                                  <p className="font-semibold text-cyan-200 mb-0.5">{c.daModern}</p>
                                  <p className="text-slate-200/95">{da.interpretations.modernInterpretation}</p>
                                </div>
                                <div className="rounded-xl p-2.5 bg-amber-400/[0.06] border border-amber-300/20">
                                  <p className="font-semibold text-amber-200 mb-0.5">{c.daApplication}</p>
                                  <p className="text-slate-200/95">{da.interpretations.reasonedApplication}</p>
                                </div>
                              </div>

                              <div className="text-xs space-y-1 pt-1 border-t border-indigo-300/15 text-slate-300">
                                <p><strong className="text-emerald-300">{c.daCertain}:</strong> {da.certaintyBoundary.certain}</p>
                                <p><strong className="text-amber-300">{c.daInterpretive}:</strong> {da.certaintyBoundary.interpretive}</p>
                                <p className="italic"><strong className="not-italic text-slate-200">{c.daLimits}:</strong> {da.limitations}</p>
                              </div>

                              {res.monTriptiSteps && res.monTriptiSteps.length > 0 && (
                                <div className="space-y-1.5 pt-2 border-t border-indigo-300/15">
                                  <p className="text-[11px] font-semibold text-[#E9C87A]">{c.daSixSteps}</p>
                                  <ol className="space-y-1.5 text-xs text-slate-200/95">
                                    {res.monTriptiSteps.map((st) => (
                                      <li key={st.step} className="rounded-lg px-2.5 py-1.5 bg-white/[0.03] border border-white/10">
                                        <strong className="text-[#E9C87A]">{st.step}. {st.title}:</strong> {st.summary}
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}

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
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button type="button" onClick={() => onOpenVerse(v.id)} className="text-xs font-semibold text-[#E9C87A] hover:underline cursor-pointer">
                                      {formatBadge(v.chapter, v.verse, language)}
                                    </button>
                                    {v.speakerLabel && (
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                        v.speaker === 'krishna'
                                          ? 'bg-[#C89B3C]/18 text-[#E9C87A] border-[#C89B3C]/40'
                                          : 'bg-indigo-400/15 text-indigo-200 border-indigo-300/30'
                                      }`}>
                                        {v.speakerLabel}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1">
                                    {v.relevanceTierLabel && (
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-200 border border-white/15">
                                        {v.relevanceTierLabel}
                                      </span>
                                    )}
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-400/12 text-cyan-200 border border-cyan-300/20">
                                      {v.reason}
                                    </span>
                                  </div>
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

                    {/* Tappable Sanskrit Glossary Chips */}
                    {res.glossaryHighlights && res.glossaryHighlights.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <p className="text-[11px] font-medium text-slate-400">{c.glossaryTitle}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {res.glossaryHighlights.map((g) => {
                            const key = `${msg.id}:${g.id}`;
                            const active = activeGlossaryKey === key;
                            return (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setActiveGlossaryKey(active ? null : key)}
                                className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#C89B3C]/25 border-[#E9C87A] text-[#E9C87A]'
                                    : 'bg-white/[0.04] border-[#C89B3C]/25 text-slate-200 hover:border-[#E9C87A]'
                                }`}
                              >
                                {g.sanskrit} · {g.iast}
                              </button>
                            );
                          })}
                        </div>
                        {res.glossaryHighlights.map((g) => {
                          const key = `${msg.id}:${g.id}`;
                          if (activeGlossaryKey !== key) return null;
                          return (
                            <div
                              key={`${g.id}-pop`}
                              className="rounded-xl p-3 bg-[#070B14] border border-[#C89B3C]/35 text-xs text-slate-200 space-y-1"
                            >
                              <p className="font-semibold text-[#E9C87A]">
                                {g.sanskrit} ({g.iast}): <span className="font-normal text-slate-100">{g.meaning}</span>
                              </p>
                              <p className="text-slate-300">{g.example}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Anonymous Quality Feedback & Suggestion Bar */}
                    <div className="pt-2.5 border-t border-white/5 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const idx = messages.findIndex((m) => m.id === msg.id);
                            const prevUser = idx > 0 ? messages[idx - 1] : null;
                            void handleSendFeedback(
                              msg,
                              'helpful',
                              prevUser?.role === 'user' ? prevUser.text : ''
                            );
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                            msg.feedbackRating === 'helpful'
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                              : 'bg-white/[0.03] border-white/15 text-slate-300 hover:text-emerald-200'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" aria-hidden="true" />
                          <span>{c.fbHelpful}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFeedbackOpenMsgId((cur) => (cur === msg.id ? null : msg.id))
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                            msg.feedbackRating === 'inaccurate' || msg.feedbackRating === 'suggestion'
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                              : 'bg-white/[0.03] border-white/15 text-slate-300 hover:text-amber-200'
                          }`}
                        >
                          <ThumbsDown className="w-3 h-3" aria-hidden="true" />
                          <span>{c.fbInaccurate}</span>
                        </button>
                        {feedbackStatusMap[msg.id] && (
                          <span className="text-[11px] text-emerald-300">{feedbackStatusMap[msg.id]}</span>
                        )}
                      </div>

                      {feedbackOpenMsgId === msg.id && (
                        <form
                          className="flex flex-col sm:flex-row gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            const idx = messages.findIndex((m) => m.id === msg.id);
                            const prevUser = idx > 0 ? messages[idx - 1] : null;
                            void handleSendFeedback(
                              msg,
                              res.lowConfidence ? 'suggestion' : 'inaccurate',
                              prevUser?.role === 'user' ? prevUser.text : '',
                              feedbackNoteDraft
                            );
                          }}
                        >
                          <input
                            type="text"
                            maxLength={300}
                            value={feedbackNoteDraft}
                            onChange={(e) => setFeedbackNoteDraft(e.target.value)}
                            placeholder={c.fbPlaceholder}
                            className="flex-1 min-h-[36px] px-3 py-1 rounded-xl bg-[#070B14] border border-[#C89B3C]/30 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#E9C87A]"
                          />
                          <button
                            type="submit"
                            className="min-h-[36px] px-4 py-1 rounded-xl bg-[#C89B3C] text-[#070B14] text-xs font-semibold cursor-pointer shrink-0"
                          >
                            {c.fbSend}
                          </button>
                        </form>
                      )}
                    </div>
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
          className="space-y-1.5 pt-2 border-t border-indigo-200/12 shrink-0 pb-1 sm:pb-0"
        >
          {voiceError && <p className="text-[11px] text-amber-300 text-center">{voiceError}</p>}
          {isListening && <p className="text-[11px] text-cyan-200 text-center">{c.micDisclosure}</p>}
          <div className="flex items-end gap-2 rounded-2xl p-2 bg-white/[0.06] backdrop-blur-md border border-[#F5C563]/25 focus-within:border-[#F5C563]/65 transition-colors">
            <button
              type="button"
              onClick={handleToggleVoice}
              aria-label={isListening ? c.micListening : c.micStart}
              title={c.micDisclosure}
              className={`min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center cursor-pointer shrink-0 transition ${
                isListening
                  ? 'bg-rose-500/30 border border-rose-300/50 text-rose-100 motion-safe:animate-pulse'
                  : 'bg-white/5 hover:bg-white/12 text-slate-200'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <textarea
              ref={textareaRef}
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
              className="flex-1 min-h-[44px] resize-none overflow-y-auto bg-transparent px-2 py-2.5 text-[16px] sm:text-sm text-white placeholder:text-slate-400 focus:outline-none leading-snug max-h-28"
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
          <p className="text-[11px] leading-relaxed text-center text-slate-400 px-1 pb-0.5 break-words">
            {resolveApiBaseUrl()
              ? language === 'bn'
                ? 'সংলাপের ইতিহাস আপনার ডিভাইসে থাকে; অনলাইনে প্রশ্ন করলে শুধু ওই প্রশ্ন ও সাম্প্রতিক কয়েকটি বার্তা পরিচয় গোপন রেখে পাঠানো হয়।'
                : language === 'hi'
                  ? 'संवाद इतिहास आपके उपकरण पर रहता है; ऑनलाइन पूछने पर केवल वह प्रश्न व हाल के कुछ संदेश बिना पहचान के भेजे जाते हैं।'
                  : 'Full chat history stays on your device; when online, only your question and brief recent turns are sent anonymously.'
              : c.privacyNote}{' '}
            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="underline text-[#E9C87A] hover:text-white cursor-pointer"
            >
              {c.termsLink}
            </button>
          </p>
        </form>
      </div>

      {showTermsModal && (
        <TermsSafetyModal language={language} onClose={() => setShowTermsModal(false)} />
      )}
    </section>
  );
}
