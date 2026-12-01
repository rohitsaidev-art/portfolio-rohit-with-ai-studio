import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { SITE_CONFIG } from '../data/site';
import { prefersReducedMotion } from '../utils/scroll';
import {
  ARCHITECTURAL_ARCS,
  ARCHITECTURAL_DATUM_LINES,
  ARCHITECTURAL_NODES,
  ARCHITECTURAL_REDUCED_DURATION_MS,
  ARCHITECTURAL_REDUCED_SWAP_AT_MS,
  ARCHITECTURAL_SWAP_AT_MS,
  ARCHITECTURAL_TOTAL_DURATION_MS,
  ARCHITECTURAL_TRANSITION_PHASES,
  computeArchitecturalOverlayOpacity,
  computeArchitecturalWordmarkOpacity,
  computeOpacityScrubRamp,
  computeStrokeScrubOffset,
  getArchitecturalPhaseAtElapsed,
  sanitizeTransitionSpeed,
  scaleTransitionMs,
} from '../utils/architecturalTransition';

export interface ArchitecturalPageTransitionProps {
  /** Whether the transition overlay is active and visible */
  active: boolean;
  /** Increment or change when triggering a fresh run to interrupt cleanly */
  runKey?: number | string;
  /** 'portal' renders fixed across document.body; 'contained' mounts inside a parent stage */
  mode?: 'portal' | 'contained';
  /** Defaults to existing portfolio wordmark (SITE_CONFIG.name) */
  wordmark?: string;
  /** Playback speed multiplier (e.g. 1 normal, 0.5 slow inspection) */
  speed?: number;
  /** Optional 0..1 manual timeline scrub override for frame-by-frame inspection */
  scrubProgress?: number | null;
  /** Fired once the near-black charcoal veil has covered the outgoing page */
  onSwapRoute?: () => void;
  /** Fired as the transition enters each of the 8 choreography steps */
  onPhaseChange?: (step: number) => void;
  /** Fired cleanly after dissolving into the destination page */
  onComplete?: () => void;
}

const STROKE_COLORS = {
  axis: 'rgba(148, 166, 186, 0.34)',
  guide: 'rgba(116, 132, 150, 0.2)',
  'arc-primary': 'rgba(136, 158, 182, 0.32)',
  'arc-secondary': 'rgba(104, 120, 138, 0.2)',
  sketch: 'rgba(168, 184, 202, 0.42)',
} as const;

