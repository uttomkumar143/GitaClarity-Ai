import type { LocalizedText } from '../../types/gita';

export interface ChapterModuleData {
  chapter: number;
  verseCount: number;
  sanskritName: string;
  title: LocalizedText;
  summary: LocalizedText;
  verifiedVerseIds: string[];
}
