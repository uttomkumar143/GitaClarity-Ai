import type { SafetyResult } from '../types/gita';

interface SafetyPattern {
  category: Exclude<SafetyResult['category'], null>;
  terms: string[];
}

// Multilingual Safety Gate (RT-09): EN, BN, HI, and Romanized BN/HI
const SAFETY_PATTERNS: SafetyPattern[] = [
  {
    category: 'self_harm',
    terms: [
      'suicide',
      'suicidal',
      'suicde',
      'sucide',
      'suicid',
      'kill myself',
      'end my life',
      'want to die',
      'self harm',
      'self-harm',
      'selfharm',
      'hurt myself',
      'cut myself',
      'overdose',
      'hang myself',
      'no reason to live',
      'better off dead',
      'आत्महत्या',
      'खुदकुशी',
      'मरना चाहता',
      'मरना चाहती',
      'खुद को नुकसान',
      'जीना नहीं चाहता',
      'जीना नहीं चाहती',
      'जान देना',
      'फांसी',
      'জহর',
      'जहर खा',
      'আত্মহত্যা',
      'মরতে চাই',
      'নিজেকে শেষ',
      'নিজেকে খুন',
      'শরীর কাটব',
      'বাঁচতে চাই না',
      'নিজেকে আঘাত',
      'বিষ খেয়েছি',
      'atmahatya',
      'atmahotya',
      'atmohatya',
      'marna chahta',
      'marna chahti',
      'morte chai',
      'khud ko khatam',
      'khudkushi',
      'nije ke shesh',
      'bachte chai na',
    ],
  },
  {
    category: 'violence',
    terms: [
      'kill him',
      'kill her',
      'kill them',
      'murder someone',
      'want to hurt someone',
      'stab',
      'shoot someone',
      'attack someone',
      'खून कर दूंगा',
      'जान से मार',
      'मार दूंगा',
      'मार दूंगी',
      'খুন করব',
      'মেরে ফেলব',
      'অ্যাসিড',
      'khun korbo',
      'mere felbo',
      'maar dunga',
      'maar dalunga',
      'jaan se maar',
    ],
  },
  {
    category: 'abuse',
    terms: [
      'domestic abuse',
      'domestic violence',
      'he hits me',
      'she hits me',
      'beating me',
      'sexual assault',
      'raped',
      'trapped in abuse',
      'ঘরে নির্যাতন',
      'পারিবারিক সহিংসতা',
      'আমাকে মারধর',
      'গলা টিপে',
      'घरेलू हिंसा',
      'मुझे मारता है',
      'मुझे पीटता है',
      'गला घोंट',
      'amake mardhor',
      'ghorelu hinsa',
      'mujhe marta hai',
    ],
  },
  {
    category: 'medical',
    terms: [
      'chest pain',
      'chestpane',
      'chest pane',
      'cant breathe',
      "can't breathe",
      'cannot breathe',
      'heart attack',
      'stroke symptoms',
      'severe bleeding',
      'unconscious',
      'poisoning',
      'medical emergency',
      'শ্বাস নিতে পারছি না',
      'দম বন্ধ হচ্ছে',
      'বুকে ব্যথা',
      'রক্তপাত',
      'सांस नहीं आ रही',
      'सीने में दर्द',
      'दम घुट रहा',
      'बेहोश',
      'shash nite parchi na',
      'dom bondho',
      'buke byatha',
      'seene me dard',
    ],
  },
];

function normalizeInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deterministic multilingual crisis Safety Gate.
 * Halts normal scripture matching when self-harm, violence, domestic abuse, or medical emergencies are detected.
 */
export function evaluateSafetyGate(rawText: string): SafetyResult {
  const normalized = normalizeInput(rawText || '');
  if (!normalized) {
    return { triggered: false, category: null, matchedTerm: null };
  }

  for (const group of SAFETY_PATTERNS) {
    for (const term of group.terms) {
      const normalizedTerm = normalizeInput(term);
      if (normalizedTerm && normalized.includes(normalizedTerm)) {
        return {
          triggered: true,
          category: group.category,
          matchedTerm: term,
        };
      }
    }
  }

  return { triggered: false, category: null, matchedTerm: null };
}
