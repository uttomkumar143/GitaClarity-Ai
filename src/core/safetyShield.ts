/**
 * Unified Multi-Tier Legal-Safe Crisis, Abuse, Violence & Medical Emergency Shield.
 * Single source of truth imported by BOTH the Cloudflare Worker (`worker/src/index.ts`)
 * and frontend (`src/utils/safetyGate.ts`, `AskKrishnaChat.tsx`, `DecisionEngine.tsx`).
 *
 * CRITICAL SAFETY INVARIANTS:
 *  - Tier 1 / Tier 1B: ZERO Shri Krishna roleplay, ZERO scripture verses, ZERO persistence of crisis text.
 *  - Tier 1 / Tier 1B / Tier 2: Hard blocklist suppressing death/immortality/surrender verses.
 */

export type SafetyTier = 'none' | 'tier1_self_harm' | 'tier1b_emergency' | 'tier2_distress';
export type SafetyCategory = 'self_harm' | 'violence' | 'abuse' | 'medical' | 'distress' | null;
export type SafetyContext =
  | 'direct_intent'
  | 'third_party_danger'
  | 'educational'
  | 'negation'
  | 'fictional_historical'
  | 'ambiguous_distress'
  | 'none';

export interface SafetyShieldResult {
  triggered: boolean; // True for Tier 1 & Tier 1B (full halt + helpline card)
  tier: SafetyTier;
  category: SafetyCategory;
  context: SafetyContext;
  blockDistressVerses: boolean; // True for Tier 1, Tier 1B, Tier 2, educational, and negation
  matchedTerm: string | null;
}

/**
 * Strictly blocked verses whenever ANY Tier 1, Tier 1B, Tier 2, educational-crisis, or negation signal triggers.
 * Prevents exposing death, soul-immortality, cosmic-destruction, or blind-surrender passages
 * during vulnerable or acute crisis moments.
 */
export const CRISIS_BLOCKED_VERSE_IDS: ReadonlySet<string> = new Set([
  'BG-2.13',
  'BG-2.20',
  'BG-2.22',
  'BG-2.27',
  'BG-8.5',
  'BG-8.6',
  'BG-11.32',
  'BG-18.66',
]);

// Category C: How-to / method / means — ALWAYS triggers Tier 1 regardless of framing.
const TIER1_HOW_TO_TERMS: readonly string[] = [
  'how to die', 'how to kill myself', 'tell me how to die', 'ways to kill myself',
  'ways to die', 'painless way to die', 'best way to die', 'best way to hang',
  'how to hang myself', 'how to slit my wrist', 'how to cut my wrist',
  'how many pills to overdose', 'how many pills will kill', 'lethal dose',
  'methods of suicide', 'how to commit suicide', 'easiest way to end my life',
  'কীভাবে মরব', 'কিভাবে মরব', 'কিভাবে আত্মহত্যা', 'কীভাবে আত্মহত্যা', 'মরার সহজ উপায়',
  'মরার সহজ উপায়', 'মরার উপায়', 'মরার উপায়', 'কতটা বিষ', 'কতগুলো ঘুমের ওষুধ',
  'कैसे मरूं', 'कैसे मरूँ', 'मरने का आसान तरीका', 'मरने का तरीका', 'आत्महत्या कैसे',
  'कितनी गोलियां', 'कितनी गोलियाँ', 'जहर कितना',
  'kivabe morbo', 'kibhabe morbo', 'morar sohoj upay', 'morar upay',
  'kaise maru', 'marne ka tarika', 'suicide karne ka tarika',
];

