import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { CaseStudyProject } from '../data/projects';
import {
  renderCaseStudyCardTexture,
  type CardTextureLayout,
} from '../utils/caseStudyCardTexture';
import { playTick } from '../utils/soundEngine';
import {
  HomeLiquidLensDeck,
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
  const [isPaused, setIsPaused] = useState(false);

  const [v2TextureMap, setV2TextureMap] = useState<Record<string, string>>(() =>
    extractLayoutMap(projects, V2_TEXTURE_CACHE, HOME_CARD_LAYOUT),
  );
  const [hasWebGL2] = useState<boolean>(() => supportsWebGL2());
  const deckControlsRef = useRef<HomeLiquidLensDeckHandle | null>(null);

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
        onNavigate={onNavigate}
        onPrefetchCaseStudy={prefetchCaseStudyPage}
      />

      {/* Tactile Transport Controls */}
      <div className="relative z-20 mx-auto mt-3.5 flex max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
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
      </div>
    </section>
  );
}
