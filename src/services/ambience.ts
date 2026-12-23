export type AmbienceTrack = 'silent' | 'tanpura' | 'rain' | 'river';

export interface AmbiencePreferences {
  track: AmbienceTrack;
  volume: number; // 0..0.6 (softly low default ~0.22 so recitation stays crystal clear)
}

export interface AmbienceState extends AmbiencePreferences {
  isPlaying: boolean;
  isDucked: boolean;
}

const PREFS_KEY = 'gitaclarity_ambience_v1';
export const DEFAULT_AMBIENCE_VOLUME = 0.22;
export const MAX_AMBIENCE_VOLUME = 0.6;
export const DUCK_FACTOR = 0.42;
export const FADE_DURATION_SEC = 1.2;

/**
 * Registry for optional loopable background recordings under /public/audio/ambience/{track}.mp3.
 * Keeping an explicit allowlist prevents browser 404 console errors until real recordings are added.
 */
export const AMBIENCE_AUDIO_MANIFEST: Partial<Record<Exclude<AmbienceTrack, 'silent'>, string>> = {};

export function buildExpectedAmbiencePath(track: Exclude<AmbienceTrack, 'silent'>): string {
  return `/audio/ambience/${track}.mp3`;
}

export function registerAmbienceAudio(track: Exclude<AmbienceTrack, 'silent'>, url: string): void {
  AMBIENCE_AUDIO_MANIFEST[track] = url;
}

export function getAmbienceAudioUrl(track: AmbienceTrack): string | null {
  if (track === 'silent') return null;
  return AMBIENCE_AUDIO_MANIFEST[track] || null;
}

export function clampAmbienceVolume(vol: number): number {
  if (!Number.isFinite(vol)) return DEFAULT_AMBIENCE_VOLUME;
  return Math.min(MAX_AMBIENCE_VOLUME, Math.max(0, Number(vol.toFixed(2))));
}

export function computeEffectiveAmbienceGain(volume: number, isDucked: boolean): number {
  const safe = clampAmbienceVolume(volume);
  return Number((isDucked ? safe * DUCK_FACTOR : safe).toFixed(4));
}

export function loadAmbiencePrefs(): AmbiencePreferences {
  if (typeof window === 'undefined') {
    return { track: 'silent', volume: DEFAULT_AMBIENCE_VOLUME };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { track: 'silent', volume: DEFAULT_AMBIENCE_VOLUME };
    const parsed = JSON.parse(raw) as Partial<AmbiencePreferences>;
    const validTracks: AmbienceTrack[] = ['silent', 'tanpura', 'rain', 'river'];
    const track = parsed.track && validTracks.includes(parsed.track) ? parsed.track : 'silent';
    const volume =
      typeof parsed.volume === 'number' ? clampAmbienceVolume(parsed.volume) : DEFAULT_AMBIENCE_VOLUME;
    return { track, volume };
  } catch {
    return { track: 'silent', volume: DEFAULT_AMBIENCE_VOLUME };
  }
}

export function saveAmbiencePrefs(prefs: AmbiencePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        track: prefs.track,
        volume: clampAmbienceVolume(prefs.volume),
      }),
    );
  } catch {
    // Gracefully ignore restricted storage
  }
}

interface SynthNodes {
  masterGain: GainNode;
  cleanup: () => void;
}

class GitaAmbienceController {
  private ctx: AudioContext | null = null;
  private activeNodes: SynthNodes | null = null;
  private activeAudioEl: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private stopTimer: number | null = null;
  private listeners = new Set<(state: AmbienceState) => void>();
  private state: AmbienceState = {
    track: 'silent',
    volume: DEFAULT_AMBIENCE_VOLUME,
    isPlaying: false,
    isDucked: false,
  };
  private hydrated = false;

  private ensureHydrated(): void {
    if (this.hydrated || typeof window === 'undefined') return;
    this.hydrated = true;
    const saved = loadAmbiencePrefs();
    this.state = {
      ...this.state,
      track: saved.track,
      volume: saved.volume,
    };
  }

  getState(): AmbienceState {
    this.ensureHydrated();
    return { ...this.state };
  }

  subscribe(listener: (state: AmbienceState) => void): () => void {
    this.ensureHydrated();
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = { ...this.state };
    this.listeners.forEach((cb) => cb(snapshot));
  }

