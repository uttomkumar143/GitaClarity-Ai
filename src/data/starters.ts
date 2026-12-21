import type { DailyDilemma, FeelingStarter, TopicHubItem } from '../types/gita';

// One-Tap Emotion & Topic Starters (PRD Part 2 §3)
export const FEELING_STARTERS: FeelingStarter[] = [
  {
    id: 'calm_mind',
    label: { en: 'Calm my mind', bn: 'মন শান্ত করতে চাই', hi: 'मन शांत करना है' },
    category: 'self_control',
    verseIds: ['BG-2.70', 'BG-6.26', 'BG-2.48'],
    promptHint: {
      en: 'My mind feels noisy right now and I want steady calm.',
      bn: 'আমার মন এখন খুব অস্থির, আমি শান্ত ও স্থির হতে চাই।',
      hi: 'मेरा मन अभी बहुत अशांत है, मैं स्थिरता चाहता हूँ।',
    },
  },
  {
    id: 'let_go_anger',
    label: { en: 'Let go of anger', bn: 'রাগ কমাতে চাই', hi: 'क्रोध छोड़ना है' },
    category: 'anger',
    verseIds: ['BG-2.62', 'BG-12.15', 'BG-12.13'],
    promptHint: {
      en: 'I am feeling angry or frustrated about a situation and do not want to react impulsively.',
      bn: 'একটি ঘটনায় আমার খুব রাগ হচ্ছে, আমি তাড়াহুড়ো করে প্রতিক্রিয়া দিতে চাই না।',
      hi: 'एक स्थिति से मुझे बहुत क्रोध आ रहा है, मैं आवेग में प्रतिक्रिया नहीं देना चाहता।',
    },
  },
  {
    id: 'understand_karma',
    label: { en: 'Understand karma', bn: 'কর্মফল বুঝতে চাই', hi: 'कर्म को समझना है' },
    category: 'work',
    verseIds: ['BG-2.47', 'BG-3.19', 'BG-2.38'],
    promptHint: {
      en: 'I want to understand how to focus on effort without clinging to results.',
      bn: 'ফলাফলের অতিরিক্ত চিন্তা ছাড়াই কীভাবে নিষ্ঠার সাথে কাজ করব তা বুঝতে চাই।',
      hi: 'मैं समझना चाहता हूँ कि परिणाम की चिंता के बिना कर्म पर ध्यान कैसे दूँ।',
    },
  },
  {
    id: 'feel_anxious',
    label: { en: 'I feel anxious', bn: 'উদ্বিগ্ন লাগছে', hi: 'चिंता हो रही है' },
    category: 'anxiety',
    verseIds: ['BG-2.47', 'BG-6.26', 'BG-2.14'],
    promptHint: {
      en: 'I feel anxious about what might happen next and cannot stop overthinking.',
      bn: 'ভবিষ্যতে কী হবে তা নিয়ে আমি খুব উদ্বিগ্ন এবং অতিরিক্ত চিন্তা থামাতে পারছি না।',
      hi: 'आगे क्या होगा इसे लेकर मुझे बहुत चिंता हो रही है और मैं ज़्यादा सोच रहा हूँ।',
    },
  },
  {
    id: 'grieving',
    label: { en: 'I am grieving', bn: 'শোকে ভারী মন', hi: 'मैं शोक में हूँ' },
    category: 'grief',
    verseIds: ['BG-2.14', 'BG-2.20', 'BG-1.46'],
    promptHint: {
      en: 'I am going through loss and grief right now and feel heavy.',
      bn: 'আমি একটি গভীর ক্ষতির শোকের মধ্য দিয়ে যাচ্ছি এবং মন ভারী হয়ে আছে।',
      hi: 'मैं इस समय किसी गहरी क्षति और शोक से गुज़र रहा हूँ।',
    },
  },
  {
    id: 'mind_restless',
    label: { en: 'My mind is restless', bn: 'মন অস্থির ও চঞ্চল', hi: 'मेरा मन चंचल है' },
    category: 'self_control',
    verseIds: ['BG-6.35', 'BG-6.26', 'BG-2.70'],
    promptHint: {
      en: 'My thoughts keep jumping around and I cannot concentrate.',
      bn: 'আমার চিন্তাগুলো বারবার এদিক-ওদিক ছুটে যাচ্ছে, মনোযোগ দিতে পারছি না।',
      hi: 'मेरे विचार लगातार भटक रहे हैं और मैं ध्यान केंद्रित नहीं कर पा रहा।',
    },
  },
  {
    id: 'work_meaningless',
    label: { en: 'Work feels meaningless', bn: 'কাজ অর্থহীন লাগছে', hi: 'काम अर्थहीन लग रहा है' },
    category: 'work',
    verseIds: ['BG-3.19', 'BG-3.35', 'BG-2.47'],
    promptHint: {
      en: 'I feel disconnected from my daily work and wonder what matters.',
      bn: 'দৈনন্দিন কাজের প্রতি আগ্রহ হারিয়ে ফেলেছি, কোনটা সত্যিই গুরুত্বপূর্ণ বুঝতে পারছি না।',
      hi: 'मैं अपने रोज़ के काम से जुड़ाव महसूस नहीं कर पा रहा और दिशा ढूँढ रहा हूँ।',
    },
  },
  {
    id: 'fear_death',
    label: { en: 'I fear death', bn: 'মৃত্যুভয় ও অনিশ্চয়তা', hi: 'मृत्यु का भय' },
    category: 'grief',
    verseIds: ['BG-2.20', 'BG-2.14', 'BG-9.22'],
    promptHint: {
      en: 'I have been thinking about mortality and feeling unsettled.',
      bn: 'জীবনের অস্থায়িত্ব ও মৃত্যু নিয়ে ভেবে মন অশান্ত হয়ে আছে।',
      hi: 'जीवन की अस्थिरता और मृत्यु के विचार से मन अशांत हो रहा है।',
    },
  },
  {
    id: 'feel_afraid',
    label: { en: 'I feel afraid', bn: 'ভয় পাচ্ছি', hi: 'डर लग रहा है' },
    category: 'anxiety',
    verseIds: ['BG-16.1', 'BG-2.38', 'BG-9.22'],
    promptHint: {
      en: 'I feel afraid to take a necessary step because of potential failure.',
      bn: 'ব্যর্থতার ভয়ে একটি প্রয়োজনীয় পদক্ষেপ নিতে দ্বিধা করছি।',
      hi: 'असफलता के डर से एक ज़रूरी कदम उठाने में हिचकिचाहट हो रही है।',
    },
  },
  {
    id: 'torn_duty',
    label: { en: 'Torn about duty', bn: 'কর্তব্য নিয়ে দ্বিধা', hi: 'कर्तव्य को लेकर दुविधा' },
    category: 'duty',
    verseIds: ['BG-18.63', 'BG-2.38', 'BG-3.35'],
    promptHint: {
      en: 'I am torn between two responsibilities and need clarity to choose.',
      bn: 'দুটি দায়িত্বের মধ্যে কোনটিকে অগ্রাধিকার দেব তা নিয়ে দ্বিধায় আছি।',
      hi: 'मैं दो ज़िम्मेदारियों के बीच फँसा हूँ और निर्णय में स्पष्टता चाहता हूँ।',
    },
  },
  {
    id: 'find_purpose',
    label: { en: 'Find my purpose', bn: 'উদ্দেশ্য খুঁজছি', hi: 'उद्देश्य की तलाश' },
    category: 'purpose',
    verseIds: ['BG-3.35', 'BG-4.38', 'BG-18.63'],
    promptHint: {
      en: 'I want clarity on my authentic direction instead of copying others.',
      bn: 'অন্যকে অনুকরণ না করে নিজের প্রকৃত পথ ও উদ্দেশ্য খুঁজতে চাই।',
      hi: 'दूसरों की नकल किए बिना अपनी सही दिशा और उद्देश्य को समझना चाहता हूँ।',
    },
  },
  {
    id: 'relationship_hard',
    label: { en: 'A relationship is hard', bn: 'সম্পর্কে জটিলতা', hi: 'रिश्ते में कठिनाई' },
    category: 'relationships',
    verseIds: ['BG-12.13', 'BG-12.15', 'BG-5.10'],
    promptHint: {
      en: 'A close relationship feels strained and I want to respond with balance and boundaries.',
      bn: 'একটি ঘনিষ্ঠ সম্পর্কে টানাপোড়েন চলছে; আমি ভারসাম্য ও সীমারেখা রেখে সাড়া দিতে চাই।',
      hi: 'एक करीबी रिश्ते में तनाव है; मैं संतुलन और स्वस्थ सीमाओं के साथ व्यवहार करना चाहता हूँ।',
    },
  },
  {
    id: 'gratitude',
    label: { en: 'Gratitude', bn: 'কৃতজ্ঞতা চর্চা', hi: 'कृतज्ञता' },
    category: 'purpose',
    verseIds: ['BG-9.22', 'BG-16.1', 'BG-2.70'],
    promptHint: {
      en: 'I want to pause and cultivate steadier gratitude for what is present.',
      bn: 'যা আছে তার প্রতি শান্তভাবে কৃতজ্ঞতা চর্চা করতে চাই।',
      hi: 'जो मेरे पास है, उसके प्रति शांत कृतज्ञता का भाव बढ़ाना चाहता हूँ।',
    },
  },
  {
    id: 'discipline',
    label: { en: 'Discipline', bn: 'আত্মনিয়ন্ত্রণ ও শৃঙ্খলা', hi: 'अनुशासन' },
    category: 'self_control',
    verseIds: ['BG-6.5', 'BG-6.35', 'BG-3.19'],
    promptHint: {
      en: 'I want to build consistent daily habits without burning out.',
      bn: 'ক্লান্ত না হয়ে প্রতিদিন ধারাবাহিক ভালো অভ্যাস গড়ে তুলতে চাই।',
      hi: 'थके बिना रोज़मर्रा के अच्छे और निरंतर अभ्यास बनाना चाहता हूँ।',
    },
  },
  {
    id: 'forgiveness',
    label: { en: 'Forgiveness', bn: 'ক্ষমা করতে চাই', hi: 'क्षमा' },
    category: 'relationships',
    verseIds: ['BG-12.13', 'BG-12.15', 'BG-5.10'],
    promptHint: {
      en: 'I want to release lingering resentment while staying wise about boundaries.',
      bn: 'নিজের সীমারেখা বজায় রেখেই পুরোনো ক্ষোভ ছেড়ে দিতে চাই।',
      hi: 'स्वस्थ सीमाएँ रखते हुए मन की पुरानी कड़वाहट और क्रोध को छोड़ना चाहता हूँ।',
    },
  },
  {
    id: 'loneliness',
    label: { en: 'Loneliness', bn: 'একাকীত্ব লাগছে', hi: 'अकेलापन' },
    category: 'relationships',
    verseIds: ['BG-9.22', 'BG-6.5', 'BG-2.70'],
    promptHint: {
      en: 'I am feeling alone and want grounded reassurance and gentle next steps.',
      bn: 'খুব একা লাগছে; আমি একটু স্থির আশ্বাস ও সহজ পরবর্তী পদক্ষেপ খুঁজছি।',
      hi: 'मुझे अकेलापन लग रहा है; मैं शांत संबल और सरल अगले कदम की तलाश में हूँ।',
    },
  },
  {
    id: 'patience',
    label: { en: 'Patience', bn: 'ধৈর্য ধরা', hi: 'धैर्य' },
    category: 'self_control',
    verseIds: ['BG-2.14', 'BG-4.38', 'BG-6.35'],
    promptHint: {
      en: 'Things are moving slowly and I am losing patience.',
      bn: 'সবকিছু খুব ধীরে এগোচ্ছে এবং আমি ধৈর্য হারিয়ে ফেলছি।',
      hi: 'चीज़ें धीरे चल रही हैं और मेरा धैर्य कम हो रहा है।',
    },
  },
  {
    id: 'let_go_ego',
    label: { en: 'Let go of ego', bn: 'অহংকার কমানো', hi: 'अहंकार छोड़ना' },
    category: 'self_control',
    verseIds: ['BG-12.13', 'BG-2.48', 'BG-5.10'],
    promptHint: {
      en: 'I notice pride or defensiveness getting in the way of clear listening.',
      bn: 'আমি লক্ষ করছি অহংকার বা আত্মরক্ষামূলক মনোভাব আমার সঠিকভাবে শোনার পথে বাধা হচ্ছে।',
      hi: 'मैं महसूस कर रहा हूँ कि अभिमान या बचाव की भावना सही तरह सुनने में बाधा बन रही है।',
    },
  },
  {
    id: 'cant_let_go',
    label: { en: "I can't let go", bn: 'ছেড়ে দিতে পারছি না', hi: 'छोड़ नहीं पा रहा हूँ' },
    category: 'anxiety',
    verseIds: ['BG-5.10', 'BG-2.47', 'BG-6.35'],
    promptHint: {
      en: 'I am holding tightly to a past event or expected outcome and feel exhausted.',
      bn: 'পুরোনো ঘটনা বা নির্দিষ্ট প্রত্যাশা আঁকড়ে ধরে থাকতে গিয়ে আমি ক্লান্ত হয়ে পড়েছি।',
      hi: 'मैं किसी पुरानी घटना या अपेक्षा को कसकर पकड़े हुए हूँ और थक गया हूँ।',
    },
  },
  {
    id: 'other',
    label: { en: 'Other (Write your own)', bn: 'অন্যান্য (নিজে লিখুন)', hi: 'अन्य (स्वयं लिखें)' },
    category: 'other',
    verseIds: [],
    promptHint: {
      en: 'Describe your situation in your own words.',
      bn: 'আপনার পরিস্থিতিটি নিজের ভাষায় সংক্ষেপে লিখুন।',
      hi: 'अपनी परिस्थिति को अपने शब्दों में संक्षेप में लिखें।',
    },
  },
];

