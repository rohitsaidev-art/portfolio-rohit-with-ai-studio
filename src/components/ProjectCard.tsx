import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { CaseStudyProject } from '../data/projects';
import { EASE_APPLE, VIEWPORT_REVEAL } from '../utils/motion';
import { useCardRadius } from '../utils/cardRadius';
import { playCardClick } from '../utils/soundEngine';

export type ProjectCardVariant = 'featured' | 'standard' | 'wide' | 'rail';
export type ProjectCardDensity = 'compact' | 'comfortable';
export type ProjectCardLayoutVersion = 'v1' | 'v2';

interface ProjectCardProps {
  project: CaseStudyProject;
  onNavigate: (path: string) => void;
  variant?: ProjectCardVariant;
  layoutVersion?: ProjectCardLayoutVersion;
  index?: number;
  mediaClassName?: string;
  cardClassName?: string;
  showcaseScale?: boolean;
  density?: ProjectCardDensity;
  isClone?: boolean;
  disableScrollReveal?: boolean;
  eagerImage?: boolean;
}

const IMAGE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  stallsync: { width: 1376, height: 768 },
  mycroharvest: { width: 1376, height: 768 },
  'kanso-roastery': { width: 1376, height: 768 },
};

function normalizeCardLabel(label: string): string {
  const trimmed = label.trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'website' || lower === 'web design') return 'Web';
  if (lower === 'branding' || lower === 'brand identity') return 'Brand';
  return trimmed;
}

function resolveCardChips(project: CaseStudyProject, maxCount: number): string[] {
  const categories = project.cardCategories ?? [];
  const industry = project.cardIndustry ?? project.industry;
  const raw =
    categories.length > 0
      ? [...categories, industry]
      : [project.tags[0], industry].filter(Boolean);
  const deduped: string[] = [];
  for (const item of raw) {
    const clean = normalizeCardLabel(item);
    if (clean && !deduped.some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
      deduped.push(clean);
    }
  }
  return deduped.slice(0, maxCount);
}

