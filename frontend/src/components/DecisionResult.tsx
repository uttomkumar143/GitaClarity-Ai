import React from 'react';
import { SHLOKAS } from '../lib/shlokas';
import type { Lang, PerspectiveId, Shloka } from '../lib/types';

interface Props {
  shlokaId: string;
  lang: Lang;
  perspective: PerspectiveId;
  onPerspectiveChange: (p: PerspectiveId) => void;
  audioUnsupported?: boolean;
}

const PERSPECTIVES: PerspectiveId[] = ['modern', 'advaita', 'bhakti'];

export default function DecisionResult({
  shlokaId,
  lang,
  perspective,
  onPerspectiveChange,
  audioUnsupported = false,
}: Props) {
  const isBn = lang === 'bn';
  const shloka: Shloka =
    SHLOKAS.find((s) => s.id === shlokaId) || SHLOKAS[0];

  const speak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      isBn ? shloka.meaning.bn : shloka.meaning.en
    );
    utter.lang = isBn ? 'bn-BD' : 'en-US';
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="rounded-3xl border border-[#F5C563]/35 bg-white/[0.04] backdrop-blur-xl p-6 text-white space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-3 py-1 rounded-full bg-[#F5C563]/15 border border-[#F5C563]/40 text-xs font-semibold text-[#F5C563]">
          Gita {shloka.id}
        </span>
        <div className="flex gap-1.5">
          {PERSPECTIVES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPerspectiveChange(p)}
              className={`px-2.5 py-1 rounded-full text-[11px] capitalize border transition ${
                perspective === p
                  ? 'bg-[#F5C563]/20 border-[#F5C563] text-[#F5C563]'
                  : 'border-white/10 text-slate-400 hover:bg-white/5'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-base md:text-lg text-amber-100 whitespace-pre-line leading-relaxed">
          {shloka.sanskrit}
        </p>
        {shloka.transliteration && (
          <p className="text-xs text-slate-400 italic">{shloka.transliteration}</p>
        )}
      </div>

      <div className="p-4 rounded-2xl bg-[#070B14]/60 border border-white/10 space-y-2">
        <div className="text-xs font-semibold text-[#22D3EE] uppercase tracking-wider">
          {isBn ? 'মূল অর্থ' : 'Core Meaning'}
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">
          {isBn ? shloka.meaning.bn : shloka.meaning.en}
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-[#F5C563]/10 border border-[#F5C563]/25 space-y-1.5">
        <div className="text-xs font-semibold text-[#F5C563] capitalize">
          {perspective} {isBn ? 'দৃষ্টিভঙ্গি' : 'Lens'}
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">
          {isBn ? shloka.perspectives[perspective].bn : shloka.perspectives[perspective].en}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {shloka.tags.map((t) => (
          <span
            key={t}
            className="px-2 py-0.5 text-[10px] bg-white/5 border border-white/10 rounded-full text-slate-300"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
        <button
          type="button"
          onClick={speak}
          disabled={audioUnsupported}
          className="px-4 py-2 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 text-xs text-[#22D3EE] disabled:opacity-40"
        >
          ▶ {isBn ? 'অডিও শুনুন' : 'Play Audio'}
        </button>
        <span className="text-[11px] text-slate-500">
          {audioUnsupported
            ? isBn
              ? 'এই ব্রাউজারে অডিও সাপোর্ট নেই'
              : 'Audio unsupported on this browser'
            : isBn
            ? 'যাচাইকৃত শ্লোক ভিত্তিক'
            : 'Verified corpus only'}
        </span>
      </div>
    </div>
  );
}
