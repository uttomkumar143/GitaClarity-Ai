/**
 * Pure, zero-dependency trilingual text normalization, digit conversion,
 * light stemming (EN / BN / HI), stopword filtering, and character trigrams.
 * Shared identically by build-semantic-index.ts and gitaIntelligence.ts.
 */

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

export function normalizeDigits(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    out += BENGALI_DIGITS[ch] ?? DEVANAGARI_DIGITS[ch] ?? ch;
  }
  return out;
}

export function normalizeQueryText(raw: string): string {
  return normalizeDigits((raw || '').normalize('NFC'))
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[।॥|!?.,;:()[\]{}—–\-/"'’‘“”`~@#$%^&*+=<>\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOPWORDS = new Set<string>([
  // English
  'the', 'a', 'an', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'of', 'to', 'in', 'on', 'at', 'for', 'with', 'by', 'from', 'as', 'into',
  'about', 'this', 'that', 'these', 'those', 'it', 'its', 'they', 'them', 'their',
  'he', 'him', 'his', 'she', 'her', 'we', 'us', 'our', 'you', 'your', 'me', 'my',
  'and', 'or', 'but', 'if', 'then', 'than', 'so', 'not', 'no', 'can', 'will',
  'would', 'could', 'should', 'do', 'does', 'did', 'have', 'has', 'had', 'what',
  'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'very', 'just', 'also',
  'only', 'more', 'most', 'some', 'any', 'all', 'even', 'too', 'much', 'many',
  'like', 'get', 'got', 'make', 'let', 'please', 'tell', 'say', 'said', 'one',
  'give', 'want', 'feel', 'feeling', 'am', 'ive', 'im', 'dont', 'doesnt', 'cant',
  // Bengali
  'এবং', 'ও', 'আর', 'কিন্তু', 'তবে', 'যদি', 'তাহলে', 'কারণ', 'যে', 'যা', 'যিনি',
  'এই', 'সেই', 'ওই', 'তা', 'তার', 'তাঁর', 'তাদের', 'আমার', 'আমাদের', 'তোমার',
  'তোমাদের', 'আপনার', 'আমি', 'আমরা', 'তুমি', 'তোমরা', 'আপনি', 'সে', 'তিনি',
  'হয়', 'হয়ে', 'হয়েছে', 'হলো', 'হবে', 'হতে', 'করে', 'করতে', 'করি', 'করো',
  'করা', 'করেছি', 'করছে', 'নেই', 'নয়', 'না', 'কি', 'কী', 'কেন', 'কীভাবে',
  'কোথায়', 'কখন', 'থেকে', 'জন্য', 'সাথে', 'সঙ্গে', 'উপর', 'নিচে', 'ভেতর',
  'মধ্যে', 'দিয়ে', 'নিয়ে', 'কাছে', 'খুব', 'অনেক', 'একটি', 'একটা', 'কোনো',
  'সব', 'কিছু', 'আরও', 'এখন', 'তখন', 'যখন', 'তো', 'বা', 'অথবা', 'বলুন', 'বলো',
  'দাও', 'দিন', 'পারছি', 'পারে', 'লাগছে', 'হচ্ছে',
  // Hindi
  'और', 'एवं', 'या', 'अथवा', 'लेकिन', 'किंतु', 'परंतु', 'मगर', 'तो', 'भी', 'ही',
  'है', 'हैं', 'था', 'थे', 'थी', 'हो', 'होता', 'होती', 'होते', 'हुआ', 'हुई',
  'हुए', 'हूँ', 'हूं', 'का', 'की', 'के', 'को', 'में', 'से', 'पर', 'तक', 'लिए',
  'द्वारा', 'साथ', 'यह', 'वह', 'ये', 'वे', 'इस', 'उस', 'इन', 'उन', 'जो', 'जिस',
  'मैं', 'मुझे', 'मेरा', 'मेरी', 'मेरे', 'हम', 'हमें', 'हमारा', 'तुम', 'तुम्हें',
  'आप', 'आपको', 'आपका', 'अपना', 'अपने', 'अपनी', 'क्या', 'क्यों', 'कैसे', 'कब',
  'कहाँ', 'कौन', 'नहीं', 'मत', 'न', 'बहुत', 'कुछ', 'सब', 'कोई', 'एक', 'कर',
  'करना', 'करता', 'करती', 'करते', 'करो', 'किया', 'रहा', 'रही', 'रहे', 'सकता',
  'चाहिए', 'जब', 'तब', 'अगर', 'यदि', 'कि', 'बताओ', 'बताइए', 'दो', 'दें',
  // Banglish / Hinglish fillers
  'ami', 'amar', 'amake', 'tumi', 'tomar', 'tomake', 'se', 'tar', 'tara',
  'kono', 'ekta', 'ekti', 'ache', 'achhe', 'chilo', 'hobe', 'korte', 'korchi',
  'korbo', 'parchi', 'lagche', 'khub', 'anek', 'ar', 'ebong', 'kintu', 'tai',
  'na', 'no', 'nei', 'ke', 'ki', 'keno', 'kothay', 'kokhon', 'ekhon', 'hoy',
  'hoye', 'hoyeche', 'bolun', 'bolo', 'dao', 'din', 'jibone', 'bhalo', 'valo',
  'main', 'mera', 'meri', 'mere', 'mujhe', 'hai', 'hain', 'tha', 'thi', 'kya',
  'kaise', 'kyun', 'kab', 'kaha', 'nahi', 'nhi', 'bohot', 'bahut', 'bhi',
  'aur', 'par', 'lekin', 'karna', 'karu', 'karun', 'raha', 'rahi', 'rahe',
  'hu', 'hoon', 'gaya', 'gayi', 'ho', 'hota', 'kuch', 'koi', 'sab', 'batao',
]);

