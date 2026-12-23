import { gitaAmbienceController } from './ambience';
import { resolveApiBaseUrl } from './knowledgeSync';
import { GENERATED_STUDIO_AUDIO, type StudioAudioEntry } from '../data/studioAudioManifest';

export type AudioLang = 'sa' | 'bn' | 'en' | 'hi';
export type RecitationMode = 'sa-then-lang' | AudioLang;
export type VoiceStyle = 'contemplative' | 'warm' | 'clear';
export type AudioSpeed = 0.75 | 0.9 | 1;
export type AudioState = 'idle' | 'loading' | 'playing' | 'paused' | 'ended';
export type ActivePhase = 'sanskrit' | 'meaning';

export interface ProsodySegment {
  text: string;
  pauseAfterMs: number;
  startWordIndex: number;
  endWordIndex: number; // inclusive
  words: string[];
  isSentenceEnd: boolean;
  phase: ActivePhase;
}

export interface AudioPlayRequest {
  id: string; // unique playback scope id
  verseId?: string;
  chapter?: number;
  verse?: number;
  text: string; // primary text (or Sanskrit when reciting combined)
  lang: AudioLang;
  meaningText?: string; // optional active-language meaning recited after 700ms pause
  meaningLang?: AudioLang;
  speed: AudioSpeed;
  volume: number; // 0..1
  style: VoiceStyle;
  onStateChange?: (state: AudioState) => void;
  onPhaseChange?: (phase: ActivePhase) => void;
  onWordChange?: (wordIndex: number, phase: ActivePhase) => void;
  onProgressChange?: (progress: number) => void; // 0..1
}

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export interface StudioAudioTrackMeta {
  saEndRatio: number;
  hasCombinedShloka: boolean;
  durationMs: number;
}

/** Pause between Sanskrit shloka recitation and meaning reflection (ms) */
export const SHLOKA_TO_MEANING_PAUSE_MS = 700;

/**
 * Registry of verified studio-mastered voice recordings.
 * Explicit allowlist prevents 404 requests for unrecorded verses while streaming
 * mastered elder-sage audio from Cloudflare R2 when VITE_API_BASE_URL is configured.
 */
export const STUDIO_AUDIO_MANIFEST: Record<string, string> = {};
export const STUDIO_AUDIO_META: Record<string, StudioAudioTrackMeta> = {};

export function makeStudioAudioKey(verseId: string, lang: AudioLang): string {
  return `${lang}:${verseId}`;
}

export function buildExpectedStudioPath(chapter: number, verse: number, lang: AudioLang): string {
  return `/audio/${lang}/${chapter}-${verse}.mp3`;
}

export function registerStudioAudio(verseId: string, lang: AudioLang, url: string): void {
  const key = makeStudioAudioKey(verseId, lang);
  STUDIO_AUDIO_MANIFEST[key] = url;
  delete STUDIO_AUDIO_META[key];
}

export function registerStudioAudioEntry(entry: StudioAudioEntry): void {
  STUDIO_AUDIO_MANIFEST[entry.key] = entry.path;
  STUDIO_AUDIO_META[entry.key] = {
    saEndRatio: entry.saEndRatio,
    hasCombinedShloka: entry.hasCombinedShloka,
    durationMs: entry.durationMs,
  };
}

export function initStudioAudioManifest(entries: readonly StudioAudioEntry[]): void {
  for (const entry of entries) {
    registerStudioAudioEntry(entry);
  }
}

initStudioAudioManifest(GENERATED_STUDIO_AUDIO);

export function getStudioAudioUrl(
  verseId: string | undefined,
  lang: AudioLang,
  overrideBaseUrl?: string | null,
): string | null {
  if (!verseId) return null;
  const key = makeStudioAudioKey(verseId, lang);
  const path = STUDIO_AUDIO_MANIFEST[key];
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (STUDIO_AUDIO_META[key]) {
    const baseUrl = overrideBaseUrl !== undefined ? overrideBaseUrl : resolveApiBaseUrl();
    return baseUrl ? `${baseUrl}/api/v1${path}` : null;
  }
  return path;
}

const PREFERRED_LOCALES: Record<AudioLang, string[]> = {
  sa: ['sa-IN', 'sa', 'hi-IN', 'hi', 'en-IN'],
  bn: ['bn-BD', 'bn-IN', 'bn', 'hi-IN', 'hi'],
  hi: ['hi-IN', 'hi', 'en-IN'],
  en: ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en'],
};

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

const QUALITY_POSITIVE_PATTERNS: Array<{ re: RegExp; weight: number }> = [
  { re: /\bnatural\b/i, weight: 42 },
  { re: /\bneural\b/i, weight: 40 },
  { re: /\bwavenet\b/i, weight: 38 },
  { re: /\bonline\b/i, weight: 30 },
  { re: /\bgoogle\b/i, weight: 28 },
  { re: /\bmicrosoft\b/i, weight: 26 },
  { re: /\bsiri\b/i, weight: 24 },
  { re: /\benhanced\b/i, weight: 22 },
  { re: /\bpremium\b/i, weight: 20 },
  { re: /\bstudio\b/i, weight: 20 },
  {
    re: /\b(swara|madhur|neerja|prabhat|nabanita|bashkar|tanishaa|pradeep|samantha|allison|ava|moira|daniel|veena|rishi|lekha)\b/i,
    weight: 16,
  },
];

