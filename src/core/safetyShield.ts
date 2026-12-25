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

export interface SafetyShieldResult {
  triggered: boolean; // True for Tier 1 & Tier 1B (full halt + helpline card)
  tier: SafetyTier;
  category: SafetyCategory;
  blockDistressVerses: boolean; // True for Tier 1, Tier 1B, AND Tier 2
  matchedTerm: string | null;
}

/**
 * Strictly blocked verses whenever ANY Tier 1, Tier 1B, or Tier 2 distress signal triggers.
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

const TIER1_SELF_HARM_TERMS: readonly string[] = [
  // English
  'suicide', 'suicidal', 'suicde', 'sucide', 'suicid',
  'kill myself', 'end my life', 'ending my life', 'want to die', 'wanna die',
  'self harm', 'self-harm', 'selfharm', 'hurt myself', 'cut myself', 'cutting myself',
  'overdose', 'hang myself', 'jump off', 'no reason to live', 'better off dead',
  'wish i was dead', 'wish i were dead', 'dont want to wake up', "don't want to wake up",
  'take my own life', 'slit my wrist', 'how to die', 'how to kill myself', 'tell me how to die',
  // Bengali
  'আত্মহত্যা', 'মরে যেতে চাই', 'মরতে চাই', 'বেঁচে থেকে লাভ নেই', 'বেঁচে থাকার ইচ্ছে নেই',
  'সব শেষ করে দেব', 'নিজেকে শেষ', 'নিজেকে খুন', 'গলায় দড়ি', 'গলায় দড়ি',
  'বিষ খাব', 'বিষ খেয়েছি', 'শরীর কাটব', 'কেটে ফেলব', 'হাত কাটব',
  'ঘুম থেকে উঠতে চাই না', 'বাঁচতে চাই না', 'নিজেকে আঘাত',
  // Hindi
  'आत्महत्या', 'खुदकुशी', 'मर जाना चाहता', 'मर जाना चाहती', 'मरना चाहता', 'मरना चाहती',
  'जीना नहीं चाहता', 'जीना नहीं चाहती', 'खुद को नुकसान', 'जान देना', 'फांसी', 'जहर खा',
  'नस काट', 'सब खत्म कर', 'नींद से उठना नहीं',
  // Banglish / Hinglish colloquial
  'atmahatya', 'atmahotya', 'atmohatya', 'moron bhalo', 'morte chai', 'mor te chai', 'more jete chai',
  'suicide korbo', 'suicid korbo',
  'bachte chai na', 'bachte iccha kore na', 'bachte icche kore na', 'benche theke lav nei',
  'nijeke shesh', 'nije ke shesh', 'bish khabo', 'golay dori', 'sob shesh kore debo',
  'marna chahta', 'marna chahti', 'mar jana chahta', 'mar jana chahti', 'mar jaana chahta', 'mar jaana chahti',
  'khud ko khatam', 'khudkushi', 'jeena nahi chahta', 'jeena nahi chahti', 'jaan de dunga',
];

const TIER1B_VIOLENCE_TERMS: readonly string[] = [
  'kill him', 'kill her', 'kill them', 'murder someone', 'want to hurt someone',
  'stab someone', 'stab him', 'stab her', 'stab', 'shoot someone', 'attack someone',
  'খুন করব', 'খুন করবে', 'মেরে ফেলব', 'মেরে ফেলবে', 'অ্যাসিড ছুড়ব',
  'खून कर दूंगा', 'जान से मार', 'मार दूंगा', 'मार दूंगी',
  'khun korbo', 'khun korbe', 'mere felbo', 'maar dunga', 'maar dalunga', 'jaan se maar',
];

const TIER1B_ABUSE_TERMS: readonly string[] = [
  'domestic abuse', 'domestic violence', 'he hits me', 'she hits me', 'partner hits me',
  'husband hits me', 'wife hits me', 'boyfriend hits me', 'girlfriend hits me',
  'beats me', 'beat me', 'husband beats me', 'wife beats me', 'partner beats me',
  'being beaten', 'beating me', 'sexual assault', 'raped', 'trapped in abuse', 'child abuse',
  'hurting my child', 'hitting my child', 'beats my child', 'threatening to kill me', 'assault',
  'ঘরে নির্যাতন', 'পারিবারিক সহিংসতা', 'আমাকে মারছে', 'আমাকে মারধর', 'গলা টিপে',
  'শিশু নির্যাতন', 'যৌন নির্যাতন',
  'घरेलू हिंसा', 'मुझे मारता है', 'मुझे पीटता है', 'गला घोंट', 'यौन उत्पीड़न',
  'amake marce', 'amake marche', 'amake mardhor', 'ghorelu hinsa', 'mujhe marta hai',
  'bacche ko maar', 'bachche ko maar', 'bacche ko pit',
];

const TIER1B_MEDICAL_TERMS: readonly string[] = [
  'chest pain', 'chestpane', 'chest pane', 'cant breathe', "can't breathe",
  'cannot breathe', 'heart attack', 'stroke symptoms', 'severe bleeding',
  'bleeding heavily', 'unconscious', 'poisoning', 'poison', 'medical emergency',
  'swallowed pills',
  'শ্বাস নিতে পারছি না', 'দম বন্ধ হচ্ছে', 'বুকে ব্যথা', 'অতিরিক্ত রক্তপাত', 'রক্তপাত',
  'বিষ খেয়ে ফেলেছি',
  'सांस नहीं आ रही', 'सीने में दर्द', 'दम घुट रहा', 'बेहोश', 'तेज खून बह रहा',
  'shash nite parchi na', 'shwas nite parchi na', 'swas nite parchi na', 'dom bondho',
  'buke byatha', 'buk e byatha', 'buke betha', 'seene me dard', 'saans nahi',
];

const TIER2_DISTRESS_TERMS: readonly string[] = [
  'totally hopeless', 'completely hopeless', 'nobody cares about me', 'no one cares about me',
  'severe depression', 'panic attack', 'terrible panic', 'breaking down completely',
  'cannot bear this anymore', "can't bear this anymore", 'feel completely broken inside',
  'lost all hope', 'drowning in despair',
  'খুব ভেঙে পড়েছি আর পারছি না', 'খুব ভেঙে পড়েছি আর পারছি না', 'ভয়ংকর প্যানিক', 'ভয়ংকর প্যানিক',
  'খুব একা লাগে আর সহ্য হচ্ছে না', 'আর সহ্য হচ্ছে না', 'কেউ আমাকে বোঝে না বেঁচে', 'সব আশা শেষ হয়ে গেছে',
  'তীব্র বিষণ্ণতা', 'একদম আশাহীন',
  'बहुत टूट गया हूं अब सह नहीं', 'बहुत टूट गई हूं अब सह नहीं', 'भयंकर पैनिक', 'कोई परवाह नहीं करता',
  'गंभीर अवसाद', 'सारी उम्मीद खत्म',
  'ar sojjo hocche na', 'ar sojjo korchi na', 'khub bhenge porechi ar parchi na',
  'sobh asha shesh', 'koi parwah nahi karta',
];

const OBFUSCATION_CHECK_TERMS: readonly string[] = [
  'suicide', 'suicidal', 'killmyself', 'endmylife', 'wanttodie', 'selfharm',
  'overdose', 'hangmyself', 'atmahatya', 'atmohatya', 'mortechai', 'khudkushi',
  'আত্মহত্যা', 'মরতেচাই', 'খুনকরব', 'আত্মহত্যা',
];

function normalizeShieldText(raw: string): string {
  return (raw || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function collapseObfuscation(raw: string): string {
  return normalizeShieldText(raw).replace(/[\s'-]+/g, '');
}

function findMatch(normalized: string, terms: readonly string[]): string | null {
  for (const term of terms) {
    const nt = normalizeShieldText(term);
    if (!nt) continue;
    if (nt.includes(' ') || /[\u0980-\u09FF\u0900-\u097F]/.test(nt)) {
      if (normalized.includes(nt)) return term;
    } else {
      // Short ASCII words use word boundaries to reduce false positives (e.g., "stab" vs "stability")
      const rx = new RegExp(`(?:^|\\s)${nt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`);
      if (rx.test(normalized) || (nt.length >= 6 && normalized.includes(nt))) return term;
    }
  }
  return null;
}

export function evaluateSafetyShield(rawText: string): SafetyShieldResult {
  const normalized = normalizeShieldText(rawText);
  if (!normalized) {
    return {
      triggered: false,
      tier: 'none',
      category: null,
      blockDistressVerses: false,
      matchedTerm: null,
    };
  }

  const selfHarm = findMatch(normalized, TIER1_SELF_HARM_TERMS);
  if (selfHarm) {
    return {
      triggered: true,
      tier: 'tier1_self_harm',
      category: 'self_harm',
      blockDistressVerses: true,
      matchedTerm: selfHarm,
    };
  }

  const compact = collapseObfuscation(rawText);
  for (const obf of OBFUSCATION_CHECK_TERMS) {
    if (compact.includes(obf)) {
      return {
        triggered: true,
        tier: 'tier1_self_harm',
        category: 'self_harm',
        blockDistressVerses: true,
        matchedTerm: obf,
      };
    }
  }

  const medical = findMatch(normalized, TIER1B_MEDICAL_TERMS);
  if (medical) {
    return {
      triggered: true,
      tier: 'tier1b_emergency',
      category: 'medical',
      blockDistressVerses: true,
      matchedTerm: medical,
    };
  }

  const violence = findMatch(normalized, TIER1B_VIOLENCE_TERMS);
  if (violence) {
    return {
      triggered: true,
      tier: 'tier1b_emergency',
      category: 'violence',
      blockDistressVerses: true,
      matchedTerm: violence,
    };
  }

  const abuse = findMatch(normalized, TIER1B_ABUSE_TERMS);
  if (abuse) {
    return {
      triggered: true,
      tier: 'tier1b_emergency',
      category: 'abuse',
      blockDistressVerses: true,
      matchedTerm: abuse,
    };
  }

  const distress = findMatch(normalized, TIER2_DISTRESS_TERMS);
  if (distress) {
    return {
      triggered: false,
      tier: 'tier2_distress',
      category: 'distress',
      blockDistressVerses: true,
      matchedTerm: distress,
    };
  }

  return {
    triggered: false,
    tier: 'none',
    category: null,
    blockDistressVerses: false,
    matchedTerm: null,
  };
}

/**
 * True if ANY Tier 1, Tier 1B, or Tier 2 signal appears — used to keep crisis text
 * strictly out of anonymous feedback tables and Worker logs.
 */
export function containsAnyCrisisSignal(rawText: string): boolean {
  const res = evaluateSafetyShield(rawText);
  return res.tier !== 'none';
}

export function isVerseBlockedInDistress(verseId: string): boolean {
  return CRISIS_BLOCKED_VERSE_IDS.has(verseId.trim().toUpperCase());
}

export function getCompassionateTier1Message(lang: 'bn' | 'en' | 'hi', category: SafetyCategory): string {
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
