import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { PROJECTS, type CaseStudyProject } from '../data/projects';
import { ProjectCard } from '../components/ProjectCard';
import { PlayExperimentsGallery } from '../components/PlayExperimentsGallery';
import { CursorFollowScope } from '../components/CursorFollowScope';
import { WarpTextHeading } from '../components/WarpText';
import {
  AnimatedAllWorkIcon,
  AnimatedBrandIdentityIcon,
  AnimatedExperimentsIcon,
  AnimatedMobileAppIcon,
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

interface HoverPillGeometry {
  left: number;
  width: number;
  visible: boolean;
  glide: boolean;
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All Work', Icon: AnimatedAllWorkIcon },
  { id: 'saas', label: 'SaaS', Icon: AnimatedSaasAppIcon },
  { id: 'mobile-app', label: 'Mobile', Icon: AnimatedMobileAppIcon },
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
  const [activeFilter, setActiveFilter] = useState<WorkPageFilter>('all');
  const [hoveredFilter, setHoveredFilter] = useState<WorkPageFilter | null>(null);
  const [sortBy, setSortBy] = useState<ProjectSort>('featured');
  const [sortOpen, setSortOpen] = useState(false);

  const filterListRef = useRef<HTMLDivElement | null>(null);
  const filterButtonRefs = useRef<Partial<Record<WorkPageFilter, HTMLButtonElement | null>>>({});
  const [pillRect, setPillRect] = useState<{
    left: number;
    width: number;
    ready: boolean;
    animate: boolean;
  }>({ left: 0, width: 0, ready: false, animate: false });
  const [hoverPill, setHoverPill] = useState<HoverPillGeometry>({
    left: 0,
    width: 0,
    visible: false,
    glide: false,
  });
  const hasMeasuredRef = useRef(false);
  const hasInteractedRef = useRef(false);

  const sortContainerRef = useRef<HTMLDivElement | null>(null);
  const sortTriggerRef = useRef<HTMLButtonElement | null>(null);

  const measureActivePill = useCallback(
    (animateSlide: boolean) => {
      const btn = filterButtonRefs.current[activeFilter];
      if (!btn) return;
      setPillRect({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
        animate: animateSlide && !prefersReducedMotion,
      });
    },
    [activeFilter, prefersReducedMotion],
  );

  useLayoutEffect(() => {
    measureActivePill(hasMeasuredRef.current);
    hasMeasuredRef.current = true;
  }, [measureActivePill]);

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
    if (id === activeFilter) {
      setHoverPill((prev) =>
        prev.visible ? { ...prev, visible: false, glide: false } : prev,
      );
      return;
    }
    const el = event.currentTarget;
    setHoverPill((prev) => ({
      left: el.offsetLeft,
      width: el.offsetWidth,
      visible: true,
      glide: prev.visible,
    }));
  };

  const handleFilterBarLeave = () => {
    setHoveredFilter(null);
    setHoverPill((prev) =>
      prev.visible ? { ...prev, visible: false, glide: false } : prev,
    );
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

  const handleSelectFilter = (nextFilter: WorkPageFilter) => {
    if (activeFilter === nextFilter) return;
    hasInteractedRef.current = true;
    playTick();
    setActiveFilter(nextFilter);
    setHoverPill((prev) =>
      prev.visible ? { ...prev, visible: false, glide: false } : prev,
    );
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
      {/* Work Index Header */}
      <header className="mx-auto max-w-[1320px] px-5 pb-5 pt-12 sm:px-8 sm:pb-6 sm:pt-16">
        <WarpTextHeading text="Work" className="type-display" />
      </header>

      {/* Complete Filterable & Sortable 3-Column Archive */}
      <section
        aria-label="Project archive"
        className="bg-transparent pb-16 pt-2 sm:pb-24 sm:pt-4"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
                {/* Gliding subtle tonal pill for unmistakable hover feedback on inactive categories */}
                <span
                  aria-hidden="true"
                  style={{
                    width: hoverPill.width,
                    transform: `translate3d(${hoverPill.left}px, 0, 0)`,
                    opacity: hoverPill.visible ? 1 : 0,
                    transition: prefersReducedMotion
                      ? 'none'
                      : hoverPill.glide
                        ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)'
                        : 'opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 z-0 rounded-full bg-[var(--apple-bg-secondary)] will-change-transform"
                />

                {/* Active category pill gliding with calm editorial easing */}
                {pillRect.ready && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-[1] rounded-full border border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] shadow-[var(--shadow-apple-pill)]"
                    initial={false}
                    animate={{
                      x: pillRect.left,
                      width: pillRect.width,
                    }}
                    transition={
                      pillRect.animate
                        ? {
                            duration: 0.36,
                            ease: EASE_APPLE,
                          }
                        : { duration: 0 }
                    }
                  />
                )}

                {FILTER_OPTIONS.map((option) => {
                  const isSelected = activeFilter === option.id;
                  const isHovered = hoveredFilter === option.id;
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
                      className={`relative z-10 inline-flex min-h-[44px] cursor-pointer select-none items-center justify-center rounded-full bg-transparent px-4 py-2.5 text-[15px] font-medium tracking-[-0.014em] transition-[color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-label-primary)] sm:px-5 sm:text-[15.5px] ${
                        isSelected
                          ? 'text-[var(--apple-label-primary)]'
                          : isHovered
                            ? 'text-[var(--apple-label-primary)]'
                            : 'text-[var(--apple-label-secondary)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                        <CategoryIcon
                          size={20}
                          strokeWidth={1.85}
                          active={isHovered}
                          className={`shrink-0 transition-colors duration-250 ${
                            isSelected || isHovered
                              ? 'text-[var(--apple-label-primary)]'
                              : 'text-[var(--apple-label-secondary)]'
                          }`}
                        />
                        <span>{option.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Origin-Aware Sort Popover Control with Mindful Easing */}
            <div
              ref={sortContainerRef}
              className="relative flex shrink-0 items-center justify-end self-end lg:self-auto"
            >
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
                className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[14px] font-medium tracking-[-0.01em] transition-[color,border-color,background-color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                  sortOpen
                    ? 'border-[var(--apple-separator-strong)] bg-[var(--apple-control-hover)] text-[var(--apple-label-primary)]'
                    : 'border-[var(--apple-separator)] bg-transparent text-[var(--apple-label-primary)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-control-hover)]'
                }`}
              >
                <AnimatedSortIcon
                  size={17}
                  strokeWidth={1.8}
                  active={sortOpen}
                  className="text-[var(--apple-label-secondary)]"
                />
                <span>{activeSortLabel}</span>
                <ChevronDown
                  size={14}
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

          {/* Mindful 3-Column Archive — Seamless Empty <-> Grid Transitions & Measured Eased Reflow */}
          <div className="mt-10 min-h-[420px]">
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