export function stemToken(token: string): string {
  if (token.length <= 2) return token;

  // ASCII English light stemming
  if (/^[a-z]+$/.test(token)) {
    if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
    if (token.length > 4 && token.endsWith('ies')) return token.slice(0, -3) + 'y';
    if (token.length > 5 && token.endsWith('ment')) return token.slice(0, -4);
    if (token.length > 5 && token.endsWith('ness')) return token.slice(0, -4);
    if (token.length > 4 && token.endsWith('tion')) return token.slice(0, -3);
    if (token.length > 4 && token.endsWith('ed')) return token.slice(0, -2);
    if (token.length > 4 && token.endsWith('es')) return token.slice(0, -2);
    if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
    return token;
  }

  // Gentle Bengali suffix stripping (preserving root meaning)
  if (/[\u0980-\u09FF]/.test(token) && token.length >= 4) {
    const bnSuffixes = ['গুলোর', 'গুলো', 'গুলির', 'দেরকে', 'ভাবে', 'ভাবেই', ' থেকে', 'তেও', 'েরই', 'েরও', 'দের', 'কে', 'রে', 'তে', 'ের', 'য়', 'ই', 'ও'];
    for (const sfx of bnSuffixes) {
      if (token.endsWith(sfx) && token.length - sfx.length >= 2) {
        return token.slice(0, -sfx.length);
      }
    }
    return token;
  }

  // Gentle Devanagari suffix stripping
  if (/[\u0900-\u097F]/.test(token) && token.length >= 4) {
    const hiSuffixes = ['ताओं', 'ियों', 'ों', 'ियां', 'िए', 'कर', 'ता', 'ती', 'ते', 'ना', 'नी', 'ने', 'का', 'की', 'के', 'को', 'से', 'में'];
    for (const sfx of hiSuffixes) {
      if (token.endsWith(sfx) && token.length - sfx.length >= 2) {
        return token.slice(0, -sfx.length);
      }
    }
    return token;
  }

  return token;
}

export function tokenize(raw: string, keepStopwords = false): string[] {
  const normalized = normalizeQueryText(raw);
  if (!normalized) return [];
  const rawTokens = normalized.split(' ');
  const out: string[] = [];
  for (const tok of rawTokens) {
    if (!tok || tok.length < 2) continue;
    if (/^\d+$/.test(tok)) continue;
    if (!keepStopwords && STOPWORDS.has(tok)) continue;
    const stemmed = stemToken(tok);
    if (stemmed.length >= 2 && (keepStopwords || !STOPWORDS.has(stemmed))) {
      out.push(stemmed);
    }
  }
  return out;
}

export function charTrigrams(raw: string): Set<string> {
  const cleaned = normalizeQueryText(raw).replace(/\s+/g, '_');
  const padded = `_${cleaned}_`;
  const grams = new Set<string>();
  if (padded.length < 3) {
    if (cleaned) grams.add(cleaned);
    return grams;
  }
  for (let i = 0; i <= padded.length - 3; i++) {
    grams.add(padded.slice(i, i + 3));
  }
  return grams;
}

