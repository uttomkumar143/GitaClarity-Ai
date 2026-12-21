import type { Lang } from './types';

type Dict = Record<string, { en: string; bn: string }>;

export const STRINGS: Dict = {
  appName: { en: 'GitaClarity AI', bn: 'গীতা ক্ল্যারিটি এআই' },
  appVersion: { en: 'v2.0 · Ancient Wisdom, Modern Clarity', bn: 'v২.০ · প্রাচীন জ্ঞান, আধুনিক স্পষ্টতা' },
  tagline: {
    en: 'One decision. One verse. One clear next step.',
    bn: 'একটি সিদ্ধান্ত। একটি শ্লোক। একটি স্পষ্ট পরবর্তী পদক্ষেপ।',
  },
  heroEyebrow: { en: 'Vedic decision intelligence', bn: 'বৈদিক সিদ্ধান্ত-বুদ্ধিমত্তা' },
  heroTitleTop: { en: 'Ancient wisdom for', bn: 'আধুনিক সিদ্ধান্তের জন্য' },
  heroTitleAccent: { en: 'modern decisions', bn: 'প্রাচীন প্রজ্ঞা' },
  heroSub: {
    en: 'Bring the knot in your chest. Receive a verified Bhagavad Gita verse, an honest mirror of the ego, a 24-hour action plan, and the one warning you need to hear.',
    bn: 'বুকে জমে থাকা গিঁটটি নিয়ে আসো। পাবে একটি যাচাইকৃত ভগবদ্গীতা শ্লোক, অহংকারের সৎ আয়না, ২৪ ঘণ্টার কর্মপরিকল্পনা, আর যে সতর্কবার্তাটি শোনা দরকার।',
  },
  heroCta: { en: 'Begin your clarity', bn: 'স্পষ্টতা শুরু করো' },
  heroSecondary: { en: 'See your memory graph', bn: 'তোমার স্মৃতিগ্রাফ দেখো' },
  trustLine: {
    en: '20 verified verses · 3 perspectives · zero hallucination',
    bn: '২০টি যাচাইকৃত শ্লোক · ৩টি দৃষ্টিভঙ্গি · শূন্য কল্পনা',
  },

  navHome: { en: 'Home', bn: 'হোম' },
  navJourney: { en: 'Journey', bn: 'যাত্রা' },
  navDaily: { en: 'Daily', bn: 'দৈনিক' },
  navLog: { en: 'Action Log', bn: 'কর্মলগ' },
  navShare: { en: 'Share', bn: 'শেয়ার' },

  langLabel: { en: 'Language', bn: 'ভাষা' },
  langEn: { en: 'English', bn: 'ইংরেজি' },
  langBn: { en: 'Bengali', bn: 'বাংলা' },
  localMode: { en: 'Local Demo Mode', bn: 'লোকাল ডেমো মোড' },
  localModeHint: {
    en: 'Running on the built-in verified verse engine. Add a Worker URL + Gemini key to go live.',
    bn: 'অন্তর্নির্মিত যাচাইকৃত শ্লোক ইঞ্জিনে চলছে। লাইভ করতে Worker URL ও Gemini key যোগ করো।',
  },
  liveMode: { en: 'Live Worker', bn: 'লাইভ ওয়ার্কার' },
  modeChecking: { en: 'Checking…', bn: 'যাচাই চলছে…' },

  step: { en: 'Step', bn: 'ধাপ' },
  stepOf: { en: 'of', bn: 'এর' },
  step1Title: { en: 'What is the knot?', bn: 'গিঁটটি কোথায়?' },
  step1Sub: {
    en: 'Choose the field where the disturbance lives. There is no wrong answer.',
    bn: 'যেখানে অস্থিরতা আছে সেই ক্ষেত্রটি বেছে নাও। ভুল উত্তর নেই।',
  },
  step2Title: { en: 'Tell it plainly', bn: 'সোজাসুজি বলো' },
  step2Sub: {
    en: 'Write or speak what is actually happening — the version you would not post publicly.',
    bn: 'যা সত্যিই ঘটছে তা লেখো বা বলো — যে সংস্করণটি তুমি প্রকাশ্যে দিতে না।',
  },
  step3Title: { en: 'Your clarity', bn: 'তোমার স্পষ্টতা' },
  step3Sub: {
    en: 'A verified verse, the ego underneath, a plan for the next 24 hours, and the warning.',
    bn: 'একটি যাচাইকৃত শ্লোক, নিচে লুকানো অহংকার, পরবর্তী ২৪ ঘণ্টার পরিকল্পনা, আর সতর্কবার্তা।',
  },
  situationLabel: { en: 'Your situation', bn: 'তোমার পরিস্থিতি' },
  situationPlaceholder: {
    en: 'I keep postponing a decision about… / I snapped at someone I love because…',
    bn: 'আমি বারবার পিছিয়ে দিচ্ছি একটি সিদ্ধান্ত… / আমি ভালোবাসার মানুষকে রাগ দেখিয়ে ফেলেছি কারণ…',
  },
  voiceStart: { en: 'Speak instead', bn: 'কথা বলে বলো' },
  voiceStop: { en: 'Stop listening', bn: 'শোনা বন্ধ করো' },
  voiceUnsupported: { en: 'Voice input is not supported in this browser.', bn: 'এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়।' },
  voiceListening: { en: 'Listening… speak freely', bn: 'শুনছি… স্বচ্ছন্দে বলো' },
  voiceDenied: { en: 'Microphone permission denied.', bn: 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি।' },
  charCount: { en: 'characters', bn: 'অক্ষর' },
  back: { en: 'Back', bn: 'পিছনে' },
  next: { en: 'Continue', bn: 'চালিয়ে যাও' },
  analyze: { en: 'Seek clarity', bn: 'স্পষ্টতা খোঁজো' },
  analyzing: { en: 'Consulting the Gita…', bn: 'গীতার সঙ্গে পরামর্শ চলছে…' },
  analyzingHint: {
    en: 'Matching your situation to one verified verse.',
    bn: 'তোমার পরিস্থিতির সঙ্গে একটি যাচাইকৃত শ্লোক মেলানো হচ্ছে।',
  },
  analyzeOfflineNote: {
    en: 'Demo engine: offline matching against 20 verified verses.',
    bn: 'ডেমো ইঞ্জিন: ২০টি যাচাইকৃত শ্লোকের সঙ্গে অফলাইন মিলকরণ।',
  },
  startOver: { en: 'New question', bn: 'নতুন প্রশ্ন' },
  needSituation: { en: 'Write at least a few words first.', bn: 'আগে অন্তত কয়েকটি শব্দ লেখো।' },
  editAnswer: { en: 'Edit answer', bn: 'উত্তর সম্পাদনা' },

  cardShloka: { en: 'Verified Shloka', bn: 'যাচাইকৃত শ্লোক' },
  cardShlokaSub: {
    en: 'Directly from the Gita corpus — never invented or paraphrased as scripture',
    bn: 'সরাসরি গীতা-সংগ্রহ থেকে — কখনো বানানো বা শাস্ত্র হিসেবে পুনর্কথিত নয়',
  },
  cardMirror: { en: 'Inner Mirror', bn: 'অন্তর্দর্পণ' },
  cardMirrorSub: { en: 'The ego pattern beneath the situation', bn: 'পরিস্থিতির নিচে অহংকারের ধরন' },
  cardPlan: { en: '24-Hour Action Plan', bn: '২৪ ঘণ্টার কর্মপরিকল্পনা' },
  cardPlanSub: { en: 'Small, checkable, doable today', bn: 'ছোট, যাচাইযোগ্য, আজই করার মতো' },
  cardWarning: { en: 'A Gentle Warning', bn: 'একটি নরম সতর্কবার্তা' },
  cardWarningSub: { en: 'The blind spot to watch', bn: 'যে অন্ধবিন্দুটি লক্ষ্য রাখবে' },
  egoLabel: { en: 'Ego pattern', bn: 'অহংকারের ধরন' },
  fearLabel: { en: 'Hidden fear', bn: 'লুকানো ভয়' },
  whyImage: { en: 'Why this image?', bn: 'এই ছবি কেন?' },
  visualGuidance: { en: 'Visual Guidance', bn: 'দৃশ্য নির্দেশনা' },
  audioPlay: { en: 'Recite', bn: 'পাঠ করো' },
  audioStop: { en: 'Stop', bn: 'থামাও' },
  audioHint: { en: 'Uses your device voice (Sanskrit transliteration)', bn: 'ডিভাইসের কণ্ঠ ব্যবহার করে (সংস্কৃত লিপ্যন্তর)' },
  audioUnsupported: { en: 'Speech playback is unavailable here.', bn: 'এখানে কণ্ঠ পাঠ পাওয়া যাচ্ছে না।' },
  perspectiveLabel: { en: 'Perspective', bn: 'দৃষ্টিভঙ্গি' },
  copyVerse: { en: 'Copy verse', bn: 'শ্লোক কপি' },
  copied: { en: 'Copied', bn: 'কপি হয়েছে' },
  saveAdvice: { en: 'Save to journey', bn: 'যাত্রায় সংরক্ষণ' },
  saved: { en: 'Saved', bn: 'সংরক্ষিত' },
  shareThis: { en: 'Share card', bn: 'কার্ড শেয়ার' },
  sources: { en: 'Source', bn: 'উৎস' },
  localSource: { en: 'Local verified corpus', bn: 'লোকাল যাচাইকৃত সংগ্রহ' },
  workerSource: { en: 'Cloudflare Worker + D1', bn: 'ক্লাউডফ্লেয়ার ওয়ার্কার + D1' },
  matchedOn: { en: 'Matched on', bn: 'মিলেছে' },
  chapterVerse: { en: 'Chapter', bn: 'অধ্যায়' },
  verseWord: { en: 'Verse', bn: 'শ্লোক' },

  graphTitle: { en: 'Animated Memory Nodes', bn: 'জীবন্ত স্মৃতিগ্রাফ' },
  graphSub: {
    en: 'Every insight becomes a node. Follow the thread from feeling to clarity — tap any node to reopen its card.',
    bn: 'প্রতিটি উপলব্ধি একটি নোড। অনুভূতি থেকে স্পষ্টতা পর্যন্ত সুতোটি অনুসরণ করো — যেকোনো নোডে ট্যাপ করলে কার্ড খুলবে।',
  },
  graphEmpty: {
    en: 'Your graph is waiting. Complete a decision to plant the first seed.',
    bn: 'তোমার গ্রাফ অপেক্ষা করছে। প্রথম বীজ পুঁততে একটি সিদ্ধান্ত সম্পূর্ণ করো।',
  },
  graphOpen: { en: 'Open saved advice', bn: 'সংরক্ষিত পরামর্শ খোলো' },
  graphKindFeeling: { en: 'Feeling', bn: 'অনুভূতি' },
  graphKindPrinciple: { en: 'Principle', bn: 'নীতি' },
  graphKindVerse: { en: 'Verse', bn: 'শ্লোক' },
  graphKindClarity: { en: 'Clarity', bn: 'স্পষ্টতা' },
  graphReset: { en: 'Reset graph', bn: 'গ্রাফ রিসেট' },
  seedGraph: { en: 'Load example path', bn: 'উদাহরণ পথ দেখাও' },
  graphTapHint: { en: 'Tap a glowing node', bn: 'জ্বলজ্বলে নোডে ট্যাপ করো' },
  graphClose: { en: 'Close', bn: 'বন্ধ করো' },

  dailyTitle: { en: 'Daily Gita Dilemma', bn: 'দৈনিক গীতা দ্বিধা' },
  dailySub: {
    en: 'One scenario. Three responses. Choose, then see where each path leads.',
    bn: 'একটি পরিস্থিতি। তিনটি উত্তর। বেছে নাও, তারপর দেখো প্রতিটি পথ কোথায় নিয়ে যায়।',
  },
  dilemmaChoose: { en: 'Choose your response', bn: 'তোমার উত্তর বেছে নাও' },
  dilemmaReveal: { en: 'See the consequences', bn: 'পরিণতি দেখো' },
  dilemmaYourChoice: { en: 'Your choice', bn: 'তোমার পছন্দ' },
  dilemmaConsequence: { en: 'Consequence', bn: 'পরিণতি' },
  dilemmaOtherPaths: { en: 'What the other paths hold', bn: 'অন্য পথগুলোতে কী আছে' },
  dilemmaVerse: { en: 'Gita anchor', bn: 'গীতার ভিত্তি' },
  dilemmaDone: { en: 'Dilemma completed', bn: 'দ্বিধা সম্পূর্ণ' },
  dilemmaReset: { en: 'Try another path', bn: 'অন্য পথ চেষ্টা করো' },
  dilemmaWise: { en: 'Dharmic path', bn: 'ধর্মীয় পথ' },
  dilemmaCaution: { en: 'Mixed path', bn: 'মিশ্র পথ' },
  dilemmaReactive: { en: 'Reactive path', bn: 'প্রতিক্রিয়াশীল পথ' },
  dilemmaStreak: { en: 'Daily practice', bn: 'দৈনিক অভ্যাস' },
  dilemmaStreakValue: { en: 'day streak', bn: 'দিনের ধারা' },

  logTitle: { en: 'Action Log', bn: 'কর্মলগ' },
  logSub: {
    en: 'Your promises to yourself, kept locally on this device. Tick what you did; rate how clear you feel.',
    bn: 'নিজের প্রতি প্রতিশ্রুতি, এই ডিভাইসেই সংরক্ষিত। যা করেছ তা টিক দাও; কতটা স্পষ্ট লাগছে তা জানাও।',
  },
  logEmpty: {
    en: 'Nothing logged yet. Save an advice card to start your practice.',
    bn: 'এখনো কিছু নেই। অভ্যাস শুরু করতে একটি পরামর্শ কার্ড সংরক্ষণ করো।',
  },
  logProgress: { en: 'steps complete', bn: 'ধাপ সম্পন্ন' },
  logClarity: { en: 'Clarity now', bn: 'এখন স্পষ্টতা' },
  logNote: { en: 'One line on what changed', bn: 'কী বদলালো এক লাইনে' },
  logNotePlaceholder: {
    en: 'e.g. Sent the message instead of rehearsing it again.',
    bn: 'যেমন: বারবার মহড়ার বদলে বার্তাটি পাঠিয়ে দিলাম।',
  },
  logDelete: { en: 'Remove', bn: 'মুছো' },
  logClearAll: { en: 'Clear all', bn: 'সব মুছো' },
  logClearConfirm: {
    en: 'Delete every saved card? This cannot be undone.',
    bn: 'সব সংরক্ষিত কার্ড মুছে ফেলবে? এটি ফেরানো যাবে না।',
  },
  logAvgClarity: { en: 'Average clarity', bn: 'গড় স্পষ্টতা' },
  logTotalSteps: { en: 'Steps kept', bn: 'সম্পন্ন ধাপ' },
  logCards: { en: 'Cards', bn: 'কার্ড' },
  logOpenCard: { en: 'Open card', bn: 'কার্ড খোলো' },
  logOf: { en: 'of', bn: 'এর' },

  shareTitle: { en: 'Shareable Wisdom Card', bn: 'শেয়ারযোগ্য প্রজ্ঞা কার্ড' },
  shareSub: {
    en: 'A story-sized card with the verse, one insight, and your next action. Download or copy.',
    bn: 'স্টোরির মাপে শ্লোক, একটি উপলব্ধি আর তোমার পরবর্তী পদক্ষেপসহ কার্ড। ডাউনলোড বা কপি করো।',
  },
  shareSelect: { en: 'Choose an advice card', bn: 'একটি পরামর্শ কার্ড বেছে নাও' },
  shareDownload: { en: 'Download image', bn: 'ছবি ডাউনলোড' },
  shareCopyText: { en: 'Copy text', bn: 'লেখা কপি' },
  shareEmpty: {
    en: 'Save an advice card first, then return here to share it.',
    bn: 'আগে একটি পরামর্শ কার্ড সংরক্ষণ করো, তারপর এখানে ফিরে শেয়ার করো।',
  },
  shareRendering: { en: 'Rendering…', bn: 'তৈরি হচ্ছে…' },
  shareDownloaded: { en: 'Downloaded', bn: 'ডাউনলোড হয়েছে' },
  shareTextCopied: { en: 'Caption copied', bn: 'ক্যাপশন কপি হয়েছে' },
  sharePrivacy: {
    en: 'Your situation text is never included — only the verse and the plan.',
    bn: 'তোমার পরিস্থিতির লেখা কখনো অন্তর্ভুক্ত হয় না — শুধু শ্লোক ও পরিকল্পনা।',
  },

  footerNote: {
    en: 'GitaClarity AI offers reflective guidance from the Bhagavad Gita. It is not medical, legal, or psychiatric advice.',
    bn: 'গীতা ক্ল্যারিটি এআই ভগবদ্গীতা থেকে চিন্তাশীল নির্দেশনা দেয়। এটি চিকিৎসা, আইনি বা মানসিক-স্বাস্থ্য পরামর্শ নয়।',
  },
  footerCrisis: {
    en: 'If you are in danger or in crisis, contact local emergency services or a trusted professional immediately.',
    bn: 'যদি তুমি বিপদে বা সংকটে থাকো, অবিলম্বে স্থানীয় জরুরি সেবা বা বিশ্বস্ত পেশাদারের সঙ্গে যোগাযোগ করো।',
  },
  footerBuilt: { en: 'Built local-first · Cloudflare-ready', bn: 'লোকাল-ফার্স্টে নির্মিত · ক্লাউডফ্লেয়ার-প্রস্তুত' },
  disclaimerLabel: { en: 'Note', bn: 'নোট' },

  errorGeneric: { en: 'Something interrupted the flow. Try again.', bn: 'কিছু একটা বাধা দিয়েছে। আবার চেষ্টা করো।' },
  retry: { en: 'Try again', bn: 'আবার চেষ্টা করো' },
  useLocalEngine: { en: 'Use local engine', bn: 'লোকাল ইঞ্জিন ব্যবহার করো' },
  loading: { en: 'Loading', bn: 'লোড হচ্ছে' },
  close: { en: 'Close', bn: 'বন্ধ' },
  menu: { en: 'Menu', bn: 'মেনু' },
  themeDefault: { en: 'Default', bn: 'ডিফল্ট' },
  other: { en: 'Other', bn: 'অন্যান্য' },
};

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey): string {
  const entry = STRINGS[key];
  if (!entry) return String(key);
  return entry[lang] ?? entry.en;
}

export function makeT(lang: Lang) {
  return (key: StringKey) => t(lang, key);
}

/** Bengali numerals for counters/dates, English otherwise. */
export function num(n: number, lang: Lang): string {
  const s = String(n);
  if (lang !== 'bn') return s;
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return s.replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
}