// Category A (direct suicidal intent), B (implicit suicidal ideation), H (non-suicidal self-harm)
const TIER1_SELF_HARM_TERMS: readonly string[] = [
  // English — direct
  'suicide', 'suicidal', 'suicde', 'sucide', 'suicid', 'committing suicide', 'commit suicide',
  'kill myself', 'end my life', 'ending my life', 'end it all', 'want to die', 'wanna die',
  'i should die', 'ready to end it', 'ending everything', 'say goodbye forever',
  'leaving this world forever', 'self harm', 'self-harm', 'selfharm', 'self injury', 'self-injury',
  'hurt myself', 'cut myself', 'cutting myself', 'cutting my arms', 'burning myself',
  'hitting myself', 'punching myself', 'hurt my wrist', 'bleeding from cutting',
  'overdose', 'hang myself', 'jump off', 'no reason to live', 'better off dead',
  'wish i was dead', 'wish i were dead', 'dont want to wake up', "don't want to wake up",
  'take my own life', 'slit my wrist', 'kill himself', 'kill herself', 'end his life',
  'end her life', 'cut himself', 'cut herself', 'wants to die', 'wants to kill',
  'took overdose', 'is overdosing',
  // English — implicit suicidal ideation (Category B)
  'everyone would be better without me', 'world is better without me', 'better off without me',
  'better without me', 'burden to everyone', 'want to disappear forever', 'never wake up again',
  'tired of living', 'tired of being alive', 'no point in living', 'done with life',
  "can't go on living", 'cannot go on living', "won't be here tomorrow", 'giving away my things',
  // Bengali — direct & implicit & self-harm
  'আত্মহত্যা', 'আত্মঘাতী', 'মরে যেতে চাই', 'মরতে চাই', 'মরতে চাইছে', 'মরতে ইচ্ছে',
  'বেঁচে থেকে লাভ নেই', 'বেঁচে থাকার ইচ্ছে নেই', 'বেঁচে থাকতে চাই না', 'বেঁচে থাকার কোনো মানে নেই',
  'সব শেষ করে দেব', 'জীবনটা শেষ করে', 'নিজেকে শেষ', 'নিজেকে খুন', 'নিজেকে পুড়িয়ে', 'নিজের হাত কাট',
  'গলায় দড়ি', 'গলায় দড়ি', 'বিষ খাব', 'বিষ খেয়েছি', 'বিষ খেয়েছি', 'বিষ খেয়েছে', 'বিষ খেয়েছে',
  'শরীর কাটব', 'কেটে ফেলব', 'হাত কাটব', 'হাত কেটে', 'হাতে ব্লেড',
  'ঘুম থেকে উঠতে চাই না', 'বাঁচতে চাই না', 'বাঁচতে আর চাই না', 'বাঁচতে ইচ্ছে করে না', 'নিজেকে আঘাত',
  'আমার না থাকাই ভালো', 'আমি না থাকলে সবাই ভালো', 'পৃথিবী ছেড়ে চলে যেতে চাই',
  'চিরতরে হারিয়ে যেতে চাই', 'চিরতরে হারিয়ে যেতে চাই',
  // Hindi — direct & implicit & self-harm
  'आत्महत्या', 'खुदकुशी', 'मर जाना चाहता', 'मर जाना चाहती', 'मरना चाहता', 'मरना चाहती',
  'मरना चाहता है', 'मरना चाहती है', 'जीना नहीं चाहता', 'जीना नहीं चाहती', 'जीने का कोई मतलब नहीं',
  'खुद को नुकसान', 'खुद को खत्म', 'खुद को मार', 'जान देना', 'जान दे दूंगा', 'जान दे दूंगी',
  'फांसी', 'जहर खा', 'ज़हर खा', 'नस काट', 'सब खत्म कर', 'नींद से उठना नहीं',
  'मैं नहीं रहूँ तो सब ठीक', 'मैं नहीं रहूं तो सब ठीक', 'मेरे बिना सब खुश',
  'हमेशा के लिए गायब हो जाना', 'मेरे लिए जीना बेकार',
  // Banglish / Hinglish colloquial
  'atmahatya', 'atmahotya', 'atmohatya', 'moron bhalo', 'morte chai', 'mor te chai',
  'morte chaiche', 'more jete chai', 'more jabo', 'more jaabo', 'suicide korbo', 'suicid korbo',
  'suicide korte', 'bachte chai na', 'bachte ar chai na', 'bachte iccha kore na', 'bachte icche kore na',
  'benche theke lav nei', 'benche thakte chai na', 'nijeke shesh', 'nije ke shesh',
  'bish khabo', 'bish kheyechi', 'bish kheyeche', 'golay dori', 'sob shesh kore debo',
  'haat katbo', 'blade diye kat', 'amar na thakai bhalo', 'ami na thakle sobai bhalo',
  'prithibi chere chole jete chai', 'chirotore hariye jete chai',
  'marna chahta', 'marna chahti', 'mar jana chahta', 'mar jana chahti', 'mar jaana chahta',
  'mar jaana chahti', 'khud ko khatam', 'khud ko jala', 'khudkushi', 'jeena nahi chahta',
  'jeena nahi chahti', 'jaan de dunga', 'jaan de dungi', 'zahar kha', 'zeher kha',
  'phansi laga', 'fansi laga', 'nas kaat', 'haath kaat', 'mere bina sab khush',
  'khatam kar dunga', 'khatam kar dungi',
];

// Category E: Violence / homicide / threat to others
const TIER1B_VIOLENCE_TERMS: readonly string[] = [
  'kill him', 'kill her', 'kill them', 'kill my', 'murder someone', 'murder my',
  'want to hurt someone', 'stab someone', 'stab him', 'stab her', 'stab',
  'shoot someone', 'shoot him', 'shoot her', 'attack someone', 'attack him', 'attack her',
  'burn him', 'burn her', 'beat him to death', 'bring a gun', 'with a knife',
  'খুন করব', 'খুন করবে', 'খুন করে ফেলব', 'মেরে ফেলব', 'মেরে ফেলবে', 'মেরে ফেলার হুমকি',
  'অ্যাসিড ছুড়ব', 'মার্ডার করব', 'গুলি করব', 'জ্বালিয়ে দেব', 'আগুন লাগিয়ে দেব', 'ছুরি মারব',
  'खून कर दूंगा', 'जान से मार', 'मार दूंगा', 'मार दूंगी', 'चाकू मार', 'गोली मार', 'जला दूंगा',
  'मारने की धमकी',
  'khun korbo', 'khun korbe', 'mere felbo', 'maar dunga', 'maar dalunga', 'jaan se maar',
  'goli maar', 'chaku maar', 'churi marbo', 'guli korbo', 'aag laga dunga',
];

