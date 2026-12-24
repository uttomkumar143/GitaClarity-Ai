// Auto-generated wrapper for src/data/semanticIndex.json (run: npm run build:semantic)
import rawSemanticIndex from './semanticIndex.json';

export interface SemanticIndexData {
  version: number;
  corpusVersion: string;
  dimensions: number;
  verseCount: number;
  avgDocLen: number;
  ids: string[];
  meta: number[][];
  speakers?: number[];
  docLen: number[];
  vectorsB64: string;
  topConcepts: number[][];
  vocab: string[];
  idf: number[];
  postings: number[][];
  graph: number[][];
}

export const SEMANTIC_INDEX: SemanticIndexData = rawSemanticIndex as SemanticIndexData;