export function ProjectCard({
  project,
  onNavigate,
  variant = 'standard',
  layoutVersion = 'v1',
  index = 0,
  mediaClassName,
  cardClassName,
  showcaseScale = false,
  density = 'comfortable',
  isClone = false,
  disableScrollReveal = false,
  eagerImage = false,
}: ProjectCardProps) {
  const [imageError, setImageError] = useState(false);
  const [cardRadius] = useCardRadius();
  const dims = IMAGE_DIMENSIONS[project.slug] ?? { width: 1200, height: 896 };

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    playCardClick();
    onNavigate(`/work/${project.slug}`);
  };

  const isCompact = density === 'compact';
  const chipLabels = resolveCardChips(project, 3);
  const isLargeHeroCard =
    variant === 'rail' || variant === 'featured' || variant === 'wide';

  const renderBackdropMedia = (
    eagerOverride?: boolean,
    version: ProjectCardLayoutVersion = 'v1',
  ) => (
    <>
      {!imageError ? (
        <img
          src={project.coverImage}
          alt={isClone ? '' : project.coverAlt}
          width={dims.width}
          height={dims.height}
          decoding="async"
          fetchPriority={!isClone && index === 0 ? 'high' : undefined}
          referrerPolicy="no-referrer"
          loading={eagerOverride || eagerImage || index < 3 ? 'eager' : 'lazy'}
          draggable={false}
          onError={() => setImageError(true)}
          className={`absolute inset-0 h-full w-full scale-[1.01] select-none object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] ${
            project.slug.startsWith('stallsync') ? 'object-[86%_30%]' : 'object-center'
          }`}
        />
      ) : (
        <div className="absolute inset-0 bg-[var(--apple-bg-secondary)]" />
      )}

      {version === 'v2' ? (
        <>
          {/* Seamless top-to-bottom eased scrim protecting top title + 2-line summary */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,12,0.78) 0%, rgba(10,10,12,0.62) 13%, rgba(10,10,12,0.36) 27%, rgba(10,10,12,0.14) 40%, rgba(10,10,12,0.025) 52%, rgba(10,10,12,0) 62%)',
            }}
          />
          {/* Subtle bottom-to-top edge scrim protecting bottom categories + hover arrow while leaving center artwork open */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(10,10,12,0.68) 0%, rgba(10,10,12,0.42) 12%, rgba(10,10,12,0.14) 24%, rgba(10,10,12,0) 38%)',
            }}
          />
        </>
      ) : (
        <>
          {/* Seamless multi-stop eased bottom-to-top fade (zero visible contour edge on bright photography) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: isCompact
                ? 'linear-gradient(180deg, rgba(10,10,12,0) 0%, rgba(10,10,12,0) 24%, rgba(10,10,12,0.015) 36%, rgba(10,10,12,0.05) 48%, rgba(10,10,12,0.13) 60%, rgba(10,10,12,0.28) 72%, rgba(10,10,12,0.48) 84%, rgba(10,10,12,0.68) 94%, rgba(10,10,12,0.78) 100%)'
                : 'linear-gradient(180deg, rgba(10,10,12,0) 0%, rgba(10,10,12,0) 28%, rgba(10,10,12,0.015) 40%, rgba(10,10,12,0.045) 52%, rgba(10,10,12,0.12) 64%, rgba(10,10,12,0.26) 76%, rgba(10,10,12,0.46) 88%, rgba(10,10,12,0.66) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 55% at 20% 96%, rgba(10,10,12,0.22) 0%, rgba(10,10,12,0.08) 52%, rgba(10,10,12,0) 100%)',
            }}
          />
        </>
      )}
    </>
  );

  const renderArrowBadge = (small = false, inline = false) => {
    const iconSize = small ? 16 : 18;
    const positionClasses = inline
      ? small
        ? 'relative shrink-0 h-9 w-9'
        : 'relative shrink-0 h-10 w-10'
      : small
        ? 'absolute right-4 top-4 h-9 w-9'
        : 'absolute right-5 top-5 h-10 w-10 sm:right-6 sm:top-6';

    return (
      <span
        aria-hidden="true"
        className={`project-card-arrow-badge pointer-events-none z-10 inline-flex items-center justify-center overflow-hidden rounded-full bg-white/95 text-[#141416] shadow-[0_2px_6px_rgba(0,0,0,0.06),0_10px_24px_-4px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.05] ${positionClasses}`}
      >
        <span className="relative inline-flex h-full w-full items-center justify-center overflow-hidden">
          <ArrowUpRight
            size={iconSize}
            strokeWidth={2}
            className="project-card-arrow-primary"
          />
          <ArrowUpRight
            size={iconSize}
            strokeWidth={2}
            className="project-card-arrow-secondary absolute"
          />
        </span>
      </span>
    );
  };

  const renderOutlinedChips = (small = false, flushTop = false) => (
    <div
      style={{
        gap: `calc(${small ? 8 : 10}px * var(--work-card-chip-scale, 1))`,
      }}
      className={`flex flex-wrap items-center ${
        flushTop ? '' : small ? 'mt-4' : 'mt-5'
      }`}
    >
      {chipLabels.map((label) => (
        <span
          key={label}
          style={{
            fontSize: `calc(${small ? 11.5 : 12}px * var(--work-card-chip-scale, 1))`,
            paddingLeft: `calc(${small ? 14 : 16}px * var(--work-card-chip-scale, 1))`,
            paddingRight: `calc(${small ? 14 : 16}px * var(--work-card-chip-scale, 1))`,
            paddingTop: `calc(${small ? 7 : 8}px * var(--work-card-chip-scale, 1))`,
            paddingBottom: `calc(${small ? 7 : 8}px * var(--work-card-chip-scale, 1))`,
          }}
          className="inline-flex items-center whitespace-nowrap rounded-full border border-white/46 bg-transparent font-medium uppercase leading-none tracking-[0.075em] text-white/92"
        >
          {label}
        </span>
      ))}
    </div>
  );

  if (variant === 'rail') {
    return (
      <article
        className="relative h-full"
        aria-hidden={isClone ? 'true' : undefined}
      >
        <a
          href={`/work/${project.slug}`}
          onClick={handleClick}
          tabIndex={isClone ? -1 : undefined}
          draggable={false}
          aria-label={`Open ${project.title} case study`}
          className="rail-project-card group relative flex aspect-[16/11] w-full flex-col justify-end overflow-hidden rounded-[22px] bg-[var(--apple-bg-secondary)] shadow-none ring-1 ring-inset ring-white/[0.08] sm:aspect-[16/10] lg:aspect-[16/9.4] lg:max-h-[560px]"
        >
          {renderBackdropMedia(true, 'v1')}
          {renderArrowBadge(false)}

          {/* Foreground editorial overlay */}
          <div className="relative z-10 flex flex-col justify-end gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:p-9">
            <div className="min-w-0 max-w-[520px]">
              <h3 className="font-display text-[26px] font-medium leading-[1.08] tracking-[-0.026em] text-white [text-wrap:balance] sm:text-[32px] lg:text-[36px]">
                {project.title}
              </h3>

              <p className="mt-2 max-w-[46ch] text-[14.5px] font-light leading-[1.34] tracking-[-0.004em] text-white/86 [text-wrap:balance] sm:text-[16px]">
                {project.cardSummary}
              </p>

              {renderOutlinedChips(false)}
            </div>

            {/* Bottom-right translucent editorial note panel */}
            <div className="hidden max-w-[380px] shrink-0 rounded-[18px] border border-white/14 bg-black/52 p-5 backdrop-blur-md lg:block">
              <p className="text-[14px] font-normal leading-[1.56] tracking-[-0.008em] text-white/90 [text-wrap:balance]">
                {project.challenge.highlightStatement}
              </p>
              <p className="mt-3.5 text-[12.5px] font-medium tracking-[-0.006em] text-white/64">
                {project.platform} · {project.year}
              </p>
            </div>
          </div>
        </a>
      </article>
    );
  }

  if (isLargeHeroCard) {
    return (
      <motion.article
        initial={disableScrollReveal ? false : { opacity: 0, y: 16 }}
        whileInView={disableScrollReveal ? undefined : { opacity: 1, y: 0 }}
        viewport={disableScrollReveal ? undefined : VIEWPORT_REVEAL}
        transition={{ duration: 0.56, ease: EASE_APPLE }}
        className="relative"
      >
        <a
          href={`/work/${project.slug}`}
          onClick={handleClick}
          aria-label={`Open ${project.title} case study`}
          className="rail-project-card group relative flex aspect-[16/11] w-full flex-col justify-end overflow-hidden rounded-[22px] bg-[var(--apple-bg-secondary)] shadow-none ring-1 ring-inset ring-white/[0.08] sm:aspect-[16/9.5] lg:max-h-[540px]"
        >
          {renderBackdropMedia(false, 'v1')}
          {renderArrowBadge(false)}

          <div className="relative z-10 flex flex-col justify-end gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:p-9">
            <div className="min-w-0 max-w-[520px]">
              <h3 className="font-display text-[26px] font-medium leading-[1.08] tracking-[-0.026em] text-white [text-wrap:balance] sm:text-[32px] lg:text-[36px]">
                {project.title}
              </h3>

              <p className="mt-2 max-w-[46ch] text-[14.5px] font-light leading-[1.34] tracking-[-0.004em] text-white/86 [text-wrap:balance] sm:text-[16px]">
                {project.cardSummary}
              </p>

              {renderOutlinedChips(false)}
            </div>

            <div className="hidden max-w-[380px] shrink-0 rounded-[18px] border border-white/14 bg-black/52 p-5 backdrop-blur-md lg:block">
              <p className="text-[14px] font-normal leading-[1.56] tracking-[-0.008em] text-white/90 [text-wrap:balance]">
                {project.challenge.highlightStatement}
              </p>
              <p className="mt-3.5 text-[12.5px] font-medium tracking-[-0.006em] text-white/64">
                {project.platform} · {project.year}
              </p>
            </div>
          </div>
        </a>
      </motion.article>
    );
  }

  const isV2 = layoutVersion === 'v2';

  const standardCardContent = isV2 ? (
    <a
      href={`/work/${project.slug}`}
      onClick={handleClick}
      aria-label={`Open ${project.title} case study`}
      data-card-version="v2"
      style={{ borderRadius: `${cardRadius}px` }}
      className={`rail-project-card group relative flex w-full flex-col justify-between overflow-hidden bg-[var(--apple-bg-secondary)] shadow-none ring-1 ring-inset ring-white/[0.08] ${
        mediaClassName ? mediaClassName : 'aspect-[4/4.2]'
      }`}
    >
      {renderBackdropMedia(false, 'v2')}

      {/* V2 Top Header: Project Title + 2-Line Explanation */}
      <div
        className={
          isCompact
            ? 'relative z-10 px-5 pt-5 sm:px-6 sm:pt-6'
            : showcaseScale
              ? 'relative z-10 px-6 pt-6 sm:px-7 sm:pt-7'
              : 'relative z-10 px-5 pt-5 sm:px-6 sm:pt-6'
        }
      >
        <h3
          className={`font-display font-medium leading-[1.1] tracking-[-0.024em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.34)] [text-wrap:balance] ${
            isCompact
              ? 'text-[21px] sm:text-[22.5px]'
              : showcaseScale
                ? 'text-[24px] sm:text-[27px]'
                : 'text-[22px] sm:text-[24px]'
          }`}
        >
          {project.title}
        </h3>

        <p
          className={`font-light leading-[1.34] tracking-[-0.004em] text-white/88 drop-shadow-[0_1px_8px_rgba(0,0,0,0.32)] [text-wrap:balance] ${
            isCompact
              ? 'mt-1.5 max-w-[36ch] text-[13.5px]'
              : showcaseScale
                ? 'mt-2 max-w-[46ch] text-[14.5px] sm:text-[15px]'
                : 'mt-1.5 max-w-[42ch] text-[14px]'
          }`}
        >
          {project.cardSummary}
        </p>
      </div>

      {/* V2 Bottom Bar: Category Chips + Hover Arrow Badge */}
      <div
        className={`relative z-10 flex items-end justify-between gap-3 ${
          isCompact
            ? 'px-5 pb-5 sm:px-6 sm:pb-6'
            : showcaseScale
              ? 'px-6 pb-6 sm:px-7 sm:pb-7'
              : 'px-5 pb-5 sm:px-6 sm:pb-6'
        }`}
      >
        {renderOutlinedChips(isCompact || !showcaseScale, true)}
        {renderArrowBadge(isCompact || !showcaseScale, true)}
      </div>
    </a>
  ) : (
    <a
      href={`/work/${project.slug}`}
      onClick={handleClick}
      aria-label={`Open ${project.title} case study`}
      data-card-version="v1"
      style={{ borderRadius: `${cardRadius}px` }}
      className={`rail-project-card group relative flex w-full flex-col justify-end overflow-hidden bg-[var(--apple-bg-secondary)] shadow-none ring-1 ring-inset ring-white/[0.08] ${
        mediaClassName ? mediaClassName : 'aspect-[4/4.2]'
      }`}
    >
      {renderBackdropMedia(false, 'v1')}
      {renderArrowBadge(isCompact || !showcaseScale)}

      <div
        className={
          isCompact
            ? 'relative z-10 p-5 sm:p-6'
            : showcaseScale
              ? 'relative z-10 p-6 sm:p-7'
              : 'relative z-10 p-5 sm:p-6'
        }
      >
        <h3
          className={`font-display font-medium leading-[1.1] tracking-[-0.024em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.34)] [text-wrap:balance] ${
            isCompact
              ? 'text-[21px] sm:text-[22.5px]'
              : showcaseScale
                ? 'text-[24px] sm:text-[27px]'
                : 'text-[22px] sm:text-[24px]'
          }`}
        >
          {project.title}
        </h3>

        {/* Non-truncated, balanced 2–3 line statement with crisp tight leading */}
        <p
          className={`font-light leading-[1.34] tracking-[-0.004em] text-white/88 drop-shadow-[0_1px_8px_rgba(0,0,0,0.32)] [text-wrap:balance] ${
            isCompact
              ? 'mt-1.5 max-w-[36ch] text-[13.5px]'
              : showcaseScale
                ? 'mt-2 max-w-[46ch] text-[14.5px] sm:text-[15px]'
                : 'mt-1.5 max-w-[42ch] text-[14px]'
          }`}
        >
          {project.cardSummary}
        </p>

        {renderOutlinedChips(isCompact || !showcaseScale)}
      </div>
    </a>
  );

  if (disableScrollReveal) {
    return <article className="relative h-full">{standardCardContent}</article>;
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_REVEAL}
      transition={{
        duration: 0.54,
        delay: Math.min(index * 0.04, 0.12),
        ease: EASE_APPLE,
      }}
      className="relative h-full"
    >
      {standardCardContent}
    </motion.article>
  );
}