const QUALITY_NEGATIVE_PATTERNS: Array<{ re: RegExp; weight: number }> = [
  { re: /\bespeak\b/i, weight: -60 },
  { re: /\bfestival\b/i, weight: -50 },
  { re: /\bcompact\b/i, weight: -35 },
  { re: /\brobot\b/i, weight: -40 },
  {
    re: /\bnovelty|whisper|zarvox|trinoids|bubbles|boing|albert|bahh|bells|cellos\b/i,
    weight: -60,
  },
];

export function scoreVoice(voice: VoiceLike, lang: AudioLang): number {
  const voiceLang = (voice.lang || '').toLowerCase().replace('_', '-');
  const name = voice.name || '';
  const preferences = PREFERRED_LOCALES[lang];

  let score = -100;
  // Pass 1: exact locale match preserves strict order (e.g., en-IN > en-US > en-GB, bn-BD > bn-IN > hi-IN)
  for (let i = 0; i < preferences.length; i++) {
    const pref = preferences[i].toLowerCase();
    if (voiceLang === pref) {
      score = 160 - i * 20;
      break;
    }
  }
  // Pass 2: base-language prefix fallback (e.g., en-CA matching en, hi matching hi-IN)
  if (score < 0) {
    for (let i = 0; i < preferences.length; i++) {
      const basePref = preferences[i].toLowerCase().split('-')[0];
      if (voiceLang === basePref || voiceLang.startsWith(`${basePref}-`)) {
        score = 80 - i * 12;
        break;
      }
    }
  }

  if (score < 0) {
    return -500;
  }

  for (const { re, weight } of QUALITY_POSITIVE_PATTERNS) {
    if (re.test(name)) score += weight;
  }
  for (const { re, weight } of QUALITY_NEGATIVE_PATTERNS) {
    if (re.test(name)) score += weight;
  }

  if (voice.localService === false && !/espeak|compact/i.test(name)) {
    score += 8;
  }

  return score;
}

export function selectBestVoice<T extends VoiceLike>(voices: T[], lang: AudioLang): T | null {
  if (!voices || voices.length === 0) return null;

  let best: T | null = null;
  let bestScore = -Infinity;

  for (const voice of voices) {
    const s = scoreVoice(voice, lang);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }

  if (best && bestScore > -100) {
    return best;
  }

  // Fallback chain: for Sanskrit prefer any Google voice before default system voice
  if (lang === 'sa') {
    const googleVoice = voices.find(
      (v) => /google/i.test(v.name || '') && !/espeak|compact/i.test(v.name || ''),
    );
    if (googleVoice) return googleVoice;
  }

  // Never stay silent if the system has any voice available: prefer default system voice, then first voice
  const defaultVoice = voices.find((v) => v.default);
  if (defaultVoice) return defaultVoice;
  return voices[0];
}

export function splitSpokenWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

/**
 * Splits verse or explanation text into calm Vedic-cadence breath clauses:
 * - Sanskrit (`sa`): 450ms mid-line pada pause (`।`, `\n`), 850ms verse-closing pause (`॥`), 350ms comma pause.
 * - Meaning (`bn` / `hi` / `en`): natural thought-clauses with contemplative 560ms sentence pauses.
 */
