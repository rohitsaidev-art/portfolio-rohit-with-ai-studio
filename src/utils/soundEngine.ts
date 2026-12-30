/**
 * Subtle, Apple-calibrated Web Audio API UI sound synthesizer.
 *
 * Policy (Portfolio Refinement Master Roadmap Rev 2 — P0.2):
 * - UI interaction sounds are enabled by default (default = true).
 * - Globally reactive mute/unmute store persisted in localStorage.
 * - Plays ONLY on meaningful interactions (toggles, commits, confirmations,
 *   scrubber detents, prototype controls) — NEVER on ordinary navigation,
 *   scrolling, or pointer hover.
 * - Initializes AudioContext safely after the first user gesture to respect
 *   browser autoplay restrictions without errors.
 * - Strictly independent from AudioPlayer narration and video/audio media.
 */

const SOUND_STORAGE_KEY = 'portfolio_sound_enabled';

type SoundListener = () => void;

let audioCtx: AudioContext | null = null;
let soundEnabled = loadSoundPreference();
let hasUserGesture = false;
let gestureListenersBound = false;
const listeners = new Set<SoundListener>();

function loadSoundPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
  } catch {
    // Ignore storage restrictions
  }
  return true;
}

function notifyListeners(): void {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Isolate subscriber errors
    }
  });
}

function unlockOnFirstUserGesture(): void {
  hasUserGesture = true;
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore browser autoplay restrictions
    });
  }
}

function ensureGestureListeners(): void {
  if (gestureListenersBound || typeof window === 'undefined') return;
  gestureListenersBound = true;

  const opts: AddEventListenerOptions = {
    once: true,
    capture: true,
    passive: true,
  };
  window.addEventListener('pointerdown', unlockOnFirstUserGesture, opts);
  window.addEventListener('keydown', unlockOnFirstUserGesture, opts);

  // Sync mute state across open browser tabs
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== SOUND_STORAGE_KEY) return;
    const next = event.newValue !== 'false';
    if (next !== soundEnabled) {
      soundEnabled = next;
      notifyListeners();
    }
  });
}

if (typeof window !== 'undefined') {
  ensureGestureListeners();
}

function canInitializeAudioContext(): boolean {
  if (typeof window === 'undefined') return false;
  if (hasUserGesture) return true;
  const userActivation = (
    navigator as Navigator & {
      userActivation?: { hasBeenActive?: boolean; isActive?: boolean };
    }
  ).userActivation;
  if (userActivation?.hasBeenActive || userActivation?.isActive) {
    hasUserGesture = true;
    return true;
  }
  return false;
}

function getAudioContext(fromExplicitInteraction = false): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;

  if (fromExplicitInteraction) {
    hasUserGesture = true;
  }

  if (!canInitializeAudioContext()) {
    return null;
  }

  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay blocks prior to user gesture
    });
  }

  return audioCtx;
}

/**
 * Returns whether UI interaction sound effects are enabled.
 * Does NOT control AudioPlayer narration or media/video audio.
 */
export function isSoundEnabled(): boolean {
  return soundEnabled;
}

/**
 * Subscribes to global UI sound preference changes.
 * Compatible with React's useSyncExternalStore.
 */
export function subscribeSoundPreference(listener: SoundListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Updates and persists the global UI sound preference, notifying all subscribers.
 */
export function setSoundEnabled(enabled: boolean): void {
  const changed = soundEnabled !== enabled;
  soundEnabled = enabled;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage restrictions
    }
  }

  if (changed) {
    notifyListeners();
  }

  if (enabled) {
    hasUserGesture = true;
    playTick();
  }
}

export function toggleSoundEnabled(): boolean {
  const next = !soundEnabled;
  setSoundEnabled(next);
  return next;
}

/**
 * Test helper for resetting module state in deterministic unit tests.
 */
export function resetSoundStateForTest(initialEnabled = true): void {
  soundEnabled = initialEnabled;
  hasUserGesture = false;
  audioCtx = null;
  notifyListeners();
}

/**
 * Microscopic physical detent tick (segmented switches, scrubber detents, accordions).
 */
export function playTick(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1650, now);
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.016);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.Q.setValueAtTime(1.4, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.022);
}

/**
 * Soft, damped iOS touch tap reserved for meaningful modal/prototype actions
 * (never ordinary navigation links, scrolling, or hover).
 */
export function playTap(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(540, now);
  osc.frequency.exponentialRampToValueAtTime(290, now + 0.028);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.038, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.04);
}

/**
 * Gentle ascending two-tone UI feedback when starting audio narration.
 */
export function playStartChime(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25]; // C5 -> E5

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.036, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.18);
  });
}

/**
 * Soft descending two-tone UI resolution when pausing playback.
 */
export function playPauseTone(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [493.88, 392.0]; // B4 -> G4

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.048;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.032, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.15);
  });
}

/**
 * Tactile double-detent pulse for -15s rewind or +15s skip forward.
 */
export function playSkipTick(direction: 'back' | 'forward'): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = direction === 'forward' ? [680, 920] : [860, 620];

  freqs.forEach((freq, idx) => {
    const start = now + idx * 0.04;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.82, start + 0.025);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.03, start + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.038);
  });
}

