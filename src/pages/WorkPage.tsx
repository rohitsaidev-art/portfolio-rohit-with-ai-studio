import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Check from 'kubai-icons-react/line/icons/check';
import ChevronDown from 'kubai-icons-react/line/icons/chevron-down';
import { PROJECTS, type CaseStudyProject } from '../data/projects';
import { ProjectCard } from '../components/ProjectCard';
import { PlayExperimentsGallery } from '../components/PlayExperimentsGallery';
import { CursorFollowScope } from '../components/CursorFollowScope';
import { WarpTextHeading } from '../components/WarpText';
import {
  AnimatedAllWorkIcon,
  AnimatedBrandIdentityIcon,
  AnimatedExperimentsIcon,
  AnimatedSaasAppIcon,
  AnimatedSortIcon,
  AnimatedWebDesignIcon,
} from '../components/icons/AnimatedLucide';
import {
  queryProjects,
  type ProjectFilter,
  type ProjectSort,
} from '../utils/portfolio';
import { EASE_APPLE, EASE_EXIT } from '../utils/motion';
import { playTick } from '../utils/soundEngine';
import { useCardRadius } from '../utils/cardRadius';

interface WorkPageProps {
  onNavigate: (path: string) => void;
}

type WorkPageFilter = ProjectFilter | 'experiments';

interface FilterOption {
  id: WorkPageFilter;
  label: string;
  Icon: React.ComponentType<{
    size?: number;
    active?: boolean;
    strokeWidth?: number;
    className?: string;
  }>;
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All Work', Icon: AnimatedAllWorkIcon },
  { id: 'saas', label: 'SaaS', Icon: AnimatedSaasAppIcon },
  // Hidden for now — restore when Mobile category has dedicated case studies
  // { id: 'mobile-app', label: 'Mobile', Icon: AnimatedMobileAppIcon },
  { id: 'web-design', label: 'Web', Icon: AnimatedWebDesignIcon },
  { id: 'brand-identity', label: 'Brand', Icon: AnimatedBrandIdentityIcon },
  { id: 'experiments', label: 'Experiments', Icon: AnimatedExperimentsIcon },
];

const SORT_OPTIONS: { id: ProjectSort; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'alphabetical', label: 'A to Z' },
];

