import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  clearCaseStudyTransition,
  getActiveCaseStudyTransition,
  setCaseStudyTransitionPhase,
  subscribeCaseStudyTransition,
  type CaseStudyTransitionRequest,
} from '../utils/caseStudyTransition';
import { EASE_APPLE } from '../utils/motion';

interface CaseStudyTransitionOverlayProps {
  /** Current active route slug when on a case-study page, or null otherwise */
  activeCaseStudySlug: string | null;
}

interface TargetHeroRect {
  left: number;
  top: number;
  width: number;
  height: number;
  borderRadius: number;
}

const EASE_FLUID_SHEET: [number, number, number, number] = [0.32, 0.72, 0, 1];
const LIFT_ANTICIPATION_MS = 175;
const GLIDE_DURATION_S = 0.7;
const GLIDE_HANDOFF_MS = 685;
const HANDOFF_FADE_MS = 200;

/**
 * Shared-element Case Study transition choreography (3-Act Apple Fluid Motion).
 *
 * Act 1 (0–175ms): Tactile lift & elevation acknowledgment on the clicked card
 *                  while the surrounding homepage softly clears behind a calm veil.
 * Act 2 (175–875ms): Weighted 700ms fluid glide ([0.32, 0.72, 0, 1]) into the
 *                  live `[data-case-study-hero-frame]` coordinates while the card
 *                  overlay dissolves organically and inner cover artwork settles optically.
 * Act 3 (handoff): Seamless 200ms dissolve onto the live Case Study cover image
 *                  synchronized with the incoming Case Study typography wave.
 */