/**
 * Warm crystalline notification bell harmonic tailored for the animated Bell icon.
 */
export function playBellChime(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const partials = [
    { freq: 880, peak: 0.042, decay: 0.55 },
    { freq: 1760, peak: 0.018, decay: 0.34 },
    { freq: 2637, peak: 0.009, decay: 0.22 },
  ];

  partials.forEach(({ freq, peak, decay }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + decay + 0.02);
  });
}

/**
 * Calm macOS-inspired confirmation chord for copy, apply, and submit actions.
 */
export function playSuccessChime(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.045;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.03, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.26);
  });
}

// =============================================================================
// 3-Tier Tactile Interaction Sound Architecture
// =============================================================================
const hoverTimestamps: Record<string, number> = {};

function throttleHover(key: string, minIntervalMs: number): boolean {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = hoverTimestamps[key] ?? 0;
  if (now - prev < minIntervalMs) return false;
  hoverTimestamps[key] = now;
  return true;
}

/**
 * Tier 1 (Primary): Navigation & route transition click.
 * Crisp dual-body mechanical detent for top navbar & footer page links.
 */
export function playNavClick(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;

  const oscHi = ctx.createOscillator();
  const gainHi = ctx.createGain();
  oscHi.type = 'triangle';
  oscHi.frequency.setValueAtTime(1180, now);
  oscHi.frequency.exponentialRampToValueAtTime(480, now + 0.018);
  gainHi.gain.setValueAtTime(0.0001, now);
  gainHi.gain.linearRampToValueAtTime(0.038, now + 0.002);
  gainHi.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
  oscHi.connect(gainHi);
  gainHi.connect(ctx.destination);
  oscHi.start(now);
  oscHi.stop(now + 0.025);

  const oscLo = ctx.createOscillator();
  const gainLo = ctx.createGain();
  oscLo.type = 'sine';
  oscLo.frequency.setValueAtTime(240, now);
  oscLo.frequency.exponentialRampToValueAtTime(125, now + 0.032);
  gainLo.gain.setValueAtTime(0.0001, now);
  gainLo.gain.linearRampToValueAtTime(0.044, now + 0.003);
  gainLo.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
  oscLo.connect(gainLo);
  gainLo.connect(ctx.destination);
  oscLo.start(now);
  oscLo.stop(now + 0.04);
}

/**
 * Tier 1 (Primary): Case study / work card selection click.
 * Single warm, muted wooden detent — zero double-trigger or harsh chirp.
 */
export function playCardClick(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(118, now + 0.032);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.042, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

/**
 * Tier 1 (Primary): Opening the 3D About field journal.
 */
export function playBookOpen(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.068);
}

/**
 * Tier 1 (Primary): Soft, weighted leather-book landing thud on close.
 */
export function playBookThud(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;

  // Low damped body thud
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(128, now);
  body.frequency.exponentialRampToValueAtTime(46, now + 0.095);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.11, now + 0.005);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.14);

  // Short muted paper/cover slap transient
  const bufferSize = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.045, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.05);
}

/**
 * Tier 2 (Secondary): Subtle air-brush + soft resonance when entering the
 * About sticker proximity zone or hovering the book cover.
 */
export function playBookLevitate(): void {
  if (!throttleHover('book-levitate', 520)) return;
  const ctx = getAudioContext(false);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(168, now);
  osc.frequency.exponentialRampToValueAtTime(248, now + 0.055);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.018, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);

  // Delicate air-lift paper whisper
  const len = Math.floor(ctx.sampleRate * 0.065);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(520, now);
  bp.frequency.linearRampToValueAtTime(840, now + 0.06);
  bp.Q.setValueAtTime(0.8, now);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.012, now);
  ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
  noise.connect(bp);
  bp.connect(ng);
  ng.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.07);
}

/**
 * Tier 2 (Secondary): Gentle matte paper tap on hovering Rohit's portrait.
 */
export function playPortraitHover(): void {
  if (!throttleHover('portrait-hover', 240)) return;
  const ctx = getAudioContext(false);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(390, now);
  osc.frequency.exponentialRampToValueAtTime(260, now + 0.026);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.022, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

/**
 * Tier 2 (Secondary): Tactile mechanical hinge release when hovering the footer printer.
 */
export function playPrinterHover(): void {
  if (!throttleHover('printer-hover', 320)) return;
  const ctx = getAudioContext(false);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(860, now + 0.028);
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(750, now);
  filter.Q.setValueAtTime(1.8, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.024, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.038);
}

/**
 * Tier 3 (Tertiary): Whisper-soft high-frequency micro-hover for dense
 * Life Moments photo/video tiles (rate-limited so fast sweeping stays calm).
 */
export function playMicroHover(): void {
  if (!throttleHover('micro-hover', 110)) return;
  const ctx = getAudioContext(false);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1420, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.012);
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(900, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.013, now + 0.0015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.018);
}

/* ==========================================================================
   Extended Exploration Sound Palette (for Sound Studio & Architecture Lab)
   Zero external MP3s — real-time synthesized tactile cues for auditioning.
   ========================================================================== */

