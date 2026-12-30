import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { CaseStudyProject } from '../data/projects';
import {
  renderCaseStudyCardTexture,
  type CardTextureLayout,
} from '../utils/caseStudyCardTexture';
import { playTick } from '../utils/soundEngine';
import { useCardRadius } from '../utils/cardRadius';
import {
  HomeLiquidLensDeck,
  type DeckLiveState,
  type HomeLiquidLensDeckHandle,
} from './HomeLiquidLensDeck';
import { ProjectCard } from './ProjectCard';
import { CursorFollowScope } from './CursorFollowScope';

interface FeaturedWorkRailProps {
  projects: readonly CaseStudyProject[];
  totalCount: number;
  onNavigate: (path: string) => void;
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

const DEFAULT_TESTIMONIAL_OPACITY = 0.27;

function cacheKey(
  slug: string,
  layout: CardTextureLayout,
  testimonialOpacity: number,
): string {
  return `${slug}:${layout}:m2:op${Math.round(testimonialOpacity * 100)}`;
}

function extractLayoutMap(
  projects: readonly CaseStudyProject[],
  cache: Record<string, string>,
  layout: CardTextureLayout,
  testimonialOpacity: number,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const project of projects) {
    const hit = cache[cacheKey(project.slug, layout, testimonialOpacity)];
    if (hit) result[project.slug] = hit;
  }
  return result;
}

function hasAllCached(
  projects: readonly CaseStudyProject[],
  cache: Record<string, string>,
  layout: CardTextureLayout,
  testimonialOpacity: number,
): boolean {
  return (
    projects.length > 0 &&
    projects.every((p) => Boolean(cache[cacheKey(p.slug, layout, testimonialOpacity)]))
  );
}

const HOME_CARD_LAYOUT: CardTextureLayout = 'editorial-split';

/** Equal-topology 6-cubic closed paths for seamless square ↔ play triangle morphing */
const SQUARE_ICON_PATH =
  'M 4.9 3.0 C 7.5 3.0 9.6 3.0 11.1 3.0 C 12.6 3.0 13.0 3.4 13.0 8.0 C 13.0 12.6 12.6 13.0 11.1 13.0 C 9.6 13.0 7.5 13.0 4.9 13.0 C 3.4 13.0 3.0 12.6 3.0 8.0 C 3.0 3.4 3.4 3.0 4.9 3.0 Z';
const PLAY_ICON_PATH =
  'M 5.9 3.4 C 8.2 4.7 10.3 5.9 12.0 6.9 C 13.5 7.7 13.5 8.3 12.0 9.1 C 10.3 10.1 8.2 11.3 5.9 12.6 C 4.5 13.4 4.1 12.8 4.1 11.0 C 4.1 9.0 4.1 7.0 4.1 5.0 C 4.1 3.2 4.5 2.6 5.9 3.4 Z';

