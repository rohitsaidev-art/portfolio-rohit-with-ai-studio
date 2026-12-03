import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/site';
import { EASE_APPLE } from '../utils/motion';
import type { RouteMatch } from '../utils/portfolio';
import { playTap, playTick } from '../utils/soundEngine';
import { getHeaderNavItems } from '../utils/studioNavigation';
import { AppleTooltip } from './AppleTooltip';
import { HeaderSettingsMenu } from './HeaderSettingsMenu';

interface NavbarProps {
  route: RouteMatch;
  onNavigate: (path: string) => void;
  onPrefetchRoute?: (path: string) => void;
  onOpenCommandPalette: () => void;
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
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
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
    setHoveredPath(null);
    setHoverPill((prev) => (prev.visible ? { ...prev, visible: false, glide: false } : prev));
  }, [route.page]);

  useEffect(() => {
    const syncScroll = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / 88));
      const eased = 1 - (1 - t) * (1 - t);
      setScrollGlassOpacity(Number(eased.toFixed(3)));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, []);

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
    const backHref = isCaseStudyRoute ? '/work' : '/play';
    const backLabel = isCaseStudyRoute ? 'Back to Work' : 'Back to Play';

    return (
      <header
        data-sticky-nav="true"
        data-focus-chrome="true"
        className="pointer-events-none sticky top-0 z-40 bg-transparent print:hidden"
      >
        <div className="relative mx-auto flex h-[64px] max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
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
      className="editorial-nav-surface sticky top-0 z-40 print:hidden"
    >
      <div
        aria-hidden="true"
        style={{ opacity: scrollGlassOpacity }}
        className="editorial-nav-glass pointer-events-none absolute inset-0 -z-10"
      />
      <div className="relative mx-auto flex h-[64px] max-w-[1160px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Pure Editorial Studio Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="apple-link font-display shrink-0 cursor-pointer whitespace-nowrap text-[20px] font-semibold tracking-[-0.028em] text-[var(--apple-label-primary)] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:opacity-65 active:scale-[0.98] sm:text-[21px]"
        >
          {SITE_CONFIG.name}
        </a>

        {/* Zone 2: Right-aligned Primary Navigation with Fluid Gliding Magnetic Pill + Sibling Focus Dimming */}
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
              const isDimmedSibling = hoveredPath !== null && !isHovered;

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
                  className={`relative z-10 inline-flex h-[36px] shrink-0 cursor-pointer select-none items-center whitespace-nowrap rounded-full px-4 text-[15.5px] tracking-[-0.014em] transition-[color,opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                    isActive ? 'font-semibold' : 'font-medium'
                  } ${
                    isHovered
                      ? 'text-[var(--apple-label-primary)] opacity-100'
                      : isDimmedSibling
                        ? isActive
                          ? 'text-[var(--apple-label-primary)] opacity-40'
                          : 'text-[var(--apple-label-secondary)] opacity-40'
                        : isActive
                          ? 'text-[var(--apple-label-primary)] opacity-100'
                          : 'text-[var(--apple-label-secondary)] opacity-100'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <span
            aria-hidden="true"
            className="mx-3.5 h-4 w-px bg-[var(--apple-separator)]"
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
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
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
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, '/contact')}
                className="apple-btn-primary mt-3 w-full"
              >
                Get in touch
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
