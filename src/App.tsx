import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ComponentType,
} from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig, motion } from 'motion/react';
import {
  DEFAULT_HALO_CONFIG,
  cancelActiveHaloTransition,
  runFullPageHaloTransition,
} from './transition/haloTransition';
import { PROJECTS } from './data/projects';
import { JOURNAL_NOTES } from './data/notes';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingBackToTop } from './components/FloatingBackToTop';
import { ToastViewport } from './components/ToastViewport';
import { CaseStudyTransitionOverlay } from './components/CaseStudyTransitionOverlay';
import { CommandPalette } from './components/CommandPalette';
import { ColophonDrawer } from './components/ColophonDrawer';
import { ResumeModal } from './components/ResumeModal';
import { HomePage } from './pages/HomePage';
import {
  clearCaseStudyTransition,
  getActiveCaseStudyTransition,
  subscribeCaseStudyTransition,
} from './utils/caseStudyTransition';
import { initializeAppearance } from './utils/appearance';
import { initializeColorTheme } from './utils/colorTheme';
import { initializeReaderPreferences } from './utils/readerPreferences';
import { initializeSmoothScroll } from './utils/smoothScroll';
import { applyRouteSeo, resolveRouteSeo } from './utils/seo';
import { trackPageView } from './utils/analytics';
import {
  getNoteBySlug,
  getProjectBySlug,
  parseRoute,
  type RouteMatch,
  type TocVariant,
} from './utils/portfolio';
import { registerRoutePreloader } from './utils/preloaderCoordinator';
import { EASE_APPLE } from './utils/motion';
import {
  prefersReducedMotion,
  scrollToElementById,
  scrollToTop,
} from './utils/scroll';

// Route-level code splitting with synchronous post-preload rendering so
// native View Transitions always snapshot the destination page cleanly.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createPreloadableLazy<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
) {
  let loaded: T | null = null;
  let pending: Promise<{ default: T }> | null = null;

  const load = () => {
    if (!pending) {
      pending = loader().then((mod) => {
        loaded = mod.default;
        return mod;
      });
    }
    return pending;
  };

  const LazyComp = lazy(load);

  const PreloadableComponent = (props: ComponentProps<T>) => {
    const Resolved = loaded;
    if (Resolved) {
      return <Resolved {...props} />;
    }
    return <LazyComp {...props} />;
  };

  return {
    Component: PreloadableComponent,
    preload: () => (loaded ? Promise.resolve() : load().then(() => undefined)),
    isLoaded: () => Boolean(loaded),
  };
}

const workRoute = createPreloadableLazy(() =>
  import('./pages/WorkPage').then((m) => ({ default: m.WorkPage })),
);
const caseStudyRoute = createPreloadableLazy(() =>
  import('./pages/CaseStudyPage').then((m) => ({ default: m.CaseStudyPage })),
);
const notesRoute = createPreloadableLazy(() =>
  import('./pages/NotesPage').then((m) => ({ default: m.NotesPage })),
);
const gardenV2Route = createPreloadableLazy(() =>
  import('./pages/GardenV2Page').then((m) => ({ default: m.GardenV2Page })),
);
const noteDetailRoute = createPreloadableLazy(() =>
  import('./pages/NoteDetailPage').then((m) => ({ default: m.NoteDetailPage })),
);
const aboutRoute = createPreloadableLazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const contactRoute = createPreloadableLazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const designWorkshopRoute = createPreloadableLazy(() =>
  import('./pages/DesignWorkshopPage').then((m) => ({
    default: m.DesignWorkshopPage,
  })),
);
const flexCarouselLabRoute = createPreloadableLazy(() =>
  import('./pages/FlexCarouselLabPage').then((m) => ({
    default: m.FlexCarouselLabPage,
  })),
);
const stallsyncBrandV2Route = createPreloadableLazy(() =>
  import('./pages/StallSyncBrandV2Page').then((m) => ({
    default: m.StallSyncBrandV2Page,
  })),
);
const v2Route = createPreloadableLazy(() =>
  import('./pages/V2Page').then((m) => ({
    default: m.V2Page,
  })),
);

