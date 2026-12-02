import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  computePreloaderFrameState,
  DEFAULT_PRELOADER_CONFIG,
  startPreloaderWarmup,
  type PreloaderConfig,
  type PreloaderFrameState,
  type PreloaderNetworkSim,
  type PreloaderWarmupSnapshot,
} from '../utils/preloaderCoordinator';
import { prefersReducedMotion } from '../utils/scroll';

export interface ApplePreloaderProps {
  /** Whether preloader playback is running (or scrub-inspecting). */
  active: boolean;
  /** Incrementing key to cleanly replay an animation from t=0. */
  runKey?: number;
  /** Full preloader tuning configuration. */
  config?: Partial<PreloaderConfig>;
  /** Deployment mode: embedded stage or full-viewport body portal. */
  mode?: 'contained' | 'portal';
  /** Playback rate multiplier (0.25x / 0.5x for craft inspection, 1x for live). */
  playbackSpeed?: 1 | 0.5 | 0.25;
  /** Optional simulated network latency for playground testing. */
  networkSim?: PreloaderNetworkSim;
  /** Optional manual scrub ratio in [0..1] when inspecting individual frames. */
  scrubRatio?: number | null;
  /** Override reduced motion for interactive playground comparison. */
  forceReducedMotion?: boolean;
  /** Optional underlying page preview rendered inside contained stage so settle is visible. */
  children?: ReactNode;
  /** Callback when warmup telemetry updates during playback. */
  onWarmupUpdate?: (snapshot: PreloaderWarmupSnapshot) => void;
  /** Callback when reveal animation completes cleanly. */
  onComplete?: () => void;
  /** Optional click handler to exit portal preview early. */
  onDismissPortal?: () => void;
}

const INITIAL_WARMUP: PreloaderWarmupSnapshot = {
  progress: 0,
  settled: false,
  timedOut: false,
  elapsedMs: 0,
  tasks: [],
};

/**
 * Coordinates critical frontend asset/route warmup while driving one of five
 * Apple-esque pure-easing preloader transitions with zero layout thrash.
 */
