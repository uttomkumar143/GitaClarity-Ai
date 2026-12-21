export type Lang = 'en' | 'bn' | 'hi';

export type CategoryId =
  | 'indecision'
  | 'anger'
  | 'fear'
  | 'relationship'
  | 'focus'
  | 'career';

export type PerspectiveId = 'modern' | 'advaita' | 'bhakti';

export interface Localized {
  en: string;
  bn: string;
}

export interface Shloka {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  meaning: Localized;
  perspectives: {
    modern: Localized;
    advaita: Localized;
    bhakti: Localized;
  };
  tags: CategoryId[];
}

export interface ActionPlanItem {
  id: string;
  text: Localized;
  done?: boolean;
}

export interface Warning {
  title: Localized;
  body: Localized;
}

export interface InnerMirror {
  egoPattern: Localized;
  hiddenFear: Localized;
}

export type View = 'home' | 'decide' | 'analyze-step' | 'result' | 'daily' | 'log' | 'share' | 'graph';

export type VisualThemeKey =
  | 'dawn-lamp'
  | 'storm-ocean'
  | 'mountain-path'
  | 'kalpavriksha'
  | 'lotus-pond'
  | 'chariot-dawn';

export interface AdviceResult {
  id: string;
  createdAt: string;
  lang: Lang;
  perspective: PerspectiveId;
  category: CategoryId;
  situation: string;
  selected_shloka_id: string;
  shloka: Shloka;
  innerMirror: InnerMirror;
  actionPlan: ActionPlanItem[];
  warning: Warning;
  visual: {
    theme: VisualThemeKey;
    caption: Localized;
  };
  sources: 'local' | 'worker';
}

export interface MemoryNode {
  id: string;
  label: Localized;
  kind: 'feeling' | 'principle' | 'verse' | 'clarity';
  x: number;
  y: number;
  linksTo: string[];
  shlokaId?: string;
  advice?: AdviceResult;
}

export interface DilemmaChoice {
  id: string;
  text: Localized;
  consequence: Localized;
  tone: 'dharmic' | 'neutral' | 'reactive';
  shlokaId: string;
}

export interface DailyDilemma {
  id: string;
  dateKey: string;
  title: Localized;
  scenario: Localized;
  choices: DilemmaChoice[];
}

export interface ApiError {
  error: string;
  detail?: string;
}

export const CATEGORIES: { id: CategoryId; label: Localized; sanskrit: string; icon: string }[] = [
  { id: 'indecision', label: { en: 'Indecision', bn: 'সিদ্ধান্তহীনতা' }, sanskrit: 'विमोह', icon: 'scales' },
  { id: 'anger', label: { en: 'Anger', bn: 'ক্রোধ' }, sanskrit: 'क्रोध', icon: 'flame' },
  { id: 'fear', label: { en: 'Fear', bn: 'ভয়' }, sanskrit: 'भय', icon: 'shield' },
  { id: 'relationship', label: { en: 'Relationship', bn: 'সম্পর্ক' }, sanskrit: 'सम्बन्ध', icon: 'knot' },
  { id: 'focus', label: { en: 'Focus', bn: 'মনোযোগ' }, sanskrit: 'एकाग्रता', icon: 'target' },
  { id: 'career', label: { en: 'Career & Duty', bn: 'কর্ম ও কর্তব্য' }, sanskrit: 'स्वधर्म', icon: 'path' },
];

export const PERSPECTIVES: { id: PerspectiveId; label: Localized }[] = [
  { id: 'modern', label: { en: 'Modern & Practical', bn: 'আধুনিক ও বাস্তব' } },
  { id: 'advaita', label: { en: 'Advaita', bn: 'অদ্বৈত' } },
  { id: 'bhakti', label: { en: 'Bhakti', bn: 'ভক্তি' } },
];