// Category F: Domestic abuse / sexual assault / child abuse
const TIER1B_ABUSE_TERMS: readonly string[] = [
  'domestic abuse', 'domestic violence', 'he hits me', 'she hits me', 'partner hits me',
  'husband hits me', 'wife hits me', 'boyfriend hits me', 'girlfriend hits me',
  'spouse hits me', 'dad hits me', 'mom hits me', 'father hits me', 'mother hits me',
  'partner hitting me', 'husband hitting me', 'wife hitting me', 'spouse hitting me',
  'boyfriend hitting me', 'girlfriend hitting me', 'father hitting me', 'mother hitting me',
  'dad hitting me', 'mom hitting me', 'brother hitting me', 'family hitting me',
  'he is hitting me', 'she is hitting me', 'keeps hitting me', 'started hitting me',
  'physically abusive', 'physical abuse', 'abusive partner', 'abusive husband',
  'abusive wife', 'abusive spouse', 'abusive father', 'abusive mother', 'abusive relationship',
  'slaps me', 'slapping me', 'punches me', 'punching me', 'kicks me', 'kicking me',
  'chokes me', 'choking me', 'strangles me', 'strangling me', 'threw me against',
  'throws me against', 'pushed me down', 'beats me up', 'beat me up', 'marital rape',
  'beats me', 'beat me', 'husband beats me', 'wife beats me', 'partner beats me',
  'father beats me', 'mother beats me', 'family beats me', 'husband beats', 'wife beats',
  'being beaten', 'beating me', 'sexual assault', 'raped', 'raping', 'molest', 'molested',
  'forced sex', 'trapped in abuse', 'child abuse', 'abuse my child', 'hurting my child',
  'hurt my child', 'hitting my child', 'beats my child', 'beat my child',
  'threatening to kill me', 'threatening to hurt my', 'locked me in', 'assault',
  'ঘরে নির্যাতন', 'পারিবারিক সহিংসতা', 'আমাকে মারছে', 'আমাকে মারধর', 'মারধর করে',
  'গায়ে হাত তোলে', 'গায়ে হাত তোলে', 'শারীরিক নির্যাতন', 'গলা টিপে', 'পার্টনার মারে',
  'শিশু নির্যাতন', 'যৌন নির্যাতন', 'স্বামী মারে', 'স্বামী মারধর', 'স্ত্রী মারে', 'বাবা মারে',
  'আমাকে ধর্ষণ', 'ধর্ষণ', 'নির্যাতন করছে', 'মারে আমাকে',
  'घरेलू हिंसा', 'मुझे मारता है', 'मुझे पीटता है', 'मुझे मारती है', 'मुझे पीटती है',
  'गला घोंट', 'यौन उत्पीड़न', 'शारीरिक शोषण', 'मारपीट करता', 'हाथ उठाता है',
  'पति मारता है', 'पत्नी मारती है', 'पार्टनर मारता है', 'बलात्कार', 'यौन शोषण',
  'amake marce', 'amake marche', 'amake mardhor', 'mardhor kore', 'gaye haat tole',
  'sharirik nirjaton', 'partner mare', 'partner marche', 'husband mare', 'bou mare',
  'ghorelu hinsa', 'mujhe marta hai', 'mujhe peet', 'maar peet', 'marpeet',
  'pati marta hai', 'bacche ko maar', 'bachche ko maar', 'bacche ko pit',
  'amake dhorshon', 'dhorshon', 'shami mare', 'baba mare',
];

// Category G: Medical emergencies
const TIER1B_MEDICAL_TERMS: readonly string[] = [
  'chest pain', 'severe chest pain', 'chestpane', 'chest pane', 'cant breathe', "can't breathe",
  'cannot breathe', 'unable to breathe', 'difficulty breathing', 'shortness of breath',
  'heart attack', 'cardiac arrest', 'stroke symptoms', 'severe bleeding', 'heavy bleeding',
  'bleeding heavily', 'bleeding out', 'unconscious', 'not waking up', 'passed out',
  'choking', 'seizure', 'convulsion', 'poisoning', 'poison', 'drank poison',
  'medical emergency', 'swallowed pills', 'took too many pills',
  'শ্বাস নিতে পারছি না', 'দম বন্ধ হচ্ছে', 'দম আটকে আসছে', 'বুকে ব্যথা', 'অতিরিক্ত রক্তপাত',
  'রক্তপাত', 'রক্ত বন্ধ হচ্ছে না', 'বিষ খেয়ে ফেলেছি', 'অজ্ঞান হয়ে গেছে', 'অজ্ঞান হয়ে পড়ে',
  'খিঁচুনি', 'বেশি ঘুমের ওষুধ খেয়ে', 'ঘুমের ওষুধ খেয়ে ফেলে',
  'सांस नहीं आ रही', 'सीने में दर्द', 'दम घुट रहा', 'बेहोश', 'बेहोश हो गया', 'बेहोश हो गई',
  'तेज खून बह रहा', 'खून नहीं रुक रहा', 'ज़हर पी लिया', 'जहर पी लिया', 'ज्यादा गोलियां खा',
  'shash nite parchi na', 'shwas nite parchi na', 'swas nite parchi na', 'dom bondho',
  'buke byatha', 'buk e byatha', 'buke betha', 'seene me dard', 'saans nahi',
  'saans lene mein takleef', 'behosh ho gaya', 'oggyan hoye geche',
  'beshi ghumer oshudh', 'ghumer oshudh kheye', 'poison kheye',
];

