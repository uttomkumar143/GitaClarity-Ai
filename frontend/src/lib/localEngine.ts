import { getDilemmaForDate } from './dilemmas';
import { shlokasByCategory, SHLOKAS, getShloka } from './shlokas';
import type {
  AdviceResult,
  CategoryId,
  InnerMirror,
  Lang,
  Localized,
  PerspectiveId,
  Shloka,
  VisualThemeKey,
  Warning,
} from './types';
import { hashString, pickIndex, uid } from './utils';

/**
 * Local-first demo engine.
 *
 * Deterministic: the same (category, situation) always yields the same verse and
 * the same plan — so the UI feels like a real system, not random noise.
 * It only ever selects from SHLOKAS, mirroring the worker's zero-hallucination rule.
 */

const KEYWORDS: Record<CategoryId, string[]> = {
  indecision: ['decide', 'decision', 'choose', 'choice', 'stuck', 'confused', 'options', 'which', 'paralysis', 'সিদ্ধান্ত', 'দ্বিধা', 'বেছে', 'কোনটা'],
  anger: ['angry', 'anger', 'furious', 'rage', 'irritated', 'snapped', 'yell', 'hate', 'ক্রোধ', 'রাগ', 'বিরক্ত', 'চেঁচিয়ে'],
  fear: ['fear', 'afraid', 'scared', 'anxious', 'anxiety', 'worry', 'panic', 'death', 'loss', 'ভয়', 'ভীত', 'উদ্বেগ', 'চিন্তা'],
  relationship: ['relationship', 'partner', 'friend', 'family', 'marriage', 'breakup', 'betray', 'trust', 'mother', 'father', 'সম্পর্ক', 'বন্ধু', 'পরিবার', 'বিয়ে', 'ভালোবাসা'],
  focus: ['focus', 'distract', 'procrastinate', 'phone', 'attention', 'discipline', 'sleep', 'মনোযোগ', 'মobiles', 'মোবাইল', 'মন বসে না'],
  career: ['career', 'job', 'work', 'boss', 'promotion', 'salary', 'business', 'quit', 'কাজ', 'চাকরি', 'ক্যারিয়ার', 'বেতন'],
};

