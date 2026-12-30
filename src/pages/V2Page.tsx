import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { PROJECTS, type CaseStudyProject } from '../data/projects';
import { SITE_CONFIG } from '../data/site';
import { Copier } from '../copier/Copier';
import { SocialLinksList } from '../components/Footer';
import { ResumeLightbox } from '../components/ResumeLightbox';
import {
  DEFAULT_V2_CURSOR,
  V2CursorControls,
  V2LiquidCursor,
  type V2CursorConfig,
} from '../components/V2LiquidCursor';
import { AboutStickerShowcase } from '../components/AboutStickerShowcase';
import { StickyTestimonialsWall } from '../components/StickyTestimonialsWall';
import { LifeMomentsMarquee } from '../components/LifeMomentsMarquee';
import { HeaderSettingsMenu } from '../components/HeaderSettingsMenu';
import { StallSyncBrandV2Page } from './StallSyncBrandV2Page';
import type { TocVariant } from '../utils/portfolio';
import {
  AnimatedBrandIdentityIcon,
  AnimatedExperimentsIcon,
  AnimatedFileTextIcon,
  AnimatedSaasAppIcon,
} from '../components/icons/AnimatedLucide';
import { EASE_APPLE } from '../utils/motion';
import { playPrinterHover, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { useResolvedTheme } from '../utils/useAppearance';
import { useSoundEnabled } from '../utils/useSoundEnabled';

interface V2PageProps {
  subpage?: 'home' | 'about' | 'stallsync-brand';
  tocVariant?: TocVariant;
  onNavigate: (path: string) => void;
  onOpenResume: () => void;
}

type V2Category = 'studies' | 'visuals' | 'explainers';
type V2GridMode = 'single' | 'split';
type V2CatStyle = 'text' | 'icons';
type V2ReelSize = 's' | 'm' | 'l' | 'xl' | '2x';
type V2ReelMode = 'baseline' | 'pop' | 'peek';

/**
 * Locked-line-height inline reel sizes.
 * Because the video sits on Line 1 anchored to the baseline (absolute bottom-0 left-0),
 * growing vertically pushes ONLY upward into the generous 120px hero headroom —
 * the <h1> line-height NEVER changes at any size!
 */
const V2_REEL_BASELINE_DIMS: Record<V2ReelSize, { label: string; w: number; h: number }> = {
  s: { label: 'S', w: 48, h: 27 },
  m: { label: 'M', w: 64, h: 36 },
  l: { label: 'L', w: 80, h: 45 },
  xl: { label: 'XL', w: 98, h: 55 },
  '2x': { label: '2X', w: 120, h: 68 },
};

const V2_CATEGORIES: readonly {
  id: V2Category;
  label: string;
  Icon: typeof AnimatedFileTextIcon;
}[] = [
  { id: 'studies', label: 'Studies', Icon: AnimatedSaasAppIcon },
  { id: 'visuals', label: 'Visuals', Icon: AnimatedBrandIdentityIcon },
  { id: 'explainers', label: 'Explainers', Icon: AnimatedExperimentsIcon },
];

const CATEGORY_SLUGS: Record<V2Category, readonly string[]> = {
  studies: [
    'stallsync',
    'music-discovery-pwa',
    'precognition-labs',
    'hubapps',
    'mycroharvest',
    'curse-of-the-mudradhaar',
  ],
  visuals: ['stallsync-brand', 'kanso-roastery'],
  explainers: ['curse-of-the-mudradhaar', 'music-discovery-pwa'],
};

/**
 * Isolated V2 portfolio shell — unified #F5F5F5 surface system (dark #1A1A1D).
 * V1 remains completely untouched.
 */
export function V2Page({
  subpage = 'home',
  tocVariant = 'apple-local-nav',
  onNavigate,
  onOpenResume,
}: V2PageProps) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedTheme = useResolvedTheme();
  const soundEnabled = useSoundEnabled();
  const [emailCopied, setEmailCopied] = useState(false);
  const [hoveredNavCta, setHoveredNavCta] = useState<'email' | 'resume' | null>(null);
  const [activeCategory, setActiveCategory] = useState<V2Category>('studies');
  const [hoveredCategory, setHoveredCategory] = useState<V2Category | null>(null);
  const [gridMode, setGridMode] = useState<V2GridMode>('split');
  const [categoryStyle, setCategoryStyle] = useState<V2CatStyle>('icons');
  const [reelMode, setReelMode] = useState<V2ReelMode>('baseline');
  const [reelSize, setReelSize] = useState<V2ReelSize>('l');
  const [reelHovered, setReelHovered] = useState(false);
  const [printerVisible, setPrinterVisible] = useState(true);
  const [printerHovered, setPrinterHovered] = useState(false);
  const [lidOpenPct, setLidOpenPct] = useState<number>(0);
  const [printerRotation, setPrinterRotation] = useState<number>(5);
  const [footerBottomPad, setFooterBottomPad] = useState<number>(14);
  const [cursorConfig, setCursorConfig] = useState<V2CursorConfig>(DEFAULT_V2_CURSOR);
  const [activeCursorZone, setActiveCursorZone] = useState<string | null>(null);
  const [resumeLightboxOpen, setResumeLightboxOpen] = useState(false);
  const [bookVisible, setBookVisible] = useState(false);
  const bookTriggerRef = useRef<HTMLDivElement | null>(null);
  const stickyAnchorRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const pendingScrollToWorkRef = useRef(false);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video || subpage !== 'home') return;
    if (prefersReducedMotion) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [prefersReducedMotion, subpage, reelMode]);

  useEffect(() => {
    if (subpage === 'home' && pendingScrollToWorkRef.current) {
      pendingScrollToWorkRef.current = false;
      window.requestAnimationFrame(() => {
        const el = stickyAnchorRef.current;
        if (!el) return;
        const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
        window.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  }, [subpage, prefersReducedMotion]);

  useEffect(() => {
    if (subpage !== 'about') return;
    const el = bookTriggerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setBookVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBookVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '420px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [subpage]);

  const visibleProjects = useMemo<CaseStudyProject[]>(() => {
    const bySlug = new Map(PROJECTS.map((project) => [project.slug, project]));
    const brandStudy = bySlug.get('stallsync-brand');
    if (brandStudy) {
      bySlug.set('v2-stallsync-brand', {
        ...brandStudy,
        slug: 'v2-stallsync-brand',
        title: 'StallSync Brand',
        coverImage: '/src/assets/images/stallsync-bring-to-life.jpg',
        coverAlt:
          'Event organizer smiling alongside a stall owner surrounded by woven goods under canopy sunlight',
      });
    }
    const slugs =
      activeCategory === 'studies'
        ? [
            'stallsync',
            'v2-stallsync-brand',
            'music-discovery-pwa',
            'precognition-labs',
            'hubapps',
            'mycroharvest',
            'curse-of-the-mudradhaar',
          ]
        : activeCategory === 'visuals'
          ? ['v2-stallsync-brand', 'kanso-roastery']
          : CATEGORY_SLUGS[activeCategory];
    return slugs
      .map((slug) => bySlug.get(slug))
      .filter((p): p is CaseStudyProject => Boolean(p));
  }, [activeCategory]);

  const handleCopyEmail = async () => {
    playTick();
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setEmailCopied(true);
      showToast('Email copied');
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  };

  const handleGoHome = () => {
    if (subpage === 'home') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      onNavigate('/v2');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleGoWork = () => {
    if (subpage === 'home') {
      const el = stickyAnchorRef.current;
      if (el) {
        const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
        window.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    } else {
      pendingScrollToWorkRef.current = true;
      onNavigate('/v2');
    }
  };

  const handleSelectCategory = (next: V2Category) => {
    if (activeCategory === next) return;
    playTick();
    setActiveCategory(next);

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

  const handleResumePrinted = () => {
    showToast('Resume sheet ready — tap to preview');
  };

  const showRestingNavLeft = activeCursorZone !== 'nav-left';
  const showRestingCategories = activeCursorZone !== 'categories';
  const showRestingGridMode = activeCursorZone !== 'grid-mode';

  const reelDims = V2_REEL_BASELINE_DIMS[reelSize];

  return (
    <div
      data-version="v2"
      data-cursor-mode={cursorConfig.mode}
      className="flex min-h-screen flex-col bg-white text-[#171717] dark:bg-[#0D0D0F] dark:text-[#FAF8F6]"
    >
      {/* V2 Navbar — fixed 64px height */}
      <header className="sticky top-0 z-40 h-[64px] w-full bg-white dark:bg-[#0D0D0F]">
        <div className="mx-auto flex h-full max-w-[1392px] items-center justify-between gap-4 px-6">
          <nav
            aria-label="V2 navigation"
            data-v2-cursor-zone="nav-left"
            className="relative flex items-center gap-1"
          >
            <a
              href="/v2"
              data-v2-cursor-target="8"
              aria-current={subpage === 'home' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                playTick();
                handleGoHome();
              }}
              className={`relative inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[8px] px-2.5 text-[14px] font-medium leading-[20px] tracking-[-0.02em] transition-colors duration-200 ${
                subpage === 'home'
                  ? 'text-[#171717] dark:text-[#FAF8F6]'
                  : 'text-[#52525B] hover:text-[#171717] dark:text-[#D1D1D6] dark:hover:text-[#FAF8F6]'
              } ${
                subpage === 'home' && showRestingNavLeft
                  ? 'bg-[#F5F5F5] dark:bg-white/[0.11]'
                  : 'bg-transparent'
              }`}
            >
              <img
                src="/images/rohit-portrait.jpg"
                alt=""
                width={26}
                height={26}
                className="h-[26px] w-[26px] shrink-0 rounded-full object-cover object-[50%_18%] ring-1 ring-black/[0.06] dark:ring-white/[0.12]"
              />
              <span>{SITE_CONFIG.name}</span>
            </a>

            <a
              href="/v2/about"
              data-v2-cursor-target="8"
              aria-current={subpage === 'about' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                playTick();
                onNavigate('/v2/about');
              }}
              className={`relative inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-[8px] px-3 text-[14px] font-medium leading-[20px] tracking-[-0.02em] transition-colors duration-200 ${
                subpage === 'about'
                  ? 'text-[#171717] dark:text-[#FAF8F6]'
                  : 'text-[#52525B] hover:text-[#171717] dark:text-[#D1D1D6] dark:hover:text-[#FAF8F6]'
              } ${
                subpage === 'about' && showRestingNavLeft
                  ? 'bg-[#F5F5F5] dark:bg-white/[0.11]'
                  : 'bg-transparent'
              }`}
            >
              About me
            </a>
          </nav>

          {/* Unified cursor zone spanning Email, Resume & Preferences */}
          <div
            data-v2-cursor-zone="nav-cta"
            onMouseLeave={() => setHoveredNavCta(null)}
            className="flex items-center gap-1"
          >
            <div className="relative inline-flex items-center gap-0.5">
              <button
                type="button"
                data-v2-cursor-target="8"
                onClick={handleCopyEmail}
                onMouseEnter={() => setHoveredNavCta('email')}
                aria-label="Copy email address"
                className={`relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-3 text-[14px] font-medium leading-[20px] tracking-[-0.02em] transition-colors duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                  hoveredNavCta === 'email'
                    ? 'text-[#171717] dark:text-[#FAF8F6]'
                    : 'text-[#52525B] dark:text-[#D1D1D6]'
                }`}
              >
                {emailCopied ? (
                  <Check
                    size={13.5}
                    strokeWidth={2.2}
                    className="text-[var(--apple-link)]"
                    aria-hidden="true"
                  />
                ) : (
                  <motion.svg
                    width={14}
                    height={14}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.85}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    animate={{
                      scale: hoveredNavCta === 'email' ? 1.05 : 1,
                      rotate: hoveredNavCta === 'email' ? -4 : 0,
                    }}
                    transition={{ duration: 0.24, ease: EASE_APPLE }}
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2.5" />
                    <motion.path
                      d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
                      animate={{ y: hoveredNavCta === 'email' ? -1.2 : 0 }}
                      transition={{ duration: 0.24, ease: EASE_APPLE }}
                    />
                  </motion.svg>
                )}
                <span>{emailCopied ? 'Copied' : 'Email'}</span>
              </button>

              <button
                type="button"
                data-v2-cursor-target="8"
                onClick={() => {
                  playTick();
                  onOpenResume();
                }}
                onMouseEnter={() => setHoveredNavCta('resume')}
                aria-label="Open Resume"
                className={`relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-3 text-[14px] font-medium leading-[20px] tracking-[-0.02em] transition-colors duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                  hoveredNavCta === 'resume'
                    ? 'text-[#171717] dark:text-[#FAF8F6]'
                    : 'text-[#52525B] dark:text-[#D1D1D6]'
                }`}
              >
                <AnimatedFileTextIcon
                  size={14.5}
                  strokeWidth={1.75}
                  active={hoveredNavCta === 'resume'}
                />
                <span>Resume</span>
              </button>
            </div>

            <span
              aria-hidden="true"
              className="mx-0.5 h-4 w-px bg-[var(--apple-separator)]"
            />

            <div data-v2-cursor-target="999" className="inline-flex items-center justify-center rounded-full">
              <HeaderSettingsMenu size="desktop" v2Mode />
            </div>
          </div>
        </div>
      </header>

      {/* V2 Content */}
      {subpage === 'stallsync-brand' ? (
        <div className={`flex-1 bg-white dark:bg-[#0D0D0F] ${printerVisible ? 'pb-40' : 'pb-16'}`}>
          <StallSyncBrandV2Page
            tocVariant={tocVariant}
            onNavigate={onNavigate}
            onOpenResume={onOpenResume}
            v2Mode
            activeCursorZone={activeCursorZone}
          />
        </div>
      ) : subpage === 'about' ? (
        <div className={`flex-1 bg-white dark:bg-[#0D0D0F] ${printerVisible ? 'pb-40' : 'pb-16'}`}>
          <AboutStickerShowcase
            bookVisible={bookVisible}
            bookTriggerRef={bookTriggerRef}
            onNavigate={onNavigate}
          />
          <StickyTestimonialsWall />
          <LifeMomentsMarquee defaultRows={2} allowRowToggle={false} showHeader={false} />
        </div>
      ) : (
        <div className="flex-1 bg-white dark:bg-[#0D0D0F]">
          {/* Hero — LOCKED 32px line-height; inline video grows UP & RIGHT from bottom baseline on Line 1 */}
          <div className="mx-auto max-w-[1392px] px-6">
            <section className="pt-[88px] sm:pt-[120px]">
              <h1 className="max-w-[560px] text-[24px] font-medium leading-[32px] tracking-[-0.02em] text-[#171717] dark:text-[#FAF8F6]">
                Hi, I&rsquo;m{' '}
                {reelMode === 'baseline' && (
                  <span
                    style={{ width: `${reelDims.w}px` }}
                    className="relative mx-[0.2em] inline-block h-[1em] align-baseline transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <span
                      style={{ width: `${reelDims.w}px`, height: `${reelDims.h}px` }}
                      className="absolute bottom-[-0.14em] left-0 block overflow-hidden rounded-[6px] bg-[#F5F5F5] shadow-[0_4px_14px_rgba(0,0,0,0.09)] transition-[width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#1A1A1D]"
                    >
                      <video
                        ref={heroVideoRef}
                        src="/videos/hero-intro.mp4"
                        autoPlay={!prefersReducedMotion}
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        aria-label="Design studio reel preview"
                        className="h-full w-full object-cover"
                      />
                    </span>
                  </span>
                )}
                {reelMode === 'pop' && (
                  <span
                    onMouseEnter={() => setReelHovered(true)}
                    onMouseLeave={() => setReelHovered(false)}
                    className="relative mx-[0.18em] inline-block h-[1em] w-[48px] align-baseline"
                  >
                    <span
                      style={{
                        width: reelHovered ? `${Math.max(150, reelDims.w * 1.9)}px` : '48px',
                        height: reelHovered ? `${Math.max(84, reelDims.h * 1.9)}px` : '27px',
                      }}
                      className={`absolute bottom-[-0.14em] left-0 z-20 block overflow-hidden bg-[#F5F5F5] transition-[width,height,box-shadow,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#1A1A1D] ${
                        reelHovered
                          ? 'rounded-[10px] shadow-[0_18px_40px_rgba(0,0,0,0.18)]'
                          : 'rounded-[5px] shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                      }`}
                    >
                      <video
                        ref={heroVideoRef}
                        src="/videos/hero-intro.mp4"
                        autoPlay={!prefersReducedMotion}
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        aria-label="Design studio reel preview"
                        className="h-full w-full object-cover"
                      />
                    </span>
                  </span>
                )}
                {reelMode === 'peek' && (
                  <span
                    onMouseEnter={() => setReelHovered(true)}
                    onMouseLeave={() => setReelHovered(false)}
                    className="relative mx-[0.16em] inline-flex cursor-pointer items-center rounded-[5px] bg-[#F5F5F5] px-1.5 py-[1px] align-baseline text-[13px] font-medium leading-[20px] text-[#52525B] dark:bg-white/10 dark:text-[#D4D4D8]"
                  >
                    reel
                    <span
                      style={{
                        width: `${Math.max(176, reelDims.w * 2.1)}px`,
                        height: `${Math.max(99, reelDims.h * 2.1)}px`,
                      }}
                      className={`pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-30 -translate-x-1/2 overflow-hidden rounded-[10px] bg-[#F5F5F5] shadow-[0_18px_42px_rgba(0,0,0,0.18)] transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#1A1A1D] ${
                        reelHovered
                          ? 'translate-y-0 scale-100 opacity-100'
                          : 'translate-y-2 scale-95 opacity-0'
                      }`}
                    >
                      <video
                        ref={heroVideoRef}
                        src="/videos/hero-intro.mp4"
                        autoPlay={!prefersReducedMotion}
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        aria-label="Design studio reel preview"
                        className="h-full w-full object-cover"
                      />
                    </span>
                  </span>
                )}{' '}
                G.Rohit Sai. I design products, direct projects and help companies build
                design-driven solutions.
              </h1>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
                <p className="text-[14px] font-medium leading-[20px] tracking-[-0.02em] text-[#71717A] dark:text-[#9E9EA8]">
                  Independent UX &amp; Product Designer · Hyderabad, India
                </p>

                <div
                  role="group"
                  aria-label="Hero video style and size"
                  data-variant-control=""
                  className="inline-flex flex-wrap items-center gap-3 text-[10.5px] opacity-30 transition-opacity duration-200 hover:opacity-95"
                >
                  <span className="inline-flex items-center gap-1">
                    {(
                      [
                        ['baseline', 'Baseline'],
                        ['pop', 'Pop'],
                        ['peek', 'Peek'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={reelMode === mode}
                        onClick={() => {
                          playTick();
                          setReelMode(mode);
                        }}
                        className={`cursor-pointer border-0 bg-transparent px-1 py-0.5 font-medium leading-none transition-colors ${
                          reelMode === mode
                            ? 'text-[#171717] underline decoration-[#71717A] underline-offset-2 dark:text-[#FAF8F6]'
                            : 'text-[#71717A] hover:text-[#171717] dark:hover:text-[#FAF8F6]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </span>
                  <span aria-hidden="true" className="h-2.5 w-px bg-[#171717]/15 dark:bg-white/15" />
                  <span className="inline-flex items-center gap-1">
                    {(['s', 'm', 'l', 'xl', '2x'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={reelSize === sz}
                        onClick={() => {
                          playTick();
                          setReelSize(sz);
                        }}
                        className={`cursor-pointer border-0 bg-transparent px-1 py-0.5 font-medium leading-none transition-colors ${
                          reelSize === sz
                            ? 'text-[#171717] underline decoration-[#71717A] underline-offset-2 dark:text-[#FAF8F6]'
                            : 'text-[#71717A] hover:text-[#171717] dark:hover:text-[#FAF8F6]'
                        }`}
                      >
                        {V2_REEL_BASELINE_DIMS[sz].label}
                      </button>
                    ))}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Categories & View Toggle Bar */}
          <section
            id="v2-work"
            className={`mt-[96px] sm:mt-[120px] ${printerVisible ? 'pb-44 sm:pb-52' : 'pb-20 sm:pb-24'}`}
          >
            <div ref={stickyAnchorRef} aria-hidden="true" className="h-0 w-full" />

            <div className="sticky top-[64px] z-30 w-full bg-white dark:bg-[#0D0D0F]">
              <div className="mx-auto flex max-w-[1392px] flex-wrap items-center justify-between gap-4 px-6 py-3">
                <div className="flex items-center gap-3">
                  <div
                    role="tablist"
                    aria-label="Project categories"
                    data-v2-cursor-zone="categories"
                    onMouseLeave={() => setHoveredCategory(null)}
                    className="relative inline-flex items-center gap-1"
                  >
                    {V2_CATEGORIES.map((category) => {
                      const isSelected = activeCategory === category.id;
                      const isHovered = hoveredCategory === category.id;
                      const CategoryIcon = category.Icon;
                      return (
                        <button
                          key={category.id}
                          type="button"
                          role="tab"
                          data-v2-cursor-target="8"
                          aria-selected={isSelected}
                          onMouseEnter={() => setHoveredCategory(category.id)}
                          onClick={() => handleSelectCategory(category.id)}
                          className={`relative inline-flex h-8 cursor-pointer items-center rounded-[8px] border-0 px-3 text-[14px] font-medium leading-[20px] tracking-[-0.02em] transition-colors duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                            isSelected || isHovered
                              ? 'text-[#171717] dark:text-[#FAF8F6]'
                              : 'text-[#171717]/50 dark:text-[#FAF8F6]/50'
                          } ${
                            isSelected && showRestingCategories
                              ? 'bg-[#F5F5F5] dark:bg-white/[0.11]'
                              : 'bg-transparent'
                          }`}
                        >
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {categoryStyle === 'icons' && (
                              <CategoryIcon
                                size={14.5}
                                strokeWidth={1.75}
                                active={isHovered}
                                className="shrink-0"
                              />
                            )}
                            <span>{category.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="group"
                    aria-label="Category tab style"
                    data-variant-control=""
                    className="hidden items-center gap-0.5 text-[10px] opacity-25 transition-opacity duration-200 hover:opacity-85 sm:inline-flex"
                  >
                    {(
                      [
                        ['text', 'V1'],
                        ['icons', 'V2'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={categoryStyle === mode}
                        onClick={() => {
                          playTick();
                          setCategoryStyle(mode);
                        }}
                        className={`cursor-pointer border-0 bg-transparent px-1 py-0.5 font-medium leading-none transition-colors ${
                          categoryStyle === mode
                            ? 'text-[#171717] underline decoration-[#71717A] underline-offset-2 dark:text-[#FAF8F6]'
                            : 'text-[#71717A] hover:text-[#171717] dark:hover:text-[#FAF8F6]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Single / Two-column toggle */}
                <div
                  role="group"
                  aria-label="Grid column layout"
                  data-v2-cursor-zone="grid-mode"
                  className="relative hidden items-center gap-1 p-0.5 md:inline-flex"
                >
                  {(
                    [
                      {
                        id: 'single' as const,
                        label: 'Single column view',
                        icon: (
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                            aria-hidden="true"
                            className="pointer-events-none"
                          >
                            <rect x="2" y="2" width="12" height="12" rx="2.5" />
                          </svg>
                        ),
                      },
                      {
                        id: 'split' as const,
                        label: 'Two column view',
                        icon: (
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                            aria-hidden="true"
                            className="pointer-events-none"
                          >
                            <rect x="2" y="2" width="5" height="12" rx="1.6" />
                            <rect x="9" y="2" width="5" height="12" rx="1.6" />
                          </svg>
                        ),
                      },
                    ] as const
                  ).map((mode) => {
                    const isSelected = gridMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        data-v2-cursor-target="7"
                        aria-label={mode.label}
                        aria-pressed={isSelected}
                        onClick={() => {
                          if (gridMode === mode.id) return;
                          playTick();
                          setGridMode(mode.id);
                        }}
                        className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] border-0 transition-colors duration-200 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                          isSelected
                            ? 'text-[#52525B] dark:text-[#D4D4D8]'
                            : 'text-[#C4C4C8] hover:text-[#71717A] dark:text-white/25 dark:hover:text-white/65'
                        } ${
                          isSelected && showRestingGridMode
                            ? 'bg-[#F5F5F5] dark:bg-white/[0.11]'
                            : 'bg-transparent'
                        }`}
                      >
                        {mode.icon}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Project Cards Grid — cursor morphs into "View case study" pill */}
            <div className="mx-auto max-w-[1392px] px-6">
              <div
                className={`mt-4 grid gap-4 ${
                  gridMode === 'single' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleProjects.map((project, index) => (
                    <motion.article
                      key={`${activeCategory}-${project.slug}`}
                      layout={prefersReducedMotion ? false : 'position'}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                      transition={{
                        duration: 0.34,
                        delay: Math.min(index * 0.035, 0.12),
                        ease: EASE_APPLE,
                      }}
                    >
                      <a
                        href={
                          project.slug === 'v2-stallsync-brand'
                            ? '/v2/work/stallsync-brand'
                            : `/work/${project.slug}`
                        }
                        data-v2-cursor-label="View case study"
                        onClick={(e) => {
                          e.preventDefault();
                          playTick();
                          onNavigate(
                            project.slug === 'v2-stallsync-brand'
                              ? '/v2/work/stallsync-brand'
                              : `/work/${project.slug}`,
                          );
                        }}
                        aria-label={`Open ${project.title} case study`}
                        className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:ring-offset-4"
                      >
                        <div
                          className={`flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[12px] bg-[#F5F5F5] transition-colors duration-300 dark:bg-[#1A1A1D] ${
                            activeCategory === 'visuals'
                              ? 'p-0'
                              : gridMode === 'single'
                                ? 'p-6 sm:p-16 lg:px-32 lg:py-16'
                                : 'p-5 sm:px-14 sm:py-8 lg:px-20'
                          }`}
                        >
                          <div
                            className={`overflow-hidden ${
                              activeCategory === 'visuals'
                                ? 'h-full w-full'
                                : 'aspect-[16/9] w-full rounded-[16px] bg-white shadow-[0_21px_6px_rgba(0,0,0,0),0_14px_5px_rgba(0,0,0,0.012),0_8px_5px_rgba(0,0,0,0.05),0_3px_3px_rgba(0,0,0,0.09),0_1px_2px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]'
                            }`}
                          >
                            <img
                              src={project.coverImage}
                              alt={project.coverAlt || project.title}
                              loading={index < 2 ? 'eager' : 'lazy'}
                              className={`h-full w-full object-cover ${
                                activeCategory === 'visuals'
                                  ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]'
                                  : ''
                              }`}
                            />
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-baseline justify-between gap-4 px-0.5">
                          <div className="min-w-0">
                            <h2 className="truncate text-[14px] font-medium leading-[20px] tracking-[-0.02em] text-[#171717] transition-opacity duration-200 group-hover:opacity-70 dark:text-[#FAF8F6]">
                              {project.title}
                            </h2>
                            <p className="mt-0.5 truncate text-[13px] font-normal leading-[18px] tracking-[-0.016em] text-[#171717]/55 dark:text-[#FAF8F6]/55">
                              {project.category}
                            </p>
                          </div>
                          <span className="shrink-0 text-[13px] font-normal leading-[18px] tracking-[-0.016em] tabular-nums text-[#171717]/45 dark:text-[#FAF8F6]/45">
                            {project.year}
                          </span>
                        </div>
                      </a>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Compact V2 Footer — #F5F5F5 surface, ZERO divider line, stationary printer controls */}
      <footer
        style={{ paddingBottom: `${footerBottomPad}px` }}
        className="relative w-full bg-[#F5F5F5] pt-10 dark:bg-[#1A1A1D] sm:pt-12"
      >
        <div className="relative mx-auto max-w-[1392px] px-6">
          {/* Printer centered straight across seam — controls sit OUTSIDE rotated wrapper */}
          {printerVisible && (
            <div className="relative z-20 mx-auto mb-8 w-full max-w-[310px] sm:max-w-[330px] lg:absolute lg:right-6 lg:top-[-195px] lg:mb-0">
              <div
                onMouseEnter={() => {
                  setPrinterHovered(true);
                  playPrinterHover();
                }}
                onMouseLeave={() => setPrinterHovered(false)}
                style={{
                  ['--cp-lid-angle' as string]: `${(lidOpenPct / 100) * 90}deg`,
                  transform: `rotate(${printerRotation}deg)`,
                }}
                className="drop-shadow-[0_22px_36px_rgba(0,0,0,0.16)]"
              >
                {/* Exact V1 hand-drawn oval SVG path reveal on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-10 mb-[-42px] flex select-none items-end justify-end gap-0.5 pr-4 text-[#52525B] dark:text-[#B4B4BC]"
                >
                  <div className="relative px-2.5 py-1.5">
                    <svg
                      viewBox="0 0 184 46"
                      fill="none"
                      className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)]"
                      preserveAspectRatio="none"
                    >
                      <motion.path
                        d="M34 9C74 2 152 3 171 17C185 27 166 40 124 42C76 44 20 39 9 27C1 18 14 9 48 7C66 6 82 7 92 9"
                        stroke="currentColor"
                        strokeWidth="1.55"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                          pathLength: printerHovered ? 1 : 0,
                          opacity: printerHovered ? 0.8 : 0,
                        }}
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <p
                      style={{ fontFamily: '"Gochi Hand", cursive' }}
                      className="rotate-1 whitespace-nowrap text-[16.5px] leading-[1.05] tracking-[0.01em]"
                    >
                      Tap to print my resume
                    </p>
                  </div>

                  <svg
                    width="30"
                    height="26"
                    viewBox="0 0 34 28"
                    fill="none"
                    className="-ml-1 shrink-0 translate-y-2.5 -scale-x-100"
                  >
                    <path
                      d="M31 6.5C20 4.5 11.5 10 5 22"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10.5 19.6L4.8 22.8L3 16.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <Copier
                  label="Resume"
                  value="Rohit Sai · Resume.pdf"
                  mark="JB·01 COPIER"
                  paperFormat="a4"
                  theme={resolvedTheme}
                  sound={soundEnabled}
                  haptics={true}
                  keepCopies={true}
                  onCopy={handleResumePrinted}
                  onSlipClick={() => setResumeLightboxOpen(true)}
                />
              </div>

              {/* Stationary controls (do NOT rotate with printer) */}
              <div
                data-variant-control=""
                className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-[#71717A] dark:text-[#9E9EA8]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>Lid</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={lidOpenPct}
                    onChange={(e) => setLidOpenPct(Number(e.target.value))}
                    aria-label="Adjust printer lid opening percentage"
                    className="w-16 cursor-pointer accent-[#171717] dark:accent-[#FAF8F6]"
                  />
                  <span className="w-7 tabular-nums">{lidOpenPct}%</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span>Tilt</span>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={1}
                    value={printerRotation}
                    onChange={(e) => setPrinterRotation(Number(e.target.value))}
                    aria-label="Adjust printer rotation angle"
                    className="w-16 cursor-pointer accent-[#171717] dark:accent-[#FAF8F6]"
                  />
                  <span className="w-7 tabular-nums">{printerRotation > 0 ? `+${printerRotation}°` : `${printerRotation}°`}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    setPrinterVisible(false);
                  }}
                  className="cursor-pointer border-0 bg-transparent px-1 py-0.5 text-[11px] text-[#71717A] transition-colors hover:text-[#171717] dark:hover:text-[#FAF8F6]"
                >
                  Hide
                </button>
              </div>
            </div>
          )}

          {/* Left column: Line 1 (Home, Work, About me, Notes) · Line 2 (Email, Resume) */}
          <div className="flex flex-col items-center gap-3 lg:items-start lg:pr-[380px]">
            <nav
              aria-label="Footer navigation"
              data-v2-cursor-zone="footer-nav"
              className="flex flex-wrap items-center justify-center gap-1 lg:justify-start"
            >
              <a
                href="/v2"
                data-v2-cursor-target="8"
                onClick={(e) => {
                  e.preventDefault();
                  playTick();
                  handleGoHome();
                }}
                className="inline-flex h-8 items-center rounded-[8px] px-2.5 text-[14px] font-medium tracking-[-0.02em] text-[#171717] transition-opacity hover:opacity-80 dark:text-[#FAF8F6]"
              >
                Home
              </a>
              <a
                href="/v2#v2-work"
                data-v2-cursor-target="8"
                onClick={(e) => {
                  e.preventDefault();
                  playTick();
                  handleGoWork();
                }}
                className="inline-flex h-8 items-center rounded-[8px] px-2.5 text-[14px] font-medium tracking-[-0.02em] text-[#171717] transition-opacity hover:opacity-80 dark:text-[#FAF8F6]"
              >
                Work
              </a>
              <a
                href="/v2/about"
                data-v2-cursor-target="8"
                onClick={(e) => {
                  e.preventDefault();
                  playTick();
                  onNavigate('/v2/about');
                }}
                className="inline-flex h-8 items-center rounded-[8px] px-2.5 text-[14px] font-medium tracking-[-0.02em] text-[#171717] transition-opacity hover:opacity-80 dark:text-[#FAF8F6]"
              >
                About me
              </a>
              <a
                href="/play"
                data-v2-cursor-target="8"
                onClick={(e) => {
                  e.preventDefault();
                  playTick();
                  onNavigate('/play');
                }}
                className="inline-flex h-8 items-center rounded-[8px] px-2.5 text-[14px] font-medium tracking-[-0.02em] text-[#171717] transition-opacity hover:opacity-80 dark:text-[#FAF8F6]"
              >
                Notes
              </a>
            </nav>

            <div
              data-v2-cursor-zone="footer-contact"
              className="flex flex-wrap items-center justify-center gap-1 lg:justify-start"
            >
              <button
                type="button"
                data-v2-cursor-target="8"
                onClick={handleCopyEmail}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-2.5 text-[14px] font-medium tracking-[-0.02em] text-[#171717] transition-opacity hover:opacity-80 dark:text-[#FAF8F6]"
              >
                {emailCopied ? (
                  <Check size={14} strokeWidth={2.2} className="text-[var(--apple-link)]" aria-hidden="true" />
                ) : (
                  <Copy size={13.5} strokeWidth={1.75} className="text-[#52525B] dark:text-[#B4B4BC]" aria-hidden="true" />
                )}
                <span>{emailCopied ? 'Copied!' : SITE_CONFIG.email}</span>
              </button>
              <button
                type="button"
                data-v2-cursor-target="8"
                onClick={() => {
                  playTick();
                  onOpenResume();
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-2.5 text-[14px] font-medium tracking-[-0.02em] text-[#171717] transition-opacity hover:opacity-80 dark:text-[#FAF8F6]"
              >
                <AnimatedFileTextIcon size={14} strokeWidth={1.75} />
                <span>Resume</span>
              </button>
            </div>
          </div>

          {/* Bottom row — NO divider line, tighter spacing with subtle bottom-gap control */}
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12.5px] font-normal tracking-[-0.01em] text-[#52525B] dark:text-[#B4B4BC]">
              © {new Date().getFullYear()} {SITE_CONFIG.name}. Pixels arranged with mild overthinking.
              <motion.svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="ml-1.5 inline-block align-middle text-[#71717A] dark:text-[#9E9EA8]"
                animate={{ rotate: [0, -10, 4, 0], y: [0, -1.5, 0] }}
                transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 1.3, ease: 'easeInOut' }}
              >
                <path d="M15.8 4.4c1 .9 1.6 2 1.2 3L9.4 16.5l-4.2 1.3 1.2-4.2 7.6-9.1c.7-.8 1.3-.7 1.8-.1Z" />
                <path d="M18.5 14.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" />
              </motion.svg>
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <div data-v2-cursor-zone="footer-socials" className="inline-flex">
                <SocialLinksList className="flex flex-wrap items-center gap-1" />
              </div>

              {!printerVisible && (
                <button
                  type="button"
                  data-variant-control=""
                  onClick={() => {
                    playTick();
                    setPrinterVisible(true);
                  }}
                  className="cursor-pointer border-0 bg-transparent px-1 py-0.5 text-[11px] text-[#71717A] transition-colors hover:text-[#171717] dark:hover:text-[#FAF8F6]"
                >
                  Show printer
                </button>
              )}

              <div
                data-variant-control=""
                className="hidden items-center gap-1.5 text-[11px] text-[#71717A] dark:text-[#9E9EA8] sm:inline-flex"
              >
                <span>Bottom</span>
                <input
                  type="range"
                  min={4}
                  max={56}
                  step={2}
                  value={footerBottomPad}
                  onChange={(e) => setFooterBottomPad(Number(e.target.value))}
                  aria-label="Adjust footer bottom spacing"
                  className="w-12 cursor-pointer accent-[#171717] dark:accent-[#FAF8F6]"
                />
                <span className="w-7 tabular-nums">{footerBottomPad}px</span>
              </div>

              <V2CursorControls config={cursorConfig} onChange={setCursorConfig} />

              <div
                role="group"
                aria-label="Portfolio version"
                className="inline-flex items-center gap-1.5 text-[12px] tracking-[-0.01em]"
              >
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    onNavigate('/');
                  }}
                  className="cursor-pointer border-0 bg-transparent px-1 py-0.5 font-normal text-[#71717A] transition-colors hover:text-[#171717] dark:text-[#9E9EA8] dark:hover:text-[#FAF8F6]"
                >
                  V1
                </button>
                <span aria-hidden="true" className="text-[#171717]/25 dark:text-white/25">
                  /
                </span>
                <button
                  type="button"
                  aria-current="page"
                  className="cursor-default border-0 bg-transparent px-1 py-0.5 font-medium text-[#171717] dark:text-[#FAF8F6]"
                >
                  V2
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <V2LiquidCursor config={cursorConfig} onActiveZoneChange={setActiveCursorZone} />

      <ResumeLightbox
        open={resumeLightboxOpen}
        onClose={() => setResumeLightboxOpen(false)}
      />
    </div>
  );
}
