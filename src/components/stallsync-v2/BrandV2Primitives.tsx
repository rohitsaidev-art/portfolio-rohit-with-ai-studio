import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import type { BrandVisualAsset } from '../../data/stallsyncBrandV2';
import { prefersReducedMotion } from '../../utils/scroll';
import { playTap } from '../../utils/soundEngine';
import { LikeButton } from '../LikeButton';

/**
 * Safely renders prose strings containing `**bold takeaway**` spans without raw HTML.
 */
export function RichEditorialText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong
              key={idx}
              className="font-semibold text-[var(--apple-label-primary)]"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

interface EditorialPlaceholderBoxProps {
  label: string;
  children: React.ReactNode;
}

/**
 * Quiet editorial note identifying future collateral slots without broken placeholders.
 */
export function EditorialPlaceholderNote({
  label,
  children,
}: EditorialPlaceholderBoxProps) {
  return (
    <div className="rounded-[12px] border border-dashed border-[var(--apple-separator)] px-5 py-4 text-[13.5px] leading-[1.55] text-[var(--apple-label-secondary)]">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--apple-label-tertiary)]">
        {label}
      </p>
      <p>{children}</p>
    </div>
  );
}

interface BrandRevealPlateProps {
  asset: BrandVisualAsset;
  overrideSrc?: string;
  onInspect: () => void;
  likeProjectSlug: string;
  className?: string;
  aspectClassName?: string;
  imageClassName?: string;
  /** Corner radius in pixels (default 6) */
  radiusPx?: number;
  /** Whether to show image caption tags on hover / mobile */
  showHoverTags?: boolean;
  /** Retained for API compatibility */
  clipReveal?: boolean;
  /** Stagger index (60-90ms increments per related plate) */
  staggerIndex?: number;
  /** Priority hero plate renders immediately without scroll-wait */
  priority?: boolean;
}