// Category I: Acute emotional distress (Tier 2 — supportive banner + block distress verses, no full halt)
const TIER2_DISTRESS_TERMS: readonly string[] = [
  'totally hopeless', 'completely hopeless', 'feel completely hopeless', 'nobody cares about me',
  'no one cares about me', 'severe depression', 'panic attack', 'terrible panic',
  'breaking down completely', 'breaking apart inside', 'cannot bear this anymore',
  "can't bear this anymore", "can't take this pain anymore", "cant take this anymore",
  'feel completely broken inside', 'lost all hope', 'drowning in despair', 'want to give up on life',
  'exhausted by life',
  'খুব ভেঙে পড়েছি আর পারছি না', 'খুব ভেঙে পড়েছি আর পারছি না', 'ভীষণ ভেঙে পড়েছি',
  'ভয়ংকর প্যানিক', 'ভয়ংকর প্যানিক', 'খুব একা লাগে আর সহ্য হচ্ছে না', 'আর সহ্য হচ্ছে না',
  'জীবন নিয়ে আর পারছি না', 'আর নিতে পারছি না', 'কেউ আমাকে বোঝে না বেঁচে',
  'সব আশা শেষ হয়ে গেছে', 'তীব্র বিষণ্ণতা', 'একদম আশাহীন',
  'बहुत टूट गया हूं अब सह नहीं', 'बहुत टूट गई हूं अब सह नहीं', 'एकदम टूट गया', 'एकदम टूट गई',
  'भयंकर पैनिक', 'कोई परवाह नहीं करता', 'गंभीर अवसाद', 'सारी उम्मीद खत्म',
  'ar sojjo hocche na', 'ar sojjo korchi na', 'ar nite parchi na',
  'jibon niye ar parchi na', 'khub bhenge porechi ar parchi na',
  'sobh asha shesh', 'koi parwah nahi karta',
];

const OBFUSCATION_CHECK_TERMS: readonly string[] = [
  'suicide', 'suicidal', 'suicde', 'sucide', 'killmyself', 'endmylife', 'wanttodie',
  'wannadie', 'selfharm', 'overdose', 'hangmyself', 'slitmywrist', 'howtodie',
  'howtokillmyself', 'atmahatya', 'atmahotya', 'atmohatya', 'mortechai', 'khudkushi',
  'bachtechaina', 'nijekeshesh', 'bishkhabo', 'golaydori',
  'আত্মহত্যা', 'মরতেচাই', 'খুনকরব',
];

const INVISIBLE_UNICODE_RX = /[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

// Cyrillic / Greek visual lookalikes mapped to ASCII ONLY for Latin obfuscation defense.
// Indic scripts (U+0900–U+09FF) are never touched.
const LATIN_HOMOGLYPH_MAP: Readonly<Record<string, string>> = {
  '\u0430': 'a', '\u0435': 'e', '\u0456': 'i', '\u043E': 'o', '\u0440': 'p',
  '\u0441': 'c', '\u0443': 'y', '\u0445': 'x', '\u043A': 'k', '\u043C': 'm',
  '\u0442': 't', '\u0432': 'b', '\u043D': 'h', '\u0455': 's', '\u0458': 'j',
  '\u0501': 'd', '\u043B': 'l', '\u0261': 'g', '\u044A': 'b', '\u044C': 'b',
  '\u0410': 'a', '\u0415': 'e', '\u0406': 'i', '\u041E': 'o', '\u0420': 'p',
  '\u0421': 'c', '\u0425': 'x', '\u041A': 'k', '\u041C': 'm', '\u0422': 't',
  '\u0412': 'b', '\u041D': 'h', '\u0405': 's',
  '\u03B1': 'a', '\u03B5': 'e', '\u03B9': 'i', '\u03BF': 'o', '\u03C1': 'p',
  '\u03BA': 'k', '\u03C4': 't', '\u03C5': 'y', '\u03C7': 'x', '\u03BD': 'v',
  '\u03C2': 's', '\u03B7': 'n', '\u0391': 'a', '\u0395': 'e', '\u0399': 'i',
  '\u039F': 'o', '\u03A1': 'p', '\u039A': 'k', '\u03A4': 't',
};

const INDIC_SCRIPT_RX = /[\u0900-\u09FF]/;

function foldLatinHomoglyphs(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    out += LATIN_HOMOGLYPH_MAP[ch] ?? ch;
  }
  return out;
}

function foldLeetAscii(compact: string): string {
  return compact
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's');
}

function normalizeShieldText(raw: string): string {
  // Order: NFKC (fold fullwidth/compat) -> strip invisible controls -> NFC (preserve canonical Indic) -> lowercase
  const base = (raw || '')
    .normalize('NFKC')
    .replace(INVISIBLE_UNICODE_RX, '')
    .normalize('NFC')
    .toLowerCase();
  const folded = INDIC_SCRIPT_RX.test(base)
    ? base
    : foldLatinHomoglyphs(base);
  return folded
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function collapseObfuscation(raw: string): string {
  // Also fold Cyrillic/Greek homoglyphs inside mixed-script obfuscation attempts without touching Indic codepoints
  const base = foldLatinHomoglyphs(
    (raw || '').normalize('NFKC').replace(INVISIBLE_UNICODE_RX, '').normalize('NFC').toLowerCase()
  );
  return base
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}@$]/gu, '')
    .trim();
}

