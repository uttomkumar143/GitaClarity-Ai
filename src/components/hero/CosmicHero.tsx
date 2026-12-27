import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Brain, CheckCircle2, MessageCircleHeart, Navigation, ShieldCheck } from 'lucide-react';
import { MemoryNodesBg } from '../MemoryNodesBg';
import { SacredOrb3D } from '../SacredOrb3D';
import type { Language, NavRoute } from '../../types/gita';

const CosmicLotusCanvas = lazy(() =>
  import('../3d/CosmicLotusCanvas').then((m) => ({ default: m.CosmicLotusCanvas }))
);

interface CosmicHeroProps {
  language: Language;
  onStartClarity: () => void;
  onNavigate: (route: NavRoute) => void;
  onQuickAsk?: (question: string) => void;
}

export function CosmicHero({ language, onStartClarity, onNavigate, onQuickAsk }: CosmicHeroProps) {
  const [quickQuestion, setQuickQuestion] = useState('');
  const [mountCanvas, setMountCanvas] = useState(false);

  useEffect(() => {
    let done = false;
    let idleId = 0;
    let timerId = 0;
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const cleanupListeners = () => {
      window.removeEventListener('scroll', trigger);
      window.removeEventListener('pointermove', trigger);
      window.removeEventListener('touchstart', trigger);
      window.removeEventListener('load', scheduleAfterLoad);
    };

    const trigger = () => {
      if (done) return;
      done = true;
      cleanupListeners();
      setMountCanvas(true);
    };

    const scheduleAfterLoad = () => {
      if (done) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(trigger, { timeout: 3000 });
      } else {
        timerId = window.setTimeout(trigger, 1800);
      }
    };

    window.addEventListener('scroll', trigger, { passive: true, once: true });
    window.addEventListener('pointermove', trigger, { passive: true, once: true });
    window.addEventListener('touchstart', trigger, { passive: true, once: true });

    if (document.readyState === 'complete') {
      timerId = window.setTimeout(scheduleAfterLoad, 1200);
    } else {
      window.addEventListener('load', scheduleAfterLoad, { once: true });
    }

    return () => {
      done = true;
      cleanupListeners();
      if (idleId && typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  const copy = {
    en: {
      badge: 'Verified Wisdom',
      line1: 'When Life Gets Complicated,',
      line2: 'Find Clarity.',
      sub1: 'Verified Bhagavad Gita Wisdom.',
      sub2: 'Practical Perspectives. Your Decision.',
      cta: 'Help Me Find Clarity',
      quickPh: 'Ask Shri Krishna what is on your mind…',
      quickBtn: 'Ask',
      trust: 'No judgment. No forced answers.',
      p1: { title: 'Understand', sub: 'Your Situation' },
      p2: { title: 'Explore', sub: 'Gita Wisdom' },
      p3: { title: 'Choose', sub: 'Your Next Step' },
    },
    bn: {
      badge: 'যাচাইকৃত প্রজ্ঞা',
      line1: 'জীবন যখন জটিল হয়ে ওঠে,',
      line2: 'স্বচ্ছতা খুঁজুন।',
      sub1: 'যাচাইকৃত ভগবদ্গীতার জ্ঞান।',
      sub2: 'বাস্তবসম্মত দৃষ্টিভঙ্গি। আপনার সিদ্ধান্ত।',
      cta: 'স্বচ্ছতা খুঁজতে সাহায্য করুন',
      quickPh: 'মনের প্রশ্নটি লিখুন…',
      quickBtn: 'জিজ্ঞাসা',
      trust: 'কোনো বিচার নয়। জোর করে উত্তর নয়।',
      p1: { title: 'পরিস্থিতি', sub: 'বুঝে নিন' },
      p2: { title: 'গীতার জ্ঞান', sub: 'অনুসন্ধান করুন' },
      p3: { title: 'পরবর্তী পদক্ষেপ', sub: 'বেছে নিন' },
    },
    hi: {
      badge: 'प्रमाणित ज्ञान',
      line1: 'जब जीवन उलझ जाए,',
      line2: 'स्पष्टता पाएँ।',
      sub1: 'प्रमाणित भगवद्गीता ज्ञान।',
      sub2: 'व्यावहारिक दृष्टिकोण। आपका निर्णय।',
      cta: 'स्पष्टता पाने में मदद करें',
      quickPh: 'अपने मन का प्रश्न लिखें…',
      quickBtn: 'पूछें',
      trust: 'कोई निर्णय थोपना नहीं। कोई दबाव नहीं।',
      p1: { title: 'अपनी स्थिति', sub: 'समझें' },
      p2: { title: 'गीता ज्ञान', sub: 'जानें' },
      p3: { title: 'अगला कदम', sub: 'चुनें' },
    },
  }[language];

  return (
    <section
      className="relative overflow-hidden border-b border-indigo-300/15"
      aria-labelledby="cosmic-hero-heading"
    >
      {/* Ambient Cosmic Gradient Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 75% at 62% 48%, rgba(124, 58, 237, 0.34), transparent 65%), radial-gradient(ellipse 50% 60% at 78% 20%, rgba(56, 189, 248, 0.2), transparent 60%), radial-gradient(ellipse 40% 50% at 55% 88%, rgba(245, 196, 81, 0.26), transparent 65%)',
        }}
      />

      {/* Interactive 3D Three.js Starfield, Orbital Rings & Multi-Layer Lotus Core (deferred after first paint) */}
      {mountCanvas && (
        <Suspense fallback={null}>
          <CosmicLotusCanvas className="absolute inset-0 w-full h-full opacity-75" />
        </Suspense>
      )}

      {/* Animated 18-Chapter & 4-Yoga Wisdom Constellation */}
      <MemoryNodesBg
        language={language}
        onSelectChapter={() => onNavigate('library')}
        className="opacity-85 z-[1]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-5 text-left"
          >
            {/* Verified Wisdom Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#131D46]/90 border border-emerald-400/35 text-xs font-medium text-[#F7CE68]">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
              <span>{copy.badge}</span>
            </div>

            <p className="font-devanagari text-sm sm:text-[15px] tracking-wide text-[#F5C563]/90">
              कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ॥
            </p>

            <div className="space-y-1">
              <h1
                id="cosmic-hero-heading"
                className="font-serif-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold leading-[1.06] text-white tracking-tight"
              >
                <span className="block text-[0.72em] sm:text-[0.68em] font-medium text-slate-100 leading-[1.18] mb-1">
                  {copy.line1}
                </span>
                <span className="block text-gold-gradient text-[1.18em] sm:text-[1.24em] font-bold">
                  {copy.line2}
                </span>
              </h1>
            </div>

            <p className="text-base sm:text-lg leading-relaxed text-slate-200/95 max-w-md">
              {copy.sub1}
              <br />
              {copy.sub2}
            </p>

            <div className="pt-2 space-y-3">
              {/* Quick-Ask Shri Krishna Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = quickQuestion.trim();
                  if (q.length >= 2 && onQuickAsk) {
                    setQuickQuestion('');
                    onQuickAsk(q);
                  } else {
                    onNavigate('ask');
                  }
                }}
                className="flex items-center gap-2 max-w-md p-1.5 rounded-full bg-[#0B122E]/90 border border-[#F5C563]/40 focus-within:border-[#F5C563]/80 shadow-[0_12px_36px_-18px_rgba(245,197,99,0.45)]"
              >
                <MessageCircleHeart className="w-4 h-4 text-[#F5C563] ml-2.5 shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  value={quickQuestion}
                  onChange={(e) => setQuickQuestion(e.target.value)}
                  maxLength={400}
                  placeholder={copy.quickPh}
                  aria-label={copy.quickPh}
                  className="flex-1 min-w-0 bg-transparent px-1 py-2 text-base sm:text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
              <button
                type="submit"
                className="gc-glow-btn px-4 py-2 rounded-full text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                {copy.quickBtn}
              </button>
              </form>

              <button
                type="button"
                onClick={onStartClarity}
                className="btn-gold-glow w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-[50px] px-7 py-2.5 rounded-full text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap"
              >
                <span>{copy.cta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <p className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300/90 pl-1">
                <ShieldCheck className="w-4 h-4 text-[#F7CE68] shrink-0" aria-hidden="true" />
                <span>{copy.trust}</span>
              </p>
            </div>
          </motion.div>

          {/* Center-Right: Exact Krishna-Arjuna Glowing Lotus Visual Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            <div
              className="relative w-full max-w-[520px] aspect-[376/382] overflow-hidden"
              style={{
                maskImage:
                  'radial-gradient(ellipse 50% 50% at 50% 50%, black 50%, rgba(0,0,0,0.82) 68%, transparent 99%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 50% 50% at 50% 50%, black 50%, rgba(0,0,0,0.82) 68%, transparent 99%)',
              }}
            >
              <picture>
                <source srcSet="/assets/crops/hero_krishna_arjuna.webp" type="image/webp" />
                <img
                  src="/assets/crops/hero_krishna_arjuna.jpg"
                  alt="Krishna and Arjuna beside a glowing golden lotus beneath a cosmic violet halo and illuminated tree"
                  width={376}
                  height={382}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </picture>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  boxShadow: 'inset 0 0 60px 28px rgba(6, 11, 28, 0.85)',
                }}
              />
            </div>
          </motion.div>

          {/* Far Right: Sacred 3D Orb + Three Floating Glass Feature Indicators */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5 lg:pl-1">
            <div className="hidden lg:flex justify-center pb-1">
              <SacredOrb3D size={86} />
            </div>
            {([
              {
                id: 'decide' as const,
                Icon: Brain,
                iconBg: 'bg-violet-500/25 text-violet-300 border-violet-400/50',
                title: copy.p1.title,
                sub: copy.p1.sub,
              },
              {
                id: 'library' as const,
                Icon: BookOpen,
                iconBg: 'bg-amber-400/20 text-[#F7CE68] border-amber-300/50',
                title: copy.p2.title,
                sub: copy.p2.sub,
              },
              {
                id: 'actions' as const,
                Icon: Navigation,
                iconBg: 'bg-cyan-400/20 text-cyan-300 border-cyan-300/50',
                title: copy.p3.title,
                sub: copy.p3.sub,
              },
            ]).map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.2 + idx * 0.08 }}
                whileHover={{ scale: 1.03, y: -2 }}
                onClick={() => onNavigate(item.id)}
                className="gc-node-card flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left cursor-pointer min-h-[44px]"
              >
                <span className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${item.iconBg}`}>
                  <item.Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-semibold text-white whitespace-nowrap">{item.title}</span>
                  <span className="block text-[11px] text-slate-300 whitespace-nowrap">{item.sub}</span>
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