function detectCategory(text: string): CategoryId {
  const lower = text.toLowerCase();
  let best: CategoryId = 'indecision';
  let bestScore = 0;
  (Object.keys(KEYWORDS) as CategoryId[]).forEach((cat) => {
    const score = KEYWORDS[cat].reduce(
      (acc, kw) => acc + (lower.includes(kw.toLowerCase()) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  });
  return best;
}

function chooseShloka(category: CategoryId, situation: string, chainedCategory?: CategoryId): Shloka {
  const effective = chainedCategory ?? (situation.trim().length < 8 ? category : detectCategory(situation));
  const pool = shlokasByCategory(effective);
  const source = pool.length ? pool : SHLOKAS;
  return source[hashString(`${effective}:${situation.trim().toLowerCase()}`) % source.length];
}

const EGO_TEMPLATES: Record<CategoryId, { ego: Localized; fear: Localized }[]> = {
  indecision: [
    {
      ego: {
        en: 'The ego is demanding certainty before it will move — a way of staying safely in control.',
        bn: 'অহংকার নিশ্চিন্ত হয়ে ওঠার আগে নড়তে চায় না — এটি নিয়ন্ত্রণে থাকার এক নিরাপদ কৌশল।',
      },
      fear: {
        en: 'A quiet fear that the wrong choice will prove something bad about you.',
        bn: 'একটি নীরব ভয় — ভুল পছন্দ প্রমাণ করবে তুমি অযোগ্য।',
      },
    },
    {
      ego: {
        en: 'The ego prefers a perfect plan it can admire over an imperfect step it must live with.',
        bn: 'অহংকার নিখুঁত পরিকল্পনা দেখতে ভালোবাসে, কিন্তু অসম্পূর্ণ পদক্ষেপ নিতে ভয় পায়।',
      },
      fear: {
        en: 'Fear of being seen to not know — so you keep the question open.',
        bn: 'না জানা ধরা পড়ার ভয় — তাই প্রশ্নটি খোলা রাখো।',
      },
    },
  ],
  anger: [
    {
      ego: {
        en: 'The ego has decided being right matters more than being in relationship.',
        bn: 'অহংকার ঠিক করে ফেলেছে সঠিক থাকা সম্পর্কের চেয়ে জরুরি।',
      },
      fear: {
        en: 'Fear that if you soften, you will be taken again — so the flame guards you.',
        bn: 'ভয় যে নরম হলে আবার ঠকে যাবে — তাই আগুন তোমাকে পাহারা দেয়।',
      },
    },
    {
      ego: {
        en: 'The ego is using a just grievance as permission for an unjust reaction.',
        bn: 'অহংকার ন্যায্য অভিযোগকে অসংগত প্রতিক্রিয়ার অনুমতি বানাচ্ছে।',
      },
      fear: {
        en: 'Beneath the heat: fear of being humiliated or unseen.',
        bn: 'তাপের নিচে: অপমানিত বা দেখা না পাওয়ার ভয়।',
      },
    },
  ],
  fear: [
    {
      ego: {
        en: 'The ego is rehearsing catastrophes as if worrying were a form of control.',
        bn: 'অহংকার দুঃস্বপ্নের মহড়া দিচ্ছে, যেন চিন্তা করাই নিয়ন্ত্রণ।',
      },
      fear: {
        en: 'Fear of loss — of status, safety, or a version of life you have loved.',
        bn: 'হারানোর ভয় — সম্মান, নিরাপত্তা, বা ভালোবাসার জীবনের এক সংস্করণ।',
      },
    },
    {
      ego: {
        en: 'The ego is trying to buy safety with endless preparation.',
        bn: 'অহংকার অন্তহীন প্রস্তুতিতে নিরাপত্তা কেনার চেষ্টা করছে।',
      },
      fear: {
        en: 'Fear that the unknown has already won.',
        bn: 'ভয় যে অজানাটি ইতিমধ্যেই জিতে গেছে।',
      },
    },
  ],
  relationship: [
    {
      ego: {
        en: 'The ego is collecting evidence of being wronged rather than looking at its own contribution.',
        bn: 'অহংকার নিজের ভুল না দেখে ক্ষতির প্রমাণ জমা করছে।',
      },
      fear: {
        en: 'Fear of being abandoned or replaced if you are fully honest.',
        bn: 'সম্পূর্ণ সৎ হলে পরিত্যক্ত বা প্রতিস্থাপিত হওয়ার ভয়।',
      },
    },
    {
      ego: {
        en: 'The ego wants love without the risk of vulnerability.',
        bn: 'অহংকার নিজেকে বিপদে ফেলার ঝুঁকি ছাড়াই ভালোবাসা চায়।',
      },
      fear: {
        en: 'Fear that the other person’s behavior is a verdict on your worth.',
        bn: 'ভয় যে অন্যের আচরণই তোমার মূল্যের রায়।',
      },
    },
  ],
  focus: [
    {
      ego: {
        en: 'The ego is using distraction as a way to avoid the discomfort of beginning.',
        bn: 'অহংকার শুরু করার অস্বস্তি এড়াতে বিভ্রান্তি ব্যবহার করছে।',
      },
      fear: {
        en: 'Fear that focused effort will reveal the limits of your talent.',
        bn: 'ভয় যে মনোযোগী চেষ্টা দেখাবে প্রতিভার সীমা কোথায়।',
      },
    },
    {
      ego: {
        en: 'The ego wants the identity of someone disciplined without the daily cost of it.',
        bn: 'অহংকার অনুশাসিত মানুষের পরিচয় চায়, কিন্তু দৈনিক দাম দিতে নারাজ।',
      },
      fear: {
        en: 'Fear of missing out on the comfort the mind loves.',
        bn: 'মনের প্রিয় আরাম হারানোর ভয়।',
      },
    },
  ],
  career: [
    {
      ego: {
        en: 'The ego is measuring your life against someone else’s visible success.',
        bn: 'অহংকার তোমার জীবনকে অন্যের দৃশ্যমান সাফল্যে মাপছে।',
      },
      fear: {
        en: 'Fear that your actual worth is less than your title.',
        bn: 'ভয় যে তোমার প্রকৃত মূল্য পদবির চেয়ে কম।',
      },
    },
    {
      ego: {
        en: 'The ego wants the fruit of the work without surrendering to the work.',
        bn: 'অহংকার কাজের ফলের দিকে তাকিয়ে কাজে সমর্পণ করতে ভয় পাচ্ছে।',
      },
      fear: {
        en: 'Fear that effort without guaranteed reward is wasted.',
        bn: 'ভয় যে নিশ্চিত ফলের আশা ছাড়া শ্রম নষ্ট।',
      },
    },
  ],
};

const STEP_TEMPLATES: Record<CategoryId, { en: string; bn: string }[]> = {
  indecision: [
    { en: 'Write both options on paper with the worst realistic outcome under each.', bn: 'দুটো বিকল্প কাগজে লেখো, প্রতিটির নিচে বাস্তবসম্মত সবচেয়ে খারাপ ফলাফল।' },
    { en: 'Set a 24-hour clock; decide by this time tomorrow even if imperfectly.', bn: '২৪ ঘণ্টার ঘড়ি ধরো; কাল এই সময়ের মধ্যে অসম্পূর্ণ হলেও সিদ্ধান্ত নাও।' },
    { en: 'Tell one person your decision out loud so it becomes real.', bn: 'একজনকে নিজের সিদ্ধান্ত জোরে বলো, যাতে তা বাস্তব হয়।' },
  ],
  anger: [
    { en: 'Before replying today, take six slow breaths and name the feeling silently.', bn: 'আজ উত্তর দেওয়ার আগে ছয়টি ধীর শ্বাস নাও, নীরবে অনুভূতির নাম দাও।' },
    { en: 'Write the angry message in your notes; do not send it for 24 hours.', bn: 'রাগের বার্তা নোটে লেখো; ২৪ ঘণ্টা পাঠাবে না।' },
    { en: 'Do one physical release — ten minutes of walking — then reassess.', bn: 'শারীরিক মুক্তি নাও — দশ মিনিট হাঁটো — তারপর আবার ভাবো।' },
  ],
  fear: [
    { en: 'Write the exact feared outcome, then write what you would actually do if it happened.', bn: 'সুনির্দিষ্ট ভয়ের ফলাফল লেখো, তারপর যদি ঘটেই যায় তবে কী করবে তাও লেখো।' },
    { en: 'Do one small act that fear has been postponing.', bn: 'ভয় যে ছোট কাজটি পিছিয়ে দিচ্ছে, সেটি করো।' },
    { en: 'Spend five minutes on what is still within your control today.', bn: 'আজ যা এখনো তোমার নিয়ন্ত্রণে, তা নিয়ে পাঁচ মিনিট ভাবো।' },
  ],
  relationship: [
    { en: 'Write what you need in one non-blaming sentence and deliver it calmly.', bn: 'অভিযোগ ছাড়া এক বাক্যে কী দরকার লেখো, শান্তভাবে বলো।' },
    { en: 'Ask the other person one genuine question instead of defending.', bn: 'নিজেকে রক্ষা না করে অন্যকে একটি আন্তরিক প্রশ্ন করো।' },
    { en: 'List your own contribution to the friction before the next conversation.', bn: 'পরের কথোপকথনের আগে ঘর্ষণে নিজের অবদান তালিকাভুক্ত করো।' },
  ],
  focus: [
    { en: 'Set a 25-minute timer and work on one task with the phone in another room.', bn: '২৫ মিনিটের টাইমার দাও, ফোন অন্য ঘরে রেখে একটি কাজ করো।' },
    { en: 'Remove the single largest distraction from your workspace today.', bn: 'আজ কর্মক্ষেত্র থেকে সবচেয়ে বড় বিভ্রান্তিটি সরাও।' },
    { en: 'Write the very next physical action, not the whole project.', bn: 'পুরো প্রকল্প নয়, পরের শারীরিক পদক্ষেপটি লেখো।' },
  ],
  career: [
    { en: 'Spend 30 focused minutes on the one task that actually moves your work.', bn: 'যে কাজটি সত্যিই তোমার কাজ এগিয়ে নেয়, তাতে ৩০ মিনিট মনোযোগ দাও।' },
    { en: 'Write your role’s real duty and compare it to how you spent today.', bn: 'তোমার ভূমিকার প্রকৃত কর্তব্য লেখো, আজ কীভাবে কেটেছে তার সঙ্গে মেলাও।' },
    { en: 'Take one action on the effort you control; leave the outcome aside for a week.', bn: 'যে চেষ্টা তোমার হাতে, তার একটি পদক্ষেপ নাও; ফল এক সপ্তাহ ভুলে থাকো।' },
  ],
};

const WARNINGS: Record<CategoryId, Warning[]> = {
  indecision: [
    { title: { en: 'Beware of endless analysis', bn: 'অন্তহীন বিশ্লেষণ থেকে সাবধান' }, body: { en: 'Research becomes avoidance when it never ends. Set a deadline and honour it.', bn: 'গবেষণা যখন শেষ হয় না, তখন তা এড়ানোর নাম হয়ে যায়। সময়সীমা ঠিক করো, মানো।' } },
  ],
  anger: [
    { title: { en: 'Anger can feel righteous and still cause harm', bn: 'ক্রোধ ন্যায্য লাগতে পারে, তবু ক্ষতি করে' }, body: { en: 'The intensity of a feeling is not evidence of its correctness. Delay, then decide.', bn: 'অনুভূতির তীব্রতা তার সঠিকতার প্রমাণ নয়। দেরি করো, তারপর সিদ্ধান্ত নাও।' } },
  ],
  fear: [
    { title: { en: 'Do not let caution become paralysis', bn: 'সতর্কতা পক্ষাঘাতে পরিণত হতে দিও না' }, body: { en: 'Preparation is useful until it replaces action. When the next step is small enough, take it.', bn: 'প্রস্তুতি ততক্ষণ উপকারী, যতক্ষণ তা কর্মের বদলে না বসে। পরের পদক্ষেপ যদি যথেষ্ট ছোট হয়, তবে নাও।' } },
  ],
  relationship: [
    { title: { en: 'Peace is not the same as avoidance', bn: 'শান্তি আর এড়ানো এক নয়' }, body: { en: 'Swallowing a needed truth buys calm today and debt tomorrow.', bn: 'দরকারি সত্য গিলে ফেলা আজ শান্তি কেনে, কাল ঋণ দেয়।' } },
  ],
  focus: [
    { title: { en: 'Intensity is not consistency', bn: 'তীব্রতা ধারাবাহিকতা নয়' }, body: { en: 'A burst of effort feels like change but rarely becomes one. Choose the repeating action.', bn: 'এক ঝলকের চেষ্টা পরিবর্তন মনে হয়, কিন্তু হয় না। যা বারবার হবে, তা বেছে নাও।' } },
  ],
  career: [
    { title: { en: 'Do not confuse your identity with your output', bn: 'পরিচয়কে ফলের সঙ্গে গুলিয়ে ফেলো না' }, body: { en: 'A bad meeting, a slow quarter, a missed promotion — these are events, not verdicts.', bn: 'খারাপ মিটিং, ধীর ত্রৈমাসিক, না পাওয়া পদোন্নতি — এগুলো ঘটনা, রায় নয়।' } },
  ],
};

const VISUALS: Record<VisualThemeKey, { caption: Localized }> = {
  'dawn-lamp': {
    caption: {
      en: 'A single lamp at dawn: one small steady act is enough to end the dark.',
      bn: 'ভোরের একটি প্রদীপ: একটি ছোট স্থির কাজই অন্ধকার শেষ করতে যথেষ্ট।',
    },
  },
  'storm-ocean': {
    caption: {
      en: 'A storm on the sea, held by something deeper below: the wave passes, the ocean remains.',
      bn: 'সমুদ্রে ঝড়, তার নিচে আরও গভীর কিছু: তরঙ্গ যায়, সমুদ্র থাকে।',
    },
  },
  'mountain-path': {
    caption: {
      en: 'A mountain path through mist: you do not need to see the summit, only the ground of the next step.',
      bn: 'কুয়াশার মধ্য দিয়ে পাহাড়ি পথ: শিখর দেখার দরকার নেই, পরের পায়ের মাটিই যথেষ্ট।',
    },
  },
  kalpavriksha: {
    caption: {
      en: 'The wish-fulfilling tree: what you water is what grows — choose your attention like a gardener.',
      bn: 'কল্পবৃক্ষ: যাকে জল দাও, সে-ই বাড়ে — মনোযোগ বেছে নাও বাগানির মতো।',
    },
  },
  'lotus-pond': {
    caption: {
      en: 'A lotus in muddy water: clarity is not clean surroundings, it is an unmuddied way of seeing.',
      bn: 'কাদায় পদ্ম: স্পষ্টতা পরিষ্কার পরিবেশ নয়, দেখার একটি অনাবিল পদ্ধতি।',
    },
  },
  'chariot-dawn': {
    caption: {
      en: 'The chariot at sunrise: you are the driver of mind and senses — take the reins instead of the advice of the reins.',
      bn: 'সূর্যোদয়ে রথ: তুমি মন ও ইন্দ্রিয়ের সারথি — বলগার কথা নয়, বলগা নিজের হাতে নাও।',
    },
  },
};

function chooseVisual(shloka: Shloka, category: CategoryId): VisualThemeKey {
  const byCategory: Record<CategoryId, VisualThemeKey[]> = {
    indecision: ['mountain-path', 'chariot-dawn', 'dawn-lamp'],
    anger: ['storm-ocean', 'lotus-pond'],
    fear: ['lotus-pond', 'dawn-lamp'],
    relationship: ['lotus-pond', 'kalpavriksha'],
    focus: ['chariot-dawn', 'dawn-lamp'],
    career: ['kalpavriksha', 'mountain-path'],
  };
  const options = byCategory[category];
  return options[hashString(shloka.id) % options.length];
}

function pickFrom<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

export function localAnalyze(input: {
  category: CategoryId;
  situation: string;
  lang: Lang;
  perspective: PerspectiveId;
  chainedCategory?: CategoryId;
}): AdviceResult {
  const situation = input.situation.trim();
  const seed = hashString(`${input.category}:${situation.toLowerCase()}`);
  const shloka = chooseShloka(input.category, situation, input.chainedCategory);
  const ego = pickFrom(EGO_TEMPLATES[input.category], seed);
  const steps = STEP_TEMPLATES[input.category];
  const warning = pickFrom(WARNINGS[input.category], seed >> 3);

  return {
    id: uid('adv'),
    createdAt: new Date().toISOString(),
    lang: input.lang,
    perspective: input.perspective,
    category: input.category,
    situation,
    selected_shloka_id: shloka.id,
    shloka,
    innerMirror: {
      egoPattern: ego.ego,
      hiddenFear: ego.fear,
    },
    actionPlan: steps.map((step, i) => ({
      id: `step_${i + 1}`,
      text: step,
      done: false,
    })),
    warning,
    visual: {
      theme: chooseVisual(shloka, input.category),
      caption: VISUALS[chooseVisual(shloka, input.category)].caption,
    },
    sources: 'local',
  };
}

export function localDilemma() {
  return getDilemmaForDate();
}

export function localShloka(id: string) {
  return getShloka(id) ?? null;
}

/** Re-derives a card deterministically — used when a verse node is opened. */
export function localAdviceForShloka(id: string, lang: Lang): AdviceResult | null {
  const shloka = getShloka(id);
  if (!shloka) return null;
  const category = shloka.tags[0] ?? 'indecision';
  return localAnalyze({
    category,
    situation: `Reflecting on Gita ${id}`,
    lang,
    perspective: 'modern',
    chainedCategory: category,
  });
}

export function localVisualFor(input: { shlokaId: string; category: CategoryId }) {
  const shloka = getShloka(input.shlokaId);
  if (!shloka) return null;
  const theme = chooseVisual(shloka, input.category);
  return {
    theme,
    caption: VISUALS[theme].caption,
    shlokaId: shloka.id,
  };
}

export function localNodes() {
  return { nodes: [] };
}

export const LOCAL_ENGINE_INFO = {
  engine: 'gitaclarity-local-v2',
  verifiedVerses: SHLOKAS.length,
  pickIndex,
};