import { motion } from 'framer-motion';
import type { Language, NavRoute } from '../../types/gita';

interface ValueCardsProps {
  language: Language;
  onNavigate: (route: NavRoute) => void;
}

export function ValueCards({ language, onNavigate }: ValueCardsProps) {
  const cards = [
    {
      id: 'understand',
      route: 'decide' as NavRoute,
      img: '/assets/crops/value_understand.jpg',
      alt: 'Glowing cyan and violet brain representing understanding your situation',
      title: { en: 'Understand', bn: 'বুঝুন', hi: 'समझें' },
      desc: {
        en: "Understand what you're facing.",
        bn: 'আপনি কী পরিস্থিতির মুখোমুখি তা বুঝুন।',
        hi: 'आप जिस स्थिति का सामना कर रहे हैं उसे समझें।',
      },
      borderClass: 'hover:border-cyan-400/60',
    },
    {
      id: 'discover',
      route: 'library' as NavRoute,
      img: '/assets/crops/value_discover.jpg',
      alt: 'Open golden illuminated Bhagavad Gita manuscript book',
      title: { en: 'Discover', bn: 'খুঁজুন', hi: 'जानें' },
      desc: {
        en: 'Explore verified Gita wisdom.',
        bn: 'যাচাইকৃত গীতার প্রজ্ঞা জানুন।',
        hi: 'प्रमाणित गीता ज्ञान का अन्वेषण करें।',
      },
      borderClass: 'hover:border-[#F7CE68]/60',
    },
    {
      id: 'choose',
      route: 'actions' as NavRoute,
      img: '/assets/crops/value_choose.jpg',
      alt: 'Illuminated golden path winding forward through peaceful trees',
      title: { en: 'Choose', bn: 'বেছে নিন', hi: 'चुनें' },
      desc: {
        en: 'Find practical next steps.',
        bn: 'বাস্তবসম্মত পরবর্তী পদক্ষেপ নিন।',
        hi: 'व्यावहारिक अगले कदम पाएँ।',
      },
      borderClass: 'hover:border-violet-400/60',
    },
  ];

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
      aria-label="Three core values"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card, idx) => (
          <motion.button
            key={card.id}
            type="button"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
            whileHover={{ y: -3 }}
            onClick={() => onNavigate(card.route)}
            className={`glass-cosmic group rounded-2xl overflow-hidden flex items-stretch text-left cursor-pointer transition-all min-h-[146px] ${card.borderClass}`}
          >
            <div className="w-[46%] relative overflow-hidden bg-[#060A20] shrink-0">
              <img
                src={card.img}
                alt={card.alt}
                width={152}
                height={108}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: 'linear-gradient(90deg, rgba(11,16,44,0) 62%, rgba(11,16,44,0.92) 100%)',
                }}
              />
            </div>
            <div className="flex-1 p-5 flex flex-col justify-center space-y-1.5">
              <h3 className="font-serif-display text-2xl sm:text-[1.7rem] font-semibold text-[#F7CE68] leading-tight">
                {card.title[language]}
              </h3>
              <p className="text-sm leading-snug text-slate-200/90">
                {card.desc[language]}
              </p>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