export function CaseStudyTransitionOverlay({
  activeCaseStudySlug,
}: CaseStudyTransitionOverlayProps) {
  const [request, setRequest] = useState<CaseStudyTransitionRequest | null>(
    () => getActiveCaseStudyTransition(),
  );
  const [targetRect, setTargetRect] = useState<TargetHeroRect | null>(null);
  const [overlayFadingOut, setOverlayFadingOut] = useState(false);

  const hasNavigatedRef = useRef(false);
  const activeIdRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeCaseStudyTransition((next) => {
      if (!next) {
        activeIdRef.current = null;
        hasNavigatedRef.current = false;
        setRequest(null);
        setTargetRect(null);
        setOverlayFadingOut(false);
        return;
      }
      if (next.id !== activeIdRef.current) {
        activeIdRef.current = next.id;
        hasNavigatedRef.current = false;
        setTargetRect(null);
        setOverlayFadingOut(false);
      }
      setRequest(next);
    });
  }, []);

  // Act 1: Give the clicked card a deliberate 175ms anticipation/elevation beat while
  // the calm atmospheric veil clears the surrounding homepage before swapping routes.
  useEffect(() => {
    if (!request) return;

    const reqId = request.id;
    let navTimer = 0;

    if (!hasNavigatedRef.current) {
      navTimer = window.setTimeout(() => {
        if (!hasNavigatedRef.current && activeIdRef.current === reqId) {
          hasNavigatedRef.current = true;
          request.onNavigateNow();
        }
      }, LIFT_ANTICIPATION_MS);
    }

    // Hard safety net so the overlay can never remain stuck under any condition
    const failSafeTimer = window.setTimeout(() => {
      setCaseStudyTransitionPhase(reqId, 'handoff');
      clearCaseStudyTransition(reqId);
    }, 1850);

    return () => {
      if (navTimer) window.clearTimeout(navTimer);
      window.clearTimeout(failSafeTimer);
    };
  }, [request]);

  // Act 2 & 3: As soon as the target Case Study route is mounted, measure the real hero
  // frame and launch the uninterrupted weighted glide directly into its exact coordinates.
  useEffect(() => {
    if (!request || activeCaseStudySlug !== request.slug || targetRect) return;

    const reqId = request.id;
    let cancelled = false;
    let attempts = 0;
    let rafId = 0;
    let handoffTimer = 0;
    let clearTimer = 0;

    const measureTarget = () => {
      if (cancelled || activeIdRef.current !== reqId) return;

      const heroEl = document.querySelector<HTMLElement>(
        `[data-case-study-hero-frame="${CSS.escape(request.slug)}"]`,
      );

      if (!heroEl) {
        attempts += 1;
        if (attempts < 28) {
          rafId = window.requestAnimationFrame(measureTarget);
        } else {
          setCaseStudyTransitionPhase(reqId, 'handoff');
          setOverlayFadingOut(true);
          clearTimer = window.setTimeout(() => {
            clearCaseStudyTransition(reqId);
          }, HANDOFF_FADE_MS);
        }
        return;
      }

      const bounds = heroEl.getBoundingClientRect();
      if (bounds.width < 20 || bounds.height < 20) {
        attempts += 1;
        if (attempts < 28) {
          rafId = window.requestAnimationFrame(measureTarget);
        }
        return;
      }

      const computedRadius = parseFloat(window.getComputedStyle(heroEl).borderRadius) || 20;

      setTargetRect({
        left: bounds.left,
        top: bounds.top,
        width: bounds.width,
        height: bounds.height,
        borderRadius: computedRadius,
      });

      // Match the 700ms fluid glide: reveal the live hero image right as the card
      // lands in exact pixel alignment, then dissolve the flying shell invisibly.
      handoffTimer = window.setTimeout(() => {
        if (cancelled) return;
        setCaseStudyTransitionPhase(reqId, 'handoff');
        setOverlayFadingOut(true);
        clearTimer = window.setTimeout(() => {
          clearCaseStudyTransition(reqId);
        }, HANDOFF_FADE_MS);
      }, GLIDE_HANDOFF_MS);
    };

    // Wait 2 paint frames after route commit so scroll-to-top + layout have settled
    rafId = window.requestAnimationFrame(() => {
      rafId = window.requestAnimationFrame(measureTarget);
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (handoffTimer) window.clearTimeout(handoffTimer);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [request, activeCaseStudySlug, targetRect]);

  // If the user clicks another nav link mid-glide, dismiss the overlay immediately
  useEffect(() => {
    if (!request || !targetRect) return;
    if (activeCaseStudySlug !== request.slug) {
      clearCaseStudyTransition(request.id);
    }
  }, [request, targetRect, activeCaseStudySlug]);

  if (!request || typeof document === 'undefined') {
    return null;
  }

  const isFlying = Boolean(targetRect);
  const startRect = request.rect;

  return createPortal(
    <motion.div
      key={request.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35] overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: overlayFadingOut ? 0 : 1 }}
      transition={{ duration: HANDOFF_FADE_MS / 1000, ease: 'easeOut' }}
    >
      {/* Calm atmospheric canvas veil: shields the route swap smoothly during Act 1,
          then lifts organically as the Case Study typography wave arrives in Act 2 */}
      <motion.div
        className="absolute inset-0 bg-[var(--apple-bg)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: isFlying ? 0 : 1 }}
        transition={{
          duration: isFlying ? 0.44 : 0.19,
          delay: isFlying ? 0.08 : 0,
          ease: isFlying ? EASE_APPLE : EASE_FLUID_SHEET,
        }}
      />

      {/* Shared-Element Morph Frame:
          Lifts slightly on click (Act 1), then glides with weighted Apple Fluid deceleration
          directly into the live Case Study hero frame (Act 2) with zero aspect-ratio distortion. */}
      <motion.div
        style={{
          contain: 'layout style',
          boxShadow: '0 22px 54px rgba(0, 0, 0, 0.20)',
        }}
        className="absolute overflow-hidden bg-[#141416] will-change-[left,top,width,height,border-radius,transform]"
        initial={{
          left: startRect.left,
          top: startRect.top,
          width: startRect.width,
          height: startRect.height,
          borderRadius: request.borderRadius,
          scale: 0.992,
        }}
        animate={
          targetRect
            ? {
                left: targetRect.left,
                top: targetRect.top,
                width: targetRect.width,
                height: targetRect.height,
                borderRadius: targetRect.borderRadius,
                scale: 1,
              }
            : {
                left: startRect.left,
                top: startRect.top,
                width: startRect.width,
                height: startRect.height,
                borderRadius: request.borderRadius,
                scale: 1.016,
              }
        }
        transition={
          targetRect
            ? {
                duration: GLIDE_DURATION_S,
                ease: EASE_FLUID_SHEET,
              }
            : {
                duration: LIFT_ANTICIPATION_MS / 1000,
                ease: EASE_APPLE,
              }
        }
      >
        {/* Base Layer: Clean un-overlaid Case Study cover artwork with subtle optical settle */}
        <motion.img
          src={request.coverImageSrc}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          decoding="sync"
          initial={{ scale: 1.032 }}
          animate={{ scale: isFlying ? 1 : 1.024 }}
          transition={{
            duration: isFlying ? GLIDE_DURATION_S : LIFT_ANTICIPATION_MS / 1000,
            ease: EASE_FLUID_SHEET,
          }}
        />

        {/* Top Layer: Styled Homepage card texture that melts cleanly away during the first half of flight */}
        {request.imageSrc !== request.coverImageSrc && (
          <motion.img
            src={request.imageSrc}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            decoding="sync"
            initial={{ opacity: 1 }}
            animate={{ opacity: isFlying ? 0 : 0.96 }}
            transition={{
              duration: isFlying ? 0.36 : 0.14,
              ease: EASE_APPLE,
            }}
          />
        )}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