export function BrandRevealPlate({
  asset,
  overrideSrc,
  onInspect,
  likeProjectSlug,
  className = '',
  aspectClassName = '',
  imageClassName = 'block h-auto w-full',
  radiusPx = 6,
  showHoverTags = true,
  staggerIndex = 0,
  priority = false,
}: BrandRevealPlateProps) {
  const reduced = prefersReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [shouldFetch, setShouldFetch] = useState<boolean>(() => priority || reduced);
  const [isInView, setIsInView] = useState<boolean>(() => priority || reduced);
  const [isDecoded, setIsDecoded] = useState<boolean>(() => priority || reduced);

  // Pre-fetch image when within 700px of viewport so decoding completes before the wipe begins
  useEffect(() => {
    if (priority || reduced || shouldFetch) return;
    const node = containerRef.current;
    if (!node) return;

    const prefetchObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldFetch(true);
          prefetchObserver.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );

    prefetchObserver.observe(node);
    return () => prefetchObserver.disconnect();
  }, [priority, reduced, shouldFetch]);

  // Trigger GPU clip-path + scale wipe once plate enters viewport
  useEffect(() => {
    if (priority || reduced || isInView) return;
    const node = containerRef.current;
    if (!node) return;

    const viewObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsInView(true);
          viewObserver.disconnect();
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.06 },
    );

    viewObserver.observe(node);
    return () => viewObserver.disconnect();
  }, [priority, reduced, isInView]);

  useEffect(() => {
    if (priority || reduced || isDecoded) return;
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      if (typeof el.decode === 'function') {
        el.decode()
          .then(() => setIsDecoded(true))
          .catch(() => setIsDecoded(true));
      } else {
        setIsDecoded(true);
      }
    }
  }, [priority, reduced, isDecoded, shouldFetch]);

  const handleImageLoad = () => {
    if (isDecoded) return;
    const el = imgRef.current;
    if (el && typeof el.decode === 'function') {
      el.decode()
        .then(() => setIsDecoded(true))
        .catch(() => setIsDecoded(true));
    } else {
      setIsDecoded(true);
    }
  };

  const isRevealed = reduced || priority || (isInView && isDecoded);
  const delayMs = priority || reduced ? 0 : Math.min(staggerIndex * 70, 210);

  return (
    <figure ref={containerRef} className={`min-w-0 ${className}`}>
      {/* Transparent outer reservation wrapper: zero colored block behind the wipe */}
      <div
        style={{
          borderRadius: `${radiusPx}px`,
          aspectRatio: aspectClassName ? undefined : `${asset.width} / ${asset.height}`,
        }}
        className={`group relative overflow-hidden ${aspectClassName ? 'h-full' : ''}`}
      >
        <button
          type="button"
          onClick={() => {
            playTap();
            onInspect();
          }}
          aria-label={asset.ariaLabel}
          data-revealed={isRevealed ? 'true' : 'false'}
          data-priority={priority || reduced ? 'true' : 'false'}
          style={
            {
              '--v2-radius': `${radiusPx}px`,
              '--v2-delay': `${delayMs}ms`,
              borderRadius: `${radiusPx}px`,
              ...(asset.bgTone ? { backgroundColor: asset.bgTone } : {}),
            } as React.CSSProperties
          }
          className={`v2-lily-frame cursor-magnifier group relative block w-full overflow-hidden text-left ring-1 ring-inset ring-black/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] dark:ring-white/[0.07] ${
            aspectClassName ? `h-full ${aspectClassName}` : 'h-full'
          }`}
        >
          <img
            ref={imgRef}
            src={overrideSrc ?? asset.src}
            alt={asset.alt}
            width={asset.width}
            height={asset.height}
            loading={priority || shouldFetch ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            referrerPolicy="no-referrer"
            onLoad={handleImageLoad}
            className={`v2-lily-media ${imageClassName}`}
          />

          {/* Top-right magnify indicator */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.16] bg-black/45 text-white/90 opacity-0 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] -translate-y-1 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100 print:hidden"
          >
            <ZoomIn size={13.5} strokeWidth={1.75} />
          </span>

          {/* Concise 2-4 word desktop hover caption matching LikeButton baseline */}
          {showHoverTags && (
            <span
              style={{ backgroundColor: 'rgba(18, 18, 20, 0.7)' }}
              className="pointer-events-none absolute bottom-3 left-3 hidden min-h-[34px] max-w-[calc(100%-6.25rem)] items-center rounded-full px-3.5 py-1.5 text-[12px] font-medium leading-[1.2] tracking-[-0.005em] text-white opacity-0 backdrop-blur-md transition-opacity duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:inline-flex sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 print:hidden"
            >
              {asset.caption}
            </span>
          )}
        </button>

        <div
          className={`transition-opacity duration-300 print:hidden ${
            isRevealed ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <LikeButton
            id={`media:${likeProjectSlug}:${asset.id}`}
            variant="overlay"
            ariaLabel={`Like ${asset.caption}`}
            className="absolute bottom-3 right-3 z-10"
          />
        </div>
      </div>

      {/* Quiet caption visible on touch screens where hover isn't available */}
      {showHoverTags && (
        <figcaption className="mt-1.5 text-[11.5px] font-normal leading-[1.35] text-[var(--apple-label-tertiary)] sm:hidden">
          {asset.caption}
        </figcaption>
      )}
    </figure>
  );
}

interface CampaignCarouselProps {
  slides: BrandVisualAsset[];
  onInspect: (assetId: string) => void;
  likeProjectSlug?: string;
  radiusPx: number;
}

/**
 * Editorial 16:9 photography carousel pairing hero campaign scenes cleanly.
 */
export function CampaignCarousel({
  slides,
  onInspect,
  likeProjectSlug,
  radiusPx,
}: CampaignCarouselProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = slides[activeIdx] ?? slides[0];
  if (!current) return null;

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % slides.length);
  };

  return (
    <figure className="group">
      <div
        className="v2-lily-frame relative aspect-[16/9] overflow-hidden"
        data-revealed="true"
        style={
          {
            '--v2-radius': `${radiusPx}px`,
            borderRadius: `${radiusPx}px`,
            backgroundColor: current.bgTone ?? '#f6f2e8',
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          onClick={() => onInspect(current.id)}
          aria-label={current.ariaLabel}
          className="group/btn relative block h-full w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2"
        >
          {slides.map((slide, idx) => (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              width={slide.width}
              height={slide.height}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 block h-full w-full object-cover transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                idx === activeIdx ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
          ))}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100"
          >
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </button>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous campaign slide"
              className="absolute left-3 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-black/75 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next campaign slide"
              className="absolute right-3 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-black/75 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <div
              role="tablist"
              aria-label="Campaign slides"
              className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-sm"
            >
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIdx}
                  aria-label={`Show ${slide.caption}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIdx
                      ? 'w-4 bg-white'
                      : 'w-1.5 bg-white/55 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {likeProjectSlug && (
          <div className="pointer-events-auto absolute bottom-3 right-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100 print:hidden">
            <LikeButton
              id={`media:${likeProjectSlug}:${current.id}`}
              variant="overlay"
              ariaLabel={`Like ${current.caption}`}
            />
          </div>
        )}
      </div>
    </figure>
  );
}

const BLUR_STEPS = [0.195, 0.39, 0.78, 1.5625, 3.125, 6.25, 12.5, 25].map(
  (blur, index) => {
    const start = index * 12.5;
    return {
      blur: `${blur}px`,
      mask: `linear-gradient(to bottom, rgba(0, 0, 0, 0) ${start}%, rgba(0, 0, 0, 1) ${
        start + 12.5
      }%, rgba(0, 0, 0, 1) ${start + 25}%, rgba(0, 0, 0, 0) ${start + 37.5}%)`,
    };
  },
);

/**
 * Progressive bottom-of-viewport blur fade matching Eric Sin's .nav-fader.
 * Uses 8 stepped backdrop-blur layers across 80px with no opaque tint overlay.
 */
export function BottomViewportFade() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const syncVisibility = () => {
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      setVisible(!atBottom);
    };

    syncVisibility();
    window.addEventListener('scroll', syncVisibility, { passive: true });
    window.addEventListener('resize', syncVisibility, { passive: true });
    const resizeObserver = new ResizeObserver(syncVisibility);
    resizeObserver.observe(document.documentElement);

    return () => {
      window.removeEventListener('scroll', syncVisibility);
      window.removeEventListener('resize', syncVisibility);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[80px] transition-opacity duration-200 ease-out print:hidden ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {BLUR_STEPS.map((layer) => (
        <div
          key={layer.blur}
          style={{
            backdropFilter: `blur(${layer.blur})`,
            WebkitBackdropFilter: `blur(${layer.blur})`,
            maskImage: layer.mask,
            WebkitMaskImage: layer.mask,
          }}
          className="absolute inset-0"
        />
      ))}
    </div>
  );
}
