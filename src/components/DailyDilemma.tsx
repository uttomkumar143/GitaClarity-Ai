import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import { getVerifiedVerseById } from '../data/verses';
import type { Language } from '../types/gita';

interface DailyDilemmaProps {
  language: Language;
  onOpenVerse: (verseId: string) => void;
}

interface DilemmaChoice {
  id: 'A' | 'B' | 'C';
  path: { en: string; bn: string; hi: string };
  label: { en: string; bn: string; hi: string };
  reflection: { en: string; bn: string; hi: string };
}

interface DilemmaScenario {
  id: string;
  verseId: string;
  title: { en: string; bn: string; hi: string };
  scenario: { en: string; bn: string; hi: string };
  choices: DilemmaChoice[];
}

const DILEMMA_SCENARIOS: DilemmaScenario[] = [
  {
    id: 'credit-work',
    verseId: 'BG-2.47',
    title: {
      en: 'Unfair Credit at Work',
      bn: 'কর্মক্ষেত্রে প্রাপ্য স্বীকৃতি না পাওয়া',
      hi: 'कार्यस्थल पर श्रेय न मिलना',
    },
    scenario: {
      en: 'A colleague takes credit for a project you worked late to finish. Tomorrow is a team review. How do you choose to respond?',
      bn: 'আপনার কঠোর পরিশ্রমে শেষ করা একটি কাজের কৃতিত্ব এক সহকর্মী নিয়ে নিয়েছেন। কাল দলের রিভিউ মিটিং। আপনি কীভাবে প্রতিক্রিয়া জানাবেন?',
      hi: 'जिस काम को आपने मेहनत से पूरा किया, उसका श्रेय एक सहकर्मी ने ले लिया। कल टीम की समीक्षा बैठक है। आप कैसे प्रतिक्रिया देंगे?',
    },
    choices: [
      {
        id: 'A',
        path: { en: 'Reactive', bn: 'প্রতিক্রিয়াশীল', hi: 'प्रतिक्रियाशील' },
        label: {
          en: 'React immediately in frustration during the meeting',
          bn: 'মিটিংয়ে তাৎক্ষণিক রাগ প্রকাশ করা',
          hi: 'बैठक में तुरंत नाराज़गी जताना',
        },
        reflection: {
          en: 'Venting right away may protect ego for a moment, yet it often clouds credibility and turns a solvable issue into a conflict.',
          bn: 'তাৎক্ষণিক রাগ ক্ষণিকের স্বস্তি দিলেও অনেক সময় নিজের গ্রহণযোগ্যতা কমিয়ে দেয় এবং সমাধানযোগ্য বিষয়টিকে সংঘাতে পরিণত করে।',
          hi: 'तुरंत क्रोध व्यक्त करने से क्षणिक संतोष मिल सकता है, पर इससे आपकी विश्वसनीयता प्रभावित होती है और समस्या बढ़ सकती है।',
        },
      },
      {
        id: 'B',
        path: { en: 'Passive', bn: 'নীরব / নিষ্ক্রিয়', hi: 'निष्क्रिय' },
        label: {
          en: 'Stay completely silent and carry silent resentment',
          bn: 'পুরোপুরি চুপ থেকে মনে ক্ষোভ পুষে রাখা',
          hi: 'पूरी तरह चुप रहकर मन में रोष रखना',
        },
        reflection: {
          en: 'Suppressing fairness indefinitely drains energy and quietly damages trust in your own role and effort.',
          bn: 'দীর্ঘদিন ন্যায্য কথা চেপে রাখলে মানসিক ক্লান্তি বাড়ে এবং নিজের কাজের প্রতি আগ্রহ কমে যায়।',
          hi: 'लंबे समय तक बात दबाने से मानसिक थकान बढ़ती है और काम के प्रति उत्साह कम होता है।',
        },
      },
      {
        id: 'C',
        path: { en: 'Considered / Dharmic', bn: 'বিচক্ষণ ও ধর্মসংগত', hi: 'विवेकपूर्ण / धर्मसम्मत' },
        label: {
          en: 'Calmly document facts and share your exact contributions',
          bn: 'শান্তভাবে বাস্তব তথ্য সাজিয়ে নিজের অবদান তুলে ধরা',
          hi: 'शांत भाव से तथ्यों के साथ अपना योगदान साझा करना',
        },
        reflection: {
          en: 'Grounded action focuses on what is within your control: clarity, honesty, and steady execution without hostility.',
          bn: 'যা আপনার নিয়ন্ত্রণে—স্পষ্টতা, সততা ও শান্ত আচরণ—তার ওপর মনোযোগ দিলে সম্মান বজায় রেখে সমাধান সহজ হয়।',
          hi: 'जो आपके नियंत्रण में है—स्पष्टता, ईमानदारी और शांत आचरण—उस पर ध्यान देने से सम्मानपूर्वक समाधान निकलता है।',
        },
      },
    ],
  },
  {
    id: 'difficult-honesty',
    verseId: 'BG-12.15',
    title: {
      en: 'Speaking a Hard Truth',
      bn: 'একটি কঠিন সত্য বলা',
      hi: 'एक कठिन सत्य कहना',
    },
    scenario: {
      en: 'Someone close asks for your honest opinion about a major plan you believe has a serious flaw. How do you answer?',
      bn: 'কাছের কেউ একটি বড় পরিকল্পনা নিয়ে আপনার সৎ মতামত চাইছেন, কিন্তু আপনি তাতে বড় একটি ঝুঁকি দেখছেন। আপনি কী করবেন?',
      hi: 'कोई करीबी व्यक्ति अपनी एक बड़ी योजना पर आपकी ईमानदार राय चाहता है, जिसमें आपको गंभीर कमी दिखती है। आप क्या करेंगे?',
    },
    choices: [
      {
        id: 'A',
        path: { en: 'Passive', bn: 'নীরব / নিষ্ক্রিয়', hi: 'निष्क्रिय' },
        label: {
          en: 'Agree politely to avoid any awkwardness',
          bn: 'অস্বস্তি এড়াতে শুধু প্রশংসা করা',
          hi: 'असहजता से बचने के लिए केवल सहमति देना',
        },
        reflection: {
          en: 'Short-term comfort can hide risks from someone you care about until the mistake becomes harder to undo.',
          bn: 'সাময়িক স্বস্তি খুঁজলে আসল ঝুঁকি আড়ালে থেকে যায়, যা পরে বড় সমস্যার কারণ হতে পারে।',
          hi: 'क्षणिक सुविधा के लिए सच छिपाने से जोखिम बाद में और बड़ा हो सकता है।',
        },
      },
      {
        id: 'B',
        path: { en: 'Reactive', bn: 'প্রতিক্রিয়াশীল', hi: 'प्रतिक्रियाशील' },
        label: {
          en: 'Bluntly dismiss the entire idea as reckless',
          bn: 'সরাসরি পুরো পরিকল্পনাটি বাতিল করে দেওয়া',
          hi: 'पूरी योजना को कठोरता से नकार देना',
        },
        reflection: {
          en: 'Truth delivered harshly shuts down listening. People rarely hear valid wisdom inside sharp criticism.',
          bn: 'কঠোর ভাষায় বলা সত্য অন্যের মন বন্ধ করে দেয়; ফলে ভালো পরামর্শও শোনা হয় না।',
          hi: 'कठोर शब्दों में कहा गया सच सामने वाले को सुनने से रोक देता है।',
        },
      },
      {
        id: 'C',
        path: { en: 'Considered / Dharmic', bn: 'বিচক্ষণ ও ধর্মসংগত', hi: 'विवेकपूर्ण / धर्मसम्मत' },
        label: {
          en: 'Acknowledge their goal first, then gently share the risk',
          bn: 'তাদের উদ্দেশ্যকে সম্মান জানিয়ে নম্রভাবে ঝুঁকিটি বলা',
          hi: 'पहले उनके उद्देश्य का सम्मान करें, फिर विनम्रता से जोखिम बताएँ',
        },
        reflection: {
          en: 'Gentle honesty avoids causing needless disturbance while still honoring truthfulness and care.',
          bn: 'নম্র সততা অপ্রয়োজনীয় আঘাত এড়ায় এবং সম্পর্ক ও সত্য—উভয়কেই রক্ষা করে।',
          hi: 'विनम्र ईमानदारी अनावश्यक चोट से बचाते हुए सत्य और संबंध दोनों की रक्षा करती है।',
        },
      },
    ],
  },
];