export function ArchitecturalPageTransition({
  active,
  runKey = 0,
  mode = 'portal',
  wordmark = SITE_CONFIG.name,
  speed = 1,
  scrubProgress = null,
  onSwapRoute,
  onPhaseChange,
  onComplete,
}: ArchitecturalPageTransitionProps) {
  const safeSpeed = sanitizeTransitionSpeed(speed);
  const isScrubbing =
    typeof scrubProgress === 'number' && Number.isFinite(scrubProgress);
  const reducedMotion = prefersReducedMotion();

  const onSwapRef = useRef(onSwapRoute);
  const onPhaseRef = useRef(onPhaseChange);
  const onCompleteRef = useRef(onComplete);
  onSwapRef.current = onSwapRoute;
  onPhaseRef.current = onPhaseChange;
  onCompleteRef.current = onComplete;

  const timersRef = useRef<number[]>([]);
  const runTokenRef = useRef(0);

  const clearScheduledTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    clearScheduledTimers();
    if (!active || isScrubbing) {
      return undefined;
    }

    const token = ++runTokenRef.current;

    if (reducedMotion) {
      onPhaseRef.current?.(1);
      const swapTimer = window.setTimeout(() => {
        if (runTokenRef.current !== token) return;
        onPhaseRef.current?.(6);
        onSwapRef.current?.();
      }, ARCHITECTURAL_REDUCED_SWAP_AT_MS);

      const doneTimer = window.setTimeout(() => {
        if (runTokenRef.current !== token) return;
        onPhaseRef.current?.(8);
        onCompleteRef.current?.();
      }, ARCHITECTURAL_REDUCED_DURATION_MS + 20);

      timersRef.current.push(swapTimer, doneTimer);
      return clearScheduledTimers;
    }

    onPhaseRef.current?.(1);

    for (const phase of ARCHITECTURAL_TRANSITION_PHASES) {
      if (phase.step === 1) continue;
      const delay = scaleTransitionMs(phase.startMs, safeSpeed);
      const timerId = window.setTimeout(() => {
        if (runTokenRef.current !== token) return;
        onPhaseRef.current?.(phase.step);
      }, delay);
      timersRef.current.push(timerId);
    }

    const swapTimer = window.setTimeout(() => {
      if (runTokenRef.current !== token) return;
      onSwapRef.current?.();
    }, scaleTransitionMs(ARCHITECTURAL_SWAP_AT_MS, safeSpeed));

    const completeTimer = window.setTimeout(() => {
      if (runTokenRef.current !== token) return;
      onCompleteRef.current?.();
    }, scaleTransitionMs(ARCHITECTURAL_TOTAL_DURATION_MS + 30, safeSpeed));

    timersRef.current.push(swapTimer, completeTimer);
    return clearScheduledTimers;
  }, [active, isScrubbing, reducedMotion, runKey, safeSpeed]);

  useEffect(() => {
    if (!isScrubbing || !active) return;
    const elapsed =
      Math.max(0, Math.min(1, scrubProgress)) * ARCHITECTURAL_TOTAL_DURATION_MS;
    onPhaseRef.current?.(getArchitecturalPhaseAtElapsed(elapsed).step);
  }, [active, isScrubbing, scrubProgress]);

  const scrubValues = useMemo(() => {
    if (!isScrubbing) return null;
    const clamped = Math.max(0, Math.min(1, scrubProgress));
    const elapsedMs = clamped * ARCHITECTURAL_TOTAL_DURATION_MS;
    return {
      elapsedMs,
      veilOpacity: computeArchitecturalOverlayOpacity(elapsedMs),
      glowOpacity: computeOpacityScrubRamp(elapsedMs, 140, 560, 0, 1),
      wordmarkOpacity: computeArchitecturalWordmarkOpacity(elapsedMs),
    };
  }, [isScrubbing, scrubProgress]);

  if (!active) return null;

  const totalDurMs = scaleTransitionMs(ARCHITECTURAL_TOTAL_DURATION_MS, safeSpeed);
  const glowDelayMs = scaleTransitionMs(140, safeSpeed);
  const glowDurMs = scaleTransitionMs(420, safeSpeed);
  const wordmarkDurMs = scaleTransitionMs(1220, safeSpeed);
  const nodeDurMs = scaleTransitionMs(200, safeSpeed);

  const rootStyle: CSSProperties = isScrubbing
    ? { opacity: scrubValues?.veilOpacity ?? 1 }
    : ({
        '--arch-total-dur': `${totalDurMs}ms`,
        '--arch-reduced-dur': `${ARCHITECTURAL_REDUCED_DURATION_MS}ms`,
      } as CSSProperties);

  const glowStyle: CSSProperties = isScrubbing
    ? {
        opacity: scrubValues?.glowOpacity ?? 0,
        background:
          'radial-gradient(closest-side at 50% 50%, rgba(116, 142, 170, 0.16) 0%, rgba(84, 106, 130, 0.06) 46%, rgba(18, 20, 23, 0) 100%)',
      }
    : ({
        '--arch-glow-delay': `${glowDelayMs}ms`,
        '--arch-glow-dur': `${glowDurMs}ms`,
        background:
          'radial-gradient(closest-side at 50% 50%, rgba(116, 142, 170, 0.16) 0%, rgba(84, 106, 130, 0.06) 46%, rgba(18, 20, 23, 0) 100%)',
      } as CSSProperties);

  const wordmarkStyle: CSSProperties = isScrubbing
    ? { opacity: scrubValues?.wordmarkOpacity ?? 0 }
    : ({
        '--arch-wordmark-dur': `${wordmarkDurMs}ms`,
      } as CSSProperties);

  const stage = (
    <div
      key={isScrubbing ? 'scrub-stage' : `run-${String(runKey)}-${safeSpeed}`}
      aria-hidden="true"
      data-transition-mode={mode}
      style={rootStyle}
      className={`${
        mode === 'portal' ? 'fixed inset-0 z-[140]' : 'absolute inset-0 z-30'
      } ${
        isScrubbing ? '' : 'arch-transition-veil'
      } pointer-events-auto flex select-none items-center justify-center overflow-hidden bg-[#121417]`}
    >
      {/* Perimeter soft dark charcoal vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 45%, rgba(9, 10, 12, 0.56) 100%)',
        }}
      />

      {/* Step 2: Subtle centered blue-grey radial glow */}
      <div
        style={glowStyle}
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[min(78vw,560px)] w-[min(92vw,700px)] -translate-x-1/2 -translate-y-1/2 ${
          isScrubbing ? '' : 'arch-transition-glow'
        }`}
      />

      {/* Proportional 2:1 architectural construction stage anchored around the wordmark */}
      <div className="arch-stage-frame relative mx-auto aspect-[2/1] w-[min(92%,640px)]">
        <svg
          viewBox="0 0 640 320"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full overflow-visible"
        >
          {/* Step 4 & 5a: Horizontal/Vertical technical datum hairlines, alignment vectors & sketch ticks */}
          {ARCHITECTURAL_DATUM_LINES.map((line) => {
            const delayMs = scaleTransitionMs(line.delayMs, safeSpeed);
            const durMs = scaleTransitionMs(line.durationMs, safeSpeed);
            const strokeStyle: CSSProperties = isScrubbing
              ? {
                  strokeDasharray: 102,
                  strokeDashoffset: computeStrokeScrubOffset(
                    scrubValues?.elapsedMs ?? 0,
                    line.delayMs,
                    line.durationMs,
                  ),
                }
              : ({
                  '--arch-delay': `${delayMs}ms`,
                  '--arch-dur': `${durMs}ms`,
                } as CSSProperties);

            return (
              <line
                key={line.id}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                pathLength={100}
                stroke={STROKE_COLORS[line.tone]}
                strokeWidth={line.strokeWidth}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={strokeStyle}
                className={isScrubbing ? '' : 'arch-transition-stroke'}
              />
            );
          })}

          {/* Step 5b: Geometric circles, compass arcs & corner registration calipers */}
          {ARCHITECTURAL_ARCS.map((arc) => {
            const delayMs = scaleTransitionMs(arc.delayMs, safeSpeed);
            const durMs = scaleTransitionMs(arc.durationMs, safeSpeed);
            const strokeStyle: CSSProperties = isScrubbing
              ? {
                  strokeDasharray: 102,
                  strokeDashoffset: computeStrokeScrubOffset(
                    scrubValues?.elapsedMs ?? 0,
                    arc.delayMs,
                    arc.durationMs,
                  ),
                }
              : ({
                  '--arch-delay': `${delayMs}ms`,
                  '--arch-dur': `${durMs}ms`,
                } as CSSProperties);

            return (
              <path
                key={arc.id}
                d={arc.d}
                pathLength={100}
                stroke={STROKE_COLORS[arc.tone]}
                strokeWidth={arc.strokeWidth}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={strokeStyle}
                className={isScrubbing ? '' : 'arch-transition-stroke'}
              />
            );
          })}

          {/* Intersection calibration nodes */}
          {ARCHITECTURAL_NODES.map((node) => {
            const delayMs = scaleTransitionMs(node.delayMs, safeSpeed);
            const nodeOpacity = isScrubbing
              ? computeOpacityScrubRamp(
                  scrubValues?.elapsedMs ?? 0,
                  node.delayMs,
                  node.delayMs + 200,
                  0,
                  0.72,
                )
              : undefined;
            const nodeStyle: CSSProperties = isScrubbing
              ? { opacity: nodeOpacity }
              : ({
                  '--arch-delay': `${delayMs}ms`,
                  '--arch-node-dur': `${nodeDurMs}ms`,
                } as CSSProperties);

            return (
              <circle
                key={node.id}
                cx={node.cx}
                cy={node.cy}
                r={node.r}
                fill="rgba(166, 184, 204, 0.78)"
                style={nodeStyle}
                className={isScrubbing ? '' : 'arch-transition-node'}
              />
            );
          })}
        </svg>

        {/* Steps 3 & 6: Existing portfolio wordmark centered inside the cap-height / baseline frame */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            style={wordmarkStyle}
            className={`arch-wordmark-text font-display leading-none font-semibold tracking-[-0.028em] text-[#e7edf3] ${
              isScrubbing ? '' : 'arch-transition-wordmark'
            }`}
          >
            {wordmark}
          </span>
        </div>
      </div>
    </div>
  );

  if (mode === 'portal' && typeof document !== 'undefined') {
    return createPortal(stage, document.body);
  }
  return stage;
}
