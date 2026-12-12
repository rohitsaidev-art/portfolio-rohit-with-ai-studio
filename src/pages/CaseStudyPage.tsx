import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PROJECTS, type CaseStudyProject } from '../data/projects';
import { VERIFIED_TESTIMONIALS } from '../data/testimonials';
import { CaseStudyPrototype } from '../components/CaseStudyPrototypes';
import { CaseStudyDiagram } from '../components/CaseStudyDiagrams';
import { Lightbox, type LightboxImage } from '../components/Lightbox';
import {
  AudioPlayer,
  type AudioPlayerProgressSnapshot,
  type AudioPlayerSeekRequest,
} from '../components/AudioPlayer';
import {
  ReadAloudProse,
  ReadAloudSyncProvider,
  type ReadAloudSeekTarget,
} from '../components/ReadAloudTranscript';
import { MiniAudioEqualizer } from '../components/AudioWaveform';
import { ProjectCreditsSection } from '../components/ProjectCreditsSection';
import { RelatedProjectsSection } from '../components/RelatedProjectsSection';
import { CaseStudyShareBar } from '../components/CaseStudyShareBar';
import { BrandBentoPlayground } from '../components/BrandBentoPlayground';
import { BrandColorBento } from '../components/BrandColorBento';
import { LikeButton } from '../components/LikeButton';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { ReaderComfortPopover } from '../components/ReaderComfortPopover';
import { BeforeAfterComparator } from '../components/BeforeAfterComparator';
import { MobileReadingBar } from '../components/MobileReadingBar';
import { TableOfContents } from '../components/TableOfContents';
import { WarpTextHeading } from '../components/WarpText';
import { Check, ZoomIn } from 'lucide-react';
import {
  AnimatedCopyIcon,
  AnimatedFileTextIcon,
} from '../components/icons/AnimatedLucide';
import { SITE_CONFIG } from '../data/site';
import {
  getCaseStudyMetrics,
  getRelatedProjects,
  type TocVariant,
} from '../utils/portfolio';
import {
  buildCaseStudyNarrationSegments,
  getCaseStudyChaptersForDepth,
  type ReadingDepthMode,
} from '../utils/caseStudyDepth';
import {
  ANCHOR_BREATHING_ROOM_PX,
  STICKY_HEADER_HEIGHT_PX,
  STICKY_SUBNAV_HEIGHT_PX,
  resolveActiveSectionId,
  scrollToElementById,
} from '../utils/scroll';
import { playSuccessChime, playTap, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { EASE_APPLE, SPRING_SEGMENT, VIEWPORT_REVEAL } from '../utils/motion';
import {
  getActiveCaseStudyTransition,
  subscribeCaseStudyTransition,
} from '../utils/caseStudyTransition';

function TocQuickActions({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [copied, setCopied] = useState(false);
  const [emailHovered, setEmailHovered] = useState(false);
  const [resumeHovered, setResumeHovered] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      playSuccessChime();
      setCopied(true);
      showToast({ message: `Copied ${SITE_CONFIG.email}`, tone: 'success' });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      playTick();
    }
  };

  const handleResumeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    playTick();
    onNavigate('/about');
  };

  return (
    <div className="mt-5 border-t border-[var(--apple-separator-subtle)] pt-3.5">
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleCopyEmail}
          onMouseEnter={() => setEmailHovered(true)}
          onMouseLeave={() => setEmailHovered(false)}
          onFocus={() => setEmailHovered(true)}
          onBlur={() => setEmailHovered(false)}
          className="inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 px-3 py-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-label-secondary)] transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)] active:scale-[0.97]"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            {copied ? (
              <Check size={12.5} strokeWidth={2.1} className="shrink-0 text-[var(--apple-link)]" aria-hidden="true" />
            ) : (
              <AnimatedCopyIcon
                size={12.5}
                strokeWidth={1.75}
                active={emailHovered}
                className="shrink-0"
              />
            )}
            <span>{copied ? 'Copied!' : 'Copy email'}</span>
          </span>
        </button>

        <a
          href="/about"
          onClick={handleResumeClick}
          onMouseEnter={() => setResumeHovered(true)}
          onMouseLeave={() => setResumeHovered(false)}
          onFocus={() => setResumeHovered(true)}
          onBlur={() => setResumeHovered(false)}
          className="inline-flex w-full items-center justify-between gap-2 rounded-[10px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 px-3 py-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-label-secondary)] transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)] active:scale-[0.97]"
        >
          <span className="inline-flex items-center gap-1.5">
            <AnimatedFileTextIcon
              size={12.5}
              strokeWidth={1.75}
              active={resumeHovered}
              className="shrink-0"
            />
            <span>Resume</span>
          </span>
        </a>
      </div>
    </div>
  );
}

interface CaseStudyPageProps {
  project: CaseStudyProject;
  tocVariant: TocVariant;
  onNavigate: (path: string) => void;
}

const AUDIO_PLAYER_ANCHOR_ID = 'case-study-audio-player';