export function trigramJaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const g of small) {
    if (big.has(g)) inter++;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

export function isScriptMatch(text: string, lang: 'bn' | 'en' | 'hi'): boolean {
  if (lang === 'bn') {
    // Allow Bengali + shared danda punctuation (।, ॥ = U+0964-U+0965); block Devanagari letters/digits
    return !/[\u0900-\u0963\u0966-\u097F]/.test(text);
  }
  if (lang === 'hi') {
    return !/[\u0980-\u09FF]/.test(text);
  }
  return !/[\u0980-\u09FF\u0900-\u097F]/.test(text);
}

/**
 * Deterministic 32-bit FNV-1a hash for rotating phrasing pools naturally
 * without non-deterministic randomness.
 */
export function deterministicHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Detects negation/inability cues across BN, EN, HI, Banglish, and Hinglish
 * so queries like "আমি মন শান্ত রাখতে পারছি না" never invert intent or treat "শান্ত" as already calm.
 */
export function detectNegations(raw: string): {
  hasNegation: boolean;
  cannotCalmMind: boolean;
  noFear: boolean;
  cannotFocus: boolean;
  cannotSleep: boolean;
  cannotForgive: boolean;
  noMotivation: boolean;
} {
  const s = normalizeQueryText(raw);
  const rawLower = (raw || '').toLowerCase();
  const hasNegation =
    /\b(cant|can't|cannot|not able|unable|don't|dont|won't|wont|never|not|no|nahi|nhi|parchi na|parina|hocche na|hobe na|asche na|aseni|bose na|bosche na|chai na|nei|mat)\b/.test(s) ||
    /(পারছি না|পারি না|হচ্ছে না|হয় না|আসছে না|মন মানছে না|নেই|নয়|না|চাই না|नहीं|नहीं हो रहा|नहीं आती|पा रहा|पा रही)/.test(rawLower);

  return {
    hasNegation,
    cannotCalmMind:
      hasNegation &&
      (/(শান্ত|স্থির|মন)/.test(rawLower) || /\b(calm|peace|steady|shanto|sthir|shant)\b/.test(s)),
    noFear:
      /(ভয় পাচ্ছি না|ভয় নেই|ভয় নেই|ডর নেই|भय नहीं|डर नहीं|आतंक नहीं|no fear|not afraid|not scared|bhoy pabo na|bhoy nei|dar nahi)/.test(rawLower),
    cannotFocus:
      hasNegation &&
      (/(মনোযোগ|একাগ্র|ধ্যান|পড়াশোনায়|মন বসে)/.test(rawLower) || /\b(focus|concentrate|meditate|study|dhyan|mon bose)\b/.test(s)),
    cannotSleep:
      hasNegation &&
      (/(ঘুম|निंद|नींद)/.test(rawLower) || /\b(sleep|ghum|neend)\b/.test(s)),
    cannotForgive:
      hasNegation &&
      (/(ক্ষমা|माफ|क्षमा)/.test(rawLower) || /\b(forgive|khoma|maaf)\b/.test(s)),
    noMotivation:
      hasNegation &&
      (/(উৎসাহ|ইচ্ছা|আগ্রহ|प्रेरणा|उत्साह)/.test(rawLower) || /\b(motivation|energy|iccha|utsah)\b/.test(s)),
  };
}

/**
 * Pure JS base64 encode/decode working identically in Node, Cloudflare Workers, and browsers.
 */
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triplet = (a << 16) | (b << 8) | c;
    out += B64_CHARS[(triplet >> 18) & 63];
    out += B64_CHARS[(triplet >> 12) & 63];
    out += i + 1 < bytes.length ? B64_CHARS[(triplet >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? B64_CHARS[triplet & 63] : '=';
  }
  return out;
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/=+$/, '');
  const len = Math.floor((clean.length * 3) / 4);
  const bytes = new Uint8Array(len);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = B64_CHARS.indexOf(clean[i]);
    const c2 = B64_CHARS.indexOf(clean[i + 1] ?? 'A');
    const c3 = i + 2 < clean.length ? B64_CHARS.indexOf(clean[i + 2]) : -1;
    const c4 = i + 3 < clean.length ? B64_CHARS.indexOf(clean[i + 3]) : -1;
    const triplet = (c1 << 18) | (c2 << 12) | ((c3 >= 0 ? c3 : 0) << 6) | (c4 >= 0 ? c4 : 0);
    if (p < len) bytes[p++] = (triplet >> 16) & 255;
    if (p < len && c3 >= 0) bytes[p++] = (triplet >> 8) & 255;
    if (p < len && c4 >= 0) bytes[p++] = triplet & 255;
  }
  return bytes;
}
