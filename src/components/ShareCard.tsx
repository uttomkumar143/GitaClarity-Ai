import { useState } from 'react';
import { Check, Copy, Download, Sparkles, X } from 'lucide-react';
import { UI_STRINGS } from '../data/translations';
import type { Language, VerseRecord } from '../types/gita';

interface ShareCardProps {
  verse: VerseRecord;
  language: Language;
  counselExcerpt?: string;
  onClose: () => void;
}

export function ShareCard({ verse, language, counselExcerpt, onClose }: ShareCardProps) {
  const s = UI_STRINGS[language].share;
  const [copied, setCopied] = useState(false);
  const [cardTheme, setCardTheme] = useState<'cosmic' | 'paper'>(counselExcerpt ? 'cosmic' : 'cosmic');
  const [format, setFormat] = useState<'square' | 'story'>('square');

  const gitaName =
    language === 'bn' ? 'ভগবদ্গীতা' : language === 'hi' ? 'भगवद्गीता' : 'Bhagavad Gita';
  const shareText = [
    counselExcerpt ? `“${counselExcerpt.trim()}”\n` : '',
    verse.sanskrit,
    verse.translation[language],
    `\n— ${gitaName} ${verse.chapter}.${verse.verse}`,
    `(${verse.sourceAttribution})`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const width = 1080;
    const height = format === 'story' ? 1920 : 1080;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isCosmic = cardTheme === 'cosmic';
    if (isCosmic) {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#070B14');
      grad.addColorStop(0.5, '#0F1733');
      grad.addColorStop(1, '#070B14');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft golden halo at top
      const glow = ctx.createRadialGradient(width / 2, height * 0.16, 20, width / 2, height * 0.16, 460);
      glow.addColorStop(0, 'rgba(245, 197, 99, 0.22)');
      glow.addColorStop(1, 'rgba(245, 197, 99, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(245, 197, 99, 0.42)';
    } else {
      ctx.fillStyle = '#F9F7F2';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#D8CEBC';
    }

    ctx.lineWidth = 3;
    ctx.strokeRect(64, 64, width - 128, height - 128);

    // Subtle sacred header badge
    ctx.fillStyle = isCosmic ? '#F5C563' : '#9A4A1C';
    ctx.font = '600 28px Georgia, serif';
    const topY = format === 'story' ? 210 : 155;
    ctx.fillText(
      `${gitaName.toUpperCase()} · ${verse.chapter}.${verse.verse}`,
      115,
      topY
    );

    let y = topY + (format === 'story' ? 95 : 70);

    // Subtle lotus accent bar
    ctx.fillStyle = isCosmic ? 'rgba(245, 197, 99, 0.55)' : '#9A4A1C';
    ctx.fillRect(115, y - 34, 72, 3);

    if (counselExcerpt) {
      ctx.fillStyle = isCosmic ? '#FDE68A' : '#5A341A';
      ctx.font = '500 32px Georgia, serif';
      const exLines = wrapText(ctx, `“${counselExcerpt.trim()}”`, width - 230);
      for (const line of exLines.slice(0, format === 'story' ? 6 : 4)) {
        ctx.fillText(line, 115, y);
        y += 48;
      }
      y += 28;
    }

    ctx.fillStyle = isCosmic ? '#F7CE68' : '#1F1D1A';
    ctx.font = '500 36px Georgia, serif';
    const sanskritLines = wrapText(ctx, verse.sanskrit, width - 230);
    for (const line of sanskritLines.slice(0, 4)) {
      ctx.fillText(line, 115, y);
      y += 54;
    }

    y += 30;
    ctx.fillStyle = isCosmic ? 'rgba(148, 163, 255, 0.35)' : '#E4DDD0';
    ctx.fillRect(115, y, 120, 2);
    y += 58;

    ctx.fillStyle = isCosmic ? '#F1F5F9' : '#2B2824';
    ctx.font = 'italic 38px Georgia, serif';
    const transLines = wrapText(ctx, verse.translation[language], width - 230);
    for (const line of transLines.slice(0, format === 'story' ? 12 : 6)) {
      ctx.fillText(line, 115, y);
      y += 56;
    }

    ctx.fillStyle = isCosmic ? '#94A3B8' : '#6E665B';
    ctx.font = '400 24px system-ui, sans-serif';
    const cardFooter =
      language === 'bn'
        ? 'GitaClarity AI · যাচাইকৃত ভগবদ্গীতা প্রজ্ঞা'
        : language === 'hi'
          ? 'GitaClarity AI · प्रमाणित भगवद्गीता ज्ञान'
          : 'GitaClarity AI · Verified Bhagavad Gita Wisdom';
    ctx.fillText(cardFooter, 115, height - 118);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitaclarity-${verse.chapter}-${verse.verse}-${format}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[var(--surface)] border border-[#F5C563]/30 p-5 sm:p-6 space-y-4 animate-gentle-rise max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="share-card-title" className="text-base font-semibold text-[var(--ink)] inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#F5C563]" aria-hidden="true" />
            {counselExcerpt
              ? language === 'bn'
                ? 'শ্রীকৃষ্ণের বাণী কার্ড'
                : language === 'hi'
                  ? 'श्रीकृष्ण संदेश कार्ड'
                  : 'Counsel & Verse Card'
              : s.title}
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

        {/* Style & Size Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex p-0.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setCardTheme('cosmic')}
              className={`px-3 py-1 rounded-full cursor-pointer ${
                cardTheme === 'cosmic' ? 'bg-[#070B14] text-[#F5C563] font-semibold' : 'text-[var(--ink-muted)]'
              }`}
            >
              {language === 'bn' ? 'মিশ্র স্বর্ণালী' : language === 'hi' ? 'गहन स्वर्णिम' : 'Midnight Gold'}
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('paper')}
              className={`px-3 py-1 rounded-full cursor-pointer ${
                cardTheme === 'paper' ? 'bg-[#F9F7F2] text-[#1F1D1A] font-semibold' : 'text-[var(--ink-muted)]'
              }`}
            >
              {language === 'bn' ? 'পুঁথি কাগজ' : language === 'hi' ? 'हस्तनिर्मित पत्र' : 'Archival Paper'}
            </button>
          </div>
          <div className="inline-flex p-0.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setFormat('square')}
              className={`px-3 py-1 rounded-full cursor-pointer ${
                format === 'square' ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold' : 'text-[var(--ink-muted)]'
              }`}
            >
              {language === 'bn' ? 'বর্গাকার (১:১)' : language === 'hi' ? 'वर्गाकार (1:1)' : 'Square 1:1'}
            </button>
            <button
              type="button"
              onClick={() => setFormat('story')}
              className={`px-3 py-1 rounded-full cursor-pointer ${
                format === 'story' ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold' : 'text-[var(--ink-muted)]'
              }`}
            >
              {language === 'bn' ? 'স্টোরি (৯:১৬)' : language === 'hi' ? 'स्टोरी (9:16)' : 'Story 9:16'}
            </button>
          </div>
        </div>

        {/* Visual Card Preview */}
        <div
          className={`rounded-2xl border p-6 space-y-3.5 ${
            cardTheme === 'cosmic'
              ? 'bg-gradient-to-br from-[#070B14] via-[#0F1733] to-[#070B14] border-[#F5C563]/35 text-slate-100'
              : 'bg-[#F9F7F2] border-[#D8CEBC] text-[#1F1D1A]'
          }`}
        >
          <p className={`text-xs font-mono-tabular tracking-wide ${cardTheme === 'cosmic' ? 'text-[#F5C563]' : 'text-[#9A4A1C]'}`}>
            {gitaName} · {verse.chapter}.{verse.verse}
          </p>
          {counselExcerpt && (
            <p className={`text-sm leading-relaxed ${cardTheme === 'cosmic' ? 'text-amber-200' : 'text-[#5A341A]'}`}>
              “{counselExcerpt.trim()}”
            </p>
          )}
          <p className={`font-devanagari text-base sm:text-lg leading-relaxed ${cardTheme === 'cosmic' ? 'text-[#F7CE68]' : 'text-[#1F1D1A]'}`}>
            {verse.sanskrit}
          </p>
          <div className={`w-12 h-px ${cardTheme === 'cosmic' ? 'bg-indigo-300/30' : 'bg-[#D8CEBC]'}`} />
          <p className="font-serif-display text-lg sm:text-xl italic leading-relaxed">
            {verse.translation[language]}
          </p>
          <p className={`text-[11px] pt-1 ${cardTheme === 'cosmic' ? 'text-slate-400' : 'text-[#6E665B]'}`}>
            {verse.sourceAttribution}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[var(--sage)]" /> : <Copy className="w-4 h-4" />}
            {copied ? s.copied : s.copyText}
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer"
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
