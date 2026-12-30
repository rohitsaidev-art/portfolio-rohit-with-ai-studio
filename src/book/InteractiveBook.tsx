import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BookStage } from './BookStage';
import type { BookEngineApi, BookHotspot, BookStickerConfig } from './types';
import { getLenisInstance } from '../utils/smoothScroll';
import { playBookOpenGentle, playBookOpenSpine, playTick } from '../utils/soundEngine';

export interface InteractiveBookProps {
  collapsedWidth?: number;
  collapsedHeight?: number;
  sidesSpread: string[];
  sidesSingle: string[];
  backCover?: string;
  coverBare: string;
  coverSticker: BookStickerConfig;
  hotspots: BookHotspot[];
  pageWidth?: number;
  pageHeight?: number;
  glossAlpha?: number;
  emailToCopy?: string;
  stickerAlt?: string;
  onEmailCopied?: (email: string) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
  restPeek?: number;
  levitate?: boolean;
  stickerDelayMs?: number;
  onBookReady?: () => void;
  onBookClosed?: () => void;
}

let cachedWebGL2Support: boolean | null = null;

function useHasFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setFine(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setFine(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return fine;
}

function openExternalLinkSafely(href: string) {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function InteractiveBook({
  collapsedWidth = 240,
  collapsedHeight = 320,
  sidesSpread,
  sidesSingle,
  backCover,
  coverBare,
  coverSticker,
  hotspots,
  pageWidth = 420,
  pageHeight = 560,
  glossAlpha = 160,
  emailToCopy = 'rohitsaidev@gmail.com',
  stickerAlt = 'Hello, my name is Rohit',
  onEmailCopied,
  sectionRef,
  restPeek = 0,
  levitate = false,
  stickerDelayMs,
  onBookReady,
  onBookClosed,
}: InteractiveBookProps) {
  const hasFinePointer = useHasFinePointer();
  const [mounted, setMounted] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [stageActive, setStageActive] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [closingControls, setClosingControls] = useState(false);
  const [pressedKey, setPressedKey] = useState<'previous' | 'next' | 'close' | null>(null);
  const [copiedToast, setCopiedToast] = useState(false);

  const apiRef = useRef<BookEngineApi | null>(null);
  const restHostRef = useRef<HTMLDivElement | null>(null);
  const closingLockRef = useRef(false);
  const pressedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isOpenOrActive = modalOpen || stageActive;

  useEffect(() => {
    setMounted(true);
    if (cachedWebGL2Support === null) {
      cachedWebGL2Support = document.createElement('canvas').getContext('webgl2') !== null;
    }
    if (!cachedWebGL2Support) {
      setFallbackMode(true);
    }
    return () => {
      if (pressedTimerRef.current) clearTimeout(pressedTimerRef.current);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const flashKey = useCallback((key: 'previous' | 'next' | 'close') => {
    if (pressedTimerRef.current) clearTimeout(pressedTimerRef.current);
    setPressedKey(key);
    pressedTimerRef.current = setTimeout(() => setPressedKey(null), 180);
  }, []);

  const handleEngineError = useCallback(() => {
    setFallbackMode(true);
    setStageActive(false);
  }, []);

  // Trigger peel-and-stick cover sticker animation right after WebGL canvas & entrance land
  useEffect(() => {
    if (!webglReady) return;
    const delay =
      typeof stickerDelayMs === 'number'
        ? Math.max(120, stickerDelayMs)
        : Math.max(
            ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.loadEventEnd || performance.now()) +
              650 -
              performance.now(),
            250,
          );
    const timer = setTimeout(() => apiRef.current?.stickOn(), delay);
    return () => clearTimeout(timer);
  }, [webglReady, stickerDelayMs]);

  // Apply resting cover peek (e.g. 22% slightly cracked open on section entry)
  useEffect(() => {
    if (!webglReady) return;
    apiRef.current?.setRestPeek(restPeek);
  }, [webglReady, restPeek]);

  // Apply gentle upward levitation toward viewer
  useEffect(() => {
    if (!webglReady) return;
    apiRef.current?.setLevitate(levitate);
  }, [webglReady, levitate]);

  // React to pointer anywhere inside the surrounding About section (tilt + light + shadow)
  useEffect(() => {
    if (!webglReady || !hasFinePointer || !sectionRef?.current) return;
    const el = sectionRef.current;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || isOpenOrActive) return;
      apiRef.current?.ambientHover({ x: e.clientX, y: e.clientY });
    };
    const onLeave = () => {
      apiRef.current?.ambientHover(null);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [webglReady, hasFinePointer, sectionRef]);

  // Lock page scroll & pause Lenis while journal is open (without mutating body.position, preventing scroll jump)
  useEffect(() => {
    if (!isOpenOrActive) return;
    const lenis = getLenisInstance();
    const savedScrollY = window.scrollY;
    lenis?.stop();

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    const preventTouch = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    const preventWheel = (e: WheelEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    document.addEventListener('touchmove', preventTouch, { passive: false });
    document.addEventListener('wheel', preventWheel, { passive: false });

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
      document.removeEventListener('touchmove', preventTouch);
      document.removeEventListener('wheel', preventWheel);
      if (Math.abs(window.scrollY - savedScrollY) > 4) {
        window.scrollTo({ top: savedScrollY, behavior: 'instant' as ScrollBehavior });
      }
      if (lenis) {
        if (Math.abs(window.scrollY - savedScrollY) > 4) {
          lenis.scrollTo(savedScrollY, { immediate: true });
        }
        lenis.start();
      }
    };
  }, [isOpenOrActive]);

  const openBook = useCallback(() => {
    onBookClosed?.();
    playBookOpenGentle();
    playBookOpenSpine();
    apiRef.current?.open();
    setStageActive(true);
    setModalOpen(true);
  }, [onBookClosed]);

  const handleTriggerClick = () => {
    if (isOpenOrActive || fallbackMode) return;
    if (!webglReady) {
      setPendingOpen(true);
      return;
    }
    openBook();
  };

  useEffect(() => {
    if (pendingOpen && webglReady) {
      setPendingOpen(false);
      openBook();
    }
  }, [pendingOpen, webglReady, openBook]);

  const closeBook = useCallback(async () => {
    if (!modalOpen || closingLockRef.current) return;
    closingLockRef.current = true;
    setClosingControls(true);
    const finished = await apiRef.current?.close(() => {
      setModalOpen(false);
    });
    closingLockRef.current = false;
    setClosingControls(false);
    if (finished !== false) {
      setStageActive(false);
      setModalOpen(false);
      onBookClosed?.();
    }
  }, [modalOpen, onBookClosed]);

  const handleReopen = useCallback(() => {
    closingLockRef.current = false;
    setClosingControls(false);
    setModalOpen(true);
  }, []);

  const handleHotspot = useCallback(
    async (hotspot: BookHotspot) => {
      if (hotspot.action === 'copy-email') {
        try {
          await navigator.clipboard.writeText(emailToCopy);
          onEmailCopied?.(emailToCopy);
          setCopiedToast(true);
          if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
          copiedTimerRef.current = setTimeout(() => setCopiedToast(false), 1800);
        } catch {
          // Clipboard permission denied
        }
      } else if (hotspot.href) {
        openExternalLinkSafely(hotspot.href);
      }
    },
    [emailToCopy, onEmailCopied],
  );

  const stepPage = useCallback((dir: 1 | -1) => {
    if (dir === 1) apiRef.current?.flipNext();
    else apiRef.current?.flipPrev();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!modalOpen) return;
      if (e.key === 'Escape') {
        flashKey('close');
        closeBook();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        flashKey('next');
        stepPage(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flashKey('previous');
        stepPage(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, stepPage, closeBook, flashKey]);

  const visible = webglReady || fallbackMode;

  const portal = mounted
    ? createPortal(
        <>
          {modalOpen && (
            <>
              {/* Blurred dark backdrop */}
              <div
                data-lenis-prevent=""
                className="fixed inset-0 z-[9998] h-[100dvh] w-full touch-none overscroll-none bg-black/58 backdrop-blur-md transition-opacity duration-300"
                onClick={closeBook}
              />

              {/* Floating Apple-style Frosted Glass Toolbar */}
              {!closingControls && (
                <div
                  data-journal-controls=""
                  role="toolbar"
                  aria-label="Journal controls"
                  className="fixed left-1/2 top-5 z-[10000] inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/14 bg-[#1c1c1e]/82 p-1 text-white/90 shadow-[0_12px_34px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:top-6"
                >
                  <button
                    type="button"
                    aria-label="Previous page"
                    title="Previous page (←)"
                    onClick={() => {
                      playTick();
                      stepPage(-1);
                    }}
                    className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white/12 hover:text-white active:scale-[0.93] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
                      pressedKey === 'previous' ? 'scale-[0.93] bg-white/18 text-white' : ''
                    }`}
                  >
                    <ChevronLeft size={18} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next page"
                    title="Next page (→)"
                    onClick={() => {
                      playTick();
                      stepPage(1);
                    }}
                    className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white/12 hover:text-white active:scale-[0.93] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
                      pressedKey === 'next' ? 'scale-[0.93] bg-white/18 text-white' : ''
                    }`}
                  >
                    <ChevronRight size={18} strokeWidth={1.9} aria-hidden="true" />
                  </button>

                  <span
                    aria-hidden="true"
                    className="mx-0.5 h-4 w-px bg-white/16"
                  />

                  <button
                    type="button"
                    aria-label="Close journal"
                    title="Close (Esc)"
                    onClick={() => {
                      playTick();
                      closeBook();
                    }}
                    className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/85 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white/14 hover:text-white active:scale-[0.93] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
                      pressedKey === 'close' ? 'scale-[0.93] bg-white/20 text-white' : ''
                    }`}
                  >
                    <X size={17} strokeWidth={1.95} aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Toast notification for email copy hotspot */}
              {copiedToast && (
                <div
                  role="status"
                  className="pointer-events-none fixed bottom-10 left-1/2 z-[10000] -translate-x-1/2 rounded-full border border-white/14 bg-[#1c1c1e]/85 px-4 py-2 text-[12.5px] font-medium tracking-[-0.01em] text-white/95 shadow-[0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-xl"
                >
                  Email copied ({emailToCopy})
                </div>
              )}
            </>
          )}

          {!fallbackMode && (
            <BookStage
              apiRef={apiRef}
              restHostRef={restHostRef}
              restWidth={collapsedWidth}
              active={stageActive}
              sidesSpread={sidesSpread}
              sidesSingle={sidesSingle}
              backCover={backCover}
              coverBare={coverBare}
              coverSticker={coverSticker}
              hotspots={hotspots}
              pageWidth={pageWidth}
              pageHeight={pageHeight}
              glossAlpha={glossAlpha}
              onReady={() => {
                setWebglReady(true);
                onBookReady?.();
              }}
              onError={handleEngineError}
              onDismiss={closeBook}
              onReopen={handleReopen}
              onHotspot={handleHotspot}
            />
          )}
        </>,
        document.body,
      )
    : null;

  return (
    <>
      {portal}
      <div
        className="relative transition-[opacity,transform] duration-200 ease-out"
        style={{
          width: collapsedWidth,
          height: collapsedHeight,
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1)' : 'scale(0.95)',
        }}
      >
        {fallbackMode ? (
          <div className="relative -ml-2 h-full w-full rotate-3 overflow-hidden rounded-l-sm rounded-r-lg shadow-[0_8px_18px_rgba(0,0,0,0.22),0_22px_42px_-8px_rgba(0,0,0,0.28)]">
            <img src={coverBare} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <img
              src={coverSticker.src}
              alt={stickerAlt}
              className="absolute left-1/2 top-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2 rotate-3 object-contain"
            />
          </div>
        ) : (
          <div
            role="button"
            aria-label="Open interactive 3D journal"
            tabIndex={isOpenOrActive ? -1 : 0}
            className="relative cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--apple-focus-ring)]"
            style={{
              width: collapsedWidth,
              height: collapsedHeight,
              borderRadius: 12,
              transform: 'rotate(3deg)',
            }}
            onClick={handleTriggerClick}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && hasFinePointer) {
                apiRef.current?.hover({ x: e.clientX, y: e.clientY });
              }
            }}
            onPointerLeave={() => apiRef.current?.hover(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTriggerClick();
              }
            }}
          />
        )}

        {/* WebGL rest canvas mount point (generous room for 1.11× elevated book + separated lifted shadow) */}
        <div
          ref={restHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            top: -165,
            bottom: -195,
            left: -185,
            right: -195,
            visibility: webglReady ? 'visible' : 'hidden',
          }}
        />
      </div>
    </>
  );
}
