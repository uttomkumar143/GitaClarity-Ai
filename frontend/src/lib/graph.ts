import type { AdviceResult, MemoryNode } from './types';

/**
 * Turn a saved advice card into a 4-node chain:
 * Feeling (category) → Principle (ego pattern) → Verse (verified shloka) → Clarity (action)
 */
export function adviceToNodes(advice: AdviceResult): MemoryNode[] {
  const root = `n_${advice.id}`;
  const categoryNode: MemoryNode = {
    id: `${root}_feeling`,
    kind: 'feeling',
    label: { en: categoryTitle(advice.category), bn: categoryTitleBn(advice.category) },
    x: 0.12,
    y: 0.72,
    linksTo: [`${root}_principle`],
    advice,
  };
  const principleNode: MemoryNode = {
    id: `${root}_principle`,
    kind: 'principle',
    label: advice.innerMirror.egoPattern,
    x: 0.38,
    y: 0.3,
    linksTo: [`${root}_verse`],
    advice,
  };
  const verseNode: MemoryNode = {
    id: `${root}_verse`,
    kind: 'verse',
    label: { en: `Gita ${advice.selected_shloka_id}`, bn: `গীতা ${advice.selected_shloka_id}` },
    x: 0.64,
    y: 0.66,
    linksTo: [`${root}_clarity`],
    shlokaId: advice.selected_shloka_id,
    advice,
  };
  const clarityNode: MemoryNode = {
    id: `${root}_clarity`,
    kind: 'clarity',
    label: { en: 'Clarity', bn: 'স্পষ্টতা' },
    x: 0.88,
    y: 0.28,
    linksTo: [],
    advice,
  };
  return [categoryNode, principleNode, verseNode, clarityNode];
}

export function buildSeedGraph(): MemoryNode[] {
  return [
    {
      id: 'seed_fear',
      kind: 'feeling',
      label: { en: 'Fear', bn: 'ভয়' },
      x: 0.1,
      y: 0.34,
      linksTo: ['seed_duty'],
    },
    {
      id: 'seed_duty',
      kind: 'principle',
      label: { en: 'Duty', bn: 'কর্তব্য' },
      x: 0.36,
      y: 0.7,
      linksTo: ['seed_verse'],
    },
    {
      id: 'seed_verse',
      kind: 'verse',
      label: { en: 'Gita 2.47', bn: 'গীতা ২.৪৭' },
      x: 0.64,
      y: 0.32,
      linksTo: ['seed_clarity'],
      shlokaId: '2.47',
    },
    {
      id: 'seed_clarity',
      kind: 'clarity',
      label: { en: 'Clarity', bn: 'স্পষ্টতা' },
      x: 0.9,
      y: 0.66,
      linksTo: [],
    },
  ];
}

function categoryTitle(c: AdviceResult['category']): string {
  const map: Record<string, string> = {
    indecision: 'Indecision',
    anger: 'Anger',
    fear: 'Fear',
    relationship: 'Relationship',
    focus: 'Focus',
    career: 'Career',
  };
  return map[c] ?? c;
}

function categoryTitleBn(c: AdviceResult['category']): string {
  const map: Record<string, string> = {
    indecision: 'সিদ্ধান্তহীনতা',
    anger: 'ক্রোধ',
    fear: 'ভয়',
    relationship: 'সম্পর্ক',
    focus: 'মনোযোগ',
    career: 'কর্ম ও কর্তব্য',
  };
  return map[c] ?? c;
}