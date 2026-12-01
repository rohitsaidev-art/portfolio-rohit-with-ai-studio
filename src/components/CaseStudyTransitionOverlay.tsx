import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  clearCaseStudyTransition,
  getActiveCaseStudyTransition,
  setCaseStudyTransitionPhase,
  subscribeCaseStudyTransition,
  type CaseStudyTransitionRequest,
} from '../utils/caseStudyTransition';
import { scrollToTop } from '../utils/scroll';

interface CaseStudyTransitionOverlayProps {
  /** Current active route slug when on a case-study page, or null otherwise */
  activeCaseStudySlug: string | null;
}

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface TargetHeroMeasurement {
  rect: RectBox;
  borderRadius: number;
  imgRatio: number;
  vw: number;
  vh: number;
}

interface PhotoBox {
  cx: number;
  cy: number;
  width: number;
  height: number;
}

const EASE_EDITORIAL = 'cubic-bezier(0.22, 1, 0.36, 1)';
const GLIDE_DURATION_MS = 600;
const OVERLAY_TEXTURE_FADE_MS = 190;
const VEIL_CLEAR_DELAY_MS = 30;
const VEIL_CLEAR_DURATION_MS = 360;
const HANDOFF_FADE_MS = 90;

/**
 * Computes the exact viewport rectangle that an `object-cover` image occupies
 * inside `box`, optionally scaled around the box center (matching the 1.08x
 * parallax-bleed trim baked into Homepage v2 card textures).
 */
function computeObjectCoverBox(
  box: RectBox,
  imgRatio: number,
  extraScale = 1,
): PhotoBox {
  const safeRatio = imgRatio > 0.05 && Number.isFinite(imgRatio) ? imgRatio : 16 / 10;
  const boxRatio = box.width / Math.max(box.height, 1);
  let width = box.width;
  let height = box.height;

  if (safeRatio > boxRatio) {
    height = box.height;
    width = height * safeRatio;
  } else {
    width = box.width;
    height = width / safeRatio;
  }

  width *= extraScale;
  height *= extraScale;

  return {
    cx: box.left + box.width / 2,
    cy: box.top + box.height / 2,
    width,
    height,
  };
}

function buildClipInset(box: RectBox, radius: number, vw: number, vh: number): string {
  const top = box.top;
  const right = vw - (box.left + box.width);
  const bottom = vh - (box.top + box.height);
  const left = box.left;
  return `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px round ${radius.toFixed(2)}px)`;
}

/**
 * GPU-Composited Shared-Element Case Study Transition (WAAPI).
 *
 * Eliminates every source of jank, double-play, or double-image shift:
 * 1. Zero artificial click delay: commits navigation before first paint so
 *    `[data-case-study-hero-frame]` is measured immediately once mounted.
 * 2. Zero layout-property animation (`left`/`top`/`width`/`height` stay static):
 *    the outer rounded aperture animates strictly via GPU-composited
 *    `clip-path: inset(... round ...)` while the raw cover photograph moves via
 *    uniform `transform: translate3d(...) scale(...)`.
 * 3. Exact 0.00px photograph registration: accounts for both the natural aspect
 *    ratio and the 1.08x bleed crop baked into Homepage cards, and locks the
 *    dissolving card texture 1:1 to the same trajectory and scale so the photo
 *    never ghosts or shifts speed while homepage text evaporates over 190ms.
 * 4. Single-pass handoff: ignores phase-only store updates ('flying' -> 'handoff')
 *    inside the overlay so WAAPI animations never cancel or replay upon landing.
 */
