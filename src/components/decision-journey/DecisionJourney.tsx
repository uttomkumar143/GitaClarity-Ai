import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, CheckCircle2, Scale, Search, ShieldCheck } from 'lucide-react';
import type { Language, NavRoute } from '../../types/gita';

interface DecisionJourneyProps {
  language: Language;
  onNavigate: (route: NavRoute) => void;
}

export function DecisionJourney({ language, onNavigate }: DecisionJourneyProps) {
  const [activeStep, setActiveStep] = useState<number>(1);

  const heading = {
    en: {
      pre: 'How GitaClarity AI Helps You',
      accent: '— In 5 Simple Steps',
    },
    bn: {
      pre: 'GitaClarity AI কীভাবে সাহায্য করে',
      accent: '— ৫টি সহজ ধাপে',
    },
    hi: {
      pre: 'GitaClarity AI आपकी मदद कैसे करता है',
      accent: '— 5 सरल चरणों में',
    },
  }[language];

  const steps = [
    {
      num: 1,
      Icon: ShieldCheck,
      color: 'text-[#F7CE68]',
      title: { en: 'Safety First', bn: 'নিরাপত্তা প্রথম', hi: 'सुरक्षा सर्वप्रथम' },
      desc: { en: 'We care about your well-being.', bn: 'আমরা আপনার সুস্থতাকে গুরুত্ব দিই।', hi: 'हमें आपके कल्याण की परवाह है।' },
      route: 'decide' as NavRoute,
    },
    {
      num: 2,
      Icon: Search,
      color: 'text-[#F7CE68]',
      title: { en: 'Share Your Situation', bn: 'পরিস্থিতি বলুন', hi: 'अपनी स्थिति साझा करें' },
      desc: { en: 'With one tap.', bn: 'মাত্র এক ট্যাপে।', hi: 'एक टैप में।' },
      route: 'decide' as NavRoute,
    },
    {
      num: 3,
      Icon: BookOpen,
      color: 'text-[#F7CE68]',
      title: { en: 'Get Gita Wisdom', bn: 'গীতার জ্ঞান পান', hi: 'गीता ज्ञान पाएँ' },
      desc: { en: 'With full context.', bn: 'সম্পূর্ণ প্রেক্ষাপটসহ।', hi: 'पूर्ण प्रसंग सहित।' },
      route: 'library' as NavRoute,
    },
    {
      num: 4,
      Icon: Scale,
      color: 'text-[#F7CE68]',
      title: { en: 'Compare Options', bn: 'বিকল্প তুলনা করুন', hi: 'विकल्पों की तुलना' },
      desc: { en: 'See pros & cons.', bn: 'সুবিধা ও ঝুঁকি দেখুন।', hi: 'लाभ व जोखिम देखें।' },
      route: 'decide' as NavRoute,
    },
    {
      num: 5,
      Icon: CheckCircle2,
      color: 'text-[#4ADE80]',
      title: { en: 'Plan Your Next Step', bn: 'পরবর্তী পদক্ষেপ নিন', hi: 'अगले कदम की योजना' },
      desc: { en: 'With a 24-hour plan.', bn: '২৪ ঘণ্টার পরিকল্পনায়।', hi: '24 घंटे की योजना के साथ।' },
      route: 'actions' as NavRoute,
    },
  ];

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6"
      aria-labelledby="decision-journey-heading"
    >
      {/* Golden Ornamental Heading */}
      <div className="flex items-center justify-center gap-4 text-center">
        <span className="hidden sm:block h-px w-20 lg:w-32 bg-gradient-to-r from-transparent to-[#F7CE68]/70" />
        <h2
          id="decision-journey-heading"
          className="font-serif-display text-2xl sm:text-3xl font-semibold tracking-tight text-white"
        >
          <span className="text-gold-gradient">{heading.pre}</span>{' '}
          <span className="text-white">{heading.accent}</span>
        </h2>
        <span className="hidden sm:block h-px w-20 lg:w-32 bg-gradient-to-l from-transparent to-[#F7CE68]/70" />
      </div>

      {/* Connected 5-Step Glass Container */}
      <div className="glass-cosmic rounded-3xl p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-2 items-stretch">
          {steps.map((step, idx) => {
            const isActive = activeStep === step.num;
            return (
              <div key={step.num} className="flex items-center gap-2">
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  onMouseEnter={() => setActiveStep(step.num)}
                  onClick={() => {
                    setActiveStep(step.num);
                    onNavigate(step.route);
                  }}
                  className={`flex-1 h-full relative rounded-2xl p-4 flex flex-col items-center text-center gap-2.5 border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#17215A]/90 border-[#F7CE68]/55 shadow-[0_0_24px_-8px_rgba(247,206,104,0.45)]'
                      : 'bg-transparent border-transparent hover:bg-[#141D4C]/65 hover:border-indigo-300/25'
                  }`}
                >
                  {/* Golden Number Indicator */}
                  <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-[#1C2558] border border-[#F7CE68]/65 text-[11px] font-mono-tabular font-semibold text-[#F7CE68] flex items-center justify-center">
                    {step.num}
                  </span>

                  <div className="pt-2">
                    <step.Icon className={`w-10 h-10 ${step.color}`} strokeWidth={1.7} aria-hidden="true" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-white leading-snug">{step.title[language]}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{step.desc[language]}</p>
                  </div>
                </motion.button>

                {idx < steps.length - 1 && (
                  <ArrowRight
                    className="hidden lg:block w-4 h-4 text-[#F7CE68]/65 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