export function CaseStudyPage({
  project,
  tocVariant,
  onNavigate,
}: CaseStudyPageProps) {
  const [readingDepth, setReadingDepth] = useState<ReadingDepthMode>('full');
  const [activeChapter, setActiveChapter] = useState<string>('overview');
  const programmaticScrollTargetRef = useRef<string | null>(null);
  const programmaticUnlockTimerRef = useRef<number | null>(null);
  const [narratingChapterId, setNarratingChapterId] = useState<string | null>(
    null,
  );
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioSnapshot, setAudioSnapshot] =
    useState<AudioPlayerProgressSnapshot | null>(null);
  const [audioSeekRequest, setAudioSeekRequest] =
    useState<AudioPlayerSeekRequest | null>(null);
  const [isBeyondCaseStudy, setIsBeyondCaseStudy] = useState(false);
  const narrativeEndRef = useRef<HTMLDivElement | null>(null);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [activeIterationIndex, setActiveIterationIndex] = useState<number>(
    project.exploration.iterations.length - 1,
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const isBrandVisualStudy = project.slug === 'stallsync-brand';
  const [brandImageRadius, setBrandImageRadius] = useState<2 | 4 | 6 | 8 | 10 | 12>(8);
  const [typographyIntervalMs, setTypographyIntervalMs] = useState<500 | 800 | 1200 | 1600 | 2000>(800);
  const [typographyFrameIdx, setTypographyFrameIdx] = useState<number>(0);

  const typographyMotionFrames = useMemo(
    () => [
      '/src/assets/images/stallsync-type-frame-1.jpg',
      '/src/assets/images/stallsync-type-frame-2.jpg',
      '/src/assets/images/stallsync-type-frame-3.jpg',
      '/src/assets/images/stallsync-type-frame-4.jpg',
    ],
    [],
  );

  useEffect(() => {
    if (!isBrandVisualStudy) return;
    const timer = window.setInterval(() => {
      setTypographyFrameIdx((prev) => (prev + 1) % typographyMotionFrames.length);
    }, typographyIntervalMs);
    return () => window.clearInterval(timer);
  }, [isBrandVisualStudy, typographyIntervalMs, typographyMotionFrames.length]);
  const [heroMorphFlying, setHeroMorphFlying] = useState<boolean>(() => {
    const active = getActiveCaseStudyTransition();
    return Boolean(active && active.slug === project.slug && active.phase === 'flying');
  });
  const arrivedViaMorphRef = useRef<boolean>(heroMorphFlying);

  useEffect(() => {
    const sync = (req: ReturnType<typeof getActiveCaseStudyTransition>) => {
      const flying = Boolean(req && req.slug === project.slug && req.phase === 'flying');
      if (flying) {
        arrivedViaMorphRef.current = true;
      }
      setHeroMorphFlying(flying);
    };
    sync(getActiveCaseStudyTransition());
    return subscribeCaseStudyTransition(sync);
  }, [project.slug]);

  const coverDims =
    project.slug === 'stallsync' ||
    project.slug === 'stallsync-brand' ||
    project.slug === 'mycroharvest' ||
    project.slug === 'kanso-roastery'
      ? { width: 1376, height: 768 }
      : { width: 1200, height: 896 };

  const chapters = useMemo(() => {
    const subtitleByChapterId: Record<string, string> = {
      overview: project.overview.tldr,
      challenge: project.challenge.heading,
      understanding: project.understanding.heading,
      approach: project.approach.heading,
      exploration: project.exploration.heading,
      solution: project.solution.heading,
      reflections: project.reflections.heading,
    };
    return getCaseStudyChaptersForDepth(readingDepth).map((chapter) => ({
      ...chapter,
      subtitle: subtitleByChapterId[chapter.id],
    }));
  }, [readingDepth, project]);

  useEffect(() => {
    setActiveIterationIndex(project.exploration.iterations.length - 1);
    setActiveChapter('overview');
    setNarratingChapterId(null);
    setIsAudioPlaying(false);
    setAudioSnapshot(null);
    setAudioSeekRequest(null);
  }, [project.slug, project.exploration.iterations.length]);

  // Keep activeChapter valid when switching between 2-Min Skim and Full Story
  useEffect(() => {
    if (!chapters.some((c) => c.id === activeChapter)) {
      setActiveChapter(chapters[0]?.id ?? 'overview');
    }
  }, [chapters, activeChapter]);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setReadingProgress(0);
      } else {
        setReadingProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
      }
      const overviewEl = document.getElementById('overview');
      const endEl = narrativeEndRef.current;
      if (overviewEl) {
        const overviewRect = overviewEl.getBoundingClientRect();
        const compressLine = STICKY_HEADER_HEIGHT_PX + 12;
        const expandLine = STICKY_HEADER_HEIGHT_PX + 72;
        setIsBeyondCaseStudy((prev) => {
          if (overviewRect.bottom <= compressLine) return true;
          if (overviewRect.bottom >= expandLine) return false;
          return prev;
        });
      } else if (endEl) {
        const rect = endEl.getBoundingClientRect();
        setIsBeyondCaseStudy(rect.top <= window.innerHeight * 0.65);
      } else {
        setIsBeyondCaseStudy(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [project.slug, readingDepth]);

  useEffect(() => {
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const headerOffsetPx =
      tocVariant === 'apple-local-nav'
        ? STICKY_HEADER_HEIGHT_PX +
          STICKY_SUBNAV_HEIGHT_PX +
          ANCHOR_BREATHING_ROOM_PX
        : STICKY_HEADER_HEIGHT_PX + ANCHOR_BREATHING_ROOM_PX;

    const intersectingIds = new Set<string>();
    let rafId: number | null = null;

    const syncActiveSection = () => {
      if (programmaticScrollTargetRef.current) {
        const targetEl = document.getElementById(
          programmaticScrollTargetRef.current,
        );
        if (targetEl) {
          const dist = Math.abs(
            targetEl.getBoundingClientRect().top - headerOffsetPx,
          );
          if (dist > 32) {
            return;
          }
        }
        programmaticScrollTargetRef.current = null;
      }

      const viewportHeight = window.innerHeight || 900;
      const isAtPageBottom =
        window.scrollY + viewportHeight >=
        document.documentElement.scrollHeight - 24;

      const metrics = elements.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          id: el.id,
          top: rect.top,
          bottom: rect.bottom,
          isIntersecting: intersectingIds.has(el.id),
        };
      });

      const nextActive = resolveActiveSectionId({
        sections: metrics,
        headerOffsetPx,
        viewportHeight,
        isAtPageBottom,
      });

      if (nextActive) {
        setActiveChapter(nextActive);
      }
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncActiveSection();
      });
    };

    const clearProgrammaticLock = () => {
      programmaticScrollTargetRef.current = null;
      if (programmaticUnlockTimerRef.current !== null) {
        window.clearTimeout(programmaticUnlockTimerRef.current);
        programmaticUnlockTimerRef.current = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            intersectingIds.add(entry.target.id);
          } else {
            intersectingIds.delete(entry.target.id);
          }
        });
        syncActiveSection();
      },
      {
        rootMargin: `-${headerOffsetPx}px 0px -55% 0px`,
        threshold: [0, 0.1, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('wheel', clearProgrammaticLock, { passive: true });
    window.addEventListener('touchstart', clearProgrammaticLock, {
      passive: true,
    });
    syncActiveSection();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('wheel', clearProgrammaticLock);
      window.removeEventListener('touchstart', clearProgrammaticLock);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      clearProgrammaticLock();
    };
  }, [project.slug, chapters, tocVariant]);

  const narrationSegments = useMemo(
    () => buildCaseStudyNarrationSegments(project, readingDepth),
    [project, readingDepth],
  );

  // Sync the active Exploration iteration tab automatically during Full Story playback
  useEffect(() => {
    if (
      readingDepth !== 'full' ||
      !audioSnapshot?.isPlaying ||
      audioSnapshot.activeSegmentId !== 'exploration'
    ) {
      return;
    }
    const explorationSeg = narrationSegments.find((s) => s.id === 'exploration');
    if (!explorationSeg) return;

    const activeSentenceIdx = audioSnapshot.activeSentenceIndex;
    for (let idx = 0; idx < project.exploration.iterations.length; idx += 1) {
      const sumRange = explorationSeg.partRanges[`iter-summary-${idx}`];
      const decRange = explorationSeg.partRanges[`iter-decision-${idx}`];
      const inSummary =
        sumRange &&
        activeSentenceIdx >= sumRange.startSentenceIndex &&
        activeSentenceIdx < sumRange.startSentenceIndex + sumRange.sentenceCount;
      const inDecision =
        decRange &&
        activeSentenceIdx >= decRange.startSentenceIndex &&
        activeSentenceIdx < decRange.startSentenceIndex + decRange.sentenceCount;

      if (inSummary || inDecision) {
        setActiveIterationIndex((prev) => (prev === idx ? prev : idx));
        break;
      }
    }
  }, [
    readingDepth,
    audioSnapshot?.isPlaying,
    audioSnapshot?.activeSegmentId,
    audioSnapshot?.activeSentenceIndex,
    narrationSegments,
    project.exploration.iterations.length,
  ]);

  const handleTranscriptSeek = useCallback((target: ReadAloudSeekTarget) => {
    playTick();
    setAudioSeekRequest({
      timeSec: target.timeSec,
      segmentIndex: target.segmentIndex,
      sentenceIndex: target.sentenceIndex,
      autoPlay: true,
      nonce: Date.now(),
    });
  }, []);

  // Build complete Lightbox media collection (cover artwork, distinct gallery plates,
  // live interactive prototype, and system diagram when available) so keyboard arrows
  // step smoothly through all visual & interactive media in the case study.
  const lightboxImages: LightboxImage[] = useMemo(() => {
    const items: LightboxImage[] = [
      {
        src: project.coverImage,
        alt: project.coverAlt,
        caption: project.coverCaption,
        label: 'Cover',
        kind: 'image',
      },
    ];

    project.solution.gallery.forEach((g, idx) => {
      if (!items.some((existing) => existing.src === g.src)) {
        items.push({
          src: g.src,
          alt: g.alt,
          caption: g.caption,
          label: `Visual Study ${idx + 1}`,
          kind: 'image',
        });
      }
    });

    if (project.slug === 'stallsync-brand') {
      items.push({
        src: '/src/assets/images/stallsync-tagline.jpg',
        alt: 'StallSync brand tagline lockup',
        caption: 'Brand tagline lockup',
        label: 'Identity System',
        kind: 'image',
      });
    }

    project.brandShowcase?.fullWidthMockups.forEach((plate, idx) => {
      if (!items.some((existing) => existing.src === plate.src)) {
        items.push({
          src: plate.src,
          alt: plate.alt,
          caption: plate.caption,
          label: `Product Study 0${idx + 1}`,
          kind: 'image',
        });
      }
    });

    project.brandShowcase?.bentoItems.forEach((tile, idx) => {
      if (!items.some((existing) => existing.src === tile.src)) {
        items.push({
          src: tile.src,
          alt: tile.alt,
          caption: tile.caption,
          label: `Brand Bento 0${idx + 1}`,
          kind: 'image',
        });
      }
    });

    items.push({
      src: `prototype:${project.slug}`,
      alt: `${project.title} interactive prototype`,
      caption: project.solution.prototypeCaption,
      label: 'Interactive Prototype',
      kind: 'node',
      render: () => <CaseStudyPrototype kind={project.prototypeKind} />,
    });

    if (
      project.prototypeKind === 'stallsync' ||
      project.prototypeKind === 'precognition-labs' ||
      project.prototypeKind === 'hubapps' ||
      project.prototypeKind === 'kanso-roastery'
    ) {
      items.push({
        src: `diagram:${project.slug}`,
        alt: `${project.title} system architecture diagram`,
        caption:
          project.prototypeKind === 'hubapps'
            ? 'Interactive spacing, surface elevation, and corner-radius token study.'
            : project.prototypeKind === 'kanso-roastery'
              ? 'Material surfaces, ink specifications, and physical merchandise system.'
              : 'System architecture and interaction state flow.',
        label:
          project.prototypeKind === 'hubapps'
            ? 'Design Tokens'
            : project.prototypeKind === 'kanso-roastery'
              ? 'Brand Material System'
              : 'System Architecture',
        kind: 'node',
        render: () => <CaseStudyDiagram kind={project.prototypeKind} />,
      });
    }

    return items;
  }, [project]);

  const metrics = useMemo(() => getCaseStudyMetrics(project), [project]);

  const relatedRecommendations = useMemo(
    () => getRelatedProjects(PROJECTS, project.slug, 2),
    [project.slug],
  );

  const brandBentoItems = useMemo(() => {
    if (!isBrandVisualStudy) return [];
    const extraBentoItems: Record<string, (typeof project.solution.gallery)[number]> = {
      'stallsync-tagline': {
        id: 'stallsync-tagline',
        src: '/src/assets/images/stallsync-tagline.jpg',
        alt: 'StallSync brand tagline lockup',
        caption: 'Brand tagline lockup',
        aspect: '4:3',
      },
    };
    const order = [
      'stallsync-cap-in-use',
      'stallsync-logo-grid',
      'stallsync-cap-merch',
      'stallsync-cap-merch-2',
      'stallsync-favicon-mockup',
      'stallsync-icon-mockup-mobile',
      'stallsync-logo-bento-tagline',
      'stallsync-notification-iphone-mockup',
    ];
    return order
      .map((id) => project.solution.gallery.find((item) => item.id === id) ?? extraBentoItems[id])
      .filter((item): item is (typeof project.solution.gallery)[number] => Boolean(item));
  }, [isBrandVisualStudy, project.solution.gallery]);

  const renderBrandGalleryFigure = (
    item: (typeof project.solution.gallery)[number],
    options?: {
      figureClassName?: string;
      imageClassName?: string;
      buttonBgClass?: string;
      fillContainer?: boolean;
      showCaption?: boolean;
      overrideSrc?: string;
      overrideRadius?: number;
      noRing?: boolean;
      footerExtra?: React.ReactNode;
    },
  ) => {
    const lbIdx = getLightboxIndexForSrc(item.src);
    const {
      figureClassName = '',
      imageClassName = 'block h-auto w-full',
      buttonBgClass = 'bg-[var(--apple-bg-secondary)]',
      fillContainer = false,
      showCaption = true,
      overrideSrc,
      overrideRadius,
      noRing = false,
      footerExtra,
    } = options ?? {};
    const effectiveRadius = overrideRadius ?? brandImageRadius;
    return (
      <figure key={item.id} className={figureClassName}>
        <div className={`group relative ${fillContainer ? 'h-full' : ''}`}>
          <button
            type="button"
            onClick={() => {
              playTap();
              setLightboxIndex(lbIdx);
            }}
            aria-label={`Inspect ${item.alt} full screen`}
            style={{ borderRadius: `${effectiveRadius}px` }}
            className={`cursor-magnifier group relative block w-full overflow-hidden ${buttonBgClass} text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] ${
              noRing ? '' : 'ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.07]'
            } ${fillContainer ? 'h-full' : ''}`}
          >
            <img
              src={overrideSrc ?? item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className={imageClassName}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.16] bg-black/45 text-white/90 opacity-75 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-95 sm:-translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100 print:hidden"
            >
              <ZoomIn size={13} strokeWidth={1.75} />
            </span>
            {showCaption && (
              <span
                style={{ backgroundColor: 'rgba(18, 18, 20, 0.66)' }}
                className="pointer-events-none absolute bottom-3 left-3 inline-flex h-9 max-w-[calc(100%-6.5rem)] items-center truncate rounded-full px-3.5 text-[12px] font-medium leading-none text-white opacity-0 backdrop-blur-md transition-opacity duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100 print:hidden"
              >
                {item.caption}
              </span>
            )}
          </button>
          <LikeButton
            id={`media:${project.slug}:gallery:${item.id}`}
            variant="overlay"
            ariaLabel={`Like ${item.alt}`}
            className="absolute bottom-3 right-3 z-10 print:hidden"
          />
        </div>
        {footerExtra && <div className="mt-1.5 flex justify-end">{footerExtra}</div>}
      </figure>
    );
  };
  const activeIteration =
    project.exploration.iterations[activeIterationIndex] ??
    project.exploration.iterations[0];
  const finalIteration =
    project.exploration.iterations[project.exploration.iterations.length - 1] ??
    project.exploration.iterations[0];

  const scrollToChapter = useCallback((id: string) => {
    programmaticScrollTargetRef.current = id;
    if (programmaticUnlockTimerRef.current !== null) {
      window.clearTimeout(programmaticUnlockTimerRef.current);
    }
    programmaticUnlockTimerRef.current = window.setTimeout(() => {
      programmaticScrollTargetRef.current = null;
      programmaticUnlockTimerRef.current = null;
    }, 750);
    setActiveChapter(id);
    scrollToElementById(id);
  }, []);

  const handleDepthChange = (nextDepth: ReadingDepthMode) => {
    if (readingDepth === nextDepth) return;
    playTick();
    setReadingDepth(nextDepth);
    showToast({
      message:
        nextDepth === 'skim'
          ? 'Switched to 2-Min Skim'
          : 'Switched to Full Story',
      tone: 'info',
    });
  };

  const usesSidebarColumn =
    tocVariant === 'notch-rail' ||
    tocVariant === 'macos-sidebar' ||
    tocVariant === 'tactile-scrubber' ||
    tocVariant === 'chapter-scrubber' ||
    tocVariant === 'wave-scrubber' ||
    tocVariant === 'scroll-index';

  const usesCompactSidebar =
    tocVariant === 'notch-rail' ||
    tocVariant === 'chapter-scrubber' ||
    tocVariant === 'wave-scrubber' ||
    tocVariant === 'scroll-index';

  const chapterScrollMarginClass =
    tocVariant === 'apple-local-nav'
      ? 'scroll-mt-[var(--scroll-offset-header-subnav)]'
      : 'scroll-mt-[var(--scroll-offset-header)]';

  const isSkim = readingDepth === 'skim';

  const getLightboxIndexForSrc = (src: string): number => {
    const idx = lightboxImages.findIndex((item) => item.src === src);
    return idx >= 0 ? idx : 0;
  };

  return (
    <article className="bg-transparent pb-20 md:pb-0">
      {/* Project Introduction */}
      <header className="mx-auto max-w-[1320px] px-5 pb-12 pt-8 sm:px-8 sm:pb-14 sm:pt-10">
        <motion.div
          initial={arrivedViaMorphRef.current ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.52,
            delay: arrivedViaMorphRef.current ? 0.14 : 0,
            ease: EASE_APPLE,
          }}
        >
          <WarpTextHeading
            key={project.slug}
            text={project.title}
            delayMs={arrivedViaMorphRef.current ? 260 : undefined}
            className="font-display max-w-[16ch] text-[clamp(3.25rem,7.2vw,6.25rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-[var(--apple-label-primary)]"
          />

          <p className="type-lead mt-5 max-w-[58ch]">
            {project.caseStudyByline || project.tagline}
          </p>

          {/* Clean 4-Column Metadata Strip (Role, Scope, Industry, Platform) */}
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-dashed border-[var(--apple-separator-strong)] pt-6 sm:grid-cols-4 sm:gap-x-10">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
                Role
              </dt>
              <dd className="mt-2.5 space-y-0.5 text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] text-[var(--apple-label-primary)]">
                <div>{project.role}</div>
                <div className="text-[var(--apple-label-secondary)]">
                  {project.timeline}, {project.year}
                </div>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
                Scope
              </dt>
              <dd className="mt-2.5 space-y-0.5 text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] text-[var(--apple-label-primary)]">
                {(project.scope ?? ['Web']).map((item) => (
                  <div key={item}>{item}</div>
                ))}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
                Industry
              </dt>
              <dd className="mt-2.5 space-y-0.5 text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] text-[var(--apple-label-primary)]">
                {project.industry.includes(' & ') && project.industry !== 'Trust & Safety'
                  ? project.industry.split(' & ').map((part) => <div key={part}>{part}</div>)
                  : <div>{project.industry}</div>}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
                Platform
              </dt>
              <dd className="mt-2.5 space-y-0.5 text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] text-[var(--apple-label-primary)]">
                <div>{project.platform}</div>
              </dd>
            </div>
          </dl>
        </motion.div>

        {/* Elevated Cover Visual directly under Title, Byline & Key Metadata */}
        <figure className="mt-10">
          <div className="group relative">
            <button
              type="button"
              data-case-study-hero-frame={project.slug}
              onClick={() => {
                playTap();
                setLightboxIndex(0);
              }}
              aria-label={`Inspect ${project.title} cover image and case study media`}
              style={{
                opacity: heroMorphFlying ? 0 : 1,
                ...(isBrandVisualStudy ? { borderRadius: `${brandImageRadius}px` } : {}),
              }}
              className={`cursor-magnifier group relative block w-full overflow-hidden bg-[var(--apple-bg-secondary)] text-left ring-1 ring-inset ring-black/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] dark:ring-white/[0.07] ${
                isBrandVisualStudy ? '' : 'rounded-[20px]'
              }`}
            >
              <div
                className={
                  isBrandVisualStudy
                    ? 'w-full overflow-hidden'
                    : 'aspect-[16/9] w-full overflow-hidden sm:aspect-[21/10]'
                }
              >
                <img
                  src={project.coverImage}
                  alt={project.coverAlt}
                  width={coverDims.width}
                  height={coverDims.height}
                  decoding="sync"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className={
                    isBrandVisualStudy
                      ? 'block h-auto w-full'
                      : 'h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]'
                  }
                />
              </div>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.16] bg-black/45 text-white/90 backdrop-blur-md transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-95 print:hidden ${
                  heroMorphFlying
                    ? 'opacity-0'
                    : 'opacity-75 sm:-translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100'
                }`}
              >
                <ZoomIn size={14.5} strokeWidth={1.75} />
              </span>
            </button>
            {!heroMorphFlying && (
              <LikeButton
                id={`media:${project.slug}:hero`}
                variant="overlay"
                ariaLabel={`Like ${project.title} cover image`}
                className="absolute bottom-3.5 right-3.5 z-10 print:hidden"
              />
            )}
          </div>
          <div className={`${isBrandVisualStudy ? 'mt-1.5' : 'mt-2.5'} flex flex-wrap items-center justify-between gap-2`}>
            <figcaption
              className={`${
                isBrandVisualStudy ? '' : 'truncate'
              } text-[12px] font-normal leading-[1.35] tracking-[-0.005em] text-[var(--apple-label-tertiary)] opacity-75 transition-opacity duration-300 ${
                heroMorphFlying ? 'opacity-0' : 'opacity-75'
              }`}
            >
              {project.coverCaption}
            </figcaption>

            {isBrandVisualStudy && (
              <div
                role="group"
                aria-label="Image corner radius"
                className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/80 p-0.5 print:hidden"
              >
                <span className="pl-2 pr-1 text-[10.5px] font-medium text-[var(--apple-label-tertiary)]">
                  Radius
                </span>
                {([2, 4, 6, 8, 10, 12] as const).map((radius) => (
                  <button
                    key={radius}
                    type="button"
                    onClick={() => {
                      playTick();
                      setBrandImageRadius(radius);
                    }}
                    aria-pressed={brandImageRadius === radius}
                    className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                      brandImageRadius === radius
                        ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                        : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {radius}px
                  </button>
                ))}
              </div>
            )}
          </div>
        </figure>

        {/* Genuine Client, Collaborators & Tools Metadata */}
        <ProjectCreditsSection credits={project.credits} />
      </header>

      {/* Full-width Sticky Local Ribbon when selected in TOC Lab */}
      {tocVariant === 'apple-local-nav' && (
        <div className="print:hidden" data-focus-chrome="true">
          <TableOfContents
            variant="apple-local-nav"
            chapters={chapters}
            activeChapter={activeChapter}
            readingProgress={readingProgress}
            narratingChapterId={narratingChapterId}
            onSelectChapter={scrollToChapter}
            layoutNamespace={`case-${project.slug}-${readingDepth}`}
          />
        </div>
      )}

      {/* Editorial Narrative & Adaptive Apple Table of Contents */}
      <div className="mx-auto max-w-[1320px] px-5 pb-32 pt-2 sm:px-8">
        {/* Quiet Reading Depth & Text Size controls placed directly before the audio player */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div
            role="group"
            aria-label="Case study reading depth"
            className="inline-flex items-center gap-1"
          >
            {(
              [
                { id: 'skim', label: '2-Min Skim' },
                { id: 'full', label: 'Full Story' },
              ] as const
            ).map((opt) => {
              const active = readingDepth === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleDepthChange(opt.id)}
                  className={`relative inline-flex h-8 items-center justify-center rounded-full px-3 text-[12.5px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                    active
                      ? 'text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`reading-depth-pill-${project.slug}`}
                      transition={SPRING_SEGMENT}
                      className="absolute inset-0 rounded-full border border-[var(--apple-separator)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <ReaderComfortPopover align="right" />
        </div>

        {/* AudioPlayer positioned directly under Reading Depth (omitted on visual-dominant brand study) */}
        {!isBrandVisualStudy && (
          <div className="mb-10 print:hidden">
            <AudioPlayer
              variant="contextual-floating"
              contextualDisplayMode="inline"
              autoFloatOnScroll
              compressed={isBeyondCaseStudy}
              autoJumpOnChapterChange={false}
              anchorId={AUDIO_PLAYER_ANCHOR_ID}
              title={project.title}
              segments={narrationSegments}
              idleLabel={isSkim ? 'Listen to 2-min skim' : 'Listen to case study'}
              onActiveSectionChange={setNarratingChapterId}
              onJumpToSection={scrollToChapter}
              onPlaybackChange={setIsAudioPlaying}
              onProgressChange={setAudioSnapshot}
              seekRequest={audioSeekRequest}
            />
          </div>
        )}

        {tocVariant === 'ios-capsule' && (
          <div className="mb-8 print:hidden" data-focus-chrome="true">
            <TableOfContents
              variant="ios-capsule"
              chapters={chapters}
              activeChapter={activeChapter}
              readingProgress={readingProgress}
              narratingChapterId={narratingChapterId}
              onSelectChapter={scrollToChapter}
              layoutNamespace={`case-${project.slug}-${readingDepth}`}
            />
          </div>
        )}

        <div
          className={
            usesSidebarColumn
              ? usesCompactSidebar
                ? 'grid grid-cols-1 gap-10 lg:grid-cols-[164px_minmax(0,1fr)] lg:gap-8'
                : 'grid grid-cols-1 gap-10 lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-10'
              : 'mx-auto max-w-[820px]'
          }
        >
          {/* Dynamic Apple Table of Contents Sidebar (public — zero internal lab links) */}
          {usesSidebarColumn && (
            <aside
              data-focus-chrome="true"
              className="relative z-30 hidden lg:block print:hidden"
            >
              <div className="sticky top-24">
                <TableOfContents
                  variant={tocVariant}
                  chapters={chapters}
                  activeChapter={activeChapter}
                  readingProgress={readingProgress}
                  narratingChapterId={narratingChapterId}
                  onSelectChapter={scrollToChapter}
                  layoutNamespace={`case-${project.slug}-${readingDepth}`}
                  scrollIndexLineStyle="micro"
                />
                <TocQuickActions onNavigate={onNavigate} />
              </div>
            </aside>
          )}

          {/* Main Story Flow — Balanced Editorial Rhythm with Read-Aloud v1 Sync */}
          <ReadAloudSyncProvider
            segments={narrationSegments}
            snapshot={audioSnapshot}
            variant="v1"
            onSeekSentence={handleTranscriptSeek}
          >
            <div className="min-w-0 space-y-24">
              {/* 01. At-a-Glance Overview (Shared across Skim & Full Story) */}
              <section
                id="overview"
                className={`narrating-section ${chapterScrollMarginClass} ${
                  narratingChapterId === 'overview' ? 'narrating-section-active' : ''
                }`}
              >
                <div className="rounded-[20px] bg-[var(--apple-bg-secondary)] p-7 sm:p-10">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="type-caption text-[var(--apple-link)]">
                      01 · At a glance
                    </p>
                    {narratingChapterId === 'overview' && (
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)] transition-opacity duration-300">
                        <MiniAudioEqualizer active={isAudioPlaying} />
                        <span>Listening</span>
                      </span>
                    )}
                  </div>
                  <p className="font-display measure-lead mt-3.5 text-[20px] font-medium leading-[1.44] tracking-[-0.02em] text-[var(--apple-label-primary)] sm:text-[22px]">
                    <ReadAloudProse
                      segmentId="overview"
                      partKey="tldr"
                      text={project.overview.tldr}
                    />
                  </p>
                  <p className="type-body measure-prose mt-4">
                    <ReadAloudProse
                      segmentId="overview"
                      partKey="context"
                      text={project.overview.context}
                    />
                  </p>

                  <div className="mt-9 grid grid-cols-1 gap-7 border-t border-[var(--apple-separator)] pt-7 sm:grid-cols-2">
                    <div>
                      <p className="type-caption text-[var(--apple-label-tertiary)]">
                        Key Deliverables
                      </p>
                      <ul className="mt-3 space-y-2 text-[15px] leading-[1.48] tracking-[-0.011em] text-[var(--apple-label-primary)]">
                        {project.overview.deliverables.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="type-caption text-[var(--apple-label-tertiary)]">
                        Focus Areas
                      </p>
                      <ul className="mt-3 space-y-2 text-[15px] leading-[1.48] tracking-[-0.011em] text-[var(--apple-label-primary)]">
                        {project.overview.focusAreas.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* Brand Mark & Icon Bento Grid + Layout Studio (StallSync Brand only, right below At a glance) */}
              {isBrandVisualStudy && brandBentoItems.length > 0 && (
                <BrandBentoPlayground
                  items={brandBentoItems}
                  brandImageRadius={brandImageRadius}
                  getLightboxIndexForSrc={getLightboxIndexForSrc}
                  onOpenLightbox={(idx) => setLightboxIndex(idx)}
                  projectSlug={project.slug}
                  coverWidth={coverDims.width}
                  coverHeight={coverDims.height}
                />
              )}

              {/* 02. The Challenge / Problem & Context */}
              <motion.section
                id="challenge"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_REVEAL}
                transition={{ duration: 0.5, ease: EASE_APPLE }}
                className={`narrating-section ${chapterScrollMarginClass} ${
                  narratingChapterId === 'challenge' ? 'narrating-section-active' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <p
                    className={`type-eyebrow transition-colors duration-300 ${
                      narratingChapterId === 'challenge'
                        ? 'text-[var(--apple-link)]'
                        : 'text-[var(--apple-label-tertiary)]'
                    }`}
                  >
                    02 · {isSkim ? 'Problem & Context' : 'The Challenge'}
                  </p>
                  {narratingChapterId === 'challenge' && (
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                      <MiniAudioEqualizer active={isAudioPlaying} />
                      <span>Listening</span>
                    </span>
                  )}
                </div>
                <h2 className="type-title-2 measure-title mt-2.5">
                  <ReadAloudProse
                    segmentId="challenge"
                    partKey="heading"
                    text={project.challenge.heading}
                  />
                </h2>

                <div className="prose-stack type-body measure-prose mt-6">
                  {(isSkim
                    ? project.challenge.paragraphs.slice(0, 1)
                    : project.challenge.paragraphs
                  ).map((p, idx) => (
                    <p key={p}>
                      <ReadAloudProse
                        segmentId="challenge"
                        partKey={`p-${idx}`}
                        text={p}
                      />
                    </p>
                  ))}
                </div>

                <div className="mt-9 rounded-[20px] bg-[var(--apple-bg-secondary)] px-7 py-6 sm:px-8 sm:py-7">
                  <p className="font-display measure-lead text-[19px] font-medium leading-[1.48] tracking-[-0.02em] text-[var(--apple-label-primary)] sm:text-[20px]">
                    <ReadAloudProse
                      segmentId="challenge"
                      partKey="highlight"
                      prefix="“"
                      suffix="”"
                      text={project.challenge.highlightStatement}
                    />
                  </p>
                </div>
              </motion.section>

              {/* 03. Understanding the Problem (Full Story only) */}
              {!isSkim && (
                <motion.section
                  id="understanding"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{ duration: 0.5, ease: EASE_APPLE }}
                  className={`narrating-section narrating-section-divided ${chapterScrollMarginClass} border-t border-[var(--apple-separator)] pt-16 ${
                    narratingChapterId === 'understanding'
                      ? 'narrating-section-active'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p
                      className={`type-eyebrow transition-colors duration-300 ${
                        narratingChapterId === 'understanding'
                          ? 'text-[var(--apple-link)]'
                          : 'text-[var(--apple-label-tertiary)]'
                      }`}
                    >
                      03 · Understanding the Problem
                    </p>
                    {narratingChapterId === 'understanding' && (
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                        <MiniAudioEqualizer active={isAudioPlaying} />
                        <span>Listening</span>
                      </span>
                    )}
                  </div>
                  <h2 className="type-title-2 measure-title mt-2.5">
                    <ReadAloudProse
                      segmentId="understanding"
                      partKey="heading"
                      text={project.understanding.heading}
                    />
                  </h2>
                  <p className="type-body measure-prose mt-5">
                    <ReadAloudProse
                      segmentId="understanding"
                      partKey="intro"
                      text={project.understanding.intro}
                    />
                  </p>

                  <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {project.understanding.insights.map((insight, idx) => (
                      <div
                        key={insight.title}
                        className="rounded-[20px] bg-[var(--apple-bg-secondary)] p-6 sm:p-7"
                      >
                        <span className="type-caption tabular-nums text-[var(--apple-link)]">
                          Insight 0{idx + 1}
                        </span>
                        <h3 className="type-headline mt-3 text-[18px] leading-[1.28]">
                          <ReadAloudProse
                            segmentId="understanding"
                            partKey={`insight-title-${idx}`}
                            text={insight.title}
                          />
                        </h3>
                        <p className="type-callout mt-2.5">
                          <ReadAloudProse
                            segmentId="understanding"
                            partKey={`insight-detail-${idx}`}
                            text={insight.detail}
                          />
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}

              {/* 04. Design Approach (Full Story only) */}
              {!isSkim && (
                <motion.section
                  id="approach"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{ duration: 0.5, ease: EASE_APPLE }}
                  className={`narrating-section narrating-section-divided ${chapterScrollMarginClass} border-t border-[var(--apple-separator)] pt-16 ${
                    narratingChapterId === 'approach'
                      ? 'narrating-section-active'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p
                      className={`type-eyebrow transition-colors duration-300 ${
                        narratingChapterId === 'approach'
                          ? 'text-[var(--apple-link)]'
                          : 'text-[var(--apple-label-tertiary)]'
                      }`}
                    >
                      04 · Design Approach
                    </p>
                    {narratingChapterId === 'approach' && (
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                        <MiniAudioEqualizer active={isAudioPlaying} />
                        <span>Listening</span>
                      </span>
                    )}
                  </div>
                  <h2 className="type-title-2 measure-title mt-2.5">
                    <ReadAloudProse
                      segmentId="approach"
                      partKey="heading"
                      text={project.approach.heading}
                    />
                  </h2>

                  <div className="prose-stack type-body measure-prose mt-6">
                    {project.approach.paragraphs.map((p, idx) => (
                      <p key={p}>
                        <ReadAloudProse
                          segmentId="approach"
                          partKey={`p-${idx}`}
                          text={p}
                        />
                      </p>
                    ))}
                  </div>

                  <div className="mt-9 divide-y divide-[var(--apple-separator)] border-y border-[var(--apple-separator)]">
                    {project.approach.principles.map((principle, idx) => (
                      <div
                        key={principle.title}
                        className="grid grid-cols-1 gap-2.5 py-6 sm:grid-cols-12 sm:gap-8"
                      >
                        <div className="flex items-baseline gap-3 sm:col-span-5">
                          <span className="type-caption tabular-nums text-[var(--apple-label-tertiary)]">
                            0{idx + 1}
                          </span>
                          <h3 className="type-headline">
                            <ReadAloudProse
                              segmentId="approach"
                              partKey={`principle-title-${idx}`}
                              text={principle.title}
                            />
                          </h3>
                        </div>
                        <p className="type-callout measure-prose sm:col-span-7">
                          <ReadAloudProse
                            segmentId="approach"
                            partKey={`principle-desc-${idx}`}
                            text={principle.description}
                          />
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}

              {/* 05 (Full) / 03 (Skim): Key Decisions & Exploration */}
              <motion.section
                id="exploration"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_REVEAL}
                transition={{ duration: 0.5, ease: EASE_APPLE }}
                className={`narrating-section narrating-section-divided ${chapterScrollMarginClass} border-t border-[var(--apple-separator)] pt-16 ${
                  narratingChapterId === 'exploration'
                    ? 'narrating-section-active'
                    : ''
                }`}
              >
                {isSkim ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p
                        className={`type-eyebrow transition-colors duration-300 ${
                          narratingChapterId === 'exploration'
                            ? 'text-[var(--apple-link)]'
                            : 'text-[var(--apple-label-tertiary)]'
                        }`}
                      >
                        03 · Key Design Decisions
                      </p>
                      {narratingChapterId === 'exploration' && (
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                          <MiniAudioEqualizer active={isAudioPlaying} />
                          <span>Listening</span>
                        </span>
                      )}
                    </div>
                    <h2 className="type-title-2 measure-title mt-2.5">
                      <ReadAloudProse
                        segmentId="exploration"
                        partKey="heading"
                        text={project.exploration.heading}
                      />
                    </h2>

                    <div
                      className={`mt-8 divide-y divide-[var(--apple-separator)] ${
                        isBrandVisualStudy ? '' : 'border-y border-[var(--apple-separator)]'
                      }`}
                    >
                      {project.approach.principles.map((principle, idx) => (
                        <div
                          key={principle.title}
                          className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-8"
                        >
                          <div className="flex items-baseline gap-3 sm:col-span-5">
                            <span className="type-caption tabular-nums text-[var(--apple-link)]">
                              0{idx + 1}
                            </span>
                            <h3 className="type-headline">
                              <ReadAloudProse
                                segmentId="exploration"
                                partKey={`principle-title-${idx}`}
                                text={principle.title}
                              />
                            </h3>
                          </div>
                          <p className="type-callout measure-prose sm:col-span-7">
                            <ReadAloudProse
                              segmentId="exploration"
                              partKey={`principle-desc-${idx}`}
                              text={principle.description}
                            />
                          </p>
                        </div>
                      ))}
                    </div>

                    {finalIteration && (
                      <div className="mt-7 rounded-[20px] bg-[var(--apple-bg-secondary)] p-6 sm:p-7">
                        <p className="type-caption text-[var(--apple-link)]">
                          Selected Direction · {finalIteration.label} ({finalIteration.stage})
                        </p>
                        <p className="type-callout measure-prose mt-2.5 text-[var(--apple-label-primary)]">
                          <ReadAloudProse
                            segmentId="exploration"
                            partKey="final-decision"
                            text={finalIteration.decision}
                          />
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p
                        className={`type-eyebrow transition-colors duration-300 ${
                          narratingChapterId === 'exploration'
                            ? 'text-[var(--apple-link)]'
                            : 'text-[var(--apple-label-tertiary)]'
                        }`}
                      >
                        05 · Exploration &amp; Iteration ·{' '}
                        <span className="tabular-nums">
                          {metrics.iterationStagesCount} stages
                        </span>
                      </p>
                      {narratingChapterId === 'exploration' && (
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                          <MiniAudioEqualizer active={isAudioPlaying} />
                          <span>Listening</span>
                        </span>
                      )}
                    </div>
                    <h2 className="type-title-2 measure-title mt-2.5">
                      <ReadAloudProse
                        segmentId="exploration"
                        partKey="heading"
                        text={project.exploration.heading}
                      />
                    </h2>
                    <p className="type-body measure-prose mt-5">
                      <ReadAloudProse
                        segmentId="exploration"
                        partKey="intro"
                        text={project.exploration.intro}
                      />
                    </p>

                    {/* Rounded iOS Iteration Switcher */}
                    <div className="mt-9 rounded-[20px] bg-[var(--apple-bg-secondary)] p-6 sm:p-8">
                      <div
                        role="tablist"
                        aria-label="Design exploration iterations"
                        className="apple-segmented"
                      >
                        {project.exploration.iterations.map((iter, idx) => {
                          const selected = idx === activeIterationIndex;
                          const total = project.exploration.iterations.length;
                          return (
                            <button
                              key={iter.label}
                              id={`iteration-tab-${project.slug}-${idx}`}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              aria-controls={`iteration-panel-${project.slug}`}
                              tabIndex={selected ? 0 : -1}
                              onClick={() => {
                                if (activeIterationIndex !== idx) {
                                  playTick();
                                  setActiveIterationIndex(idx);
                                }
                              }}
                              onKeyDown={(event) => {
                                if (event.key === 'ArrowRight') {
                                  event.preventDefault();
                                  const next = (idx + 1) % total;
                                  playTick();
                                  setActiveIterationIndex(next);
                                  document
                                    .getElementById(`iteration-tab-${project.slug}-${next}`)
                                    ?.focus();
                                } else if (event.key === 'ArrowLeft') {
                                  event.preventDefault();
                                  const prev = (idx - 1 + total) % total;
                                  playTick();
                                  setActiveIterationIndex(prev);
                                  document
                                    .getElementById(`iteration-tab-${project.slug}-${prev}`)
                                    ?.focus();
                                }
                              }}
                              className={`apple-segmented-item px-4 py-1.5 text-[13px] ${
                                selected
                                  ? 'text-[var(--apple-label-primary)]'
                                  : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                              }`}
                            >
                              {selected && (
                                <motion.span
                                  layoutId={`iteration-pill-${project.slug}`}
                                  transition={SPRING_SEGMENT}
                                  className="apple-pill-shadow absolute inset-0 rounded-full bg-[var(--apple-control-thumb)]"
                                />
                              )}
                              <span className="relative z-10">
                                {iter.label}: {iter.stage}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div
                        id={`iteration-panel-${project.slug}`}
                        role="tabpanel"
                        aria-labelledby={`iteration-tab-${project.slug}-${activeIterationIndex}`}
                        className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2"
                      >
                        <div className="apple-surface-subtle rounded-[20px] p-6">
                          <p className="type-caption text-[var(--apple-label-tertiary)]">
                            What was explored
                          </p>
                          <p className="mt-2.5 text-[15.5px] leading-[1.56] tracking-[-0.012em] text-[var(--apple-label-primary)]">
                            <ReadAloudProse
                              segmentId="exploration"
                              partKey={`iter-summary-${activeIterationIndex}`}
                              text={activeIteration.summary}
                            />
                          </p>
                        </div>
                        <div className="apple-surface-subtle rounded-[20px] p-6">
                          <p className="type-caption text-[var(--apple-link)]">
                            Design decision
                          </p>
                          <p className="type-callout mt-2.5">
                            <ReadAloudProse
                              segmentId="exploration"
                              partKey={`iter-decision-${activeIterationIndex}`}
                              text={activeIteration.decision}
                            />
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </motion.section>

              {/* Standalone Color System Bento (StallSync Brand only) */}
              {isBrandVisualStudy && (
                <div className="pt-4">
                  <BrandColorBento borderRadius={brandImageRadius} />
                </div>
              )}

              {/* 06 (Full) / 04 (Skim): The Solution + Interactive Study + Genuine Inline Gallery */}
              <motion.section
                id="solution"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_REVEAL}
                transition={{ duration: 0.5, ease: EASE_APPLE }}
                className={`narrating-section ${chapterScrollMarginClass} ${
                  isBrandVisualStudy
                    ? 'pt-10'
                    : 'narrating-section-divided border-t border-[var(--apple-separator)] pt-16'
                } ${
                  narratingChapterId === 'solution'
                    ? 'narrating-section-active'
                    : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <p
                    className={`type-eyebrow transition-colors duration-300 ${
                      narratingChapterId === 'solution'
                        ? 'text-[var(--apple-link)]'
                        : 'text-[var(--apple-label-tertiary)]'
                    }`}
                  >
                    {isSkim ? '04 · Prototype & Visuals' : '06 · The Solution'}
                  </p>
                  {narratingChapterId === 'solution' && (
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                      <MiniAudioEqualizer active={isAudioPlaying} />
                      <span>Listening</span>
                    </span>
                  )}
                </div>
                <h2 className="type-title-2 measure-title mt-2.5">
                  <ReadAloudProse
                    segmentId="solution"
                    partKey="heading"
                    text={project.solution.heading}
                  />
                </h2>
                <p className="type-body measure-prose mt-5">
                  <ReadAloudProse
                    segmentId="solution"
                    partKey="intro"
                    text={project.solution.intro}
                  />
                </p>

                {!isBrandVisualStudy && (
                  <>
                    <div className="mt-9">
                      <div className="mb-4">
                        <h3 className="type-title-3 text-[20px]">
                          <ReadAloudProse
                            segmentId="solution"
                            partKey="prototype-title"
                            text={project.solution.prototypeTitle}
                          />
                        </h3>
                        <p className="type-callout measure-prose mt-1.5">
                          <ReadAloudProse
                            segmentId="solution"
                            partKey="prototype-caption"
                            text={project.solution.prototypeCaption}
                          />
                        </p>
                      </div>
                      <CaseStudyPrototype kind={project.prototypeKind} />
                    </div>

                    {/* System Architecture Diagram / Design Token Demo */}
                    <CaseStudyDiagram kind={project.prototypeKind} />
                  </>
                )}

                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {project.solution.highlights.map((highlight, idx) => (
                    <div
                      key={highlight.title}
                      className="rounded-[20px] bg-[var(--apple-bg-secondary)] p-6 sm:p-7"
                    >
                      <h3 className="type-headline text-[18px]">
                        <ReadAloudProse
                          segmentId="solution"
                          partKey={`highlight-title-${idx}`}
                          text={highlight.title}
                        />
                      </h3>
                      <p className="type-callout mt-2.5">
                        <ReadAloudProse
                          segmentId="solution"
                          partKey={`highlight-body-${idx}`}
                          text={highlight.body}
                        />
                      </p>
                    </div>
                  ))}
                </div>

                {/* Inline Visual Gallery from genuine available project assets */}
                {project.solution.gallery.length > 0 && (
                  <div className="mt-10">
                    <p className="type-caption mb-4 text-[var(--apple-label-tertiary)]">
                      Visual Study{' '}
                      {project.solution.gallery.length > 1
                        ? `· ${project.solution.gallery.length} plates`
                        : 'Plate'}
                    </p>

                    {isBrandVisualStudy ? (
                      <div className="space-y-3">
                        {project.solution.gallery.map((item) => {
                          if (
                            item.id === 'stallsync-typography-motion' ||
                            item.id === 'stallsync-iphone-app-icon-mockup' ||
                            item.id === 'stallsync-logo-bento-tagline' ||
                            item.id === 'stallsync-logo-bento-vertical' ||
                            item.id === 'stallsync-logo-bento-alt' ||
                            item.id === 'stallsync-vector-logo-gif' ||
                            item.id === 'stallsync-cap-merch-2' ||
                            item.id === 'stallsync-cap-in-use' ||
                            item.id === 'stallsync-pattern-2'
                          ) {
                            return null;
                          }
                          if (item.id === 'stallsync-business-card-1') {
                            return (
                              <div
                                key="stallsync-business-card-pair"
                                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                              >
                                {renderBrandGalleryFigure(item)}
                                {renderBrandGalleryFigure({
                                  ...item,
                                  id: `${item.id}-repeat`,
                                })}
                              </div>
                            );
                          }
                          if (item.id === 'stallsync-pattern-1') {
                            const pattern2Item = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-pattern-2',
                            );
                            return (
                              <div
                                key="stallsync-pattern-pair"
                                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                              >
                                {renderBrandGalleryFigure(item, {
                                  figureClassName: 'aspect-[3/4]',
                                  imageClassName: 'block h-full w-full object-cover object-center',
                                  fillContainer: true,
                                })}
                                {pattern2Item &&
                                  renderBrandGalleryFigure(pattern2Item, {
                                    figureClassName: 'aspect-[3/4]',
                                    imageClassName: 'block h-full w-full object-cover object-center',
                                    fillContainer: true,
                                  })}
                              </div>
                            );
                          }
                          if (item.id === 'stallsync-cap-merch') {
                            const cap2Item = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-cap-merch-2',
                            );
                            const capInUseItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-cap-in-use',
                            );
                            return (
                              <div
                                key="stallsync-cap-pair"
                                className="grid grid-cols-1 gap-3 sm:grid-cols-[1.251fr_0.929fr_0.856fr]"
                              >
                                {renderBrandGalleryFigure(item)}
                                {cap2Item && renderBrandGalleryFigure(cap2Item)}
                                {capInUseItem && renderBrandGalleryFigure(capInUseItem)}
                              </div>
                            );
                          }
                          if (item.id === 'stallsync-logo-bento-primary') {
                            const altItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-logo-bento-alt',
                            );
                            const taglineItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-logo-bento-tagline',
                            );
                            const verticalItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-logo-bento-vertical',
                            );
                            const gifItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-vector-logo-gif',
                            );
                            return (
                              <div key="stallsync-logo-bento" className="space-y-3">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  {renderBrandGalleryFigure(item)}
                                  {altItem && renderBrandGalleryFigure(altItem)}
                                </div>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                  {taglineItem && renderBrandGalleryFigure(taglineItem)}
                                  {verticalItem && renderBrandGalleryFigure(verticalItem)}
                                  {gifItem && renderBrandGalleryFigure(gifItem)}
                                </div>
                              </div>
                            );
                          }
                          if (item.id === 'stallsync-app-icon-01') {
                            const mockupItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-iphone-app-icon-mockup',
                            );
                            return (
                              <div
                                key="stallsync-app-icon-pair"
                                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                              >
                                {renderBrandGalleryFigure(item, {
                                  figureClassName: 'aspect-square',
                                  imageClassName: 'block h-full w-full object-cover object-center',
                                  fillContainer: true,
                                })}
                                {mockupItem &&
                                  renderBrandGalleryFigure(mockupItem, {
                                    figureClassName: 'aspect-square',
                                    imageClassName: 'block h-full w-full object-cover object-center',
                                    fillContainer: true,
                                  })}
                              </div>
                            );
                          }
                          if (item.id === 'stallsync-typography') {
                            const motionItem = project.solution.gallery.find(
                              (g) => g.id === 'stallsync-typography-motion',
                            );
                            return (
                              <div key="stallsync-typography-pair">
                                <div className="grid grid-cols-1 gap-3 sm:h-[540px] sm:grid-cols-2 lg:h-[640px]">
                                  {motionItem &&
                                    renderBrandGalleryFigure(motionItem, {
                                      figureClassName: 'h-full',
                                      imageClassName: 'block h-full w-full object-contain object-center',
                                      buttonBgClass: 'bg-[#f8f7f3]',
                                      fillContainer: true,
                                      overrideSrc: typographyMotionFrames[typographyFrameIdx],
                                    })}
                                  {renderBrandGalleryFigure(item, {
                                    figureClassName: 'h-full',
                                    imageClassName: 'block h-full w-full object-contain object-center',
                                    buttonBgClass: 'bg-[#0f3e2c]',
                                    fillContainer: true,
                                  })}
                                </div>
                                <div className="mt-1.5 flex justify-end print:hidden">
                                  <div
                                    role="group"
                                    aria-label="Typography GIF interval"
                                    className="inline-flex items-center gap-0.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/80 p-0.5"
                                  >
                                    <span className="pl-2 pr-1 text-[10.5px] font-medium text-[var(--apple-label-tertiary)]">
                                      Speed
                                    </span>
                                    {([500, 800, 1200, 1600, 2000] as const).map((ms) => (
                                      <button
                                        key={ms}
                                        type="button"
                                        onClick={() => {
                                          playTick();
                                          setTypographyIntervalMs(ms);
                                        }}
                                        aria-pressed={typographyIntervalMs === ms}
                                        className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                          typographyIntervalMs === ms
                                            ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                                            : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
                                        }`}
                                      >
                                        {(ms / 1000).toFixed(1)}s
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return renderBrandGalleryFigure(item);
                        })}
                      </div>
                    ) : (
                      <div
                        className={
                          project.solution.gallery.length === 1
                            ? 'grid grid-cols-1 gap-5'
                            : 'grid grid-cols-1 gap-5 sm:grid-cols-2'
                        }
                      >
                        {project.solution.gallery.map((item) => {
                          const lbIdx = getLightboxIndexForSrc(item.src);
                          return (
                            <figure key={item.id}>
                              <div className="group relative">
                                <button
                                  type="button"
                                  onClick={() => {
                                    playTap();
                                    setLightboxIndex(lbIdx);
                                  }}
                                  aria-label={`Inspect ${item.alt} full screen`}
                                  className="cursor-magnifier group relative block w-full overflow-hidden rounded-[20px] bg-[var(--apple-bg-secondary)] text-left ring-1 ring-inset ring-black/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] dark:ring-white/[0.07]"
                                >
                                  <div
                                    className={
                                      item.aspect === '16:9'
                                        ? 'aspect-[16/9] w-full overflow-hidden'
                                        : 'aspect-[4/3] w-full overflow-hidden'
                                    }
                                  >
                                    <img
                                      src={item.src}
                                      alt={item.alt}
                                      width={coverDims.width}
                                      height={coverDims.height}
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]"
                                    />
                                  </div>
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.16] bg-black/45 text-white/90 opacity-75 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-95 sm:-translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100 print:hidden"
                                  >
                                    <ZoomIn size={13.5} strokeWidth={1.75} />
                                  </span>
                                </button>
                                <LikeButton
                                  id={`media:${project.slug}:gallery:${item.id}`}
                                  variant="overlay"
                                  ariaLabel={`Like ${item.alt}`}
                                  className="absolute bottom-3.5 right-3.5 z-10 print:hidden"
                                />
                              </div>
                              <figcaption className="mt-2.5 truncate text-[12px] font-normal leading-[1.35] tracking-[-0.005em] text-[var(--apple-label-tertiary)] opacity-75">
                                {item.caption}
                              </figcaption>
                            </figure>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Before / After Comparator — rendered ONLY when genuine before/after assets exist */}
                {project.beforeAfter && (
                  <div className="mt-10">
                    <p className="type-caption mb-4 text-[var(--apple-label-tertiary)]">
                      Before &amp; After Comparison
                    </p>
                    <BeforeAfterComparator
                      beforeSrc={project.beforeAfter.beforeSrc}
                      beforeAlt={project.beforeAfter.beforeAlt}
                      beforeLabel={project.beforeAfter.beforeLabel}
                      afterSrc={project.beforeAfter.afterSrc}
                      afterAlt={project.beforeAfter.afterAlt}
                      afterLabel={project.beforeAfter.afterLabel}
                      caption={project.beforeAfter.caption}
                    />
                  </div>
                )}

                {/* In Skim Mode (when no full-width brandShowcase splits below), offer one-click upgrade */}
                {isSkim && !project.brandShowcase && (
                  <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] p-6 sm:flex-row sm:items-center print:hidden">
                    <div>
                      <p className="type-headline text-[16px]">
                        Want the complete research, iterations, and reflections?
                      </p>
                      <p className="type-footnote mt-1 font-normal text-[var(--apple-label-secondary)]">
                        Full Story includes all {metrics.chapterCount} chapters ({metrics.readMinutes} min read).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDepthChange('full')}
                      className="apple-btn-primary shrink-0"
                    >
                      Read Full Story
                    </button>
                  </div>
                )}
              </motion.section>

              {/* Standard single-container flow for non-brand case studies */}
              {!project.brandShowcase && (
                <>
                  {/* 07. Reflections (Full Story only) */}
                  {!isSkim && (
                    <motion.section
                      id="reflections"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={VIEWPORT_REVEAL}
                      transition={{ duration: 0.5, ease: EASE_APPLE }}
                      className={`narrating-section narrating-section-divided ${chapterScrollMarginClass} border-t border-[var(--apple-separator)] pt-16 ${
                        narratingChapterId === 'reflections'
                          ? 'narrating-section-active'
                          : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <p
                          className={`type-eyebrow transition-colors duration-300 ${
                            narratingChapterId === 'reflections'
                              ? 'text-[var(--apple-link)]'
                              : 'text-[var(--apple-label-tertiary)]'
                          }`}
                        >
                          07 · Reflections &amp; Learnings
                        </p>
                        {narratingChapterId === 'reflections' && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                            <MiniAudioEqualizer active={isAudioPlaying} />
                            <span>Listening</span>
                          </span>
                        )}
                      </div>
                      <h2 className="type-title-2 measure-title mt-2.5">
                        <ReadAloudProse
                          segmentId="reflections"
                          partKey="heading"
                          text={project.reflections.heading}
                        />
                      </h2>
                      <p className="type-body measure-prose mt-5">
                        <ReadAloudProse
                          segmentId="reflections"
                          partKey="summary"
                          text={project.reflections.summary}
                        />
                      </p>

                      <div className="mt-9 rounded-[20px] bg-[var(--apple-bg-secondary)] p-7 sm:p-8">
                        <p className="type-headline text-[15px]">Key takeaways</p>
                        <ul className="measure-prose mt-4 space-y-3.5 text-[15.5px] leading-[1.58] tracking-[-0.011em] text-[var(--apple-label-secondary)]">
                          {project.reflections.learnings.map((learning, idx) => (
                            <li key={learning} className="flex items-start gap-3">
                              <span
                                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--apple-blue)]"
                                aria-hidden="true"
                              />
                              <span>
                                <ReadAloudProse
                                  segmentId="reflections"
                                  partKey={`learning-${idx}`}
                                  text={learning}
                                />
                              </span>
                            </li>
                          ))}
                        </ul>

                        <p className="type-callout measure-prose mt-7 border-t border-[var(--apple-separator)] pt-5">
                          <span className="font-semibold text-[var(--apple-label-primary)]">
                            Looking ahead:{' '}
                          </span>
                          <ReadAloudProse
                            segmentId="reflections"
                            partKey="next"
                            text={project.reflections.nextDirections}
                          />
                        </p>
                      </div>
                    </motion.section>
                  )}

                  {/* Unified end-of-reading appreciation & share band */}
                  <CaseStudyShareBar project={project} onNavigate={onNavigate} />
                </>
              )}
            </div>
          </ReadAloudSyncProvider>
        </div>

        {!project.brandShowcase && (
          <>
            {/* Sentinel marking transition beyond case study reading body into next sections */}
            <div ref={narrativeEndRef} aria-hidden="true" className="h-px w-full" />

            {/* Project-scoped verified testimonials (hidden when none exist — P1.10) */}
            <TestimonialsSection
              entries={VERIFIED_TESTIMONIALS}
              projectSlug={project.slug}
              eyebrow="Project Recommendation"
              heading={`Perspectives on ${project.title}.`}
            />

            {/* Contextually Recommended Related Projects (P1.11) */}
            <div className="print:hidden">
              <RelatedProjectsSection
                recommendations={relatedRecommendations}
                onNavigate={onNavigate}
              />
            </div>
          </>
        )}
      </div>

      {/* Exclusive Width-to-Width Brand Showcase Band (Kanso Roastery only) */}
      {project.brandShowcase && (
        <>
          <section
            aria-label={`${project.title} full-width product & bento showcase`}
            className="mt-14 w-full space-y-16 sm:mt-16 sm:space-y-20"
          >
            {/* 4 Full-Width Studio Product Mockups */}
            <div>
              <div className="mx-auto mb-6 max-w-[1320px] px-5 sm:px-8">
                <div
                  className={
                    usesSidebarColumn
                      ? usesCompactSidebar
                        ? 'grid grid-cols-1 lg:grid-cols-[164px_minmax(0,1fr)] lg:gap-8'
                        : 'grid grid-cols-1 lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-10'
                      : 'mx-auto max-w-[820px]'
                  }
                >
                  {usesSidebarColumn && <div aria-hidden="true" className="hidden lg:block" />}
                  <div className="min-w-0">
                    <h3 className="type-title-3 text-[20px]">
                      {project.brandShowcase.mockupsTitle}
                    </h3>
                    <p className="type-callout measure-prose mt-1.5">
                      {project.brandShowcase.mockupsIntro}
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full space-y-8 px-3 sm:space-y-10 sm:px-5 lg:px-6">
                {project.brandShowcase.fullWidthMockups.map((plate) => {
                  const lbIdx = getLightboxIndexForSrc(plate.src);
                  return (
                    <figure key={plate.id} className="w-full">
                      <div className="group relative">
                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            setLightboxIndex(lbIdx);
                          }}
                          aria-label={`Inspect ${plate.alt} full screen`}
                          className="cursor-magnifier group relative block w-full overflow-hidden rounded-[18px] bg-[var(--apple-bg-secondary)] text-left ring-1 ring-inset ring-black/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] sm:rounded-[22px] dark:ring-white/[0.07]"
                        >
                          <div className="aspect-[16/9] max-h-[82vh] w-full overflow-hidden">
                            <img
                              src={plate.src}
                              alt={plate.alt}
                              width={1376}
                              height={768}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.012]"
                            />
                          </div>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.16] bg-black/45 text-white/90 opacity-75 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-95 sm:-translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100 print:hidden"
                          >
                            <ZoomIn size={14} strokeWidth={1.75} />
                          </span>
                        </button>
                        <LikeButton
                          id={`media:${project.slug}:plate:${plate.id}`}
                          variant="overlay"
                          ariaLabel={`Like ${plate.alt}`}
                          className="absolute bottom-3.5 right-3.5 z-10 print:hidden"
                        />
                      </div>
                      <figcaption className="mt-2.5 truncate px-2 text-[12px] font-normal leading-[1.35] tracking-[-0.005em] text-[var(--apple-label-tertiary)] opacity-75 sm:px-3">
                        {plate.caption}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>

            {/* Full-Width Single Bento Grid (4 Tiles, No Outer Gray Container) */}
            <div>
              <div className="mx-auto mb-6 max-w-[1320px] px-5 sm:px-8">
                <div
                  className={
                    usesSidebarColumn
                      ? usesCompactSidebar
                        ? 'grid grid-cols-1 lg:grid-cols-[164px_minmax(0,1fr)] lg:gap-8'
                        : 'grid grid-cols-1 lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-10'
                      : 'mx-auto max-w-[820px]'
                  }
                >
                  {usesSidebarColumn && <div aria-hidden="true" className="hidden lg:block" />}
                  <div className="min-w-0">
                    <h3 className="type-title-3 text-[20px]">
                      {project.brandShowcase.bentoTitle}
                    </h3>
                    <p className="type-callout measure-prose mt-1.5">
                      {project.brandShowcase.bentoIntro}
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full px-3 sm:px-5 lg:px-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:h-[600px] lg:grid-cols-12 lg:grid-rows-2 xl:h-[640px]">
                  {project.brandShowcase.bentoItems.map((tile) => {
                    const lbIdx = getLightboxIndexForSrc(tile.src);
                    const spanClass =
                      tile.span === 'hero-left'
                        ? 'aspect-[4/3] sm:col-span-2 lg:col-span-6 lg:row-span-2 lg:aspect-auto lg:h-full'
                        : tile.span === 'top-mid'
                          ? 'aspect-square lg:col-span-3 lg:row-span-1 lg:aspect-auto lg:h-full'
                          : tile.span === 'top-right'
                            ? 'aspect-[4/3] lg:col-span-3 lg:row-span-1 lg:aspect-auto lg:h-full'
                            : 'aspect-[16/10] sm:col-span-2 lg:col-span-6 lg:row-span-1 lg:aspect-auto lg:h-full';

                    return (
                      <div key={tile.id} className={`group relative ${spanClass}`}>
                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            setLightboxIndex(lbIdx);
                          }}
                          aria-label={`Inspect ${tile.alt} full screen`}
                          className="cursor-magnifier group relative block h-full w-full overflow-hidden rounded-[18px] bg-[var(--apple-bg-secondary)] text-left ring-1 ring-inset ring-black/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--apple-bg)] sm:rounded-[22px] dark:ring-white/[0.06]"
                        >
                          <img
                            src={tile.src}
                            alt={tile.alt}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.022]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:opacity-100 group-focus-visible:opacity-100 print:hidden"
                          >
                            <ZoomIn size={12.5} strokeWidth={1.85} />
                          </span>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-4 pb-3.5 pr-20 pt-10 opacity-0 transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:opacity-100 group-focus-visible:opacity-100"
                          >
                            <span className="truncate text-[12px] font-medium leading-[1.35] tracking-[-0.008em] text-white/90">
                              {tile.caption}
                            </span>
                          </div>
                        </button>
                        <LikeButton
                          id={`media:${project.slug}:bento:${tile.id}`}
                          variant="overlay"
                          ariaLabel={`Like ${tile.alt}`}
                          className="absolute bottom-3.5 right-3.5 z-10 print:hidden"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Resumed Editorial Closing Band (07 Reflections, Share, Testimonials, Related) */}
          <div className="mx-auto max-w-[1320px] px-5 pb-32 pt-20 sm:px-8">
            <div
              className={
                usesSidebarColumn
                  ? usesCompactSidebar
                    ? 'grid grid-cols-1 gap-10 lg:grid-cols-[164px_minmax(0,1fr)] lg:gap-8'
                    : 'grid grid-cols-1 gap-10 lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-10'
                  : 'mx-auto max-w-[820px]'
              }
            >
              {usesSidebarColumn && (
                <aside
                  data-focus-chrome="true"
                  className="relative z-30 hidden lg:block print:hidden"
                >
                  <div className="sticky top-24">
                    <TableOfContents
                      variant={tocVariant}
                      chapters={chapters}
                      activeChapter={activeChapter}
                      readingProgress={readingProgress}
                      narratingChapterId={narratingChapterId}
                      onSelectChapter={scrollToChapter}
                      layoutNamespace={`case-${project.slug}-${readingDepth}-closing`}
                      scrollIndexLineStyle="micro"
                    />
                    <TocQuickActions onNavigate={onNavigate} />
                  </div>
                </aside>
              )}

              <div className="min-w-0 space-y-24">
                {isSkim && (
                  <div className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] p-6 sm:flex-row sm:items-center print:hidden">
                    <div>
                      <p className="type-headline text-[16px]">
                        Want the complete research, iterations, and reflections?
                      </p>
                      <p className="type-footnote mt-1 font-normal text-[var(--apple-label-secondary)]">
                        Full Story includes all {metrics.chapterCount} chapters ({metrics.readMinutes} min read).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDepthChange('full')}
                      className="apple-btn-primary shrink-0"
                    >
                      Read Full Story
                    </button>
                  </div>
                )}

                {!isSkim && (
                  <ReadAloudSyncProvider
                    segments={narrationSegments}
                    snapshot={audioSnapshot}
                    variant="v1"
                    onSeekSentence={handleTranscriptSeek}
                  >
                    <motion.section
                      id="reflections"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={VIEWPORT_REVEAL}
                      transition={{ duration: 0.5, ease: EASE_APPLE }}
                      className={`narrating-section narrating-section-divided ${chapterScrollMarginClass} border-t border-[var(--apple-separator)] pt-16 ${
                        narratingChapterId === 'reflections'
                          ? 'narrating-section-active'
                          : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <p
                          className={`type-eyebrow transition-colors duration-300 ${
                            narratingChapterId === 'reflections'
                              ? 'text-[var(--apple-link)]'
                              : 'text-[var(--apple-label-tertiary)]'
                          }`}
                        >
                          07 · Reflections &amp; Learnings
                        </p>
                        {narratingChapterId === 'reflections' && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[-0.008em] text-[var(--apple-link)]">
                            <MiniAudioEqualizer active={isAudioPlaying} />
                            <span>Listening</span>
                          </span>
                        )}
                      </div>
                      <h2 className="type-title-2 measure-title mt-2.5">
                        <ReadAloudProse
                          segmentId="reflections"
                          partKey="heading"
                          text={project.reflections.heading}
                        />
                      </h2>
                      <p className="type-body measure-prose mt-5">
                        <ReadAloudProse
                          segmentId="reflections"
                          partKey="summary"
                          text={project.reflections.summary}
                        />
                      </p>

                      <div className="mt-9 rounded-[20px] bg-[var(--apple-bg-secondary)] p-7 sm:p-8">
                        <p className="type-headline text-[15px]">Key takeaways</p>
                        <ul className="measure-prose mt-4 space-y-3.5 text-[15.5px] leading-[1.58] tracking-[-0.011em] text-[var(--apple-label-secondary)]">
                          {project.reflections.learnings.map((learning, idx) => (
                            <li key={learning} className="flex items-start gap-3">
                              <span
                                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--apple-blue)]"
                                aria-hidden="true"
                              />
                              <span>
                                <ReadAloudProse
                                  segmentId="reflections"
                                  partKey={`learning-${idx}`}
                                  text={learning}
                                />
                              </span>
                            </li>
                          ))}
                        </ul>

                        <p className="type-callout measure-prose mt-7 border-t border-[var(--apple-separator)] pt-5">
                          <span className="font-semibold text-[var(--apple-label-primary)]">
                            Looking ahead:{' '}
                          </span>
                          <ReadAloudProse
                            segmentId="reflections"
                            partKey="next"
                            text={project.reflections.nextDirections}
                          />
                        </p>
                      </div>
                    </motion.section>
                  </ReadAloudSyncProvider>
                )}

                <CaseStudyShareBar project={project} />
              </div>
            </div>

            <div ref={narrativeEndRef} aria-hidden="true" className="h-px w-full" />

            <TestimonialsSection
              entries={VERIFIED_TESTIMONIALS}
              projectSlug={project.slug}
              eyebrow="Project Recommendation"
              heading={`Perspectives on ${project.title}.`}
            />

            <div className="print:hidden">
              <RelatedProjectsSection
                recommendations={relatedRecommendations}
                onNavigate={onNavigate}
              />
            </div>
          </div>
        </>
      )}

      {/* Compact Mobile Bottom Reading Bar (<768px — P2.8) */}
      <MobileReadingBar
        chapters={chapters}
        activeChapter={activeChapter}
        readingProgress={readingProgress}
        isAudioPlaying={isAudioPlaying}
        narratingChapterId={narratingChapterId}
        onSelectChapter={scrollToChapter}
        onJumpToAudioPlayer={() => scrollToElementById(AUDIO_PLAYER_ANCHOR_ID)}
      />

      <Lightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </article>
  );
}
