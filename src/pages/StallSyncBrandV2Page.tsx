import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import {
  STALLSYNC_BRAND_V2_CHAPTERS,
  STALLSYNC_V2_ASSETS,
  STALLSYNC_V2_CONCLUSION,
  STALLSYNC_V2_DIGITAL,
  STALLSYNC_V2_FUTURE_SLOTS,
  STALLSYNC_V2_IDENTITY,
  STALLSYNC_V2_LOGO_SYSTEM,
  STALLSYNC_V2_META,
  STALLSYNC_V2_OVERVIEW,
  STALLSYNC_V2_PALETTE,
  STALLSYNC_V2_PHYSICAL,
  STALLSYNC_V2_SHARE_PROXY,
  type BrandVisualAsset,
} from '../data/stallsyncBrandV2';
import {
  BottomViewportFade,
  BrandRevealPlate,
  CampaignCarousel,
  EditorialPlaceholderNote,
} from '../components/stallsync-v2/BrandV2Primitives';
import {
  AnimatedCopyIcon,
  AnimatedFileTextIcon,
} from '../components/icons/AnimatedLucide';
import { WaterWaveToc, type LeftTocMode } from '../components/stallsync-v2/WaterWaveToc';
import { V2CaseStudyToc } from '../components/V2CaseStudyToc';
import { TestimonialShowcase } from '../components/stallsync-v2/TestimonialShowcase';
import { CaseStudyShareBar } from '../components/CaseStudyShareBar';
import { Lightbox, type LightboxImage } from '../components/Lightbox';
import { RelatedProjectsSection } from '../components/RelatedProjectsSection';
import type { TocChapter } from '../components/TableOfContents';
import { EASE_APPLE } from '../utils/motion';
import { getRelatedProjects, type TocVariant } from '../utils/portfolio';
import {
  ANCHOR_BREATHING_ROOM_PX,
  STICKY_HEADER_HEIGHT_PX,
  STICKY_SUBNAV_HEIGHT_PX,
  prefersReducedMotion,
  resolveActiveSectionId,
  scrollToElementById,
} from '../utils/scroll';
import { playSuccessChime, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';

interface StallSyncBrandV2PageProps {
  tocVariant: TocVariant;
  onNavigate: (path: string) => void;
  onOpenResume?: () => void;
  /** When rendered inside the isolated V2 portfolio shell (Geist + V2 TOC + liquid cursor) */
  v2Mode?: boolean;
  activeCursorZone?: string | null;
}

const ORDERED_V2_ASSETS: BrandVisualAsset[] = [
  STALLSYNC_V2_META.cover,
  STALLSYNC_V2_ASSETS.conceptReveal,
  STALLSYNC_V2_ASSETS.lockupAlt,
  STALLSYNC_V2_ASSETS.lockupPrimary,
  STALLSYNC_V2_ASSETS.lockupMatrix,
  STALLSYNC_V2_ASSETS.logoGrid,
  STALLSYNC_V2_ASSETS.vectorMotionGif,
  STALLSYNC_V2_ASSETS.lockupVertical,
  STALLSYNC_V2_ASSETS.typographyMotion,
  STALLSYNC_V2_ASSETS.lockupTagline,
  STALLSYNC_V2_ASSETS.typographySpecimen,
  STALLSYNC_V2_ASSETS.patternCanopy,
  STALLSYNC_V2_ASSETS.patternDiamond,
  STALLSYNC_V2_ASSETS.appIconTile,
  STALLSYNC_V2_ASSETS.appIconDock,
  STALLSYNC_V2_ASSETS.browserFavicon,
  STALLSYNC_V2_ASSETS.appDrawerMobile,
  STALLSYNC_V2_ASSETS.organizerPush,
  STALLSYNC_V2_ASSETS.festiveIcons,
  STALLSYNC_V2_ASSETS.capCrown,
  STALLSYNC_V2_ASSETS.capHardware,
  STALLSYNC_V2_ASSETS.capInUse,
  STALLSYNC_V2_ASSETS.businessCardsAlt,
  STALLSYNC_V2_ASSETS.toteBag,
  STALLSYNC_V2_ASSETS.campaignHost,
  STALLSYNC_V2_ASSETS.campaignVendor,
];

const HEADING_CLASS =
  'text-[16px] font-medium leading-[1.35] tracking-[-0.01em] text-[var(--apple-label-primary)]';

export function StallSyncBrandV2Page({
  tocVariant,
  onNavigate,
  onOpenResume,
  v2Mode = false,
  activeCursorZone = null,
}: StallSyncBrandV2PageProps) {
  const [activeChapter, setActiveChapter] = useState<string>('overview');
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [glyphFrameIdx, setGlyphFrameIdx] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [lockupLayout, setLockupLayout] = useState<'stacked' | 'side-by-side'>('stacked');
  const [colorLayout, setColorLayout] = useState<'v1' | 'v2'>('v2');
  const [perplexityPinned, setPerplexityPinned] = useState<boolean>(false);
  const [activeLeftTocMode, setActiveLeftTocMode] = useState<LeftTocMode>(() => {
    try {
      const saved = window.localStorage.getItem('stallsync_v2_toc_mode');
      if (
        saved === 'wave' ||
        saved === 'scrubber' ||
        saved === 'classic' ||
        saved === 'perplexity'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage restrictions
    }
    return 'scrubber';
  });
  const isPerplexityMode = activeLeftTocMode === 'perplexity';
  const isRailPinnedLayout = isPerplexityMode && perplexityPinned;
  const showHoverTags = false;
  const radiusPx = 6;

  const copyResetTimerRef = useRef<number | null>(null);
  const programmaticScrollTargetRef = useRef<string | null>(null);
  const programmaticUnlockTimerRef = useRef<number | null>(null);
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(() => {
    const email = SITE_CONFIG.email;
    const markCopied = () => {
      playSuccessChime();
      setCopiedEmail(true);
      showToast(`Email copied · ${email}`);
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(markCopied).catch(markCopied);
    } else {
      markCopied();
    }
  }, []);

  const chapters: TocChapter[] = useMemo(
    () =>
      STALLSYNC_BRAND_V2_CHAPTERS.map((c) => ({
        id: c.id,
        num: c.number,
        label: c.label,
      })),
    [],
  );

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setGlyphFrameIdx((prev) => (prev + 1) % STALLSYNC_V2_ASSETS.typographyFrames.length);
    }, 900);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setReadingProgress(0);
      } else {
        setReadingProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const headerOffsetPx =
      tocVariant === 'apple-local-nav'
        ? STICKY_HEADER_HEIGHT_PX + STICKY_SUBNAV_HEIGHT_PX + ANCHOR_BREATHING_ROOM_PX
        : STICKY_HEADER_HEIGHT_PX + ANCHOR_BREATHING_ROOM_PX;

    const intersectingIds = new Set<string>();
    let rafId: number | null = null;

    const syncActiveSection = () => {
      if (programmaticScrollTargetRef.current) {
        const targetEl = document.getElementById(programmaticScrollTargetRef.current);
        if (targetEl) {
          const dist = Math.abs(targetEl.getBoundingClientRect().top - headerOffsetPx);
          if (dist > 32) return;
        }
        programmaticScrollTargetRef.current = null;
      }

      const viewportHeight = window.innerHeight || 900;
      const isAtPageBottom =
        window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 24;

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
    window.addEventListener('touchstart', clearProgrammaticLock, { passive: true });
    syncActiveSection();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('wheel', clearProgrammaticLock);
      window.removeEventListener('touchstart', clearProgrammaticLock);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      clearProgrammaticLock();
    };
  }, [chapters, tocVariant]);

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

  const lightboxImages: LightboxImage[] = useMemo(
    () =>
      ORDERED_V2_ASSETS.map((asset) => ({
        src: asset.src,
        alt: asset.alt,
        caption: asset.caption,
        kind: 'image',
      })),
    [],
  );

  const inspectAsset = useCallback((assetId: string) => {
    const idx = ORDERED_V2_ASSETS.findIndex((item) => item.id === assetId);
    setLightboxIndex(idx >= 0 ? idx : 0);
  }, []);

  const relatedRecommendations = useMemo(
    () => getRelatedProjects(PROJECTS, 'stallsync-brand', 2),
    [],
  );

  const chapterScrollMarginClass =
    tocVariant === 'apple-local-nav'
      ? 'scroll-mt-[var(--scroll-offset-header-subnav)]'
      : 'scroll-mt-[var(--scroll-offset-header)]';

  const currentTypographyFrameSrc =
    STALLSYNC_V2_ASSETS.typographyFrames[glyphFrameIdx] ??
    STALLSYNC_V2_ASSETS.typographyMotion.src;

  return (
    <article className="v2-clean-brand-type bg-transparent pb-20 md:pb-10">
      {/* Mobile / Tablet Sticky Chapter Strip (< lg) */}
      <nav
        aria-label="Case study chapters"
        className="sticky top-[var(--v2-nav-offset,64px)] z-30 border-b border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)]/90 backdrop-blur-xl transition-[top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden print:hidden"
      >
        <div className="mx-auto flex max-w-[1440px] items-center gap-1.5 overflow-x-auto px-5 py-2.5 sm:px-8 no-scrollbar">
          {chapters.map((ch) => {
            const isActive = ch.id === activeChapter;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  playTick();
                  scrollToChapter(ch.id);
                }}
                className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium tracking-[-0.008em] transition-colors duration-200 ${
                  isActive
                    ? 'bg-[var(--apple-label-primary)] text-[var(--apple-bg)]'
                    : 'text-[var(--apple-label-secondary)] hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                <span className="mr-1 opacity-60">{ch.num}</span>
                {ch.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Editorial Grid: Compact Left Metadata + Sticky TOC Rail, or Stretched Full-Width Case Study in Perplexity Mode */}
      <div
        className={`mx-auto max-w-[1440px] px-5 pt-3 sm:px-8 sm:pt-4 ${
          isPerplexityMode
            ? `lg:transition-[padding] lg:duration-300 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isRailPinnedLayout ? 'lg:pl-[264px]' : 'lg:pl-[78px]'
              }`
            : 'lg:grid lg:grid-cols-[176px_minmax(0,1fr)] lg:gap-10'
        }`}
      >
        {/* Left Column: Vertical Role / Scope / Industry + Sticky TOC & Bottom CTAs */}
        <aside
          className={`relative z-30 mb-10 lg:mb-0 ${
            isPerplexityMode
              ? 'lg:fixed lg:left-7 lg:top-1/2 lg:z-40 lg:mb-0 lg:-translate-y-1/2'
              : 'lg:flex lg:flex-col'
          }`}
        >
          {!isPerplexityMode && (
            <dl className="grid grid-cols-3 gap-5 lg:grid-cols-1 lg:gap-6">
              <div className="flex flex-col">
                <dt className="text-[13px] font-medium leading-[20px] tracking-[0.005em] text-[#888888] dark:text-[#98989d]">
                  Role
                </dt>
                <dd className="text-[13px] font-normal leading-[20px] tracking-[0.005em] text-[var(--apple-label-primary)]">
                  {STALLSYNC_V2_META.role.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="text-[13px] font-medium leading-[20px] tracking-[0.005em] text-[#888888] dark:text-[#98989d]">
                  Scope
                </dt>
                <dd className="text-[13px] font-normal leading-[20px] tracking-[0.005em] text-[var(--apple-label-primary)]">
                  {STALLSYNC_V2_META.scope.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="text-[13px] font-medium leading-[20px] tracking-[0.005em] text-[#888888] dark:text-[#98989d]">
                  Industry
                </dt>
                <dd className="text-[13px] font-normal leading-[20px] tracking-[0.005em] text-[var(--apple-label-primary)]">
                  {STALLSYNC_V2_META.industry.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </dd>
              </div>
            </dl>
          )}

          {/* Sticky TOC at top + Quick CTAs pinned to bottom of left rail (hidden in Perplexity mode) */}
          <div
            className={
              v2Mode
                ? 'hidden lg:sticky lg:top-20 lg:mt-8 lg:block'
                : isPerplexityMode
                  ? 'hidden lg:block'
                  : 'hidden lg:sticky lg:top-14 lg:mt-6 lg:flex lg:h-[calc(100vh-4.5rem)] lg:flex-col lg:justify-between'
            }
          >
            {v2Mode ? (
              <V2CaseStudyToc
                chapters={chapters}
                activeChapter={activeChapter}
                onSelectChapter={scrollToChapter}
                cursorInZone={activeCursorZone === 'v2-toc'}
              />
            ) : (
              <WaterWaveToc
                chapters={chapters}
                activeChapter={activeChapter}
                readingProgress={readingProgress}
                tocVariant={tocVariant}
                onSelectChapter={scrollToChapter}
                perplexityPinned={perplexityPinned}
                onTogglePerplexityPin={() => setPerplexityPinned((prev) => !prev)}
                onModeChange={(nextMode) => {
                  setActiveLeftTocMode(nextMode);
                  if (nextMode !== 'perplexity') setPerplexityPinned(false);
                }}
              />
            )}
            {!v2Mode && !isPerplexityMode && (
              <div className="mt-auto flex flex-col gap-0.5 pb-1">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy contact email"
                  className="group/cta flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors duration-200 hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)]"
                >
                  {copiedEmail ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[var(--apple-green)]"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  ) : (
                    <AnimatedCopyIcon className="h-3.5 w-3.5 shrink-0 opacity-75 transition-opacity group-hover/cta:opacity-100" />
                  )}
                  <span>{copiedEmail ? 'Email copied' : 'Copy email'}</span>
                </button>
                {onOpenResume && (
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      onOpenResume();
                    }}
                    aria-label="Open resume"
                    className="group/cta flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors duration-200 hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)]"
                  >
                    <AnimatedFileTextIcon className="h-3.5 w-3.5 shrink-0 opacity-75 transition-opacity group-hover/cta:opacity-100" />
                    <span>Resume</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Wide Right Visual & Editorial Column */}
        <div className="min-w-0 space-y-20 sm:space-y-24">
          {/* Hero Plate First + Title & Combined Context Directly Below */}
          <header id="overview" className={chapterScrollMarginClass}>
            <BrandRevealPlate
              asset={STALLSYNC_V2_META.cover}
              onInspect={() => inspectAsset(STALLSYNC_V2_META.cover.id)}
              likeProjectSlug={STALLSYNC_V2_META.slug}
              radiusPx={radiusPx}
              showHoverTags={showHoverTags}
              clipReveal
              priority
              imageClassName="block h-auto w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.012]"
            />

            <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <h1 className="font-display text-[20px] font-medium leading-[1.3] tracking-[-0.02em] text-[var(--apple-label-primary)]">
                  Bringing Warmth and Clarity
                  <br />
                  to Pop-Up Markets
                </h1>
              </div>

              <div className="lg:col-span-8">
                <div className="max-w-[58ch] space-y-4 text-[14px] font-normal leading-[1.65] tracking-[-0.006em] text-[var(--apple-label-secondary)]">
                  {STALLSYNC_V2_OVERVIEW.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
          </header>

          {/* Brand Snapshot Bento (Milaq-inspired 3-row composition, calibrated for wide desktop) */}
          <section aria-label="Brand snapshot showcase">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-4 sm:h-[230px] lg:h-[275px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.lockupPrimary}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupPrimary.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-[5/3] sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-contain"
                  staggerIndex={0}
                />
              </div>
              <div className="sm:col-span-3 sm:h-[230px] lg:h-[275px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.appIconTile}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.appIconTile.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-square sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-cover"
                  staggerIndex={1}
                />
              </div>
              <div className="sm:col-span-5 sm:h-[230px] lg:h-[275px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.capCrown}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.capCrown.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-[5/3] sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-cover"
                  staggerIndex={2}
                />
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="flex flex-col gap-2.5 sm:col-span-8">
                <div className="sm:h-[225px] lg:h-[280px]">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.browserFavicon}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.browserFavicon.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="aspect-[16/9] sm:h-full sm:aspect-auto"
                    imageClassName="block h-full w-full object-cover"
                    staggerIndex={0}
                  />
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-8">
                  <div className="sm:col-span-4 sm:h-[225px] lg:h-[280px]">
                    <BrandRevealPlate
                      asset={STALLSYNC_V2_ASSETS.appDrawerMobile}
                      onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.appDrawerMobile.id)}
                      likeProjectSlug={STALLSYNC_V2_META.slug}
                      radiusPx={radiusPx}
                      showHoverTags={showHoverTags}
                      className="sm:h-full"
                      aspectClassName="aspect-[16/10] sm:h-full sm:aspect-auto"
                      imageClassName="block h-full w-full object-cover"
                      staggerIndex={0}
                    />
                  </div>
                  <div className="sm:col-span-4 sm:h-[225px] lg:h-[280px]">
                    <BrandRevealPlate
                      asset={STALLSYNC_V2_ASSETS.lockupTagline}
                      onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupTagline.id)}
                      likeProjectSlug={STALLSYNC_V2_META.slug}
                      radiusPx={radiusPx}
                      showHoverTags={showHoverTags}
                      className="sm:h-full"
                      aspectClassName="aspect-square sm:h-full sm:aspect-auto"
                      imageClassName="block h-full w-full object-contain p-2"
                      staggerIndex={1}
                    />
                  </div>
                </div>
              </div>

              <div className="sm:col-span-4 sm:h-[460px] lg:h-[570px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.organizerPush}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.organizerPush.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-[9/11] sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-cover object-center"
                  staggerIndex={2}
                />
              </div>
            </div>
          </section>

          {/* 02 · LOGO & CONCEPT (Concept Reveal -> Construction & Motion -> Rejected Studies -> Final Lockups) */}
          <section id="logo-system" className={chapterScrollMarginClass}>
            <div className="mb-6 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <h2 className={HEADING_CLASS}>{STALLSYNC_V2_LOGO_SYSTEM.heading}</h2>
              </div>
              <div className="lg:col-span-8">
                <p className="max-w-[58ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                  {STALLSYNC_V2_LOGO_SYSTEM.conceptIntro}
                </p>
              </div>
            </div>

            {/* 1. Concept Reveal First */}
            <div className="py-4 sm:py-8 lg:py-10">
              <BrandRevealPlate
                asset={STALLSYNC_V2_ASSETS.conceptReveal}
                onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.conceptReveal.id)}
                likeProjectSlug={STALLSYNC_V2_META.slug}
                radiusPx={radiusPx}
                showHoverTags={showHoverTags}
                aspectClassName="aspect-[4/3] sm:aspect-[16/11] lg:aspect-[3/2]"
                imageClassName="block h-full w-full object-contain"
                clipReveal
                staggerIndex={0}
              />
            </div>

            {/* 2. Construction Grid & Vector Motion Study (2-up) */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2">
              <BrandRevealPlate
                asset={STALLSYNC_V2_ASSETS.logoGrid}
                onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.logoGrid.id)}
                likeProjectSlug={STALLSYNC_V2_META.slug}
                radiusPx={radiusPx}
                showHoverTags={showHoverTags}
                staggerIndex={0}
              />
              <BrandRevealPlate
                asset={STALLSYNC_V2_ASSETS.vectorMotionGif}
                onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.vectorMotionGif.id)}
                likeProjectSlug={STALLSYNC_V2_META.slug}
                radiusPx={radiusPx}
                showHoverTags={showHoverTags}
                staggerIndex={1}
              />
            </div>

            {/* 3. Rejected Logo Studies Slot */}
            <div className="mt-8">
              <EditorialPlaceholderNote label="Rejected Logo Studies">
                {STALLSYNC_V2_LOGO_SYSTEM.rejectedArchiveNote}
              </EditorialPlaceholderNote>
            </div>

            {/* 4. Final Lockups & Matrix */}
            <div className="mt-12 sm:mt-16">
              <div className="mb-5 grid grid-cols-1 items-baseline gap-3 lg:grid-cols-12 lg:gap-10">
                <div className="flex items-center justify-between gap-4 lg:col-span-4">
                  <h3 className={HEADING_CLASS}>Final Lockups</h3>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-8">
                  <p className="max-w-[52ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                    {STALLSYNC_V2_LOGO_SYSTEM.lockupsIntro}
                  </p>
                  <div
                    role="group"
                    aria-label="Logo lockup presentation"
                    className="inline-flex items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)] opacity-70 transition-opacity duration-200 hover:opacity-100"
                  >
                    {(
                      [
                        { id: 'stacked', label: 'Stacked' },
                        { id: 'side-by-side', label: 'Side by side' },
                      ] as const
                    ).map((mode, idx) => (
                      <span key={mode.id} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <span aria-hidden="true" className="opacity-50">·</span>}
                        <button
                          type="button"
                          onClick={() => {
                            playTick();
                            setLockupLayout(mode.id);
                          }}
                          aria-pressed={lockupLayout === mode.id}
                          className={`cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:underline ${
                            lockupLayout === mode.id
                              ? 'font-medium text-[var(--apple-label-primary)]'
                              : 'hover:text-[var(--apple-label-secondary)]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {lockupLayout === 'stacked' ? (
                  <div className="grid grid-cols-1 gap-3">
                    <BrandRevealPlate
                      asset={STALLSYNC_V2_ASSETS.lockupAlt}
                      onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupAlt.id)}
                      likeProjectSlug={STALLSYNC_V2_META.slug}
                      radiusPx={radiusPx}
                      showHoverTags={showHoverTags}
                      staggerIndex={0}
                    />
                    <BrandRevealPlate
                      asset={STALLSYNC_V2_ASSETS.lockupPrimary}
                      onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupPrimary.id)}
                      likeProjectSlug={STALLSYNC_V2_META.slug}
                      radiusPx={radiusPx}
                      showHoverTags={showHoverTags}
                      staggerIndex={1}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:h-[320px] lg:h-[380px]">
                      <BrandRevealPlate
                        asset={STALLSYNC_V2_ASSETS.lockupAlt}
                        onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupAlt.id)}
                        likeProjectSlug={STALLSYNC_V2_META.slug}
                        radiusPx={radiusPx}
                        showHoverTags={showHoverTags}
                        className="sm:h-full"
                        aspectClassName="aspect-[5/3] sm:h-full sm:aspect-auto"
                        imageClassName="block h-full w-full object-contain"
                        staggerIndex={0}
                      />
                    </div>
                    <div className="sm:h-[320px] lg:h-[380px]">
                      <BrandRevealPlate
                        asset={STALLSYNC_V2_ASSETS.lockupPrimary}
                        onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupPrimary.id)}
                        likeProjectSlug={STALLSYNC_V2_META.slug}
                        radiusPx={radiusPx}
                        showHoverTags={showHoverTags}
                        className="sm:h-full"
                        aspectClassName="aspect-[5/3] sm:h-full sm:aspect-auto"
                        imageClassName="block h-full w-full object-contain"
                        staggerIndex={1}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <BrandRevealPlate
                      asset={STALLSYNC_V2_ASSETS.lockupMatrix}
                      onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupMatrix.id)}
                      likeProjectSlug={STALLSYNC_V2_META.slug}
                      radiusPx={radiusPx}
                      showHoverTags={showHoverTags}
                      className="sm:h-full"
                      aspectClassName="aspect-[4800/2640] sm:h-full sm:aspect-auto"
                      imageClassName="block h-full w-full object-cover"
                      clipReveal
                      staggerIndex={0}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <BrandRevealPlate
                      asset={STALLSYNC_V2_ASSETS.lockupVertical}
                      onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupVertical.id)}
                      likeProjectSlug={STALLSYNC_V2_META.slug}
                      radiusPx={radiusPx}
                      showHoverTags={showHoverTags}
                      className="sm:h-full"
                      aspectClassName="aspect-square sm:h-full sm:aspect-auto"
                      imageClassName="block h-full w-full object-cover"
                      staggerIndex={1}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 03 · IDENTITY SYSTEM */}
          <section id="identity" className={chapterScrollMarginClass}>
            {/* Color System */}
            <div>
              <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h2 className={HEADING_CLASS}>{STALLSYNC_V2_IDENTITY.colorHeading}</h2>
                </div>
                <div className="flex flex-wrap items-start justify-between gap-4 lg:col-span-8">
                  <p className="max-w-[54ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                    {STALLSYNC_V2_IDENTITY.colorIntro}
                  </p>
                  <div
                    role="group"
                    aria-label="Color palette presentation"
                    className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] text-[var(--apple-label-tertiary)]"
                  >
                    {(
                      [
                        { id: 'v1', label: 'V1' },
                        { id: 'v2', label: 'V2' },
                      ] as const
                    ).map((mode, idx) => (
                      <span key={mode.id} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <button
                          type="button"
                          onClick={() => setColorLayout(mode.id)}
                          aria-pressed={colorLayout === mode.id}
                          className={`cursor-pointer transition-colors ${
                            colorLayout === mode.id
                              ? 'font-medium text-[var(--apple-label-primary)]'
                              : 'hover:text-[var(--apple-label-secondary)]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {colorLayout === 'v1' ? (
                <div
                  className="grid grid-cols-2 gap-2 sm:grid-cols-12"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  {STALLSYNC_V2_PALETTE.map((swatch) => (
                    <div
                      key={swatch.hex}
                      style={{
                        backgroundColor: swatch.hex,
                        color: swatch.textColor,
                        borderRadius: `${radiusPx}px`,
                      }}
                      className={`${swatch.colClass} ${swatch.heightClass} flex flex-col justify-between p-3.5 sm:p-5 ring-1 ring-inset ring-black/[0.06]`}
                    >
                      <p className="text-[14px] sm:text-[15.5px] font-semibold tracking-[-0.015em]">
                        {swatch.name}
                      </p>
                      <p className="text-[11.5px] sm:text-[12px] font-medium tracking-[0.01em] opacity-85">
                        {swatch.hex}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="grid grid-cols-1 overflow-hidden ring-1 ring-inset ring-black/[0.06] sm:grid-cols-12"
                  style={{
                    borderRadius: `${radiusPx}px`,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  {/* Left Anchor: Full-height Forest Green */}
                  {[STALLSYNC_V2_PALETTE[0]].map((swatch) => (
                    <div
                      key={swatch.hex}
                      style={{ backgroundColor: swatch.hex, color: swatch.textColor }}
                      className="flex h-[120px] flex-col justify-end p-5 sm:col-span-5 sm:h-[460px] sm:p-7"
                    >
                      <div className="flex flex-col gap-0.5">
                        <p className="text-[14px] font-medium leading-snug tracking-[-0.01em] sm:text-[15px]">
                          {swatch.name}
                        </p>
                        <p className="text-[11.5px] font-normal tracking-[0.02em] opacity-65 sm:text-[12px]">
                          {swatch.hex}
                        </p>
                      </div>
                    </div>
                  ))}

                  {/* Right 2x2 Asymmetric Grid: Light Grounds on top, Accent Greens on bottom */}
                  <div className="grid grid-cols-2 sm:col-span-7 sm:grid-cols-12">
                    {[
                      { swatch: STALLSYNC_V2_PALETTE[3], span: 'sm:col-span-7' },
                      { swatch: STALLSYNC_V2_PALETTE[4], span: 'sm:col-span-5' },
                      { swatch: STALLSYNC_V2_PALETTE[1], span: 'sm:col-span-7' },
                      { swatch: STALLSYNC_V2_PALETTE[2], span: 'sm:col-span-5' },
                    ].map(({ swatch, span }) => (
                      <div
                        key={swatch.hex}
                        style={{ backgroundColor: swatch.hex, color: swatch.textColor }}
                        className={`flex h-[108px] flex-col justify-end p-4 sm:h-[230px] sm:p-6 ${span}`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <p className="text-[13.5px] font-medium leading-snug tracking-[-0.01em] sm:text-[14.5px]">
                            {swatch.name}
                          </p>
                          <p className="text-[11.5px] font-normal tracking-[0.02em] opacity-65 sm:text-[12px]">
                            {swatch.hex}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Typography */}
            <div className="mt-16">
              <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h3 className={HEADING_CLASS}>{STALLSYNC_V2_IDENTITY.typographyHeading}</h3>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-[58ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                    {STALLSYNC_V2_IDENTITY.typographyIntro}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-12">
                <div className="flex flex-col gap-3 sm:col-span-5">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.typographyMotion}
                    overrideSrc={currentTypographyFrameSrc}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.typographyMotion.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    staggerIndex={0}
                  />
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.lockupTagline}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.lockupTagline.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    staggerIndex={1}
                  />
                </div>

                <div className="sm:col-span-7">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.typographySpecimen}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.typographySpecimen.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="sm:h-full"
                    imageClassName="block h-auto w-full object-contain sm:h-full"
                    clipReveal
                    staggerIndex={1}
                  />
                </div>
              </div>
            </div>

            {/* Brand Patterns */}
            <div className="mt-16">
              <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h3 className={HEADING_CLASS}>{STALLSYNC_V2_IDENTITY.patternHeading}</h3>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-[58ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                    {STALLSYNC_V2_IDENTITY.patternIntro}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.patternCanopy}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.patternCanopy.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  aspectClassName="aspect-[3/4]"
                  imageClassName="block h-full w-full object-cover"
                  staggerIndex={0}
                />
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.patternDiamond}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.patternDiamond.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  aspectClassName="aspect-[3/4]"
                  imageClassName="block h-full w-full object-cover"
                  staggerIndex={1}
                />
              </div>
            </div>
          </section>

          {/* 04 · DIGITAL & FESTIVE */}
          <section id="digital" className={chapterScrollMarginClass}>
            <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <h2 className={HEADING_CLASS}>{STALLSYNC_V2_DIGITAL.heading}</h2>
              </div>
              <div className="lg:col-span-8">
                <p className="max-w-[58ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                  {STALLSYNC_V2_DIGITAL.intro}
                </p>
              </div>
            </div>

            {/* Group 1: App Icon Pair (2-up) */}
            <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.appIconTile}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.appIconTile.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="aspect-square sm:h-full sm:aspect-auto"
                    imageClassName="block h-full w-full object-cover"
                    staggerIndex={0}
                  />
                </div>
                <div className="sm:col-span-7">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.appIconDock}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.appIconDock.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="aspect-[5/4] sm:h-full sm:aspect-auto"
                    imageClassName="block h-full w-full object-cover"
                    staggerIndex={1}
                  />
                </div>
              </div>

              {/* Group 2: Browser + Drawer + Lock-screen Bento (3-up, breathing margin) */}
              <div className="mt-10 grid grid-cols-1 items-stretch gap-3 sm:mt-12 sm:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.browserFavicon}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.browserFavicon.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    staggerIndex={0}
                  />
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.appDrawerMobile}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.appDrawerMobile.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    aspectClassName="aspect-[16/10]"
                    imageClassName="block h-full w-full object-cover"
                    staggerIndex={1}
                  />
                </div>
                <div>
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.organizerPush}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.organizerPush.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="aspect-[9/12] sm:h-full sm:aspect-auto"
                    imageClassName="block h-full w-full object-cover"
                    staggerIndex={1}
                  />
                </div>
              </div>

            {/* Standalone Festive Icon Showcase */}
            <div className="mt-14 sm:mt-16">
              <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h3 className={HEADING_CLASS}>{STALLSYNC_V2_DIGITAL.festiveHeading}</h3>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-[58ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                    {STALLSYNC_V2_DIGITAL.festiveIntro}
                  </p>
                </div>
              </div>

              <BrandRevealPlate
                asset={STALLSYNC_V2_ASSETS.festiveIcons}
                onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.festiveIcons.id)}
                likeProjectSlug={STALLSYNC_V2_META.slug}
                radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                clipReveal
                staggerIndex={0}
              />
            </div>
          </section>

          {/* 05 · PRINT & MERCH */}
          <section id="physical" className={chapterScrollMarginClass}>
            <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <h2 className={HEADING_CLASS}>{STALLSYNC_V2_PHYSICAL.heading}</h2>
              </div>
              <div className="lg:col-span-8">
                <p className="max-w-[58ch] text-[14px] font-normal leading-[1.65] text-[var(--apple-label-secondary)]">
                  {STALLSYNC_V2_PHYSICAL.intro}
                </p>
              </div>
            </div>

            {/* Dedicated 3-image Cap Block: Equal-width columns, vertical maker portrait spanning 2 rows on left, tall multiple-caps plate on bottom right */}
            <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
              <div className="sm:h-[740px] lg:h-[852px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.capInUse}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.capInUse.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-[4/5] sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-cover object-top"
                  clipReveal
                  staggerIndex={0}
                />
              </div>
              <div className="flex flex-col gap-3">
                <div className="sm:h-[268px] lg:h-[312px]">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.capCrown}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.capCrown.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="aspect-[5/4] sm:h-full sm:aspect-auto"
                    imageClassName="block h-full w-full object-cover"
                    staggerIndex={1}
                  />
                </div>
                <div className="sm:h-[460px] lg:h-[528px]">
                  <BrandRevealPlate
                    asset={STALLSYNC_V2_ASSETS.capHardware}
                    onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.capHardware.id)}
                    likeProjectSlug={STALLSYNC_V2_META.slug}
                    radiusPx={radiusPx}
                    showHoverTags={showHoverTags}
                    className="sm:h-full"
                    aspectClassName="aspect-[1903/2048] sm:h-full sm:aspect-auto"
                    imageClassName="block h-full w-full object-cover object-center"
                    staggerIndex={2}
                  />
                </div>
              </div>
            </div>

            {/* Visiting Cards Flat-Lay + Market Canvas Tote (balanced 7/5 landscape+portrait row) */}
            <div className="mt-10 grid grid-cols-1 items-stretch gap-3 sm:mt-14 sm:grid-cols-12">
              <div className="sm:col-span-7 sm:h-[440px] lg:h-[540px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.businessCardsAlt}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.businessCardsAlt.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-[1958/1481] sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-cover"
                  clipReveal
                  staggerIndex={0}
                />
              </div>
              <div className="sm:col-span-5 sm:h-[440px] lg:h-[540px]">
                <BrandRevealPlate
                  asset={STALLSYNC_V2_ASSETS.toteBag}
                  onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.toteBag.id)}
                  likeProjectSlug={STALLSYNC_V2_META.slug}
                  radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                  className="sm:h-full"
                  aspectClassName="aspect-[1627/2240] sm:h-full sm:aspect-auto"
                  imageClassName="block h-full w-full object-cover object-center"
                  clipReveal
                  staggerIndex={1}
                />
              </div>
            </div>

            {/* Campaign Photography & Vendor Outreach */}
            <div className="mt-10 space-y-4 sm:mt-14">
              <CampaignCarousel
                slides={[STALLSYNC_V2_ASSETS.campaignHost, STALLSYNC_V2_META.cover]}
                onInspect={inspectAsset}
                likeProjectSlug={STALLSYNC_V2_META.slug}
                radiusPx={radiusPx}
              />

              <BrandRevealPlate
                asset={STALLSYNC_V2_ASSETS.campaignVendor}
                onInspect={() => inspectAsset(STALLSYNC_V2_ASSETS.campaignVendor.id)}
                likeProjectSlug={STALLSYNC_V2_META.slug}
                radiusPx={radiusPx}
                showHoverTags={showHoverTags}
                staggerIndex={1}
              />
            </div>

            <div className="mt-5 space-y-4">
              {STALLSYNC_V2_FUTURE_SLOTS.map((slot) =>
                slot.items.length > 0 ? (
                  <div key={slot.category} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {slot.items.map((item, idx) => (
                      <BrandRevealPlate
                        key={item.id}
                        asset={item}
                        onInspect={() => inspectAsset(item.id)}
                        likeProjectSlug={STALLSYNC_V2_META.slug}
                        radiusPx={radiusPx}
                  showHoverTags={showHoverTags}
                        staggerIndex={idx}
                      />
                    ))}
                  </div>
                ) : (
                  <EditorialPlaceholderNote
                    key={slot.category}
                    label={`Upcoming Collateral · ${slot.category}`}
                  >
                    {slot.pendingNote}
                  </EditorialPlaceholderNote>
                ),
              )}
            </div>
          </section>

          {/* 06 · OUTCOME / TESTIMONIAL */}
          <section id="outcome" className={chapterScrollMarginClass}>
            <TestimonialShowcase
              quote={STALLSYNC_V2_CONCLUSION.testimonial.quote}
              author={STALLSYNC_V2_CONCLUSION.testimonial.author}
              role={STALLSYNC_V2_CONCLUSION.testimonial.role}
              avatarSrc={STALLSYNC_V2_CONCLUSION.testimonial.avatarSrc}
              avatarAlt={STALLSYNC_V2_CONCLUSION.testimonial.avatarAlt}
            />
          </section>

          <CaseStudyShareBar project={STALLSYNC_V2_SHARE_PROXY} />

          <div className="print:hidden">
            <RelatedProjectsSection
              recommendations={relatedRecommendations}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </div>

      <Lightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />

      <BottomViewportFade />
    </article>
  );
}
