/**
 * Canonical Speaker Attribution for the Standard-700 Bhagavad Gita (corpus 2026.12.v9).
 * Derived deterministically from the 59 `उवाच` transitions in the verified Devanagari text
 * plus narrator bridge verse BG-2.10 (spoken by Sanjaya).
 */

export type VerseSpeaker = 'krishna' | 'arjuna' | 'sanjaya' | 'dhritarashtra';

export const SPEAKER_CODE: Record<VerseSpeaker, 0 | 1 | 2 | 3> = {
  krishna: 0,
  arjuna: 1,
  sanjaya: 2,
  dhritarashtra: 3,
};

export const SPEAKER_FROM_CODE: readonly VerseSpeaker[] = [
  'krishna',
  'arjuna',
  'sanjaya',
  'dhritarashtra',
] as const;

export const SPEAKER_LABELS: Record<VerseSpeaker, { bn: string; en: string; hi: string }> = {
  krishna: {
    bn: 'শ্রীকৃষ্ণ উবাচ',
    en: 'Shri Krishna speaks',
    hi: 'श्रीकृष्ण उवाच',
  },
  arjuna: {
    bn: 'অর্জুন উবাচ',
    en: 'Arjuna speaks',
    hi: 'अर्जुन उवाच',
  },
  sanjaya: {
    bn: 'সঞ্জয় উবাচ',
    en: 'Sanjaya narrates',
    hi: 'संजय उवाच',
  },
  dhritarashtra: {
    bn: 'ধৃতরাষ্ট্র উবাচ',
    en: 'Dhritarashtra speaks',
    hi: 'धृतराष्ट्र उवाच',
  },
};

export const CHAPTER_MAX_VERSES: Readonly<Record<number, number>> = {
  1: 47, 2: 72, 3: 43, 4: 42, 5: 29, 6: 47,
  7: 30, 8: 28, 9: 34, 10: 42, 11: 55, 12: 20,
  13: 34, 14: 27, 15: 20, 16: 24, 17: 28, 18: 78,
};

/**
 * Exact canonical contiguous speaker ranges [chapter, startVerse, endVerse, speaker]
 * summing cleanly to all 700 verses of the Standard-700 edition (BG-13.1..BG-13.34).
 */
const SPEAKER_RANGES: ReadonlyArray<readonly [number, number, number, VerseSpeaker]> = [
  [1, 1, 1, 'dhritarashtra'],
  [1, 2, 20, 'sanjaya'],
  [1, 21, 23, 'arjuna'],
  [1, 24, 27, 'sanjaya'],
  [1, 28, 46, 'arjuna'],
  [1, 47, 47, 'sanjaya'],

  [2, 1, 1, 'sanjaya'],
  [2, 2, 3, 'krishna'],
  [2, 4, 8, 'arjuna'],
  [2, 9, 10, 'sanjaya'],
  [2, 11, 53, 'krishna'],
  [2, 54, 54, 'arjuna'],
  [2, 55, 72, 'krishna'],

  [3, 1, 2, 'arjuna'],
  [3, 3, 35, 'krishna'],
  [3, 36, 36, 'arjuna'],
  [3, 37, 43, 'krishna'],

  [4, 1, 3, 'krishna'],
  [4, 4, 4, 'arjuna'],
  [4, 5, 42, 'krishna'],

  [5, 1, 1, 'arjuna'],
  [5, 2, 29, 'krishna'],

  [6, 1, 32, 'krishna'],
  [6, 33, 34, 'arjuna'],
  [6, 35, 36, 'krishna'],
  [6, 37, 39, 'arjuna'],
  [6, 40, 47, 'krishna'],

  [7, 1, 30, 'krishna'],

  [8, 1, 2, 'arjuna'],
  [8, 3, 28, 'krishna'],

  [9, 1, 34, 'krishna'],

  [10, 1, 11, 'krishna'],
  [10, 12, 18, 'arjuna'],
  [10, 19, 42, 'krishna'],

  [11, 1, 4, 'arjuna'],
  [11, 5, 8, 'krishna'],
  [11, 9, 14, 'sanjaya'],
  [11, 15, 31, 'arjuna'],
  [11, 32, 34, 'krishna'],
  [11, 35, 35, 'sanjaya'],
  [11, 36, 46, 'arjuna'],
  [11, 47, 49, 'krishna'],
  [11, 50, 50, 'sanjaya'],
  [11, 51, 51, 'arjuna'],
  [11, 52, 55, 'krishna'],

  [12, 1, 1, 'arjuna'],
  [12, 2, 20, 'krishna'],

  [13, 1, 34, 'krishna'],

  [14, 1, 20, 'krishna'],
  [14, 21, 21, 'arjuna'],
  [14, 22, 27, 'krishna'],

  [15, 1, 20, 'krishna'],

  [16, 1, 24, 'krishna'],

  [17, 1, 1, 'arjuna'],
  [17, 2, 28, 'krishna'],

  [18, 1, 1, 'arjuna'],
  [18, 2, 72, 'krishna'],
  [18, 73, 73, 'arjuna'],
  [18, 74, 78, 'sanjaya'],
];

const SPEAKER_MAP = new Map<string, VerseSpeaker>();
for (const [ch, start, end, speaker] of SPEAKER_RANGES) {
  for (let v = start; v <= end; v++) {
    SPEAKER_MAP.set(`BG-${ch}.${v}`, speaker);
  }
}

export function getVerifiedVerseSpeaker(verseId: string): VerseSpeaker | null {
  const norm = verseId.trim().toUpperCase();
  return SPEAKER_MAP.get(norm) ?? null;
}

export function getVerseSpeaker(verseId: string): VerseSpeaker {
  const norm = verseId.trim().toUpperCase();
  return SPEAKER_MAP.get(norm) ?? 'krishna';
}

export function getVerseSpeakerCode(verseId: string): 0 | 1 | 2 | 3 {
  return SPEAKER_CODE[getVerseSpeaker(verseId)];
}

export function getChapterSpeakerRatio(chapter: number): Record<VerseSpeaker, number> {
  const out: Record<VerseSpeaker, number> = { krishna: 0, arjuna: 0, sanjaya: 0, dhritarashtra: 0 };
  const max = CHAPTER_MAX_VERSES[chapter] ?? 0;
  for (let v = 1; v <= max; v++) {
    out[getVerseSpeaker(`BG-${chapter}.${v}`)]++;
  }
  return out;
}

export function computeSpeakerCounts(): Record<VerseSpeaker, number> & { total: number } {
  const out = { krishna: 0, arjuna: 0, sanjaya: 0, dhritarashtra: 0, total: 0 };
  for (const sp of SPEAKER_MAP.values()) {
    out[sp]++;
    out.total++;
  }
  return out;
}
