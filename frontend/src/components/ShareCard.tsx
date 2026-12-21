import React from 'react';
import { makeT } from '../lib/i18n';
import type { Lang } from '../lib/types';

export default function ShareCard({ lang }: { lang: Lang }) {
  const TT = makeT(lang);
  return (
    <section className="min-h-screen px-6 py-20 text-center text-white">
      <h2>{TT('shareTitle')}</h2>
      <p>{TT('shareSub')}</p>
      <div className="glass-strong p-6 rounded-3xl text-center text-white">
        <div className="text-3xl">🕉️</div>
        <div className="text-2xl font-bold text-[#F5C563] mb-2">{TT('shareTitle')}</div>
        <p className="text-sm text-slate-300 mb-4">{TT('shareSub')}</p>
        <button className="px-4 py-2 rounded bg-[#F5C563] text-[#070B14] text-sm font-medium">Copy Text</button>
        <button className="px-4 py-2 rounded bg-white/5 border border-[#F5C563]/30 text-[#F5C563] text-sm">Close</button>
      </div>
    </section>
  );
}