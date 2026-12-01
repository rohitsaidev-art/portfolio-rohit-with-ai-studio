import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_APPLE, EASE_EXIT } from '../utils/motion';
import { playTick } from '../utils/soundEngine';
import { ChevronLeft, ChevronRight, Layers, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface LightboxImage {
  /** Image URL (required for image plates; optional for custom interactive media nodes) */
  src: string;
  alt: string;
  caption?: string;
  /** Optional short label shown in top-left counter & bottom filmstrip (e.g. "Cover", "Interactive Prototype") */
  label?: string;
  /** Defaults to 'image'; use 'node' to inspect live interactive case-study media (prototypes, diagrams) */
  kind?: 'image' | 'node';
  /** Custom interactive media renderer when kind === 'node' */
  render?: () => ReactNode;
}

interface LightboxProps {
  images: LightboxImage[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

const ZOOM_STEPS = [1, 1.85] as const;

const SLIDE_VARIANTS = {
  enter: ({
    dir,
    reduced,
  }: {
    dir: number;
    reduced: boolean;
  }) =>
    reduced
      ? { opacity: 0 }
      : {
          x: `${dir * 10}%`,
          opacity: 0,
          scale: 0.985,
        },
  center: ({ reduced }: { dir: number; reduced: boolean }) => ({
    x: '0%',
    opacity: 1,
    scale: 1,
    transition: reduced
      ? { duration: 0.14 }
      : {
          x: { duration: 0.38, ease: EASE_APPLE },
          opacity: { duration: 0.28, ease: EASE_APPLE },
          scale: { duration: 0.38, ease: EASE_APPLE },
        },
  }),
  exit: ({
    dir,
    reduced,
  }: {
    dir: number;
    reduced: boolean;
  }) =>
    reduced
      ? { opacity: 0, transition: { duration: 0.12 } }
      : {
          x: `${dir * -10}%`,
          opacity: 0,
          scale: 0.985,
          transition: {
            x: { duration: 0.32, ease: EASE_APPLE },
            opacity: { duration: 0.22, ease: EASE_EXIT },
            scale: { duration: 0.32, ease: EASE_APPLE },
          },
        },
};

/**
 * Minimal, Apple-grade full-viewport media viewer for case study images,
 * interactive prototypes, and architecture plates.
 *
 * Keyboard navigation:
 * - ArrowLeft / ArrowRight: step across all case study media
 * - Home / End: jump to first / last item
 * - 1-9: jump directly to item by index
 * - + / - / 0 / z: zoom controls on image plates
 * - Esc: dismiss & restore trigger focus
 * - Tab / Shift+Tab: contained focus trap
 */
export function Lightbox({
  images,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxProps) {
  const reduced = Boolean(useReducedMotion());
  const isOpen = activeIndex !== null && images[activeIndex] !== undefined;
  const [zoomIndex, setZoomIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const prevIndexRef = useRef<number | null>(null);
  const pendingDirectionRef = useRef<1 | -1 | null>(null);

  const activeItem = activeIndex !== null ? images[activeIndex] : null;
  const isNodeSlide = activeItem?.kind === 'node' && typeof activeItem.render === 'function';
  const zoomLevel = isNodeSlide ? 1 : ZOOM_STEPS[zoomIndex];

  // Track direction synchronously before slide paint when navigating via keyboard, filmstrip, or buttons
  useLayoutEffect(() => {
    if (!isOpen || activeIndex === null) {
      prevIndexRef.current = null;
      pendingDirectionRef.current = null;
      return;
    }
    const prev = prevIndexRef.current;
    if (prev !== null && prev !== activeIndex) {
      if (pendingDirectionRef.current !== null) {
        setSlideDirection(pendingDirectionRef.current);
      } else {
        setSlideDirection(activeIndex > prev ? 1 : -1);
      }
    }
    pendingDirectionRef.current = null;
    prevIndexRef.current = activeIndex;
  }, [activeIndex, isOpen]);

  // Preload adjacent image slides so Next/Prev never flashes or reflows
  useEffect(() => {
    if (!isOpen || activeIndex === null || images.length <= 1) return;
    const neighbors = [
      images[(activeIndex + 1) % images.length],
      images[(activeIndex - 1 + images.length) % images.length],
    ];
    for (const item of neighbors) {
      if (item && item.kind !== 'node' && item.src) {
        const img = new Image();
        img.src = item.src;
      }
    }
  }, [activeIndex, images, isOpen]);

  // Reset zoom whenever media item changes or viewer closes
  useEffect(() => {
    setZoomIndex(0);
  }, [activeIndex, isOpen]);

  // Capture trigger focus, lock body scroll, focus close button, restore focus on close
  useEffect(() => {
    if (!isOpen) return;

    returnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = previousOverflow;
      const target = returnFocusRef.current;
      if (target && document.contains(target)) {
        target.focus();
      }
    };
  }, [isOpen]);

  const handleToggleZoom = useCallback(() => {
    if (isNodeSlide) return;
    setZoomIndex((prev) => {
      const next = prev === 0 ? 1 : 0;
      playTick();
      return next;
    });
  }, [isNodeSlide]);

  const handleZoomIn = useCallback(() => {
    if (isNodeSlide) return;
    setZoomIndex((prev) => {
      const next = Math.min(ZOOM_STEPS.length - 1, prev + 1);
      if (next !== prev) playTick();
      return next;
    });
  }, [isNodeSlide]);

  const handleZoomOut = useCallback(() => {
    if (isNodeSlide) return;
    setZoomIndex((prev) => {
      const next = Math.max(0, prev - 1);
      if (next !== prev) playTick();
      return next;
    });
  }, [isNodeSlide]);

  const handleResetZoom = useCallback(() => {
    if (isNodeSlide) return;
    setZoomIndex((prev) => {
      if (prev !== 0) playTick();
      return 0;
    });
  }, [isNodeSlide]);

  const selectWithDirection = useCallback(
    (nextIndex: number, direction: 1 | -1) => {
      pendingDirectionRef.current = direction;
      setSlideDirection(direction);
      playTick();
      onSelectIndex(nextIndex);
    },
    [onSelectIndex],
  );

  const goNext = useCallback(() => {
    if (activeIndex === null || images.length <= 1) return;
    selectWithDirection((activeIndex + 1) % images.length, 1);
  }, [activeIndex, images.length, selectWithDirection]);

  const goPrev = useCallback(() => {
    if (activeIndex === null || images.length <= 1) return;
    selectWithDirection((activeIndex - 1 + images.length) % images.length, -1);
  }, [activeIndex, images.length, selectWithDirection]);

  // Full keyboard navigation + Tab focus trap
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTextInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable === true;

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (isTextInput) return;

      if (event.key === 'ArrowRight' && images.length > 1) {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === 'ArrowLeft' && images.length > 1) {
        event.preventDefault();
        goPrev();
        return;
      }

      if (event.key === 'Home' && images.length > 1 && activeIndex !== 0) {
        event.preventDefault();
        selectWithDirection(0, -1);
        return;
      }

      if (
        event.key === 'End' &&
        images.length > 1 &&
        activeIndex !== images.length - 1
      ) {
        event.preventDefault();
        selectWithDirection(images.length - 1, 1);
        return;
      }

      // Direct numeric jump (1-9) across media plates
      if (
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.key >= '1' &&
        event.key <= '9'
      ) {
        const idx = Number(event.key) - 1;
        if (idx < images.length && idx !== activeIndex) {
          event.preventDefault();
          selectWithDirection(idx, idx > activeIndex ? 1 : -1);
          return;
        }
      }

      if (!isNodeSlide) {
        if (event.key === '+' || event.key === '=') {
          event.preventDefault();
          handleZoomIn();
          return;
        }
        if (event.key === '-' || event.key === '_') {
          event.preventDefault();
          handleZoomOut();
          return;
        }
        if (event.key === '0') {
          event.preventDefault();
          handleResetZoom();
          return;
        }
        if (event.key.toLowerCase() === 'z' && !event.metaKey && !event.ctrlKey) {
          event.preventDefault();
          handleToggleZoom();
          return;
        }
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    activeIndex,
    images.length,
    isNodeSlide,
    onClose,
    selectWithDirection,
    goNext,
    goPrev,
    handleZoomIn,
    handleZoomOut,
    handleResetZoom,
    handleToggleZoom,
  ]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (zoomLevel > 1 || images.length <= 1 || isNodeSlide) return;
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (zoomLevel > 1 || images.length <= 1 || isNodeSlide || activeIndex === null) {
      return;
    }
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? startX;
    const deltaX = endX - startX;
    if (Math.abs(deltaX) < 44) return;
    if (deltaX < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  if (typeof document === 'undefined') return null;

  const formattedIndex =
    activeIndex !== null ? String(activeIndex + 1).padStart(2, '0') : '01';
  const formattedTotal = String(images.length).padStart(2, '0');
  const slideCustom = { dir: slideDirection, reduced };

  return createPortal(
    <AnimatePresence>
      {isOpen && activeItem && activeIndex !== null && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.label ? `${activeItem.label}, Media viewer` : 'Media viewer'}
          data-modal-open="true"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: reduced
              ? { duration: 0.14 }
              : { duration: 0.34, ease: EASE_APPLE },
          }}
          exit={{
            opacity: 0,
            transition: reduced
              ? { duration: 0.12 }
              : { duration: 0.24, ease: EASE_EXIT },
          }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#09090B]/92 backdrop-blur-2xl print:hidden"
        >
          {/* Screen-reader live announcement on slide change */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {`Item ${activeIndex + 1} of ${images.length}: ${activeItem.label ?? activeItem.alt}`}
          </div>

          {/* Minimal Floating Top Bar */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -6 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: reduced
                ? { duration: 0.14 }
                : { duration: 0.34, ease: EASE_APPLE },
            }}
            exit={{
              opacity: 0,
              transition: reduced
                ? { duration: 0.12 }
                : { duration: 0.18, ease: EASE_EXIT },
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 flex items-center justify-between px-4 py-4 sm:px-7 sm:py-5"
          >
            <div className="flex items-center gap-2.5 text-[12.5px] font-medium tracking-[-0.01em] text-white/60">
              {images.length > 1 && (
                <span className="tabular-nums text-white/85">
                  {formattedIndex}
                  <span className="mx-1 text-white/30">/</span>
                  {formattedTotal}
                </span>
              )}
              {activeItem.label && (
                <>
                  {images.length > 1 && (
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                  )}
                  <span className="truncate text-white/70">{activeItem.label}</span>
                </>
              )}
            </div>

            {/* Compact frosted dark-glass pill */}
            <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.07] p-1 backdrop-blur-xl">
              {!isNodeSlide && (
                <>
                  <button
                    type="button"
                    onClick={handleToggleZoom}
                    aria-label={zoomLevel > 1 ? 'Reset zoom to 100%' : 'Zoom in to 185%'}
                    title={zoomLevel > 1 ? 'Reset zoom (0)' : 'Zoom in (+)'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.12] hover:text-white active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75"
                  >
                    {zoomLevel > 1 ? (
                      <ZoomOut size={15} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <ZoomIn size={15} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                  <span
                    aria-hidden="true"
                    className="mx-0.5 h-3.5 w-px bg-white/[0.14]"
                  />
                </>
              )}
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close media viewer"
                title="Close (Esc)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.14] hover:text-white active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75"
              >
                <X size={16} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          {/* Center Media Stage — gentle eased scale/opacity on open/close + bounded directional slide */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: reduced
                ? { duration: 0.14 }
                : { duration: 0.38, ease: EASE_APPLE },
            }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.12 } }
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: 6,
                    transition: { duration: 0.24, ease: EASE_EXIT },
                  }
            }
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex min-h-0 flex-1 items-center justify-center"
          >
            {/* Floating Edge Navigation Chevrons */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous media item"
                  title="Previous (←)"
                  className="absolute left-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.07] text-white/85 backdrop-blur-xl transition-[background-color,color,transform] duration-150 hover:bg-white/[0.15] hover:text-white active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 sm:left-6 sm:h-11 sm:w-11"
                >
                  <ChevronLeft size={19} strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next media item"
                  title="Next (→)"
                  className="absolute right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.07] text-white/85 backdrop-blur-xl transition-[background-color,color,transform] duration-150 hover:bg-white/[0.15] hover:text-white active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 sm:right-6 sm:h-11 sm:w-11"
                >
                  <ChevronRight size={19} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </>
            )}

            {/* Fixed-bounds relative stage prevents vertical/horizontal layout jitter during popLayout slides */}
            <div className="relative h-full w-full overflow-hidden">
              <AnimatePresence
                mode="popLayout"
                initial={false}
                custom={slideCustom}
              >
                <motion.div
                  key={`${activeIndex}-${activeItem.src}-${activeItem.label ?? ''}`}
                  custom={slideCustom}
                  variants={SLIDE_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 sm:px-16"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={
                      isNodeSlide
                        ? 'pointer-events-auto max-h-[76vh] w-full max-w-[1020px] overflow-y-auto rounded-[24px] bg-[var(--apple-bg)] p-4 text-[var(--apple-label-primary)] ring-1 ring-white/[0.12] sm:p-6'
                        : zoomLevel > 1
                          ? 'pointer-events-auto flex max-h-[78vh] max-w-[90vw] items-start justify-start overflow-auto rounded-[16px]'
                          : 'pointer-events-auto flex max-h-[78vh] max-w-[88vw] items-center justify-center'
                    }
                  >
                    {isNodeSlide && activeItem.render ? (
                      <div className="[&>*:first-child]:mt-0">{activeItem.render()}</div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleToggleZoom}
                        aria-label={
                          zoomLevel > 1
                            ? 'Reset image zoom to 100%'
                            : 'Zoom in on image'
                        }
                        className={`block overflow-hidden rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                          zoomLevel > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                        }`}
                      >
                        <img
                          src={activeItem.src}
                          alt={activeItem.alt}
                          referrerPolicy="no-referrer"
                          style={
                            zoomLevel > 1
                              ? {
                                  width: `${Math.round(zoomLevel * 100)}%`,
                                  maxWidth: 'none',
                                }
                              : undefined
                          }
                          className={`block rounded-[14px] object-contain ${
                            zoomLevel === 1
                              ? 'max-h-[76vh] w-auto max-w-[86vw]'
                              : 'h-auto'
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Minimal Floating Bottom Caption + Compact Filmstrip + Keyboard Hint */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: reduced
                ? { duration: 0.14 }
                : { duration: 0.34, ease: EASE_APPLE },
            }}
            exit={{
              opacity: 0,
              transition: reduced
                ? { duration: 0.12 }
                : { duration: 0.18, ease: EASE_EXIT },
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 flex flex-col items-center gap-3 px-5 pb-5 pt-3 sm:px-8 sm:pb-6"
          >
            {activeItem.caption && (
              <p className="max-w-[62ch] text-center text-[13px] leading-[1.48] tracking-[-0.006em] text-white/68">
                {activeItem.caption}
              </p>
            )}

            {images.length > 1 && (
              <div
                role="tablist"
                aria-label="Case study media items"
                className="flex max-w-full items-center gap-2 overflow-x-auto py-0.5"
              >
                {images.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const itemIsNode = item.kind === 'node';
                  return (
                    <button
                      key={`${item.src}-${item.label ?? idx}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`View ${item.label ?? item.alt} (${idx + 1} of ${images.length})`}
                      onClick={() => {
                        if (!selected && activeIndex !== null) {
                          selectWithDirection(idx, idx > activeIndex ? 1 : -1);
                        }
                      }}
                      className={`relative shrink-0 overflow-hidden transition-[opacity,transform,border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 active:scale-[0.96] ${
                        itemIsNode
                          ? `inline-flex h-9 items-center gap-1.5 rounded-[9px] border px-3 text-[11.5px] font-medium ${
                              selected
                                ? 'border-white/75 bg-white/[0.16] text-white'
                                : 'border-white/[0.12] bg-white/[0.06] text-white/60 hover:bg-white/[0.12] hover:text-white/90'
                            }`
                          : `h-9 w-14 rounded-[8px] ${
                              selected
                                ? 'opacity-100 ring-2 ring-white ring-offset-2 ring-offset-[#09090B]'
                                : 'opacity-45 hover:opacity-85'
                            }`
                      }`}
                    >
                      {itemIsNode ? (
                        <>
                          <Layers size={12.5} strokeWidth={1.75} aria-hidden="true" />
                          <span>{item.label ?? `Media ${idx + 1}`}</span>
                        </>
                      ) : (
                        <img
                          src={item.src}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="hidden text-[11px] tracking-[0.01em] text-white/32 sm:block">
              {images.length > 1
                ? isNodeSlide
                  ? '← → Browse media · Esc Close'
                  : '← → Browse media · + / − Zoom · Esc Close'
                : '+ / − Zoom · Esc Close'}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