const WorkPage = workRoute.Component;
const CaseStudyPage = caseStudyRoute.Component;
const NotesPage = notesRoute.Component;
const GardenV2Page = gardenV2Route.Component;
const NoteDetailPage = noteDetailRoute.Component;
const AboutPage = aboutRoute.Component;
const ContactPage = contactRoute.Component;
const DesignWorkshopPage = designWorkshopRoute.Component;
const FlexCarouselLabPage = flexCarouselLabRoute.Component;
const StallSyncBrandV2Page = stallsyncBrandV2Route.Component;
const V2Page = v2Route.Component;

function preloadRouteChunk(match: RouteMatch): Promise<void> {
  switch (match.page) {
    case 'work':
      return workRoute.preload();
    case 'case-study':
      return caseStudyRoute.preload();
    case 'notes':
      return notesRoute.preload();
    case 'garden-v2':
      return gardenV2Route.preload();
    case 'note-detail':
      return noteDetailRoute.preload();
    case 'about':
      return aboutRoute.preload();
    case 'contact':
      return contactRoute.preload();
    case 'design-system':
      return designWorkshopRoute.preload();
    case 'flex-carousel':
      return flexCarouselLabRoute.preload();
    case 'stallsync-brand-v2':
      return stallsyncBrandV2Route.preload();
    case 'v2':
    case 'v2-about':
    case 'v2-stallsync-brand':
      return v2Route.preload();
    default:
      return Promise.resolve();
  }
}

function isRouteChunkLoaded(match: RouteMatch): boolean {
  switch (match.page) {
    case 'work':
      return workRoute.isLoaded();
    case 'case-study':
      return caseStudyRoute.isLoaded();
    case 'notes':
      return notesRoute.isLoaded();
    case 'garden-v2':
      return gardenV2Route.isLoaded();
    case 'note-detail':
      return noteDetailRoute.isLoaded();
    case 'about':
      return aboutRoute.isLoaded();
    case 'contact':
      return contactRoute.isLoaded();
    case 'design-system':
      return designWorkshopRoute.isLoaded();
    case 'flex-carousel':
      return flexCarouselLabRoute.isLoaded();
    case 'stallsync-brand-v2':
      return stallsyncBrandV2Route.isLoaded();
    case 'v2':
    case 'v2-about':
    case 'v2-stallsync-brand':
      return v2Route.isLoaded();
    default:
      return true;
  }
}

function getRouteGroupKey(match: RouteMatch): string {
  if (match.page === 'case-study') return `case-study-${match.slug}`;
  if (match.page === 'note-detail') return `note-detail-${match.slug}`;
  if (match.page === 'design-system') return 'design-system';
  return match.page;
}

const prefetchedRouteChunks = new Set<string>();

function prefetchRouteByPath(path: string) {
  const clean = path.split('#')[0].split('?')[0] || '/';
  const match = parseRoute(clean);
  if (prefetchedRouteChunks.has(match.page)) return;
  prefetchedRouteChunks.add(match.page);
  void preloadRouteChunk(match);
}

const TOC_STORAGE_KEY = 'portfolio_toc_variant_v2';

