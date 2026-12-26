import { ArrowRight } from 'lucide-react';
import type { Language, NavRoute } from '../../types/gita';

export type InfoModalId = 'about' | 'privacy' | 'terms' | 'sources' | 'contact';

interface CosmicFooterProps {
  language: Language;
  showCtaBanner?: boolean;
  onStartJourney: () => void;
  onNavigate: (route: NavRoute) => void;
  onOpenInfo: (info: InfoModalId) => void;
  onSelectLanguage: (lang: Language) => void;
}

export function CosmicFooter({
  language,
  showCtaBanner = true,
  onStartJourney,
  onNavigate,
  onOpenInfo,
  onSelectLanguage,
}: CosmicFooterProps) {
  const copy = {
    en: {
      ctaTitle: 'Find Peace. Make Better Decisions.',
      ctaSub: 'Your Personal Guide for Decision & Mental Clarity — Ancient Wisdom. Modern Life.',
      ctaBtn: 'Start Your Journey',
      links: {
        about: 'About',
        library: 'Wisdom Library',
        topics: 'Topics',
        privacy: 'Privacy',
        terms: 'Terms',
        sources: 'Sources & Verification',
        contact: 'Contact',
      },
      rights: '© 2026 GitaClarity AI. Verified Bhagavad Gita companion — not a guru or fortune teller.',
    },
    bn: {
      ctaTitle: 'শান্তি খুঁজুন। আরও ভালো সিদ্ধান্ত নিন।',
      ctaSub: 'সিদ্ধান্ত ও মানসিক স্বচ্ছতার ব্যক্তিগত সহচর — প্রাচীন প্রজ্ঞা। আধুনিক জীবন।',
      ctaBtn: 'আপনার যাত্রা শুরু করুন',
      links: {
        about: 'পরিচিতি',
        library: 'প্রজ্ঞা লাইব্রেরি',
        topics: 'বিষয়সমূহ',
        privacy: 'গোপনীয়তা',
        terms: 'শর্তাবলি',
        sources: 'উৎস ও যাচাই',
        contact: 'যোগাযোগ',
      },
      rights: '© ২০২৬ GitaClarity AI। যাচাইকৃত শাস্ত্রীয় সহচর — কোনো গুরু বা ভবিষ্যদ্বাণী নয়।',
    },
    hi: {
      ctaTitle: 'शांति पाएँ। बेहतर निर्णय लें।',
      ctaSub: 'निर्णय और मानसिक स्पष्टता के लिए आपका मार्गदर्शक — प्राचीन ज्ञान। आधुनिक जीवन।',
      ctaBtn: 'अपनी यात्रा शुरू करें',
      links: {
        about: 'परिचय',
        library: 'ज्ञान पुस्तकालय',
        topics: 'विषय',
        privacy: 'गोपनीयता',
        terms: 'शर्तें',
        sources: 'स्रोत व प्रमाणन',
        contact: 'संपर्क',
      },
      rights: '© 2026 GitaClarity AI। प्रमाणित शास्त्र सहायक — कोई गुरु या भविष्यवाणी नहीं।',
    },
  }[language];

  return (
    <div className="relative mt-8 overflow-hidden">
      {/* Clean Cosmic Water Horizon Ambient Glow (no ghost reference text) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-60"
        style={{
          background:
            'radial-gradient(ellipse 65% 75% at 50% 100%, rgba(79, 70, 229, 0.28) 0%, rgba(14, 116, 144, 0.14) 45%, transparent 78%), linear-gradient(180deg, transparent 0%, rgba(5, 8, 25, 0.85) 60%, #040717 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pb-10">
        {/* Section 08 — Final CTA Glass Panel */}
        {showCtaBanner && (
          <section className="glass-cosmic-strong rounded-3xl px-6 py-7 sm:px-10 sm:py-8 border border-indigo-200/30 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-5">
              <div className="w-24 h-14 sm:w-28 sm:h-16 shrink-0 flex items-center justify-center">
                <img
                  src="/assets/crops/cta_lotus.jpg"
                  alt="Glowing golden lotus"
                  width={152}
                  height={86}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover mix-blend-screen scale-110"
                  style={{
                    maskImage: 'radial-gradient(ellipse 75% 72% at 50% 54%, black 42%, transparent 98%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 75% 72% at 50% 54%, black 42%, transparent 98%)',
                  }}
                />
              </div>
              <div className="space-y-1">
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {copy.ctaTitle}
                </h2>
                <p className="text-sm text-slate-300 max-w-xl">{copy.ctaSub}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartJourney}
              className="btn-gold-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[52px] px-8 py-3 rounded-full text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{copy.ctaBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Section 09 — Cosmic Footer */}
        <footer className="border-t border-indigo-300/20 pt-6 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <nav
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-300"
              aria-label="Footer navigation"
            >
              <button
                type="button"
                onClick={() => onOpenInfo('about')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.about}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.library}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('topics')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.topics}
              </button>
              <button
                type="button"
                onClick={() => onOpenInfo('privacy')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.privacy}
              </button>
              <button
                type="button"
                onClick={() => onOpenInfo('terms')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.terms}
              </button>
              <button
                type="button"
                onClick={() => onOpenInfo('sources')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.sources}
              </button>
              <button
                type="button"
                onClick={() => onOpenInfo('contact')}
                className="hover:text-[#F7CE68] transition-colors cursor-pointer"
              >
                {copy.links.contact}
              </button>
            </nav>

            <div
              className="inline-flex items-center p-0.5 rounded-full bg-[#111942] border border-indigo-300/25 w-fit"
              role="group"
              aria-label="Footer language switcher"
            >
              {([
                { id: 'bn', label: 'বাংলা' },
                { id: 'en', label: 'EN' },
                { id: 'hi', label: 'हिन्दी' },
              ] as Array<{ id: Language; label: string }>).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLanguage(item.id)}
                  aria-pressed={language === item.id}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    language === item.id
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-400">{copy.rights}</p>
        </footer>
      </div>
    </div>
  );
}