export function playCeramicTap(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(980, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.022);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.0018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.032);
}

export function playWoodPop(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(610, now + 0.025);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.048, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

export function playPaperRustle(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.09);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const env = Math.sin((i / len) * Math.PI);
    d[i] = (Math.random() * 2 - 1) * env * 0.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1600, now);
  bp.frequency.linearRampToValueAtTime(2800, now + 0.085);
  bp.Q.setValueAtTime(0.9, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.036, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.095);
}

export function playCardstockSlide(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.14);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const env = Math.pow(1 - i / len, 1.4) * Math.min(1, i / 120);
    d[i] = (Math.random() * 2 - 1) * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(920, now);
  lp.frequency.linearRampToValueAtTime(480, now + 0.13);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.042, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  src.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.145);
}

export function playGlassSheetRise(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.115);
}

export function playSoftDismissWhoosh(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.085);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.028, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playGlassBellPure(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  [1046.5, 2093].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.028 : 0.012, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (idx === 0 ? 0.42 : 0.24));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  });
}

export function playSoftErrorThud(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(165, now);
  osc.frequency.exponentialRampToValueAtTime(92, now + 0.075);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}

export function playWarmCopyPing(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  [587.33, 880].forEach((freq, i) => {
    const now = ctx.currentTime + i * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(i === 0 ? 0.026 : 0.032, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  });
}

export function playMinimalToastPing(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(784, now);
  osc.frequency.exponentialRampToValueAtTime(988, now + 0.035);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.024, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

export function playMagneticSnap(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.026);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.044, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.036);
}

/* ==========================================================================
   Dedicated 3D Book Interaction Sound Options (Audition Lab)
   Ultra-subtle, natural, non-fatiguing synthesized cues for every book state.
   ========================================================================== */

export function playBookThudCloth(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(98, now);
  osc.frequency.exponentialRampToValueAtTime(38, now + 0.12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

export function playBookThudMoleskine(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const body = ctx.createOscillator();
  const bg = ctx.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(145, now);
  body.frequency.exponentialRampToValueAtTime(52, now + 0.075);
  bg.gain.setValueAtTime(0.0001, now);
  bg.gain.linearRampToValueAtTime(0.085, now + 0.004);
  bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
  body.connect(bg);
  bg.connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.11);

  const len = Math.floor(ctx.sampleRate * 0.032);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(320, now);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.032, now);
  ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
  src.connect(lp);
  lp.connect(ng);
  ng.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.036);
}

export function playBookOpenGentle(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.18);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(420, now);
  bp.frequency.linearRampToValueAtTime(880, now + 0.16);
  bp.Q.setValueAtTime(0.7, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.028, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.19);
}

export function playBookOpenSpine(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(160, now);
  osc.frequency.exponentialRampToValueAtTime(118, now + 0.09);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.028, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

export function playPageFlipRag(): void {
  if (!throttleHover('page-flip-rag', 95)) return;
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const jitter = 0.92 + Math.random() * 0.16;
  const len = Math.floor(ctx.sampleRate * 0.115);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    d[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * (0.38 + 0.62 * t);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1280 * jitter, now);
  bp.frequency.linearRampToValueAtTime(2320 * jitter, now + 0.105);
  bp.Q.setValueAtTime(0.85, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.12);
}

/**
 * Quiet, autoplay-safe desk landing thud used for scroll-entrance arrival
 * (only plays if AudioContext has already been unlocked by a prior gesture).
 */
export function playBookThudSoft(): void {
  if (!throttleHover('book-thud-soft', 400)) return;
  const ctx = getAudioContext(false);
  if (!ctx) return;
  const now = ctx.currentTime;

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(122, now);
  body.frequency.exponentialRampToValueAtTime(44, now + 0.095);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.08, now + 0.006);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.14);

  const bufferSize = Math.floor(ctx.sampleRate * 0.042);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.24));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(380, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.032, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.048);
}

/**
 * Autoplay-safe delicate die-cut sticker brush/press cue.
 */
export function playStickerPasteSoft(): void {
  if (!throttleHover('sticker-paste-soft', 110)) return;
  const ctx = getAudioContext(false);
  if (!ctx) return;
  const now = ctx.currentTime;
  const jitter = 0.9 + Math.random() * 0.22;
  const len = Math.floor(ctx.sampleRate * 0.046);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3.4) * Math.sin(t * Math.PI * 0.95);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1650 * jitter, now);
  bp.frequency.exponentialRampToValueAtTime(760 * jitter, now + 0.045);
  bp.Q.setValueAtTime(1.1, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.018, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.046);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.052);
}

export function playPageFlipVelvet(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.16);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin((i / len) * Math.PI), 1.6);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(980, now);
  lp.frequency.linearRampToValueAtTime(620, now + 0.15);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.036, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  src.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.17);
}

export function playPageFlipFlick(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.055);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2200, now);
  bp.Q.setValueAtTime(1.1, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.028, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.06);
}

export function playBookCloseFolio(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(72, now + 0.08);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.048, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playBookCloseLeather(): void {
  const ctx = getAudioContext(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.048);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(540, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.052, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  src.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.055);
}