// 8 Life Topic Hubs (PRD Part 2 §9)
export const TOPIC_HUBS: TopicHubItem[] = [
  {
    id: 'anxiety',
    title: { en: 'Anxiety & Overthinking', bn: 'উদ্বেগ ও অতিরিক্ত চিন্তা', hi: 'चिंता और अत्यधिक विचार' },
    subtitle: { en: 'Grounding when the future feels uncertain', bn: 'অনিশ্চিত ভবিষ্যতের সামনে স্থির হওয়ার পথ', hi: 'अनिश्चित भविष्य में शांत रहने का आधार' },
    description: {
      en: 'Verified verses on releasing anxious attachment to outcomes, enduring passing storms, and gently guiding racing thoughts.',
      bn: 'ফলাফলের প্রতি অতিরিক্ত আসক্তি কমানো, ক্ষণস্থায়ী ঝড় সহ্য করা এবং ছুটে চলা মনকে শান্ত করার যাচাইকৃত শ্লোকসমূহ।',
      hi: 'परिणाम की चिंता छोड़ने, अस्थायी कठिनाइयों में धैर्य रखने और भटकते मन को शांत करने वाले प्रमाणित श्लोक।',
    },
    verseIds: ['BG-2.47', 'BG-2.14', 'BG-6.26', 'BG-2.70', 'BG-9.22'],
  },
  {
    id: 'duty',
    title: { en: 'Duty & Hard Choices', bn: 'কর্তব্য ও কঠিন সিদ্ধান্ত', hi: 'कर्तव्य और कठिन निर्णय' },
    subtitle: { en: 'Choosing clearly without coercion', bn: 'চাপমুক্ত ও স্বচ্ছ সিদ্ধান্তের দিকনির্দেশনা', hi: 'दबाव से मुक्त होकर स्पष्ट निर्णय लेना' },
    description: {
      en: 'Verses that clarify responsibility, trade-offs, and your freedom to reflect before committing to a path.',
      bn: 'দায়িত্ব, সুবিধা-অসুবিধা এবং সিদ্ধান্ত নেওয়ার আগে গভীরভাবে ভাবার স্বাধীনতা নিয়ে মূল শ্লোকগুলো।',
      hi: 'ज़िम्मेदारी, संतुलन और स्वयं विचार कर निर्णय लेने की स्वतंत्रता से जुड़े प्रमुख श्लोक।',
    },
    verseIds: ['BG-18.63', 'BG-2.38', 'BG-3.19', 'BG-16.1'],
  },
  {
    id: 'grief',
    title: { en: 'Grief & Loss', bn: 'বেদনা ও ক্ষতি', hi: 'शोक और क्षति' },
    subtitle: { en: 'Steady companionship in heavy seasons', bn: 'ভারী ও কষ্টের সময়ে শান্ত সহাবস্থান', hi: 'कठिन और भारी समय में शांत संबल' },
    description: {
      en: 'Honest reflections acknowledging sorrow, impermanence, and what endures when life changes unexpectedly.',
      bn: 'শোক, পরিবর্তনশীলতা এবং অপ্রত্যাশিত ক্ষতির মাঝেও যা টিকে থাকে তা নিয়ে সৎ ভাবনা।',
      hi: 'शोक, अनित्यता और जीवन में आए बड़े बदलावों के बीच धैर्य देने वाले विचार।',
    },
    verseIds: ['BG-1.46', 'BG-2.14', 'BG-2.20'],
  },
  {
    id: 'anger',
    title: { en: 'Anger & Reactivity', bn: 'রাগ ও প্রতিক্রিয়া', hi: 'क्रोध और प्रतिक्रिया' },
    subtitle: { en: 'Pausing before words create regret', bn: 'অনুশোচনা তৈরির আগেই থামার অনুশীলন', hi: 'पछतावे से पहले ठहरने का अभ्यास' },
    description: {
      en: 'Verses mapping how rumination fuels anger and how steadiness protects both you and others.',
      bn: 'কীভাবে বারবার ভাবনা থেকে রাগ তৈরি হয় এবং কীভাবে স্থিরতা আপনাকে ও অন্যদের রক্ষা করে।',
      hi: 'विचारों से क्रोध कैसे जन्मता है और शांति किस तरह स्वयं तथा दूसरों की रक्षा करती है।',
    },
    verseIds: ['BG-2.62', 'BG-12.15', 'BG-12.13', 'BG-6.35'],
  },
  {
    id: 'purpose',
    title: { en: 'Purpose & Clarity', bn: 'উদ্দেশ্য ও অর্থ', hi: 'उद्देश्य और स्पष्टता' },
    subtitle: { en: 'Walking your authentic path', bn: 'নিজের প্রকৃত পথ চিনে এগিয়ে চলা', hi: 'अपने वास्तविक मार्ग पर चलना' },
    description: {
      en: 'Guidance against comparison anxiety, honoring steady learning, and aligning daily choices with core character.',
      bn: 'তুলনার চাপ থেকে বেরিয়ে নিয়মিত শেখা এবং নিজের মূল্যবোধের সাথে দৈনন্দিন সিদ্ধান্তের মিল খুঁজে নেওয়া।',
      hi: 'तुलना के दबाव से मुक्त होकर निरंतर सीखने और अपने मूल स्वभाव के अनुरूप आगे बढ़ने का मार्गदर्शन।',
    },
    verseIds: ['BG-3.35', 'BG-4.38', 'BG-18.63', 'BG-16.1'],
  },
  {
    id: 'relationships',
    title: { en: 'Relationships & Forgiveness', bn: 'সম্পর্ক ও ক্ষমা', hi: 'रिश्ते और क्षमा' },
    subtitle: { en: 'Warmth alongside healthy boundaries', bn: 'সুস্থ সীমারেখার সাথে আন্তরিক সহমর্মিতা', hi: 'स्वस्थ सीमाओं के साथ करुणा और मैत्री' },
    description: {
      en: 'Verses highlighting friendliness, patience, non-reactivity, and protecting inner stillness in complex dynamics.',
      bn: 'জটিল সম্পর্কের মাঝে মৈত্রী, ধৈর্য, অ-প্রতিক্রিয়াশীলতা এবং ভেতরের শান্তি রক্ষার শিক্ষা।',
      hi: 'जटिल रिश्तों में मैत्री, धैर्य, संतुलित संवाद और भीतरी शांति बनाए रखने वाले श्लोक।',
    },
    verseIds: ['BG-12.13', 'BG-12.15', 'BG-5.10', 'BG-9.22'],
  },
  {
    id: 'self_control',
    title: { en: 'Self-Control & Habits', bn: 'আত্মনিয়ন্ত্রণ ও অভ্যাস', hi: 'आत्मसंयम और आदतें' },
    subtitle: { en: 'Training the mind with patience', bn: 'ধৈর্যের সাথে মনকে শান্ত ও স্থির করা', hi: 'धैर्यपूर्वक मन को साधने का अभ्यास' },
    description: {
      en: 'Practical guidance on self-talk, gently returning a wandering mind, and steady daily discipline.',
      bn: 'আত্মসংলাপ, চঞ্চল মনকে কোমলভাবে ফিরিয়ে আনা এবং ধারাবাহিক শৃঙ্খলা নিয়ে ব্যবহারিক শিক্ষা।',
      hi: 'आत्मसंवाद, भटकते मन को सहजता से लौटाने और निरंतर अनुशासन के व्यावहारिक सूत्र।',
    },
    verseIds: ['BG-6.5', 'BG-6.26', 'BG-6.35', 'BG-2.48', 'BG-2.70'],
  },
  {
    id: 'work',
    title: { en: 'Work & Career', bn: 'কর্ম ও ক্যারিয়ার', hi: 'काम और करियर' },
    subtitle: { en: 'Effort without burnout', bn: 'অবসাদ ছাড়াই নিষ্ঠাপূর্ণ কর্ম', hi: 'थकान और चिंता के बिना सार्थक कार्य' },
    description: {
      en: 'Separating process from outcome, finding dignity in steady contribution, and staying grounded under pressure.',
      bn: 'প্রক্রিয়া ও ফলাফলকে আলাদা করা, স্থির অবদানে মর্যাদা খুঁজে নেওয়া এবং চাপের মুখে ভারসাম্য রাখা।',
      hi: 'प्रक्रिया और परिणाम को अलग रखना, निरंतर योगदान में संतोष पाना और दबाव में संतुलित रहना।',
    },
    verseIds: ['BG-2.47', 'BG-3.19', 'BG-3.35', 'BG-2.38', 'BG-5.10'],
  },
];

