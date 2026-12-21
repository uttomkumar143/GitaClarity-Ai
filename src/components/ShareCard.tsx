import { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { UI_STRINGS } from '../data/translations';
import type { Language, VerseRecord } from '../types/gita';

interface ShareCardProps {
  verse: VerseRecord;
  language: Language;
  onClose: () => void;
}

export function ShareCard({ verse, language, onClose }: ShareCardProps) {
  const s = UI_STRINGS[language].share;
  const [copied, setCopied] = useState(false);

  const gitaName =
    language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita';
  const shareText = `${verse.translation[language]}\n\n— ${gitaName} ${verse.chapter}.${verse.verse}\n(${verse.sourceAttribution})`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy unavailable in restricted context
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const width = 1080;
    const height = 1080;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Archival warm paper card
    ctx.fillStyle = '#F9F7F2';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#D8CEBC';
    ctx.lineWidth = 3;
    ctx.strokeRect(64, 64, width - 128, height - 128);

    ctx.fillStyle = '#9A4A1C';
    ctx.font = '600 28px Georgia, serif';
    ctx.fillText(`${gitaName.toUpperCase()} · ${verse.chapter}.${verse.verse}`, 120, 175);

    ctx.fillStyle = '#1F1D1A';
    ctx.font = '500 34px Georgia, serif';
    const sanskritLines = wrapText(ctx, verse.sanskrit, width - 240);
    let y = 270;
    for (const line of sanskritLines.slice(0, 4)) {
      ctx.fillText(line, 120, y);
      y += 52;
    }

    y += 40;
    ctx.fillStyle = '#E4DDD0';
    ctx.fillRect(120, y, 120, 2);
    y += 66;

    ctx.fillStyle = '#2B2824';
    ctx.font = 'italic 38px Georgia, serif';
    const transLines = wrapText(ctx, verse.translation[language], width - 240);
    for (const line of transLines.slice(0, 7)) {
      ctx.fillText(line, 120, y);
      y += 56;
    }

    ctx.fillStyle = '#6E665B';
    ctx.font = '400 24px system-ui, sans-serif';
    const cardFooter =
      language === 'bn'
        ? 'GitaClarity AI · যাচাইকৃত ভগবদ্গীতা প্রজ্ঞা'
        : language === 'hi'
          ? 'GitaClarity AI · प्रमाणित भगवद्गीता ज्ञान'
          : 'GitaClarity AI · Verified Bhagavad Gita Wisdom';
    ctx.fillText(cardFooter, 120, height - 125);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitaclarity-${verse.chapter}-${verse.verse}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 space-y-5 animate-gentle-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="share-card-title" className="text-base font-semibold text-[var(--ink)]">
            {s.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Editorial Card */}
        <div className="rounded-lg bg-[var(--canvas)] border border-[var(--line)] p-6 space-y-4">
          <p className="text-xs font-mono-tabular text-[var(--accent)] tracking-wide">
            {gitaName} · {verse.chapter}.{verse.verse}
          </p>
          <p className="font-devanagari text-lg leading-relaxed text-[var(--ink)]">
            {verse.sanskrit}
          </p>
          <div className="w-12 h-px bg-[var(--line)]" />
          <p className="font-serif-display text-xl italic leading-relaxed text-[var(--ink)]">
            {verse.translation[language]}
          </p>
          <p className="text-xs text-[var(--ink-faint)] pt-1">
            {verse.sourceAttribution}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[var(--sage)]" /> : <Copy className="w-4 h-4" />}
            {copied ? s.copied : s.copyText}
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {s.downloadCard}
          </button>
        </div>
      </div>
    </div>
  );
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines;
}