function loadStoredTocVariant(): TocVariant {
  try {
    const raw = window.localStorage.getItem(TOC_STORAGE_KEY);
    if (
      raw === 'notch-rail' ||
      raw === 'ios-capsule' ||
      raw === 'apple-local-nav' ||
      raw === 'macos-sidebar' ||
      raw === 'tactile-scrubber' ||
      raw === 'chapter-scrubber' ||
      raw === 'wave-scrubber' ||
      raw === 'scroll-index'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 'scroll-index';
}

/**
 * Height-stable fallback that stays completely silent for the first 300ms
 * so cached or fast-network route transitions never flash a spinner.
 */
function RouteLoadingFallback() {
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIndicator(true), 300);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[calc(100dvh-64px)] max-w-[1320px] items-center justify-center px-5 py-24 sm:px-8"
    >
      <div
        className={`flex items-center gap-2.5 text-[var(--apple-label-tertiary)] transition-opacity duration-200 ${
          showIndicator ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="apple-spinner" aria-hidden="true" />
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<RouteMatch>(() =>
    parseRoute(window.location.pathname),
  );
  const [tocVariant, setTocVariant] = useState<TocVariant>(() =>
    loadStoredTocVariant(),
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [colophonOpen, setColophonOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [routeAnnouncement, setRouteAnnouncement] = useState('');
  const [hasCardTransition, setHasCardTransition] = useState<boolean>(() =>
    Boolean(getActiveCaseStudyTransition()),
  );
  const pendingHashRef = useRef<string | null>(
    window.location.hash ? window.location.hash.slice(1) : null,
  );
  const hasMountedRef = useRef(false);
  const skipRouteMotionRef = useRef(false);
  const routeRef = useRef(route);
  routeRef.current = route;
  const navigationTokenRef = useRef(0);
  const lastClickOriginRef = useRef<{ x: number; y: number; time: number } | null>(
    null,
  );

  // Capture pointer & keyboard click coordinates so the Optical Halo wave radiates
  // directly from the link/button the user interacted with.
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.clientX === 0 && event.clientY === 0) return;
      lastClickOriginRef.current = {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
      };
    };

    const handleClick = (event: MouseEvent) => {
      if (event.clientX !== 0 || event.clientY !== 0) {
        lastClickOriginRef.current = {
          x: event.clientX,
          y: event.clientY,
          time: performance.now(),
        };
        return;
      }
      const targetEl = event.target instanceof Element ? event.target : null;
      const rect = targetEl?.getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        lastClickOriginRef.current = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          time: performance.now(),
        };
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { capture: true });
    window.addEventListener('click', handleClick, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);

  // Track active FlexCarousel -> CaseStudy card expansion overlay
  useEffect(() => {
    return subscribeCaseStudyTransition((req) => {
      setHasCardTransition(Boolean(req));
    });
  }, []);

  // Initialize Appearance, Color Theme, Reader Comfort, and Global Smooth Scroll
  useEffect(() => {
    initializeAppearance();
    initializeColorTheme();
    initializeReaderPreferences();
    return initializeSmoothScroll();
  }, []);

  // Register lazy route preloaders with the preloader coordinator & warm quietly on idle
  useEffect(() => {
    const cleanups = [
      registerRoutePreloader(() => workRoute.preload()),
      registerRoutePreloader(() => notesRoute.preload()),
      registerRoutePreloader(() => aboutRoute.preload()),
      registerRoutePreloader(() => contactRoute.preload()),
      registerRoutePreloader(() => caseStudyRoute.preload()),
    ];

    const warmPrimaryRoutes = () => {
      prefetchRouteByPath('/work');
      prefetchRouteByPath('/play');
      prefetchRouteByPath('/about');
      prefetchRouteByPath('/contact');
      prefetchRouteByPath('/work/stallsync');
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(warmPrimaryRoutes, { timeout: 1200 });
      return () => {
        cleanups.forEach((off) => off());
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = window.setTimeout(warmPrimaryRoutes, 650);
    return () => {
      cleanups.forEach((off) => off());
      window.clearTimeout(timer);
    };
  }, []);

  // Global Cmd+K / Ctrl+K keyboard shortcut for public Command Palette (P2.4)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((prev) => {
          const next = !prev;
          if (next) {
            setColophonOpen(false);
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openCommandPalette = useCallback(() => {
    setColophonOpen(false);
    setResumeOpen(false);
    setCommandPaletteOpen(true);
  }, []);

  const openColophon = useCallback(() => {
    setCommandPaletteOpen(false);
    setResumeOpen(false);
    setColophonOpen(true);
  }, []);

  const openResume = useCallback(() => {
    setCommandPaletteOpen(false);
    setColophonOpen(false);
    setResumeOpen(true);
  }, []);

  const handleApplyTocVariant = useCallback((next: TocVariant) => {
    setTocVariant(next);
    try {
      window.localStorage.setItem(TOC_STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    const [beforeHash, hashPart = ''] = normalized.split('#');
    const [pathnamePart, searchPart = ''] = beforeHash.split('?');
    const cleanPathname = pathnamePart || '/';
    const cleanSearch = searchPart ? `?${searchPart}` : '';

    const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const targetFull = `${cleanPathname}${cleanSearch}${hashPart ? `#${hashPart}` : ''}`;

    const urlChanged = currentFull !== targetFull;
    if (urlChanged) {
      window.history.pushState({}, '', targetFull);
    }

    const currentRoute = routeRef.current;
    const nextRoute = parseRoute(cleanPathname);

    const currentKey =
      currentRoute.page === 'case-study'
        ? `case-study-${currentRoute.slug}`
        : currentRoute.page === 'note-detail'
          ? `note-detail-${currentRoute.slug}`
          : currentRoute.page === 'design-system'
            ? `design-system-${currentRoute.section}`
            : currentRoute.page;
    const nextKey =
      nextRoute.page === 'case-study'
        ? `case-study-${nextRoute.slug}`
        : nextRoute.page === 'note-detail'
          ? `note-detail-${nextRoute.slug}`
          : nextRoute.page === 'design-system'
            ? `design-system-${nextRoute.section}`
            : nextRoute.page;

    if (currentKey === nextKey) {
      cancelActiveHaloTransition();
      clearCaseStudyTransition();
      if (urlChanged) {
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
      if (hashPart) {
        scrollToElementById(hashPart);
      } else if (window.scrollY > 1) {
        scrollToTop('smooth');
      }
      return;
    }

    pendingHashRef.current = hashPart || null;

    // If a case-study card lift/glide is active for a different target, dismiss it
    // immediately so its Act 1 timer cannot override this navigation.
    const activeCardTransition = getActiveCaseStudyTransition();
    const matchesActiveCardTransition =
      Boolean(activeCardTransition) &&
      nextRoute.page === 'case-study' &&
      nextRoute.slug === activeCardTransition?.slug;
    if (activeCardTransition && !matchesActiveCardTransition) {
      clearCaseStudyTransition();
    }

    const currentGroupKey = getRouteGroupKey(currentRoute);
    const nextGroupKey = getRouteGroupKey(nextRoute);
    const shouldRunHalo =
      currentGroupKey !== nextGroupKey && !matchesActiveCardTransition;

    const navToken = ++navigationTokenRef.current;

    if (!shouldRunHalo) {
      cancelActiveHaloTransition();
      skipRouteMotionRef.current = false;
      routeRef.current = nextRoute;
      setRoute(nextRoute);
      return;
    }

    // Resolve transition origin from recent click/pointer, active element, or top-center nav
    const now = performance.now();
    const recentClick = lastClickOriginRef.current;
    let origin: { x: number; y: number };
    if (recentClick && now - recentClick.time < 650) {
      origin = { x: recentClick.x, y: recentClick.y };
    } else {
      const activeRect =
        document.activeElement instanceof Element
          ? document.activeElement.getBoundingClientRect()
          : null;
      if (activeRect && activeRect.width > 0 && activeRect.height > 0) {
        origin = {
          x: activeRect.left + activeRect.width / 2,
          y: activeRect.top + activeRect.height / 2,
        };
      } else {
        origin = { x: window.innerWidth / 2, y: 26 };
      }
    }

    const commitRoute = () => {
      if (navigationTokenRef.current !== navToken) return;
      routeRef.current = nextRoute;
      flushSync(() => {
        setRoute(nextRoute);
      });
    };

    const startSyncHaloTransition = () => {
      if (navigationTokenRef.current !== navToken) return;
      skipRouteMotionRef.current = true;
      const updateDom = () => {
        try {
          commitRoute();
        } finally {
          if (navigationTokenRef.current === navToken) {
            skipRouteMotionRef.current = false;
          }
        }
      };

      const started = runFullPageHaloTransition(
        origin,
        updateDom,
        DEFAULT_HALO_CONFIG,
      );
      if (!started && navigationTokenRef.current === navToken) {
        skipRouteMotionRef.current = false;
      }
    };

    // Never await network chunk fetches inside document.startViewTransition(),
    // which freezes the entire Chromium viewport until the promise resolves.
    // Preload the lazy chunk first while the UI stays live, then sweep cleanly.
    if (isRouteChunkLoaded(nextRoute)) {
      startSyncHaloTransition();
    } else {
      void preloadRouteChunk(nextRoute)
        .catch(() => undefined)
        .then(() => {
          startSyncHaloTransition();
        });
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      cancelActiveHaloTransition();
      clearCaseStudyTransition();
      navigationTokenRef.current += 1;
      skipRouteMotionRef.current = false;
      pendingHashRef.current = window.location.hash
        ? window.location.hash.slice(1)
        : null;
      const nextRoute = parseRoute(window.location.pathname);
      routeRef.current = nextRoute;
      setRoute(nextRoute);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const routeKey = getRouteGroupKey(route);

  const prevRouteKeyRef = useRef(routeKey);

  // Immediately reset scroll position before paint on route change so the incoming
  // view always enters cleanly at y=0 with zero mid-transition scroll jump.
  useLayoutEffect(() => {
    if (prevRouteKeyRef.current === routeKey) return;
    prevRouteKeyRef.current = routeKey;

    const targetHash = pendingHashRef.current;
    if (targetHash) {
      pendingHashRef.current = null;
      if (!scrollToElementById(targetHash, { behavior: 'auto' })) {
        const rafId = window.requestAnimationFrame(() => {
          if (!scrollToElementById(targetHash, { behavior: 'auto' })) {
            scrollToTop('auto');
          }
        });
        return () => window.cancelAnimationFrame(rafId);
      }
      return;
    }
    scrollToTop('auto');
  }, [routeKey]);

  // Handle direct initial loads containing a URL hash (e.g., /#selected-work)
  useEffect(() => {
    const initialHash = pendingHashRef.current;
    if (!initialHash) return;
    pendingHashRef.current = null;
    const rafId = window.requestAnimationFrame(() => {
      scrollToElementById(initialHash);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const activeProject =
    route.page === 'case-study'
      ? getProjectBySlug(PROJECTS, route.slug)
      : undefined;

  const activeNote =
    route.page === 'note-detail'
      ? getNoteBySlug(JOURNAL_NOTES, route.slug)
      : undefined;

  const routeSeo = useMemo(
    () =>
      resolveRouteSeo({
        route,
        project: activeProject,
        note: activeNote,
        notes: JOURNAL_NOTES,
        origin:
          typeof window !== 'undefined' && window.location.origin
            ? window.location.origin
            : 'https://rohitsai.design',
      }),
    [route, activeProject, activeNote],
  );

  // Synchronize document title, OpenGraph, Twitter, robots, JSON-LD (P3.2),
  // screen-reader route announcements (P3.1), and privacy-respecting pageviews (P3.3)
  useEffect(() => {
    applyRouteSeo(routeSeo);
    trackPageView(routeSeo.canonicalPath);

    if (hasMountedRef.current) {
      setRouteAnnouncement(`Navigated to ${routeSeo.title}`);
    } else {
      hasMountedRef.current = true;
    }
  }, [routeSeo]);

  // Alternate favicon between squircle and circle every 1s (including background tabs)
  // Uses preloaded data URIs + <link> replacement so Chrome repaints the tab icon reliably.
  useEffect(() => {
    if (prefersReducedMotion()) return;

    let cancelled = false;
    let intervalId = 0;

    const toDataUrl = async (src: string): Promise<string> => {
      const res = await fetch(src);
      const blob = await res.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    };

    Promise.all([
      toDataUrl('/favicon.png'),
      toDataUrl('/favicon-circle.png'),
    ])
      .then(([squircleUrl, circleUrl]) => {
        if (cancelled) return;
        let isCircle = false;

        const applyIcon = (href: string) => {
          document.head
            .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]')
            .forEach((el) => el.remove());
          const link = document.createElement('link');
          link.rel = 'icon';
          link.type = 'image/png';
          link.sizes = '128x128';
          link.href = href;
          document.head.appendChild(link);
        };

        intervalId = window.setInterval(() => {
          isCircle = !isCircle;
          applyIcon(isCircle ? circleUrl : squircleUrl);
        }, 1000);
      })
      .catch(() => {
        // Fallback: keep static favicon
      });

    return () => {
      cancelled = true;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, []);

  const reducedMotion = prefersReducedMotion();
  const isInitialRouteMount = !hasMountedRef.current;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[var(--apple-bg)] text-[var(--apple-label-primary)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--apple-blue-fill)] focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>

        {/* Screen-reader polite route change announcer (P3.1) */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {routeAnnouncement}
        </div>

        {route.page !== 'v2' &&
          route.page !== 'v2-about' &&
          route.page !== 'v2-stallsync-brand' && (
          <Navbar
            route={route}
            onNavigate={navigate}
            onPrefetchRoute={prefetchRouteByPath}
            onOpenCommandPalette={openCommandPalette}
            onOpenResume={openResume}
            autoHideOnScroll={route.page === 'stallsync-brand-v2'}
          />
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className={
            route.page === 'v2' ||
            route.page === 'v2-about' ||
            route.page === 'v2-stallsync-brand'
              ? 'relative min-h-screen flex-1 focus:outline-none'
              : 'relative min-h-[calc(100dvh-64px)] flex-1 scroll-mt-[var(--scroll-offset-header)] focus:outline-none'
          }
        >
          <motion.div
            key={routeKey}
            className="relative z-10"
            initial={
              reducedMotion ||
              hasCardTransition ||
              isInitialRouteMount ||
              skipRouteMotionRef.current
                ? false
                : { opacity: 0, y: 6 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={
              reducedMotion || hasCardTransition || skipRouteMotionRef.current
                ? { duration: 0.01 }
                : { duration: 0.28, ease: EASE_APPLE }
            }
          >
            <Suspense fallback={<RouteLoadingFallback />}>
                {route.page === 'work' ? (
                  <WorkPage onNavigate={navigate} />
                ) : route.page === 'about' ? (
                  <AboutPage onNavigate={navigate} />
                ) : route.page === 'contact' ? (
                  <ContactPage />
                ) : route.page === 'notes' ? (
                  <NotesPage onNavigate={navigate} />
                ) : route.page === 'garden-v2' ? (
                  <GardenV2Page />
                ) : route.page === 'note-detail' && activeNote ? (
                  <NoteDetailPage article={activeNote} onNavigate={navigate} />
                ) : route.page === 'note-detail' ? (
                  <NotesPage onNavigate={navigate} />
                ) : route.page === 'design-system' ? (
                  <DesignWorkshopPage
                    section={route.section}
                    appliedTocVariant={tocVariant}
                    onApplyTocVariant={handleApplyTocVariant}
                    onNavigate={navigate}
                  />
                ) : route.page === 'flex-carousel' ? (
                  <FlexCarouselLabPage onNavigate={navigate} />
                ) : route.page === 'v2' ||
                  route.page === 'v2-about' ||
                  route.page === 'v2-stallsync-brand' ? (
                  <V2Page
                    subpage={
                      route.page === 'v2-stallsync-brand'
                        ? 'stallsync-brand'
                        : route.page === 'v2-about'
                          ? 'about'
                          : 'home'
                    }
                    tocVariant={tocVariant}
                    onNavigate={navigate}
                    onOpenResume={openResume}
                  />
                ) : route.page === 'stallsync-brand-v2' ? (
                  <StallSyncBrandV2Page
                    tocVariant={tocVariant}
                    onNavigate={navigate}
                    onOpenResume={openResume}
                  />
                ) : route.page === 'case-study' && activeProject ? (
                  <CaseStudyPage
                    project={activeProject}
                    tocVariant={tocVariant}
                    onNavigate={navigate}
                  />
                ) : (
                  <HomePage onNavigate={navigate} />
                )}
            </Suspense>
          </motion.div>
        </main>

        <FloatingBackToTop
          showReadingProgress={
            route.page === 'case-study' ||
            route.page === 'note-detail' ||
            route.page === 'stallsync-brand-v2'
          }
        />

        <ToastViewport />

        <CaseStudyTransitionOverlay
          activeCaseStudySlug={
            route.page === 'case-study' && activeProject ? activeProject.slug : null
          }
        />

        <CommandPalette
          open={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNavigate={navigate}
          onOpenColophon={openColophon}
        />

        <ColophonDrawer
          open={colophonOpen}
          onClose={() => setColophonOpen(false)}
        />

        <ResumeModal
          open={resumeOpen}
          onClose={() => setResumeOpen(false)}
          onNavigate={navigate}
        />

        {route.page !== 'v2' &&
          route.page !== 'v2-about' &&
          route.page !== 'v2-stallsync-brand' && (
          <Footer
            onNavigate={navigate}
            onOpenColophon={openColophon}
            onOpenResume={openResume}
            isV2={false}
          />
        )}
      </div>
    </MotionConfig>
  );
}
