import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { CORPUS_VERSION } from '../src/data/chapters';
import { VERIFIED_VERSES } from '../src/data/verses';
import {
  CANONICAL_VERSE_SEQUENCES,
  CONCEPT_COUNT,
  CONCEPT_DIMENSIONS,
} from '../src/core/concepts';
import { getVerseSpeakerCode } from '../src/core/speakers';
import {
  bytesToBase64,
  normalizeQueryText,
  stemToken,
  tokenize,
} from '../src/core/textNormalize';
import type { TopicId, VerseRecord } from '../src/types/gita';

const TOPIC_ORDER: readonly TopicId[] = [
  'anxiety',
  'duty',
  'grief',
  'anger',
  'purpose',
  'relationships',
  'self_control',
  'work',
];

function computeVerseConceptVector(verse: VerseRecord): Float32Array {
  const vec = new Float32Array(CONCEPT_COUNT);

  const weightedTextFields: Array<{ text: string; weight: number }> = [
    { text: verse.keywords.join(' '), weight: 3.4 },
    { text: verse.translation.en, weight: 2.3 },
    { text: verse.translation.bn, weight: 2.3 },
    { text: verse.translation.hi, weight: 2.3 },
    { text: verse.whyThisVerse.en, weight: 1.7 },
    { text: verse.whyThisVerse.bn, weight: 1.7 },
    { text: verse.whyThisVerse.hi, weight: 1.7 },
    { text: verse.context.en, weight: 1.0 },
    { text: verse.context.bn, weight: 1.0 },
    { text: verse.context.hi, weight: 1.0 },
    { text: verse.interpretations.modern.en, weight: 1.2 },
    { text: verse.interpretations.modern.bn, weight: 1.2 },
    { text: verse.interpretations.modern.hi, weight: 1.2 },
    { text: verse.interpretations.advaita.en, weight: 0.9 },
    { text: verse.interpretations.advaita.bn, weight: 0.9 },
    { text: verse.interpretations.advaita.hi, weight: 0.9 },
    { text: verse.interpretations.bhakti.en, weight: 0.9 },
    { text: verse.interpretations.bhakti.bn, weight: 0.9 },
    { text: verse.interpretations.bhakti.hi, weight: 0.9 },
  ];

  // Prepare normalized text & token sets once per verse
  const fieldNorms = weightedTextFields.map((f) => {
    const norm = normalizeQueryText(f.text);
    const toks = new Set(tokenize(f.text, false));
    return { norm, toks, weight: f.weight };
  });

  const topicSet = new Set<string>(verse.topics);

  for (const dim of CONCEPT_DIMENSIONS) {
    let score = 0;

    // Gentle topic-tag prior
    for (const t of dim.topics) {
      if (topicSet.has(t)) {
        score += 1.45;
      }
    }

    // Score terms across all three languages
    const allTerms = [...dim.terms.en, ...dim.terms.bn, ...dim.terms.hi];
    for (const rawTerm of allTerms) {
      const normTerm = normalizeQueryText(rawTerm);
      if (!normTerm) continue;
      const isPhrase = normTerm.includes(' ');
      const stemmed = isPhrase ? '' : stemToken(normTerm);

      for (const field of fieldNorms) {
        if (isPhrase) {
          if (field.norm.includes(normTerm)) {
            score += field.weight * 1.6;
          }
        } else if (field.toks.has(stemmed) || field.toks.has(normTerm)) {
          score += field.weight;
        }
      }
    }

    // Light chapter-specific thematic priors for canonical chapters
    if (verse.chapter === 1 && (dim.id === 'decision_dilemma' || dim.id === 'grief_loss' || dim.id === 'family_harmony')) score += 0.7;
    if (verse.chapter === 2 && (dim.id === 'equanimity_peace' || dim.id === 'clarity_wisdom')) score += 0.4;
    if (verse.chapter === 3 && (dim.id === 'karma_yoga' || dim.id === 'duty_action')) score += 0.6;
    if (verse.chapter === 4 && (dim.id === 'jnana_yoga' || dim.id === 'clarity_wisdom')) score += 0.5;
    if (verse.chapter === 6 && (dim.id === 'focus_meditation' || dim.id === 'mind_restlessness' || dim.id === 'discipline_habit')) score += 0.65;
    if (verse.chapter === 9 && (dim.id === 'bhakti_yoga' || dim.id === 'devotion_surrender')) score += 0.6;
    if (verse.chapter === 11 && dim.id === 'time_cosmic_order') score += 0.85;
    if (verse.chapter === 12 && (dim.id === 'bhakti_yoga' || dim.id === 'compassion_forgiveness')) score += 0.7;
    if (verse.chapter === 13 && (dim.id === 'jnana_yoga' || dim.id === 'self_knowledge_atman')) score += 0.6;
    if (verse.chapter === 14 && dim.id === 'gunas_balance') score += 0.9;
    if (verse.chapter === 16 && (dim.id === 'truth_ethics' || dim.id === 'ego_pride' || dim.id === 'anger_control')) score += 0.5;
    if (verse.chapter === 17 && (dim.id === 'faith_trust' || dim.id === 'moderation_balance')) score += 0.55;
    if (verse.chapter === 18 && (dim.id === 'freedom_liberation' || dim.id === 'purpose_svadharma')) score += 0.4;

    vec[dim.index] = Math.log1p(Math.max(0, score));
  }

  // L2 normalize
  let normSq = 0;
  for (let i = 0; i < CONCEPT_COUNT; i++) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq);
  if (norm > 0) {
    for (let i = 0; i < CONCEPT_COUNT; i++) vec[i] /= norm;
  }

  return vec;
}

