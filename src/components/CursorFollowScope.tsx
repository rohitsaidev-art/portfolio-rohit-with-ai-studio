import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface CursorFollowScopeProps {
  children: ReactNode;
  /** Default pill copy when a [data-cursor-target] does not specify data-cursor-label */
  defaultLabel?: string;
  /**
   * Milliseconds the pointer can linger in a gap between targets before fading out.
   * Crossing rapidly from one card to an adjacent card cancels this timer for a seamless glide.
   */
  gapFadeDelayMs?: number;
  /** Suppresses the follower (e.g. while dragging a carousel or interacting inside an expanded card) */
  suppressed?: boolean;
  /** Visual density/size variant */
  size?: 'sm' | 'md';
  /**
   * Offset in CSS pixels from the pointer tip to the pill's bottom-left anchor.
   * Defaults to tightly anchored diagonally top-right ({ x: 6, y: -6 }).
   */
  offset?: { x: number; y: number };
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_OFFSET = { x: 6, y: -6 } as const;
// Critically damped fluid spring (zeta ~= 1.04) — silky smooth follow with zero diagonal wobble or bounce
const SPRING_STIFFNESS = 148;
const SPRING_DAMPING = 25;

const FADE_TRANSITION =
  'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1), transform 190ms cubic-bezier(0.23, 1, 0.32, 1)';
const REDUCED_TRANSITION = 'opacity 110ms linear';

function isFineHoverDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function prefersReducedMotionQuery(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Container-scoped frosted glass pill cursor follower.
 * Strictly confined inside its wrapper bounds via overflow-clip, reveals on `[data-cursor-target]`
 * hover with a crisp opacity/scale fade, fades out when pausing in gaps or exiting the container, and
 * tracks with pure critically damped translation (zero rotational wobble).
 */
export function CursorFollowScope({
  children,
  defaultLabel = 'View Details',
  gapFadeDelayMs = 85,
  suppressed = false,
  size = 'md',
  offset = DEFAULT_OFFSET,
  className = '',
  style,
}: CursorFollowScopeProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<HTMLDivElement | null>(null);
  const fadeRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  const isVisibleRef = useRef(false);
  const hasPointerPosRef = useRef(false);
  const currentPosRef = useRef({ x: 0, y: 0 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const lastClientRef = useRef({ x: 0, y: 0 });
  const activeLabelRef = useRef(defaultLabel);
  const gapTimerRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef(0);

  const clearGapTimer = useCallback(() => {
    if (gapTimerRef.current !== null) {
      window.clearTimeout(gapTimerRef.current);
      gapTimerRef.current = null;
    }
  }, []);

  const writeTransform = useCallback((x: number, y: number) => {
    const el = posRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  }, []);

  const showPill = useCallback(() => {
    const fadeEl = fadeRef.current;
    if (!fadeEl) return;
    const reduced = prefersReducedMotionQuery();
    fadeEl.style.transition = reduced ? REDUCED_TRANSITION : FADE_TRANSITION;
    fadeEl.style.opacity = '1';
    fadeEl.style.transform = 'scale(1)';
    isVisibleRef.current = true;
  }, []);

  const hidePill = useCallback(() => {
    const fadeEl = fadeRef.current;
    if (!fadeEl) return;
    const reduced = prefersReducedMotionQuery();
    fadeEl.style.transition = reduced ? REDUCED_TRANSITION : FADE_TRANSITION;
    fadeEl.style.opacity = '0';
    fadeEl.style.transform = reduced ? 'scale(1)' : 'scale(0.94)';
    isVisibleRef.current = false;
  }, []);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastFrameTsRef.current = 0;
  }, []);

  const startLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const step = (now: number) => {
      const dt =
        lastFrameTsRef.current > 0
          ? Math.min(0.036, (now - lastFrameTsRef.current) / 1000)
          : 1 / 60;
      lastFrameTsRef.current = now;

      const reduced = prefersReducedMotionQuery();
      const target = targetPosRef.current;
      const current = currentPosRef.current;
      const vel = velocityRef.current;

      if (reduced) {
        current.x = target.x;
        current.y = target.y;
        vel.vx = 0;
        vel.vy = 0;
        writeTransform(current.x, current.y);
        rafIdRef.current = null;
        lastFrameTsRef.current = 0;
        return;
      }

      // Fine 4ms sub-stepping guarantees deterministic critically damped smoothness across 60Hz–240Hz displays
      const subSteps = Math.max(1, Math.ceil(dt / 0.004));
      const subDt = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        const ax = SPRING_STIFFNESS * (target.x - current.x) - SPRING_DAMPING * vel.vx;
        const ay = SPRING_STIFFNESS * (target.y - current.y) - SPRING_DAMPING * vel.vy;
        vel.vx += ax * subDt;
        vel.vy += ay * subDt;
        current.x += vel.vx * subDt;
        current.y += vel.vy * subDt;
      }

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const settled =
        Math.abs(dx) < 0.08 &&
        Math.abs(dy) < 0.08 &&
        Math.abs(vel.vx) < 0.6 &&
        Math.abs(vel.vy) < 0.6;

      if (settled) {
        current.x = target.x;
        current.y = target.y;
        vel.vx = 0;
        vel.vy = 0;
        writeTransform(current.x, current.y);
        rafIdRef.current = null;
        lastFrameTsRef.current = 0;
        return;
      }

      writeTransform(current.x, current.y);
      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [writeTransform]);

  const setLabelText = useCallback((nextLabel: string) => {
    if (activeLabelRef.current === nextLabel) return;
    activeLabelRef.current = nextLabel;
    if (labelRef.current) {
      labelRef.current.textContent = nextLabel;
    }
  }, []);

  useEffect(() => {
    setLabelText(defaultLabel);
  }, [defaultLabel, setLabelText]);

  useEffect(() => {
    if (suppressed) {
      clearGapTimer();
      hidePill();
    }
  }, [suppressed, clearGapTimer, hidePill]);

  const syncTargetUnderPointer = useCallback(() => {
    if (!isVisibleRef.current || !hasPointerPosRef.current) return;
    const scopeEl = scopeRef.current;
    if (!scopeEl) return;

    const { x: clientX, y: clientY } = lastClientRef.current;
    const rect = scopeEl.getBoundingClientRect();
    const insideScope =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;

    if (!insideScope) {
      clearGapTimer();
      hidePill();
      return;
    }

    targetPosRef.current = {
      x: clientX - rect.left + offset.x,
      y: clientY - rect.top + offset.y,
    };
    startLoop();

    const hit = document.elementFromPoint(clientX, clientY);
    const targetEl = hit?.closest?.('[data-cursor-target]') ?? null;
    const validTarget =
      targetEl &&
      scopeEl.contains(targetEl) &&
      targetEl.getAttribute('data-cursor-target') !== 'false';

    if (!validTarget) {
      clearGapTimer();
      hidePill();
    }
  }, [clearGapTimer, hidePill, offset.x, offset.y, startLoop]);

  useEffect(() => {
    const handleScroll = () => {
      syncTargetUnderPointer();
    };

    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [syncTargetUnderPointer]);

  useEffect(() => {
    const scopeEl = scopeRef.current;
    if (!scopeEl || typeof MutationObserver === 'undefined') return;

    const observer = new MutationObserver(() => {
      syncTargetUnderPointer();
    });

    observer.observe(scopeEl, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-cursor-target'],
    });

    return () => observer.disconnect();
  }, [syncTargetUnderPointer]);

  const handleClickCapture = useCallback(() => {
    window.requestAnimationFrame(() => {
      syncTargetUnderPointer();
    });
  }, [syncTargetUnderPointer]);

  useEffect(() => {
    return () => {
      clearGapTimer();
      stopLoop();
    };
  }, [clearGapTimer, stopLoop]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (suppressed) return;
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (!isFineHoverDevice()) return;

      const scopeEl = scopeRef.current;
      if (!scopeEl) return;

      const rect = scopeEl.getBoundingClientRect();
      const targetX = event.clientX - rect.left + offset.x;
      const targetY = event.clientY - rect.top + offset.y;

      hasPointerPosRef.current = true;
      lastClientRef.current = { x: event.clientX, y: event.clientY };
      targetPosRef.current = { x: targetX, y: targetY };

      const rawTarget =
        event.target instanceof Element
          ? event.target.closest('[data-cursor-target]')
          : null;
      const isExplicitlyDisabled =
        rawTarget?.getAttribute('data-cursor-target') === 'false';
      const targetEl =
        rawTarget &&
        scopeEl.contains(rawTarget) &&
        !isExplicitlyDisabled
          ? rawTarget
          : null;

      if (targetEl) {
        clearGapTimer();
        const customLabel =
          targetEl.getAttribute('data-cursor-label')?.trim() || defaultLabel;
        setLabelText(customLabel);

        if (!isVisibleRef.current) {
          currentPosRef.current = { x: targetX, y: targetY };
          velocityRef.current = { vx: 0, vy: 0 };
          writeTransform(targetX, targetY);
          showPill();
        }
        startLoop();
      } else if (isExplicitlyDisabled) {
        clearGapTimer();
        if (isVisibleRef.current) {
          hidePill();
        }
      } else if (isVisibleRef.current) {
        startLoop();
        if (gapTimerRef.current === null) {
          gapTimerRef.current = window.setTimeout(() => {
            gapTimerRef.current = null;
            hidePill();
          }, gapFadeDelayMs);
        }
      }
    },
    [
      suppressed,
      defaultLabel,
      gapFadeDelayMs,
      offset.x,
      offset.y,
      clearGapTimer,
      setLabelText,
      writeTransform,
      showPill,
      hidePill,
      startLoop,
    ],
  );

  const handlePointerLeave = useCallback(() => {
    clearGapTimer();
    hidePill();
  }, [clearGapTimer, hidePill]);

  const pillSizeClass =
    size === 'sm'
      ? 'px-3.5 py-[7px] text-[12px]'
      : 'px-[16px] py-[9px] text-[13.5px]';

  return (
    <div
      ref={scopeRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onClickCapture={handleClickCapture}
      style={style}
      className={`relative overflow-clip ${className}`.trim()}
    >
      {children}

      {/* Floating Cursor Pill Layer — anchored bottom-left at (0,0), tightly placed diagonally top-right */}
      <div
        ref={posRef}
        aria-hidden="true"
        data-cursor-follower
        className="pointer-events-none absolute left-0 top-0 z-40 select-none will-change-transform"
        style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
      >
        <div className="-translate-y-full">
          <div
            ref={fadeRef}
            className={`inline-flex items-center justify-center rounded-full font-medium leading-none tracking-[-0.012em] text-white backdrop-blur-[18px] backdrop-saturate-[165%] will-change-[opacity,transform] ${pillSizeClass}`}
            style={{
              opacity: 0,
              transform: 'scale(0.94)',
              backgroundColor: 'rgba(48, 50, 56, 0.66)',
              backdropFilter: 'blur(18px) saturate(165%)',
              WebkitBackdropFilter: 'blur(18px) saturate(165%)',
              boxShadow:
                '0 0 0 0.5px rgba(255, 255, 255, 0.28) inset, 0 10px 26px -6px rgba(0, 0, 0, 0.22), 0 2px 6px rgba(0, 0, 0, 0.12)',
              transition: FADE_TRANSITION,
              fontFamily: 'var(--font-sf-text)',
            }}
          >
            <span
              ref={labelRef}
              className="whitespace-nowrap [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]"
            >
              {defaultLabel}
            </span>
            <ArrowUpRight
              size={14}
              strokeWidth={2.1}
              aria-hidden="true"
              className="ml-1 shrink-0 opacity-90"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export const CursorFollower = CursorFollowScope;
export default CursorFollowScope;
