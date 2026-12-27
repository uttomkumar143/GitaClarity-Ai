import { useEffect, useState } from 'react';
import type { Language } from '../types/gita';

type YogaPath = 'karma' | 'jnana' | 'bhakti' | 'dhyana';

interface WisdomNode {
  chapter: number;
  x: number; // percent 0..100
  y: number; // percent 0..100
  yoga: YogaPath;
  label: Record<Language, string>;
}

const YOGA_COLORS: Record<YogaPath, string> = {
  karma: '#E9C87A',
  dhyana: '#7DD3FC',
  bhakti: '#F5C563',
  jnana: '#C4B5FD',
};

const YOGA_NAMES: Record<YogaPath, Record<Language, string>> = {
  karma: { bn: 'কর্মযোগ', en: 'Karma Yoga', hi: 'कर्मयोग' },
  dhyana: { bn: 'ধ্যানযোগ', en: 'Dhyana Yoga', hi: 'ध्यानयोग' },
  bhakti: { bn: 'ভক্তিযোগ', en: 'Bhakti Yoga', hi: 'भक्तियोग' },
  jnana: { bn: 'জ্ঞানযোগ', en: 'Jnana Yoga', hi: 'ज्ञानयोग' },
};

// 18 canonical chapters gently distributed around the outer field so center text stays clear
const CHAPTER_NODES: readonly WisdomNode[] = [
  { chapter: 1, x: 7, y: 18, yoga: 'karma', label: { bn: 'অধ্যায় ১ · অর্জুন বিষাদ', en: 'Ch 1 · Arjuna’s Grief', hi: 'अध्याय 1 · अर्जुन विषाद' } },
  { chapter: 2, x: 16, y: 11, yoga: 'jnana', label: { bn: 'অধ্যায় ২ · সাংখ্য যোগ', en: 'Ch 2 · Sankhya Yoga', hi: 'अध्याय 2 · सांख्य योग' } },
  { chapter: 3, x: 85, y: 14, yoga: 'karma', label: { bn: 'অধ্যায় ৩ · কর্মযোগ', en: 'Ch 3 · Karma Yoga', hi: 'अध्याय 3 · कर्मयोग' } },
  { chapter: 4, x: 93, y: 26, yoga: 'jnana', label: { bn: 'অধ্যায় ৪ · জ্ঞানকর্ম', en: 'Ch 4 · Wisdom & Action', hi: 'अध्याय 4 · ज्ञानकर्म' } },
  { chapter: 5, x: 6, y: 42, yoga: 'karma', label: { bn: 'অধ্যায় ৫ · কর্মসন্ন্যাস', en: 'Ch 5 · Renunciation', hi: 'अध्याय 5 · कर्मसंन्यास' } },
  { chapter: 6, x: 92, y: 48, yoga: 'dhyana', label: { bn: 'অধ্যায় ৬ · ধ্যানযোগ', en: 'Ch 6 · Dhyana Yoga', hi: 'अध्याय 6 · ध्यानयोग' } },
  { chapter: 7, x: 11, y: 68, yoga: 'bhakti', label: { bn: 'অধ্যায় ৭ · জ্ঞানবিজ্ঞান', en: 'Ch 7 · Knowledge & Realization', hi: 'अध्याय 7 · ज्ञानविज्ञान' } },
  { chapter: 8, x: 89, y: 72, yoga: 'dhyana', label: { bn: 'অধ্যায় ৮ · অক্ষরব্রহ্ম', en: 'Ch 8 · Imperishable Self', hi: 'अध्याय 8 · अक्षरब्रह्म' } },
  { chapter: 9, x: 24, y: 86, yoga: 'bhakti', label: { bn: 'অধ্যায় ৯ · রাজবিদ্যা', en: 'Ch 9 · Sovereign Secret', hi: 'अध्याय 9 · राजविद्या' } },
  { chapter: 10, x: 76, y: 88, yoga: 'bhakti', label: { bn: 'অধ্যায় ১০ · বিভূতি', en: 'Ch 10 · Divine Splendors', hi: 'अध्याय 10 · विभूति' } },
  { chapter: 11, x: 46, y: 8, yoga: 'bhakti', label: { bn: 'অধ্যায় ১১ · বিশ্বরূপ', en: 'Ch 11 · Cosmic Form', hi: 'अध्याय 11 · विश्वरूप' } },
  { chapter: 12, x: 62, y: 12, yoga: 'bhakti', label: { bn: 'অধ্যায় ১২ · ভক্তিযোগ', en: 'Ch 12 · Bhakti Yoga', hi: 'अध्याय 12 · भक्तियोग' } },
  { chapter: 13, x: 18, y: 54, yoga: 'jnana', label: { bn: 'অধ্যায় ১৩ · ক্ষেত্র-ক্ষেত্রজ্ঞ', en: 'Ch 13 · Field & Knower', hi: 'अध्याय 13 · क्षेत्र-क्षेत्रज्ञ' } },
  { chapter: 14, x: 82, y: 58, yoga: 'jnana', label: { bn: 'অধ্যায় ১৪ · গুণত্রয়', en: 'Ch 14 · Three Gunas', hi: 'अध्याय 14 · गुणत्रय' } },
  { chapter: 15, x: 35, y: 92, yoga: 'jnana', label: { bn: 'অধ্যায় ১৫ · পুরুষোত্তম', en: 'Ch 15 · Supreme Spirit', hi: 'अध्याय 15 · पुरुषोत्तम' } },
  { chapter: 16, x: 64, y: 91, yoga: 'karma', label: { bn: 'অধ্যায় ১৬ · দৈবাসুর সম্পদ', en: 'Ch 16 · Inner Virtues', hi: 'अध्याय 16 · दैवासुर संपद' } },
  { chapter: 17, x: 32, y: 14, yoga: 'dhyana', label: { bn: 'অধ্যায় ১৭ · শ্রদ্ধাত্রয়', en: 'Ch 17 · Threefold Faith', hi: 'अध्याय 17 · श्रद्धात्रय' } },
  { chapter: 18, x: 50, y: 93, yoga: 'karma', label: { bn: 'অধ্যায় ১৮ · মোক্ষসন্ন্যাস', en: 'Ch 18 · Liberation in Action', hi: 'अध्याय 18 · मोक्षसंन्यास' } },
];

const EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 16], [16, 10], [10, 11], [11, 2], [2, 3],
  [0, 4], [4, 12], [12, 6], [6, 8], [8, 14], [14, 17],
  [17, 15], [15, 9], [9, 7], [7, 13], [13, 5], [5, 3],
];

interface MemoryNodesBgProps {
  language: Language;
  onSelectChapter?: (chapter: number) => void;
  interactive?: boolean;
  className?: string;
}

/**
 * Interactive floating constellation representing the 18 Chapters & 4 Yogas
 * (Karma, Jnana, Bhakti, Dhyana). Respects prefers-reduced-motion cleanly.
 */
export function MemoryNodesBg({
  language,
  onSelectChapter,
  interactive = true,
  className = '',
}: MemoryNodesBgProps) {
  const [selected, setSelected] = useState<WisdomNode | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-label={language === 'bn' ? '১৮ অধ্যায় ও ৪ যোগের আলোক-মানচিত্র' : language === 'hi' ? '18 अध्याय और 4 योगों का मानचित्र' : '18 Chapters and 4 Yogas constellation'}
    >
      {/* Delicate glowing connection lines */}
      <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {EDGES.map(([a, b], i) => {
          const na = CHAPTER_NODES[a];
          const nb = CHAPTER_NODES[b];
          return (
            <line
              key={i}
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              stroke="#C89B3C"
              strokeOpacity="0.28"
              strokeWidth="0.18"
              strokeDasharray="1.4 1.8"
            />
          );
        })}
      </svg>

      {/* 18 Floating chapter nodes */}
      {CHAPTER_NODES.map((node, idx) => {
        const color = YOGA_COLORS[node.yoga];
        const isActive = selected?.chapter === node.chapter;
        return (
          <button
            key={node.chapter}
            type="button"
            disabled={!interactive}
            onClick={() => {
              setSelected((prev) => (prev?.chapter === node.chapter ? null : node));
              onSelectChapter?.(node.chapter);
            }}
            aria-label={node.label[language]}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              animationDelay: `${(idx % 6) * 0.65}s`,
            }}
            className={`${interactive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'} absolute -translate-x-1/2 -translate-y-1/2 group min-w-[26px] min-h-[26px] flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87A] ${reducedMotion ? '' : 'gc-node-float'}`}
          >
            <span
              className="block rounded-full transition-transform duration-200 group-hover:scale-125"
              style={{
                width: isActive ? 11 : node.chapter === 2 || node.chapter === 18 ? 9 : 6.5,
                height: isActive ? 11 : node.chapter === 2 || node.chapter === 18 ? 9 : 6.5,
                backgroundColor: color,
                boxShadow: `0 0 ${isActive ? 18 : 11}px ${color}`,
                opacity: isActive ? 1 : 0.72,
              }}
            />
          </button>
        );
      })}

      {/* Floating glass tooltip for tapped/clicked node */}
      {selected && (
        <div
          role="status"
          className="pointer-events-auto gc-glass absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-2 rounded-full flex items-center gap-2 text-xs text-slate-100 max-w-[92%]"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: YOGA_COLORS[selected.yoga] }}
          />
          <span className="truncate font-medium">{selected.label[language]}</span>
          <span className="text-[#E9C87A] shrink-0">· {YOGA_NAMES[selected.yoga][language]}</span>
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Dismiss chapter tooltip"
            className="ml-1 text-slate-400 hover:text-white cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
