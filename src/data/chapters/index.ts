import type { ChapterModuleData } from './types';

const LOADERS: Record<number, () => Promise<{ default: ChapterModuleData }>> = {
  1: () => import('./ch-01'),
  2: () => import('./ch-02'),
  3: () => import('./ch-03'),
  4: () => import('./ch-04'),
  5: () => import('./ch-05'),
  6: () => import('./ch-06'),
  7: () => import('./ch-07'),
  8: () => import('./ch-08'),
  9: () => import('./ch-09'),
  10: () => import('./ch-10'),
  11: () => import('./ch-11'),
  12: () => import('./ch-12'),
  13: () => import('./ch-13'),
  14: () => import('./ch-14'),
  15: () => import('./ch-15'),
  16: () => import('./ch-16'),
  17: () => import('./ch-17'),
  18: () => import('./ch-18'),
};

const moduleCache = new Map<number, ChapterModuleData>();

/**
 * Lazy-loads a single Bhagavad Gita chapter module on demand and caches it in memory.
 * Keeps initial app boot instant and offline-ready with zero remote requests.
 */
export async function loadChapterModule(chapterNumber: number): Promise<ChapterModuleData | null> {
  if (moduleCache.has(chapterNumber)) {
    return moduleCache.get(chapterNumber) || null;
  }
  const loader = LOADERS[chapterNumber];
  if (!loader) return null;
  const mod = await loader();
  moduleCache.set(chapterNumber, mod.default);
  return mod.default;
}

export function getCachedChapterModule(chapterNumber: number): ChapterModuleData | null {
  return moduleCache.get(chapterNumber) || null;
}

export const CHAPTER_MODULE_COUNT = Object.keys(LOADERS).length;
export type { ChapterModuleData } from './types';