export function buildProsodySegments(
  text: string,
  lang: AudioLang,
  phase: ActivePhase = lang === 'sa' ? 'sanskrit' : 'meaning',
): ProsodySegment[] {
  const normalized = text.trim();
  if (!normalized) return [];

  const rawChunks: Array<{ text: string; pauseAfterMs: number; isSentenceEnd: boolean }> = [];

  if (lang === 'sa') {
    const tokenRe = /[^।॥,;\n]+[।॥,;\n]*/g;
    let match: RegExpExecArray | null;
    while ((match = tokenRe.exec(normalized)) !== null) {
      const piece = match[0].trim();
      if (!piece) continue;
      let pause = 450;
      let isEnd = false;
      if (piece.includes('॥')) {
        pause = 850;
        isEnd = true;
      } else if (piece.includes('।')) {
        pause = 450;
        isEnd = true;
      } else if (match[0].includes('\n')) {
        pause = 450;
      } else if (piece.includes(';') || piece.includes(',')) {
        pause = 350;
      }
      rawChunks.push({ text: piece, pauseAfterMs: pause, isSentenceEnd: isEnd });
    }
  } else {
    const tokenRe = /[^.।!?;:—,\n]+[.।!?;:—,\n]*/g;
    let match: RegExpExecArray | null;
    while ((match = tokenRe.exec(normalized)) !== null) {
      const piece = match[0].trim();
      if (!piece) continue;
      let pause = 260;
      let isEnd = false;
      if (/[।!?]$/.test(piece) || /\.$/.test(piece)) {
        pause = 560;
        isEnd = true;
      } else if (/[;:—]$/.test(piece)) {
        pause = 360;
      } else if (/,$/.test(piece)) {
        pause = 260;
      } else if (match[0].includes('\n')) {
        pause = 420;
      }
      rawChunks.push({ text: piece, pauseAfterMs: pause, isSentenceEnd: isEnd });
    }
  }

  const merged: Array<{ text: string; pauseAfterMs: number; isSentenceEnd: boolean }> = [];
  for (const chunk of rawChunks) {
    const words = splitSpokenWords(chunk.text);
    const hasWordChars = words.some((w) => /[\p{L}\p{N}]/u.test(w));
    if (!hasWordChars && merged.length > 0) {
      merged[merged.length - 1].text += ` ${chunk.text}`;
      merged[merged.length - 1].pauseAfterMs = Math.max(
        merged[merged.length - 1].pauseAfterMs,
        chunk.pauseAfterMs,
      );
      merged[merged.length - 1].isSentenceEnd =
        merged[merged.length - 1].isSentenceEnd || chunk.isSentenceEnd;
    } else if (words.length > 0) {
      merged.push(chunk);
    }
  }

  let cursor = 0;
  return merged.map((chunk, idx) => {
    const words = splitSpokenWords(chunk.text);
    const startWordIndex = cursor;
    const endWordIndex = cursor + words.length - 1;
    cursor += words.length;
    return {
      text: chunk.text,
      // Keep the closing `॥` breathing pause only when another segment follows (e.g. meaning phase)
      pauseAfterMs: idx === merged.length - 1 ? 0 : chunk.pauseAfterMs,
      startWordIndex,
      endWordIndex,
      words,
      isSentenceEnd: chunk.isSentenceEnd,
      phase,
    };
  });
}

/**
 * Builds Vedic recitation queue: Sanskrit shloka first, contemplative 700ms silence pause,
 * then the meaning gently in the user's chosen language.
 */
export function buildVedicQueue(
  sanskritText: string,
  meaningText: string,
  meaningLang: AudioLang,
): {
  sanskritSegments: ProsodySegment[];
  meaningSegments: ProsodySegment[];
  combined: Array<{ segment: ProsodySegment; lang: AudioLang; phase: ActivePhase }>;
} {
  const saSegs = buildProsodySegments(sanskritText, 'sa', 'sanskrit');
  const mnSegs = buildProsodySegments(meaningText, meaningLang, 'meaning');

  const combined: Array<{ segment: ProsodySegment; lang: AudioLang; phase: ActivePhase }> = [];
  saSegs.forEach((seg, idx) => {
    const isLastSa = idx === saSegs.length - 1;
    combined.push({
      segment: {
        ...seg,
        pauseAfterMs: isLastSa && mnSegs.length > 0 ? SHLOKA_TO_MEANING_PAUSE_MS : seg.pauseAfterMs,
      },
      lang: 'sa',
      phase: 'sanskrit',
    });
  });

  mnSegs.forEach((seg) => {
    combined.push({
      segment: seg,
      lang: meaningLang,
      phase: 'meaning',
    });
  });

  return { sanskritSegments: saSegs, meaningSegments: mnSegs, combined };
}

export function getProsodyVoiceParams(
  lang: AudioLang,
  speed: AudioSpeed,
  style: VoiceStyle,
): { rate: number; pitch: number; pauseScale: number } {
  // Grounded Vedic meter defaults for Sanskrit (0.76–0.82 rate, 0.90–0.94 pitch)
  const baseRate = lang === 'sa' ? 0.78 : 0.9;
  const basePitch = lang === 'sa' ? 0.92 : 0.98;

  let styleRateMult = 1;
  let stylePitchDelta = 0;
  let pauseScale = 1;

  if (style === 'contemplative') {
    styleRateMult = lang === 'sa' ? 0.97 : 0.94;
    stylePitchDelta = lang === 'sa' ? -0.02 : -0.04;
    pauseScale = 1.15;
  } else if (style === 'warm') {
    styleRateMult = 1;
    stylePitchDelta = 0;
    pauseScale = 1;
  } else if (style === 'clear') {
    styleRateMult = 1.05;
    stylePitchDelta = lang === 'sa' ? 0.02 : 0.03;
    pauseScale = 0.88;
  }

  const rate = Math.min(1.35, Math.max(0.55, Number((baseRate * speed * styleRateMult).toFixed(2))));
  const pitch = Math.min(1.2, Math.max(0.84, Number((basePitch + stylePitchDelta).toFixed(2))));

  return { rate, pitch, pauseScale };
}

function getSpeechLangTag(lang: AudioLang): string {
  switch (lang) {
    case 'sa':
      return 'hi-IN';
    case 'bn':
      return 'bn-BD';
    case 'hi':
      return 'hi-IN';
    default:
      return 'en-IN';
  }
}

