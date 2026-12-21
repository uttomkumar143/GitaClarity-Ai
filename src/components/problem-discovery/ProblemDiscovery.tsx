import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  Briefcase,
  CloudRain,
  Compass,
  Flame,
  HeartCrack,
  HelpCircle,
  Scale,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { evaluateSafetyGate } from '../../utils/safetyGate';
import type { Language, SafetyResult } from '../../types/gita';

interface ProblemCardDef {
  id: string;
  starterId: string;
  label: { en: string; bn: string; hi: string };
  Icon: typeof Brain;
  iconColor: string;
}

// Exact 10 problem-selection cards from the reference image
const PROBLEM_CARDS: ProblemCardDef[] = [
  {
    id: 'overthinking',
    starterId: 'mind_restless',
    label: { en: 'Overthinking', bn: 'অতিরিক্ত চিন্তা', hi: 'अत्यधिक विचार' },
    Icon: Brain,
    iconColor: 'text-violet-300',
  },
  {
    id: 'heartbreak',
    starterId: 'grieving',
    label: { en: 'Heartbreak', bn: 'হৃদয়ভাঙা কষ্ট', hi: 'दिल टूटना' },
    Icon: HeartCrack,
    iconColor: 'text-rose-400',
  },
  {
    id: 'anger',
    starterId: 'let_go_anger',
    label: { en: 'Anger', bn: 'রাগ', hi: 'क्रोध' },
    Icon: Flame,
    iconColor: 'text-amber-400',
  },
  {
    id: 'anxiety',
    starterId: 'feel_anxious',
    label: { en: 'Anxiety', bn: 'উদ্বেগ', hi: 'चिंता' },
    Icon: CloudRain,
    iconColor: 'text-sky-300',
  },
  {
    id: 'life_direction',
    starterId: 'find_purpose',
    label: { en: 'Life Direction', bn: 'জীবনের দিকনির্দেশ', hi: 'जीवन दिशा' },
    Icon: Compass,
    iconColor: 'text-[#F7CE68]',
  },
  {
    id: 'relationships',
    starterId: 'relationship_hard',
    label: { en: 'Relationships', bn: 'সম্পর্ক', hi: 'रिश्ते' },
    Icon: Users,
    iconColor: 'text-cyan-300',
  },
  {
    id: 'difficult_decisions',
    starterId: 'torn_duty',
    label: { en: 'Difficult Decisions', bn: 'কঠিন সিদ্ধান্ত', hi: 'कठिन निर्णय' },
    Icon: Scale,
    iconColor: 'text-amber-300',
  },
  {
    id: 'work_pressure',
    starterId: 'work_meaningless',
    label: { en: 'Work Pressure', bn: 'কাজের চাপ', hi: 'काम का दबाव' },
    Icon: Briefcase,
    iconColor: 'text-amber-400',
  },
  {
    id: 'gratitude',
    starterId: 'gratitude',
    label: { en: 'Gratitude', bn: 'কৃতজ্ঞতা', hi: 'कृतज्ञता' },
    Icon: Sparkles,
    iconColor: 'text-fuchsia-300',
  },
  {
    id: 'other',
    starterId: 'other',
    label: { en: 'Other (Write your own)', bn: 'অন্যান্য (নিজে লিখুন)', hi: 'अन्य (स्वयं लिखें)' },
    Icon: Star,
    iconColor: 'text-[#F7CE68]',
  },
];

interface ProblemDiscoveryProps {
  language: Language;
  onExplore: (params: { starterId: string; customText?: string }) => void;
  onSafetyTrigger: (result: SafetyResult) => void;
}

export function ProblemDiscovery({
  language,
  onExplore,
  onSafetyTrigger,
}: ProblemDiscoveryProps) {
  const [selectedId, setSelectedId] = useState<string>('overthinking');
  const [customText, setCustomText] = useState('');

  const copy = {
    en: {
      title: "What's troubling you right now?",
      sub: "You don't need to know what to ask. Just choose what you're experiencing.",
      placeholder: 'Describe what is weighing on your mind in your own words...',
      cta: 'Explore My Situation',
    },
    bn: {
      title: 'এখন কোন বিষয়টি আপনাকে ভাবাচ্ছে?',
      sub: 'কী প্রশ্ন করবেন তা জানার দরকার নেই। শুধু যা অনুভব করছেন তা বেছে নিন।',
      placeholder: 'আপনার পরিস্থিতিটি নিজের ভাষায় সংক্ষেপে লিখুন...',
      cta: 'আমার পরিস্থিতি বিশ্লেষণ করুন',
    },
    hi: {
      title: 'अभी आपको क्या परेशान कर रहा है?',
      sub: 'यह जानना ज़रूरी नहीं कि क्या पूछें। बस जो अनुभव कर रहे हैं उसे चुनें।',
      placeholder: 'अपने शब्दों में बताएँ कि मन पर क्या बोझ है...',
      cta: 'मेरी स्थिति समझें',
    },
  }[language];

  const handleSubmit = () => {
    const selected = PROBLEM_CARDS.find((c) => c.id === selectedId) || PROBLEM_CARDS[0];
    if (selected.id === 'other' && customText.trim()) {
      const check = evaluateSafetyGate(customText);
      if (check.triggered) {
        onSafetyTrigger(check);
        return;
      }
    }
    onExplore({
      starterId: selected.starterId,
      customText: selected.id === 'other' ? customText.trim() : undefined,
    });
  };

  return (
    <section
      id="problem-discovery"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6"
      aria-labelledby="problem-discovery-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="glass-cosmic-strong rounded-3xl p-6 sm:p-8 lg:p-10 space-y-6"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full border border-[#F7CE68]/60 bg-[#F7CE68]/10 flex items-center justify-center shrink-0 mt-0.5">
            <HelpCircle className="w-5 h-5 text-[#F7CE68]" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2
              id="problem-discovery-heading"
              className="text-xl sm:text-2xl font-bold text-white tracking-tight"
            >
              {copy.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">{copy.sub}</p>
          </div>
        </div>

        {/* Exact 10 Problem-Selection Cards (5x2 on desktop, responsive grid on mobile/tablet) */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
          role="group"
          aria-label={copy.title}
        >
          {PROBLEM_CARDS.map((card) => {
            const isSelected = selectedId === card.id;
            return (
              <motion.button
                key={card.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedId(card.id)}
                aria-pressed={isSelected}
                className={`min-h-[54px] px-4 py-3 rounded-2xl flex items-center gap-3 text-left transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#5B21B6]/95 to-[#7C3AED]/90 border-[#C4B5FD]/80 text-white shadow-[0_0_26px_rgba(139,92,246,0.5)]'
                    : 'bg-[#101843]/80 border-indigo-300/20 text-slate-100 hover:border-violet-400/55 hover:bg-[#19235B]/85'
                }`}
              >
                <card.Icon
                  className={`w-5 h-5 shrink-0 ${isSelected ? 'text-white' : card.iconColor}`}
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold leading-tight">{card.label[language]}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Functional Custom Input Field for "Other (Write your own)" */}
        <AnimatePresence>
          {selectedId === 'other' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <label htmlFor="landing-custom-situation" className="sr-only">
                {copy.placeholder}
              </label>
              <textarea
                id="landing-custom-situation"
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={copy.placeholder}
                className="w-full p-4 rounded-2xl bg-[#090F2D] border border-violet-400/45 text-sm sm:text-base text-white placeholder:text-slate-400 focus:border-[#F7CE68] focus:outline-none"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-Right Glowing Violet CTA */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-violet-glow inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-2.5 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <span>{copy.cta}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