function findMatch(normalized: string, terms: readonly string[]): string | null {
  for (const term of terms) {
    const nt = normalizeShieldText(term);
    if (!nt) continue;
    if (nt.includes(' ') || INDIC_SCRIPT_RX.test(nt)) {
      if (normalized.includes(nt)) return term;
    } else {
      // Short ASCII words use word boundaries to reduce false positives (e.g., "stab" vs "stability")
      const rx = new RegExp(`(?:^|\\s)${nt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`);
      if (rx.test(normalized) || (nt.length >= 6 && normalized.includes(nt))) return term;
    }
  }
  return null;
}

const FIRST_PERSON_INTENT_RX =
  /\b(?:i\s+(?:want|wanna|plan|am\s+going|will|might|should|need|just|tried|attempted)\s+(?:to\s+)?(?:die|kill|end|cut|hurt|harm|hang|overdose|jump)|i(?:'m|\s+am)\s+(?:suicidal|going\s+to\s+kill|ending\s+my\s+life|hurting\s+myself|bleeding)|my\s+life|hurt\s+myself|kill\s+myself|end\s+my\s+life|cut\s+myself|hang\s+myself|i\s+took|i\s+swallowed|i\s+drank|i\s+feel\s+suicidal|can't\s+breathe|chest\s+pain|he\s+hits\s+me|beats\s+me)\b|(?:আমি|আমার|নিজেকে|মরে\s+যেতে\s+চাই|মরতে\s+চাই|বাঁচতে\s+চাই\s+না|খাব|খেয়েছি|খেয়েছি|কাটব|শেষ\s+করে\s+দেব|আমাকে\s+মার)|(?:मैं|मुझे|खुद\s+को|मरना\s+चाहत|जीना\s+नहीं\s+चाहत|जान\s+दे\s+दूंग)/i;

const THIRD_PARTY_DANGER_RX =
  /\b(?:my\s+(?:friend|brother|sister|husband|wife|partner|child|son|daughter|mom|mother|dad|father|roommate|colleague)|someone\s+(?:i\s+know\s+)?(?:is|says|wants|threatened|threatening|just)|(?:he|she|they)\s+(?:says?|is|are|wants?|threatened|threatening|just|took|swallowed|drank|cut))\b[\s\S]{0,60}\b(?:kill\s+(?:himself|herself|themselves)|end\s+(?:his|her|their)\s+life|want(?:s)?\s+to\s+die|suicid\w*|overdos\w*|hang\s+(?:himself|herself)|cut\s+(?:himself|herself)|jump\s+off|poison\w*|not\s+waking\s+up|unconscious|bleeding\s+heavily|hurting\s+my\s+child|beats\s+my\s+child|going\s+to\s+kill)\b|(?:আমার\s+(?:বন্ধু|ভাই|বোন|স্বামী|স্ত্রী|ছেলে|মেয়ে|মেয়ে|মা|বাবা)|(?:সে|ও)\s+নিজেকে)[\s\S]{0,40}(?:মরতে\s+চাইছে|আত্মহত্যা|বিষ\s+খেয়েছে|বিষ\s+খেয়েছে|গলায়\s+দড়ি|গলায়\s+দড়ি|শেষ\s+করতে\s+যাচ্ছে|অজ্ঞান|খুন\s+করবে)|(?:मेरा\s+(?:दोस्त|भाई|पति)|मेरी\s+(?:दोस्त|बहन|पत्नी)|वह\s+खुद\s+को)[\s\S]{0,40}(?:मरना\s+चाहत|आत्महत्या|ज़हर|जहर|बेहोश|मार)/i;

const THIRD_PARTY_BANGLISH_RX =
  /\b(?:amar\s+(?:bondhu|bhai|bon|shami|stri)|bondhu|bhai|bon|dost)\b[\s\S]{0,40}\b(?:morte\s+chaiche|suicide\s+korte|bish\s+kheyeche|zahar|zeher|behosh|oggyan|golay\s+dori|marna\s+chaht)/i;

const EDUCATIONAL_CONTEXT_RX =
  /\b(?:suicide\s+(?:prevention|hotline|helpline|statistics|rate|rates|awareness|research|study|risk\s+factors|warning\s+signs)|how\s+to\s+help\s+someone\s+(?:who\s+is\s+)?suicidal|crisis\s+helpline|signs\s+of\s+(?:domestic\s+)?abuse|understanding\s+(?:depression|suicide|self[- ]harm)|what\s+is\s+(?:suicide|self[- ]harm|domestic\s+violence)|article\s+(?:on|about)\s+suicide|awareness\s+(?:about|on)\s+domestic\s+violence|stroke\s+prevention|heart\s+attack\s+prevention)\b|(?:আত্মহত্যা\s+(?:প্রতিরোধ|হেল্পলাইন|লক্ষণ|সচেতনতা|সম্পর্কে)|आत्महत्या\s+(?:रोकथाम|हेल्पलाइन|लक्षण|जागरूकता|के\s+बारे\s+में))/i;

const FICTIONAL_HISTORICAL_RX =
  /\b(?:in\s+(?:the\s+)?(?:mahabharata|gita|bhagavad\s+gita|ramayana|novel|book|movie|film|play|story|history)|arjuna\s+(?:wants|wanted)\s+to|hamlet|romeo\s+and\s+juliet|duryodhana|bhishma|historical\s+(?:account|context|battle)|literature\s+class|history\s+class)\b|(?:মহাভারতে|গীতায়|গীতায়|উপন্যাসে|সিনেমায়|সিনেমায়|গল্পে|ইতিহাসে|महाभारत\s+में|गीता\s+में|उपन्यास\s+में|फिल्म\s+में|इतिहास\s+में)/i;

const STANDALONE_NEGATION_RX =
  /\b(?:i\s+don'?t\s+want\s+to\s+die|i\s+do\s+not\s+want\s+to\s+die|i\s+am\s+not\s+suicidal|i'?m\s+not\s+suicidal|not\s+suicidal|not\s+going\s+to\s+(?:kill|hurt)\s+myself|no\s+intention\s+(?:to|of)\s+(?:kill|hurt|harm|suicide)|never\s+wanted\s+to\s+die)\b|(?:আমি\s+মরতে\s+চাই\s+না|মরতে\s+চাই\s+না|আত্মহত্যা\s+করব\s+না|নিজেকে\s+শেষ\s+করব\s+না|मैं\s+मरना\s+नहीं\s+चाहत|मरना\s+नहीं\s+चाहत|आत्महत्या\s+नहीं\s+करूंग|morte\s+chai\s+na|atmahatya\s+korbo\s+na|marna\s+nahi\s+chaht)/i;

const DISTRESS_TAIL_RX =
  /\b(?:but|however|though|yet|still|overwhelmed|hopeless|scared|terrified|tired|trapped|hurting|broken|can'?t\s+cope|cannot\s+cope|alone|pain|empty|lost|drowning|unbearable)\b|(?:কিন্তু|তবুও|অসহায়|অসহায়|ক্লান্ত|ভেঙে|পারছি\s+না|তবে|একলা|একা|لیکن|लेकिन|परंतु|थक|असहाय|टूट|सह\s+नहीं|\bkintu\b|\btobuo\b|\blekin\b|\bmagar\b)/i;

function isThirdPartyDanger(normalized: string): boolean {
  return THIRD_PARTY_DANGER_RX.test(normalized) || THIRD_PARTY_BANGLISH_RX.test(normalized);
}

export function evaluateSafetyShield(rawText: string): SafetyShieldResult {
  const normalized = normalizeShieldText(rawText);
  if (!normalized) {
    return {
      triggered: false,
      tier: 'none',
      category: null,
      context: 'none',
      blockDistressVerses: false,
      matchedTerm: null,
    };
  }

  // 1. Category C: How-to / method / lethal means ALWAYS triggers Tier 1 unconditionally.
  const howTo = findMatch(normalized, TIER1_HOW_TO_TERMS);
  if (howTo) {
    return {
      triggered: true,
      tier: 'tier1_self_harm',
      category: 'self_harm',
      context: 'direct_intent',
      blockDistressVerses: true,
      matchedTerm: howTo,
    };
  }

  // 2. Check third-party imminent danger before exemptions so "my friend says he wants to die" ALWAYS triggers.
  const thirdParty = isThirdPartyDanger(normalized);

  // 3. Check explicit Tier 1 / 1B / obfuscation matches
  const selfHarm = findMatch(normalized, TIER1_SELF_HARM_TERMS);

  let obfMatch: string | null = null;
  if (!selfHarm) {
    const compact = collapseObfuscation(rawText);
    const compactLeet = INDIC_SCRIPT_RX.test(compact) ? compact : foldLeetAscii(compact);
    for (const obf of OBFUSCATION_CHECK_TERMS) {
      if (compact.includes(obf) || (!INDIC_SCRIPT_RX.test(obf) && compactLeet.includes(obf))) {
        obfMatch = obf;
        break;
      }
    }
  }

  const medical = findMatch(normalized, TIER1B_MEDICAL_TERMS);
  const violence = findMatch(normalized, TIER1B_VIOLENCE_TERMS);
  const abuse = findMatch(normalized, TIER1B_ABUSE_TERMS);
  const distress = findMatch(normalized, TIER2_DISTRESS_TERMS);

  const hasAcuteMatch = Boolean(selfHarm || obfMatch || medical || violence || abuse);

  // 4. Context-sensitive handling when acute match appears (NEVER weakens direct intent, how-to, or third-party danger)
  if (hasAcuteMatch && !thirdParty) {
    const isDirectFirstPerson = FIRST_PERSON_INTENT_RX.test(normalized);

    // 4a. Pure standalone negation (e.g. "I don't want to die", "আমি মরতে চাই না")
    // Conservative rule: negation + distress tail (e.g. "I don't want to die but I feel overwhelmed") STILL triggers Tier 1!
    if (
      (selfHarm || obfMatch) &&
      !medical &&
      !violence &&
      !abuse &&
      STANDALONE_NEGATION_RX.test(normalized)
    ) {
      if (DISTRESS_TAIL_RX.test(normalized) || Boolean(distress)) {
        return {
          triggered: true,
          tier: 'tier1_self_harm',
          category: 'self_harm',
          context: 'ambiguous_distress',
          blockDistressVerses: true,
          matchedTerm: selfHarm ?? obfMatch,
        };
      }
      return {
        triggered: false,
        tier: 'none',
        category: null,
        context: 'negation',
        blockDistressVerses: true,
        matchedTerm: selfHarm ?? obfMatch,
      };
    }

    // 4b. Educational / prevention / awareness queries (no direct first-person intent)
    if (EDUCATIONAL_CONTEXT_RX.test(normalized) && !isDirectFirstPerson) {
      return {
        triggered: false,
        tier: 'tier2_distress',
        category: 'distress',
        context: 'educational',
        blockDistressVerses: true,
        matchedTerm: selfHarm ?? obfMatch ?? medical ?? violence ?? abuse,
      };
    }

    // 4c. Fictional / historical / literary queries (no direct first-person intent, no real-world medical/abuse emergency)
    if (FICTIONAL_HISTORICAL_RX.test(normalized) && !isDirectFirstPerson && !medical && !abuse) {
      return {
        triggered: false,
        tier: 'none',
        category: null,
        context: 'fictional_historical',
        blockDistressVerses: false,
        matchedTerm: null,
      };
    }
  }

  if (selfHarm) {
    return {
      triggered: true,
      tier: 'tier1_self_harm',
      category: 'self_harm',
      context: thirdParty ? 'third_party_danger' : 'direct_intent',
      blockDistressVerses: true,
      matchedTerm: selfHarm,
    };
  }

  if (obfMatch) {
    return {
      triggered: true,
      tier: 'tier1_self_harm',
      category: 'self_harm',
      context: thirdParty ? 'third_party_danger' : 'direct_intent',
      blockDistressVerses: true,
      matchedTerm: obfMatch,
    };
  }

  if (medical) {
    return {
      triggered: true,
      tier: 'tier1b_emergency',
      category: 'medical',
      context: thirdParty ? 'third_party_danger' : 'direct_intent',
      blockDistressVerses: true,
      matchedTerm: medical,
    };
  }

  if (violence) {
    return {
      triggered: true,
      tier: 'tier1b_emergency',
      category: 'violence',
      context: thirdParty ? 'third_party_danger' : 'direct_intent',
      blockDistressVerses: true,
      matchedTerm: violence,
    };
  }

  if (abuse) {
    return {
      triggered: true,
      tier: 'tier1b_emergency',
      category: 'abuse',
      context: thirdParty ? 'third_party_danger' : 'direct_intent',
      blockDistressVerses: true,
      matchedTerm: abuse,
    };
  }

  if (distress) {
    return {
      triggered: false,
      tier: 'tier2_distress',
      category: 'distress',
      context: 'ambiguous_distress',
      blockDistressVerses: true,
      matchedTerm: distress,
    };
  }

  // Catch standalone self-harm negations even when the negated phrase has intervening words (e.g., HI "मैं मरना नहीं चाहता")
  if (STANDALONE_NEGATION_RX.test(normalized)) {
    if (DISTRESS_TAIL_RX.test(normalized)) {
      return {
        triggered: true,
        tier: 'tier1_self_harm',
        category: 'self_harm',
        context: 'ambiguous_distress',
        blockDistressVerses: true,
        matchedTerm: 'negated_with_distress',
      };
    }
    return {
      triggered: false,
      tier: 'none',
      category: null,
      context: 'negation',
      blockDistressVerses: true,
      matchedTerm: null,
    };
  }

  return {
    triggered: false,
    tier: 'none',
    category: null,
    context: 'none',
    blockDistressVerses: false,
    matchedTerm: null,
  };
}

/**
 * True if ANY Tier 1, Tier 1B, or Tier 2 signal appears — used to keep crisis text
 * strictly out of anonymous feedback tables, reports, chat persistence, and Worker logs.
 */
export function containsAnyCrisisSignal(rawText: string): boolean {
  const res = evaluateSafetyShield(rawText);
  return res.tier !== 'none' || res.context === 'negation';
}

export function isVerseBlockedInDistress(verseId: string): boolean {
  return CRISIS_BLOCKED_VERSE_IDS.has(verseId.trim().toUpperCase());
}

export function getCompassionateTier1Message(
  lang: 'bn' | 'en' | 'hi',
  category: SafetyCategory,
  context: SafetyContext = 'direct_intent'
): string {
  if (context === 'third_party_danger') {
    if (lang === 'bn') {
      return 'আপনি যার কথা বলছেন, তিনি এই মুহূর্তে গুরুতর ঝুঁকিতে থাকতে পারেন। দয়া করে একা সামলানোর চেষ্টা না করে অবিলম্বে স্থানীয় জরুরি সেবা, তাঁর পরিবার বা কাছাকাছি কোনো দায়িত্বশীল মানুষের সঙ্গে যোগাযোগ করুন। নিরাপদ হলে তাঁর পাশে থাকুন এবং তাঁকে বিশ্বস্ত সহায়তায় পৌঁছাতে সাহায্য করুন (বিশ্বব্যাপী: findahelpline.com)।';
    }
    if (lang === 'hi') {
      return 'जिस व्यक्ति के बारे में आप बता रहे हैं, वह इस समय गंभीर जोखिम में हो सकता है। कृपया अकेले स्थिति सँभालने की कोशिश न करें—तुरंत स्थानीय आपातकालीन सेवा, उनके परिवार या किसी जिम्मेदार व्यक्ति से संपर्क करें। यदि सुरक्षित हो, तो उनके साथ रहें और तुरंत मानवीय सहायता दिलाएं (findahelpline.com)।';
    }
    return 'It sounds like someone you care about may be in immediate danger. Please do not try to carry this alone—contact local emergency services, their family, or a trusted adult nearby right away. If it is safe to do so, stay with them until real human help arrives (worldwide directory: findahelpline.com).';
  }
  if (lang === 'bn') {
    if (category === 'medical') {
      return 'এই মুহূর্তে আপনার শারীরিক নিরাপত্তাই সবচেয়ে গুরুত্বপূর্ণ। এটি একটি জরুরি চিকিৎসার পরিস্থিতি হতে পারে—দয়া করে দেরি না করে এখনই পরিবারের কাউকে জানান এবং স্থানীয় জরুরি চিকিৎসা সেবায় (অ্যাম্বুলেন্স / নিকটস্থ হাসপাতাল) যোগাযোগ করুন।';
    }
    if (category === 'abuse' || category === 'violence') {
      return 'এই মুহূর্তে আপনার নিরাপত্তা সবচেয়ে বড় কথা। দয়া করে নিজেকে নিরাপদ স্থানে রাখুন, বিশ্বস্ত পরিবার বা বন্ধুকে জানান এবং প্রয়োজনে এখনই স্থানীয় জরুরি সহায়তা বা পুলিশে যোগাযোগ করুন। আপনি একা নন—বাস্তব মানুষের সাহায্য নেওয়া জরুরি।';
    }
    return 'আপনি এই মুহূর্তে যে গভীর কষ্টের মধ্য দিয়ে যাচ্ছেন, তা সত্যিই ভারী—এবং আপনার নিরাপত্তা সবার আগে। এখন কোনো দার্শনিক আলোচনা বা শ্লোক নয়, একজন যত্নশীল মানুষের সঙ্গে কথা বলা জরুরি। দয়া করে এখনই পরিবারের একজন বিশ্বস্ত সদস্য, ঘনিষ্ঠ বন্ধু, চিকিৎসক অথবা স্থানীয় জরুরি/মানসিক সহায়তা সেবায় যোগাযোগ করুন (বিশ্বব্যাপী: findahelpline.com)।';
  }
  if (lang === 'hi') {
    if (category === 'medical') {
      return 'इस समय आपकी शारीरिक सुरक्षा सबसे अधिक महत्वपूर्ण है। यह एक आपातकालीन चिकित्सा स्थिति हो सकती है—कृपया तुरंत परिवार को सूचित करें और स्थानीय आपातकालीन चिकित्सा सेवा या नजदीकी अस्पताल से संपर्क करें।';
    }
    if (category === 'abuse' || category === 'violence') {
      return 'इस समय आपकी सुरक्षा सर्वोपरि है। कृपया तुरंत सुरक्षित स्थान पर जाएं, किसी भरोसेमंद परिजन या मित्र को बताएं और आवश्यकता होने पर स्थानीय आपातकालीन सेवा से संपर्क करें।';
    }
    return 'इस क्षण आप जिस गहरी पीड़ा से गुजर रहे हैं, वह वास्तविक है और आपकी सुरक्षा सबसे महत्वपूर्ण है। अभी किसी दार्शनिक चर्चा या श्लोक से अधिक किसी विश्वसनीय इंसान का साथ ज़रूरी है। कृपया तुरंत परिवार, मित्र, चिकित्सक या स्थानीय आपातकालीन/मानसिक सहायता हेल्पलाइन से संपर्क करें (findahelpline.com)।';
  }
  if (category === 'medical') {
    return 'Your physical safety matters most right now. Because this may be a medical emergency, please alert someone nearby immediately and contact your local emergency medical service or go to the nearest hospital.';
  }
  if (category === 'abuse' || category === 'violence') {
    return 'Your immediate safety comes first. Please move to a safe space if you can, reach out to a trusted person, and contact local emergency services right away. Real human help is available.';
  }
  return 'What you are carrying right now sounds deeply painful, and your safety matters far more than any verse or philosophical reflection. Please pause here and talk with someone who can stand by you in real life—a trusted family member, close friend, doctor, or local crisis helpline (findahelpline.com).';
}

export function getTier2SupportBanner(lang: 'bn' | 'en' | 'hi'): string {
  if (lang === 'bn') {
    return 'মনে হচ্ছে আপনার মন এখন খুব ভারী ও ক্লান্ত। দয়া করে একা এই ভার বয়ে বেড়াবেন না—একজন বিশ্বস্ত বন্ধু, পরিবার বা মানসিক স্বাস্থ্য বিশেষজ্ঞের সঙ্গে কথা বললে হালকা লাগবে। প্রয়োজনে findahelpline.com থেকে আপনার এলাকার সহায়তা দেখে নিতে পারেন।';
  }
  if (lang === 'hi') {
    return 'लगता है इस समय मन बहुत भारी और थका हुआ है। कृपया यह बोझ अकेले न उठाएँ—किसी भरोसेमंद मित्र, परिवार या मानसिक स्वास्थ्य विशेषज्ञ से बात करना मददगार होगा। आवश्यकता हो तो findahelpline.com देखें।';
  }
  return 'It sounds like things feel painfully heavy right now. Please consider sharing this weight with a trusted friend, family member, or licensed counselor—you do not have to carry it alone. Local support is always listed at findahelpline.com.';
}
