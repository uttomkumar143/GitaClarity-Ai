export type Language = 'bn' | 'en' | 'hi';

export type ThemeMode = 'light' | 'dark';

export type NavRoute =
  | 'home'
  | 'ask'
  | 'decide'
  | 'daily'
  | 'library'
  | 'topics'
  | 'graph'
  | 'meditate'
  | 'actions'
  | 'mygita'
  | 'settings';

export type VerseStatus = 'DRAFT' | 'SUBMITTED' | 'REVIEW' | 'VERIFIED' | 'PUBLISHED' | 'WITHDRAWN';

export type InterpretationLens = 'modern' | 'advaita' | 'bhakti';

export type TopicId =
  | 'anxiety'
  | 'duty'
  | 'grief'
  | 'anger'
  | 'purpose'
  | 'relationships'
  | 'self_control'
  | 'work';

export interface LocalizedText {
  bn: string;
  en: string;
  hi: string;
}

export interface ChapterMeta {
  number: number;
  verseCount: number;
  sanskritName: string;
  title: LocalizedText;
  summary: LocalizedText;
}

export interface VerseProvenanceFields {
  translator?: string;
  license?: string;
  reviewer?: string;
  reviewStatus?: string;
}

export interface VerseRecord {
  id: string; // e.g. "BG-2.47"
  chapter: number;
  verse: number;
  editionId: 'standard-700';
  status: VerseStatus;
  sanskrit: string;
  transliteration: string;
  translation: LocalizedText;
  context: LocalizedText; // Pre-verse story context ("What happened before this verse?")
  whyThisVerse: LocalizedText;
  whatItDoesNotMean: LocalizedText;
  interpretations: {
    modern: LocalizedText;
    advaita: LocalizedText;
    bhakti: LocalizedText;
  };
  topics: TopicId[];
  keywords: string[];
  sourceAttribution: string;
  checksum: string; // FNV-1a / deterministic integrity hash
  provenance?: VerseProvenanceFields;
}

export interface FeelingStarter {
  id: string;
  label: LocalizedText;
  category: TopicId | 'other';
  verseIds: string[];
  promptHint: LocalizedText;
}

export interface TopicHubItem {
  id: TopicId;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  verseIds: string[];
}

export interface DailyDilemma {
  id: string;
  title: LocalizedText;
  scenario: LocalizedText;
  question: LocalizedText;
  recommendedVerseId: string;
  starterId: string;
}

export interface SafetyResult {
  triggered: boolean;
  category: 'self_harm' | 'violence' | 'abuse' | 'medical' | null;
  matchedTerm: string | null;
  context?: 'direct_intent' | 'third_party_danger' | 'educational' | 'negation' | 'fictional_historical' | 'ambiguous_distress' | 'none';
}

export interface DecisionOption {
  id: 'A' | 'B' | 'C';
  title: string;
  benefit: string;
  risk: string;
  longTermCost?: string;
  worstCaseRisk?: string;
  reversibility?: 'easy' | 'moderate' | 'hard';
  reversibilityLabel?: string;
  riskLevel?: 'low' | 'medium' | 'high';
  riskLevelLabel?: string;
  horizon?: 'short' | 'long';
  horizonLabel?: string;
  impactedValues?: string;
}

export interface ActionTask {
  id: string;
  title: string;
  duration: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  createdAt: string;
  sourceVerseId?: string;
  decisionId?: string;
  checkInNote?: string;
}

export interface DecisionRecord {
  id: string;
  createdAt: string;
  situation: string;
  starterId: string;
  reflections: {
    factsVsAssumptions: string;
    withinControl: string;
    dutyAndImpact: string;
  };
  matchedVerseIds: string[];
  noMatch: boolean;
  options: DecisionOption[];
  selectedOption?: 'A' | 'B' | 'C';
  followUpNote?: string;
  checkedInAt?: string;
  guna?: 'sattva' | 'rajas' | 'tamas';
  biasLabel?: string;
  devilsAdvocateQuestions?: string[];
  guardrailNote?: string;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  title: string;
  body: string;
  mood?: string;
  relatedVerseId?: string;
}

export interface ContentReport {
  id: string;
  verseId: string;
  reason: string;
  createdAt: string;
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  showDaysActive: boolean;
  gentleSound: boolean;
  defaultLens: InterpretationLens;
}

export interface AppPersistedState {
  readVerseIds: string[];
  savedVerseIds: string[];
  lastReadVerseId: string;
  daysActive: string[]; // ISO YYYY-MM-DD dates (optional, guilt-free)
  decisions: DecisionRecord[];
  actionTasks: ActionTask[];
  journalEntries: JournalEntry[];
  contentReports: ContentReport[];
  settings: AppSettings;
  corpusVersion: string;
}