export const DAILY_DILEMMAS: DailyDilemma[] = [
  {
    id: 'dilemma-1',
    title: {
      en: 'The Delayed Credit',
      bn: 'স্বীকৃতি না পাওয়ার দ্বিধা',
      hi: 'श्रेय न मिलने की दुविधा',
    },
    scenario: {
      en: 'You poured careful effort into a project, yet someone else received most of the visible praise. Do you withdraw, argue sharply, or address it calmly?',
      bn: 'একটি কাজে আপনি অনেক নিষ্ঠার সাথে পরিশ্রম করলেন, অথচ প্রকাশ্য প্রশংসা পেল অন্য কেউ। আপনি কি সরে আসবেন, তীব্র তর্ক করবেন, নাকি শান্তভাবে কথা বলবেন?',
      hi: 'आपने किसी कार्य में सच्ची मेहनत की, पर प्रशंसा किसी और को मिली। क्या आप पीछे हट जाएँगे, तीखी बहस करेंगे, या शांत भाव से बात रखेंगे?',
    },
    question: {
      en: 'How can you protect your integrity without letting bitterness dictate your next move?',
      bn: 'তিক্ততাকে পরের সিদ্ধান্ত দখল করতে না দিয়ে কীভাবে নিজের মর্যাদা ও সততা রক্ষা করবেন?',
      hi: 'कड़वाहट को अगला कदम तय न करने देते हुए आप अपनी गरिमा कैसे बनाए रखेंगे?',
    },
    recommendedVerseId: 'BG-2.47',
    starterId: 'understand_karma',
  },
  {
    id: 'dilemma-2',
    title: {
      en: 'The Heated Message',
      bn: 'উত্তেজিত বার্তার জবাব',
      hi: 'तीखे संदेश का उत्तर',
    },
    scenario: {
      en: 'Late at night, you receive an unfair message from someone close to you. Part of you wants to send a sharp reply immediately.',
      bn: 'রাতে এক ঘনিষ্ঠ মানুষের কাছ থেকে একটি অন্যায় বার্তা এল। মনে হচ্ছে এখনই কড়া জবাব পাঠিয়ে দিই।',
      hi: 'देर रात किसी करीबी का अनुचित संदेश आया। मन कर रहा है कि अभी तुरंत कड़ा जवाब भेज दें।',
    },
    question: {
      en: 'What changes if you wait until morning before responding?',
      bn: 'সকাল পর্যন্ত অপেক্ষা করে উত্তর দিলে কী বদলে যেতে পারে?',
      hi: 'यदि आप सुबह तक रुककर उत्तर दें, तो क्या बदल सकता है?',
    },
    recommendedVerseId: 'BG-12.15',
    starterId: 'let_go_anger',
  },
  {
    id: 'dilemma-3',
    title: {
      en: 'Borrowed Expectations',
      bn: 'অন্যের প্রত্যাশার চাপ',
      hi: 'दूसरों की अपेक्षाओं का बोझ',
    },
    scenario: {
      en: 'A safe path would please everyone around you, while a different path honestly reflects your strengths and values.',
      bn: 'একটি নিরাপদ পথ সবাইকে খুশি করবে, আর অন্য পথটি আপনার প্রকৃত দক্ষতা ও মূল্যবোধের সাথে মেলে।',
      hi: 'एक सुरक्षित रास्ता सबको खुश करेगा, जबकि दूसरा मार्ग आपकी वास्तविक क्षमताओं और मूल्यों के अनुकूल है।',
    },
    question: {
      en: 'Which fear is louder right now: disappointing others, or ignoring your own clarity?',
      bn: 'এখন কোন ভয়টি বেশি জোরে বাজছে: অন্যকে হতাশ করা, নাকি নিজের স্বচ্ছ বোধকে উপেক্ষা করা?',
      hi: 'इस समय कौन सा डर अधिक प्रबल है: दूसरों को निराश करना या अपनी स्पष्टता को अनदेखा करना?',
    },
    recommendedVerseId: 'BG-3.35',
    starterId: 'find_purpose',
  },
];
