import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { TermsSafetyModal } from '../TermsSafetyModal';
import type { Language } from '../../types/gita';

interface TrustAuthenticityProps {
  language: Language;
  publishedCount?: number;
  onOpenSources: () => void;
}

export function TrustAuthenticity({ language, publishedCount: propCount, onOpenSources }: TrustAuthenticityProps) {
  const publishedCount = propCount ?? 700;
  const [showTermsModal, setShowTermsModal] = useState(false);

  const copy = {
    en: {
      title: 'Built on Trust & Authenticity',
      items: [
        `Verified Published Shlokas (${publishedCount}/700 live)`,
        'No Fabricated Content',
        'Transparent Sources',
        'Multilingual (BN / EN / HI)',
        'Privacy First',
      ],
      sealTop: 'VERIFIED',
      sealMid: 'GITA',
      sealBot: 'WISDOM',
      sourcesLink: 'Sources & verification notes',
    },
    bn: {
      title: 'আস্থা ও প্রামাণিকতার ভিত্তিতে নির্মিত',
      items: [
        `যাচাইকৃত প্রকাশিত শ্লোক (${publishedCount}/700 লাইভ)`,
        'কোনো মনগড়া বিষয়বস্তু নেই',
        'স্বচ্ছ উৎস ও সংস্করণ তথ্য',
        'বহুভাষিক (বাংলা / ইংরেজি / হিন্দি)',
        'গোপনীয়তা সর্বোচ্চ অগ্রাধিকার',
      ],
      sealTop: 'যাচাইকৃত',
      sealMid: 'গীতা',
      sealBot: 'প্রজ্ঞা',
      sourcesLink: 'উৎস ও যাচাই তথ্য দেখুন',
    },
    hi: {
      title: 'विश्वास और प्रामाणिकता पर निर्मित',
      items: [
        `प्रमाणित प्रकाशित श्लोक (${publishedCount}/700 लाइव)`,
        'कोई मनगढ़ंत सामग्री नहीं',
        'पारदर्शी स्रोत व संस्करण विवरण',
        'बहुभाषी (बांग्ला / अंग्रेज़ी / हिन्दी)',
        'गोपनीयता सर्वोपरि',
      ],
      sealTop: 'प्रमाणित',
      sealMid: 'गीता',
      sealBot: 'ज्ञान',
      sourcesLink: 'स्रोत व प्रमाणन विवरण देखें',
    },
  }[language];

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.55, delay: 0.08 }}
      className="glass-cosmic-strong rounded-[24px] p-6 sm:p-8 border border-indigo-200/25 h-full flex flex-col justify-between gap-6"
    >
      <div className="space-y-5">
        <h2 className="font-serif-display text-2xl sm:text-[1.7rem] font-semibold text-white tracking-tight">
          {copy.title}
        </h2>

        <div className="flex flex-col sm:flex-row lg:flex-row items-start sm:items-center justify-between gap-5">
          <ul className="space-y-3 flex-1">
            {copy.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-100">
                <CheckCircle2
                  className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5 drop-shadow-[0_0_8px_rgba(74,222,128,0.45)]"
                  aria-hidden="true"
                />
                <span className="font-medium leading-snug">{item}</span>
              </li>
            ))}
          </ul>

          {/* Golden Laurel VERIFIED GITA CORPUS SVG Emblem */}
          <button
            type="button"
            onClick={onOpenSources}
            aria-label={`${copy.sealTop} ${copy.sealMid} ${copy.sealBot} — ${copy.sourcesLink}`}
            className="shrink-0 mx-auto sm:mx-0 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87A] rounded-full"
          >
            <svg
              aria-hidden="true"
              width="126"
              height="126"
              viewBox="0 0 140 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_0_18px_rgba(245,196,81,0.42)]"
            >
              <defs>
                <linearGradient id="laurelGold" x1="20" y1="15" x2="120" y2="125" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FFF2B8" />
                  <stop offset="0.5" stopColor="#F5C75E" />
                  <stop offset="1" stopColor="#C98A1F" />
                </linearGradient>
              </defs>
              {/* Outer Wreath Glow Ring */}
              <circle cx="70" cy="70" r="56" stroke="url(#laurelGold)" strokeWidth="1.2" strokeOpacity="0.45" />
              <circle cx="70" cy="70" r="46" stroke="url(#laurelGold)" strokeWidth="1" strokeOpacity="0.3" strokeDasharray="3 4" />

              {/* Left Laurel Arc Leaves */}
              {[130, 152, 174, 196, 218, 240].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const cx = 70 + 54 * Math.cos(rad);
                const cy = 70 + 54 * Math.sin(rad);
                return (
                  <ellipse
                    key={`l-${deg}`}
                    cx={cx}
                    cy={cy}
                    rx="7.5"
                    ry="3.4"
                    fill="url(#laurelGold)"
                    transform={`rotate(${deg + 85} ${cx} ${cy})`}
                  />
                );
              })}

              {/* Right Laurel Arc Leaves */}
              {[50, 28, 6, -16, -38, -60].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const cx = 70 + 54 * Math.cos(rad);
                const cy = 70 + 54 * Math.sin(rad);
                return (
                  <ellipse
                    key={`r-${deg}`}
                    cx={cx}
                    cy={cy}
                    rx="7.5"
                    ry="3.4"
                    fill="url(#laurelGold)"
                    transform={`rotate(${deg - 85} ${cx} ${cy})`}
                  />
                );
              })}

              {/* Top Star */}
              <circle cx="70" cy="14" r="2.2" fill="#FFF2B8" />

              {/* Seal Text */}
              <text
                x="70"
                y="54"
                textAnchor="middle"
                fill="url(#laurelGold)"
                fontSize="10"
                fontWeight="700"
                letterSpacing="1.6"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {copy.sealTop}
              </text>
              <text
                x="70"
                y="75"
                textAnchor="middle"
                fill="#FFF5CE"
                fontSize="21"
                fontWeight="800"
                letterSpacing="1.2"
                fontFamily="Cormorant Garamond, Georgia, serif"
              >
                {copy.sealMid}
              </text>
              <text
                x="70"
                y="90"
                textAnchor="middle"
                fill="url(#laurelGold)"
                fontSize="9.5"
                fontWeight="700"
                letterSpacing="2"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {copy.sealBot}
              </text>

              {/* Small Golden Lotus Mark at Bottom of Inner Ring */}
              <path
                d="M70 98C67.5 103 65 106 65 108.5C65 111 67.5 112 70 112C72.5 112 75 111 75 108.5C75 106 72.5 103 70 98Z"
                fill="url(#laurelGold)"
              />
              <path
                d="M70 111C65 111 60 107.5 58 103C62 103.5 66 106 70 111ZM70 111C75 111 80 107.5 82 103C78 103.5 74 106 70 111Z"
                fill="url(#laurelGold)"
                fillOpacity="0.88"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onOpenSources}
          className="text-xs font-medium text-[#F7CE68] hover:text-[#FFF2B8] underline underline-offset-4 cursor-pointer w-fit"
        >
          {copy.sourcesLink}
        </button>
        <button
          type="button"
          onClick={() => setShowTermsModal(true)}
          className="text-xs font-medium text-slate-300 hover:text-[#F7CE68] underline underline-offset-4 cursor-pointer w-fit"
        >
          {language === 'bn'
            ? 'নিরাপত্তা ও সীমাবদ্ধতা'
            : language === 'hi'
              ? 'सुरक्षा व सीमाएँ'
              : 'Safety & Boundaries'}
        </button>
      </div>
      {showTermsModal && (
        <TermsSafetyModal language={language} onClose={() => setShowTermsModal(false)} />
      )}
    </motion.div>
  );
}
