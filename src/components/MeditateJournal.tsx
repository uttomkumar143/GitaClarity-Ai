import { useEffect, useRef, useState } from 'react';
import { CloudRain, Lock, Music, Pause, Play, RotateCcw, Trash2, VolumeX, Waves } from 'lucide-react';
import {
  MAX_AMBIENCE_VOLUME,
  gitaAmbienceController,
  type AmbienceState,
  type AmbienceTrack,
} from '../services/ambience';
import { UI_STRINGS } from '../data/translations';
import { sanitizeUserText } from '../utils/matcher';
import sanctuaryBackdrop from '../assets/images/sanctuary_dawn_backdrop_1797844557822.webp';
import { GlowingCore } from './GlowingCore';
import type { JournalEntry, Language } from '../types/gita';

interface MeditateJournalProps {
  language: Language;
  journalEntries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const TOTAL_SECONDS = 60;

export function MeditateJournal({
  language,
  journalEntries,
  onAddEntry,
  onDeleteEntry,
}: MeditateJournalProps) {
  const s = UI_STRINGS[language].meditate;

  // 60-second breath pause (4s inhale · 4s hold · 6s exhale cycle = 14s)
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Local Private Journal
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // Independent Peaceful Background soundscape synced with AudioPlayer
  const [ambience, setAmbience] = useState<AmbienceState>(() => gitaAmbienceController.getState());
  useEffect(() => {
    return gitaAmbienceController.subscribe(setAmbience);
  }, []);

  const ambienceCopy = {
    en: {
      title: 'Peaceful Background',
      volume: 'Background volume',
      tracks: {
        silent: 'Silence',
        tanpura: 'Flute & Tanpura',
        rain: 'Soft Rain',
        river: 'River Breeze',
      },
    },
    bn: {
      title: 'শান্ত আবহ',
      volume: 'আবহ শব্দমাত্রা',
      tracks: {
        silent: 'নীরবতা',
        tanpura: 'বাঁশি ও তানপুরা',
        rain: 'মৃদু বৃষ্টি',
        river: 'নদীর বাতাস',
      },
    },
    hi: {
      title: 'शांत पृष्ठभूमि',
      volume: 'पृष्ठभूमि ध्वनि स्तर',
      tracks: {
        silent: 'मौन',
        tanpura: 'बाँसुरी व तानपूरा',
        rain: 'धीमी वर्षा',
        river: 'नदी की बयार',
      },
    },
  }[language];

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRunning]);

  const elapsed = TOTAL_SECONDS - secondsLeft;
  const cyclePos = elapsed % 14;
  const phaseLabel =
    secondsLeft === 0
      ? s.complete
      : cyclePos < 4
        ? s.inhale
        : cyclePos < 8
          ? s.hold
          : s.exhale;

  const ringRadius = 62;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (secondsLeft / TOTAL_SECONDS);

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBody = sanitizeUserText(body, 2000);
    if (!cleanBody) return;
    onAddEntry({
      id: `j-${Date.now()}`,
      createdAt: new Date().toISOString(),
      title: sanitizeUserText(title, 120),
      body: cleanBody,
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-6 animate-gentle-rise">
      <header className="space-y-1.5">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {s.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-3xl">
          {s.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 60-Second Breath Timer */}
        <section className="lg:col-span-5 rounded-xl overflow-hidden bg-[var(--surface)] border border-[var(--line)]">
          <div className="relative h-36 bg-[var(--surface-subtle)]">
            <img
              src={sanctuaryBackdrop}
              alt="Calm stone courtyard pool with a lotus flower at dawn"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/92 via-[#070B14]/55 to-[#070B14]/15 flex items-end p-5">
              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-white drop-shadow-sm">{s.breathTitle}</h2>
                <p className="text-xs text-white/90">{s.breathSub}</p>
              </div>
            </div>
          </div>

          <div className="p-6 flex flex-col items-center text-center space-y-5">
            <div className="relative w-44 h-44 flex items-center justify-center">
              {/* Soft 2D Canvas lotus aura & orbiting energy particles */}
              <div className="pointer-events-none opacity-60 absolute inset-0 flex items-center justify-center" aria-hidden="true">
                <GlowingCore theme="dark" size={176} />
              </div>
              {/* Animated expanding lotus breathing aura rings */}
              <div
                aria-hidden="true"
                className={`absolute inset-2 rounded-full border border-[#22D3EE]/35 transition-transform duration-[4000ms] ease-in-out ${
                  isRunning && cyclePos < 4
                    ? 'scale-110 bg-[#22D3EE]/10'
                    : isRunning && cyclePos < 8
                      ? 'scale-110 bg-[#F5C563]/10 border-[#F5C563]/45'
                      : 'scale-95 bg-transparent'
                }`}
              />
              <div
                aria-hidden="true"
                className={`absolute inset-6 rounded-full border border-[#F5C563]/25 transition-transform duration-[4000ms] ease-in-out ${
                  isRunning && cyclePos < 8 ? 'scale-115' : 'scale-90'
                }`}
              />
              <svg className="relative z-10 w-full h-full -rotate-90" viewBox="0 0 148 148">
                <circle
                  cx={74}
                  cy={74}
                  r={ringRadius}
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth={6}
                />
                <circle
                  cx={74}
                  cy={74}
                  r={ringRadius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 900ms linear' }}
                />
              </svg>
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                <span className="text-3xl font-mono-tabular font-semibold text-[var(--ink)]">
                  {secondsLeft}s
                </span>
                <span className="text-xs text-[var(--ink-muted)] mt-1 px-2">
                  {isRunning || secondsLeft === 0 ? phaseLabel : s.startBreath}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(TOTAL_SECONDS);
                  setIsRunning((r) => !r);
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? s.pauseBreath : s.startBreath}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(TOTAL_SECONDS);
                }}
                aria-label={s.resetBreath}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Independent Peaceful Background Soundscape Selector */}
            <div className="w-full pt-4 border-t border-[var(--line)] space-y-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--ink)]">
                  {ambienceCopy.title}
                </span>
                <span className="text-[11px] font-mono-tabular text-[var(--ink-faint)]">
                  {Math.round(ambience.volume * 100)}%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={ambienceCopy.title}>
                {([
                  { id: 'silent', Icon: VolumeX },
                  { id: 'tanpura', Icon: Music },
                  { id: 'rain', Icon: CloudRain },
                  { id: 'river', Icon: Waves },
                ] as Array<{ id: AmbienceTrack; Icon: typeof Music }>).map(({ id, Icon }) => {
                  const active =
                    id === 'silent'
                      ? !ambience.isPlaying || ambience.track === 'silent'
                      : ambience.isPlaying && ambience.track === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => gitaAmbienceController.selectTrack(id, true)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors border whitespace-nowrap ${
                        active
                          ? id === 'silent'
                            ? 'bg-[var(--surface-subtle)] border-[var(--line-bright)] text-[var(--ink)]'
                            : 'bg-[var(--cyan)]/15 border-[var(--cyan)]/55 text-[var(--cyan)] font-semibold'
                          : 'bg-[var(--canvas)]/60 border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{ambienceCopy.tracks[id]}</span>
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={0}
                max={MAX_AMBIENCE_VOLUME}
                step={0.02}
                value={ambience.volume}
                onChange={(e) => gitaAmbienceController.setVolume(Number(e.target.value))}
                aria-label={ambienceCopy.volume}
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Private Local Reflection Journal */}
        <section className="lg:col-span-7 rounded-xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--line)] pb-4">
            <div className="space-y-1">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--ink)]">
                {s.journalTitle}
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">{s.journalSub}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--sage)]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              {s.localPrivacy}
            </span>
          </div>

          <form onSubmit={handleSaveEntry} className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={s.entryTitlePh}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)]"
            />
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={s.entryBodyPh}
              required
              className="w-full p-3.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm leading-relaxed text-[var(--ink)] resize-y"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--ink)] text-[var(--canvas)] text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              {s.saveEntry}
            </button>
          </form>

          <div className="space-y-3 pt-2 border-t border-[var(--line)]">
            {journalEntries.length === 0 ? (
              <p className="text-sm text-[var(--ink-faint)] py-4">{s.emptyJournal}</p>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {journalEntries.map((entry) => (
                  <li key={entry.id} className="py-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink)]">
                          {entry.title ||
                            (language === 'bn'
                              ? 'শিরোনামহীন ভাবনা'
                              : language === 'hi'
                                ? 'अनाम चिंतन'
                                : 'Untitled reflection')}
                        </p>
                        <p className="text-xs font-mono-tabular text-[var(--ink-faint)]">
                          {new Date(entry.createdAt).toLocaleString(
                            language === 'bn' ? 'bn-BD' : language === 'hi' ? 'hi-IN' : 'en-US'
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`${s.deleteEntry} ${entry.title || 'entry'}`}
                        className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[var(--ink-faint)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--ink-muted)] whitespace-pre-wrap">
                      {entry.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
