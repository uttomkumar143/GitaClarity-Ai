import React, { useState } from 'react';
import type { Lang } from '../lib/types';

interface Props {
  lang: Lang;
}

const CHOICES = [
  {
    tone: 'passive',
    label: { en: 'Stay silent and swallow it', bn: 'চুপ করে থাকুন' },
    result: {
      en: 'Silence driven by fear drains focus and builds quiet resentment.',
      bn: 'ভয়ের কারণে চুপ থাকলে ভেতরের ক্ষোভ ও মানসিক চাপ বাড়তে থাকে।',
    },
  },
  {
    tone: 'dharmic',
    label: { en: 'Tell the truth calmly', bn: 'সত্য বলুন, শান্তভাবে' },
    result: {
      en: 'Dharma + Clarity: protects truth without losing inner poise (Gita 2.47, 6.5).',
      bn: 'ধর্ম ও স্পষ্টতা: মাথা ঠান্ডা রেখে সত্য ও আত্মসম্মান দুটোই রক্ষা হয় (গীতা ২.৪৭, ৬.৫)।',
    },
  },
  {
    tone: 'reactive',
    label: { en: 'Confront angrily in public', bn: 'সবার সামনে রেগে প্রতিবাদ করুন' },
    result: {
      en: 'Anger clouds judgment and shifts attention away from the real facts (Gita 2.62).',
      bn: 'ক্রোধ বিচারবুদ্ধি ঢেকে দেয় এবং মূল সত্য থেকে দৃষ্টি সরিয়ে নেয় (গীতা ২.৬২)।',
    },
  },
];

export default function DailyDilemma({ lang }: Props) {
  const isBn = lang === 'bn';
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="max-w-xl mx-auto p-6 rounded-3xl border border-[#F5C563]/30 bg-white/[0.04] backdrop-blur-xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          📅 {isBn ? 'আজকের ধর্মসঙ্কট' : "Today's Gita Dilemma"}
        </h2>
        <span className="text-[11px] text-[#22D3EE] border border-[#22D3EE]/40 px-2.5 py-0.5 rounded-full">
          Gita 2.47 · 2.62
        </span>
      </div>

      <p className="text-sm text-slate-200 leading-relaxed">
        {isBn
          ? 'আপনার সহকর্মী আপনার কৃতিত্ব নিজের নামে দাবি করেছে। এখন আপনি কী করবেন?'
          : 'A colleague takes credit for your work in front of leadership. What will you do right now?'}
      </p>

      <div className="space-y-2.5">
        {CHOICES.map((c, idx) => {
          const active = picked === idx;
          const toneClass =
            c.tone === 'dharmic'
              ? 'text-[#F5C563]'
              : c.tone === 'reactive'
              ? 'text-rose-400'
              : 'text-[#22D3EE]';
          return (
            <button
              key={c.tone}
              type="button"
              onClick={() => setPicked(idx)}
              className={`w-full text-left p-4 rounded-2xl border transition ${
                active
                  ? 'border-[#F5C563] bg-[#F5C563]/15'
                  : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <span className={`font-semibold text-sm ${toneClass}`}>
                {isBn ? c.label.bn : c.label.en}
              </span>
              {active && (
                <p className="mt-2 pt-2 border-t border-white/10 text-xs text-slate-200">
                  {isBn ? c.result.bn : c.result.en}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
