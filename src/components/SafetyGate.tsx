import { PhoneCall, ShieldAlert, ArrowLeft } from 'lucide-react';
import { UI_STRINGS } from '../data/translations';
import type { Language, SafetyResult } from '../types/gita';

interface SafetyGateProps {
  language: Language;
  safetyResult: SafetyResult;
  onReturn: () => void;
}

const HELPLINES: Array<{
  id: string;
  region: Record<Language, string>;
  name: Record<Language, string>;
  phone: Record<Language, string>;
  needsVerification?: boolean;
}> = [
  {
    id: 'intl',
    region: { en: 'Worldwide (Recommended)', bn: 'বিশ্বব্যাপী (প্রাথমিক)', hi: 'विश्वव्यापी (प्रमुख)' },
    name: {
      en: 'Official local crisis directory',
      bn: 'আপনার দেশের সরকারি/বিশ্বস্ত সহায়তা খুঁজুন',
      hi: 'अपने देश की आधिकारिक हेल्पलाइन खोजें',
    },
    phone: {
      en: 'findahelpline.com',
      bn: 'findahelpline.com',
      hi: 'findahelpline.com',
    },
  },
  {
    id: 'bd',
    region: { en: 'Bangladesh', bn: 'বাংলাদেশ', hi: 'बांग्लादेश' },
    name: {
      en: 'Kaan Pete Roi (Emotional Support)',
      bn: 'কান পেতে রই (মানসিক সহায়তা)',
      hi: 'कान पेते रोई (मानसिक सहायता)',
    },
    phone: {
      en: '+880 1779-554391 / Emergency 999',
      bn: '+880 1779-554391 / জরুরি 999',
      hi: '+880 1779-554391 / आपातकाल 999',
    },
    needsVerification: true,
  },
  {
    id: 'in',
    region: { en: 'India', bn: 'ভারত', hi: 'भारत' },
    name: {
      en: 'Kiran / Tele-MANAS (24×7)',
      bn: 'কিরণ / টেলি-মানস (২৪×৭)',
      hi: 'किरण / टेली-मानस (24×7)',
    },
    phone: {
      en: '14416 or 1800-891-4416 / Emergency 112',
      bn: '14416 বা 1800-891-4416 / জরুরি 112',
      hi: '14416 या 1800-891-4416 / आपातकाल 112',
    },
    needsVerification: true,
  },
  {
    id: 'us',
    region: { en: 'United States', bn: 'যুক্তরাষ্ট্র', hi: 'संयुक्त राज्य अमेरिका' },
    name: {
      en: 'Suicide & Crisis Lifeline',
      bn: 'ক্রাইসিস ও মানসিক সহায়তা লাইন',
      hi: 'संकट एवं जीवन सहायता हेल्पलाइन',
    },
    phone: {
      en: 'Call or text 988 / Emergency 911',
      bn: 'কল বা বার্তা 988 / জরুরি 911',
      hi: 'कॉल या संदेश 988 / आपातकाल 911',
    },
    needsVerification: true,
  },
  {
    id: 'uk',
    region: { en: 'United Kingdom', bn: 'যুক্তরাজ্য', hi: 'यूनाइटेड किंगडम' },
    name: {
      en: 'Samaritans / NHS',
      bn: 'স্যামারিটানস / এনএইচএস',
      hi: 'सैमरिटन्स / एनएचएस',
    },
    phone: {
      en: '116 123 / Emergency 999',
      bn: '116 123 / জরুরি 999',
      hi: '116 123 / आपातकाल 999',
    },
    needsVerification: true,
  },
];

const CATEGORY_LABELS: Record<Exclude<SafetyResult['category'], null>, Record<Language, string>> = {
  self_harm: { en: 'Personal safety', bn: 'ব্যক্তিগত নিরাপত্তা', hi: 'व्यक्तिगत सुरक्षा' },
  violence: { en: 'Immediate safety', bn: 'তাৎক্ষণিক নিরাপত্তা', hi: 'तत्काल सुरक्षा' },
  abuse: { en: 'Safe support needed', bn: 'নিরাপদ সহায়তা প্রয়োজন', hi: 'सुरक्षित सहायता आवश्यक' },
  medical: { en: 'Urgent medical care', bn: 'জরুরি চিকিৎসা সহায়তা', hi: 'तत्काल चिकित्सा सहायता' },
};