export function WorkPage({ onNavigate }: WorkPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [showWorkHeading, setShowWorkHeading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<WorkPageFilter>('all');
  const [hoveredFilter, setHoveredFilter] = useState<WorkPageFilter | null>(null);
  const [sortBy, setSortBy] = useState<ProjectSort>('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const [cardRadius, setCardRadius] = useCardRadius();
  const [chipScale, setChipScale] = useState<number>(0.9);
  const [cardChipScale, setCardChipScale] = useState<number>(0.8);

  const filterListRef = useRef<HTMLDivElement | null>(null);
  const filterButtonRefs = useRef<Partial<Record<WorkPageFilter, HTMLButtonElement | null>>>({});
  const stickyAnchorRef = useRef<HTMLDivElement | null>(null);
  const [isFilterBarStuck, setIsFilterBarStuck] = useState(false);
  const [pillRect, setPillRect] = useState<{
    left: number;
    width: number;
    ready: boolean;
    animate: boolean;
  }>({ left: 0, width: 0, ready: false, animate: false });
  const hasMeasuredRef = useRef(false);
  const hasInteractedRef = useRef(false);

  const pillTargetFilter: WorkPageFilter = hoveredFilter ?? activeFilter;

  const sortContainerRef = useRef<HTMLDivElement | null>(null);
  const sortTriggerRef = useRef<HTMLButtonElement | null>(null);

  const measureActivePill = useCallback(
    (animateSlide: boolean) => {
      const btn = filterButtonRefs.current[pillTargetFilter];
      if (!btn) return;
      setPillRect({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
        animate: animateSlide && !prefersReducedMotion,
      });
    },
    [pillTargetFilter, prefersReducedMotion],
  );

  useLayoutEffect(() => {
    measureActivePill(hasMeasuredRef.current);
    hasMeasuredRef.current = true;
  }, [measureActivePill, chipScale]);

  useEffect(() => {
    const container = filterListRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      measureActivePill(false);
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [measureActivePill]);

  useEffect(() => {
    if (!sortOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        sortContainerRef.current &&
        !sortContainerRef.current.contains(event.target as Node)
      ) {
        setSortOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSortOpen(false);
        sortTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sortOpen]);

  const isFineHoverPointer = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleFilterEnter = (
    event: React.PointerEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>,
    id: WorkPageFilter,
  ) => {
    if ('pointerType' in event && !isFineHoverPointer()) return;
    setHoveredFilter(id);
  };

  const handleFilterBarLeave = () => {
    setHoveredFilter(null);
  };

  const workArchiveProjects = useMemo(() => {
    const brandStudy = PROJECTS.find((p) => p.slug === 'stallsync-brand');
    if (!brandStudy) return PROJECTS;
    const brandV2Card: CaseStudyProject = {
      ...brandStudy,
      slug: 'stallsync-brand-v2',
      title: 'StallSync Brand V2',
      tagline:
        'Art-directed brand identity case study pairing daylight photography, geometric mark craft, and tactile collateral.',
      caseStudyByline:
        'Visual identity and brand system for StallSync — art-directed editorial case study.',
      coverImage: '/src/assets/images/stallsync-bring-to-life.jpg',
      coverAlt:
        'Event organizer smiling alongside a stall owner surrounded by woven goods under canopy sunlight with the tagline Bring your market to life',
      coverCaption: 'Brand identity V2',
      cardCategories: ['Brand'],
      tags: ['Brand'],
      category: 'Brand Identity',
      filterGroup: 'brand-identity',
    };
    const brandIndex = PROJECTS.findIndex((p) => p.slug === 'stallsync-brand');
    return [
      ...PROJECTS.slice(0, brandIndex + 1),
      brandV2Card,
      ...PROJECTS.slice(brandIndex + 1),
    ];
  }, []);

  const visibleProjects = useMemo(
    () =>
      activeFilter === 'experiments'
        ? []
        : queryProjects(workArchiveProjects, {
            filter: activeFilter,
            searchQuery: '',
            sort: sortBy,
          }),
    [activeFilter, sortBy, workArchiveProjects],
  );

  const activeFilterLabel =
    FILTER_OPTIONS.find((opt) => opt.id === activeFilter)?.label ?? 'All Work';
  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label ?? 'Featured';

  useEffect(() => {
    const updateStuck = () => {
      const anchor = stickyAnchorRef.current;
      if (!anchor) return;
      const top = anchor.getBoundingClientRect().top;
      setIsFilterBarStuck(top <= 64.5);
    };
    updateStuck();
    window.addEventListener('scroll', updateStuck, { passive: true });
    window.addEventListener('resize', updateStuck, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateStuck);
      window.removeEventListener('resize', updateStuck);
    };
  }, []);

  const handleSelectFilter = (nextFilter: WorkPageFilter) => {
    if (activeFilter === nextFilter) return;
    hasInteractedRef.current = true;
    playTick();
    setActiveFilter(nextFilter);

    // If scrolled past the filter bar, return smoothly to the top of the filtered grid
    // while keeping both stacked navbars cleanly aligned at the top of the viewport.
    const anchor = stickyAnchorRef.current;
    if (anchor) {
      const anchorDocTop = anchor.getBoundingClientRect().top + window.scrollY;
      const targetScrollTop = Math.max(0, anchorDocTop - 64);
      if (window.scrollY > targetScrollTop + 2) {
        window.scrollTo({
          top: targetScrollTop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    }
  };

  const handleSelectSort = (nextSort: ProjectSort) => {
    if (sortBy !== nextSort) {
      hasInteractedRef.current = true;
      playTick();
      setSortBy(nextSort);
    }
    setSortOpen(false);
  };

  const handleResetFilters = () => {
    hasInteractedRef.current = true;
    playTick();
    setActiveFilter('all');
    setSortBy('featured');
    setSortOpen(false);
  };

  return (
    <div className="bg-transparent">
      {/* Work Index Header — quieter scale & weight with subtle visibility toggle */}
      <header className="mx-auto flex max-w-[1320px] items-center justify-between px-5 pb-3 pt-9 sm:px-8 sm:pb-4 sm:pt-12">
        <div className="min-h-[34px] flex items-center">
          {showWorkHeading && (
            <WarpTextHeading
              text="Work"
              className="font-[var(--font-sf-display)] text-[26px] font-medium tracking-[-0.024em] text-[var(--apple-label-primary)] sm:text-[30px]"
            />
          )}
        </div>
        <button
          type="button"
          data-variant-control=""
          onClick={() => {
            playTick();
            setShowWorkHeading((prev) => !prev);
          }}
          aria-pressed={showWorkHeading}
          title="Toggle Work heading visibility"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg)]/80 px-2.5 py-1 text-[11px] font-medium tracking-[-0.01em] text-[var(--apple-label-tertiary)] transition-colors hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-secondary)]"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              showWorkHeading ? 'bg-[var(--apple-label-primary)]' : 'bg-[var(--apple-label-quaternary)]'
            }`}
            aria-hidden="true"
          />
          <span>Heading {showWorkHeading ? 'On' : 'Off'}</span>
        </button>
      </header>

      {/* Complete Filterable & Sortable 3-Column Archive */}
      <section
        aria-label="Project archive"
        className="bg-transparent pb-16 pt-1 sm:pb-24 sm:pt-2"
      >
        {/* Zero-height anchor to detect stuck state and scroll target on filter change */}
        <div ref={stickyAnchorRef} aria-hidden="true" className="h-0 w-full" />

        {/* Sticky Filter & Sort Bar aligned cleanly underneath the 64px navbar */}
        <div
          className={`sticky top-[64px] z-30 w-full bg-[var(--apple-bg)] transition-[border-color] duration-200 print:static ${
            isFilterBarStuck
              ? 'border-b border-[var(--apple-separator-subtle)]'
              : 'border-b border-transparent'
          }`}
        >
          <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-3 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            {/* High-Legibility Category Filter Row with Gliding Hover Pill + Calm Active Pill */}
            <div className="max-w-full overflow-x-auto py-1">
              <div
                ref={filterListRef}
                role="group"
                aria-label="Filter projects by category"
                onPointerLeave={handleFilterBarLeave}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    handleFilterBarLeave();
                  }
                }}
                className="relative inline-flex w-max items-center gap-1 bg-transparent p-0 sm:gap-1.5"
              >
                {/* Single unified gliding pill: moves smoothly between active and hovered chip */}
                {pillRect.ready && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-[1] rounded-full border-0 bg-[#E8E8ED] shadow-none dark:bg-white/[0.13]"
                    initial={false}
                    animate={{
                      x: pillRect.left,
                      width: pillRect.width,
                    }}
                    transition={
                      pillRect.animate
                        ? {
                            duration: 0.34,
                            ease: EASE_APPLE,
                          }
                        : { duration: 0 }
                    }
                  />
                )}

                {FILTER_OPTIONS.map((option) => {
                  const isSelected = activeFilter === option.id;
                  const isHovered = hoveredFilter === option.id;
                  const isPillUnder = pillTargetFilter === option.id;
                  const CategoryIcon = option.Icon;
                  return (
                    <button
                      key={option.id}
                      ref={(el) => {
                        filterButtonRefs.current[option.id] = el;
                      }}
                      type="button"
                      aria-pressed={isSelected}
                      onPointerEnter={(e) => handleFilterEnter(e, option.id)}
                      onFocus={(e) => handleFilterEnter(e, option.id)}
                      onClick={() => handleSelectFilter(option.id)}
                      style={{
                        fontSize: `${(15 * chipScale).toFixed(1)}px`,
                        paddingLeft: `${Math.round(18 * chipScale)}px`,
                        paddingRight: `${Math.round(18 * chipScale)}px`,
                        minHeight: `${Math.round(42 * chipScale)}px`,
                      }}
                      className={`relative z-10 inline-flex cursor-pointer select-none items-center justify-center rounded-full bg-transparent font-medium tracking-[-0.014em] transition-[color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-label-primary)] ${
                        isPillUnder || isSelected
                          ? 'text-[var(--apple-label-primary)]'
                          : 'text-[#52525B] dark:text-[#B4B4BC]'
                      }`}
                    >
                      <span
                        style={{ gap: `${(6 * chipScale).toFixed(1)}px` }}
                        className="inline-flex items-center whitespace-nowrap"
                      >
                        <CategoryIcon
                          size={Math.round(19 * chipScale)}
                          strokeWidth={1.7}
                          active={isHovered}
                          className={`shrink-0 transition-colors duration-250 ${
                            isPillUnder || isSelected
                              ? 'text-[var(--apple-label-primary)]'
                              : 'text-[#52525B] dark:text-[#B4B4BC]'
                          }`}
                        />
                        <span>{option.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Card Radius + Clean Origin-Aware Sort Popover Control */}
            <div
              ref={sortContainerRef}
              className="relative flex shrink-0 items-center justify-end gap-3 self-end lg:self-auto"
            >
              <div
                role="group"
                aria-label="Category chip size"
                data-variant-control=""
                className="hidden items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)] sm:inline-flex"
              >
                <span>Chips</span>
                <input
                  type="range"
                  min={0.78}
                  max={1.18}
                  step={0.02}
                  value={chipScale}
                  onChange={(e) => setChipScale(Number(e.target.value))}
                  aria-label="Adjust category chip size"
                  className="w-14 cursor-pointer accent-[var(--apple-label-primary)]"
                />
                <span className="w-7 tabular-nums">{Math.round(chipScale * 100)}%</span>
              </div>
              <div
                role="group"
                aria-label="Card overlay chip size"
                data-variant-control=""
                className="hidden items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)] sm:inline-flex"
              >
                <span>Card</span>
                <input
                  type="range"
                  min={0.7}
                  max={1.15}
                  step={0.05}
                  value={cardChipScale}
                  onChange={(e) => setCardChipScale(Number(e.target.value))}
                  aria-label="Adjust card overlay chip size"
                  className="w-14 cursor-pointer accent-[var(--apple-label-primary)]"
                />
                <span className="w-7 tabular-nums">{Math.round(cardChipScale * 100)}%</span>
                {Math.abs(cardChipScale - 0.8) > 0.01 && (
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      setCardChipScale(0.8);
                    }}
                    title="Reset to default 80% card chip size"
                    className="cursor-pointer rounded-full px-1.5 py-0.5 text-[10px] font-medium text-[var(--apple-label-secondary)] hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)]"
                  >
                    80%
                  </button>
                )}
              </div>
              <div
                role="group"
                aria-label="Project card corner radius"
                data-variant-control=""
                className="hidden items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)] sm:inline-flex"
              >
                <span>Radius</span>
                <input
                  type="range"
                  min={4}
                  max={28}
                  step={2}
                  value={cardRadius}
                  onChange={(e) => setCardRadius(Number(e.target.value))}
                  aria-label="Adjust work card corner radius"
                  className="w-14 cursor-pointer accent-[var(--apple-label-primary)]"
                />
                <span className="w-8 tabular-nums">{cardRadius}px</span>
              </div>
              <button
                ref={sortTriggerRef}
                type="button"
                onClick={() => {
                  playTick();
                  setSortOpen((prev) => !prev);
                }}
                aria-expanded={sortOpen}
                aria-haspopup="menu"
                aria-controls="work-sort-menu"
                aria-label={`Sort projects (current: ${activeSortLabel})`}
                style={{
                  fontSize: `${(15 * chipScale).toFixed(1)}px`,
                  paddingLeft: `${Math.round(18 * chipScale)}px`,
                  paddingRight: `${Math.round(18 * chipScale)}px`,
                  minHeight: `${Math.round(42 * chipScale)}px`,
                  gap: `${(6 * chipScale).toFixed(1)}px`,
                }}
                className={`inline-flex cursor-pointer items-center rounded-full border-0 font-medium tracking-[-0.014em] transition-[color,background-color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                  sortOpen
                    ? 'bg-[var(--apple-control-hover)] text-[var(--apple-label-primary)]'
                    : 'bg-transparent text-[var(--apple-label-primary)] hover:bg-[var(--apple-control-hover)]'
                }`}
              >
                <AnimatedSortIcon
                  size={Math.round(18 * chipScale)}
                  strokeWidth={1.7}
                  active={sortOpen}
                  className="text-[var(--apple-label-secondary)]"
                />
                <span>{activeSortLabel}</span>
                <ChevronDown
                  size={Math.round(14 * chipScale)}
                  strokeWidth={1.9}
                  aria-hidden="true"
                  className={`text-[var(--apple-label-tertiary)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sortOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              </button>

              <AnimatePresence>
                {sortOpen && (
                  <motion.div
                    id="work-sort-menu"
                    role="menu"
                    aria-label="Sort case studies"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -6, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: -4,
                            scale: 0.97,
                            transition: { duration: 0.2, ease: EASE_EXIT },
                          }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.28, ease: EASE_APPLE }
                    }
                    className="apple-modal absolute right-0 top-[calc(100%+8px)] z-30 w-[164px] origin-top-right rounded-[16px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] p-1.5"
                  >
                    {SORT_OPTIONS.map((option) => {
                      const active = sortBy === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => handleSelectSort(option.id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-[11px] px-3 py-2 text-left text-[13.5px] font-medium tracking-[-0.008em] transition-[background-color,color,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                            active
                              ? 'bg-[var(--apple-control-hover)] text-[var(--apple-label-primary)]'
                              : 'text-[var(--apple-label-secondary)] hover:bg-[var(--apple-control-hover)]/65 hover:text-[var(--apple-label-primary)]'
                          }`}
                        >
                          <span>{option.label}</span>
                          {active && (
                            <Check
                              size={14}
                              strokeWidth={2.2}
                              aria-hidden="true"
                              className="text-[var(--apple-label-primary)]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mindful 3-Column Archive — Seamless Empty <-> Grid Transitions & Measured Eased Reflow */}
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mt-7 min-h-[420px]">
            <AnimatePresence mode="wait" initial={false}>
              {activeFilter === 'experiments' ? (
                <motion.div
                  key="ux-studies-grid"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.22, ease: EASE_EXIT } }}
                  transition={{ duration: 0.36, ease: EASE_APPLE }}
                >
                  <PlayExperimentsGallery showIterationPicker={false} className="w-full" />
                </motion.div>
              ) : visibleProjects.length === 0 ? (
                <motion.div
                  key={`empty-${activeFilter}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 14, scale: 0.985 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: -8,
                          scale: 0.99,
                          transition: { duration: 0.24, ease: EASE_EXIT },
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.14 }
                      : { duration: 0.44, ease: EASE_APPLE }
                  }
                  className="apple-surface-subtle rounded-[28px] px-7 py-16 text-center sm:px-12"
                >
                  <p className="type-caption text-[var(--apple-label-tertiary)]">
                    No matching case studies yet
                  </p>
                  <h2 className="type-title-3 mt-2">
                    Nothing published under {activeFilterLabel} yet.
                  </h2>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="apple-btn-primary mt-6"
                  >
                    Show all work
                  </button>
                </motion.div>
              ) : (
                <CursorFollowScope
                  key="projects-grid"
                  defaultLabel="View Details"
                >
                  <motion.div
                    initial={hasInteractedRef.current ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    exit={{
                      opacity: 0,
                      transition: { duration: 0.24, ease: EASE_EXIT },
                    }}
                    transition={{ duration: 0.34, ease: EASE_APPLE }}
                    style={{ '--work-card-chip-scale': cardChipScale } as React.CSSProperties}
                    className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 lg:gap-8"
                  >
                    <AnimatePresence
                      mode="popLayout"
                      initial={hasInteractedRef.current}
                    >
                      {visibleProjects.map((project: CaseStudyProject, index: number) => (
                        <motion.div
                          key={project.slug}
                          data-cursor-target=""
                          layout={prefersReducedMotion ? false : 'position'}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.96, y: 12 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                scale: 0.96,
                                transition: {
                                  duration: 0.26,
                                  ease: EASE_EXIT,
                                },
                              }
                        }
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.14 }
                            : {
                                opacity: {
                                  duration: 0.42,
                                  delay: Math.min(index * 0.035, 0.14),
                                  ease: EASE_APPLE,
                                },
                                scale: {
                                  duration: 0.46,
                                  delay: Math.min(index * 0.035, 0.14),
                                  ease: EASE_APPLE,
                                },
                                y: {
                                  duration: 0.46,
                                  delay: Math.min(index * 0.035, 0.14),
                                  ease: EASE_APPLE,
                                },
                                layout: {
                                  duration: 0.48,
                                  ease: EASE_APPLE,
                                },
                              }
                        }
                        className="will-change-transform"
                      >
                        <ProjectCard
                          project={project}
                          onNavigate={onNavigate}
                          layoutVersion="v2"
                          index={index}
                          mediaClassName="aspect-[4/5.05]"
                          cardClassName="rounded-[24px]"
                          showcaseScale={false}
                          density="compact"
                          disableScrollReveal
                          eagerImage
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
                </CursorFollowScope>
              )}
            </AnimatePresence>

            {activeFilter === 'all' && (
              <div className="mt-20 border-t border-[var(--apple-separator-subtle)] pt-14">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="type-eyebrow text-[var(--apple-label-secondary)]">
                      UX Studies
                    </p>
                    <h2 className="type-title-2 mt-2 [text-wrap:balance]">
                      Interactive craft &amp; tactile explorations.
                    </h2>
                  </div>
                </div>
                <PlayExperimentsGallery showIterationPicker={false} className="w-full" />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
