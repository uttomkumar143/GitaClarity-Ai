// Shared domain types for GitaClarity AI v2.0
// These mirror the Worker API contract (worker/src/engine.ts) and the D1 schema.

export type CategoryId =
  | 'indecision'
  | 'anger'
  | 'fear'
  | 'relationship'
  | 'focus'
  | 'career';

export type Lang = 'en' | 'bn';

export type PerspectiveId = 'modern' | 'advaita' | 'bhakti';

export type ThemeId =
  | 'sunrise'
  | 'lamp'
  | 'river'
  | 'sky'
  | 'tree'
  | 'mountain'
  | 'wheel'
  | 'lotus'
  | 'moon'
  | 'fire'
  | 'storm'
  | 'lake'
  | 'ocean'
  | 'path';

export interface Bilingual {
  en: string;
  bn: string;
}

export interface Perspectives {
  modern: Bilingual;
  advaita: Bilingual;
  bhakti: Bilingual;
}

/** One verified Bhagavad Gita verse. Rows in D1 `shlokas` map 1:1 to this shape. */
export interface Shloka {
  id: string; // "2.47" = chapter 2, verse 47
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  english: string;
  bengali: string;
  perspectives: Perspectives;
  tags: string[];
  categories: CategoryId[];
  theme: ThemeId;
  concept: Bilingual;
}

/** Serene, dharmic visual guidance returned by /api/visualize and embedded in every result. */
export interface VisualGuidance {
  theme: ThemeId;
  image_url: string; // data:image/svg+xml URL, or /api/media/... when an R2 asset exists
  alt: Bilingual;
  caption: Bilingual; // the 1-line "Why this image?" caption
  name: Bilingual;
}

export interface InnerMirror {
  ego_pattern: string;
  emotion: string;
  shadow: string;
  reframe: string;
}

export interface ActionItem {
  id: string;
  text: string;
}

export interface ActionPlan {
  title: string;
  items: ActionItem[];
}

export interface WarningInsight {
  title: string;
  text: string;
  antidote: string;
}

export interface NodePath {
  emotion: string;
  concept: string;
  clarity: string;
}

export type ResultSource = 'gemini' | 'local' | 'worker-local';

/** The complete 4-part guidance produced for one situation. */
export interface AnalysisResult {
  id: string;
  created_at: string;
  category: CategoryId;
  situation: string;
  language: Lang;
  selected_shloka_id: string;
  shloka: Shloka;
  why_this_shloka: string;
  inner_mirror: InnerMirror;
  action_plan: ActionPlan;
  warning: WarningInsight;
  visual: VisualGuidance;
  node_path: NodePath;
  safety_note: string | null;
  source: ResultSource;
}

/** POST /api/analyze request body */
export interface AnalyzeRequest {
  category: CategoryId;
  situation: string;
  language: Lang;
  history?: { category: CategoryId; shloka_id: string }[];
}

/** POST /api/visualize request body */
export interface VisualizeRequest {
  shloka_id?: string;
  theme?: ThemeId;
  category?: CategoryId;
  language?: Lang;
}

// ---------------------------------------------------------------------------
// Local store (localStorage)
// ---------------------------------------------------------------------------

export interface ActionLogItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ActionLogEntry {
  id: string;
  analysis_id: string;
  created_at: string;
  category: CategoryId;
  shloka_id: string;
  title: string;
  items: ActionLogItem[];
  clarity_score: number | null; // 1..5
}

export type MemoryNodeKind = 'emotion' | 'concept' | 'shloka' | 'clarity';

export interface MemoryNode {
  id: string;
  kind: MemoryNodeKind;
  label_en: string;
  label_bn: string;
  analysis_ids: string[];
  category?: CategoryId;
  shloka_id?: string;
  created_at: string;
}

export interface MemoryEdge {
  id: string;
  from: string;
  to: string;
}

export interface MemoryGraphData {
  nodes: MemoryNode[];
  edges: MemoryEdge[];
}

export interface DailyDilemmaChoice {
  id: string;
  label: Bilingual;
  consequence: Bilingual;
  is_best: boolean;
  shloka_id: string;
}

export interface DailyDilemma {
  id: string;
  category: CategoryId;
  title: Bilingual;
  scenario: Bilingual;
  choices: DailyDilemmaChoice[];
  insight: Bilingual;
}

export interface Store {
  analyses: Record<string, AnalysisResult>;
  log: ActionLogEntry[];
  memory: MemoryGraphData;
  dilemmaAnswers: Record<string, string>; // date (YYYY-MM-DD) -> choice id
}

export interface HealthInfo {
  ok: boolean;
  service: string;
  version: string;
  gemini: boolean;
  d1: boolean;
  shlokas?: number;
}