  private clearFadeTimers(): void {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.stopTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore gesture gate until user clicks
      });
    }
    return this.ctx;
  }

  /**
   * Unlocks AudioContext synchronously inside a user tap/click gesture
   * so Ambience (Tanpura, Rain, River) plays cleanly on Android Chrome and iOS Safari.
   */
  unlock(): void {
    this.getOrCreateContext();
  }

  private buildPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
      // Subtle edge crossfade for seamless looping
      const fadeSamples = Math.min(2400, Math.floor(length * 0.04));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[length - fadeSamples + i] =
          data[length - fadeSamples + i] * (1 - t) + data[i] * t;
      }
    }
    return buffer;
  }

  private buildBrownNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 1.45;
      }
      const fadeSamples = Math.min(3200, Math.floor(length * 0.06));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[length - fadeSamples + i] =
          data[length - fadeSamples + i] * (1 - t) + data[i] * t;
      }
    }
    return buffer;
  }

  private startTanpuraSynth(ctx: AudioContext, targetGain: number): SynthNodes {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), ctx.currentTime + FADE_DURATION_SEC);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(460, ctx.currentTime);
    lowpass.Q.setValueAtTime(0.7, ctx.currentTime);
    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Gentle meditative fifth/octave resonance rooted in C (C2, G2, C3, warm shimmer G3)
    const freqs: Array<{ hz: number; gain: number; type: OscillatorType; detune?: number }> = [
      { hz: 65.41, gain: 0.34, type: 'sine' }, // Low Sa (C2)
      { hz: 98.0, gain: 0.22, type: 'sine' }, // Pa (G2)
      { hz: 130.81, gain: 0.26, type: 'triangle' }, // Sa (C3)
      { hz: 131.35, gain: 0.14, type: 'sine' }, // Warm subtle chorus beating
      { hz: 196.0, gain: 0.08, type: 'sine', detune: 3 }, // Gentle flute-like fifth shimmer (G3)
    ];

    const oscs: OscillatorNode[] = [];
    for (const def of freqs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = def.type;
      osc.frequency.setValueAtTime(def.hz, ctx.currentTime);
      if (def.detune) osc.detune.setValueAtTime(def.detune, ctx.currentTime);
      g.gain.setValueAtTime(def.gain, ctx.currentTime);
      osc.connect(g);
      g.connect(lowpass);
      osc.start();
      oscs.push(osc);
    }

    // Slow breathing filter swell so the drone feels living and temple-calm
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    lfoGain.gain.setValueAtTime(95, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);
    lfo.start();
    oscs.push(lfo);

    return {
      masterGain,
      cleanup: () => {
        for (const osc of oscs) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // already stopped
          }
        }
        try {
          lowpass.disconnect();
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    };
  }

  private startRainSynth(ctx: AudioContext, targetGain: number): SynthNodes {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), ctx.currentTime + FADE_DURATION_SEC);

    const src = ctx.createBufferSource();
    src.buffer = this.buildPinkNoiseBuffer(ctx, 4);
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, ctx.currentTime);
    lp.Q.setValueAtTime(0.5, ctx.currentTime);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(180, ctx.currentTime);

    const swell = ctx.createOscillator();
    const swellDepth = ctx.createGain();
    swell.type = 'sine';
    swell.frequency.setValueAtTime(0.14, ctx.currentTime);
    swellDepth.gain.setValueAtTime(220, ctx.currentTime);
    swell.connect(swellDepth);
    swellDepth.connect(lp.frequency);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(ctx.destination);

    src.start();
    swell.start();

    return {
      masterGain,
      cleanup: () => {
        try {
          src.stop();
          swell.stop();
          src.disconnect();
          swell.disconnect();
          lp.disconnect();
          hp.disconnect();
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    };
  }

  private startRiverSynth(ctx: AudioContext, targetGain: number): SynthNodes {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), ctx.currentTime + FADE_DURATION_SEC);

    const src = ctx.createBufferSource();
    src.buffer = this.buildBrownNoiseBuffer(ctx, 4);
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, ctx.currentTime);
    bp.Q.setValueAtTime(0.75, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    lfoDepth.gain.setValueAtTime(140, ctx.currentTime);
    lfo.connect(lfoDepth);
    lfoDepth.connect(bp.frequency);

    src.connect(bp);
    bp.connect(masterGain);
    masterGain.connect(ctx.destination);

    src.start();
    lfo.start();

    return {
      masterGain,
      cleanup: () => {
        try {
          src.stop();
          lfo.stop();
          src.disconnect();
          lfo.disconnect();
          bp.disconnect();
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    };
  }

  private fadeOutActive(immediate = false): void {
    this.clearFadeTimers();

    if (this.activeAudioEl) {
      const el = this.activeAudioEl;
      this.activeAudioEl = null;
      if (immediate || typeof window === 'undefined') {
        el.pause();
      } else {
        const startVol = el.volume;
        const steps = 16;
        let step = 0;
        const t = window.setInterval(() => {
          step += 1;
          el.volume = Math.max(0, startVol * (1 - step / steps));
          if (step >= steps) {
            window.clearInterval(t);
            el.pause();
          }
        }, (FADE_DURATION_SEC * 1000) / steps);
      }
    }

    if (this.activeNodes && this.ctx) {
      const nodes = this.activeNodes;
      this.activeNodes = null;
      if (immediate) {
        nodes.cleanup();
      } else {
        try {
          const now = this.ctx.currentTime;
          nodes.masterGain.gain.cancelScheduledValues(now);
          nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
          nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + FADE_DURATION_SEC);
        } catch {
          // ignore
        }
        if (typeof window !== 'undefined') {
          window.setTimeout(() => nodes.cleanup(), FADE_DURATION_SEC * 1000 + 80);
        } else {
          nodes.cleanup();
        }
      }
    }
  }

  private rampGainTo(targetGain: number, durationSec: number): void {
    if (this.activeNodes && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.activeNodes.masterGain.gain.cancelScheduledValues(now);
        this.activeNodes.masterGain.gain.setValueAtTime(
          Math.max(0.0001, this.activeNodes.masterGain.gain.value),
          now,
        );
        this.activeNodes.masterGain.gain.linearRampToValueAtTime(
          Math.max(0.0001, targetGain),
          now + durationSec,
        );
      } catch {
        // ignore
      }
    }
    if (this.activeAudioEl && typeof window !== 'undefined') {
      if (this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      const el = this.activeAudioEl;
      const startVol = el.volume;
      const steps = Math.max(4, Math.round((durationSec * 1000) / 45));
      let step = 0;
      this.fadeTimer = window.setInterval(() => {
        step += 1;
        const pct = step / steps;
        el.volume = Math.max(0, Math.min(1, startVol + (targetGain - startVol) * pct));
        if (step >= steps) {
          if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
      }, 45);
    }
  }

  selectTrack(track: AmbienceTrack, autoPlay = true): void {
    this.ensureHydrated();
    const changedTrack = this.state.track !== track;
    this.state.track = track;
    saveAmbiencePrefs({ track: this.state.track, volume: this.state.volume });

    if (track === 'silent') {
      this.fadeOutActive();
      this.state.isPlaying = false;
      this.emit();
      return;
    }

    if (autoPlay && (changedTrack || !this.state.isPlaying)) {
      this.start(track);
    } else {
      this.emit();
    }
  }

  start(trackOverride?: AmbienceTrack): void {
    this.ensureHydrated();
    const targetTrack = trackOverride || this.state.track;
    if (targetTrack === 'silent') {
      this.stop();
      return;
    }

    this.state.track = targetTrack;
    saveAmbiencePrefs({ track: this.state.track, volume: this.state.volume });
    this.fadeOutActive();

    const targetGain = computeEffectiveAmbienceGain(this.state.volume, this.state.isDucked);
    const fileUrl = getAmbienceAudioUrl(targetTrack);

    if (fileUrl && typeof Audio !== 'undefined') {
      const el = new Audio(fileUrl);
      el.loop = true;
      el.volume = 0;
      this.activeAudioEl = el;
      this.state.isPlaying = true;
      this.emit();
      void el
        .play()
        .then(() => {
          if (this.activeAudioEl !== el || !this.state.isPlaying || this.state.track !== targetTrack) {
            el.pause();
            return;
          }
          this.rampGainTo(targetGain, FADE_DURATION_SEC);
        })
        .catch(() => {
          if (this.activeAudioEl !== el || !this.state.isPlaying || this.state.track !== targetTrack) {
            return;
          }
          this.activeAudioEl = null;
          const started = this.startSynthTrack(targetTrack, targetGain);
          if (!started) {
            this.state.isPlaying = false;
            this.emit();
          }
        });
      return;
    }

    const started = this.startSynthTrack(targetTrack, targetGain);
    this.state.isPlaying = started;
    this.emit();
  }

  private startSynthTrack(track: Exclude<AmbienceTrack, 'silent'>, targetGain: number): boolean {
    const ctx = this.getOrCreateContext();
    if (!ctx) return false;
    if (track === 'tanpura') {
      this.activeNodes = this.startTanpuraSynth(ctx, targetGain);
    } else if (track === 'rain') {
      this.activeNodes = this.startRainSynth(ctx, targetGain);
    } else if (track === 'river') {
      this.activeNodes = this.startRiverSynth(ctx, targetGain);
    }
    return true;
  }

  stop(): void {
    this.ensureHydrated();
    this.fadeOutActive();
    this.state.isPlaying = false;
    this.emit();
  }

  toggle(): void {
    this.ensureHydrated();
    if (this.state.isPlaying) {
      this.stop();
    } else {
      const nextTrack = this.state.track === 'silent' ? 'tanpura' : this.state.track;
      this.start(nextTrack);
    }
  }

  setVolume(volume: number): void {
    this.ensureHydrated();
    this.state.volume = clampAmbienceVolume(volume);
    saveAmbiencePrefs({ track: this.state.track, volume: this.state.volume });
    if (this.state.isPlaying) {
      const targetGain = computeEffectiveAmbienceGain(this.state.volume, this.state.isDucked);
      this.rampGainTo(targetGain, 0.25);
    }
    this.emit();
  }

  /**
   * Auto-ducks background sound smoothly while shloka voice is speaking,
   * and gently swells back up when paused or in silent reflection.
   */
  setDucked(isDucked: boolean): void {
    if (this.state.isDucked === isDucked) return;
    this.state.isDucked = isDucked;
    if (this.state.isPlaying) {
      const targetGain = computeEffectiveAmbienceGain(this.state.volume, isDucked);
      this.rampGainTo(targetGain, isDucked ? 0.35 : 0.9);
    }
    this.emit();
  }
}

export const gitaAmbienceController = new GitaAmbienceController();
