import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { CaseStudyProject } from '../data/projects';
import {
  renderCaseStudyCardTexture,
  type CardTextureLayout,
} from '../utils/caseStudyCardTexture';
import { startCaseStudyTransition } from '../utils/caseStudyTransition';
import { prefersReducedMotion } from '../utils/scroll';
import { playTap, playTick } from '../utils/soundEngine';
import FlexCarousel, {
  type FlexCarouselFocusRect,
  type FlexCarouselItem,
} from './FlexCarousel';
import {
  HomeLiquidLensDeck,
  type HomeLiquidLensDeckHandle,
} from './HomeLiquidLensDeck';
import { ProjectCard } from './ProjectCard';
import { CursorFollowScope } from './CursorFollowScope';

type RailVariant = 'v2' | 'v1';

interface FeaturedWorkRailProps {
  projects: readonly CaseStudyProject[];
  totalCount: number;
  onNavigate: (path: string) => void;
}

/**
 * Exact calibrated FlexCarousel (v1) configuration retained for A/B comparison.
 */
const HOME_FLEX_CAROUSEL_CONFIG = {
  preset: 'arch',
  intro: 'bloom',
  gap: 24,
  radius: 22,
  fit: 'natural',
  lensWidth: 0.95,
  lensHeight: 0.82,
  tilt: 0,
  roundness: 0.45,
  bend: 0.02,
  reach: 0.22,
  curl: 'rise',
  dispersion: 0.8,
  liquid: 0.12,
  squeeze: 0.08,
  followCursor: false,
  focusOnClick: true,
  autoplay: true,
  interval: 4,
  captions: false,
  captureWheel: false,
} as const;

function getResponsiveCardHeight(viewportWidth: number): number {
  if (viewportWidth >= 640) {
    return 0.83;
  }
  return 0.80;
}

function supportsWebGL2(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

let caseStudyPrefetched = false;
function prefetchCaseStudyPage() {
  if (caseStudyPrefetched) return;
  caseStudyPrefetched = true;
  void import('../pages/CaseStudyPage');
}

const V2_TEXTURE_CACHE: Record<string, string> = {};
const V1_TEXTURE_CACHE: Record<string, string> = {};

function cacheKey(slug: string, layout: CardTextureLayout): string {
  return `${slug}:${layout}`;
}

function extractLayoutMap(
  projects: readonly CaseStudyProject[],
  cache: Record<string, string>,
  layout: CardTextureLayout,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const project of projects) {
    const hit = cache[cacheKey(project.slug, layout)];
    if (hit) result[project.slug] = hit;
  }
  return result;
}

function hasAllCached(
  projects: readonly CaseStudyProject[],
  cache: Record<string, string>,
  layout: CardTextureLayout,
): boolean {
  return (
    projects.length > 0 &&
    projects.every((p) => Boolean(cache[cacheKey(p.slug, layout)]))
  );
}

const HOME_CARD_LAYOUT: CardTextureLayout = 'editorial-split';

/**
 * Homepage Featured Work showcase.
 * Uses the top-anchored Editorial Split card layout (heading and byline at top-left,
 * category chips bottom-left, frosted testimonial bottom-right) so project names
 * remain visible in the initial viewport fold alongside hero imagery.
 */
