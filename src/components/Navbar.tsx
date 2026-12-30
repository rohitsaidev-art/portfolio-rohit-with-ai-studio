import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import ArrowLeft from 'kubai-icons-react/line/icons/arrow-left';
import Check from 'kubai-icons-react/line/icons/check';
import Menu from 'kubai-icons-react/line/icons/menu';
import X from 'kubai-icons-react/line/icons/x';
import { SITE_CONFIG } from '../data/site';
import { EASE_APPLE } from '../utils/motion';
import type { RouteMatch } from '../utils/portfolio';
import { playNavClick, playSuccessChime, playTap, playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { getHeaderNavItems } from '../utils/studioNavigation';
import { AppleTooltip } from './AppleTooltip';
import { HeaderSettingsMenu } from './HeaderSettingsMenu';

interface NavbarProps {
  route: RouteMatch;
  onNavigate: (path: string) => void;
  onPrefetchRoute?: (path: string) => void;
  onOpenCommandPalette: () => void;
  onOpenResume?: () => void;
  autoHideOnScroll?: boolean;
}

interface HoverPillGeometry {
  left: number;
  width: number;
  visible: boolean;
  glide: boolean;
}

export function Navbar({
  route,
  onNavigate,
  onPrefetchRoute,
  onOpenCommandPalette,
  onOpenResume,
  autoHideOnScroll = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isNavHidden, setIsNavHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const [emailCopied, setEmailCopied] = useState(false);
  const [navSolidOnScroll, setNavSolidOnScroll] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem('portfolio_nav_solid_scroll') !== 'false';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.navSurface = navSolidOnScroll ? 'solid' : 'glass';
    try {
      window.localStorage.setItem('portfolio_nav_solid_scroll', String(navSolidOnScroll));
    } catch {
      // Ignore storage restrictions
    }
  }, [navSolidOnScroll]);
  const [typeSpec, setTypeSpec] = useState<'legacy' | 'hig'>(() => {
    if (typeof window === 'undefined') return 'hig';
    const saved = window.localStorage.getItem('portfolio_type_spec');
    return saved === 'legacy' ? 'legacy' : 'hig';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.typeSpec = typeSpec;
    try {
      window.localStorage.setItem('portfolio_type_spec', typeSpec);
    } catch {
      // Ignore storage restrictions
    }
  }, [typeSpec]);
  const [avatarShape, setAvatarShape] = useState<'squircle' | 'circle'>('squircle');
  const [emailHovered, setEmailHovered] = useState(false);
  const [resumeHovered, setResumeHovered] = useState(false);
  const [caseStudyReturnPath, setCaseStudyReturnPath] = useState<'/' | '/work'>('/work');
  const [scrollGlassOpacity, setScrollGlassOpacity] = useState(0);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [hoverPill, setHoverPill] = useState<HoverPillGeometry>({
    left: 0,
    width: 0,
    visible: false,
    glide: false,
  });
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const navItems = getHeaderNavItems();

  const isCaseStudyRoute = route.page === 'case-study';
  const isNoteDetailRoute = route.page === 'note-detail';
  const isMinimalReadingHeader = isCaseStudyRoute || isNoteDetailRoute;

  useEffect(() => {
    if (route.page === 'home') {
      setCaseStudyReturnPath('/');
    } else if (route.page === 'work') {
      setCaseStudyReturnPath('/work');
    }
  }, [route.page]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      playSuccessChime();
      setEmailCopied(true);
      showToast({ message: `Copied ${SITE_CONFIG.email}`, tone: 'success' });
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      playTick();
    }
  };

  useEffect(() => {
    setHoveredPath(null);
    setHoverPill((prev) => (prev.visible ? { ...prev, visible: false, glide: false } : prev));
  }, [route.page]);

  useEffect(() => {
    if (!autoHideOnScroll || mobileOpen) {
      setIsNavHidden(false);
      document.documentElement.style.setProperty('--v2-nav-offset', '64px');
      return;
    }

    lastScrollYRef.current = window.scrollY;
    let hiddenState = false;
    let directionAccum = 0;
    let rafId: number | null = null;

    const setHidden = (next: boolean) => {
      if (hiddenState === next) return;
      hiddenState = next;
      setIsNavHidden(next);
      document.documentElement.style.setProperty('--v2-nav-offset', next ? '0px' : '64px');
    };

    const updateNavVisibility = () => {
      rafId = null;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      if (currentY < 96) {
        directionAccum = 0;
        setHidden(false);
        return;
      }

      if (delta === 0) return;

      // Reset accumulated delta on direction reversal so trackpad inertia doesn't jitter
      if ((delta > 0 && directionAccum < 0) || (delta < 0 && directionAccum > 0)) {
        directionAccum = 0;
      }
      directionAccum += delta;

      if (directionAccum > 22) {
        directionAccum = 0;
        setHidden(true);
      } else if (directionAccum < -14) {
        directionAccum = 0;
        setHidden(false);
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateNavVisibility);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.documentElement.style.removeProperty('--v2-nav-offset');
    };
  }, [autoHideOnScroll, mobileOpen]);

  useEffect(() => {
    if (autoHideOnScroll) {
      setScrollGlassOpacity(1);
      return;
    }
    const syncScroll = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / 88));
      const eased = 1 - (1 - t) * (1 - t);
      setScrollGlassOpacity(Number(eased.toFixed(3)));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [autoHideOnScroll]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    playNavClick();
    setMobileOpen(false);
    setHoveredPath(null);
    setHoverPill((prev) => ({ ...prev, visible: false, glide: false }));
    onNavigate(path);
  };

  const handleNavItemEnter = (
    event: React.PointerEvent<HTMLAnchorElement> | React.FocusEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    onPrefetchRoute?.(path);
    const el = event.currentTarget;
    const left = el.offsetLeft;
    const width = el.offsetWidth;
    setHoveredPath(path);
    setHoverPill((prev) => ({
      left,
      width,
      visible: true,
      // Glide smoothly only when moving between sibling items already inside <nav>;
      // snap instantly on initial entry so the pill never flies in from x = 0.
      glide: prev.visible,
    }));
  };

  const handleNavLeave = () => {
    setHoveredPath(null);
    setHoverPill((prev) => ({ ...prev, visible: false, glide: false }));
  };

  // Distraction-free reading chrome for Case Studies and Note articles:
  // Transparent pass-through strip with individual frosted-glass floating Back & Settings controls.
  if (isMinimalReadingHeader) {
    const backHref = isCaseStudyRoute ? caseStudyReturnPath : '/play';
    const backLabel = isCaseStudyRoute
      ? caseStudyReturnPath === '/'
        ? 'Back to Home'
        : 'Back to Work'
      : 'Back to Play';

    return (
      <header
        data-sticky-nav="true"
        data-focus-chrome="true"
        className="pointer-events-none sticky top-0 z-40 bg-transparent print:hidden"
      >
        <div className="relative mx-auto flex h-[64px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          <AppleTooltip label={backLabel} placement="bottom">
            <a
              href={backHref}
              aria-label={backLabel}
              onPointerEnter={() => onPrefetchRoute?.(backHref)}
              onFocus={() => onPrefetchRoute?.(backHref)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                playTap();
                onNavigate(backHref);
              }}
              className="nav-icon-btn editorial-floating-btn pointer-events-auto group inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator)] text-[var(--apple-label-primary)] transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[var(--apple-separator-strong)] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
            >
              <ArrowLeft
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-x-0.5"
              />
            </a>
          </AppleTooltip>

          <div className="pointer-events-auto">
            <HeaderSettingsMenu size="desktop" floatingGlass />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      data-sticky-nav="true"
      data-focus-chrome="true"
      style={
        autoHideOnScroll
          ? {
              transform: isNavHidden ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
            }
          : undefined
      }
      className={`editorial-nav-surface sticky top-0 z-40 transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform print:hidden ${
        autoHideOnScroll && isNavHidden ? 'pointer-events-none' : ''
      } ${route.page === 'stallsync-brand-v2' ? 'v2-clean-brand-type' : ''}`}
    >
      <div
        aria-hidden="true"
        style={{ opacity: scrollGlassOpacity }}
        className="editorial-nav-glass pointer-events-none absolute inset-0 -z-10"
      />
      <div
        className={`relative mx-auto flex h-[64px] items-center justify-between gap-4 px-5 sm:px-8 ${
          route.page === 'stallsync-brand-v2' ? 'max-w-[1440px]' : 'max-w-[1320px]'
        }`}
      >
        {/* Left Group: Avatar + Wordmark + Mindfully Spaced Primary Navigation */}
        <div className="flex shrink-0 items-center gap-6 lg:gap-8">
          <div className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <AppleTooltip
              label={avatarShape === 'squircle' ? 'Squircle · Click for circle' : 'Circle · Click for squircle'}
              placement="bottom"
            >
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setAvatarShape((prev) => (prev === 'squircle' ? 'circle' : 'squircle'));
                }}
                aria-label={`Toggle avatar shape (currently ${avatarShape})`}
                className="group inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
              >
                <img
                  src="/images/rohit-portrait.jpg"
                  alt=""
                  width={36}
                  height={36}
                  className={`h-9 w-9 shrink-0 object-cover object-[50%_18%] ring-1 ring-black/[0.08] transition-[border-radius,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-[0.95] dark:ring-white/[0.14] ${
                    avatarShape === 'squircle' ? 'rounded-[11px]' : 'rounded-full'
                  }`}
                />
              </button>
            </AppleTooltip>
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="apple-link font-display inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap text-[18px] font-medium tracking-[-0.022em] text-[var(--apple-label-primary)] transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-75 active:scale-[0.98] sm:text-[19px]"
            >
              <span>{SITE_CONFIG.name}</span>
            </a>
          </div>

          <div className="hidden shrink-0 items-center md:flex">
            <nav
              aria-label="Primary navigation"
              onPointerLeave={handleNavLeave}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  handleNavLeave();
                }
              }}
              className="relative flex items-center gap-1"
            >
              {/* Single gliding sculptural hover pill — invisible at rest, glides seamlessly between links */}
              <span
                aria-hidden="true"
                style={{
                  width: hoverPill.width,
                  transform: `translate3d(${hoverPill.left}px, -50%, 0) scale(${hoverPill.visible ? 1 : 0.96})`,
                  opacity: hoverPill.visible ? 1 : 0,
                  transition: hoverPill.glide
                    ? 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute left-0 top-1/2 z-0 h-[36px] rounded-full bg-[var(--apple-bg-secondary)] shadow-[var(--shadow-apple-pill)] will-change-transform"
              />

              {navItems.map((item) => {
                const isActive = item.match(route);
                const isHovered = hoveredPath === item.path;

                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onPointerEnter={(e) => handleNavItemEnter(e, item.path)}
                    onPointerMove={(e) => {
                      if (hoveredPath !== item.path) {
                        handleNavItemEnter(e, item.path);
                      }
                    }}
                    onFocus={(e) => handleNavItemEnter(e, item.path)}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative z-10 inline-flex h-[36px] shrink-0 cursor-pointer select-none items-center whitespace-nowrap rounded-full px-3.5 text-[15.5px] tracking-[-0.014em] transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                      isActive ? 'font-semibold' : 'font-medium'
                    } ${
                      isHovered || isActive
                        ? 'text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Zone 3: Right Utility Actions (Before/After Type Toggle, Say hi, Resume, Preferences) */}
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          <div
            role="group"
            aria-label="Navbar scroll surface"
            data-variant-control=""
            title="Switch scrolled navbar between Solid white and Glass translucent"
            className="mr-0.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] opacity-35 transition-opacity duration-200 hover:opacity-95"
          >
            {(
              [
                [true, 'Solid'],
                [false, 'Glass'],
              ] as const
            ).map(([solid, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  playTick();
                  setNavSolidOnScroll(solid);
                }}
                aria-pressed={navSolidOnScroll === solid}
                className={`cursor-pointer rounded px-1.5 py-0.5 font-medium leading-none transition-colors ${
                  navSolidOnScroll === solid
                    ? 'text-[var(--apple-label-primary)] underline decoration-[var(--apple-label-tertiary)] underline-offset-2'
                    : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="Typography specification comparison"
            title="Compare Before (legacy) vs After (SF Pro HIG typography)"
            className="mr-0.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] opacity-40 transition-opacity duration-200 hover:opacity-95"
          >
            {(
              [
                ['legacy', 'Before'],
                ['hig', 'After'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  playTick();
                  setTypeSpec(mode);
                }}
                aria-pressed={typeSpec === mode}
                className={`cursor-pointer rounded px-1.5 py-0.5 font-medium leading-none transition-colors ${
                  typeSpec === mode
                    ? 'text-[var(--apple-label-primary)] underline decoration-[var(--apple-label-tertiary)] underline-offset-2'
                    : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            onPointerEnter={() => setEmailHovered(true)}
            onPointerLeave={() => setEmailHovered(false)}
            aria-label="Copy email address"
            className="group inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/75 px-3 text-[12.5px] font-medium tracking-[-0.01em] text-[var(--apple-label-primary)] transition-[background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:scale-[0.97] dark:hover:shadow-[0_2px_10px_rgba(0,0,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
          >
            {emailCopied ? (
              <Check size={13.5} strokeWidth={2.2} className="text-[var(--apple-link)]" aria-hidden="true" />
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
                className="text-[var(--apple-label-secondary)] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[var(--apple-label-primary)]"
                animate={{
                  scale: emailHovered ? 1.05 : 1,
                  rotate: emailHovered ? -4 : 0,
                }}
                transition={{ duration: 0.28, ease: EASE_APPLE }}
              >
                <rect width="20" height="16" x="2" y="4" rx="2.5" />
                <motion.path
                  d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
                  animate={{ y: emailHovered ? -1.2 : 0 }}
                  transition={{ duration: 0.28, ease: EASE_APPLE }}
                />
              </motion.svg>
            )}
            <span>{emailCopied ? 'Copied' : 'Say hi'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTick();
              if (onOpenResume) {
                onOpenResume();
              } else {
                onNavigate('/about');
              }
            }}
            onPointerEnter={() => setResumeHovered(true)}
            onPointerLeave={() => setResumeHovered(false)}
            aria-label="Download resume"
            className="group inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/75 px-3 text-[12.5px] font-medium tracking-[-0.01em] text-[var(--apple-label-primary)] transition-[background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] active:scale-[0.97] dark:hover:shadow-[0_2px_10px_rgba(0,0,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
          >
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
              className="text-[var(--apple-label-secondary)] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[var(--apple-label-primary)]"
              animate={{ scale: resumeHovered ? 1.05 : 1 }}
              transition={{ duration: 0.28, ease: EASE_APPLE }}
            >
              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
              <path d="M14 2v4a2 2 0 0 0 2 2h4" />
              <motion.g
                animate={{ y: resumeHovered ? 1.5 : 0 }}
                transition={{ duration: 0.28, ease: EASE_APPLE }}
              >
                <path d="M12 18v-6" />
                <path d="m9.5 15.5 2.5 2.5 2.5-2.5" />
              </motion.g>
            </motion.svg>
            <span>Resume</span>
          </button>

          <span
            aria-hidden="true"
            className="mx-0.5 h-4 w-px bg-[var(--apple-separator)]"
          />

          <HeaderSettingsMenu size="desktop" />
        </div>

        {/* Mobile controls: Unified Settings + Menu trigger (44px touch targets) */}
        <div className="flex items-center gap-0.5 md:hidden">
          <HeaderSettingsMenu size="mobile" onOpen={() => setMobileOpen(false)} />

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="apple-btn-icon h-11 w-11 shrink-0 text-[var(--apple-label-primary)]"
          >
            {mobileOpen ? (
              <X size={18} strokeWidth={1.75} trigger="none" aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.75} trigger="none" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_APPLE }}
            className="border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] px-5 pb-7 pt-4 md:hidden"
            style={{ boxShadow: 'var(--shadow-apple-nav)' }}
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const isActive = item.match(route);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`apple-link flex min-h-[46px] cursor-pointer items-center justify-between rounded-2xl px-4 text-[17px] font-medium tracking-[-0.02em] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] ${
                      isActive
                        ? 'bg-[var(--apple-bg-secondary)] text-[var(--apple-label-primary)]'
                        : 'text-[var(--apple-label-secondary)] hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-[13px] font-medium text-[var(--apple-link)]">Current</span>
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-[var(--apple-separator-subtle)] pt-5">
              <p className="type-footnote px-2 text-[var(--apple-label-secondary)]">
                {SITE_CONFIG.availabilityShort}
              </p>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="apple-btn-primary mt-3 w-full"
              >
                {emailCopied ? 'Email copied' : 'Say hi · Copy email'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
