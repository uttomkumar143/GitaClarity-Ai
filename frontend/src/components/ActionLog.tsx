import React from 'react';
import { useLocalStorage } from '../lib/storage';
import type { Lang } from '../lib/types';

interface LogItem {
  id: string;
  category: string;
  situation: string;
  shlokaId: string;
  actionPlan: { text: string; done: boolean }[];
  clarityScore: number;
  createdAt: string;
}

export default function ActionLog({ lang }: { lang: Lang }) {
  const isBn = lang === 'bn';
  const [saved, setSaved] = useLocalStorage<LogItem[]>('advice-cards', []);

  const completionPct =
    saved.length > 0
      ? Math.round(
          (saved.reduce((sum, a) => {
            const total = a.actionPlan?.length || 1;
            const done = a.actionPlan?.filter((i) => i.done).length || 0;
            return sum + done / total;
          }, 0) /
            saved.length) *
            100
        )
      : 0;

  const toggleStep = (cardId: string, stepIdx: number) => {
    setSaved(
      saved.map((item) =>
        item.id === cardId
          ? {
              ...item,
              actionPlan: item.actionPlan.map((step, i) =>
                i === stepIdx ? { ...step, done: !step.done } : step
              ),
            }
          : item
      )
    );
  };

  const removeItem = (cardId: string) => {
    setSaved(saved.filter((item) => item.id !== cardId));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            {isBn ? 'অ্যাকশন লগ' : 'Action Log'}
          </h2>
          <p className="text-xs text-slate-400">
            {isBn ? 'আপনার সেভ করা ২৪ ঘণ্টার পদক্ষেপসমূহ' : 'Your saved 24-hour action plans'}
          </p>
        </div>
        <div className="px-3 py-1 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/10 text-xs text-[#22D3EE]">
          {completionPct}% {isBn ? 'সম্পন্ন' : 'Done'}
        </div>
      </div>

      {saved.length === 0 ? (
        <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.04] text-center space-y-2">
          <div className="text-3xl">📋</div>
          <p className="text-sm text-slate-300">
            {isBn ? 'এখনো কোনো অ্যাকশন প্ল্যান সেভ করা হয়নি।' : 'No saved action plans yet.'}
          </p>
        </div>
      ) : (
        saved.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-2xl border border-white/10 bg-white/[0.04] space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#F5C563]">
                  {item.category} · Gita {item.shlokaId}
                </div>
                <p className="text-sm text-slate-200 mt-1">{item.situation}</p>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="text-xs text-rose-400 hover:text-rose-300"
              >
                ✕
              </button>
            </div>
            {item.actionPlan && (
              <div className="space-y-1.5">
                {item.actionPlan.map((step, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={step.done}
                      onChange={() => toggleStep(item.id, idx)}
                      className="mt-0.5 accent-[#F5C563]"
                    />
                    <span className={step.done ? 'line-through text-slate-500' : ''}>
                      {step.text}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
