import { useEffect, useMemo, useState } from 'react';
import {
  CloudRain,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import {
  MAX_AMBIENCE_VOLUME,
  gitaAmbienceController,
  type AmbienceState,
  type AmbienceTrack,
} from '../services/ambience';
import {
  getStudioAudioUrl,
  gitaAudioController,
  isSpeechSupported,
  splitSpokenWords,
  type ActivePhase,
  type AudioLang,
  type AudioSpeed,
  type AudioState,
  type RecitationMode,
  type VoiceStyle,
} from '../services/audio';
import type { Language, VerseRecord } from '../types/gita';

interface AudioPlayerProps {
  verse: VerseRecord;
  language: Language;
  scopeId?: string;
  compact?: boolean;
  defaultAudioLang?: AudioLang;
  showWordSync?: boolean;
}

const SPEEDS: AudioSpeed[] = [0.75, 0.9, 1];
const STYLES: VoiceStyle[] = ['contemplative', 'warm', 'clear'];
const AMBIENCE_TRACKS: AmbienceTrack[] = ['silent', 'tanpura', 'rain', 'river'];

const PLAYER_COPY: Record<
  Language,
  {
    recitationTitle: string;
    listen: string;
    pause: string;
    resume: string;
    replay: string;
    speed: string;
    voiceStyle: string;
    volume: string;
    mute: string;
    unmute: string;
    audioLangLabel: string;
    shlokaAndMeaning: string;
    playingShloka: string;
    playingMeaning: string;
    pausedLabel: string;
    endedLabel: string;
    shlokaPhaseTag: string;
    meaningPhaseTag: string;
    backgroundTitle: string;
    backgroundVolume: string;
    gentleHint: string;
    unavailableNotice: string;
    styles: Record<VoiceStyle, string>;
    langNames: Record<AudioLang, string>;
    ambience: Record<AmbienceTrack, string>;
  }
> = {
  en: {
    recitationTitle: 'Shloka Recitation',
    listen: 'Listen',
    pause: 'Pause',
    resume: 'Resume',
    replay: 'Replay',
    speed: 'Speed',
    voiceStyle: 'Voice Style',
    volume: 'Volume',
    mute: 'Mute',
    unmute: 'Unmute',
    audioLangLabel: 'Listening mode',
    shlokaAndMeaning: 'Shloka + Meaning',
    playingShloka: 'Reciting shloka calmly',
    playingMeaning: 'Sharing gentle meaning',
    pausedLabel: 'Paused',
    endedLabel: 'Recitation complete',
    shlokaPhaseTag: 'Sanskrit Shloka',
    meaningPhaseTag: 'Meaning',
    backgroundTitle: 'Peaceful Background',
    backgroundVolume: 'Background volume',
    gentleHint: 'Lowers gently during recitation',
    unavailableNotice: 'Voice reading is unavailable on this browser. Please read the verse text below or try a modern browser.',
    styles: {
      contemplative: 'Contemplative',
      warm: 'Warm',
      clear: 'Clear',
    },
    langNames: {
      sa: 'संस्कृत',
      bn: 'বাংলা',
      en: 'English',
      hi: 'हिन्दी',
    },
    ambience: {
      silent: 'Silence',
      tanpura: 'Flute & Tanpura',
      rain: 'Soft Rain',
      river: 'River Breeze',
    },
  },
  bn: {
    recitationTitle: 'শ্লোক আবৃত্তি',
    listen: 'শুনুন',
    pause: 'বিরতি',
    resume: 'চালিয়ে যান',
    replay: 'আবার শুনুন',
    speed: 'গতি',
    voiceStyle: 'কণ্ঠের ধরন',
    volume: 'শব্দমাত্রা',
    mute: 'নিঃশব্দ',
    unmute: 'শব্দ চালু',
    audioLangLabel: 'শোনার ধরন',
    shlokaAndMeaning: 'শ্লোক + অর্থ',
    playingShloka: 'শান্তভাবে শ্লোক পাঠ চলছে',
    playingMeaning: 'শ্লোকের সহজ অর্থ চলছে',
    pausedLabel: 'বিরতিতে আছে',
    endedLabel: 'পাঠ সম্পন্ন',
    shlokaPhaseTag: 'সংস্কৃত শ্লোক',
    meaningPhaseTag: 'অর্থ',
    backgroundTitle: 'শান্ত আবহ',
    backgroundVolume: 'আবহ শব্দমাত্রা',
    gentleHint: 'পাঠ চলাকালীন ধীরে কম থাকে',
    unavailableNotice: 'এই ব্রাউজারে কণ্ঠে পাঠ চালু করার সুবিধা পাওয়া যাচ্ছে না। অনুগ্রহ করে নিচের শ্লোকটি পড়ুন অথবা অন্য একটি ব্রাউজারে চেষ্টা করুন।',
    styles: {
      contemplative: 'ধ্যানমগ্ন',
      warm: 'কোমল',
      clear: 'স্পষ্ট',
    },
    langNames: {
      sa: 'संस्कृत',
      bn: 'বাংলা',
      en: 'English',
      hi: 'हिन्दी',
    },
    ambience: {
      silent: 'নীরবতা',
      tanpura: 'বাঁশি ও তানপুরা',
      rain: 'মৃদু বৃষ্টি',
      river: 'নদীর বাতাস',
    },
  },
  hi: {
    recitationTitle: 'श्लोक पाठ',
    listen: 'सुनें',
    pause: 'रोकें',
    resume: 'जारी रखें',
    replay: 'फिर सुनें',
    speed: 'गति',
    voiceStyle: 'स्वर शैली',
    volume: 'ध्वनि स्तर',
    mute: 'मूक',
    unmute: 'ध्वनि चालू',
    audioLangLabel: 'सुनने का तरीका',
    shlokaAndMeaning: 'श्लोक + अर्थ',
    playingShloka: 'शांत श्लोक पाठ चल रहा है',
    playingMeaning: 'सरल अर्थ सुनाया जा रहा है',
    pausedLabel: 'विराम में है',
    endedLabel: 'पाठ पूर्ण',
    shlokaPhaseTag: 'संस्कृत श्लोक',
    meaningPhaseTag: 'अर्थ',
    backgroundTitle: 'शांत पृष्ठभूमि',
    backgroundVolume: 'पृष्ठभूमि ध्वनि स्तर',
    gentleHint: 'पाठ के समय धीरे कम रहती है',
    unavailableNotice: 'इस ब्राउज़र में स्वर पाठ उपलब्ध नहीं है। कृपया नीचे श्लोक पढ़ें या किसी अन्य आधुनिक ब्राउज़र में प्रयास करें।',
    styles: {
      contemplative: 'ध्यानात्मक',
      warm: 'सौम्य',
      clear: 'स्पष्ट',
    },
    langNames: {
      sa: 'संस्कृत',
      bn: 'বাংলা',
      en: 'English',
      hi: 'हिन्दी',
    },
    ambience: {
      silent: 'मौन',
      tanpura: 'बाँसुरी व तानपूरा',
      rain: 'धीमी वर्षा',
      river: 'नदी की बयार',
    },
  },
};

function formatSpeed(speed: AudioSpeed): string {
  return `${speed}x`;
}

function getAmbienceIcon(track: AmbienceTrack) {
  if (track === 'tanpura') return Music;
  if (track === 'rain') return CloudRain;
  if (track === 'river') return Waves;
  return VolumeX;
}

export function AudioPlayer({
  verse,
  language,
  scopeId,
  compact = false,
  defaultAudioLang,
  showWordSync = true,
}: AudioPlayerProps) {
  const copy = PLAYER_COPY[language];
  const playerScope = scopeId || `${compact ? 'compact' : 'full'}-${verse.id}`;

  const [mode, setMode] = useState<RecitationMode>(
    compact ? defaultAudioLang || language : 'sa-then-lang',
  );
  const [speed, setSpeed] = useState<AudioSpeed>(1);
  const [style, setStyle] = useState<VoiceStyle>('warm');
  const [volume, setVolume] = useState<number>(0.9);
  const [muted, setMuted] = useState<boolean>(false);
  const [playbackState, setPlaybackState] = useState<AudioState>('idle');
  const [activePhase, setActivePhase] = useState<ActivePhase>(
    mode === 'sa-then-lang' || mode === 'sa' ? 'sanskrit' : 'meaning',
  );
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);
  const [progress, setProgress] = useState<number>(0);
  const [ambience, setAmbience] = useState<AmbienceState>(() => gitaAmbienceController.getState());

  // Sync standalone mode cleanly when switching UI language without leaving mismatched highlight timings
  useEffect(() => {
    setMode((prev) => {
      if (prev === 'sa-then-lang' || prev === 'sa') {
        if (prev === 'sa-then-lang') {
          gitaAudioController.stop(playerScope);
          setActiveWordIndex(-1);
          setProgress(0);
        }
        return prev;
      }
      if (prev !== language) {
        gitaAudioController.stop(playerScope);
        setActiveWordIndex(-1);
        setProgress(0);
      }
      return language;
    });
  }, [language, playerScope]);

  // Subscribe to global ambience state so AudioPlayer & MeditateJournal stay synchronized
  useEffect(() => {
    return gitaAmbienceController.subscribe(setAmbience);
  }, []);

  // Subscribe to global recitation singleton state so starting audio elsewhere resets this player
  useEffect(() => {
    return gitaAudioController.subscribe(playerScope, (state) => {
      setPlaybackState(state);
      if (state === 'idle') {
        setActiveWordIndex(-1);
        setProgress(0);
      }
    });
  }, [playerScope]);

  // Stop recitation when verse changes or component unmounts (keep user ambience flowing undisturbed)
  useEffect(() => {
    gitaAudioController.stop(playerScope);
    setPlaybackState('idle');
    setActivePhase(mode === 'sa-then-lang' || mode === 'sa' ? 'sanskrit' : 'meaning');
    setActiveWordIndex(-1);
    setProgress(0);
    return () => {
      gitaAudioController.stop(playerScope);
    };
  }, [playerScope, verse.id]);

  const displayedWords = useMemo(() => {
    if (mode === 'sa-then-lang') {
      return activePhase === 'sanskrit'
        ? splitSpokenWords(verse.sanskrit)
        : splitSpokenWords(verse.translation[language]);
    }
    if (mode === 'sa') return splitSpokenWords(verse.sanskrit);
    return splitSpokenWords(verse.translation[mode]);
  }, [verse, mode, activePhase, language]);

  const buildRequest = (targetMode: RecitationMode = mode) => {
    const isCombined = targetMode === 'sa-then-lang';
    const primaryLang: AudioLang = isCombined ? 'sa' : targetMode;
    const primaryText = primaryLang === 'sa' ? verse.sanskrit : verse.translation[primaryLang];

    return {
      id: playerScope,
      verseId: verse.id,
      chapter: verse.chapter,
      verse: verse.verse,
      text: primaryText,
      lang: primaryLang,
      meaningText: isCombined ? verse.translation[language] : undefined,
      meaningLang: isCombined ? language : undefined,
      speed,
      volume: muted ? 0 : volume,
      style,
      onStateChange: (next: AudioState) => setPlaybackState(next),
      onPhaseChange: (phase: ActivePhase) => setActivePhase(phase),
      onWordChange: (idx: number, phase: ActivePhase) => {
        setActivePhase(phase);
        setActiveWordIndex(idx);
      },
      onProgressChange: (pct: number) => setProgress(pct),
    };
  };

  const primaryAudioLang: AudioLang = mode === 'sa-then-lang' ? 'sa' : mode;
  const hasAudioPlayback =
    isSpeechSupported() ||
    Boolean(getStudioAudioUrl(verse.id, primaryAudioLang)) ||
    (mode === 'sa-then-lang' && Boolean(getStudioAudioUrl(verse.id, language)));

  const handlePrimaryToggle = () => {
    gitaAmbienceController.unlock();
    if (playbackState === 'playing' || playbackState === 'loading') {
      gitaAudioController.pause();
    } else if (playbackState === 'paused') {
      gitaAudioController.resume();
    } else {
      gitaAudioController.play(buildRequest());
    }
  };

  const handleReplay = () => {
    gitaAudioController.replay(buildRequest());
  };

  const handleModeSelect = (nextMode: RecitationMode) => {
    if (nextMode === mode) return;
    const wasPlaying = playbackState === 'playing' || playbackState === 'loading';
    gitaAudioController.stop(playerScope);
    setMode(nextMode);
    setActivePhase(nextMode === 'sa-then-lang' || nextMode === 'sa' ? 'sanskrit' : 'meaning');
    setActiveWordIndex(-1);
    setProgress(0);
    if (wasPlaying) {
      gitaAudioController.play(buildRequest(nextMode));
    }
  };

  const handleSelectSpeed = (next: AudioSpeed) => {
    setSpeed(next);
    if (gitaAudioController.getActiveScopeId() === playerScope) {
      gitaAudioController.setSpeed(next);
    }
  };

  const handleCycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    handleSelectSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  const handleSelectStyle = (nextStyle: VoiceStyle) => {
    setStyle(nextStyle);
    if (gitaAudioController.getActiveScopeId() === playerScope) {
      gitaAudioController.setStyle(nextStyle);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (gitaAudioController.getActiveScopeId() === playerScope) {
      gitaAudioController.setVolume(nextMuted ? 0 : volume);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    if (muted && nextVol > 0) setMuted(false);
    if (gitaAudioController.getActiveScopeId() === playerScope) {
      gitaAudioController.setVolume(nextVol);
    }
  };

  const isPlaying = playbackState === 'playing' || playbackState === 'loading';
  const isPaused = playbackState === 'paused';
  const isActive = isPlaying || isPaused;

  const primaryLabel = isPlaying ? copy.pause : isPaused ? copy.resume : copy.listen;

  const statusText = isPlaying
    ? activePhase === 'sanskrit' && (mode === 'sa-then-lang' || mode === 'sa')
      ? copy.playingShloka
      : copy.playingMeaning
    : isPaused
      ? copy.pausedLabel
      : playbackState === 'ended'
        ? copy.endedLabel
        : mode === 'sa-then-lang'
          ? copy.shlokaAndMeaning
          : copy.langNames[mode];

  if (compact) {
    const compactLangChip = mode === 'sa-then-lang' ? 'संस्कृत' : copy.langNames[mode];
    return (
      <div
        className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--line-bright)] bg-[var(--surface-subtle)] px-2.5 py-1.5 backdrop-blur-md"
        role="region"
        aria-label={copy.recitationTitle}
      >
        <button
          type="button"
          onClick={handlePrimaryToggle}
          aria-pressed={isPlaying}
          className="inline-flex items-center gap-1.5 min-h-[30px] px-3 py-1 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          )}
          <span>{primaryLabel}</span>
        </button>

        {isPlaying && (
          <div className="flex items-end gap-0.5 h-3.5 px-1" aria-hidden="true">
            {[0, 1, 2].map((bar) => (
              <span
                key={bar}
                className="w-0.5 h-full rounded-full bg-[var(--cyan)] audio-wave-bar"
                style={{ animationDelay: `${bar * 170}ms` }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleCycleSpeed}
          aria-label={`${copy.speed}: ${formatSpeed(speed)}`}
          className="min-h-[28px] px-2 rounded-full text-[11px] font-mono-tabular font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] cursor-pointer transition-colors"
        >
          {formatSpeed(speed)}
        </button>

        <button
          type="button"
          onClick={() => handleModeSelect(mode === 'sa' ? language : 'sa')}
          className="min-h-[28px] px-2.5 rounded-full text-[11px] font-medium border border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors whitespace-nowrap"
        >
          {compactLangChip}
        </button>

        {!hasAudioPlayback && (
          <p role="status" className="w-full text-[11px] text-[var(--ink-muted)] px-1 pt-0.5">
            {copy.unavailableNotice}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl glass-cosmic border border-[var(--line-bright)] p-4 sm:p-5 space-y-4 transition-colors"
      role="region"
      aria-label={copy.recitationTitle}
    >
      {/* Top Row: Play/Pause, Replay, Wave Visualizer, Active Listening Mode Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrimaryToggle}
            aria-pressed={isPlaying}
            className="btn-gold-glow inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            )}
            <span>{primaryLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label={copy.replay}
            title={copy.replay}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {/* Subtle Glowing Equalizer Sound-Wave Bars */}
          <div className="flex items-center gap-2 pl-1">
            <div className="flex items-end gap-[3px] h-4 w-6" aria-hidden="true">
              {[0.5, 0.9, 0.65, 1, 0.55].map((baseH, idx) => (
                <span
                  key={idx}
                  className={`w-[3px] rounded-full transition-opacity ${
                    isPlaying
                      ? idx % 2 === 0
                        ? 'bg-[var(--accent)] audio-wave-bar'
                        : 'bg-[var(--cyan)] audio-wave-bar'
                      : 'bg-[var(--ink-faint)] opacity-35'
                  }`}
                  style={{
                    height: `${Math.round(baseH * 100)}%`,
                    animationDelay: `${idx * 140}ms`,
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-[var(--ink-muted)] whitespace-nowrap">
              {statusText}
            </span>
          </div>
        </div>

        {/* Listening Mode Chips */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[var(--canvas)]/70 border border-[var(--line)]"
          role="group"
          aria-label={copy.audioLangLabel}
        >
          <button
            type="button"
            onClick={() => handleModeSelect('sa-then-lang')}
            aria-pressed={mode === 'sa-then-lang'}
            className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'sa-then-lang'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {copy.shlokaAndMeaning}
          </button>
          {(['sa', 'bn', 'en', 'hi'] as AudioLang[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleModeSelect(opt)}
              aria-pressed={mode === opt}
              className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                mode === opt
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {copy.langNames[opt]}
            </button>
          ))}
        </div>
      </div>

      {!hasAudioPlayback && (
        <p
          role="status"
          className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]"
        >
          {copy.unavailableNotice}
        </p>
      )}

      {/* Slim Calm Progress Track */}
      <div
        className="h-1.5 w-full rounded-full bg-[var(--canvas)]/80 overflow-hidden border border-[var(--line)]/60"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label={copy.recitationTitle}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] via-[#FDE08B] to-[var(--cyan)] transition-all duration-200"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* Recitation Controls Row: Speed, Voice Style & Voice Volume */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <div className="flex items-center gap-1" role="group" aria-label={copy.speed}>
          <span className="text-[11px] text-[var(--ink-faint)] mr-0.5 whitespace-nowrap">
            {copy.speed}
          </span>
          {SPEEDS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelectSpeed(opt)}
              aria-pressed={speed === opt}
              className={`min-h-[26px] px-2 rounded-full text-[11px] font-mono-tabular font-medium cursor-pointer transition-colors border ${
                speed === opt
                  ? 'bg-[var(--surface-subtle)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line)]'
              }`}
            >
              {formatSpeed(opt)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1" role="group" aria-label={copy.voiceStyle}>
          <span className="text-[11px] text-[var(--ink-faint)] mr-0.5 whitespace-nowrap">
            {copy.voiceStyle}
          </span>
          {STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleSelectStyle(st)}
              aria-pressed={style === st}
              className={`min-h-[26px] px-2 rounded-full text-[11px] font-medium cursor-pointer transition-colors border whitespace-nowrap ${
                style === st
                  ? 'bg-[var(--violet-soft)] border-[var(--violet)]/60 text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line)]'
              }`}
            >
              {copy.styles[st]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted || volume === 0 ? copy.unmute : copy.mute}
            aria-pressed={muted || volume === 0}
            className="inline-flex items-center justify-center min-h-[26px] min-w-[26px] rounded-full text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer transition-colors"
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            aria-label={copy.volume}
            className="w-16 accent-[#F5C75E] cursor-pointer"
          />
        </div>
      </div>

      {/* Independent Peaceful Background Soundscape Bar */}
      <div className="rounded-xl bg-[var(--canvas)]/60 border border-[var(--line)]/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={copy.backgroundTitle}>
          <span className="text-[11px] font-medium text-[var(--ink-faint)] mr-1 whitespace-nowrap">
            {copy.backgroundTitle}
          </span>
          {AMBIENCE_TRACKS.map((track) => {
            const Icon = getAmbienceIcon(track);
            const selected =
              track === 'silent'
                ? !ambience.isPlaying || ambience.track === 'silent'
                : ambience.isPlaying && ambience.track === track;
            return (
              <button
                key={track}
                type="button"
                onClick={() => {
                  gitaAmbienceController.unlock();
                  gitaAmbienceController.selectTrack(track, true);
                }}
                aria-pressed={selected}
                className={`inline-flex items-center gap-1.5 min-h-[28px] px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors border whitespace-nowrap ${
                  selected
                    ? track === 'silent'
                      ? 'bg-[var(--surface)] border-[var(--line-bright)] text-[var(--ink)]'
                      : 'bg-[var(--cyan)]/15 border-[var(--cyan)]/55 text-[var(--cyan)] font-semibold'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line)]'
                }`}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
                <span>{copy.ambience[track]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ambience.isPlaying && ambience.track !== 'silent' && (
            <span className="hidden sm:inline text-[10px] text-[var(--ink-faint)] whitespace-nowrap">
              {copy.gentleHint}
            </span>
          )}
          <span className="text-[11px] font-mono-tabular text-[var(--ink-faint)] min-w-[2.2rem] text-right">
            {Math.round(ambience.volume * 100)}%
          </span>
          <input
            type="range"
            min={0}
            max={MAX_AMBIENCE_VOLUME}
            step={0.02}
            value={ambience.volume}
            onChange={(e) => gitaAmbienceController.setVolume(Number(e.target.value))}
            aria-label={copy.backgroundVolume}
            className="w-16 sm:w-20 accent-[#38BDF8] cursor-pointer"
          />
        </div>
      </div>

      {/* Live Word-by-Word Highlight Sync */}
      {showWordSync && isActive && (
        <div
          className="rounded-xl bg-[var(--canvas)]/65 border border-[var(--line)] p-3.5 sm:p-4 space-y-1.5"
          aria-live="polite"
        >
          <p className="text-[11px] font-medium text-[var(--accent)]">
            {activePhase === 'sanskrit' && (mode === 'sa-then-lang' || mode === 'sa')
              ? copy.shlokaPhaseTag
              : copy.meaningPhaseTag}
          </p>
          <p
            className={`text-sm sm:text-base leading-relaxed text-[var(--ink-muted)] ${
              activePhase === 'sanskrit' ? 'font-devanagari text-lg' : ''
            }`}
          >
            {displayedWords.map((word, idx) => (
              <span
                key={`${activePhase}-${word}-${idx}`}
                className={`inline-block mr-1.5 px-1 rounded transition-colors duration-150 ${
                  idx === activeWordIndex
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : idx < activeWordIndex
                      ? 'text-[var(--ink)]'
                      : ''
                }`}
              >
                {word}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}
