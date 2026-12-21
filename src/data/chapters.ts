import type { ChapterMeta } from '../types/gita';

// Traditional 700-verse edition chapter counts (sum = 700 exact)
export const EDITION_ID = 'standard-700' as const;
export const EDITION_TOTAL_VERSES = 700;
export const CORPUS_VERSION = '2026.12.v7';

export const CHAPTERS: ChapterMeta[] = [
  {
    number: 1,
    verseCount: 47,
    sanskritName: 'अर्जुनविषादयोग',
    title: {
      en: 'Arjuna’s Dilemma',
      bn: 'অর্জুনের বিষাদ ও দ্বিধা',
      hi: 'अर्जुन विषाद योग',
    },
    summary: {
      en: 'Standing between two armies, Arjuna experiences grief, overwhelm, and moral hesitation before action.',
      bn: 'দুই পক্ষের মাঝখানে দাঁড়িয়ে অর্জুনের মনে শোক, অস্থিরতা এবং কর্তব্য নিয়ে গভীর দ্বিধা জাগে।',
      hi: 'दोनों सेनाओं के मध्य खड़े होकर अर्जुन शोक, व्याकुलता और कर्तव्य के द्वंद्व का अनुभव करते हैं।',
    },
  },
  {
    number: 2,
    verseCount: 72,
    sanskritName: 'साङ्ख्ययोग',
    title: {
      en: 'The Yoga of Clarity',
      bn: 'সাংখ্যযোগ ও স্থিতপ্রজ্ঞতা',
      hi: 'सांख्य योग',
    },
    summary: {
      en: 'Foundational counsel on equanimity, steady wisdom, and focusing on effort rather than anxious attachment to outcomes.',
      bn: 'স্থির বুদ্ধি, সমতা এবং ফলাফলের প্রতি অতিরিক্ত আসক্তি ছাড়াই নিজস্ব কর্তব্য পালনের মূল শিক্ষা।',
      hi: 'समत्व, स्थिर बुद्धि और परिणाम की चिंता से मुक्त होकर अपने कर्तव्य में स्थित रहने की आधारभूत शिक्षा।',
    },
  },
  {
    number: 3,
    verseCount: 43,
    sanskritName: 'कर्मयोग',
    title: {
      en: 'The Path of Action',
      bn: 'কর্মযোগ ও নিষ্ঠা',
      hi: 'कर्म योग',
    },
    summary: {
      en: 'Why responsible action matters, how to overcome restlessness, and the discipline of acting for the common good.',
      bn: 'দায়িত্বশীল কর্মের গুরুত্ব, অস্থিরতা জয় এবং লোককল্যাণে নিজস্ব ভূমিকা পালনের দিকনির্দেশনা।',
      hi: 'जिम्मेदार कर्म का महत्व, चंचलता पर संयम और लोकहित में अपनी भूमिका निभाने का मार्ग।',
    },
  },
  {
    number: 4,
    verseCount: 42,
    sanskritName: 'ज्ञानकर्मसंन्यासयोग',
    title: {
      en: 'Knowledge & Action',
      bn: 'জ্ঞান ও কর্মের সমন্বয়',
      hi: 'ज्ञान कर्म संन्यास योग',
    },
    summary: {
      en: 'Aligning understanding with everyday conduct so work becomes thoughtful, grounded, and free from ego.',
      bn: 'প্রজ্ঞার সাথে দৈনন্দিন কাজকে যুক্ত করা, যাতে কর্ম হয় সচেতন, স্থির এবং অহংকারমুক্ত।',
      hi: 'समझ और दैनिक व्यवहार का मेल, जिससे कर्म सचेत, संतुलित और अहंकार से मुक्त हो।',
    },
  },
  {
    number: 5,
    verseCount: 29,
    sanskritName: 'कर्मसंन्यासयोग',
    title: {
      en: 'Inner Renunciation',
      bn: 'কর্মসংন্যাস ও মানসিক শান্তি',
      hi: 'कर्म संन्यास योग',
    },
    summary: {
      en: 'Finding stillness inside active life by releasing rigid attachment while continuing to act with care.',
      bn: 'কাজের ভেতরে থেকেও মানসিক আসক্তি ছেড়ে অন্তরের শান্তি ও সমতা বজায় রাখার শিক্ষা।',
      hi: 'सक्रिय जीवन में रहते हुए भी अनावश्यक आसक्ति छोड़कर भीतर की शांति बनाए रखना।',
    },
  },
  {
    number: 6,
    verseCount: 47,
    sanskritName: 'ध्यानयोग',
    title: {
      en: 'The Steady Mind',
      bn: 'ধ্যানযোগ ও মনঃসংযোগ',
      hi: 'ध्यान योग',
    },
    summary: {
      en: 'Practical guidance on self-discipline, training a restless mind through steady practice, and balanced living.',
      bn: 'আত্মসংযম, নিয়মিত অভ্যাস ও বৈরাগ্যের মাধ্যমে চঞ্চল মনকে শান্ত ও স্থির করার ব্যবহারিক পথ।',
      hi: 'आत्मसंयम, निरंतर अभ्यास और संतुलित जीवनशैली द्वारा चंचल मन को शांत करने का व्यावहारिक मार्गदर्शन।',
    },
  },
  {
    number: 7,
    verseCount: 30,
    sanskritName: 'ज्ञानविज्ञानयोग',
    title: {
      en: 'Wisdom & Insight',
      bn: 'জ্ঞান ও বিজ্ঞানযোগ',
      hi: 'ज्ञान विज्ञान योग',
    },
    summary: {
      en: 'Seeing beyond surface appearances to cultivate grounded discernment, humility, and gratitude.',
      bn: 'বাইরের কোলাহলের ভেতর গভীর বোধ, বিনয় ও কৃতজ্ঞতা গড়ে তোলার দৃষ্টিভঙ্গি।',
      hi: 'सतही दिखावे से परे जाकर गहरी समझ, विनम्रता और कृतज्ञता विकसित करने की दृष्टि।',
    },
  },
  {
    number: 8,
    verseCount: 28,
    sanskritName: 'अक्षरब्रह्मयोग',
    title: {
      en: 'Continuity & Perspective',
      bn: 'অক্ষরব্রহ্মযোগ ও ধৈর্য',
      hi: 'अक्षर ब्रह्म योग',
    },
    summary: {
      en: 'Reflections on impermanence, long-term perspective, and what endures when circumstances shift.',
      bn: 'পরিবর্তনশীল সময়ে স্থির দৃষ্টিভঙ্গি এবং যা চিরন্তন তার প্রতি সচেতন থাকার অনুশীলন।',
      hi: 'परिवर्तनशील परिस्थितियों में दीर्घकालिक दृष्टि और स्थायी मूल्यों के प्रति सजगता।',
    },
  },
  {
    number: 9,
    verseCount: 34,
    sanskritName: 'राजविद्याराजगुह्ययोग',
    title: {
      en: 'Sincere Devotion',
      bn: 'রাজবিদ্যা ও সরল নিষ্ঠা',
      hi: 'राजविद्या राजगुह्य योग',
    },
    summary: {
      en: 'How sincerity, simplicity, and heartfelt intention outweigh outward display or perfectionism.',
      bn: 'বাইরের আড়ম্বরের বদলে সরলতা, আন্তরিকতা ও সৎ উদ্দেশ্যই প্রকৃত শক্তির উৎস।',
      hi: 'बाहरी प्रदर्शन की बजाय सरलता, ईमानदारी और सच्ची भावना का महत्व।',
    },
  },
  {
    number: 10,
    verseCount: 42,
    sanskritName: 'विभूतियोग',
    title: {
      en: 'Awe & Gratitude',
      bn: 'বিভূতিযোগ ও বিস্ময়বোধ',
      hi: 'विभूति योग',
    },
    summary: {
      en: 'Recognizing excellence, beauty, and quiet strength in ordinary life to deepen gratitude and humility.',
      bn: 'জীবনের সাধারণ মুহূর্তে সৌন্দর্য, শ্রেষ্ঠত্ব ও শক্তির প্রকাশ চিনে কৃতজ্ঞতা বাড়ানো।',
      hi: 'सामान्य जीवन में सौंदर्य, उत्कृष्टता और शक्ति को पहचानकर कृतज्ञता और विनम्रता बढ़ाना।',
    },
  },
  {
    number: 11,
    verseCount: 55,
    sanskritName: 'विश्वरूपदर्शनयोग',
    title: {
      en: 'The Wider View',
      bn: 'বিশ্বরূপদর্শন ও পরিপ্রেক্ষিত',
      hi: 'विश्वरूप दर्शन योग',
    },
    summary: {
      en: 'Stepping back from personal fear to perceive the vast scale of time, change, and interdependence.',
      bn: 'ব্যক্তিগত ভয় থেকে একটু সরে এসে সময়, পরিবর্তন ও পরস্পরনির্ভরতার বৃহৎ চিত্র দেখা।',
      hi: 'व्यक्तिगत भय से ऊपर उठकर समय, परिवर्तन और परस्पर निर्भरता का व्यापक रूप देखना।',
    },
  },
  {
    number: 12,
    verseCount: 20,
    sanskritName: 'भक्तियोग',
    title: {
      en: 'Heart & Compassion',
      bn: 'ভক্তিযোগ ও সহমর্মিতা',
      hi: 'भक्ति योग',
    },
    summary: {
      en: 'Qualities of a calm, compassionate person: friendliness, forgiveness, patience, and freedom from envy.',
      bn: 'মৈত্রী, ক্ষমা, ধৈর্য, সমতা ও ঈর্ষামুক্ত হৃদয়ের অনুশীলন।',
      hi: 'मैत्री, क्षमा, धैर्य, समता और ईर्ष्या से मुक्त शांत हृदय के गुण।',
    },
  },
  {
    number: 13,
    verseCount: 34,
    sanskritName: 'क्षेत्रक्षेत्रज्ञविभागयोग',
    title: {
      en: 'Observer & Field',
      bn: 'ক্ষেত্র ও ক্ষেত্রজ্ঞ',
      hi: 'क्षेत्र क्षेत्रज्ञ विभाग योग',
    },
    summary: {
      en: 'Distinguishing passing emotions and circumstances from the steady awareness that observes them.',
      bn: 'ক্ষণস্থায়ী অনুভূতি ও পরিস্থিতি থেকে নিজেকে আলাদা করে সাক্ষী হিসেবে দেখার চর্চা।',
      hi: 'अस्थायी भावनाओं और परिस्थितियों को देखने वाली शांत चेतना को पहचानने का अभ्यास।',
    },
  },
  {
    number: 14,
    verseCount: 27,
    sanskritName: 'गुणत्रयविभागयोग',
    title: {
      en: 'Three Qualities of Mind',
      bn: 'গুণত্রয় ও মানসিক ভারসাম্য',
      hi: 'गुणत्रय विभाग योग',
    },
    summary: {
      en: 'Understanding clarity (sattva), restlessness (rajas), and heaviness (tamas) to navigate mood shifts wisely.',
      bn: 'সত্ত্ব (স্বচ্ছতা), রজঃ (অস্থিরতা) ও তমঃ (জড়তা) বুঝে নিজের মানসিক অবস্থা সামলানো।',
      hi: 'सत्त्व (स्पष्टता), रजस (चंचलता) और तमस (जड़ता) को समझकर मानसिक संतुलन साधना।',
    },
  },
  {
    number: 15,
    verseCount: 20,
    sanskritName: 'पुरुषोत्तमयोग',
    title: {
      en: 'Rooted Discernment',
      bn: 'পুরুষোত্তমযোগ ও মূলবোধ',
      hi: 'पुरुषोत्तम योग',
    },
    summary: {
      en: 'Using discernment to disentangle habitual attachments and stay anchored in enduring truth.',
      bn: 'অভ্যাসগত আসক্তি থেকে বেরিয়ে স্থির সত্য ও প্রজ্ঞায় প্রতিষ্ঠিত হওয়া।',
      hi: 'आदतन आसक्तियों से ऊपर उठकर स्थायी सत्य और विवेक में स्थित होना।',
    },
  },
  {
    number: 16,
    verseCount: 24,
    sanskritName: 'दैवासुरसम्पद्विभागयोग',
    title: {
      en: 'Character & Restraint',
      bn: 'সদ্গুণ ও আত্মনিয়ন্ত্রণ',
      hi: 'दैवासुर सम्पद् विभाग योग',
    },
    summary: {
      en: 'Contrasting fearlessness, gentleness, and honesty against unchecked anger, greed, and pride.',
      bn: 'অভয়, সততা ও কোমলতার সাথে ক্রোধ, লোভ ও অহংকারের পার্থক্য উপলব্ধি করা।',
      hi: 'निर्भयता, सरलता और ईमानदारी की तुलना अनियंत्रित क्रोध, लोभ और अहंकार से करना।',
    },
  },
  {
    number: 17,
    verseCount: 28,
    sanskritName: 'श्रद्धात्रयविभागयोग',
    title: {
      en: 'Speech, Habit & Care',
      bn: 'বাক্য, অভ্যাস ও শ্রদ্ধা',
      hi: 'श्रद्धात्रय विभाग योग',
    },
    summary: {
      en: 'Everyday disciplines of truthful, kind speech, balanced nourishment, and giving without expectation.',
      bn: 'সত্য ও প্রিয় বাক্য, সুষম জীবনযাপন এবং প্রত্যাশামুক্ত দানের দৈনন্দিন চর্চা।',
      hi: 'सत्य और प्रिय वाणी, संतुलित जीवन तथा निस्वार्थ सहयोग के दैनिक अभ्यास।',
    },
  },
  {
    number: 18,
    verseCount: 78,
    sanskritName: 'मोक्षसंन्यासयोग',
    title: {
      en: 'Synthesis & Freedom',
      bn: 'মোক্ষসংন্যাস ও স্বচ্ছ সিদ্ধান্ত',
      hi: 'मोक्ष संन्यास योग',
    },
    summary: {
      en: 'The closing synthesis: reflect carefully on what you have heard, then choose your own path deliberately.',
      bn: 'সমগ্র সংবাদের সারসংক্ষেপ: গভীরভাবে চিন্তা করে নিজের বিবেচনায় সঠিক পথ বেছে নেওয়ার স্বাধীনতা।',
      hi: 'संपूर्ण संवाद का सार: गंभीरता से विचार करने के बाद अपने विवेक से स्वतंत्र निर्णय लेना।',
    },
  },
];

export const TOTAL_CHAPTER_VERSES = CHAPTERS.reduce((sum, ch) => sum + ch.verseCount, 0);
