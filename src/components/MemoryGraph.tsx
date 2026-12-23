import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { TOPIC_HUBS } from '../data/starters';
import { getVerifiedVerseById } from '../data/verses';
import { UI_STRINGS } from '../data/translations';
import type { DecisionRecord, Language } from '../types/gita';

interface MemoryGraphProps {
  language: Language;
  savedVerseIds: string[];
  decisions: DecisionRecord[];
  onOpenVerse: (verseId: string) => void;
}

interface GraphNode {
  id: string;
  label: string;
  kind: 'topic' | 'verse' | 'decision';
  x: number;
  y: number;
  verseId?: string;
}

interface GraphEdge {
  from: string;
  to: string;
}

export function MemoryGraph({ language, savedVerseIds, decisions, onOpenVerse }: MemoryGraphProps) {
  const s = UI_STRINGS[language].graph;
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const kindLabel: Record<GraphNode['kind'], string> = {
    topic: s.legendTopics,
    verse: s.legendSaved,
    decision: s.legendDecisions,
  };

  const { nodes, edges } = useMemo(() => {
    const nodeList: GraphNode[] = [];
    const edgeList: GraphEdge[] = [];
    const cx = 420;
    const cy = 240;

    // Inner ring: Life Topics
    TOPIC_HUBS.forEach((topic, idx) => {
      const angle = (idx / TOPIC_HUBS.length) * Math.PI * 2 - Math.PI / 2;
      nodeList.push({
        id: `topic-${topic.id}`,
        label: topic.title[language],
        kind: 'topic',
        x: cx + Math.cos(angle) * 114,
        y: cy + Math.sin(angle) * 96,
      });
    });

    // Middle ring: Real saved verses on this device (filter & slice before angle spacing)
    const visibleSaved = savedVerseIds
      .map((vid) => getVerifiedVerseById(vid))
      .filter((v): v is NonNullable<typeof v> => Boolean(v))
      .slice(0, 12);
    const visibleSavedIds = new Set(visibleSaved.map((v) => v.id));

    visibleSaved.forEach((v, idx) => {
      const angle = (idx / Math.max(visibleSaved.length, 1)) * Math.PI * 2 - Math.PI / 3;
      const nodeId = `verse-${v.id}`;
      nodeList.push({
        id: nodeId,
        label: `${v.chapter}.${v.verse}`,
        kind: 'verse',
        x: cx + Math.cos(angle) * 212,
        y: cy + Math.sin(angle) * 168,
        verseId: v.id,
      });

      v.topics.forEach((tid) => {
        edgeList.push({ from: `topic-${tid}`, to: nodeId });
      });
    });

    // Outer ring: Real saved reflections (slice before angle spacing)
    const visibleDecisions = decisions.slice(0, 6);
    visibleDecisions.forEach((dec, idx) => {
      const angle = (idx / Math.max(visibleDecisions.length, 1)) * Math.PI * 2 + 0.4;
      const nodeId = `dec-${dec.id}`;
      nodeList.push({
        id: nodeId,
        label: language === 'bn' ? `চ${idx + 1}` : language === 'hi' ? `च${idx + 1}` : `R${idx + 1}`,
        kind: 'decision',
        x: cx + Math.cos(angle) * 296,
        y: cy + Math.sin(angle) * 192,
        verseId: dec.matchedVerseIds[0],
      });

      dec.matchedVerseIds.forEach((vid) => {
        if (visibleSavedIds.has(vid)) {
          edgeList.push({ from: `verse-${vid}`, to: nodeId });
        }
      });
    });

    return { nodes: nodeList, edges: edgeList };
  }, [language, savedVerseIds, decisions]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const focusNodeId = hoveredNodeId || selectedNodeId;
  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) : null;

  return (
    <div className="space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl">
          {s.subtitle}
        </p>
      </header>

      <div className="glass-cosmic-strong rounded-3xl p-4 sm:p-6 space-y-4">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-200">
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" />
            {s.legendTopics}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F5C563] shadow-[0_0_8px_#F5C563]" />
            {s.legendSaved} ({savedVerseIds.length})
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]" />
            {s.legendDecisions} ({decisions.length})
          </span>
        </div>

        {/* Animated Constellation Map */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 840 480"
            className="w-full min-w-[540px] h-auto block rounded-2xl bg-[#060B1C] border border-indigo-300/20"
            role="img"
            aria-label={s.title}
          >
            <defs>
              <radialGradient id="constellationCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(124, 58, 237, 0.25)" />
                <stop offset="55%" stopColor="rgba(34, 211, 238, 0.08)" />
                <stop offset="100%" stopColor="rgba(6, 11, 28, 0)" />
              </radialGradient>
              <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Central cosmic nebula aura */}
            <circle cx={420} cy={240} r={220} fill="url(#constellationCore)" />
            <circle cx={420} cy={240} r={112} fill="none" stroke="rgba(34, 211, 238, 0.18)" strokeDasharray="4 7" />
            <circle cx={420} cy={240} r={205} fill="none" stroke="rgba(245, 197, 99, 0.18)" strokeDasharray="3 8" />

            {/* Subtle twinkling background stars */}
            {[
              [80, 60], [160, 120], [720, 70], [760, 190], [95, 380], [210, 420], [640, 410], [780, 340], [420, 35],
            ].map(([sx, sy], i) => (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={i % 2 === 0 ? 1.8 : 1.2}
                fill={i % 3 === 0 ? '#F5C563' : '#22D3EE'}
                className="animate-constellation-pulse"
                opacity={0.55}
              />
            ))}

            {/* Animated Connection Lines */}
            {edges.map((edge, idx) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const isHighlighted = focusNodeId === a.id || focusNodeId === b.id;
              return (
                <line
                  key={idx}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isHighlighted ? '#F5C563' : 'rgba(34, 211, 238, 0.34)'}
                  strokeWidth={isHighlighted ? 2.2 : 1.1}
                  strokeDasharray={isHighlighted ? '6 5' : undefined}
                  className={isHighlighted ? 'animate-dash-flow' : ''}
                  opacity={isHighlighted ? 1 : 0.72}
                />
              );
            })}

            {/* Pulsing Constellation Nodes */}
            {nodes.map((node) => {
              const isFocused = focusNodeId === node.id;
              const color =
                node.kind === 'topic'
                  ? '#22D3EE'
                  : node.kind === 'verse'
                    ? '#F5C563'
                    : '#4ADE80';
              const radius = node.kind === 'topic' ? 20 : 19;
              const isTopic = node.kind === 'topic';
              const shortInner = isTopic
                ? (typeof Intl !== 'undefined' && 'Segmenter' in Intl
                    ? Array.from(
                        new Intl.Segmenter(language, { granularity: 'grapheme' }).segment(node.label)
                      )[0]?.segment ?? node.label.slice(0, 1)
                    : Array.from(node.label)[0] ?? '')
                : node.label;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Animated pulsing outer aura halo */}
                  <circle
                    r={radius + (isFocused ? 11 : 6)}
                    fill="none"
                    stroke={color}
                    strokeWidth={isFocused ? 2 : 1}
                    opacity={isFocused ? 0.85 : 0.32}
                    className="animate-constellation-pulse"
                  />
                  <circle
                    r={isFocused ? radius + 2 : radius}
                    fill={color}
                    fillOpacity={0.94}
                    filter={isFocused ? 'url(#nodeGlow)' : undefined}
                  />
                  <text
                    y={4}
                    textAnchor="middle"
                    fontSize={isTopic ? 13 : 9.5}
                    fontWeight={700}
                    fill="#060B1C"
                  >
                    {shortInner}
                  </text>
                  {isTopic && (
                    <text
                      y={radius + 17}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight={600}
                      fill="#E2E8F0"
                    >
                      {node.label.split(' ')[0]}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Details */}
        {selectedNode ? (
          <motion.div
            key={selectedNode.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-indigo-300/20"
          >
            <div className="text-sm text-white">
              <span className="font-semibold">{selectedNode.label}</span>
              <span className="mx-2 text-slate-500">·</span>
              <span className="text-[#22D3EE]">{kindLabel[selectedNode.kind]}</span>
            </div>
            {selectedNode.verseId && (
              <button
                type="button"
                onClick={() => onOpenVerse(selectedNode.verseId!)}
                className="btn-gold-glow inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer"
              >
                {s.openVerse}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </motion.div>
        ) : (
          <p className="text-xs text-slate-400">{s.emptyHint}</p>
        )}
      </div>
    </div>
  );
}
