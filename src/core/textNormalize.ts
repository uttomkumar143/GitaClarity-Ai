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

export function normalizeBnNukta(raw: string): string {
  return (raw || '').normalize('NFC');
}

/**
 * Search-only phonetic & common spelling variant normalization (NEVER alters canonical display text).
 * Normalizes real-world BN / Banglish / HI / EN variants before matching factual/knowledge triggers.
 */
export function normalizePhoneticVariants(raw: string): string {
  let s = normalizeQueryText(normalizeBnNukta(raw));
  if (!s) return '';
  s = s
    // Shri variants
    .replace(/(^|\s)(?:শ্রি|স্রি|শ্রী)\s*/g, '$1শ্রী')
    .replace(/(^|\s)श्री\s*/g, '$1শ্রী')
    .replace(/\b(?:shri|sri|sree|shree)\s+/g, 'শ্রী')
    // Krishna variants
    .replace(/(?:কৃষ্ঞ|কৃষ্ণো|কিশ্ন|কৃষ্ণ|कृष्ण)/g, 'কৃষ্ণ')
    .replace(/\b(?:krishno|krisna|krishna|krsna|kanha)\b/g, 'কৃষ্ণ')
    // Fuse শ্রীকৃষ্ণ cleanly for consistent matching
    .replace(/শ্রী\s*কৃষ্ণ/g, 'শ্রীকৃষ্ণ')
    // Avatar variants
    .replace(/(?:আবতার|অবতাৰ|অবতার|अवतार)/g, 'অবতার')
    .replace(/\b(?:avatar|avtaar|avtar|incarnation)\b/g, 'অবতার')
    // Mahabharat vs Gita compound phrases (must run BEFORE single-word gita replacement; both orders!)
    .replace(/\bmahabharat(?:a)?\s+(?:ar|aur|and|o|vs)\s+(?:gita|gitar|geeta|geetar|গীতা)\b/g, 'মহাভারত ও গীতা')
    .replace(/\b(?:gita|gitar|geeta|geetar|গীতা)\s+(?:ar|aur|and|o|vs)\s+mahabharat(?:a)?\b/g, 'মহাভারত ও গীতা')
    .replace(/(?:गीता|গীতা|গিতা)\s+(?:और|एवं|व|ও|আর|বনাম)\s+(?:महाभारत|মহাভারত)/g, 'মহাভারত ও গীতা')
    .replace(/(?:महाभारत|মহাভারত)\s+(?:और|एवं|व|ও|আর|বনাম)\s+(?:गीता|গীতা|গিতা)/g, 'মহাভারত ও গীতা')
    .replace(/(?:महाभारत)/g, 'মহাভারত')
    // Gita variants
    .replace(/(?:গিতা|গীতা|गीता)/g, 'গীতা')
    .replace(/\b(?:gita|gitar|geeta|geetar)\b/g, 'গীতা')
    // Common real-world BN phonetic / typing variants (search-only)
    .replace(/(?:ভবিস্যৎ|ভবিষৎ)/g, 'ভবিষ্যৎ')
    .replace(/(^|\s)খুভ(?=\s|$)/g, '$1খুব')
    .replace(/দুশ্চন্তা/g, 'দুশ্চিন্তা')
    .replace(/হচ্চে/g, 'হচ্ছে')
    .replace(/থাকচে/g, 'থাকছে')
    .replace(/করচি/g, 'করছি')
    .replace(/গেচে/g, 'গেছে')
    .replace(/আসচে/g, 'আসছে')
    .replace(/কীবহবে/g, 'কীভাবে')
    .replace(/কন্ট্রল/g, 'কন্ট্রোল')
    .replace(/(?:পরিক্ষায়|পরিক্ষায়)/g, 'পরীক্ষায়')
    .replace(/পরিক্ষা/g, 'পরীক্ষা')
    .replace(/আত্মবিশাস/g, 'আত্মবিশ্বাস')
    .replace(/(^|\s)শ্লক(?=\s|$)/g, '$1শ্লোক')
    .replace(/(^|\s)অরথ(?=\s|$)/g, '$1অর্থ')
    .replace(/(?:স্থিতপ্রগ্গ|স্থিতপ্রগ্য|स्थितप्रग्य)/g, 'স্থিতপ্রজ্ঞ')
    .replace(/মানুশের/g, 'মানুষের')
    .replace(/(^|\s)লক্ষন(?=\s|$)/g, '$1লক্ষণ')
    .replace(/কৃষ্ণর/g, 'কৃষ্ণের')
    // Common real-world HI phonetic / typing variants (search-only)
    .replace(/भविश्य/g, 'भविष्य')
    .replace(/बहूत/g, 'बहुत')
    .replace(/कन्टरोल/g, 'कंट्रोल')
    .replace(/अधाय/g, 'अध्याय')
    .replace(/पढाइ/g, 'पढ़ाई')
    .replace(/(^|\s)नहि(?=\s|$)/g, '$1नहीं')
    .replace(/(^|\s)नही(?=\s|$)/g, '$1नहीं')
    .replace(/(^|\s)करू(?=\s|$)/g, '$1करूं')
    .replace(/गुस्से/g, 'गुस्सा')
    // Banglish / Hinglish / BN student & study variants (search-only)
    .replace(/(?:পরা\s*লেখাই|পড়া\s*লেখাই|পরালেখা|পড়া\s*শুনা|পড়াশুনা|পড়াশোনায়|পড়াশোনা|পড়ালেখায়)/g, 'পড়ালেখা')
    .replace(/\b(?:poralekha|pora\s+lekha|porasuna|pora\s+suna|porasona|padhai|parhai)\b/g, 'পড়ালেখা')
    // Emotional pain / suffering normalization (separate from death/bereavement)
    .replace(/(?:অনেক\s+কষ্টে\s+আছি|খুব\s+কষ্টে\s+আছি|কষ্টে\s+আছি|খুব\s+কষ্ট\s+হচ্ছে|অনেক\s+কষ্ট\s+হচ্ছে)/g, 'অনেক কষ্টে আছি')
    .replace(/\b(?:koste\s+achi|koshte\s+achi|onek\s+kosto|khub\s+koshto|khub\s+kosto)\b/g, 'অনেক কষ্টে আছি')
    // Banglish / Hinglish factual & everyday vocabulary
    .replace(/\b(?:baba\s+ma|baba\s+maar|ma\s+baba|mata\s+pita|pita\s+mata)\b/g, 'পিতা মাতা')
    .replace(/\b(?:oddhay|odhyay|adhyaya|adhyay)\b/g, 'অধ্যায়')
    .replace(/\b(?:shlok|slok|shloka|sloka)\b/g, 'শ্লোক')
    .replace(/\b(?:koyta|koyti|koto\s+gulo|kotogulo|kitne|kitni)\b/g, 'কয়টি')
    .replace(/\b(?:jonmo|janm|janma)\s+(?:kha|kaha|kahan|kothay)\b/g, 'জন্ম কোথায়')
    .replace(/\b(?:jonmo|janm|janma)\b/g, 'জন্ম')
    .replace(/\b(?:kothay|kaha|kahan)\b/g, 'কোথায়')
    .replace(/\b(?:mahabharat|mahabharata)\b/g, 'মহাভারত')
    .replace(/\b(?:parthokko|parthokya|fark|frk)\b/g, 'পার্থক্য')
    .replace(/\b(?:konsa|kon\s+sa|kaun\s+se|kaun\s+sa)\b/g, 'কোন')
    .replace(/\b(?:yug|yuga)\b/g, 'যুগ')
    .replace(/\b(?:kisne\s+sunai|kisne\s+kaha|kisne\s+bola)\b/g, 'কে বলেছিলেন')
    .replace(/\b(?:srishri|shri\s+shri)\b/g, 'শ্রী')
    .replace(/\b(?:chakkri)\b/g, 'chakri')
    .replace(/\b(?:tenshon)\b/g, 'tension')
    .replace(/\b(?:hochche)\b/g, 'hocche')
    .replace(/\b(?:frnd)\b/g, 'friend')
    .replace(/\b(?:amk)\b/g, 'amake')
    .replace(/\b(?:bhut)\b/g, 'bahut')
    .replace(/\b(?:rhi)\b/g, 'rahi')
    // "108 sacred names" / Ashtottara Shatanama variants (search-only)
    .replace(/(?:একশো\s*আট|একশ\s*আট|১০৮\s*টি|১০৮\s*টা|108\s*ta|108\s*ti)/g, '108')
    .replace(/(?:অষ্টোত্তর\s*শতনাম|অষ্টোত্তর|শতনাম|अष्टोत्तर\s*शतनाम|अष्टोत्तर|शतनाम)/g, '108 নাম')
    .replace(/\b(?:ashtottara\s*shatanama|ashtottara|shatanama)\b/g, '108 নাম')
    .replace(/(?:नाम|नामावली)/g, 'নাম')
    .replace(/\b(?:nam|name|names|naam|naame)\b/g, 'নাম')
    // "how many / which ordinal" (কত তম / কতো তম / koto tomo -> কততম)
    .replace(/(?:কতো|কত)\s+তম/g, 'কততম')
    .replace(/\b(?:koto\s+tomo|kototomo|koto\s+no|koto\s+number)\b/g, 'কততম')
    .replace(/(^|\s)কতো(?=\s|$)/g, '$1কত')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

/**
 * Detects factual/encyclopedic questions (who/when/where/which/how many/ordinal/price/height/age/capital)
 * while excluding emotional/action dilemmas ("কী করব", "ki korbo", "how do I handle").
 */
export function isFactualQuestion(raw: string): boolean {
  const cleanRaw = normalizeBnNukta(raw);
  const s = normalizeQueryText(cleanRaw);
  const low = cleanRaw.toLowerCase();
  if (!s) return false;
  // Do NOT classify personal distress, guilt, conflict, or action-seeking dilemmas as factual trivia
  if (/(কী করব|কি করব|কীভাবে সামলাব|কীভাবে শান্ত|how do i|what should i do|ki korbo|kya karu|kya karun|mon kharap|breakup|stress|anxiety|fear|grief|anger|angry|hurt|fail|lonely|guilt|regret|shame|insult|argue|fight|toxic|burnout|depress|exhaust|overwhelm|embarrass|confus|dilemma|stuck|reject|divorce|betray|kharap|jhogra|opoman|thak|bahas|pareshan|udash|tension|pressure|ভয়|ভয়|কষ্ট|দুঃখ|রাগ|ব্যর্থ|চিন্তা|অবসন্ন|একা|অপরাধবোধ|পছতাওয়া|লজ্জা|অপমান|অবিচার|হতাশ|বিষণ্ণ|অস্থির|तनाव|शांति कैसे|डर|दुख|क्रोध|गुस्स|असफल|आलस्य|पछतावा|शर्म|नाराज|अपमान|अकेला|थक|बहस|झगड़ा|झगडा|उलझन|পুনর্জন্ম|पुनर्जन्म)/.test(low)) {
    return false;
  }
  if (/(১০৮|108|१०८|একশো আট|অষ্টোত্তর|শতনাম|ashtottara|shatanama)/.test(low) && /(নাম|nam|name|names|নামাবলি|नामावली|अष्टोत्तर|शतनाम|অষ্টোত্তর|শতনাম)/.test(low)) {
    return true;
  }
  if (/(কততম|কত তম|কয়টি|কয়টি|কতগুলো|কতজন|কত জন|দাম কত|বয়স|উচ্চতা|কোথায়|কোথায়|কখন|জন্মস্থান|জন্মগ্রহণ|কবে জন্মে|কোথায় জন্মে|মৃত্যু কবে|বাবার নাম|মায়ের নাম|মায়ের নাম|পিতা-মাতা|পিতা ও মাতা|পিতা কে|মাতা কে|বাবা কে|মা কে|বক্তা কে|রচয়িতা|লেখক|কোন যুগে|কোন স্থানে|কে ছিলেন|কে ছিল|কার ছেলে|কার পুত্র|কোন শ্লোকে|উল্লেখ কোথায়|উল্লেখ কোথায়)/.test(low)) {
    return true;
  }
  if (/(?:^|\s)(?:কত|কতো|কটি|কয়টা|কয়টা)(?:\s|$)/.test(s)) {
    return true;
  }
  if (/(कौन से|कितने|कितनी|उम्र|ऊंचाई|कहाँ|कब|जन्मस्थान|जन्म कब|जन्म कहाँ|जन्म हुआ|कब जन्मे|कहाँ जन्मे|माता-पिता|माता पिता|पिता कौन|माता कौन|पिता का नाम|माता का नाम|कौन थे|कौन था|कौन थी|किसने|कौन सा|कीमत|दाम|राजधानी|किस श्लोक में|उल्लेख कहाँ)/.test(low)) {
    return true;
  }
  if (/\b(which avatar|what avatar|how many|how tall|how old|height of|age of|weight of|capital of|prime minister|president of|who invented|population of|who spoke|who wrote|who narrated|where was|when was|whose son|who are|birthplace|parents of|which yuga|which era|price of|cost of|koto tomo|kototomo|koto gulo|kotogulo|koyti|koyta|kothay|kokhon|kar chele|baba ma|mata pita|kaun se|kaun tha|kaun thi|kitne|kitni|jonmo|janm|kisne|sunai|height)\b/.test(s) || /\b(?:where is .+ mentioned|which verse .+ mention(?:s|ed)?)\b/.test(s)) {
    return true;
  }
  return false;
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

const PROTECTED_HI_STEMS = new Set<string>([
  'गीता', 'माता', 'पिता', 'सकता', 'सकती', 'सकते', 'चाहता', 'चाहती', 'चाहते',
  'कर्ता', 'दाता', 'चिंता', 'समता', 'ममता', 'एकता', 'क्षमता', 'सफलता', 'असफलता',
  'सरलता', 'स्थिरता', 'नम्रता', 'कृतज्ञता', 'सत्यता', 'पवित्रता', 'गुस्सा', 'गुस्से',
  'कैसे', 'जैसे', 'ऐसे', 'लेकर', 'देकर', 'पाकर', 'होकर', 'आकर', 'जाकर',
  'करना', 'जीना', 'होना', 'जाना', 'आना', 'लेना', 'देना', 'सहना', 'रहना',
]);

const PROTECTED_BN_STEMS = new Set<string>([
  'গীতা', 'মাতা', 'পিতা', 'চিন্তা', 'সমতা', 'মমতা', 'একতা', 'ক্ষমতা', 'সফলতা', 'অসফলতা',
  'সরলতা', 'স্থিরতা', 'নম্রতা', 'কৃতজ্ঞতা', 'সত্যতা', 'সততা', 'অভিজ্ঞতা', 'চেষ্টা', 'কষ্টে',
]);

export function stemToken(token: string): string {
  if (token.length <= 2) return token;

  // ASCII English light stemming (protect -ous/-is/-us/-ss adjectives & nouns)
  if (/^[a-z]+$/.test(token)) {
    if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
    if (token.length > 4 && token.endsWith('ies')) return token.slice(0, -3) + 'y';
    if (token.length > 5 && token.endsWith('ment')) return token.slice(0, -4);
    if (token.length > 5 && token.endsWith('ness')) return token.slice(0, -4);
    if (token.length > 4 && token.endsWith('tion')) return token.slice(0, -3);
    if (token.length > 4 && token.endsWith('ed')) return token.slice(0, -2);
    if (token.length > 4 && token.endsWith('es')) return token.slice(0, -2);
    if (
      token.length > 3 &&
      token.endsWith('s') &&
      !token.endsWith('ss') &&
      !token.endsWith('ous') &&
      !token.endsWith('us') &&
      !token.endsWith('is')
    ) {
      return token.slice(0, -1);
    }
    return token;
  }

  // Gentle Bengali suffix stripping (preserving root meaning)
  if (/[\u0980-\u09FF]/.test(token) && token.length >= 4) {
    if (PROTECTED_BN_STEMS.has(token)) return token;
    const bnSuffixes = ['গুলোর', 'গুলো', 'গুলির', 'দেরকে', 'ভাবে', 'ভাবেই', 'থেকে', 'তেও', 'েরই', 'েরও', 'দের', 'কে', 'রে', 'তে', 'ের', 'য়', 'ই', 'ও'];
    for (const sfx of bnSuffixes) {
      if (token.endsWith(sfx) && token.length - sfx.length >= 2) {
        return token.slice(0, -sfx.length);
      }
    }
    return token;
  }

  // Gentle Devanagari suffix stripping (protect common roots like गीता/माता/पिता/गुस्से/लेकर)
  if (/[\u0900-\u097F]/.test(token) && token.length >= 4) {
    if (token === 'गुस्से') return 'गुस्सा';
    if (PROTECTED_HI_STEMS.has(token)) return token;
    const hiSuffixes = ['ताओं', 'ियों', 'ों', 'ियां', 'िए', 'कर', 'ता', 'ती', 'ते', 'ना', 'नी', 'ने', 'का', 'की', 'के', 'को', 'से', 'में'];
    for (const sfx of hiSuffixes) {
      if (token.endsWith(sfx) && token.length - sfx.length >= 3) {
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

/**
 * Bounded Damerau-Levenshtein distance (treats adjacent transpositions like lonley/lonely as distance 1).
 * Returns maxDist + 1 when distance exceeds maxDist.
 */
export function damerauLevenshtein(a: string, b: string, maxDist = 2): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  if (la === 0) return lb <= maxDist ? lb : maxDist + 1;
  if (lb === 0) return la <= maxDist ? la : maxDist + 1;

  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array<number>(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[la][lb];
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

function splitClauses(raw: string): string[] {
  const clean = normalizeBnNukta(raw).toLowerCase();
  return clean
    .split(/(?:[,;।!?—–.\n]+|\s+(?:কিন্তু|তবে|তবুও|শুধু|বরং|but|yet|however|though|although|only|just|whereas|par|per|kintu|tobuo|lekin|magar|bas|लेकिन|परंतु|मगर|सिर्फ|बस)\s+)/i)
    .map((c) => c.trim())
    .filter(Boolean);
}

/**
 * Clause-scoped negation/inability detection across BN, EN, HI, Banglish, and Hinglish
 * so queries like "আমি মন শান্ত রাখতে পারছি না" never invert intent AND
 * "আমার ভয় নেই, আমি কৃতজ্ঞ ও শান্ত" never false-triggers cannotCalmMind.
 */
export function detectNegations(raw: string): {
  hasNegation: boolean;
  cannotCalmMind: boolean;
  noFear: boolean;
  cannotFocus: boolean;
  cannotSleep: boolean;
  cannotForgive: boolean;
  noMotivation: boolean;
  notAngry: boolean;
  notJealous: boolean;
  notQuitting: boolean;
  noRevenge: boolean;
} {
  const s = normalizeQueryText(raw);
  const rawLower = normalizeBnNukta(raw).toLowerCase();
  const clauses = splitClauses(raw);

  const clauseNegRx =
    /\b(cant|can't|cannot|not able|unable|don't|dont|won't|wont|never|not|no|nahi|nhi|parchi na|parina|hocche na|hobe na|asche na|aseni|bose na|bosche na|chai na|nei|noi|mat)\b|(পারছি না|পারি না|হচ্ছে না|হয় না|হয় না|আসছে না|মন মানছে না|নেই|নই|নয়|নয়|না|চাই না|নহি|নাহি|नहीं|नहि|नही|नहीं हो रहा|नहीं आती|नहीं आ रहा|नहीं लग रहा|पा रहा|पा रही)/i;

  const hasNegation = clauseNegRx.test(rawLower) || clauseNegRx.test(s);

  const calmFailRx =
    /(?:মন|মনটা|শান্ত|স্থির)\s*(?:\S+\s+){0,3}(?:রাখতে\s+পারছি\s+না|করতে\s+পারছি\s+না|পারছি\s+না|হচ্ছে\s+না|হয়\s+না|হয়\s+না|থাকছে\s+না|পাচ্ছি\s+না|नहीं\s+हो\s+रहा|नहीं\s+रख\s+पा|नहीं\s+रह\s+पा)|(?:can'?t|cannot|unable\s+to|not\s+able\s+to)\s+(?:\S+\s+){0,2}(?:calm|steady|quiet|peace)|(?:calm|peace|shanto|sthir|shant)\s+(?:\S+\s+){0,2}(?:pacchi\s+na|hocche\s+na|hobe\s+na|parchi\s+na|nahi\s+ho|nahi\s+mil)/i;

  const cannotCalmMind = clauses.some((cl) => calmFailRx.test(cl));

  const noFear =
    /(ভয় পাচ্ছি না|ভয় পাচ্ছি না|ভয় নেই|ভয় নেই|ডর নেই|দুশ্চিন্তা নেই|চিন্তা নেই|টেনশন নেই|भय नहीं|डर नहीं|डर नही|चिंता नहीं|आतंक नहीं|no fear|not afraid|not scared|not anxious|no anxiety|not worried|don'?t feel anxious|bhoy pabo na|bhoy nei|dar nahi|darr nahi|tension nahi)/i.test(rawLower);

  const cannotFocus = clauses.some(
    (cl) =>
      clauseNegRx.test(cl) &&
      (/(মনোযোগ|একাগ্র|ধ্যান|পড়াশোনায়|পড়ালেখায়|মন বসে|মন বসছে|মন বসাতে|पढ़ाई में मन|ध्यान|एकाग्र)/i.test(cl) ||
        /\b(focus|concentrate|meditate|study|dhyan|mon bose|mon bosche)\b/i.test(cl))
  );

  const cannotSleep = clauses.some(
    (cl) =>
      clauseNegRx.test(cl) &&
      (/(ঘুম|निंद|नींद)/i.test(cl) || /\b(sleep|ghum|neend)\b/i.test(cl))
  );

  const cannotForgive = clauses.some(
    (cl) =>
      clauseNegRx.test(cl) &&
      (/(ক্ষমা|माफ|माफ़|क्षमा)/i.test(cl) || /\b(forgive|khoma|maaf)\b/i.test(cl))
  );

  const noMotivation = clauses.some(
    (cl) =>
      clauseNegRx.test(cl) &&
      (/(উৎসাহ|ইচ্ছা|আগ্রহ|प्रेरणा|उत्साह)/i.test(cl) || /\b(motivation|energy|iccha|utsah)\b/i.test(cl))
  );

  const notAngry =
    /(রাগী নই|রাগ নেই|রাগ করছি না|রাগ হয়নি|রাগ হয়নি|রাগ নয়|ক্রোধ নেই|not angry|not mad|not furious|don'?t feel angry|no anger|गुस्सा नहीं|गुस्सा नही|क्रोध नहीं|raag nei|raagi noi|gussa nahi)/i.test(rawLower);

  const notJealous =
    /(হিংসা করি না|হিংসা নেই|ঈর্ষা করি না|ঈর্ষা নেই|not jealous|not envious|no jealousy|no envy|ईर्ष्या नहीं|ईर्ष्या नही|जलन नहीं|hingsha kori na|jalan nahi)/i.test(rawLower);

  const notQuitting =
    /(ছাড়তে চাই না|ছাড়তে চাই না|কাজ ছাড়ব না|don'?t want to quit|don'?t want to abandon|not giving up|not quitting|छोड़ना नहीं चाहता|छोड़ना नहीं चाहती|chharte chai na)/i.test(rawLower);

  const noRevenge =
    /(প্রতিশোধ নিতে চাই না|প্রতিশোধ চাই না|বদলা নিতে চাই না|don'?t want revenge|not seeking revenge|no revenge|बदला नहीं लेना|प्रतिशोध नहीं|protishodh nite chai na)/i.test(rawLower);

  return {
    hasNegation,
    cannotCalmMind,
    noFear,
    cannotFocus,
    cannotSleep,
    cannotForgive,
    noMotivation,
    notAngry,
    notJealous,
    notQuitting,
    noRevenge,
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