function MorphPlayPauseIcon({ isPaused, size = 16 }: { isPaused: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="block overflow-visible"
    >
      <motion.path
        initial={false}
        animate={{ d: isPaused ? PLAY_ICON_PATH : SQUARE_ICON_PATH }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/**
 * Homepage Featured Work showcase.
 * Uses the top-anchored Editorial Split card layout (heading and byline at top-left,
 * placeholder metrics + category chips bottom-left, frosted testimonial bottom-right)
 * so project names remain visible in the initial viewport fold alongside hero imagery.
 */
export function FeaturedWorkRail({
  projects,
  onNavigate,
}: FeaturedWorkRailProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [deckLive, setDeckLive] = useState<DeckLiveState>({
    hoveringStage: false,
    scrollDir: 0,
  });
  const [hoveredControl, setHoveredControl] = useState<'prev' | 'toggle' | 'next' | null>(null);
  const [controlsVersion, setControlsVersion] = useState<'v2' | 'v2b' | 'v2c'>('v2');
  const [radiusExpanded, setRadiusExpanded] = useState(false);
  const [cardRadius, setCardRadius] = useCardRadius();
  const [testimonialOpacity, setTestimonialOpacity] = useState<number>(
    DEFAULT_TESTIMONIAL_OPACITY,
  );
  const [bakedOpacity, setBakedOpacity] = useState<number>(
    DEFAULT_TESTIMONIAL_OPACITY,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBakedOpacity(testimonialOpacity);
    }, 140);
    return () => window.clearTimeout(timer);
  }, [testimonialOpacity]);

  // Live 1:1 visual reflection of carousel state:
  // - Hovering the carousel above pauses auto-glide -> center icon reflects paused/play state
  // - Scrolling/dragging left or right glides the gray overlay box to the matching chevron
  // - When idle, the gray overlay box rests cleanly on the middle Play/Pause button
  const effectivelyPaused = isPaused || deckLive.hoveringStage;
  const activeControlBox: 'prev' | 'toggle' | 'next' =
    hoveredControl ??
    (deckLive.scrollDir === -1 ? 'prev' : deckLive.scrollDir === 1 ? 'next' : 'toggle');

  const [v2TextureMap, setV2TextureMap] = useState<Record<string, string>>(() =>
    extractLayoutMap(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT, DEFAULT_TESTIMONIAL_OPACITY),
  );
  const [hasWebGL2] = useState<boolean>(() => supportsWebGL2());
  const deckControlsRef = useRef<HomeLiquidLensDeckHandle | null>(null);

  // Bake and persistently cache trimmed 16:9 widescreen textures for v2
  useEffect(() => {
    if (!hasWebGL2 || projects.length === 0) return;
    if (hasAllCached(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT, bakedOpacity)) {
      setV2TextureMap(
        extractLayoutMap(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT, bakedOpacity),
      );
      return;
    }

    let cancelled = false;

    Promise.all(
      projects.map(async (project) => {
        const key = cacheKey(project.slug, HOME_CARD_LAYOUT, bakedOpacity);
        if (V2_TEXTURE_CACHE[key]) {
          return [project.slug, V2_TEXTURE_CACHE[key]] as const;
        }
        const v2Url = await renderCaseStudyCardTexture(project, 'widescreen', {
          trimParallaxBleed: true,
          layout: HOME_CARD_LAYOUT,
          testimonialOpacity: bakedOpacity,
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
  }, [projects, hasWebGL2, bakedOpacity]);

  const v2TexturesReady = useMemo(
    () =>
      projects.length > 0 &&
      projects.every((project) => Boolean(v2TextureMap[project.slug])),
    [projects, v2TextureMap],
  );

  const handlePrevCard = useCallback(() => {
    deckControlsRef.current?.prev();
  }, []);

  const handleNextCard = useCallback(() => {
    deckControlsRef.current?.next();
  }, []);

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
          className="mx-auto max-w-[1320px] px-5 sm:px-8"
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
      <HomeLiquidLensDeck
        projects={projects}
        styledTextureMap={v2TextureMap}
        cardLayout={HOME_CARD_LAYOUT}
        texturesReady={v2TexturesReady}
        paused={isPaused}
        controlsRef={deckControlsRef}
        onLiveStateChange={setDeckLive}
        onNavigate={onNavigate}
        onPrefetchCaseStudy={prefetchCaseStudyPage}
      />

      {/* Tactile 1:1 Live-Synced Transport Controls (V4 removed; V1 & V3 moved to archive) */}
      <div className="relative z-20 mx-auto mt-3.5 flex max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div
            role="group"
            aria-label="Showcase playback controls"
            onMouseLeave={() => setHoveredControl(null)}
            className="relative inline-flex items-center gap-1"
          >
            {(
              [
                {
                  id: 'prev' as const,
                  label: 'Previous project',
                  onClick: handlePrevCard,
                  nudgeX: controlsVersion === 'v2c' && deckLive.scrollDir === -1 ? -2 : 0,
                  content: <ChevronLeft size={21} strokeWidth={1.7} aria-hidden="true" />,
                },
                {
                  id: 'toggle' as const,
                  label: effectivelyPaused ? 'Play showcase auto-glide' : 'Pause showcase auto-glide',
                  pressed: isPaused,
                  onClick: handleTogglePlayPause,
                  nudgeX: 0,
                  content: (
                    <MorphPlayPauseIcon
                      isPaused={effectivelyPaused}
                      size={controlsVersion === 'v2b' ? 20 : 18.5}
                    />
                  ),
                },
                {
                  id: 'next' as const,
                  label: 'Next project',
                  onClick: handleNextCard,
                  nudgeX: controlsVersion === 'v2c' && deckLive.scrollDir === 1 ? 2 : 0,
                  content: <ChevronRight size={21} strokeWidth={1.7} aria-hidden="true" />,
                },
              ]
            ).map((btn) => {
              const isActive = activeControlBox === btn.id;
              const pillClass =
                controlsVersion === 'v2b'
                  ? 'rounded-[14px] bg-[var(--apple-bg-secondary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_1px_2px_rgba(0,0,0,0.04)]'
                  : controlsVersion === 'v2c'
                    ? 'rounded-xl bg-[var(--apple-bg-secondary)]/90 ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.08]'
                    : 'rounded-xl bg-[var(--apple-bg-secondary)]';
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={btn.onClick}
                  onMouseEnter={() => setHoveredControl(btn.id)}
                  aria-label={btn.label}
                  aria-pressed={btn.pressed}
                  className={`relative flex cursor-pointer items-center justify-center rounded-xl transition-colors duration-200 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] ${
                    controlsVersion === 'v2b' ? 'h-11 w-11' : 'h-10 w-10'
                  } ${
                    isActive
                      ? 'text-[#52525B] dark:text-[#E5E5EA]'
                      : 'text-[#8A8A92] hover:text-[#52525B] dark:text-[#8E8E93] dark:hover:text-[#D1D1D6]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="showcase-control-active-box"
                      aria-hidden="true"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className={`absolute inset-0 ${pillClass}`}
                    />
                  )}
                  <motion.span
                    animate={{ x: btn.nudgeX }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 flex items-center justify-center"
                  >
                    {btn.content}
                  </motion.span>
                </button>
              );
            })}
          </div>

          {/* Ultra-subtle V2 / V2B / V2C switcher */}
          <div
            role="group"
            aria-label="Playback controls style"
            className="hidden items-center text-[9.5px] opacity-30 transition-opacity duration-200 hover:opacity-85 sm:inline-flex"
          >
            {(
              [
                ['v2', 'V2'],
                ['v2b', 'V2B'],
                ['v2c', 'V2C'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  playTick();
                  setControlsVersion(id);
                }}
                className={`cursor-pointer px-1 py-0.5 font-medium uppercase leading-none tracking-[0.02em] transition-colors ${
                  controlsVersion === id
                    ? 'text-[var(--apple-label-primary)] underline decoration-[var(--apple-label-tertiary)] underline-offset-2'
                    : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Testimonial Glass Opacity + Vestige of Card Radius */}
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Testimonial glass background opacity"
            data-variant-control=""
            className="hidden items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)] opacity-55 transition-opacity hover:opacity-100 sm:inline-flex"
          >
            <span>Glass</span>
            <input
              type="range"
              min={0}
              max={0.85}
              step={0.01}
              value={testimonialOpacity}
              onChange={(e) => setTestimonialOpacity(Number(e.target.value))}
              aria-label="Adjust testimonial glass background opacity"
              className="w-16 cursor-pointer accent-[var(--apple-label-primary)]"
            />
            <span className="w-7 tabular-nums">
              {Math.round(testimonialOpacity * 100)}%
            </span>
          </div>
          <div
            role="group"
            aria-label="Project card corner radius"
            className="hidden items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)] sm:inline-flex"
          >
            {radiusExpanded ? (
              <>
                <input
                  type="range"
                  min={4}
                  max={28}
                  step={2}
                  value={cardRadius}
                  onChange={(e) => setCardRadius(Number(e.target.value))}
                  aria-label="Adjust project card corner radius"
                  className="w-16 cursor-pointer accent-[var(--apple-label-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setRadiusExpanded(false)}
                  className="cursor-pointer tabular-nums opacity-70 hover:opacity-100"
                >
                  {cardRadius}px
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setRadiusExpanded(true)}
                title="Adjust card corner radius"
                className="cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] tabular-nums opacity-35 transition-opacity hover:opacity-85"
              >
                {cardRadius}px
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