export function DailyDilemma({ language, onOpenVerse }: DailyDilemmaProps) {
  const scenario = DILEMMA_SCENARIOS[new Date().getDate() % DILEMMA_SCENARIOS.length];
  const verse = getVerifiedVerseById(scenario.verseId);
  const [picked, setPicked] = useState<'A' | 'B' | 'C' | null>(null);

  const selectedChoice = scenario.choices.find((c) => c.id === picked);

  const copy = {
    en: {
      eyebrow: 'Daily Dilemma',
      prompt: 'Choose how you might respond to see a calm perspective:',
      verseBtn: 'Read related verse',
      reset: 'Try another choice',
    },
    bn: {
      eyebrow: 'আজকের জীবন-দ্বন্দ্ব',
      prompt: 'একটি শান্ত দৃষ্টিভঙ্গি দেখতে একটি প্রতিক্রিয়া বেছে নিন:',
      verseBtn: 'সংশ্লিষ্ট শ্লোক পড়ুন',
      reset: 'অন্য বিকল্প দেখুন',
    },
    hi: {
      eyebrow: 'आज का जीवन-द्वंद्व',
      prompt: 'एक शांत दृष्टिकोण देखने के लिए अपनी प्रतिक्रिया चुनें:',
      verseBtn: 'संबंधित श्लोक पढ़ें',
      reset: 'दूसरा विकल्प देखें',
    },
  }[language];

  return (
    <section className="glass-cosmic-strong rounded-3xl p-6 sm:p-8 space-y-5 border border-cyan-300/20">
      <div className="space-y-1.5">
        <p className="inline-flex items-center gap-2 text-xs font-mono-tabular text-[#22D3EE] tracking-wide">
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          {copy.eyebrow}
        </p>
        <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
          {scenario.title[language]}
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-slate-200/95 max-w-3xl">
          {scenario.scenario[language]}
        </p>
      </div>

      <p className="text-xs text-slate-300">{copy.prompt}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {scenario.choices.map((choice) => {
          const isSelected = picked === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => setPicked(choice.id)}
              aria-pressed={isSelected}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                isSelected
                  ? 'border-[#F5C563] bg-[#F5C563]/14 text-white shadow-[0_0_24px_-8px_rgba(245,197,99,0.5)]'
                  : 'border-indigo-300/20 bg-[#0D153A]/75 text-slate-200 hover:border-cyan-300/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular font-bold text-[#F5C563]">
                  {choice.id}
                </span>
                <span className="text-[11px] font-medium text-[#22D3EE]">
                  {choice.path[language]}
                </span>
              </div>
              <p className="text-sm leading-snug font-medium">{choice.label[language]}</p>
            </button>
          );
        })}
      </div>

      {selectedChoice && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-[#090F2D]/90 border border-[#22D3EE]/35 p-5 space-y-3"
        >
          <p className="text-sm leading-relaxed text-slate-100">
            {selectedChoice.reflection[language]}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {verse && (
              <button
                type="button"
                onClick={() => onOpenVerse(verse.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5C563] hover:text-[#FFF2B8] cursor-pointer"
              >
                <span>
                  {copy.verseBtn} ·{' '}
                  {language === 'bn'
                    ? `গীতা ${verse.chapter}.${verse.verse}`
                    : language === 'hi'
                      ? `गीता ${verse.chapter}.${verse.verse}`
                      : `BG ${verse.chapter}.${verse.verse}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              {copy.reset}
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