export function FeaturedWorkRail({
  projects,
  onNavigate,
}: FeaturedWorkRailProps) {
  const [variant, setVariant] = useState<RailVariant>('v2');
  const [isPaused, setIsPaused] = useState(false);

  const [v2TextureMap, setV2TextureMap] = useState<Record<string, string>>(() =>
    extractLayoutMap(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT),
  );
  const [v1TextureMap, setV1TextureMap] = useState<Record<string, string>>(() =>
    extractLayoutMap(projects, V1_TEXTURE_CACHE, HOME_CARD_LAYOUT),
  );
  const [hasWebGL2] = useState<boolean>(() => supportsWebGL2());
  const [cardHeight, setCardHeight] = useState<number>(() =>
    getResponsiveCardHeight(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
    ),
  );
  const navigatingRef = useRef(false);
  const deckControlsRef = useRef<HomeLiquidLensDeckHandle | null>(null);
  const v1WrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      const next = getResponsiveCardHeight(window.innerWidth);
      setCardHeight((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Bake and persistently cache trimmed 16:9 widescreen textures for v2
  useEffect(() => {
    if (!hasWebGL2 || projects.length === 0) return;
    if (hasAllCached(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT)) {
      setV2TextureMap(extractLayoutMap(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT));
      return;
    }

    let cancelled = false;

    Promise.all(
      projects.map(async (project) => {
        const key = cacheKey(project.slug, HOME_CARD_LAYOUT);
        if (V2_TEXTURE_CACHE[key]) {
          return [project.slug, V2_TEXTURE_CACHE[key]] as const;
        }
        const v2Url = await renderCaseStudyCardTexture(project, 'widescreen', {
          trimParallaxBleed: true,
          layout: HOME_CARD_LAYOUT,
        });
        V2_TEXTURE_CACHE[key] = v2Url;
        if (!cancelled) {
          setV2TextureMap((prev) =>
            prev[project.slug] === v2Url
              ? prev
              : { ...prev, [project.slug]: v2Url },
          );
        }
        return [project.slug, v2Url] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      const nextV2: Record<string, string> = {};
      entries.forEach(([slug, v2Url]) => {
        nextV2[slug] = v2Url;
      });
      setV2TextureMap(nextV2);
    });

    return () => {
      cancelled = true;
    };
  }, [projects, hasWebGL2]);

  // Bake untrimmed v1 textures only when v1 is selected
  useEffect(() => {
    if (!hasWebGL2 || projects.length === 0 || variant !== 'v1') return;
    if (hasAllCached(projects, V1_TEXTURE_CACHE, HOME_CARD_LAYOUT)) {
      setV1TextureMap(extractLayoutMap(projects, V1_TEXTURE_CACHE, HOME_CARD_LAYOUT));
      return;
    }

    let cancelled = false;

    Promise.all(
      projects.map(async (project) => {
        const key = cacheKey(project.slug, HOME_CARD_LAYOUT);
        if (V1_TEXTURE_CACHE[key]) {
          return [project.slug, V1_TEXTURE_CACHE[key]] as const;
        }
        const v1Url = await renderCaseStudyCardTexture(project, 'widescreen', {
          trimParallaxBleed: false,
          layout: HOME_CARD_LAYOUT,
        });
        V1_TEXTURE_CACHE[key] = v1Url;
        return [project.slug, v1Url] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      const nextV1: Record<string, string> = {};
      entries.forEach(([slug, v1Url]) => {
        nextV1[slug] = v1Url;
      });
      setV1TextureMap(nextV1);
    });

    return () => {
      cancelled = true;
    };
  }, [projects, hasWebGL2, variant]);

  const v2TexturesReady = useMemo(
    () =>
      projects.length > 0 &&
      projects.every((project) => Boolean(v2TextureMap[project.slug])),
    [projects, v2TextureMap],
  );

  const carouselItems: FlexCarouselItem[] = useMemo(
    () =>
      projects.map((project) => ({
        src: v1TextureMap[project.slug] ?? project.coverImage,
        alt: project.coverAlt,
        title: project.title,
        subtitle: `${project.cardIndustry ?? project.industry} · ${project.year}`,
      })),
    [projects, v1TextureMap],
  );

  const handleCardSelect = useCallback(
    (index: number) => {
      const project = projects[index];
      if (!project || navigatingRef.current) return;

      playTap();
      prefetchCaseStudyPage();

      if (prefersReducedMotion()) {
        navigatingRef.current = true;
        onNavigate(`/work/${project.slug}`);
      }
    },
    [projects, onNavigate],
  );

  const handleCardFocusReady = useCallback(
    (index: number, item: FlexCarouselItem, rect: FlexCarouselFocusRect) => {
      const project = projects[index];
      if (!project || navigatingRef.current) return;

      navigatingRef.current = true;
      prefetchCaseStudyPage();

      if (prefersReducedMotion()) {
        onNavigate(`/work/${project.slug}`);
        return;
      }

      const usingTrimmedTexture = Boolean(v2TextureMap[project.slug]);
      startCaseStudyTransition({
        slug: project.slug,
        imageSrc:
          v2TextureMap[project.slug] ||
          item?.src ||
          v1TextureMap[project.slug] ||
          project.coverImage,
        coverImageSrc: project.coverImage,
        title: project.title,
        rect,
        borderRadius: HOME_FLEX_CAROUSEL_CONFIG.radius,
        coverBleedScale: usingTrimmedTexture ? 1.08 : 1,
        onNavigateNow: () => {
          onNavigate(`/work/${project.slug}`);
        },
      });
    },
    [projects, v1TextureMap, v2TextureMap, onNavigate],
  );

  const handleVariantChange = useCallback((next: RailVariant) => {
    setVariant((prev) => {
      if (prev === next) return prev;
      playTick();
      return next;
    });
  }, []);

  const handlePrevCard = useCallback(() => {
    if (variant === 'v2') {
      deckControlsRef.current?.prev();
      return;
    }
    playTick();
    const target = v1WrapperRef.current?.querySelector('.featured-work-carousel');
    target?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
  }, [variant]);

  const handleNextCard = useCallback(() => {
    if (variant === 'v2') {
      deckControlsRef.current?.next();
      return;
    }
    playTick();
    const target = v1WrapperRef.current?.querySelector('.featured-work-carousel');
    target?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
  }, [variant]);

  const handleTogglePlayPause = useCallback(() => {
    playTick();
    setIsPaused((prev) => !prev);
  }, []);

  if (!hasWebGL2) {
    return (
      <section
        id="selected-work"
        aria-label="Selected work"
        className="scroll-mt-[var(--scroll-offset-header)] bg-transparent py-8 sm:py-12"
      >
        <CursorFollowScope
          defaultLabel="View Details"
          className="mx-auto max-w-[1160px] px-5 sm:px-8"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {projects.map((project, index) => (
              <div key={project.slug} data-cursor-target="">
                <ProjectCard
                  project={project}
                  onNavigate={onNavigate}
                  variant="standard"
                  layoutVersion="v2"
                  index={index}
                />
              </div>
            ))}
          </div>
        </CursorFollowScope>
      </section>
    );
  }

  return (
    <section
      id="selected-work"
      aria-label="Selected work"
      onPointerEnter={prefetchCaseStudyPage}
      className="scroll-mt-[var(--scroll-offset-header)] overflow-x-clip bg-transparent pb-10 pt-2 sm:pb-14 sm:pt-4"
    >
      {variant === 'v2' ? (
        <HomeLiquidLensDeck
          projects={projects}
          styledTextureMap={v2TextureMap}
          cardLayout={HOME_CARD_LAYOUT}
          texturesReady={v2TexturesReady}
          paused={isPaused}
          controlsRef={deckControlsRef}
          onNavigate={onNavigate}
          onPrefetchCaseStudy={prefetchCaseStudyPage}
        />
      ) : (
        <CursorFollowScope defaultLabel="View Details" className="w-full">
          <div
            ref={v1WrapperRef}
            data-cursor-target=""
            className="relative h-[315px] w-full sm:h-[520px] lg:h-[690px] xl:h-[810px]"
          >
            <FlexCarousel
              className="featured-work-carousel"
              items={carouselItems}
              preset={HOME_FLEX_CAROUSEL_CONFIG.preset}
              intro={HOME_FLEX_CAROUSEL_CONFIG.intro}
              cardHeight={cardHeight}
              gap={HOME_FLEX_CAROUSEL_CONFIG.gap}
              radius={HOME_FLEX_CAROUSEL_CONFIG.radius}
              fit={HOME_FLEX_CAROUSEL_CONFIG.fit}
              lensWidth={HOME_FLEX_CAROUSEL_CONFIG.lensWidth}
              lensHeight={HOME_FLEX_CAROUSEL_CONFIG.lensHeight}
              tilt={HOME_FLEX_CAROUSEL_CONFIG.tilt}
              roundness={HOME_FLEX_CAROUSEL_CONFIG.roundness}
              bend={HOME_FLEX_CAROUSEL_CONFIG.bend}
              reach={HOME_FLEX_CAROUSEL_CONFIG.reach}
              curl={HOME_FLEX_CAROUSEL_CONFIG.curl}
              dispersion={HOME_FLEX_CAROUSEL_CONFIG.dispersion}
              liquid={HOME_FLEX_CAROUSEL_CONFIG.liquid}
              squeeze={HOME_FLEX_CAROUSEL_CONFIG.squeeze}
              followCursor={HOME_FLEX_CAROUSEL_CONFIG.followCursor}
              focusOnClick={HOME_FLEX_CAROUSEL_CONFIG.focusOnClick}
              autoplay={!isPaused}
              interval={HOME_FLEX_CAROUSEL_CONFIG.interval}
              captions={HOME_FLEX_CAROUSEL_CONFIG.captions}
              captureWheel={HOME_FLEX_CAROUSEL_CONFIG.captureWheel}
              onSelect={handleCardSelect}
              onFocusReady={handleCardFocusReady}
            />
          </div>
        </CursorFollowScope>
      )}

      {/* Tactile Transport Controls (Left) + Quiet Layout & Effect Switchers (Right) */}
      <div
        className={`relative z-20 mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8 ${
          variant === 'v2'
            ? 'mt-3.5'
            : '-mt-1 sm:-mt-6 lg:-mt-8 xl:-mt-10'
        }`}
      >
        {/* Circular Prev / Next / Play-Pause Controls */}
        <div
          role="group"
          aria-label="Showcase playback controls"
          className="inline-flex items-center gap-2"
        >
          <button
            type="button"
            onClick={handlePrevCard}
            aria-label="Previous project"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)]/88 text-[var(--apple-label-primary)] backdrop-blur-md transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-label-tertiary)]/55 hover:bg-[var(--apple-surface-elevated)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)]"
          >
            <ChevronLeft size={16} strokeWidth={1.85} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleNextCard}
            aria-label="Next project"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)]/88 text-[var(--apple-label-primary)] backdrop-blur-md transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-label-tertiary)]/55 hover:bg-[var(--apple-surface-elevated)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)]"
          >
            <ChevronRight size={16} strokeWidth={1.85} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label={isPaused ? 'Play showcase auto-glide' : 'Pause showcase auto-glide'}
            aria-pressed={isPaused}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)]/88 text-[var(--apple-label-primary)] backdrop-blur-md transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-label-tertiary)]/55 hover:bg-[var(--apple-surface-elevated)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)]"
          >
            {isPaused ? (
              <Play
                size={14}
                strokeWidth={1.9}
                className="translate-x-[1px]"
                aria-hidden="true"
              />
            ) : (
              <Pause size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Quiet right-aligned Showcase Effect Switcher (v2 Liquid Lens vs v1 FlexCarousel) */}
        <div className="flex items-center gap-2">
          <div
            role="radiogroup"
            aria-label="Showcase effect variant"
            className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/75 p-[2.5px] opacity-50 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100"
          >
            <button
              type="button"
              role="radio"
              aria-checked={variant === 'v2'}
              aria-label="Liquid Lens showcase (v2)"
              title="Liquid Lens (v2)"
              onClick={() => handleVariantChange('v2')}
              className={`flex h-[20px] w-[25px] cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                variant === 'v2'
                  ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
              }`}
            >
              <svg
                width="12"
                height="9"
                viewBox="0 0 12 9"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="1.25"
                  y1="1.5"
                  x2="1.25"
                  y2="7.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <rect
                  x="3.4"
                  y="1.6"
                  width="5.2"
                  height="5.8"
                  rx="1.2"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <line
                  x1="10.75"
                  y1="1.5"
                  x2="10.75"
                  y2="7.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </svg>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={variant === 'v1'}
              aria-label="Flex Carousel showcase (v1)"
              title="Flex Carousel (v1)"
              onClick={() => handleVariantChange('v1')}
              className={`flex h-[20px] w-[25px] cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                variant === 'v1'
                  ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
              }`}
            >
              <svg
                width="12"
                height="9"
                viewBox="0 0 12 9"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M1.25 6.8C1.25 4.2 3.1 2.2 6 2.2C8.9 2.2 10.75 4.2 10.75 6.8"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx="6" cy="5.8" r="1.15" fill="currentColor" opacity="0.7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