export function CaseStudyTransitionOverlay({
  activeCaseStudySlug,
}: CaseStudyTransitionOverlayProps) {
  const [request, setRequest] = useState<CaseStudyTransitionRequest | null>(
    () => getActiveCaseStudyTransition(),
  );
  const [target, setTarget] = useState<TargetHeroMeasurement | null>(null);

  const hasNavigatedRef = useRef(false);
  const activeIdRef = useRef<number | null>(request?.id ?? null);

  const rootOverlayRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const apertureRef = useRef<HTMLDivElement | null>(null);
  const coverImgRef = useRef<HTMLImageElement | null>(null);
  const textureImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    return subscribeCaseStudyTransition((next) => {
      if (!next) {
        activeIdRef.current = null;
        hasNavigatedRef.current = false;
        setRequest(null);
        setTarget(null);
        return;
      }
      // Ignore phase-only updates ('flying' -> 'handoff') for the already-active
      // transition so React never re-runs the WAAPI effect or replays the glide.
      if (next.id === activeIdRef.current) {
        return;
      }
      activeIdRef.current = next.id;
      hasNavigatedRef.current = false;
      setTarget(null);
      setRequest(next);
    });
  }, []);

  // Commit navigation immediately before first paint (zero anticipation stall)
  // with a strict safety net so the overlay can never remain stuck.
  useLayoutEffect(() => {
    if (!request) return;

    const reqId = request.id;

    if (!hasNavigatedRef.current && activeIdRef.current === reqId) {
      hasNavigatedRef.current = true;
      request.onNavigateNow();
    }

    const failSafeTimer = window.setTimeout(() => {
      setCaseStudyTransitionPhase(reqId, 'handoff');
      clearCaseStudyTransition(reqId);
    }, 1800);

    return () => {
      window.clearTimeout(failSafeTimer);
    };
  }, [request]);

  // Measure the live `[data-case-study-hero-frame]` as soon as the destination route mounts.
  useEffect(() => {
    if (!request || activeCaseStudySlug !== request.slug || target) return;

    const reqId = request.id;
    let cancelled = false;
    let attempts = 0;
    let rafId = 0;
    let clearTimer = 0;

    const measureTarget = () => {
      if (cancelled || activeIdRef.current !== reqId) return;

      const heroEl = document.querySelector<HTMLElement>(
        `[data-case-study-hero-frame="${CSS.escape(request.slug)}"]`,
      );

      if (!heroEl) {
        attempts += 1;
        if (attempts < 90) {
          rafId = window.requestAnimationFrame(measureTarget);
        } else {
          setCaseStudyTransitionPhase(reqId, 'handoff');
          clearTimer = window.setTimeout(() => {
            clearCaseStudyTransition(reqId);
          }, HANDOFF_FADE_MS);
        }
        return;
      }

      // Guarantee scroll is settled at y=0 before capturing viewport coordinates
      if (window.scrollY > 1) {
        scrollToTop('auto');
        attempts += 1;
        if (attempts < 90) {
          rafId = window.requestAnimationFrame(measureTarget);
        }
        return;
      }

      const heroImg = heroEl.querySelector('img');
      const bounds = (heroImg ?? heroEl).getBoundingClientRect();
      if (bounds.width < 20 || bounds.height < 20) {
        attempts += 1;
        if (attempts < 90) {
          rafId = window.requestAnimationFrame(measureTarget);
        }
        return;
      }

      const natW = heroImg?.naturalWidth || Number(heroImg?.getAttribute('width')) || 1376;
      const natH = heroImg?.naturalHeight || Number(heroImg?.getAttribute('height')) || 768;
      const computedRadius = parseFloat(window.getComputedStyle(heroEl).borderRadius) || 20;

      setTarget({
        rect: {
          left: bounds.left,
          top: bounds.top,
          width: bounds.width,
          height: bounds.height,
        },
        borderRadius: computedRadius,
        imgRatio: natW / Math.max(natH, 1),
        vw: window.innerWidth,
        vh: window.innerHeight,
      });
    };

    // Single animation frame lets useLayoutEffect scroll-to-top + layout settle cleanly
    rafId = window.requestAnimationFrame(measureTarget);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [request, activeCaseStudySlug, target]);

  // Run all layers on synchronized hardware-accelerated WAAPI timelines once target is measured.
  useLayoutEffect(() => {
    if (!request || !target) return;

    const reqId = request.id;
    const apertureEl = apertureRef.current;
    const coverEl = coverImgRef.current;
    const textureEl = textureImgRef.current;
    const veilEl = veilRef.current;
    const shadowEl = shadowRef.current;
    const rootEl = rootOverlayRef.current;

    if (!apertureEl || !coverEl) return;

    let cancelled = false;
    let handoffRaf1 = 0;
    let handoffRaf2 = 0;
    const animations: Animation[] = [];

    const startRect = request.rect;
    const endRect = target.rect;
    const bleedScale = request.coverBleedScale ?? 1.08;

    const startPhoto = computeObjectCoverBox(startRect, target.imgRatio, bleedScale);
    const endPhoto = computeObjectCoverBox(endRect, target.imgRatio, 1);

    const photoDx = startPhoto.cx - endPhoto.cx;
    const photoDy = startPhoto.cy - endPhoto.cy;
    const photoScale = startPhoto.width / Math.max(endPhoto.width, 1);

    const startClip = buildClipInset(startRect, request.borderRadius, target.vw, target.vh);
    const endClip = buildClipInset(endRect, target.borderRadius, target.vw, target.vh);

    // 1. Rounded-rect aperture clip-path (GPU-composited, keeps corner radius optically crisp)
    const apertureAnim = apertureEl.animate(
      [{ clipPath: startClip }, { clipPath: endClip }],
      {
        duration: GLIDE_DURATION_MS,
        easing: EASE_EDITORIAL,
        fill: 'both',
      },
    );
    animations.push(apertureAnim);

    // 2. Clean raw cover photograph: starts at 0.00px registration with the homepage card,
    //    glides uniformly with zero aspect distortion into exact alignment with the live hero
    const coverAnim = coverEl.animate(
      [
        {
          transform: `translate3d(${photoDx.toFixed(2)}px, ${photoDy.toFixed(2)}px, 0) scale(${photoScale.toFixed(5)})`,
        },
        {
          transform: 'translate3d(0px, 0px, 0) scale(1)',
        },
      ],
      {
        duration: GLIDE_DURATION_MS,
        easing: EASE_EDITORIAL,
        fill: 'both',
      },
    );
    animations.push(coverAnim);

    // 3. Homepage baked card overlay (typography, pills, testimonial glass):
    //    locked 1:1 to coverImg's exact center & scale trajectory so the baked photo
    //    stays 0.00px aligned (zero double-image ghosting) while opacity evaporates in 190ms
    if (textureEl) {
      const texEndDx = endPhoto.cx - startPhoto.cx;
      const texEndDy = endPhoto.cy - startPhoto.cy;
      const texEndScale = 1 / Math.max(photoScale, 0.01);

      animations.push(
        textureEl.animate(
          [
            {
              transform: 'translate3d(0px, 0px, 0) scale(1)',
            },
            {
              transform: `translate3d(${texEndDx.toFixed(2)}px, ${texEndDy.toFixed(2)}px, 0) scale(${texEndScale.toFixed(5)})`,
            },
          ],
          {
            duration: GLIDE_DURATION_MS,
            easing: EASE_EDITORIAL,
            fill: 'both',
          },
        ),
      );

      animations.push(
        textureEl.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          {
            duration: OVERLAY_TEXTURE_FADE_MS,
            easing: EASE_EDITORIAL,
            fill: 'both',
          },
        ),
      );
    }

    // 4. Soft ambient depth shadow behind the gliding card that settles flush upon arrival
    if (shadowEl) {
      const startCx = startRect.left + startRect.width / 2;
      const startCy = startRect.top + startRect.height / 2;
      const endCx = endRect.left + endRect.width / 2;
      const endCy = endRect.top + endRect.height / 2;
      const sDx = startCx - endCx;
      const sDy = startCy - endCy;
      const sScaleX = startRect.width / Math.max(endRect.width, 1);
      const sScaleY = startRect.height / Math.max(endRect.height, 1);

      animations.push(
        shadowEl.animate(
          [
            {
              opacity: 0.68,
              transform: `translate3d(${sDx.toFixed(2)}px, ${sDy.toFixed(2)}px, 0) scale(${sScaleX.toFixed(4)}, ${sScaleY.toFixed(4)})`,
            },
            {
              opacity: 0.34,
              offset: 0.55,
            },
            {
              opacity: 0,
              transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
            },
          ],
          {
            duration: GLIDE_DURATION_MS,
            easing: EASE_EDITORIAL,
            fill: 'both',
          },
        ),
      );
    }

    // 5. Calm canvas veil behind the gliding card dissolves smoothly as Case Study copy rises in
    if (veilEl) {
      animations.push(
        veilEl.animate([{ opacity: 0.96 }, { opacity: 0 }], {
          duration: VEIL_CLEAR_DURATION_MS,
          delay: VEIL_CLEAR_DELAY_MS,
          easing: EASE_EDITORIAL,
          fill: 'both',
        }),
      );
    }

    // 6. Single-pass seamless handoff once the photograph reaches exact pixel alignment
    apertureAnim.onfinish = () => {
      if (cancelled || activeIdRef.current !== reqId) return;
      setCaseStudyTransitionPhase(reqId, 'handoff');

      // Wait two animation frames so React commits opacity: 1 on the live hero
      // and the compositor paints it underneath before fading out the overlay shell.
      handoffRaf1 = window.requestAnimationFrame(() => {
        if (cancelled || activeIdRef.current !== reqId) return;
        handoffRaf2 = window.requestAnimationFrame(() => {
          if (cancelled || activeIdRef.current !== reqId) return;
          if (!rootEl) {
            clearCaseStudyTransition(reqId);
            return;
          }
          const fadeOut = rootEl.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: HANDOFF_FADE_MS,
            easing: 'ease-out',
            fill: 'forwards',
          });
          animations.push(fadeOut);
          fadeOut.onfinish = () => {
            if (!cancelled) {
              clearCaseStudyTransition(reqId);
            }
          };
        });
      });
    };

    return () => {
      cancelled = true;
      if (handoffRaf1) window.cancelAnimationFrame(handoffRaf1);
      if (handoffRaf2) window.cancelAnimationFrame(handoffRaf2);
      animations.forEach((anim) => {
        try {
          anim.cancel();
        } catch {
          // Ignore already finished animations
        }
      });
    };
  }, [request, target]);

  // If the user clicks another nav link mid-glide, dismiss the overlay immediately.
  useEffect(() => {
    if (!request || !target) return;
    if (activeCaseStudySlug !== request.slug) {
      clearCaseStudyTransition(request.id);
    }
  }, [request, target, activeCaseStudySlug]);

  if (!request || typeof document === 'undefined') {
    return null;
  }

  const startRect = request.rect;
  const vw = target?.vw ?? window.innerWidth;
  const vh = target?.vh ?? window.innerHeight;
  const initialClip = buildClipInset(startRect, request.borderRadius, vw, vh);
  const endPhoto = target
    ? computeObjectCoverBox(target.rect, target.imgRatio, 1)
    : null;
  const hasDistinctTexture = request.imageSrc !== request.coverImageSrc;

  return createPortal(
    <div
      ref={rootOverlayRef}
      key={request.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35] overflow-hidden"
    >
      {/* Calm editorial canvas veil clearing organically as the Case Study enters */}
      <div
        ref={veilRef}
        style={{ opacity: 0.96 }}
        className="absolute inset-0 bg-[var(--apple-bg)] will-change-[opacity]"
      />

      {/* Ambient elevation shadow behind the gliding aperture */}
      {target && (
        <div
          ref={shadowRef}
          style={{
            left: target.rect.left,
            top: target.rect.top,
            width: target.rect.width,
            height: target.rect.height,
            borderRadius: target.borderRadius,
            boxShadow:
              '0 24px 60px -12px rgba(0, 0, 0, 0.22), 0 8px 22px -6px rgba(0, 0, 0, 0.12)',
          }}
          className="absolute will-change-transform"
        />
      )}

      {/* GPU-Composited Clipped Aperture: fixed inset-0, animated strictly via clip-path */}
      <div
        ref={apertureRef}
        style={{
          clipPath: initialClip,
          backgroundColor: '#141416',
        }}
        className="absolute inset-0 overflow-hidden will-change-[clip-path]"
      >
        {/* Base Layer: Clean cover photograph at exact target geometry, GPU-transformed from 0.00px start match */}
        {endPhoto ? (
          <img
            ref={coverImgRef}
            src={request.coverImageSrc}
            alt=""
            decoding="sync"
            referrerPolicy="no-referrer"
            style={{
              left: endPhoto.cx - endPhoto.width / 2,
              top: endPhoto.cy - endPhoto.height / 2,
              width: endPhoto.width,
              height: endPhoto.height,
              transformOrigin: 'center center',
            }}
            className="absolute max-w-none will-change-transform"
          />
        ) : (
          <img
            ref={coverImgRef}
            src={request.coverImageSrc}
            alt=""
            decoding="sync"
            referrerPolicy="no-referrer"
            style={{
              left: startRect.left,
              top: startRect.top,
              width: startRect.width,
              height: startRect.height,
              transform: `scale(${request.coverBleedScale ?? 1.08})`,
              transformOrigin: 'center center',
            }}
            className="absolute max-w-none object-cover"
          />
        )}

        {/* Top Layer: Styled Homepage card texture dissolving softly in the first 230ms */}
        {hasDistinctTexture && (
          <img
            ref={textureImgRef}
            src={request.imageSrc}
            alt=""
            decoding="sync"
            referrerPolicy="no-referrer"
            style={{
              left: startRect.left,
              top: startRect.top,
              width: startRect.width,
              height: startRect.height,
              transformOrigin: 'center center',
            }}
            className="absolute max-w-none object-cover will-change-[opacity,transform]"
          />
        )}
      </div>
    </div>,
    document.body,
  );
}
