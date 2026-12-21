import React, { useMemo, useState } from 'react';
import { useLocalStorage } from '../lib/storage';
import type { Lang } from '../lib/types';

interface SavedNode {
  id: string;
  label: string;
  shlokaId?: string;
  summary?: string;
}

export default function MemoryGraph({ lang }: { lang: Lang }) {
  const isBn = lang === 'bn';
  const [saved] = useLocalStorage<Array<{ id: string; category?: string; shlokaId?: string; situation?: string }>>(
    'advice-cards',
    []
  );
  const [selected, setSelected] = useState<SavedNode | null>(null);

  const nodes = useMemo<SavedNode[]>(() => {
    if (saved.length === 0) return [];
    return saved.slice(0, 8).map((item) => ({
      id: item.id,
      label: item.shlokaId ? `Gita ${item.shlokaId}` : item.category || 'Node',
      shlokaId: item.shlokaId,
      summary: item.situation,
    }));
  }, [saved]);

  return (
    <div className="max-w-2xl mx-auto p-6 rounded-3xl border border-[#22D3EE]/30 bg-white/[0.04] backdrop-blur-xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          ◈ {isBn ? 'উইজডম মেমোরি গ্রাফ' : 'Wisdom Memory Graph'}
        </h2>
        <span className="text-xs text-[#22D3EE]">
          {nodes.length} {isBn ? 'টি নোড' : 'Nodes'}
        </span>
      </div>

      {nodes.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <div className="text-4xl">🪷</div>
          <p className="text-sm text-slate-300">
            {isBn
              ? 'এখনো কোনো মেমোরি নোড নেই। সিদ্ধান্ত ইঞ্জিন থেকে রেজাল্ট সেভ করুন।'
              : 'No memory nodes yet. Save a guidance card from Decision Engine to build your graph.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <svg viewBox="0 0 360 220" className="w-full h-56 rounded-2xl bg-[#070B14]/70 border border-white/10">
            {nodes.map((node, i) => {
              const angle = (i * Math.PI * 2) / nodes.length;
              const x = 180 + Math.cos(angle) * 110;
              const y = 110 + Math.sin(angle) * 72;
              return (
                <g key={node.id} onClick={() => setSelected(node)} className="cursor-pointer">
                  <line x1={180} y1={110} x2={x} y2={y} stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="1.5" />
                  <circle cx={x} cy={y} r={22} fill="#0f172a" stroke="#F5C563" strokeWidth="1.5" />
                  <text x={x} y={y + 3} textAnchor="middle" fill="#e2e8f0" fontSize="9">
                    {node.label}
                  </text>
                </g>
              );
            })}
            <circle cx={180} cy={110} r={26} fill="#0f172a" stroke="#F5C563" strokeWidth="2" />
            <text x={180} y={116} textAnchor="middle" fontSize="18">🪷</text>
          </svg>

          {selected && (
            <div className="p-4 rounded-2xl bg-[#070B14]/80 border border-[#F5C563]/35 text-xs space-y-1">
              <div className="font-semibold text-[#F5C563]">{selected.label}</div>
              <p className="text-slate-300">{selected.summary || (isBn ? 'বিস্তারিত সংরক্ষিত নেই।' : 'No summary saved.')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