function cosineSim(a: Uint8Array, aOffset: number, b: Uint8Array, bOffset: number): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < CONCEPT_COUNT; i++) {
    const x = a[aOffset + i];
    const y = b[bOffset + i];
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

function main() {
  const published = VERIFIED_VERSES.filter((v) => v.status === 'PUBLISHED').sort((a, b) =>
    a.chapter === b.chapter ? a.verse - b.verse : a.chapter - b.chapter
  );

  if (published.length !== 700) {
    throw new Error(`Expected 700 published verses, found ${published.length}`);
  }

  const N = published.length;
  const ids = published.map((v) => v.id);
  const idxById = new Map<string, number>();
  ids.forEach((id, i) => idxById.set(id, i));

  // 1. Meta + 64-d quantized uint8 vectors + canonical speakers
  const meta: number[][] = [];
  const speakers: number[] = [];
  const rawVectors = new Uint8Array(N * CONCEPT_COUNT);
  const topConcepts: number[][] = [];

  for (let i = 0; i < N; i++) {
    const v = published[i];
    let mask = 0;
    for (const t of v.topics) {
      const bit = TOPIC_ORDER.indexOf(t);
      if (bit >= 0) mask |= 1 << bit;
    }
    const spCode = getVerseSpeakerCode(v.id);
    speakers.push(spCode);
    meta.push([v.chapter, v.verse, mask, spCode]);

    const fvec = computeVerseConceptVector(v);
    const ranked: Array<{ idx: number; val: number }> = [];
    for (let d = 0; d < CONCEPT_COUNT; d++) {
      const q = Math.min(255, Math.max(0, Math.round(fvec[d] * 255)));
      rawVectors[i * CONCEPT_COUNT + d] = q;
      if (q > 0) ranked.push({ idx: d, val: q });
    }
    ranked.sort((a, b) => b.val - a.val);
    topConcepts.push(ranked.slice(0, 3).map((x) => x.idx));
  }

  // 2. Compact Trilingual BM25 Inverted Index
  const docTokensList: Map<string, number>[] = [];
  const docLen: number[] = [];
  const df = new Map<string, number>();
  const termTotalTf = new Map<string, number>();

  let totalDocLen = 0;
  for (let i = 0; i < N; i++) {
    const v = published[i];
    const weightedFields: Array<{ text: string; boost: number }> = [
      { text: v.keywords.join(' '), boost: 3 },
      { text: `${v.translation.en} ${v.translation.bn} ${v.translation.hi}`, boost: 2 },
      { text: `${v.whyThisVerse.en} ${v.whyThisVerse.bn} ${v.whyThisVerse.hi}`, boost: 2 },
      { text: `${v.context.en} ${v.context.bn} ${v.context.hi}`, boost: 1 },
      { text: `${v.interpretations.modern.en} ${v.interpretations.modern.bn} ${v.interpretations.modern.hi}`, boost: 1 },
      { text: `${v.interpretations.advaita.en} ${v.interpretations.advaita.bn} ${v.interpretations.advaita.hi}`, boost: 1 },
      { text: `${v.interpretations.bhakti.en} ${v.interpretations.bhakti.bn} ${v.interpretations.bhakti.hi}`, boost: 1 },
    ];

    const tfMap = new Map<string, number>();
    let dLen = 0;
    for (const field of weightedFields) {
      const toks = tokenize(field.text, false);
      dLen += toks.length;
      for (const tok of toks) {
        tfMap.set(tok, (tfMap.get(tok) ?? 0) + field.boost);
      }
    }

    docTokensList.push(tfMap);
    docLen.push(Math.max(1, dLen));
    totalDocLen += Math.max(1, dLen);

    for (const [tok, count] of tfMap.entries()) {
      df.set(tok, (df.get(tok) ?? 0) + 1);
      termTotalTf.set(tok, (termTotalTf.get(tok) ?? 0) + count);
    }
  }

  const avgDocLen = Number((totalDocLen / N).toFixed(2));

  // Keep informative vocabulary so gzipped artifact stays compact (< 250 KB)
  const candidateTerms: Array<{ term: string; idf: number; score: number }> = [];
  for (const [term, docFreq] of df.entries()) {
    if (docFreq < 2 || docFreq > 280) continue;
    // Drop pure transliteration/noise symbols or excessively long tokens
    if (term.length > 22) continue;
    const idf = Math.log((N - docFreq + 0.5) / (docFreq + 0.5) + 1);
    const totalTf = termTotalTf.get(term) ?? 1;
    // Favor terms with strong discriminability & real frequency across corpus
    const score = idf * Math.log1p(totalTf);
    candidateTerms.push({ term, idf, score });
  }

  candidateTerms.sort((a, b) => b.score - a.score);
  const MAX_VOCAB = 1400;
  const keptTerms = candidateTerms.slice(0, MAX_VOCAB);
  keptTerms.sort((a, b) => a.term.localeCompare(b.term));

  const vocab: string[] = [];
  const idfArr: number[] = [];
  const postings: number[][] = [];

  // Build inverted index lookup per term
  const termToPostIdx = new Map<string, number>();
  for (let t = 0; t < keptTerms.length; t++) {
    vocab.push(keptTerms[t].term);
    idfArr.push(Number(keptTerms[t].idf.toFixed(2)));
    postings.push([]);
    termToPostIdx.set(keptTerms[t].term, t);
  }

  for (let i = 0; i < N; i++) {
    const tfMap = docTokensList[i];
    for (const [tok, count] of tfMap.entries()) {
      const pIdx = termToPostIdx.get(tok);
      if (pIdx !== undefined) {
        postings[pIdx].push(i, Math.min(15, count));
      }
    }
  }

  // 3. Canonical Verse Relationship Graph (top 6 neighbors per verse)
  const canonicalEdges = new Map<number, Set<number>>();
  for (const seq of CANONICAL_VERSE_SEQUENCES) {
    for (let k = 0; k < seq.length; k++) {
      const a = idxById.get(seq[k]);
      if (a === undefined) continue;
      for (let m = 0; m < seq.length; m++) {
        if (k === m) continue;
        const b = idxById.get(seq[m]);
        if (b === undefined) continue;
        let setA = canonicalEdges.get(a);
        if (!setA) {
          setA = new Set<number>();
          canonicalEdges.set(a, setA);
        }
        setA.add(b);
      }
    }
  }

  const graph: number[][] = [];
  for (let i = 0; i < N; i++) {
    const aOff = i * CONCEPT_COUNT;
    const aMask = meta[i][2];
    const aChapter = meta[i][0];
    const canonicalSet = canonicalEdges.get(i);

    const scored: Array<{ idx: number; score: number }> = [];
    for (let j = 0; j < N; j++) {
      if (i === j) continue;
      let sim = cosineSim(rawVectors, aOff, rawVectors, j * CONCEPT_COUNT);
      // Cross-chapter same-topic bonus encourages broader synthesis
      if ((aMask & meta[j][2]) !== 0) {
        sim += meta[j][0] !== aChapter ? 0.11 : 0.04;
      }
      if (canonicalSet?.has(j)) {
        sim += 0.55;
      }
      scored.push({ idx: j, score: sim });
    }
    scored.sort((a, b) => b.score - a.score);
    graph.push(scored.slice(0, 6).map((x) => x.idx));
  }

  const indexPayload = {
    version: 2,
    corpusVersion: CORPUS_VERSION,
    dimensions: CONCEPT_COUNT,
    verseCount: N,
    avgDocLen,
    ids,
    meta,
    speakers,
    docLen,
    vectorsB64: bytesToBase64(rawVectors),
    topConcepts,
    vocab,
    idf: idfArr,
    postings,
    graph,
  };

  const outJsonPath = path.resolve(process.cwd(), 'src/data/semanticIndex.json');
  const jsonStr = JSON.stringify(indexPayload);
  fs.writeFileSync(outJsonPath, jsonStr, 'utf8');

  const gzipBytes = zlib.gzipSync(Buffer.from(jsonStr, 'utf8')).length;
  const rawBytes = Buffer.byteLength(jsonStr, 'utf8');

  const wrapperPath = path.resolve(process.cwd(), 'src/data/semanticIndex.ts');
  const wrapperCode = `// Auto-generated wrapper for src/data/semanticIndex.json (run: npm run build:semantic)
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
`;
  fs.writeFileSync(wrapperPath, wrapperCode, 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        corpusVersion: CORPUS_VERSION,
        verseCount: N,
        dimensions: CONCEPT_COUNT,
        vocabSize: vocab.length,
        avgDocLen,
        rawKB: Number((rawBytes / 1024).toFixed(1)),
        gzipKB: Number((gzipBytes / 1024).toFixed(1)),
        outJsonPath: 'src/data/semanticIndex.json',
      },
      null,
      2
    )
  );
}

main();
