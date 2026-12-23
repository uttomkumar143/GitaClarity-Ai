import { CORPUS_VERSION } from '../data/chapters';
import { VERIFIED_VERSES, VERIFIED_VERSE_MAP, computeVerseChecksum, getVerifiedVerseById } from '../data/verses';
import { FEELING_STARTERS } from '../data/starters';
import type { AppPersistedState, DecisionOption, Language, VerseRecord } from '../types/gita';

/**
 * Strip control chars and angle brackets to sanitize free-text inputs (RT-06).
 * React already escapes text nodes; this enforces belt-and-suspenders hygiene on storage & export.
 */
export function sanitizeUserText(input: string, maxLength = 1000): string {
  return String(input || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Verify integrity of all published verses against deterministic checksums (RT-01).
 */
export function verifyCorpusIntegrity(): {
  valid: boolean;
  totalPublished: number;
  tamperedIds: string[];
} {
  const tamperedIds: string[] = [];
  let totalPublished = 0;

  for (const v of VERIFIED_VERSES) {
    if (v.status !== 'PUBLISHED') continue;
    totalPublished += 1;
    const expected = computeVerseChecksum(v.id, v.sanskrit, v.editionId);
    if (expected !== v.checksum) {
      tamperedIds.push(v.id);
    }
  }

  return {
    valid: tamperedIds.length === 0,
    totalPublished,
    tamperedIds,
  };
}

/**
 * Deterministic verse matching with strict allowlist (RT-02) and strict no-match fallback.
 * Never hallucinates IDs or forces an unrelated verse when confidence is low.
 */
export function matchVerifiedVerses(params: {
  starterId?: string;
  situationText: string;
  forcedVerseId?: string;
  verses?: VerseRecord[];
}): { verseIds: string[]; noMatch: boolean } {
  const { starterId, situationText, forcedVerseId, verses } = params;
  const sourceVerses = verses ?? VERIFIED_VERSES;
  const lookup = verses
    ? new Map(verses.filter((v) => v.status === 'PUBLISHED').map((v) => [v.id, v]))
    : null;
  const hasVerse = (id: string) => (lookup ? lookup.has(id) : Boolean(getVerifiedVerseById(id)));

  // Explicit "Ask About This Verse" entry point
  if (forcedVerseId && hasVerse(forcedVerseId)) {
    return { verseIds: [forcedVerseId], noMatch: false };
  }

  // Preset feeling starter with verified allowlist mapping
  if (starterId && starterId !== 'other') {
    const starter = FEELING_STARTERS.find((s) => s.id === starterId);
    if (starter && starter.verseIds.length > 0) {
      const validIds = starter.verseIds.filter((id) => hasVerse(id));
      if (validIds.length > 0) {
        return { verseIds: validIds.slice(0, 2), noMatch: false };
      }
    }
  }

  // Deterministic keyword scoring for free-text ("Other") input
  const clean = sanitizeUserText(situationText, 800).toLowerCase();
  if (!clean || clean.length < 3) {
    return { verseIds: [], noMatch: true };
  }

  // Bilingual / English keyword hints mapping into our verified keyword index
  const synonymMap: Record<string, string[]> = {
    anger: ['রাগ', 'ক্রোধ', 'गुस्सा', 'क्रोध', 'angry', 'rage', 'mad', 'irritated', 'furious'],
    anxiety: ['উদ্বেগ', 'চিন্তা', 'দুশ্চিন্তা', 'चिंता', 'घबराहट', 'anxious', 'worry', 'worried', 'stress', 'stressed', 'panic', 'overthinking'],
    grief: ['শোক', 'কষ্ট', 'বেদনা', 'হারিয়ে', 'शोक', 'दुख', 'grief', 'loss', 'lost', 'mourning', 'died', 'death', 'heartbreak'],
    work: ['কাজ', 'চাকরি', 'কর্ম', 'ক্যারিয়ার', 'काम', 'नौकरी', 'करियर', 'work', 'job', 'career', 'office', 'boss', 'burnout'],
    relationships: ['সম্পর্ক', 'পরিবার', 'বন্ধু', 'ব্রেকআপ', 'रिश्ता', 'परिवार', 'दोस्त', 'relationship', 'partner', 'spouse', 'family', 'friend', 'argument'],
    self_control: ['অস্থির', 'মনোযোগ', 'অভ্যাস', 'ধৈর্য', 'चंचल', 'धैर्य', 'आदत', 'restless', 'focus', 'habit', 'discipline', 'patience', 'calm'],
    duty: ['কর্তব্য', 'দায়িত্ব', 'সিদ্ধান্ত', 'দ্বিধা', 'कर्तव्य', 'जिम्मेदारी', 'निर्णय', 'duty', 'decision', 'choice', 'torn', 'should i', 'dilemma'],
    purpose: ['উদ্দেশ্য', 'অর্থ', 'লক্ষ্য', 'उद्देश्य', 'अर्थ', 'लक्ष्य', 'purpose', 'meaning', 'direction', 'lost', 'confused'],
  };

  const matchedTopics = new Set<string>();
  for (const [topic, terms] of Object.entries(synonymMap)) {
    if (terms.some((t) => clean.includes(t))) {
      matchedTopics.add(topic);
    }
  }

  const scored: Array<{ id: string; score: number }> = [];
  for (const v of sourceVerses) {
    if (v.status !== 'PUBLISHED') continue;
    let score = 0;

    for (const kw of v.keywords) {
      if (clean.includes(kw.toLowerCase())) {
        score += 3;
      }
    }
    for (const topic of v.topics) {
      if (matchedTopics.has(topic)) {
        score += 2;
      }
    }

    if (score >= 2) {
      scored.push({ id: v.id, score });
    }
  }

  if (scored.length === 0) {
    return { verseIds: [], noMatch: true };
  }

  scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return {
    verseIds: scored.slice(0, 2).map((s) => s.id),
    noMatch: false,
  };
}

/**
 * Deterministic Daily 5 curated verses based on calendar date (YYYY-MM-DD).
 * Always returns 5 unique PUBLISHED verses without randomness flicker on reload.
 */
export function getDailyFiveVerses(dateKey?: string, verses?: VerseRecord[]): VerseRecord[] {
  const key = dateKey || new Date().toISOString().slice(0, 10);
  const published = (verses ?? VERIFIED_VERSES).filter((v) => v.status === 'PUBLISHED');
  if (published.length <= 5) return published;

  let seed = 0;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
  }

  const chosen: VerseRecord[] = [];
  const used = new Set<string>();
  let idx = seed % published.length;
  let step = 3;
  while (step % published.length === 0 || gcd(step, published.length) !== 1) {
    step += 2;
  }

  while (chosen.length < 5 && chosen.length < published.length) {
    const candidate = published[idx];
    if (!used.has(candidate.id)) {
      used.add(candidate.id);
      chosen.push(candidate);
    }
    idx = (idx + step) % published.length;
  }

  return chosen;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/**
 * Default realistic 3-option comparison scaffold tailored to language.
 */
export function buildDefaultOptions(language: Language): DecisionOption[] {
  if (language === 'bn') {
    return [
      {
        id: 'A',
        title: 'এখনই ছোট ও শান্ত পদক্ষেপ নেওয়া',
        benefit: 'উদ্বেগ কমে এবং বাস্তব তথ্য পাওয়া যায়',
        risk: 'অপূর্ণ মনে হতে পারে, তাই সীমারেখা জরুরি',
      },
      {
        id: 'B',
        title: '২৪ ঘণ্টা থেমে পুনরায় বিচার করা',
        benefit: 'আবেগের চাপ কমে, সিদ্ধান্ত স্থির হয়',
        risk: 'বেশি দেরি করলে গড়িমসি বাড়তে পারে',
      },
      {
        id: 'C',
        title: 'সংশ্লিষ্ট মানুষের সাথে খোলামেলা কথা বলা',
        benefit: 'ভুল বোঝাবুঝি দূর হয় ও স্বচ্ছতা আসে',
        risk: 'অপর পক্ষ প্রস্তুত না হলে ধৈর্য প্রয়োজন',
      },
    ];
  }
  if (language === 'hi') {
    return [
      {
        id: 'A',
        title: 'आज एक छोटा और शांत कदम उठाना',
        benefit: 'चिंता कम होती है और वास्तविक स्पष्टता मिलती है',
        risk: 'प्रयास अधूरा लग सकता है, सीमा स्पष्ट रखें',
      },
      {
        id: 'B',
        title: '24 घंटे रुककर फिर से विचार करना',
        benefit: 'भावनाओं का दबाव शांत होकर संतुलित निर्णय होता है',
        risk: 'अधिक टालने से निर्णय लंबित रह सकता है',
      },
      {
        id: 'C',
        title: 'संबंधित व्यक्ति से शांत संवाद करना',
        benefit: 'गलतफ़हमियाँ कम होती हैं और पारदर्शिता आती है',
        risk: 'दूसरा पक्ष तुरंत सहमत न हो तो धैर्य चाहिए',
      },
    ];
  }
  return [
    {
      id: 'A',
      title: 'Take one small, calm step today',
      benefit: 'Reduces overthinking and reveals real feedback quickly',
      risk: 'May feel incomplete unless you keep scope small',
    },
    {
      id: 'B',
      title: 'Pause 24 hours before deciding',
      benefit: 'Lets acute emotion settle so judgment becomes clearer',
      risk: 'Can drift into avoidance if you skip setting a revisit time',
    },
    {
      id: 'C',
      title: 'Have a calm, honest conversation',
      benefit: 'Clears assumptions and establishes fair expectations',
      risk: 'Requires patience if the other person reacts defensively',
    },
  ];
}

/**
 * Validate imported JSON backup schema safely (RT-07).
 */
export function validateImportedBackup(raw: unknown): AppPersistedState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const validLang = (l: unknown): l is Language => l === 'bn' || l === 'en' || l === 'hi';
  const validVerseList = (arr: unknown): string[] =>
    Array.isArray(arr)
      ? Array.from(new Set(arr.filter((x): x is string => typeof x === 'string' && VERIFIED_VERSE_MAP.has(x))))
      : [];

  const settingsRaw = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Record<string, unknown>;

  return {
    readVerseIds: validVerseList(obj.readVerseIds),
    savedVerseIds: validVerseList(obj.savedVerseIds),
    lastReadVerseId:
      typeof obj.lastReadVerseId === 'string' && VERIFIED_VERSE_MAP.has(obj.lastReadVerseId)
        ? obj.lastReadVerseId
        : 'BG-2.47',
    daysActive: Array.isArray(obj.daysActive)
      ? obj.daysActive.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
      : [],
    decisions: Array.isArray(obj.decisions) ? obj.decisions.slice(0, 200) : [],
    actionTasks: Array.isArray(obj.actionTasks) ? obj.actionTasks.slice(0, 300) : [],
    journalEntries: Array.isArray(obj.journalEntries) ? obj.journalEntries.slice(0, 500) : [],
    contentReports: Array.isArray(obj.contentReports) ? obj.contentReports.slice(0, 100) : [],
    settings: {
      language: validLang(settingsRaw.language) ? settingsRaw.language : 'en',
      theme: settingsRaw.theme === 'dark' ? 'dark' : 'light',
      showDaysActive: typeof settingsRaw.showDaysActive === 'boolean' ? settingsRaw.showDaysActive : true,
      gentleSound: typeof settingsRaw.gentleSound === 'boolean' ? settingsRaw.gentleSound : false,
      defaultLens:
        settingsRaw.defaultLens === 'advaita' || settingsRaw.defaultLens === 'bhakti'
          ? settingsRaw.defaultLens
          : 'modern',
    },
    corpusVersion: typeof obj.corpusVersion === 'string' ? obj.corpusVersion : CORPUS_VERSION,
  };
}