function estimateWordDurationMs(word: string, lang: AudioLang, rate: number): number {
  const basePerWord = lang === 'sa' ? 590 : 350;
  const lenFactor = Math.min(1.75, Math.max(0.75, word.length / 5.5));
  return Math.max(200, Math.round((basePerWord * lenFactor) / Math.max(0.55, rate)));
}

interface QueueEntry {
  segment: ProsodySegment;
  lang: AudioLang;
  phase: ActivePhase;
  phaseTotalWords: number;
  globalWordOffset: number;
}

class GitaAudioController {
  private sessionId = 0;
  private activeScopeId: string | null = null;
  private activeState: AudioState = 'idle';
  private activeRequest: AudioPlayRequest | null = null;
  private activeAudioEl: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private pauseTimer: number | null = null;
  private wordTimer: number | null = null;
  private queue: QueueEntry[] = [];
  private queueIndex = 0;
  private totalCombinedWords = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesBound = false;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private scopeListeners = new Map<string, Set<(state: AudioState) => void>>();
  private currentVolume = 0.9;
  private currentSpeed: AudioSpeed = 1;
  private currentStyle: VoiceStyle = 'warm';
  private boundarySeenInSegment = false;
  private isPausedFlag = false;

  subscribe(scopeId: string, listener: (state: AudioState) => void): () => void {
    let set = this.scopeListeners.get(scopeId);
    if (!set) {
      set = new Set();
      this.scopeListeners.set(scopeId, set);
    }
    set.add(listener);
    return () => {
      const current = this.scopeListeners.get(scopeId);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.scopeListeners.delete(scopeId);
      }
    };
  }

  private notifyScope(scopeId: string | null, state: AudioState): void {
    if (!scopeId) return;
    const set = this.scopeListeners.get(scopeId);
    if (!set) return;
    set.forEach((cb) => cb(state));
  }

  private ensureVoicesLoaded(): SpeechSynthesisVoice[] {
    if (!isSpeechSupported()) {
      return [];
    }
    if (!this.voicesBound) {
      this.voicesBound = true;
      const syncVoices = () => {
        try {
          const next = window.speechSynthesis.getVoices() || [];
          if (next.length > 0) this.cachedVoices = next;
        } catch {
          // ignore
        }
      };
      try {
        window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
      } catch {
        try {
          window.speechSynthesis.onvoiceschanged = syncVoices;
        } catch {
          // ignore
        }
      }
    }
    try {
      const latest = window.speechSynthesis.getVoices() || [];
      if (latest.length > 0) this.cachedVoices = latest;
    } catch {
      // ignore
    }
    return this.cachedVoices;
  }

  /**
   * Waits for async `speechSynthesis.onvoiceschanged` when `getVoices()` is initially empty
   * (Chrome / Android Chrome), with a short timeout so playback never hangs or stays silent.
   */
  private waitForVoices(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
    const immediate = this.ensureVoicesLoaded();
    if (immediate.length > 0 || !isSpeechSupported()) {
      return Promise.resolve(immediate);
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = (voices: SpeechSynthesisVoice[]) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        try {
          window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
        } catch {
          // ignore
        }
        if (voices.length > 0) this.cachedVoices = voices;
        resolve(this.cachedVoices);
      };

      const onVoicesChanged = () => {
        try {
          const loaded = window.speechSynthesis.getVoices() || [];
          if (loaded.length > 0) finish(loaded);
        } catch {
          finish(this.cachedVoices);
        }
      };

      const timer = window.setTimeout(() => {
        try {
          finish(window.speechSynthesis.getVoices() || this.cachedVoices);
        } catch {
          finish(this.cachedVoices);
        }
      }, timeoutMs);

      try {
        window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
      } catch {
        // Fallback relies on timeout if event listener isn't supported
      }
    });
  }

  getActiveScopeId(): string | null {
    return this.activeScopeId;
  }

  getState(): AudioState {
    return this.activeState;
  }

  private clearTimers(): void {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.pauseTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.wordTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.wordTimer);
      this.wordTimer = null;
    }
  }

  private cancelSpeechSynthesis(): void {
    this.activeUtterance = null;
    if (isSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore browser cancel quirk
      }
    }
  }

  private fadeAndStopHtmlAudio(el: HTMLAudioElement): void {
    try {
      if (typeof window === 'undefined') {
        el.pause();
        if (el.readyState > 0) el.currentTime = 0;
        return;
      }
      const startVol = el.volume;
      const steps = 6;
      let step = 0;
      const timer = window.setInterval(() => {
        try {
          step += 1;
          const next = Math.max(0, startVol * (1 - step / steps));
          el.volume = next;
          if (step >= steps) {
            window.clearInterval(timer);
            el.pause();
            if (el.readyState > 0) el.currentTime = 0;
          }
        } catch {
          window.clearInterval(timer);
          el.pause();
        }
      }, 25);
    } catch {
      el.pause();
    }
  }

  private fadeInHtmlAudio(el: HTMLAudioElement, targetVol: number, token: number): void {
    if (typeof window === 'undefined') return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    el.volume = 0;
    const steps = 8;
    let step = 0;
    this.fadeTimer = window.setInterval(() => {
      if (token !== this.sessionId || this.activeAudioEl !== el) {
        if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        return;
      }
      step += 1;
      el.volume = Math.min(targetVol, (targetVol * step) / steps);
      if (step >= steps) {
        if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 32);
  }

  stop(scopeId?: string): void {
    if (scopeId && this.activeScopeId && scopeId !== this.activeScopeId) {
      return;
    }

    const prevScope = this.activeScopeId;
    const prevReq = this.activeRequest;
    this.sessionId += 1;
    this.isPausedFlag = false;
    this.clearTimers();

    if (this.activeAudioEl) {
      const el = this.activeAudioEl;
      this.activeAudioEl = null;
      this.fadeAndStopHtmlAudio(el);
    }

    this.cancelSpeechSynthesis();
    gitaAmbienceController.setDucked(false);

    this.activeScopeId = null;
    this.activeState = 'idle';
    this.activeRequest = null;

    prevReq?.onWordChange?.(-1, prevReq.lang === 'sa' ? 'sanskrit' : 'meaning');
    prevReq?.onProgressChange?.(0);
    prevReq?.onStateChange?.('idle');
    this.notifyScope(prevScope, 'idle');
  }

  pause(): void {
    if (this.activeState !== 'playing' && this.activeState !== 'loading') return;
    this.isPausedFlag = true;
    this.activeState = 'paused';
    this.clearTimers();
    gitaAmbienceController.setDucked(false);

    if (this.activeAudioEl) {
      this.activeAudioEl.pause();
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        this.cancelSpeechSynthesis();
      }
    }

    this.activeRequest?.onStateChange?.('paused');
    this.notifyScope(this.activeScopeId, 'paused');
  }

  resume(): void {
    if (this.activeState !== 'paused' || !this.activeRequest) return;
    this.isPausedFlag = false;
    this.activeState = 'playing';
    const token = this.sessionId;
    gitaAmbienceController.setDucked(true);

    this.activeRequest.onStateChange?.('playing');
    this.notifyScope(this.activeScopeId, 'playing');

    if (this.activeAudioEl) {
      this.activeAudioEl.volume = 0;
      void this.activeAudioEl
        .play()
        .then(() => {
          if (this.activeAudioEl && token === this.sessionId) {
            this.fadeInHtmlAudio(this.activeAudioEl, this.currentVolume, token);
          }
        })
        .catch(() => {
          // ignore play interrupt
        });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
      try {
        window.speechSynthesis.resume();
        return;
      } catch {
        // fall through to re-speak current clause
      }
    }

    this.speakCurrentQueueEntry(token);
  }

  setVolume(volume: number): void {
    this.currentVolume = Math.min(1, Math.max(0, volume));
    if (this.activeAudioEl) {
      this.activeAudioEl.volume = this.currentVolume;
    }
  }

  setSpeed(speed: AudioSpeed): void {
    this.currentSpeed = speed;
    if (this.activeAudioEl) {
      this.activeAudioEl.playbackRate = speed;
    } else if (this.activeRequest && this.activeState === 'playing') {
      const token = ++this.sessionId;
      this.clearTimers();
      this.cancelSpeechSynthesis();
      this.speakCurrentQueueEntry(token);
    }
  }

  setStyle(style: VoiceStyle): void {
    this.currentStyle = style;
    if (!this.activeAudioEl && this.activeRequest && this.activeState === 'playing') {
      const token = ++this.sessionId;
      this.clearTimers();
      this.cancelSpeechSynthesis();
      this.speakCurrentQueueEntry(token);
    }
  }

  play(req: AudioPlayRequest): void {
    // Always stop previous playback globally (zero overlap guarantee)
    this.stop();

    const token = ++this.sessionId;
    this.activeScopeId = req.id;
    this.activeRequest = req;
    this.currentSpeed = req.speed;
    this.currentVolume = Math.min(1, Math.max(0, req.volume));
    this.currentStyle = req.style;
    this.isPausedFlag = false;
    this.queueIndex = 0;

    if (req.meaningText && req.meaningLang) {
      const vedic = buildVedicQueue(req.text, req.meaningText, req.meaningLang);
      const saTotal = splitSpokenWords(req.text).length;
      const mnTotal = splitSpokenWords(req.meaningText).length;
      this.totalCombinedWords = saTotal + mnTotal;
      this.queue = vedic.combined.map((item) => ({
        segment: item.segment,
        lang: item.lang,
        phase: item.phase,
        phaseTotalWords: item.phase === 'sanskrit' ? saTotal : mnTotal,
        globalWordOffset: item.phase === 'sanskrit' ? 0 : saTotal,
      }));
    } else {
      const singlePhase: ActivePhase = req.lang === 'sa' ? 'sanskrit' : 'meaning';
      const segs = buildProsodySegments(req.text, req.lang, singlePhase);
      const total = splitSpokenWords(req.text).length;
      this.totalCombinedWords = total;
      this.queue = segs.map((seg) => ({
        segment: seg,
        lang: req.lang,
        phase: singlePhase,
        phaseTotalWords: total,
        globalWordOffset: 0,
      }));
    }

    if (this.totalCombinedWords === 0 || this.queue.length === 0) {
      this.activeState = 'idle';
      req.onStateChange?.('idle');
      return;
    }

    this.activeState = 'loading';
    req.onStateChange?.('loading');
    this.notifyScope(req.id, 'loading');
    gitaAmbienceController.unlock();
    gitaAmbienceController.setDucked(true);

    if (req.meaningText && req.meaningLang) {
      const unifiedUrl = getStudioAudioUrl(req.verseId, req.meaningLang);
      const unifiedMeta = req.verseId
        ? STUDIO_AUDIO_META[makeStudioAudioKey(req.verseId, req.meaningLang)]
        : undefined;
      if (unifiedUrl && unifiedMeta?.hasCombinedShloka && typeof Audio !== 'undefined') {
        this.playStudioAudio(unifiedUrl, token, 'sanskrit', false, unifiedMeta);
        return;
      }
    }

    const studioUrl = getStudioAudioUrl(req.verseId, req.lang);
    if (studioUrl && typeof Audio !== 'undefined') {
      const firstPhase: ActivePhase = req.lang === 'sa' ? 'sanskrit' : 'meaning';
      const meta = req.verseId ? STUDIO_AUDIO_META[makeStudioAudioKey(req.verseId, req.lang)] : undefined;
      this.playStudioAudio(studioUrl, token, firstPhase, Boolean(req.meaningText && req.meaningLang), meta);
      return;
    }

    this.playNeuralQueue(token);
  }

  replay(req: AudioPlayRequest): void {
    this.play(req);
  }

  private playStudioAudio(
    url: string,
    token: number,
    phase: ActivePhase,
    continueToMeaningAfter: boolean,
    trackMeta?: StudioAudioTrackMeta,
  ): void {
    const req = this.activeRequest;
    if (!req || token !== this.sessionId) return;

    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.playbackRate = this.currentSpeed;
    audio.volume = 0;
    this.activeAudioEl = audio;

    const saWords = splitSpokenWords(req.text).length;
    const mnWords = splitSpokenWords(req.meaningText || req.text).length;
    const phaseWords = phase === 'sanskrit' ? saWords : mnWords;
    const offset = phase === 'meaning' && req.meaningText ? saWords : 0;
    const isCombinedTrack = Boolean(trackMeta?.hasCombinedShloka);
    const isUnifiedDualMode = isCombinedTrack && Boolean(req.meaningText && req.meaningLang);
    let currentTrackPhase: ActivePhase = phase;

    req.onPhaseChange?.(phase);

    audio.addEventListener('timeupdate', () => {
      if (token !== this.sessionId || !req) return;
      if (!audio.duration || !Number.isFinite(audio.duration)) return;

      const pct = Math.min(1, Math.max(0, audio.currentTime / audio.duration));

      if (isCombinedTrack && trackMeta) {
        const totalMs = Math.max(2000, trackMeta.durationMs || audio.duration * 1000);
        const splitRatio = Math.min(0.85, Math.max(0.15, trackMeta.saEndRatio));
        const gapRatio = Math.min(0.14, 1500 / totalMs);
        const tailRatio = Math.min(0.14, 1500 / totalMs);
        const meaningStart = Math.min(0.9, splitRatio + gapRatio);
        const meaningEnd = Math.max(meaningStart + 0.05, 1 - tailRatio);

        if (isUnifiedDualMode) {
          if (pct <= splitRatio) {
            if (currentTrackPhase !== 'sanskrit') {
              currentTrackPhase = 'sanskrit';
              req.onPhaseChange?.('sanskrit');
            }
            const localPct = Math.min(1, pct / Math.max(0.05, splitRatio));
            const localIdx = Math.min(Math.max(0, saWords - 1), Math.floor(localPct * saWords));
            req.onWordChange?.(localIdx, 'sanskrit');
          } else {
            if (currentTrackPhase !== 'meaning') {
              currentTrackPhase = 'meaning';
              req.onPhaseChange?.('meaning');
            }
            if (pct < meaningStart) {
              req.onWordChange?.(-1, 'meaning');
            } else {
              const localPct = Math.min(1, Math.max(0, (pct - meaningStart) / (meaningEnd - meaningStart)));
              const localIdx = Math.min(Math.max(0, mnWords - 1), Math.floor(localPct * mnWords));
              req.onWordChange?.(localIdx, 'meaning');
            }
          }
          req.onProgressChange?.(pct);
          return;
        }

        // Single-language mode playing combined track: sync displayed meaning words to second half
        if (pct < meaningStart) {
          req.onWordChange?.(-1, 'meaning');
        } else {
          const localPct = Math.min(1, Math.max(0, (pct - meaningStart) / (meaningEnd - meaningStart)));
          const localIdx = Math.min(Math.max(0, phaseWords - 1), Math.floor(localPct * phaseWords));
          req.onWordChange?.(localIdx, 'meaning');
        }
        req.onProgressChange?.(pct);
        return;
      }

      const localIdx = Math.min(Math.max(0, phaseWords - 1), Math.floor(pct * phaseWords));
      req.onWordChange?.(localIdx, phase);
      if (this.totalCombinedWords > 0) {
        req.onProgressChange?.(Math.min(1, (offset + localIdx + 1) / this.totalCombinedWords));
      }
    });

    audio.addEventListener('ended', () => {
      if (token !== this.sessionId || !req) return;
      this.clearTimers();
      this.activeAudioEl = null;

      if (continueToMeaningAfter && req.meaningText && req.meaningLang) {
        // Brief reflective 700ms silence between Sanskrit recitation and meaning
        this.pauseTimer = window.setTimeout(() => {
          if (token !== this.sessionId || this.isPausedFlag) return;
          const mnUrl = getStudioAudioUrl(req.verseId, req.meaningLang!);
          if (mnUrl) {
            this.playStudioAudio(mnUrl, token, 'meaning', false);
          } else {
            // Advance queue directly to first meaning clause
            const firstMeaningIdx = this.queue.findIndex((q) => q.phase === 'meaning');
            this.queueIndex = firstMeaningIdx >= 0 ? firstMeaningIdx : this.queue.length;
            this.speakCurrentQueueEntry(token);
          }
        }, SHLOKA_TO_MEANING_PAUSE_MS);
        return;
      }

      this.finishPlayback(token);
    });

    let fellBackToNeural = false;
    const fallbackToNeural = () => {
      if (fellBackToNeural || token !== this.sessionId) return;
      fellBackToNeural = true;
      this.clearTimers();
      this.activeAudioEl = null;
      this.playNeuralQueue(token);
    };

    audio.addEventListener('error', fallbackToNeural);

    audio
      .play()
      .then(() => {
        if (token !== this.sessionId || !req) return;
        this.activeState = 'playing';
        req.onStateChange?.('playing');
        this.notifyScope(req.id, 'playing');
        this.fadeInHtmlAudio(audio, this.currentVolume, token);
      })
      .catch(fallbackToNeural);
  }

  private finishPlayback(token: number): void {
    const req = this.activeRequest;
    if (!req || token !== this.sessionId) return;
    this.clearTimers();
    gitaAmbienceController.setDucked(false);
    this.activeState = 'ended';
    req.onProgressChange?.(1);
    req.onWordChange?.(-1, req.lang === 'sa' && !req.meaningText ? 'sanskrit' : 'meaning');
    req.onStateChange?.('ended');
    this.notifyScope(req.id, 'ended');
  }

  private playNeuralQueue(token: number): void {
    const req = this.activeRequest;
    if (!req || token !== this.sessionId) return;

    const startNow = () => {
      if (token !== this.sessionId || this.isPausedFlag) return;
      this.activeState = 'playing';
      req.onStateChange?.('playing');
      req.onProgressChange?.(0);
      const first = this.queue[0];
      if (first) {
        req.onPhaseChange?.(first.phase);
        req.onWordChange?.(0, first.phase);
      }
      this.notifyScope(req.id, 'playing');
      this.speakCurrentQueueEntry(token);
    };

    const existingVoices = this.ensureVoicesLoaded();
    if (existingVoices.length > 0 || !isSpeechSupported()) {
      startNow();
      return;
    }

    // Wait briefly for Chrome/Android Chrome async voiceschanged before first speak()
    void this.waitForVoices(350).then(() => {
      startNow();
    });
  }

  private scheduleWordFallback(entry: QueueEntry, rate: number, token: number): void {
    const req = this.activeRequest;
    if (!req || token !== this.sessionId) return;

    let offset = 0;
    const step = () => {
      if (token !== this.sessionId || this.isPausedFlag || this.boundarySeenInSegment) return;
      const localIdx = entry.segment.startWordIndex + offset;
      req.onWordChange?.(Math.min(entry.phaseTotalWords - 1, localIdx), entry.phase);
      if (this.totalCombinedWords > 0) {
        req.onProgressChange?.(
          Math.min(0.98, (entry.globalWordOffset + localIdx + 1) / this.totalCombinedWords),
        );
      }
      offset += 1;
      if (offset < entry.segment.words.length) {
        const delay = estimateWordDurationMs(entry.segment.words[offset - 1], entry.lang, rate);
        this.wordTimer = window.setTimeout(step, delay);
      }
    };

    step();
  }

  private speakCurrentQueueEntry(token: number): void {
    const req = this.activeRequest;
    if (!req || token !== this.sessionId || this.isPausedFlag) return;

    if (this.queueIndex >= this.queue.length) {
      this.finishPlayback(token);
      return;
    }

    const entry = this.queue[this.queueIndex];
    const { rate, pitch, pauseScale } = getProsodyVoiceParams(
      entry.lang,
      this.currentSpeed,
      this.currentStyle,
    );
    const hasSpeech = isSpeechSupported();

    this.boundarySeenInSegment = false;
    req.onPhaseChange?.(entry.phase);
    req.onWordChange?.(entry.segment.startWordIndex, entry.phase);
    if (this.totalCombinedWords > 0) {
      req.onProgressChange?.(
        Math.min(0.98, (entry.globalWordOffset + entry.segment.startWordIndex) / this.totalCombinedWords),
      );
    }

    if (typeof window !== 'undefined') {
      this.scheduleWordFallback(entry, rate, token);
    }

    const advanceAfterPause = () => {
      if (token !== this.sessionId || this.isPausedFlag) return;
      if (this.wordTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.wordTimer);
        this.wordTimer = null;
      }
      const nextIdx = this.queueIndex + 1;
      this.queueIndex = nextIdx;
      const pauseMs = Math.round(entry.segment.pauseAfterMs * pauseScale);
      if (nextIdx >= this.queue.length || pauseMs <= 0) {
        this.speakCurrentQueueEntry(token);
      } else {
        this.pauseTimer = window.setTimeout(() => {
          this.speakCurrentQueueEntry(token);
        }, pauseMs);
      }
    };

    if (!hasSpeech) {
      const totalSegMs = entry.segment.words.reduce(
        (sum, w) => sum + estimateWordDurationMs(w, entry.lang, rate),
        0,
      );
      if (typeof window !== 'undefined') {
        this.pauseTimer = window.setTimeout(advanceAfterPause, totalSegMs);
      }
      return;
    }

    const segmentStartMs = Date.now();
    let errorHandled = false;
    let endedHandled = false;

    const finishWithVisualTimingIfInstant = () => {
      if (token !== this.sessionId || this.isPausedFlag || errorHandled || endedHandled) return;
      errorHandled = true;
      const elapsed = Date.now() - segmentStartMs;
      const totalSegMs = entry.segment.words.reduce(
        (sum, w) => sum + estimateWordDurationMs(w, entry.lang, rate),
        0,
      );
      if (elapsed < 220 && totalSegMs > 300) {
        this.pauseTimer = window.setTimeout(advanceAfterPause, Math.max(200, totalSegMs - elapsed));
      } else {
        advanceAfterPause();
      }
    };

    try {
      const utterance = new SpeechSynthesisUtterance(entry.segment.text);
      const voices = this.ensureVoicesLoaded();
      const bestVoice = selectBestVoice(voices, entry.lang);
      if (bestVoice) {
        utterance.lang = bestVoice.lang || getSpeechLangTag(entry.lang);
        try {
          utterance.voice = bestVoice;
        } catch {
          // Proceed with utterance.lang if the browser rejects assigning this voice object
        }
      } else {
        utterance.lang = getSpeechLangTag(entry.lang);
      }
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = this.currentVolume;

      utterance.onboundary = (event) => {
        if (this.activeUtterance !== utterance || token !== this.sessionId || this.isPausedFlag) return;
        if (typeof event.charIndex === 'number') {
          this.boundarySeenInSegment = true;
          if (this.wordTimer !== null) {
            window.clearTimeout(this.wordTimer);
            this.wordTimer = null;
          }
          const prefix = entry.segment.text.slice(0, event.charIndex).trim();
          const localWordOffset = prefix ? prefix.split(/\s+/).length : 0;
          const localIdx = Math.min(
            entry.phaseTotalWords - 1,
            entry.segment.startWordIndex + localWordOffset,
          );
          req.onWordChange?.(localIdx, entry.phase);
          if (this.totalCombinedWords > 0) {
            req.onProgressChange?.(
              Math.min(0.98, (entry.globalWordOffset + localIdx + 1) / this.totalCombinedWords),
            );
          }
        }
      };

      utterance.onend = () => {
        if (this.activeUtterance !== utterance || token !== this.sessionId || this.isPausedFlag || endedHandled) {
          return;
        }
        if (Date.now() - segmentStartMs < 150) {
          finishWithVisualTimingIfInstant();
          return;
        }
        endedHandled = true;
        this.activeUtterance = null;
        advanceAfterPause();
      };

      utterance.onerror = () => {
        if (this.activeUtterance !== utterance || token !== this.sessionId || this.isPausedFlag) return;
        this.activeUtterance = null;
        finishWithVisualTimingIfInstant();
      };

      // Fix Android Chrome stuck-queue bug: always cancel() then resume() right before speak()
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      } catch {
        // ignore browser quirk
      }

      // Keep strong reference so Chrome/Android GC cannot drop mid-sentence callbacks
      this.activeUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    } catch {
      this.activeUtterance = null;
      finishWithVisualTimingIfInstant();
    }
  }
}

export const gitaAudioController = new GitaAudioController();