export function ApplePreloader({
  active,
  runKey = 1,
  config: partialConfig,
  mode = 'contained',
  playbackSpeed = 1,
  networkSim = 'cached',
  scrubRatio = null,
  forceReducedMotion,
  children,
  onWarmupUpdate,
  onComplete,
  onDismissPortal,
}: ApplePreloaderProps) {
  const config = useMemo<PreloaderConfig>(
    () => ({
      ...DEFAULT_PRELOADER_CONFIG,
      ...partialConfig,
    }),
    [partialConfig],
  );

  const effectiveReducedMotion =
    forceReducedMotion !== undefined ? forceReducedMotion : prefersReducedMotion();

  const effectiveMinMs = effectiveReducedMotion
    ? Math.min(420, config.minDurationMs)
    : config.minDurationMs;
  const effectiveExitMs = effectiveReducedMotion
    ? Math.min(300, config.exitDurationMs)
    : config.exitDurationMs;
  const totalMs = effectiveMinMs + effectiveExitMs;
  const splitRatio = effectiveMinMs / Math.max(1, totalMs);

  const [warmup, setWarmup] = useState<PreloaderWarmupSnapshot>(INITIAL_WARMUP);
  const [liveRatio, setLiveRatio] = useState<number>(active ? 0 : 1);
  const warmupRef = useRef<PreloaderWarmupSnapshot>(INITIAL_WARMUP);
  const configRef = useRef<PreloaderConfig>(config);
  const onCompleteRef = useRef(onComplete);
  const onWarmupRef = useRef(onWarmupUpdate);
  configRef.current = config;
  onCompleteRef.current = onComplete;
  onWarmupRef.current = onWarmupUpdate;

  const isScrubbing = scrubRatio !== null;

  // Run coordinated asset warmup + calibrated RAF timeline whenever playback starts/replays
  useEffect(() => {
    if (!active || isScrubbing) return;

    let rafId = 0;
    let completed = false;
    let exitStartedAt: number | null = null;
    const enterStartedAt = performance.now();
    const initialCfg = configRef.current;
    const minMs = effectiveReducedMotion
      ? Math.min(420, initialCfg.minDurationMs)
      : initialCfg.minDurationMs;
    const exitMs = effectiveReducedMotion
      ? Math.min(300, initialCfg.exitDurationMs)
      : initialCfg.exitDurationMs;
    const localSplit = minMs / Math.max(1, minMs + exitMs);

    warmupRef.current = INITIAL_WARMUP;
    setWarmup(INITIAL_WARMUP);
    setLiveRatio(0);

    const stopWarmup = startPreloaderWarmup({
      config: {
        ...initialCfg,
        minDurationMs: Math.round(minMs / playbackSpeed),
        maxTimeoutMs: Math.round(initialCfg.maxTimeoutMs / playbackSpeed),
      },
      networkSim,
      onUpdate: (snap) => {
        warmupRef.current = snap;
        setWarmup(snap);
        onWarmupRef.current?.(snap);
      },
    });

    const tick = (now: number) => {
      const snap = warmupRef.current;
      const scaledMinMs = minMs / playbackSpeed;
      const scaledExitMs = exitMs / playbackSpeed;

      if (!snap.settled) {
        const enterFraction = Math.min(
          0.985,
          (now - enterStartedAt) / Math.max(1, scaledMinMs),
        );
        const combined = Math.max(enterFraction, snap.progress * 0.98);
        setLiveRatio(Math.min(localSplit * 0.995, combined * localSplit));
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (exitStartedAt === null) {
        exitStartedAt = now;
      }
      const exitElapsed = now - exitStartedAt;
      const exitT = Math.min(1, exitElapsed / Math.max(1, scaledExitMs));
      const nextRatio = localSplit + (1 - localSplit) * exitT;
      setLiveRatio(nextRatio);

      if (exitT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!completed) {
        completed = true;
        onCompleteRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stopWarmup();
    };
  }, [
    active,
    runKey,
    isScrubbing,
    effectiveReducedMotion,
    playbackSpeed,
    networkSim,
  ]);

  // Escape handler for fullscreen portal testing
  useEffect(() => {
    if (mode !== 'portal' || !active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismissPortal?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, active, onDismissPortal]);

  const effectiveTimelineRatio =
    scrubRatio !== null ? scrubRatio : active ? liveRatio : 1;

  const frame: PreloaderFrameState = useMemo(
    () =>
      computePreloaderFrameState({
        variant: config.variant,
        easing: config.easing,
        timelineRatio: effectiveTimelineRatio,
        splitRatio,
        reducedMotion: effectiveReducedMotion,
      }),
    [
      config.variant,
      config.easing,
      effectiveTimelineRatio,
      splitRatio,
      effectiveReducedMotion,
    ],
  );

  const displayPercent = useMemo(() => {
    if (scrubRatio !== null) {
      return Math.round(frame.warmupProgress * 100);
    }
    return Math.round(
      Math.max(frame.warmupProgress, warmup.progress) * 100,
    );
  }, [scrubRatio, frame.warmupProgress, warmup.progress]);

  const showVeil =
    (active || scrubRatio !== null) && !frame.completed && frame.overlayOpacity > 0.002;

  const overlayLayer = showVeil ? (
    <PreloaderVeil
      mode={mode}
      config={config}
      frame={frame}
      displayPercent={displayPercent}
      reducedMotion={effectiveReducedMotion}
      onDismissPortal={onDismissPortal}
    />
  ) : null;

  if (mode === 'portal') {
    return (
      <>
        {children}
        {typeof document !== 'undefined' && overlayLayer
          ? createPortal(overlayLayer, document.body)
          : null}
      </>
    );
  }

  // Contained interactive stage: applies realistic focus/lift settle to preview content underneath
  const underlayStyle: CSSProperties =
    active || scrubRatio !== null
      ? {
          transform: `translate3d(0, ${frame.underlayTranslateYPx}px, 0) scale(${frame.underlayScale})`,
          opacity: frame.underlayOpacity,
          transformOrigin: '50% 42%',
          willChange: frame.completed ? 'auto' : 'transform, opacity',
        }
      : {
          transform: 'translate3d(0, 0, 0) scale(1)',
          opacity: 1,
        };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="h-full w-full" style={underlayStyle}>
        {children}
      </div>
      {overlayLayer}
    </div>
  );
}

function PreloaderVeil({
  mode,
  config,
  frame,
  displayPercent,
  reducedMotion,
  onDismissPortal,
}: {
  mode: 'contained' | 'portal';
  config: PreloaderConfig;
  frame: PreloaderFrameState;
  displayPercent: number;
  reducedMotion: boolean;
  onDismissPortal?: () => void;
}) {
  const positionClass =
    mode === 'portal'
      ? 'fixed inset-0 z-[120]'
      : 'absolute inset-0 z-20';

  const centerContent = (
    <div
      className="pointer-events-none relative z-10 flex flex-col items-center justify-center px-6 text-center"
      style={{
        opacity: frame.markOpacity,
        transform: `translate3d(0, ${frame.markTranslateYPx}px, 0) scale(${frame.markScale})`,
        willChange: 'transform, opacity',
      }}
    >
      {config.variant === 'squircle-morph' ? (
        <div
          className="relative flex min-w-[216px] flex-col items-center justify-center overflow-hidden rounded-[28px] border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)]/92 px-8 py-6 shadow-[0_18px_48px_-20px_rgba(0,0,0,0.16)]"
          style={{
            backdropFilter: reducedMotion ? 'none' : 'blur(14px) saturate(140%)',
          }}
        >
          {/* Specular top edge catching ambient light */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[var(--apple-label-primary)]/35 to-transparent"
          />
          <p
            className="font-display text-[22px] font-semibold text-[var(--apple-label-primary)] sm:text-[26px]"
            style={{ letterSpacing: `${frame.markTrackingEm}em` }}
          >
            {config.wordmarkText}
          </p>
          {config.subtitleText && (
            <p className="mt-1 text-[11.5px] font-medium tracking-[0.02em] text-[var(--apple-label-secondary)]">
              {config.subtitleText}
            </p>
          )}
          <div className="mt-3.5 h-px w-24 overflow-hidden rounded-full bg-[var(--apple-separator)]">
            <div
              className="h-full origin-left bg-[var(--apple-label-primary)]/70"
              style={{ transform: `scaleX(${frame.hairlineScaleX})` }}
            />
          </div>
          {config.showProgressReadout && (
            <span className="mt-2 font-mono text-[10.5px] tabular-nums tracking-[0.06em] text-[var(--apple-label-tertiary)]">
              {String(displayPercent).padStart(2, '0')}%
            </span>
          )}
        </div>
      ) : (
        <>
          <div
            style={{
              clipPath:
                frame.markClipBottomPct > 0
                  ? `inset(0% 0% ${frame.markClipBottomPct}% 0%)`
                  : undefined,
            }}
          >
            <p
              className="font-display text-[24px] font-semibold text-[var(--apple-label-primary)] sm:text-[30px]"
              style={{ letterSpacing: `${frame.markTrackingEm}em` }}
            >
              {config.wordmarkText}
            </p>
          </div>

          {config.subtitleText && (
            <p className="mt-1.5 text-[12px] tracking-[0.02em] text-[var(--apple-label-secondary)]">
              {config.subtitleText}
            </p>
          )}

          {config.variant === 'horizon-silk' && (
            <div className="mt-4 w-[180px] sm:w-[220px]">
              <div className="h-px w-full overflow-hidden bg-[var(--apple-separator)]">
                <div
                  className="h-full origin-center bg-[var(--apple-label-primary)]/80"
                  style={{ transform: `scaleX(${frame.hairlineScaleX})` }}
                />
              </div>
            </div>
          )}

          {config.showProgressReadout && (
            <div className="mt-3 flex items-center gap-2 font-mono text-[10.5px] tabular-nums tracking-[0.08em] text-[var(--apple-label-tertiary)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--apple-blue)]/80"
              />
              <span>{String(displayPercent).padStart(2, '0')}</span>
            </div>
          )}
        </>
      )}
    </div>
  );

  // Variant-specific surface container geometry
  if (config.variant === 'horizon-silk') {
    return (
      <div
        aria-hidden={mode === 'contained' ? 'true' : undefined}
        aria-label={mode === 'portal' ? 'Loading portfolio preview' : undefined}
        className={`${positionClass} flex items-center justify-center overflow-hidden select-none`}
        style={{ opacity: frame.overlayOpacity }}
      >
        {/* Top half plane */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1/2 border-b border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)]"
          style={{
            transform: `translate3d(0, -${frame.splitPlaneOffsetPct}%, 0)`,
            willChange: 'transform',
          }}
        />
        {/* Bottom half plane */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)]"
          style={{
            transform: `translate3d(0, ${frame.splitPlaneOffsetPct}%, 0)`,
            willChange: 'transform',
          }}
        />
        {centerContent}
        {mode === 'portal' && onDismissPortal && (
          <PortalDismissHint onDismiss={onDismissPortal} />
        )}
      </div>
    );
  }

  if (config.variant === 'optical-focus') {
    return (
      <div
        aria-hidden={mode === 'contained' ? 'true' : undefined}
        aria-label={mode === 'portal' ? 'Loading portfolio preview' : undefined}
        className={`${positionClass} flex items-center justify-center overflow-hidden select-none bg-[var(--apple-bg)]/76`}
        style={{
          opacity: frame.overlayOpacity,
          backdropFilter:
            frame.backdropBlurPx > 0.2
              ? `blur(${frame.backdropBlurPx}px) saturate(130%)`
              : 'none',
          WebkitBackdropFilter:
            frame.backdropBlurPx > 0.2
              ? `blur(${frame.backdropBlurPx}px) saturate(130%)`
              : 'none',
          willChange: 'opacity',
        }}
      >
        {centerContent}
        {mode === 'portal' && onDismissPortal && (
          <PortalDismissHint onDismiss={onDismissPortal} />
        )}
      </div>
    );
  }

  if (config.variant === 'typographic-aperture') {
    return (
      <div
        aria-hidden={mode === 'contained' ? 'true' : undefined}
        aria-label={mode === 'portal' ? 'Loading portfolio preview' : undefined}
        className={`${positionClass} flex items-center justify-center overflow-hidden select-none bg-[var(--apple-bg)]`}
        style={{
          opacity: frame.overlayOpacity,
          clipPath:
            frame.curtainClipBottomPct > 0
              ? `inset(0% 0% ${frame.curtainClipBottomPct}% 0%)`
              : undefined,
        }}
      >
        {centerContent}
        {mode === 'portal' && onDismissPortal && (
          <PortalDismissHint onDismiss={onDismissPortal} />
        )}
      </div>
    );
  }

  if (config.variant === 'atmospheric-wash') {
    return (
      <div
        aria-hidden={mode === 'contained' ? 'true' : undefined}
        aria-label={mode === 'portal' ? 'Loading portfolio preview' : undefined}
        className={`${positionClass} flex items-center justify-center overflow-hidden select-none bg-[var(--apple-bg)]/92`}
        style={{
          opacity: frame.overlayOpacity,
          backdropFilter:
            frame.backdropBlurPx > 0.2 ? `blur(${frame.backdropBlurPx}px)` : 'none',
          WebkitBackdropFilter:
            frame.backdropBlurPx > 0.2 ? `blur(${frame.backdropBlurPx}px)` : 'none',
        }}
      >
        {/* Ambient upward stage light wash tuned cleanly to Apple tokens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[15%] -top-[20%] h-[140%] opacity-85"
          style={{
            backgroundImage:
              'radial-gradient(64% 48% at 50% 42%, rgba(79, 143, 247, 0.16), rgba(180, 208, 255, 0.08) 44%, transparent 74%)',
            transform: `translate3d(0, ${frame.washTranslateYPct}%, 0)`,
            willChange: 'transform',
          }}
        />
        {centerContent}
        {mode === 'portal' && onDismissPortal && (
          <PortalDismissHint onDismiss={onDismissPortal} />
        )}
      </div>
    );
  }

  // squircle-morph fallback
  return (
    <div
      aria-hidden={mode === 'contained' ? 'true' : undefined}
      aria-label={mode === 'portal' ? 'Loading portfolio preview' : undefined}
      className={`${positionClass} flex items-center justify-center overflow-hidden select-none bg-[var(--apple-bg)]/88`}
      style={{
        opacity: frame.overlayOpacity,
        backdropFilter:
          frame.backdropBlurPx > 0.2 ? `blur(${frame.backdropBlurPx}px)` : 'none',
        WebkitBackdropFilter:
          frame.backdropBlurPx > 0.2 ? `blur(${frame.backdropBlurPx}px)` : 'none',
      }}
    >
      {centerContent}
      {mode === 'portal' && onDismissPortal && (
        <PortalDismissHint onDismiss={onDismissPortal} />
      )}
    </div>
  );
}

function PortalDismissHint({ onDismiss }: { onDismiss: () => void }) {
  return (
    <button
      type="button"
      onClick={onDismiss}
      className="fixed bottom-6 right-6 z-20 cursor-pointer rounded-full border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]/90 px-3 py-1.5 text-[11.5px] font-medium text-[var(--apple-label-secondary)] shadow-xs backdrop-blur-md transition-colors duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--apple-label-primary)]"
    >
      Esc · Exit Preview
    </button>
  );
}