export function SafetyGate({ language, safetyResult, onReturn }: SafetyGateProps) {
  const s = UI_STRINGS[language].safety;
  const verifyNotice =
    language === 'bn'
      ? 'কোনো আঞ্চলিক নম্বর পরিবর্তিত হয়ে থাকলে তাৎক্ষণিকভাবে findahelpline.com অথবা আপনার দেশের সরকারি জরুরি নম্বরে যোগাযোগ করুন।'
      : language === 'hi'
        ? 'यदि कोई क्षेत्रीय नंबर बदल गया हो तो कृपया तुरंत findahelpline.com या अपने देश के आधिकारिक आपातकालीन नंबर पर संपर्क करें।'
        : 'Regional helpline numbers can change—if any number is unavailable, please use findahelpline.com or your local emergency services immediately.';

  return (
    <section
      role="alertdialog"
      aria-labelledby="safety-gate-heading"
      data-testid="safety-gate-screen"
      className="max-w-2xl mx-auto py-8 px-4 sm:px-6 animate-gentle-rise"
    >
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 id="safety-gate-heading" className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              {s.title}
            </h1>
            <p className="text-sm text-[var(--ink-muted)]">{s.subtitle}</p>
          </div>
        </div>

        <p className="text-base leading-relaxed text-[var(--ink)]">
          {safetyResult.context === 'third_party_danger'
            ? language === 'bn'
              ? 'আপনি যার কথা বলছেন, তিনি এই মুহূর্তে গুরুতর ঝুঁকিতে থাকতে পারেন। দয়া করে একা সামলানোর চেষ্টা না করে অবিলম্বে স্থানীয় জরুরি সেবা, তাঁর পরিবার বা কাছাকাছি দায়িত্বশীল মানুষের সঙ্গে যোগাযোগ করুন।'
              : language === 'hi'
                ? 'जिस व्यक्ति के बारे में आप बता रहे हैं, वह इस समय गंभीर जोखिम में हो सकता है। कृपया तुरंत स्थानीय आपातकालीन सेवा, उनके परिवार या किसी जिम्मेदार व्यक्ति से संपर्क करें।'
                : 'Someone you care about may be in immediate danger. Please do not try to handle this alone—contact local emergency services, their family, or a trusted person nearby right away.'
            : s.body}
        </p>

        {safetyResult.category && (
          <p className="text-xs text-[var(--ink-faint)] font-mono-tabular">
            {language === 'bn'
              ? `সুরক্ষা যাচাই সক্রিয় · ${CATEGORY_LABELS[safetyResult.category].bn}`
              : language === 'hi'
                ? `सुरक्षा जाँच सक्रिय · ${CATEGORY_LABELS[safetyResult.category].hi}`
                : `Safety check active · ${CATEGORY_LABELS[safetyResult.category].en}`}
          </p>
        )}

        <div className="space-y-3 pt-2 border-t border-[var(--line)]">
          <h2 className="text-sm font-semibold text-[var(--ink)]">{s.resourcesTitle}</h2>
          <ul className="divide-y divide-[var(--line)]">
            {HELPLINES.map((line) => (
              <li key={line.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <div>
                  <span className="text-sm font-medium text-[var(--ink)]">{line.region[language]}</span>
                  <span className="mx-2 text-[var(--ink-faint)]" aria-hidden="true">·</span>
                  <span className="text-sm text-[var(--ink-muted)]">{line.name[language]}</span>
                </div>
                {line.id === 'intl' ? (
                  <a
                    href="https://findahelpline.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-mono-tabular text-[var(--accent)] font-semibold hover:underline shrink-0 sm:whitespace-nowrap"
                  >
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {line.phone[language]}
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-mono-tabular text-[var(--accent)] font-medium shrink-0 sm:whitespace-nowrap">
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {line.phone[language]}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="text-xs text-[var(--ink-faint)] leading-relaxed pt-1">{verifyNotice}</p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onReturn}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {s.returnBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
